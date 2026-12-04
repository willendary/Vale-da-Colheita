import React, { useCallback, useEffect, useRef, useState } from 'react';
import { GameHUD, type HudSnapshot } from './components/GameHUD';
import { GameModals, type ActiveModal } from './components/GameModals';
import { OfflineBanner } from './components/PWAInstallButton';
import { TitleScreen } from './components/TitleScreen';
import { farmAudio } from './game/audio';
import { ITEMS, SEASON_META, TOOL_DEFS, VILLAGERS, VILLAGER_LIST } from './game/data';
import {
  advanceDay,
  buyItem,
  canWalkTo,
  checkZonePortal,
  createInitialWorldState,
  eatItem,
  getFacingTile,
  getTileAt,
  giftToVillager,
  performAction,
  plotKey,
  sellItemDirect,
  travelToZone,
} from './game/engine';
import { FarmRenderer } from './game/renderer';
import { clearOfflineSave, loadWorldOffline, saveWorldOffline } from './game/storage';
import type {
  Direction,
  GamePhase,
  HotbarEntry,
  ItemId,
  ToolId,
  VillagerId,
  WorldState,
  ZoneId,
} from './game/types';

const TOOL_ORDER: ToolId[] = ['mao', 'enxada', 'regador', 'foice', 'vara'];

function computeActionHint(world: WorldState, activeEntry: HotbarEntry): string {
  const { tx, ty } = getFacingTile(world.player.x, world.player.y, world.player.dir);
  const tile = getTileAt(world.zone, tx, ty);

  if (tile === 'house_door') return 'Dormir';
  if (tile === 'shop_counter') return 'Armazém';
  if (tile === 'hotspring') return 'Relaxar';
  if (tile === 'shipping_bin') return 'Enviar';

  for (const vid of VILLAGER_LIST) {
    const def = VILLAGERS[vid];
    if (def.homeZone === world.zone && Math.hypot(def.x - tx, def.y - ty) <= 1.2) {
      return activeEntry.kind === 'item' && ITEMS[activeEntry.id].category !== 'seed'
        ? 'Presentear'
        : 'Falar';
    }
  }

  for (const a of world.animals) {
    if (a.zone === world.zone && Math.hypot(a.x - tx, a.y - ty) <= 1.15) {
      if (a.type === 'cow' && a.productReady) return 'Ordenhar';
      if (a.type === 'chicken' && a.productReady) return 'Pegar Ovo';
      return activeEntry.kind === 'item' && activeEntry.id === 'racao' ? 'Alimentar' : 'Carinho';
    }
  }

  if (world.zone === 'farm') {
    const plot = world.plots[plotKey(tx, ty)];
    if (plot?.cropId && plot.mature && !plot.wilted) return 'Colher';
  }

  if (tile === 'water') {
    if (activeEntry.kind === 'tool' && activeEntry.id === 'regador') return 'Encher';
    if (activeEntry.kind === 'tool' && activeEntry.id === 'vara') return 'Pescar';
  }

  if (activeEntry.kind === 'item') {
    return ITEMS[activeEntry.id].category === 'seed' ? 'Plantar' : 'Usar';
  }
  return activeEntry.id === 'mao' ? 'Ação' : TOOL_DEFS[activeEntry.id].shortName;
}

