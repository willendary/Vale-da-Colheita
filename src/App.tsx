import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CutsceneOverlay } from './components/CutsceneOverlay';
import {
  FestivalModal,
  MineElevatorModal,
  MuseumModal,
  SpritesModal,
  WorkshopModal,
} from './components/ExpansionModals';
import { FishingMinigame } from './components/FishingMinigame';
import { GameHUD, type HudSnapshot } from './components/GameHUD';
import { GameModals, type ActiveModal } from './components/GameModals';
import { OfflineBanner } from './components/PWAInstallButton';
import { TitleScreen } from './components/TitleScreen';
import { farmAudio, type SceneInterior } from './game/audio';
import { getFestivalOn } from './game/festivals';
import {
  ITEMS,
  SEASON_META,
  TOOL_DEFS,
  VILLAGERS,
  VILLAGER_LIST,
} from './game/data';
import {
  advanceDay,
  applyStoryChoice,
  learnTvRecipe,
  buyAnimal,
  buyFarmUpgrade,
  buyItem,
  canWalkPlayer,
  canWalkTo,
  checkAmbientZoneSecrets,
  checkInteriorExit,
  exitInterior,
  checkZonePortal,
  claimQuestReward,
  completeDailyBounty,
  cookRecipe,
  craftArtisanItem,
  createInitialWorldState,
  describeFacingTarget,
  deserializeWorld,
  donateToMuseum,
  eatItem,
  getFacingTile,
  getTileAt,
  getVillagerLocation,
  giftToVillager,
  hireSprite,
  jumpToSeason,
  participateInFestival,
  performAction,
  plotKey,
  resolveFishingCatch,
  sellItemDirect,
  serializeWorld,
  toggleMountHorse,
  travelToMineFloor,
  travelToZone,
  triggerKonamiSecret,
  triggerTvEasterEgg,
  upgradeTool,
  whistleAnimals,
} from './game/engine';
import {
  GamepadPoller,
  clickFocusedModalElement,
  cycleActiveModalTab,
  formatControllerName,
  navigateModalFocus,
  readBrowserGamepads,
  scrollActiveModalContent,
  triggerGamepadRumble,
  type GamepadAction,
} from './game/gamepad';
import { getActiveRecommendedQuest, getClaimableQuestCount } from './game/quests';
import { FarmRenderer } from './game/renderer';
import { FURNITURE_LABELS, INTERIORS, interiorTileAt } from './game/interiors';
import { checkKonamiMatch, mapKeyToKonamiDirection } from './game/secrets';
import {
  clearOfflineSave,
  listSaveSlotsMeta,
  loadWorldOffline,
  saveWorldOffline,
  type SaveSlotMeta,
  type SaveSlotNumber,
} from './game/storage';
import { CUTSCENES, getSeasonCutsceneId, getStoryCutsceneForMorning } from './game/story';
import { currentObjective } from './game/polish';
import type {
  AnimalType,
  CutsceneDef,
  Direction,
  FarmUpgrades,
  GamePhase,
  GameSettings,
  HotbarEntry,
  ItemId,
  MusicTrackId,
  PlayerAppearance,
  Season,
  SpriteRole,
  ToolId,
  VillagerId,
  Weather,
  WorldState,
  ZoneId,
} from './game/types';

const TOOL_ORDER: ToolId[] = ['mao', 'enxada', 'picareta', 'regador', 'foice', 'machado', 'vara'];
const ITEM_SLOT_INDEX = TOOL_ORDER.length; // 7 = item equipado

const CLOCK_PACE_SECONDS: Record<GameSettings['clockPace'], number> = {
  relaxed: 9.0,
  classic: 6.0,
  brisk: 4.0,
};

function computeActionHint(world: WorldState, activeEntry: HotbarEntry): string {
  const { tx, ty } = getFacingTile(world.player.x, world.player.y, world.player.dir);
  const tile = getTileAt(world.zone, tx, ty);

  // v0.3.1: dentro de um interior, a dica é do móvel/NPC encarado.
  if (world.interior) {
    for (const vid of VILLAGER_LIST) {
      const loc = getVillagerLocation(world, vid);
      if (loc.interior === world.interior && Math.hypot(loc.x - tx, loc.y - ty) <= 1.35) {
        return activeEntry.kind === 'item' && ITEMS[activeEntry.id].category !== 'seed'
          ? 'Presentear'
          : 'Falar';
      }
    }
    const ch = interiorTileAt(INTERIORS[world.interior], tx, ty);
    if (ch === 'D') return 'Sair';
    if (ch === 'C') return 'Balcão';
    if (ch === 'B') return 'Dormir';
    if (ch === 'K') return 'Cozinha';
    if (ch === 'V') return 'TV';
    if (FURNITURE_LABELS[ch]) return FURNITURE_LABELS[ch].split(' ·')[0];
    return 'Ação';
  }

  if (tile === 'house_door') return 'Entrar';
  if (tile === 'mailbox') return 'Correio';
  if (tile === 'quest_board' || tile === 'farm_board') return 'Missões';
  if (tile === 'shop_counter') return 'Entrar';
  if (tile === 'forge_counter') return 'Entrar';
  if (tile === 'carpenter_counter') return 'Entrar';
  if (tile === 'museum_counter') return 'Entrar';
  if (tile === 'workshop_bench') return 'Oficina';
  if (tile === 'sprite_hut') return 'Aprendizes';
  if (tile === 'mine_ladder') return 'Elevador';
  if (tile === 'hotspring') return 'Relaxar';
  if (tile === 'well') return 'Encher';
  if (tile === 'goddess_shrine') return 'Fonte';
  if (tile === 'shipping_bin') return 'Enviar';
  if (tile === 'fountain' && world.zone === 'village' && Boolean(getFestivalOn(world.season, world.day))) return 'Festival';

  for (const vid of VILLAGER_LIST) {
    const loc = getVillagerLocation(world, vid);
    if (!loc.interior && loc.zone === world.zone && Math.hypot(loc.x - tx, loc.y - ty) <= 1.35) {
      return activeEntry.kind === 'item' && ITEMS[activeEntry.id].category !== 'seed'
        ? 'Presentear'
        : 'Falar';
    }
  }

  for (const a of world.animals) {
    if (a.zone === world.zone && Math.hypot(a.x - tx, a.y - ty) <= 1.25) {
      if (a.type === 'horse') return 'Montar';
      if (a.type === 'cow' && a.productReady) return 'Ordenhar';
      if (a.type === 'chicken' && a.productReady) return 'Pegar Ovo';
      if (a.type === 'sheep' && a.productReady) return 'Tosquiar';
      return activeEntry.kind === 'item' && activeEntry.id === 'racao' ? 'Alimentar' : 'Carinho';
    }
  }

  if (world.zone === 'orchard') {
    const tree = world.orchardTrees.find((t) => Math.hypot(t.x - tx, t.y - ty) <= 1.25);
    if (tree && tree.fruitReady) return 'Colher';
  }

  const hive = world.beehives.find((h) => h.zone === world.zone && Math.hypot(h.x - tx, h.y - ty) <= 1.15);
  if (hive && hive.honeyReady) return 'Mel';

  if (world.zone === 'mine') {
    const node = world.mineNodes.find((n) => !n.mined && Math.hypot(n.x - tx, n.y - ty) <= 0.85);
    if (node) return 'Minerar';
  }

  if (world.zone === 'farm' || world.zone === 'orchard') {
    const mapPlots = world.zone === 'orchard' ? world.greenhousePlots : world.plots;
    const plot = mapPlots[plotKey(tx, ty)];
    if (plot?.cropId && plot.mature && !plot.wilted) return 'Colher';
    if (plot?.stone) return 'Quebrar';
    if (plot?.branch) return 'Cortar';
  }

  if (tile === 'water') {
    if (activeEntry.kind === 'tool' && activeEntry.id === 'regador') return 'Encher';
    if (activeEntry.kind === 'tool' && activeEntry.id === 'vara') return 'Pescar';
  }

  if (activeEntry.kind === 'item') {
    if (activeEntry.id === 'adubo') return 'Adubar';
    return ITEMS[activeEntry.id].category === 'seed' ? 'Plantar' : 'Usar';
  }
  return activeEntry.id === 'mao' ? 'Ação' : TOOL_DEFS[activeEntry.id].shortName;
}

function makeHudSnapshot(world: WorldState, activeEntry: HotbarEntry): HudSnapshot {
  const held = world.player.heldItem;
  const activeQuest = getActiveRecommendedQuest(world);
  const activeQuestProgressVal = activeQuest ? Math.min(activeQuest.target, activeQuest.getProgress(world)) : 0;
  const currentSong = farmAudio.getCurrentSong();

  return {
    day: world.day,
    season: world.season,
    year: world.year,
    minutes: world.minutes,
    weather: world.weather,
    gold: world.gold,
    stamina: world.player.stamina,
    maxStamina: world.player.maxStamina,
    fatigue: world.player.fatigue,
    waterCanLevel: world.player.waterCanLevel,
    maxWaterCan: world.player.maxWaterCan,
    zone: world.zone,
    interiorName: world.interior ? INTERIORS[world.interior].name : null,
    playerX: world.player.x,
    playerY: world.player.y,
    heldItem: held,
    heldItemCount: held ? world.inventory[held] ?? 0 : 0,
    unreadMailCount: world.mailbox.filter((m) => !m.read).length,
    claimableQuestsCount: getClaimableQuestCount(world),
    activeQuestTitle: activeQuest ? activeQuest.title : null,
    activeQuestProgress: activeQuest ? `${activeQuestProgressVal}/${activeQuest.target}` : null,
    activeQuestReady: activeQuest ? activeQuestProgressVal >= activeQuest.target : false,
    storyObjectiveTitle: currentObjective(world).title,
    storyObjectiveDetail: currentObjective(world).detail,
    facingInfo: describeFacingTarget(world),
    nowPlayingTitle: currentSong.title,
    settings: { ...world.settings },
    toolTiers: { ...world.player.toolTiers },
    actionHint: computeActionHint(world, activeEntry),
    mineFloor: world.mineFloor,
    hasHorse: world.animals.some((a) => a.type === 'horse'),
    ridingHorse: world.player.ridingHorse,
  };
}

function deriveSceneInterior(
  modal: ActiveModal,
  cutscene: CutsceneDef | null,
  world?: WorldState
): SceneInterior {
  if (cutscene?.id === 'blue_feather_proposal') return 'wedding';
  // v0.3.1: estar dentro de um prédio já muda a trilha (casa x comércio).
  if (world?.interior) return world.interior === 'casa_fazenda' ? 'house' : 'shop';
  if (modal?.type === 'house_menu') return 'house';
  if (modal?.type === 'shop' || modal?.type === 'workshop' || modal?.type === 'museum') return 'shop';
  return 'none';
}