function makeHudSnapshot(world: WorldState, activeEntry: HotbarEntry): HudSnapshot {
  const held = world.player.heldItem;
  return {
    day: world.day,
    season: world.season,
    year: world.year,
    minutes: world.minutes,
    weather: world.weather,
    gold: world.gold,
    stamina: world.player.stamina,
    maxStamina: world.player.maxStamina,
    waterCanLevel: world.player.waterCanLevel,
    maxWaterCan: world.player.maxWaterCan,
    zone: world.zone,
    heldItem: held,
    heldItemCount: held ? world.inventory[held] ?? 0 : 0,
    actionHint: computeActionHint(world, activeEntry),
  };
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rendererRef = useRef<FarmRenderer | null>(null);
  const worldRef = useRef<WorldState>(createInitialWorldState());
  const keysRef = useRef<Set<string>>(new Set());
  const dpadDirRef = useRef<Direction | null>(null);
  const portalCooldownRef = useRef(0);
  const clockAccumRef = useRef(0);
  const lastHudMinuteRef = useRef(360);
  const lastHintRef = useRef('Ação');

  const [savedMeta, setSavedMeta] = useState<{ hasSave: boolean; label?: string }>(() => {
    const existing = loadWorldOffline();
    if (!existing) return { hasSave: false };
    return {
      hasSave: true,
      label: `${SEASON_META[existing.season].name}, Dia ${existing.day} · Ano ${existing.year} · ${existing.gold} G`,
    };
  });

  const [phase, setPhase] = useState<GamePhase>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('autostart') === '1' ? 'playing' : 'title';
  });
  const phaseRef = useRef<GamePhase>(phase);

  const [activeSlotIndex, setActiveSlotIndex] = useState<number>(0);
  const activeSlotRef = useRef<number>(0);

  const [modal, setModal] = useState<ActiveModal>(null);
  const modalRef = useRef<ActiveModal>(null);

  const [muted, setMuted] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [zoneFade, setZoneFade] = useState(false);
  const toastTimerRef = useRef<number | null>(null);

  const getActiveEntry = useCallback((): HotbarEntry => {
    const idx = activeSlotRef.current;
    if (idx === 5 && worldRef.current.player.heldItem && worldRef.current.inventory[worldRef.current.player.heldItem]) {
      return { kind: 'item', id: worldRef.current.player.heldItem };
    }
    return { kind: 'tool', id: TOOL_ORDER[Math.min(idx, 4)] };
  }, []);

  const [hud, setHud] = useState<HudSnapshot>(() =>
    makeHudSnapshot(worldRef.current, { kind: 'tool', id: 'mao' })
  );

  const syncHud = useCallback(() => {
    const entry = getActiveEntry();
    const snap = makeHudSnapshot(worldRef.current, entry);
    lastHudMinuteRef.current = Math.floor(worldRef.current.minutes / 10) * 10;
    lastHintRef.current = snap.actionHint;
    setHud(snap);
  }, [getActiveEntry]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2400);
  }, []);

  // Mirror state machine to document.body.dataset.state
  useEffect(() => {
    phaseRef.current = phase;
    document.body.dataset.state = phase === 'summary' ? 'playing' : phase;
    farmAudio.setPaused(phase === 'paused');
  }, [phase]);

  useEffect(() => {
    modalRef.current = modal;
  }, [modal]);

  useEffect(() => {
    activeSlotRef.current = activeSlotIndex;
    syncHud();
  }, [activeSlotIndex, syncHud]);

  const triggerZoneTransition = useCallback(
    (targetZone: ZoneId, spawnX?: number, spawnY?: number, dir?: Direction) => {
      portalCooldownRef.current = 0.65;
      setZoneFade(true);
      window.setTimeout(() => {
        travelToZone(worldRef.current, targetZone, spawnX, spawnY, dir);
        syncHud();
        setZoneFade(false);
      }, 140);
    },
    [syncHud]
  );

  const startNewGame = useCallback(() => {
    const fresh = createInitialWorldState();
    fresh.player.heldItem = 'semente_nabo';
    worldRef.current = fresh;
    saveWorldOffline(fresh);
    setSavedMeta({
      hasSave: true,
      label: `${SEASON_META[fresh.season].name}, Dia ${fresh.day} · Ano ${fresh.year} · ${fresh.gold} G`,
    });
    keysRef.current.clear();
    dpadDirRef.current = null;
    setModal(null);
    setActiveSlotIndex(0);
    setPhase('playing');
    farmAudio.setSeason(fresh.season);
    farmAudio.unlock();
    syncHud();
    showToast('Bem-vindo ao Vale da Colheita! Colha o Nabo pronto ou are o solo!');
  }, [showToast, syncHud]);

  const continueGame = useCallback(() => {
    const loaded = loadWorldOffline();
    if (loaded) {
      worldRef.current = loaded;
    }
    keysRef.current.clear();
    dpadDirRef.current = null;
    setModal(null);
    setPhase('playing');
    farmAudio.setSeason(worldRef.current.season);
    farmAudio.unlock();
    syncHud();
    showToast(`Bem-vindo de volta! ${SEASON_META[worldRef.current.season].name}, Dia ${worldRef.current.day}.`);
  }, [showToast, syncHud]);

  const executeAction = useCallback(
    (targetOverride?: { tx: number; ty: number }) => {
      if (phaseRef.current !== 'playing' || modalRef.current !== null) return;
      farmAudio.unlock();
      const entry = getActiveEntry();
      const res = performAction(worldRef.current, entry, targetOverride);
      if (res.sound) farmAudio.play(res.sound);
      if (res.particle && rendererRef.current) {
        rendererRef.current.spawnBurst(
          res.particle.kind,
          res.particle.tileX,
          res.particle.tileY,
          res.particle.color
        );
      }
      if (res.message) {
        showToast(res.message);
        if (rendererRef.current) {
          const target =
            targetOverride ??
            getFacingTile(worldRef.current.player.x, worldRef.current.player.y, worldRef.current.player.dir);
          rendererRef.current.spawnFloatingText(
            res.message.length > 22 ? res.message.slice(0, 22) + '…' : res.message,
            target.tx,
            target.ty,
            res.ok ? '#fff8cc' : '#ffb4a2'
          );
        }
      }
      if (res.openModal) {
        keysRef.current.clear();
        dpadDirRef.current = null;
        setModal(res.openModal);
      }
      // If active seed ran out, fall back to Mãos slot cleanly
      if (
        activeSlotRef.current === 5 &&
        (!worldRef.current.player.heldItem || !worldRef.current.inventory[worldRef.current.player.heldItem])
      ) {
        setActiveSlotIndex(0);
      }
      syncHud();
    },
    [getActiveEntry, showToast, syncHud]
  );

  // Confirm sleep -> advance day, save offline, show Resumo do Dia
  const handleConfirmSleep = useCallback(() => {
    farmAudio.play('sleep');
    const summary = advanceDay(worldRef.current);
    saveWorldOffline(worldRef.current);
    farmAudio.setSeason(worldRef.current.season);
    setSavedMeta({
      hasSave: true,
      label: `${SEASON_META[worldRef.current.season].name}, Dia ${worldRef.current.day} · Ano ${worldRef.current.year} · ${worldRef.current.gold} G`,
    });
    setPhase('summary');
    setModal({ type: 'summary', summary });
    syncHud();
  }, [syncHud]);

  // Unified Keyboard Input & Focus-Loss Hygiene
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat && (e.code === 'Space' || e.code === 'Enter' || e.code === 'Escape' || e.code === 'KeyP')) {
        return;
      }

      // Title screen quick start with Enter/Space
      if (phaseRef.current === 'title') {
        if (e.code === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          if (loadWorldOffline()) continueGame();
          else startNewGame();
        }
        return;
      }

      // Escape / P toggles Pause or closes modal
      if (e.code === 'Escape' || e.code === 'KeyP') {
        e.preventDefault();
        if (modalRef.current && modalRef.current.type !== 'summary') {
          setModal(null);
          if (phaseRef.current === 'paused') setPhase('playing');
        } else if (phaseRef.current === 'playing') {
          keysRef.current.clear();
          dpadDirRef.current = null;
          setPhase('paused');
          setModal({ type: 'pause' });
        } else if (phaseRef.current === 'paused') {
          setModal(null);
          setPhase('playing');
        }
        return;
      }

      if (e.code === 'KeyM') {
        e.preventDefault();
        const nextMuted = !farmAudio.isMuted();
        farmAudio.setMuted(nextMuted);
        setMuted(nextMuted);
        return;
      }

      if (modalRef.current !== null || phaseRef.current !== 'playing') return;

      if (e.code === 'KeyB' || e.code === 'KeyI') {
        e.preventDefault();
        keysRef.current.clear();
        setModal({ type: 'bag', tab: 'bag' });
        return;
      }

      if (e.code === 'Digit1') setActiveSlotIndex(0);
      else if (e.code === 'Digit2') setActiveSlotIndex(1);
      else if (e.code === 'Digit3') setActiveSlotIndex(2);
      else if (e.code === 'Digit4') setActiveSlotIndex(3);
      else if (e.code === 'Digit5') setActiveSlotIndex(4);
      else if (e.code === 'Digit6') {
        if (worldRef.current.player.heldItem && worldRef.current.inventory[worldRef.current.player.heldItem]) {
          setActiveSlotIndex(5);
        } else {
          setModal({ type: 'bag', tab: 'bag' });
        }
      } else if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyE') {
        e.preventDefault();
        executeAction();
      } else {
        keysRef.current.add(e.code);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.code);
    };

    const clearInputs = () => {
      keysRef.current.clear();
      dpadDirRef.current = null;
    };

    const onVisChange = () => {
      if (document.hidden) clearInputs();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearInputs);
    document.addEventListener('visibilitychange', onVisChange);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearInputs);
      document.removeEventListener('visibilitychange', onVisChange);
    };
  }, [continueGame, executeAction, startNewGame]);

  // Isolated 60FPS Simulation & Pixel-Art Canvas Render Loop (mounted once)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const renderer = new FarmRenderer();
    rendererRef.current = renderer;

    let canvasW = window.innerWidth;
    let canvasH = window.innerHeight;

    const resize = () => {
      canvasW = window.innerWidth;
      canvasH = window.innerHeight;
      const dpr = canvasW >= 1024 ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(canvasW * dpr);
      canvas.height = Math.floor(canvasH * dpr);
      canvas.style.width = `${canvasW}px`;
      canvas.style.height = `${canvasH}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = true;
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(document.body);

    let rafId = 0;
    let lastTime = performance.now();
    let lastRenderTime = 0;
    let elapsed = 0;

    const tick = (now: number) => {
      // Pace cleanly at ~30fps (33ms) for smooth illustrated animations and light CPU/battery load
      if (now - lastRenderTime < 33) {
        rafId = window.requestAnimationFrame(tick);
        return;
      }
      lastRenderTime = now;

      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(rawDt, 0.05);
      elapsed += dt;

      const world = worldRef.current;
      const curPhase = phaseRef.current;
      const hasModal = modalRef.current !== null;

      if (curPhase !== 'paused') {
        for (const a of world.animals) {
          if (a.heartBubbleTimer > 0) a.heartBubbleTimer = Math.max(0, a.heartBubbleTimer - dt);
          a.moveTimer -= dt;
          if (a.moveTimer <= 0) {
            a.moveTimer = 1.8 + Math.random() * 2.5;
            if (Math.random() < 0.55) {
              const dirs: Direction[] = ['left', 'right', 'up', 'down'];
              const d = dirs[Math.floor(Math.random() * dirs.length)];
              a.dir = d;
              const spd = a.type === 'cow' ? 0.45 : 0.75;
              a.vx = d === 'left' ? -spd : d === 'right' ? spd : 0;
              a.vy = d === 'up' ? -spd : d === 'down' ? spd : 0;
            } else {
              a.vx = 0;
              a.vy = 0;
            }
          }
          if (a.vx !== 0 || a.vy !== 0) {
            const nx = a.x + a.vx * dt;
            const ny = a.y + a.vy * dt;
            const minX = a.type === 'dog' ? 1.5 : 8.5;
            const maxX = a.type === 'dog' ? 6.5 : 16.5;
            const minY = 2.8;
            const maxY = a.type === 'dog' ? 5.2 : 5.4;
            if (nx >= minX && nx <= maxX && ny >= minY && ny <= maxY && canWalkTo(a.zone, nx, ny)) {
              a.x = nx;
              a.y = ny;
            } else {
              a.vx = 0;
              a.vy = 0;
            }
          }
        }
      }

      if (curPhase === 'playing' && !hasModal) {
        if (portalCooldownRef.current > 0) {
          portalCooldownRef.current = Math.max(0, portalCooldownRef.current - dt);
        }
        if (world.player.actionAnimTimer > 0) {
          world.player.actionAnimTimer = Math.max(0, world.player.actionAnimTimer - dt);
        }

        let mx = 0;
        let my = 0;
        const keys = keysRef.current;
        if (keys.has('KeyW') || keys.has('ArrowUp') || dpadDirRef.current === 'up') my -= 1;
        if (keys.has('KeyS') || keys.has('ArrowDown') || dpadDirRef.current === 'down') my += 1;
        if (keys.has('KeyA') || keys.has('ArrowLeft') || dpadDirRef.current === 'left') mx -= 1;
        if (keys.has('KeyD') || keys.has('ArrowRight') || dpadDirRef.current === 'right') mx += 1;

        if (mx !== 0 || my !== 0) {
          const len = Math.hypot(mx, my);
          mx /= len;
          my /= len;

          if (Math.abs(mx) > Math.abs(my)) {
            world.player.dir = mx > 0 ? 'right' : 'left';
          } else {
            world.player.dir = my > 0 ? 'down' : 'up';
          }

          const speed = 4.6;
          const nextX = world.player.x + mx * speed * dt;
          const nextY = world.player.y + my * speed * dt;

          if (canWalkTo(world.zone, nextX, world.player.y)) world.player.x = nextX;
          if (canWalkTo(world.zone, world.player.x, nextY)) world.player.y = nextY;

          world.player.isMoving = true;
          world.player.walkCycle += dt * speed;

          if (portalCooldownRef.current <= 0) {
            const portal = checkZonePortal(world);
            if (portal) {
              triggerZoneTransition(portal.targetZone, portal.spawnX, portal.spawnY, portal.dir);
            }
          }

          const nextHint = computeActionHint(world, getActiveEntry());
          if (nextHint !== lastHintRef.current) {
            lastHintRef.current = nextHint;
            setHud((prev) => ({ ...prev, actionHint: nextHint }));
          }
        } else {
          world.player.isMoving = false;
        }

        clockAccumRef.current += dt;
        if (clockAccumRef.current >= 4.5) {
          clockAccumRef.current -= 4.5;
          world.minutes = Math.min(1380, world.minutes + 10);
          const roundedMin = Math.floor(world.minutes / 10) * 10;
          if (roundedMin !== lastHudMinuteRef.current) {
            lastHudMinuteRef.current = roundedMin;
            setHud((prev) => ({ ...prev, minutes: world.minutes }));
          }
        }
      }

      if (curPhase !== 'paused') {
        renderer.updateParticles(dt, world);
      }

      renderer.render(
        ctx,
        canvasW,
        canvasH,
        world,
        curPhase,
        activeSlotRef.current === 5,
        elapsed,
        dt
      );

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      farmAudio.stopBgm();
    };
  }, [getActiveEntry, triggerZoneTransition]);

  // Direct canvas tap/click to face and interact with adjacent tiles!
  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (phaseRef.current !== 'playing' || modalRef.current !== null || !rendererRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const { tx, ty } = rendererRef.current.screenToTile(e.clientX, e.clientY, rect);
    const dx = tx - worldRef.current.player.x;
    const dy = ty - worldRef.current.player.y;
    if (Math.abs(dx) > Math.abs(dy)) {
      worldRef.current.player.dir = dx >= 0 ? 'right' : 'left';
    } else {
      worldRef.current.player.dir = dy >= 0 ? 'down' : 'up';
    }
    if (Math.hypot(dx, dy) <= 2.2) {
      executeAction({ tx, ty });
    } else {
      syncHud();
    }
  };

  return (
    <main className="relative w-full h-full overflow-hidden bg-[#1e2d1a]">
      {/* Isolated Full-Viewport Illustrated 2D Canvas */}
      <canvas
        ref={canvasRef}
        data-testid="farm-canvas"
        onPointerDown={handleCanvasPointerDown}
        className="smooth-canvas block w-full h-full"
      />

      {/* Smooth zone fade veil */}
      <div
        className={`fixed inset-0 z-30 bg-[#152012] pointer-events-none transition-opacity duration-150 ${
          zoneFade ? 'opacity-100' : 'opacity-0'
        }`}
      />

      <OfflineBanner />

      {phase === 'title' && (
        <TitleScreen
          hasSave={savedMeta.hasSave}
          savedInfo={savedMeta.label}
          onStartNew={startNewGame}
          onContinue={continueGame}
        />
      )}

      {phase !== 'title' && (
        <GameHUD
          hud={hud}
          activeSlotIndex={activeSlotIndex}
          activeEntry={getActiveEntry()}
          muted={muted}
          toast={toast}
          onSelectSlot={(idx) => setActiveSlotIndex(idx)}
          onAction={() => executeAction()}
          onOpenBag={(tab = 'bag') => {
            keysRef.current.clear();
            dpadDirRef.current = null;
            setModal({ type: 'bag', tab });
          }}
          onTravelZone={(zone) => triggerZoneTransition(zone)}
          onToggleMute={() => {
            const next = !farmAudio.isMuted();
            farmAudio.setMuted(next);
            setMuted(next);
          }}
          onPause={() => {
            keysRef.current.clear();
            dpadDirRef.current = null;
            setPhase('paused');
            setModal({ type: 'pause' });
          }}
          onDPadChange={(dir) => {
            dpadDirRef.current = dir;
          }}
        />
      )}

      <GameModals
        modal={modal}
        world={worldRef.current}
        onClose={() => {
          setModal(null);
          if (phase === 'paused' || phase === 'summary') {
            setPhase('playing');
          }
        }}
        onEquipItem={(itemId) => {
          worldRef.current.player.heldItem = itemId;
          setActiveSlotIndex(5);
          syncHud();
          showToast(`Equipou ${ITEMS[itemId].name}!`);
        }}
        onEatItem={(itemId) => {
          const res = eatItem(worldRef.current, itemId);
          farmAudio.play(res.ok ? 'eat' : 'error');
          showToast(res.message);
          syncHud();
        }}
        onGiftVillager={(villagerId: VillagerId, itemId: ItemId) => {
          const res = giftToVillager(worldRef.current, villagerId, itemId);
          farmAudio.play(res.ok ? 'pet' : 'error');
          if (res.ok && rendererRef.current) {
            const v = VILLAGERS[villagerId];
            rendererRef.current.spawnBurst('heart', v.x, v.y);
          }
          setModal({
            type: 'dialogue',
            villagerId,
            text: res.text,
            reaction: res.reaction,
          });
          syncHud();
        }}
        onOpenShop={() => setModal({ type: 'shop' })}
        onBuyItem={(itemId, qty) => {
          const res = buyItem(worldRef.current, itemId, qty);
          farmAudio.play(res.ok ? 'coin' : 'error');
          showToast(res.message);
          if (res.ok && ITEMS[itemId].category === 'seed' && !worldRef.current.player.heldItem) {
            worldRef.current.player.heldItem = itemId;
          }
          syncHud();
        }}
        onSellItem={(itemId, qty) => {
          const res = sellItemDirect(worldRef.current, itemId, qty);
          farmAudio.play(res.ok ? 'coin' : 'error');
          showToast(res.message);
          syncHud();
        }}
        onConfirmSleep={handleConfirmSleep}
        onSaveNow={() => {
          const ok = saveWorldOffline(worldRef.current);
          farmAudio.play(ok ? 'coin' : 'error');
          if (ok) {
            setSavedMeta({
              hasSave: true,
              label: `${SEASON_META[worldRef.current.season].name}, Dia ${worldRef.current.day} · Ano ${worldRef.current.year} · ${worldRef.current.gold} G`,
            });
            showToast('Fazenda salva offline com sucesso!');
          } else {
            showToast('Não foi possível salvar neste navegador.');
          }
        }}
        onRestartFarm={() => {
          clearOfflineSave();
          startNewGame();
        }}
        onReturnTitle={() => {
          saveWorldOffline(worldRef.current);
          setModal(null);
          setPhase('title');
        }}
      />
    </main>
  );
}