function syncAudioFromWorld(
  world: WorldState,
  phase: GamePhase = 'playing',
  modal: ActiveModal = null,
  cutscene: CutsceneDef | null = null
): void {
  farmAudio.setVolumes(
    world.settings.musicVolume,
    world.settings.sfxVolume,
    world.settings.ambientVolume ?? 0.75
  );
  farmAudio.setSceneContext({
    phase,
    season: world.season,
    zone: world.zone,
    weather: world.weather,
    minutes: world.minutes,
    isFestival: Boolean(getFestivalOn(world.season, world.day)),
    interior: deriveSceneInterior(modal, cutscene, world),
    hasAnimals: world.animals.length > 0,
    jukeboxOverride: world.settings.jukeboxTrack,
  });
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rendererRef = useRef<FarmRenderer | null>(null);
  const worldRef = useRef<WorldState>(createInitialWorldState());
  const keysRef = useRef<Set<string>>(new Set());
  const konamiBufferRef = useRef<string[]>([]);
  const dpadDirRef = useRef<Direction | null>(null);
  // v0.1.1: tap-to-move destination for touch screens (tile coords, centre
  // of the tapped tile). This is the primary movement on touch devices
  // without a controller. Cleared on arrival, when blocked, when the
  // destination is tapped again, when an action is used, when a modal /
  // cutscene / pause opens, or when keyboard / D-pad / gamepad input or a
  // connected controller takes over.
  const touchWalkTargetRef = useRef<{ x: number; y: number } | null>(null);
  const touchWalkStuckRef = useRef(0);
  const gamepadPollerRef = useRef(new GamepadPoller());
  const portalCooldownRef = useRef(0);
  const clockAccumRef = useRef(0);
  const lastHudMinuteRef = useRef(360);
  const lastHintRef = useRef('Ação');
  const lastFacingKeyRef = useRef('');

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

  const [activeCutscene, setActiveCutscene] = useState<CutsceneDef | null>(null);
  const afterCutsceneModalRef = useRef<ActiveModal>(null);

  const [activeSlotIndex, setActiveSlotIndex] = useState<number>(0);
  const activeSlotRef = useRef<number>(0);

  const [modal, setModal] = useState<ActiveModal>(null);
  const modalRef = useRef<ActiveModal>(null);

  const [muted, setMuted] = useState(false);
  const [nowPlayingTrackId, setNowPlayingTrackId] = useState<MusicTrackId>('primavera');
  const [toast, setToast] = useState<string | null>(null);
  const [zoneFade, setZoneFade] = useState(false);
  const [photoMode, setPhotoMode] = useState(false);
  const [pendingFishing, setPendingFishing] = useState<{ zone: ZoneId; tx: number; ty: number } | null>(null);
  const pendingFishingRef = useRef<{ zone: ZoneId; tx: number; ty: number } | null>(null);
  const [controllerName, setControllerName] = useState<string | null>(null);
  const controllerNameRef = useRef<string | null>(null);
  const [saveSlotsMeta, setSaveSlotsMeta] = useState<SaveSlotMeta[]>(() => listSaveSlotsMeta());
  const toastTimerRef = useRef<number | null>(null);

  const refreshSaveSlots = useCallback(() => {
    setSaveSlotsMeta(listSaveSlotsMeta());
  }, []);

  const getActiveEntry = useCallback((): HotbarEntry => {
    const idx = activeSlotRef.current;
    if (
      idx === ITEM_SLOT_INDEX &&
      worldRef.current.player.heldItem &&
      worldRef.current.inventory[worldRef.current.player.heldItem]
    ) {
      return { kind: 'item', id: worldRef.current.player.heldItem };
    }
    return { kind: 'tool', id: TOOL_ORDER[Math.min(idx, TOOL_ORDER.length - 1)] };
  }, []);

  const [hud, setHud] = useState<HudSnapshot>(() =>
    makeHudSnapshot(worldRef.current, { kind: 'tool', id: 'mao' })
  );

  const syncHud = useCallback(() => {
    const entry = getActiveEntry();
    const snap = makeHudSnapshot(worldRef.current, entry);
    lastHudMinuteRef.current = Math.floor(worldRef.current.minutes / 10) * 10;
    lastHintRef.current = snap.actionHint;
    setNowPlayingTrackId(farmAudio.getCurrentSong().id);
    setHud(snap);
  }, [getActiveEntry]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  const playCutsceneById = useCallback((cutsceneId: string, nextModal: ActiveModal = null) => {
    const cs = CUTSCENES[cutsceneId];
    if (!cs) return;
    keysRef.current.clear();
    dpadDirRef.current = null;
    if (!worldRef.current.story.seenCutscenes.includes(cutsceneId)) {
      worldRef.current.story.seenCutscenes.push(cutsceneId);
    }
    afterCutsceneModalRef.current = nextModal;
    setModal(null);
    setActiveCutscene(cs);
    setPhase('cutscene');
  }, []);

  // Sync audio scene & ambient soundscape whenever phase, modal, or cutscene changes
  useEffect(() => {
    phaseRef.current = phase;
    modalRef.current = modal;
    document.body.dataset.state = phase === 'summary' ? 'playing' : phase;
    farmAudio.setPaused(phase === 'paused');
    syncAudioFromWorld(worldRef.current, phase, modal, activeCutscene);
    setNowPlayingTrackId(farmAudio.getCurrentSong().id);
    setHud((prev) => ({
      ...prev,
      nowPlayingTitle: farmAudio.getCurrentSong().title,
    }));
  }, [phase, modal, activeCutscene]);

  useEffect(() => {
    pendingFishingRef.current = pendingFishing;
  }, [pendingFishing]);

  useEffect(() => {
    activeSlotRef.current = activeSlotIndex;
    syncHud();
  }, [activeSlotIndex, syncHud]);

  const checkAndNotifyAmbientSecrets = useCallback(() => {
    const found = checkAmbientZoneSecrets(worldRef.current);
    if (found) {
      farmAudio.play('secret_chime');
      if (rendererRef.current) {
        rendererRef.current.spawnBurst(
          'sparkle',
          worldRef.current.player.x,
          worldRef.current.player.y,
          '#ffd166'
        );
      }
      showToast(found.message);
      saveWorldOffline(worldRef.current);
      syncHud();
    }
  }, [showToast, syncHud]);

  const triggerZoneTransition = useCallback(
    (targetZone: ZoneId, spawnX?: number, spawnY?: number, dir?: Direction) => {
      portalCooldownRef.current = 0.65;
      setModal(null);
      setZoneFade(true);
      window.setTimeout(() => {
        const res = travelToZone(worldRef.current, targetZone, spawnX, spawnY, dir);
        syncAudioFromWorld(worldRef.current, phaseRef.current, null, null);
        checkAndNotifyAmbientSecrets();
        syncHud();
        setZoneFade(false);
        if (res.triggeredCutsceneId) {
          saveWorldOffline(worldRef.current);
          playCutsceneById(res.triggeredCutsceneId);
        }
      }, 140);
    },
    [checkAndNotifyAmbientSecrets, playCutsceneById, syncHud]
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
    syncAudioFromWorld(fresh);
    farmAudio.unlock();
    syncHud();
    playCutsceneById('intro_prologue');
  }, [playCutsceneById, syncHud]);

  const continueGame = useCallback(() => {
    const loaded = loadWorldOffline();
    if (loaded) {
      worldRef.current = loaded;
    }
    keysRef.current.clear();
    dpadDirRef.current = null;
    setModal(null);
    setPhase('playing');
    syncAudioFromWorld(worldRef.current);
    farmAudio.unlock();
    syncHud();
    showToast(
      `Bem-vindo de volta à ${worldRef.current.farmName}! ${SEASON_META[worldRef.current.season].name}, Dia ${worldRef.current.day}.`
    );
    // v0.6.0: epílogo da assembleia pendente toca ao retomar o save.
    if (worldRef.current.story.flags?.avaliacao_pendente && worldRef.current.story.evaluation) {
      worldRef.current.story.flags = {
        ...(worldRef.current.story.flags ?? {}),
        avaliacao_pendente: false,
      };
      saveWorldOffline(worldRef.current);
      playCutsceneById(`final_${worldRef.current.story.evaluation.ending}`);
    }
  }, [playCutsceneById, showToast, syncHud]);

  const handleConfirmSleep = useCallback(
    (fainted = false) => {
      farmAudio.play('sleep');
      const summary = advanceDay(worldRef.current, Math.random, { fainted });
      saveWorldOffline(worldRef.current);
      syncAudioFromWorld(worldRef.current);
      setSavedMeta({
        hasSave: true,
        label: `${SEASON_META[worldRef.current.season].name}, Dia ${worldRef.current.day} · Ano ${worldRef.current.year} · ${worldRef.current.gold} G`,
      });
      syncHud();
      if (fainted) {
        playCutsceneById('fainted_clinic', { type: 'summary', summary });
      } else {
        setPhase('summary');
        setModal({ type: 'summary', summary });
      }
    },
    [playCutsceneById, syncHud]
  );

  const executeAction = useCallback(
    (targetOverride?: { tx: number; ty: number }) => {
      if (phaseRef.current !== 'playing' || modalRef.current !== null || pendingFishingRef.current !== null) return;
      // v0.1.1: using an action cancels tap-to-move.
      touchWalkTargetRef.current = null;
      touchWalkStuckRef.current = 0;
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

      if (res.fainted) {
        handleConfirmSleep(true);
        return;
      }

      if (res.startFishing) {
        keysRef.current.clear();
        dpadDirRef.current = null;
        setPendingFishing(res.startFishing);
        syncHud();
        return;
      }

      if (res.message) {
        showToast(res.message);
        if (rendererRef.current) {
          const target =
            targetOverride ??
            getFacingTile(worldRef.current.player.x, worldRef.current.player.y, worldRef.current.player.dir);
          rendererRef.current.spawnFloatingText(
            res.message.length > 26 ? res.message.slice(0, 26) + '…' : res.message,
            target.tx,
            target.ty,
            res.ok ? '#fff8cc' : '#ffb4a2'
          );
        }
      }

      if (res.enteredInterior) {
        // v0.3.1: entrou num prédio — véu rápido, trilha de interior e save.
        setZoneFade(true);
        window.setTimeout(() => setZoneFade(false), 180);
        syncAudioFromWorld(worldRef.current, phaseRef.current, null, null);
        saveWorldOffline(worldRef.current);
      }

      if (res.triggerCutsceneId) {
        saveWorldOffline(worldRef.current);
        refreshSaveSlots();
        playCutsceneById(res.triggerCutsceneId);
        syncHud();
        return;
      }

      if (res.openModal) {
        keysRef.current.clear();
        dpadDirRef.current = null;
        setModal(res.openModal as ActiveModal);
      }

      if (
        activeSlotRef.current === ITEM_SLOT_INDEX &&
        (!worldRef.current.player.heldItem || !worldRef.current.inventory[worldRef.current.player.heldItem])
      ) {
        setActiveSlotIndex(0);
      }
      syncHud();
    },
    [getActiveEntry, handleConfirmSleep, playCutsceneById, refreshSaveSlots, showToast, syncHud]
  );

  const handleToggleHorse = useCallback(() => {
    const res = toggleMountHorse(worldRef.current);
    farmAudio.play(res.ok ? 'horse_neigh' : 'error');
    showToast(res.message);
    syncHud();
  }, [showToast, syncHud]);

  const handleWhistle = useCallback(() => {
    const res = whistleAnimals(worldRef.current);
    farmAudio.play(res.ok ? 'whistle' : 'error');
    if (res.ok) {
      window.setTimeout(() => farmAudio.play('dog_bark'), 220);
    }
    showToast(res.message);
    syncHud();
  }, [showToast, syncHud]);

  // Unified Keyboard Input & Focus-Loss Hygiene
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      // Allow typing inside inputs/textareas (e.g., Farm rename or JSON import)
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') {
        if (e.code === 'Escape') {
          (e.target as HTMLElement).blur();
        }
        return;
      }

      if (
        e.repeat &&
        (e.code === 'Space' ||
          e.code === 'Enter' ||
          e.code === 'Escape' ||
          e.code === 'KeyP' ||
          e.code === 'Tab' ||
          e.code === 'KeyQ')
      ) {
        return;
      }

      if (phaseRef.current === 'cutscene') return;

      if (phaseRef.current === 'title') {
        if (e.code === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          if (loadWorldOffline()) continueGame();
          else startNewGame();
        }
        return;
      }

      if (e.code === 'Escape' || e.code === 'KeyP') {
        e.preventDefault();
        if (pendingFishingRef.current) {
          setPendingFishing(null);
          return;
        }
        if (modalRef.current && modalRef.current.type !== 'summary') {
          setModal(null);
          if (phaseRef.current === 'paused') setPhase('playing');
        } else if (phaseRef.current === 'playing') {
          keysRef.current.clear();
          dpadDirRef.current = null;
          setPhase('paused');
          setModal({ type: 'pause', initialTab: 'menu' });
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

      if (e.code === 'KeyV') {
        e.preventDefault();
        if (phaseRef.current === 'playing' && modalRef.current === null) {
          setPhotoMode((p) => !p);
        }
        return;
      }

      if (e.code === 'Tab') {
        e.preventDefault();
        if (phaseRef.current === 'playing' && !pendingFishingRef.current) {
          keysRef.current.clear();
          dpadDirRef.current = null;
          setModal((prev) => (prev?.type === 'world_map' ? null : { type: 'world_map' }));
        }
        return;
      }

      if (modalRef.current !== null || pendingFishingRef.current !== null || phaseRef.current !== 'playing') return;

      if (e.code === 'KeyB' || e.code === 'KeyI') {
        e.preventDefault();
        keysRef.current.clear();
        setModal({ type: 'bag', tab: 'bag' });
        return;
      }

      if (e.code === 'KeyQ') {
        e.preventDefault();
        keysRef.current.clear();
        setModal({ type: 'quests' });
        return;
      }

      if (e.code === 'KeyH') {
        e.preventDefault();
        handleToggleHorse();
        return;
      }

      if (e.code === 'KeyF') {
        e.preventDefault();
        handleWhistle();
        return;
      }

      if (e.code === 'KeyG') {
        e.preventDefault();
        keysRef.current.clear();
        setModal({ type: 'workshop' });
        return;
      }

      if (e.code.startsWith('Digit')) {
        const digit = Number(e.code.slice(5));
        if (digit >= 1 && digit <= TOOL_ORDER.length) {
          setActiveSlotIndex(digit - 1);
        } else if (digit === ITEM_SLOT_INDEX + 1) {
          if (worldRef.current.player.heldItem && worldRef.current.inventory[worldRef.current.player.heldItem]) {
            setActiveSlotIndex(ITEM_SLOT_INDEX);
          } else {
            setModal({ type: 'bag', tab: 'bag' });
          }
        }
      } else if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyE') {
        e.preventDefault();
        executeAction();
      } else {
        keysRef.current.add(e.code);
        const kDir = mapKeyToKonamiDirection(e.code);
        if (kDir && !e.repeat) {
          konamiBufferRef.current = [...konamiBufferRef.current.slice(-7), kDir];
          if (checkKonamiMatch(konamiBufferRef.current)) {
            konamiBufferRef.current = [];
            const secRes = triggerKonamiSecret(worldRef.current);
            farmAudio.play('secret_chime');
            window.setTimeout(() => farmAudio.play('firework'), 180);
            if (rendererRef.current) {
              rendererRef.current.spawnBurst(
                'sparkle',
                worldRef.current.player.x,
                worldRef.current.player.y,
                '#ffd166'
              );
            }
            showToast(secRes.message);
            saveWorldOffline(worldRef.current);
            syncHud();
          }
        }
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
  }, [continueGame, executeAction, handleToggleHorse, handleWhistle, showToast, startNewGame, syncHud]);

  // Gamepad connection lifecycle & action dispatcher ref (keeps RAF loop stable)
  const handleGamepadAction = useCallback(
    (action: GamepadAction) => {
      farmAudio.unlock();
      const curPhase = phaseRef.current;

      if (curPhase === 'cutscene' || pendingFishingRef.current !== null) {
        if (action === 'nav_up' || action === 'nav_down' || action === 'nav_left' || action === 'nav_right') {
          navigateModalFocus(action.replace('nav_', '') as Direction);
          return;
        }
        window.dispatchEvent(new CustomEvent('gamepad-action', { detail: action }));
        return;
      }

      if (curPhase === 'title') {
        if (action === 'nav_up' || action === 'nav_down' || action === 'nav_left' || action === 'nav_right') {
          navigateModalFocus(action.replace('nav_', '') as Direction);
          return;
        }
        if (action === 'confirm' || action === 'pause') {
          const active = document.activeElement as HTMLElement | null;
          if (active && active.tagName === 'BUTTON') {
            active.click();
          } else if (loadWorldOffline()) {
            continueGame();
          } else {
            startNewGame();
          }
        }
        return;
      }

      // Active modal navigation (Mochila, Loja, Mapa, Pausa, Enciclopédia, Casa, Oficina, etc.)
      if (modalRef.current !== null) {
        if (action === 'nav_up' || action === 'nav_down' || action === 'nav_left' || action === 'nav_right') {
          navigateModalFocus(action.replace('nav_', '') as Direction);
          return;
        }
        if (action === 'confirm') {
          clickFocusedModalElement();
          return;
        }
        if (action === 'prev_slot') {
          cycleActiveModalTab(-1);
          return;
        }
        if (action === 'next_slot') {
          cycleActiveModalTab(1);
          return;
        }
        if (
          action === 'cancel' ||
          action === 'pause' ||
          (action === 'map' && modalRef.current.type === 'world_map') ||
          (action === 'bag' && modalRef.current.type === 'bag') ||
          (action === 'quests' && modalRef.current.type === 'quests')
        ) {
          if (modalRef.current.type === 'summary') {
            clickFocusedModalElement();
            return;
          }
          setModal(null);
          if (phaseRef.current === 'paused') setPhase('playing');
        }
        return;
      }

      if (curPhase !== 'playing') return;

      // Outdoor gameplay actions
      if (action === 'confirm') {
        executeAction();
        triggerGamepadRumble('light');
      } else if (action === 'cancel') {
        if (photoMode) {
          setPhotoMode(false);
        } else {
          handleWhistle();
        }
      } else if (action === 'bag') {
        keysRef.current.clear();
        dpadDirRef.current = null;
        setModal({ type: 'bag', tab: 'bag' });
      } else if (action === 'quests') {
        keysRef.current.clear();
        dpadDirRef.current = null;
        setModal({ type: 'quests' });
      } else if (action === 'map') {
        keysRef.current.clear();
        dpadDirRef.current = null;
        setModal({ type: 'world_map' });
      } else if (action === 'pause') {
        keysRef.current.clear();
        dpadDirRef.current = null;
        setPhase('paused');
        setModal({ type: 'pause', initialTab: 'menu' });
      } else if (action === 'prev_slot') {
        setActiveSlotIndex((prev) => (prev + ITEM_SLOT_INDEX) % (ITEM_SLOT_INDEX + 1));
      } else if (action === 'next_slot') {
        setActiveSlotIndex((prev) => (prev + 1) % (ITEM_SLOT_INDEX + 1));
      } else if (action === 'horse') {
        const ownsHorse = worldRef.current.animals.some((a) => a.type === 'horse');
        if (ownsHorse) {
          handleToggleHorse();
        } else if (worldRef.current.zone === 'farm') {
          keysRef.current.clear();
          dpadDirRef.current = null;
          setModal({ type: 'workshop' });
        } else {
          handleToggleHorse();
        }
      } else if (action === 'equip_item') {
        if (worldRef.current.player.heldItem && worldRef.current.inventory[worldRef.current.player.heldItem]) {
          setActiveSlotIndex(ITEM_SLOT_INDEX);
        } else {
          setModal({ type: 'bag', tab: 'bag' });
        }
      } else if (action === 'photo_mode') {
        setPhotoMode((p) => !p);
      }
    },
    [continueGame, executeAction, handleToggleHorse, handleWhistle, photoMode, startNewGame]
  );

  const handleGamepadKonami = useCallback(
    (dir: Direction) => {
      if (phaseRef.current !== 'playing' || modalRef.current !== null) return;
      konamiBufferRef.current = [...konamiBufferRef.current.slice(-7), dir];
      if (checkKonamiMatch(konamiBufferRef.current)) {
        konamiBufferRef.current = [];
        const secRes = triggerKonamiSecret(worldRef.current);
        farmAudio.play('secret_chime');
        triggerGamepadRumble('strong');
        window.setTimeout(() => farmAudio.play('firework'), 180);
        if (rendererRef.current) {
          rendererRef.current.spawnBurst(
            'sparkle',
            worldRef.current.player.x,
            worldRef.current.player.y,
            '#ffd166'
          );
        }
        showToast(secRes.message);
        saveWorldOffline(worldRef.current);
        syncHud();
      }
    },
    [showToast, syncHud]
  );

  const gamepadHandlersRef = useRef({
    handleAction: handleGamepadAction,
    handleKonami: handleGamepadKonami,
  });

  useEffect(() => {
    gamepadHandlersRef.current = {
      handleAction: handleGamepadAction,
      handleKonami: handleGamepadKonami,
    };
  }, [handleGamepadAction, handleGamepadKonami]);

  useEffect(() => {
    const syncConnectedPad = (announce?: 'connected' | 'disconnected', rawId?: string) => {
      const pads = readBrowserGamepads();
      const active = pads.find((p) => p && p.connected);
      const nextName = active ? formatControllerName(active.id) : null;
      if (nextName !== controllerNameRef.current) {
        controllerNameRef.current = nextName;
        setControllerName(nextName);
        if (nextName) {
          document.body.dataset.gamepad = 'connected';
        } else {
          delete document.body.dataset.gamepad;
        }
      }
      if (announce === 'connected') {
        const display = nextName || formatControllerName(rawId ?? '');
        showToast(`Controle conectado: ${display}!`);
        triggerGamepadRumble('light');
      } else if (announce === 'disconnected' && !nextName) {
        showToast('Controle desconectado.');
      }
    };

    const onConnected = (e: GamepadEvent) => syncConnectedPad('connected', e.gamepad?.id);
    const onDisconnected = () => syncConnectedPad('disconnected');

    syncConnectedPad();
    window.addEventListener('gamepadconnected', onConnected);
    window.addEventListener('gamepaddisconnected', onDisconnected);
    return () => {
      window.removeEventListener('gamepadconnected', onConnected);
      window.removeEventListener('gamepaddisconnected', onDisconnected);
    };
  }, [showToast]);

  // Isolated Simulation & Hand-Painted 2D Canvas Render Loop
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
      const overlayActive =
        modalRef.current !== null ||
        phaseRef.current === 'paused' ||
        phaseRef.current === 'cutscene';
      const minInterval = overlayActive ? (controllerNameRef.current ? 45 : 180) : 33;
      if (now - lastRenderTime < minInterval) {
        rafId = window.requestAnimationFrame(tick);
        return;
      }
      lastRenderTime = now;

      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(rawDt, 0.05);
      elapsed += dt;

      // Poll physical Bluetooth / USB / Android Gamepad smoothly inside the main loop
      const gpState = gamepadPollerRef.current.poll(readBrowserGamepads(), dt);
      if (gpState.connected) {
        if (controllerNameRef.current !== gpState.controllerName) {
          controllerNameRef.current = gpState.controllerName;
          document.body.dataset.gamepad = 'connected';
          setControllerName(gpState.controllerName);
        }
        if (gpState.dpadJustPressed) {
          gamepadHandlersRef.current.handleKonami(gpState.dpadJustPressed);
        }
        for (const action of gpState.justPressed) {
          gamepadHandlersRef.current.handleAction(action);
        }
        if (modalRef.current !== null && Math.abs(gpState.scrollY) > 0.1) {
          scrollActiveModalContent(gpState.scrollY, dt);
        }
      } else if (controllerNameRef.current !== null) {
        controllerNameRef.current = null;
        delete document.body.dataset.gamepad;
        setControllerName(null);
      }

      const world = worldRef.current;
      const curPhase = phaseRef.current;
      const hasModal = modalRef.current !== null || pendingFishingRef.current !== null;

      // v0.1.1: tap-to-move stops when a modal, cutscene or pause opens —
      // the player must not resume walking to a stale destination after it.
      if (hasModal || curPhase === 'paused' || curPhase === 'cutscene') {
        touchWalkTargetRef.current = null;
        touchWalkStuckRef.current = 0;
      }

      if (curPhase !== 'paused' && curPhase !== 'cutscene') {
        for (const a of world.animals) {
          if (a.heartBubbleTimer > 0) a.heartBubbleTimer = Math.max(0, a.heartBubbleTimer - dt);
          a.moveTimer -= dt;
          if (a.moveTimer <= 0) {
            a.moveTimer = 1.8 + Math.random() * 2.5;
            if (Math.random() < 0.55) {
              const dirs: Direction[] = ['left', 'right', 'up', 'down'];
              const d = dirs[Math.floor(Math.random() * dirs.length)];
              a.dir = d;
              const spd = a.type === 'cow' ? 0.45 : a.type === 'sheep' ? 0.55 : a.type === 'horse' ? 0.85 : 0.78;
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
            const bounds =
              a.type === 'dog'
                ? { minX: 2.0, maxX: 10.5, minY: 5.0, maxY: 7.2 }
                : a.type === 'chicken'
                ? { minX: 12.2, maxX: 17.2, minY: 4.0, maxY: 6.6 }
                : a.type === 'cow'
                ? { minX: 17.5, maxX: 23.2, minY: 4.0, maxY: 7.2 }
                : a.type === 'horse'
                ? { minX: 20.0, maxX: 28.5, minY: 4.2, maxY: 9.2 }
                : { minX: 22.5, maxX: 29.2, minY: 5.0, maxY: 9.6 };

            if (
              nx >= bounds.minX &&
              nx <= bounds.maxX &&
              ny >= bounds.minY &&
              ny <= bounds.maxY &&
              canWalkTo(a.zone, nx, ny, world)
            ) {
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
        if (gpState.connected) {
          mx += gpState.moveX;
          my += gpState.moveY;
        }

        // v0.1.1: tap-to-move is the primary touch movement. A far tap
        // walks to that tile; tapping the current destination again stops
        // the walk; tapping another far tile retargets (cancelling the
        // previous destination). With a controller connected, touch never
        // moves the player — movement is via the controller.
        if (gpState.connected) {
          touchWalkTargetRef.current = null;
          touchWalkStuckRef.current = 0;
        }
        const touchTarget = touchWalkTargetRef.current;
        let touchWalking = false;
        if (Math.abs(mx) < 0.01 && Math.abs(my) < 0.01 && touchTarget && !gpState.connected) {
          const dx = touchTarget.x - world.player.x;
          const dy = touchTarget.y - world.player.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 0.25) {
            touchWalkTargetRef.current = null;
            touchWalkStuckRef.current = 0;
          } else {
            mx = dx / dist;
            my = dy / dist;
            touchWalking = true;
          }
        } else if (touchTarget) {
          touchWalkTargetRef.current = null;
          touchWalkStuckRef.current = 0;
        }

        if (Math.abs(mx) > 0.01 || Math.abs(my) > 0.01) {
          const len = Math.hypot(mx, my);
          if (len > 1) {
            mx /= len;
            my /= len;
          }

          if (Math.abs(mx) > Math.abs(my)) {
            world.player.dir = mx > 0 ? 'right' : 'left';
          } else {
            world.player.dir = my > 0 ? 'down' : 'up';
          }

          const speed = 4.9 * (world.player.ridingHorse ? 1.6 : 1.0);
          const nextX = world.player.x + mx * speed * dt;
          const nextY = world.player.y + my * speed * dt;

          const prevX = world.player.x;
          const prevY = world.player.y;
          if (canWalkPlayer(world, nextX, world.player.y)) world.player.x = nextX;
          if (canWalkPlayer(world, world.player.x, nextY)) world.player.y = nextY;

          if (touchWalking) {
            // Give up if the destination is unreachable (e.g. behind a
            // fence or water) instead of pushing against it forever.
            const moved = Math.hypot(world.player.x - prevX, world.player.y - prevY);
            if (moved < 0.001) {
              touchWalkStuckRef.current += dt;
              if (touchWalkStuckRef.current > 0.5) {
                touchWalkTargetRef.current = null;
                touchWalkStuckRef.current = 0;
              }
            } else {
              touchWalkStuckRef.current = 0;
            }
          }

          world.player.isMoving = true;
          world.player.walkCycle += dt * speed;

          if (portalCooldownRef.current <= 0 && world.interior && checkInteriorExit(world)) {
            // v0.3.1: pisou no tapete da porta — sai do prédio com véu.
            touchWalkTargetRef.current = null;
            touchWalkStuckRef.current = 0;
            portalCooldownRef.current = 0.65;
            setZoneFade(true);
            window.setTimeout(() => {
              exitInterior(worldRef.current);
              syncAudioFromWorld(worldRef.current, phaseRef.current, null, null);
              saveWorldOffline(worldRef.current);
              syncHud();
              setZoneFade(false);
            }, 140);
          }

          if (portalCooldownRef.current <= 0) {
            const portal = checkZonePortal(world);
            if (portal) {
              // A zone change invalidates the tap-to-walk destination.
              touchWalkTargetRef.current = null;
              touchWalkStuckRef.current = 0;
              triggerZoneTransition(portal.targetZone, portal.spawnX, portal.spawnY, portal.dir);
            }
          }

          const facingKey = `${Math.round(world.player.x)},${Math.round(world.player.y)},${world.player.dir}`;
          const nextHint = computeActionHint(world, getActiveEntry());
          if (facingKey !== lastFacingKeyRef.current || nextHint !== lastHintRef.current) {
            lastFacingKeyRef.current = facingKey;
            lastHintRef.current = nextHint;
            const nextInfo = describeFacingTarget(world);
            checkAndNotifyAmbientSecrets();
            setHud((prev) => ({
              ...prev,
              playerX: world.player.x,
              playerY: world.player.y,
              actionHint: nextHint,
              facingInfo: nextInfo,
            }));
          }
        } else {
          world.player.isMoving = false;
        }

        // Ritmo de relógio configurável (relaxed / classic / brisk)
        const secPerTenMins = CLOCK_PACE_SECONDS[world.settings.clockPace] ?? 6.0;
        clockAccumRef.current += dt;
        if (clockAccumRef.current >= secPerTenMins) {
          clockAccumRef.current -= secPerTenMins;
          const wasNight = world.minutes >= 1170;
          world.minutes = Math.min(1380, world.minutes + 10);
          const isNowNight = world.minutes >= 1170;
          if (!wasNight && isNowNight) {
            syncAudioFromWorld(world, phaseRef.current, modalRef.current, null);
          }
          checkAndNotifyAmbientSecrets();
          const roundedMin = Math.floor(world.minutes / 10) * 10;
          if (roundedMin !== lastHudMinuteRef.current) {
            lastHudMinuteRef.current = roundedMin;
            setHud((prev) => ({
              ...prev,
              minutes: world.minutes,
              nowPlayingTitle: farmAudio.getCurrentSong().title,
            }));
          }
        }
      }

      if (curPhase !== 'paused' && curPhase !== 'cutscene') {
        renderer.updateParticles(dt, world);
      }

      const activeEntry = getActiveEntry();
      renderer.render(
        ctx,
        canvasW,
        canvasH,
        world,
        curPhase,
        activeSlotRef.current === ITEM_SLOT_INDEX,
        elapsed,
        dt,
        activeEntry.kind === 'tool' ? activeEntry.id : undefined
      );

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      farmAudio.stopBgm();
    };
  }, [checkAndNotifyAmbientSecrets, getActiveEntry, syncHud, triggerZoneTransition]);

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
    if (Math.hypot(dx, dy) <= 2.3) {
      // Tap near the player (or near something interactable): stop any
      // tap-to-move and act, as before. Tapping near yourself is also how
      // you stop a walk in progress.
      touchWalkTargetRef.current = null;
      touchWalkStuckRef.current = 0;
      executeAction({ tx, ty });
    } else if (e.pointerType === 'touch' && controllerNameRef.current === null) {
      // v0.1.1: tap-to-move is the primary touch movement. A far tap walks
      // to that tile; tapping the current destination again stops the walk;
      // tapping another far tile retargets (cancelling the previous one).
      // With a controller connected, touch never moves the player.
      const current = touchWalkTargetRef.current;
      if (current && Math.hypot(tx + 0.5 - current.x, ty + 0.5 - current.y) < 0.6) {
        touchWalkTargetRef.current = null;
        touchWalkStuckRef.current = 0;
      } else {
        touchWalkTargetRef.current = { x: tx + 0.5, y: ty + 0.5 };
        touchWalkStuckRef.current = 0;
      }
      syncHud();
    } else {
      syncHud();
    }
  };

  return (
    <main
      className="relative w-full h-full overflow-hidden bg-[#1e2d1a]"
      style={{
        fontSize:
          hud.settings.textScale === 'extra'
            ? '20px'
            : hud.settings.textScale === 'grande'
              ? '18px'
              : undefined,
      }}
    >
      <canvas
        ref={canvasRef}
        data-testid="farm-canvas"
        onPointerDown={handleCanvasPointerDown}
        className="smooth-canvas block w-full h-full"
        style={
          hud.settings.highContrast
            ? { filter: 'contrast(1.18) saturate(1.12)' }
            : undefined
        }
      />

      {/* Smooth zone transition veil */}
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

      {phase === 'cutscene' && activeCutscene && (
        <CutsceneOverlay
          cutscene={activeCutscene}
          onChoiceBonus={(villagerId, amount) => {
            worldRef.current.villagers[villagerId].friendship = Math.min(
              600,
              worldRef.current.villagers[villagerId].friendship + amount
            );
            farmAudio.play('pet');
          }}
          onStoryChoice={(choice) => {
            const res = applyStoryChoice(worldRef.current, choice);
            if (res.applied) {
              farmAudio.play('quest');
              saveWorldOffline(worldRef.current);
              refreshSaveSlots();
              showToast(res.message);
              syncHud();
            }
          }}
          onComplete={() => {
            const pendingModal = afterCutsceneModalRef.current;
            afterCutsceneModalRef.current = null;
            setActiveCutscene(null);
            saveWorldOffline(worldRef.current);
            if (pendingModal) {
              setPhase(pendingModal.type === 'summary' ? 'summary' : 'playing');
              setModal(pendingModal);
            } else {
              setPhase('playing');
            }
            syncAudioFromWorld(worldRef.current);
            syncHud();
          }}
        />
      )}

      {phase !== 'title' && phase !== 'cutscene' && (
        <GameHUD
          hud={hud}
          activeSlotIndex={activeSlotIndex}
          activeEntry={getActiveEntry()}
          muted={muted}
          toast={toast}
          controllerName={controllerName}
          photoMode={photoMode}
          onTogglePhotoMode={() => setPhotoMode((p) => !p)}
          onToggleHorse={handleToggleHorse}
          onOpenWorkshop={() => {
            keysRef.current.clear();
            dpadDirRef.current = null;
            setModal({ type: 'workshop' });
          }}
          onSelectSlot={(idx) => setActiveSlotIndex(idx)}
          onAction={() => executeAction()}
          onOpenBag={(tab = 'bag') => {
            keysRef.current.clear();
            dpadDirRef.current = null;
            setModal({ type: 'bag', tab });
          }}
          onOpenWorldMap={() => {
            keysRef.current.clear();
            dpadDirRef.current = null;
            setModal({ type: 'world_map' });
          }}
          onOpenQuests={() => {
            keysRef.current.clear();
            dpadDirRef.current = null;
            setModal({ type: 'quests' });
          }}
          onToggleMute={() => {
            const next = !farmAudio.isMuted();
            farmAudio.setMuted(next);
            setMuted(next);
          }}
          onPause={() => {
            keysRef.current.clear();
            dpadDirRef.current = null;
            setPhase('paused');
            setModal({ type: 'pause', initialTab: 'menu' });
          }}
          onDPadChange={(dir) => {
            dpadDirRef.current = dir;
          }}
        />
      )}

      {pendingFishing && (
        <FishingMinigame
          fishingSkillLevel={worldRef.current.skills.pesca.level}
          onCancel={() => setPendingFishing(null)}
          onFinish={(quality) => {
            const target = pendingFishing;
            setPendingFishing(null);
            const res = resolveFishingCatch(worldRef.current, target.zone, quality);
            if (res.sound) farmAudio.play(res.sound);
            if (res.particle && rendererRef.current) {
              rendererRef.current.spawnBurst(
                res.particle.kind,
                res.particle.tileX,
                res.particle.tileY,
                res.particle.color
              );
            }
            if (res.fainted) {
              handleConfirmSleep(true);
              return;
            }
            if (res.message) showToast(res.message);
            syncHud();
          }}
        />
      )}

      {modal?.type === 'workshop' && (
        <WorkshopModal
          world={worldRef.current}
          onClose={() => setModal(null)}
          onCraft={(recipeId) => {
            const res = craftArtisanItem(worldRef.current, recipeId);
            farmAudio.play(res.ok ? 'craft' : 'error');
            showToast(res.message);
            saveWorldOffline(worldRef.current);
            refreshSaveSlots();
            syncHud();
          }}
        />
      )}

      {modal?.type === 'sprites' && (
        <SpritesModal
          world={worldRef.current}
          onClose={() => setModal(null)}
          onHire={(role: SpriteRole) => {
            const res = hireSprite(worldRef.current, role);
            farmAudio.play(res.ok ? 'fanfare' : 'error');
            showToast(res.message);
            saveWorldOffline(worldRef.current);
            refreshSaveSlots();
            syncHud();
          }}
        />
      )}

      {modal?.type === 'museum' && (
        <MuseumModal
          world={worldRef.current}
          onClose={() => setModal(null)}
          onDonate={(itemId: ItemId) => {
            const res = donateToMuseum(worldRef.current, itemId);
            farmAudio.play(res.ok ? 'fanfare' : 'error');
            showToast(res.message);
            saveWorldOffline(worldRef.current);
            refreshSaveSlots();
            syncHud();
          }}
        />
      )}

      {modal?.type === 'mine_elevator' && (
        <MineElevatorModal
          world={worldRef.current}
          onClose={() => setModal(null)}
          onTravel={(floor, viaElevator) => {
            const res = travelToMineFloor(worldRef.current, floor, { viaElevator });
            farmAudio.play(res.ok ? (res.secretUnlocked || res.powerBerryFound ? 'fanfare' : 'mine') : 'error');
            showToast(res.message);
            if (res.ok) {
              setModal(null);
              saveWorldOffline(worldRef.current);
              refreshSaveSlots();
            }
            syncHud();
          }}
        />
      )}

      {modal?.type === 'festival' && (
        <FestivalModal
          world={worldRef.current}
          onClose={() => setModal(null)}
          onAttend={(offeringItemId?: ItemId) => {
            const res = participateInFestival(worldRef.current, offeringItemId);
            farmAudio.play(res.ok ? 'firework' : 'error');
            showToast(res.message);
            saveWorldOffline(worldRef.current);
            refreshSaveSlots();
            setModal(null);
            syncHud();
          }}
        />
      )}

      <GameModals
        modal={modal}
        world={worldRef.current}
        nowPlayingTrackId={nowPlayingTrackId}
        controllerName={controllerName}
        saveSlotsMeta={saveSlotsMeta}
        onClose={() => {
          const closingSummary = modal?.type === 'summary' ? modal.summary : null;
          setModal(null);
          if (closingSummary) {
            if (
              worldRef.current.story.flags?.avaliacao_pendente &&
              worldRef.current.story.evaluation
            ) {
              worldRef.current.story.flags = {
                ...(worldRef.current.story.flags ?? {}),
                avaliacao_pendente: false,
              };
              saveWorldOffline(worldRef.current);
              playCutsceneById(`final_${worldRef.current.story.evaluation.ending}`);
              return;
            }
            if (worldRef.current.story.flags?.child_arrival_pending) {
              worldRef.current.story.flags = {
                ...(worldRef.current.story.flags ?? {}),
                child_arrival_pending: false,
              };
              saveWorldOffline(worldRef.current);
              playCutsceneById('family_child_arrival');
              return;
            }
            const seasonCs =
              closingSummary.nextDay === 1
                ? getSeasonCutsceneId(closingSummary.nextSeason, closingSummary.nextYear)
                : null;
            if (seasonCs && !worldRef.current.story.seenCutscenes.includes(seasonCs)) {
              playCutsceneById(seasonCs);
              return;
            }
            const storyCs = getStoryCutsceneForMorning(worldRef.current);
            if (storyCs) {
              playCutsceneById(storyCs);
              return;
            }
          }
          if (phase === 'paused' || phase === 'summary') {
            setPhase('playing');
          }
        }}
        onEquipItem={(itemId) => {
          worldRef.current.player.heldItem = itemId;
          setActiveSlotIndex(ITEM_SLOT_INDEX);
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
          farmAudio.play(res.ok ? (res.triggeredCutsceneId ? 'fanfare' : 'pet') : 'error');
          if (res.ok && rendererRef.current) {
            const loc = getVillagerLocation(worldRef.current, villagerId);
            rendererRef.current.spawnBurst('heart', loc.x, loc.y);
          }
          if (res.triggeredCutsceneId) {
            saveWorldOffline(worldRef.current);
            refreshSaveSlots();
            playCutsceneById(res.triggeredCutsceneId);
            syncHud();
            return;
          }
          setModal({
            type: 'dialogue',
            villagerId,
            text: res.text,
            reaction: res.reaction,
            mood: res.reaction === 'love' ? 'blush' : res.reaction === 'like' ? 'happy' : 'neutral',
          });
          syncHud();
        }}
        onOpenShop={(initialTab = 'buy') => setModal({ type: 'shop', initialTab })}
        onOpenMuseum={() => setModal({ type: 'museum' })}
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
        onBuyAnimal={(type: Exclude<AnimalType, 'dog'>) => {
          const res = buyAnimal(worldRef.current, type);
          farmAudio.play(res.ok ? 'pet' : 'error');
          showToast(res.message);
          saveWorldOffline(worldRef.current);
          refreshSaveSlots();
          syncHud();
        }}
        onUpgradeTool={(tool) => {
          const res = upgradeTool(worldRef.current, tool);
          farmAudio.play(res.ok ? 'upgrade' : 'error');
          showToast(res.message);
          saveWorldOffline(worldRef.current);
          refreshSaveSlots();
          syncHud();
        }}
        onBuyFarmUpgrade={(upgradeKey: keyof FarmUpgrades) => {
          const res = buyFarmUpgrade(worldRef.current, upgradeKey);
          farmAudio.play(res.ok ? 'upgrade' : 'error');
          showToast(res.message);
          saveWorldOffline(worldRef.current);
          refreshSaveSlots();
          syncHud();
        }}
        onCookRecipe={(recipeId: string) => {
          const res = cookRecipe(worldRef.current, recipeId);
          farmAudio.play(res.ok ? 'cook' : 'error');
          showToast(res.message);
          saveWorldOffline(worldRef.current);
          refreshSaveSlots();
          syncHud();
        }}
        onClaimQuest={(questId: string) => {
          const res = claimQuestReward(worldRef.current, questId);
          farmAudio.play(res.ok ? 'quest' : 'error');
          showToast(res.message);
          saveWorldOffline(worldRef.current);
          refreshSaveSlots();
          syncHud();
        }}
        onCompleteBounty={(bountyId: string) => {
          const res = completeDailyBounty(worldRef.current, bountyId);
          farmAudio.play(res.ok ? 'quest' : 'error');
          showToast(res.message);
          saveWorldOffline(worldRef.current);
          refreshSaveSlots();
          syncHud();
        }}
        onPinQuest={(questId: string | null) => {
          worldRef.current.pinnedQuestId = questId;
          saveWorldOffline(worldRef.current);
          syncHud();
        }}
        onTravelZone={(zone: ZoneId) => {
          triggerZoneTransition(zone);
        }}
        onUpdateSettings={(patch: Partial<GameSettings>) => {
          worldRef.current.settings = {
            ...worldRef.current.settings,
            ...patch,
          };
          farmAudio.unlock();
          syncAudioFromWorld(worldRef.current, phaseRef.current, modalRef.current, activeCutscene);
          saveWorldOffline(worldRef.current);
          syncHud();
        }}
        onUpdateAppearance={(patch: Partial<PlayerAppearance>) => {
          worldRef.current.player.appearance = {
            ...worldRef.current.player.appearance,
            ...patch,
          };
          saveWorldOffline(worldRef.current);
          syncHud();
        }}
        onNextTrack={() => {
          farmAudio.unlock();
          const nextId = farmAudio.nextJukeboxTrack();
          worldRef.current.settings.jukeboxTrack = nextId;
          setNowPlayingTrackId(nextId);
          saveWorldOffline(worldRef.current);
          syncHud();
        }}
        onTogglePhotoMode={() => setPhotoMode((p) => !p)}
        onRenameFarm={(name: string) => {
          const trimmed = name.trim().slice(0, 28);
          if (!trimmed) return;
          worldRef.current.farmName = trimmed;
          saveWorldOffline(worldRef.current);
          refreshSaveSlots();
          showToast(`Fazenda renomeada para "${trimmed}"!`);
          syncHud();
        }}
        onExportSave={() => serializeWorld(worldRef.current)}
        onImportSave={(json: string) => {
          const parsed = deserializeWorld(json);
          if (!parsed) {
            farmAudio.play('error');
            showToast('Backup inválido! Verifique o texto JSON colado.');
            return;
          }
          worldRef.current = parsed;
          saveWorldOffline(parsed);
          refreshSaveSlots();
          syncAudioFromWorld(parsed);
          setSavedMeta({
            hasSave: true,
            label: `${SEASON_META[parsed.season].name}, Dia ${parsed.day} · Ano ${parsed.year} · ${parsed.gold} G`,
          });
          farmAudio.play('quest');
          showToast(`Backup restaurado! (${parsed.farmName})`);
          syncHud();
        }}
        onSwitchSaveSlot={(slot: SaveSlotNumber) => {
          saveWorldOffline(worldRef.current);
          const loaded = loadWorldOffline(slot);
          if (loaded) {
            worldRef.current = loaded;
            showToast(`Slot ${slot} carregado (${loaded.farmName})!`);
          } else {
            const fresh = createInitialWorldState(`Fazenda Slot ${slot}`);
            fresh.player.heldItem = 'semente_nabo';
            fresh.settings.activeSaveSlot = slot;
            worldRef.current = fresh;
            saveWorldOffline(fresh, slot);
            showToast(`Novo save criado no Slot ${slot}!`);
          }
          refreshSaveSlots();
          syncAudioFromWorld(worldRef.current);
          farmAudio.play('quest');
          setModal(null);
          setPhase('playing');
          syncHud();
        }}
        onDeleteSaveSlot={(slot: SaveSlotNumber) => {
          clearOfflineSave(slot);
          refreshSaveSlots();
          farmAudio.play('hoe');
          showToast(`Slot ${slot} apagado.`);
        }}
        onMarkMailRead={(mailId) => {
          const mail = worldRef.current.mailbox.find((m) => m.id === mailId);
          if (mail && !mail.read) {
            mail.read = true;
            syncHud();
          }
        }}
        onReplayCutscene={(cutsceneId) => {
          playCutsceneById(cutsceneId);
        }}
        onChangeSeason={(targetSeason: Season, weather?: Weather) => {
          const res = jumpToSeason(worldRef.current, targetSeason, weather);
          farmAudio.unlock();
          syncAudioFromWorld(worldRef.current, phaseRef.current, modalRef.current, null);
          farmAudio.play(res.secretUnlocked ? 'secret_chime' : 'fanfare');
          checkAndNotifyAmbientSecrets();
          showToast(res.message);
          saveWorldOffline(worldRef.current);
          refreshSaveSlots();
          syncHud();
        }}
        onLearnTvRecipe={() => {
          const res = learnTvRecipe(worldRef.current);
          farmAudio.play(res.learned ? 'quest' : 'talk');
          showToast(res.message);
          if (res.learned) {
            saveWorldOffline(worldRef.current);
            refreshSaveSlots();
          }
          syncHud();
        }}
        onCheckTvEasterEgg={() => {
          const res = triggerTvEasterEgg(worldRef.current);
          farmAudio.play(res.unlocked ? 'secret_chime' : 'talk');
          showToast(res.message);
          if (res.unlocked) {
            saveWorldOffline(worldRef.current);
            refreshSaveSlots();
          }
          syncHud();
        }}
        onConfirmSleep={() => handleConfirmSleep(false)}
        onSaveNow={() => {
          const ok = saveWorldOffline(worldRef.current);
          refreshSaveSlots();
          farmAudio.play(ok ? 'coin' : 'error');
          if (ok) {
            setSavedMeta({
              hasSave: true,
              label: `${SEASON_META[worldRef.current.season].name}, Dia ${worldRef.current.day} · Ano ${worldRef.current.year} · ${worldRef.current.gold} G`,
            });
            showToast(`Fazenda salva offline no Slot ${worldRef.current.settings.activeSaveSlot ?? 1}!`);
          } else {
            showToast('Não foi possível salvar neste navegador.');
          }
        }}
        onRestartFarm={() => {
          clearOfflineSave(worldRef.current.settings.activeSaveSlot ?? 1);
          refreshSaveSlots();
          startNewGame();
        }}
        onReturnTitle={() => {
          saveWorldOffline(worldRef.current);
          refreshSaveSlots();
          setModal(null);
          setPhase('title');
        }}
      />
    </main>
  );
}
