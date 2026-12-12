import React, { useEffect, useMemo, useRef } from 'react';
import {
  Backpack,
  BookOpen,
  Camera,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Compass,
  Gamepad2,
  Hammer,
  Map as MapIcon,
  Music,
  Pause,
  ScrollText,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  ITEMS,
  MAP_COLS,
  MAP_ROWS,
  SEASON_META,
  TOOL_DEFS,
  TOOL_TIER_NAMES,
  VILLAGERS,
  VILLAGER_LIST,
  WEEKDAYS_PT,
  ZONE_MAPS,
  type TileKind,
} from '../game/data';
import { formatClock } from '../game/engine';
import type {
  Direction,
  GameSettings,
  HotbarEntry,
  ItemId,
  Season,
  ToolId,
  ToolTier,
  Weather,
  ZoneId,
} from '../game/types';
import { ItemPixelIcon, SeasonPixelIcon, ToolPixelIcon, WeatherPixelIcon } from './PixelIcons';
import { useIsTouchDevice } from '../hooks/useIsTouchDevice';

export type JournalTab = 'bag' | 'quests' | 'almanac' | 'story' | 'mail' | 'village' | 'calendar';

export interface HudSnapshot {
  day: number;
  season: Season;
  year: number;
  minutes: number;
  weather: Weather;
  gold: number;
  stamina: number;
  maxStamina: number;
  fatigue: number;
  waterCanLevel: number;
  maxWaterCan: number;
  zone: ZoneId;
  /** v0.3.1: nome do interior atual (null = ao ar livre). */
  interiorName?: string | null;
  playerX: number;
  playerY: number;
  heldItem: ItemId | null;
  heldItemCount: number;
  unreadMailCount: number;
  claimableQuestsCount: number;
  activeQuestTitle: string | null;
  activeQuestProgress: string | null;
  activeQuestReady: boolean;
  /** v1.0.0: objetivo atual da história, sempre visível. */
  storyObjectiveTitle?: string;
  storyObjectiveDetail?: string;
  facingInfo: string | null;
  nowPlayingTitle: string;
  settings: GameSettings;
  toolTiers: Record<'enxada' | 'picareta' | 'regador' | 'foice' | 'machado', ToolTier>;
  actionHint: string;
  mineFloor: number;
  hasHorse: boolean;
  ridingHorse: boolean;
}

interface GameHUDProps {
  hud: HudSnapshot;
  activeSlotIndex: number; // 0..6 ferramentas, 7 = item equipado
  activeEntry: HotbarEntry;
  muted: boolean;
  toast: string | null;
  controllerName?: string | null;
  photoMode?: boolean;
  onTogglePhotoMode?: () => void;
  onToggleHorse?: () => void;
  onOpenWorkshop?: () => void;
  onSelectSlot: (idx: number) => void;
  onAction: () => void;
  onOpenBag: (tab?: JournalTab) => void;
  onOpenWorldMap: () => void;
  onOpenQuests: () => void;
  onToggleMute: () => void;
  onPause: () => void;
  onDPadChange: (dir: Direction | null) => void;
}

const TOOL_ORDER: ToolId[] = ['mao', 'enxada', 'picareta', 'regador', 'foice', 'machado', 'vara'];
const ITEM_SLOT_INDEX = TOOL_ORDER.length;
const TIER_DOT_COLOR: Record<ToolTier, string> = {
  0: 'transparent',
  1: '#d47838',
  2: '#aeb9c4',
  3: '#f2be22',
  4: '#4ceeff',
  5: '#d7e6f5',
};

function tileMinimapColor(tile: TileKind, zone: ZoneId): string {
  if (tile === 'water') return zone === 'beach' ? '#2498c9' : '#3a9fd1';
  if (tile === 'hotspring') return '#5ce0d4';
  if (tile === 'pier') return '#b87a3d';
  if (tile === 'soil_open') return '#b0834a';
  if (tile === 'greenhouse_soil') return '#79d0db';
  if (tile === 'greenhouse_wall') return '#b5f3ff';
  if (tile === 'path') return zone === 'mine' ? '#856c54' : '#e0c492';
  if (tile === 'sand') return '#f0d490';
  if (tile === 'cave_floor') return '#52443d';
  if (tile === 'cave_wall') return '#29211e';
  if (tile === 'mine_ladder') return '#ffd859';
  if (tile === 'tree') return '#2e6930';
  if (tile === 'library_wall' || tile === 'museum_counter') return '#685aa6';
  if (tile === 'sprite_hut') return '#e04f4f';
  if (tile === 'carpenter_wall' || tile === 'carpenter_counter' || tile === 'workshop_bench') return '#9c622b';
  if (tile.startsWith('portal_')) return '#ffd859';
  if (
    tile === 'house_wall' ||
    tile === 'house_door' ||
    tile === 'barn_wall' ||
    tile === 'coop_wall' ||
    tile === 'windmill' ||
    tile === 'shop_wall' ||
    tile === 'shop_counter' ||
    tile === 'inn_wall' ||
    tile === 'forge_wall' ||
    tile === 'forge_counter' ||
    tile === 'beach_shack'
  ) {
    return '#c95b3c';
  }
  if (tile === 'goddess_shrine') return '#32d49a';
  if (tile === 'fountain') return '#72d4f5';
  return '#68ad49';
}

const ZoneMinimap: React.FC<{
  zone: ZoneId;
  playerX: number;
  playerY: number;
  onOpenWorldMap: () => void;
}> = React.memo(({ zone, playerX, playerY, onOpenWorldMap }) => {
  const map = ZONE_MAPS[zone];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const villagersHere = useMemo(
    () => VILLAGER_LIST.filter((vid) => VILLAGERS[vid].homeZone === zone).map((vid) => VILLAGERS[vid]),
    [zone]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const scale = 3;
    ctx.clearRect(0, 0, MAP_COLS * scale, MAP_ROWS * scale);
    for (let y = 0; y < MAP_ROWS; y++) {
      for (let x = 0; x < MAP_COLS; x++) {
        ctx.fillStyle = tileMinimapColor(map.tiles[y][x], zone);
        ctx.fillRect(x * scale, y * scale, scale, scale);
      }
    }

    for (const v of villagersHere) {
      ctx.beginPath();
      ctx.arc((v.x + 0.5) * scale, (v.y + 0.5) * scale, 2.6, 0, Math.PI * 2);
      ctx.fillStyle = '#ff7aa2';
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = '#3a1622';
      ctx.stroke();
    }

    const px = Math.max(0.8, Math.min(MAP_COLS - 0.8, playerX + 0.5)) * scale;
    const py = Math.max(0.8, Math.min(MAP_ROWS - 0.8, playerY + 0.5)) * scale;
    ctx.beginPath();
    ctx.arc(px, py, 3.8, 0, Math.PI * 2);
    ctx.fillStyle = '#fff9cc';
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = '#47230a';
    ctx.stroke();
  }, [map, playerX, playerY, villagersHere, zone]);

  return (
    <button
      type="button"
      tabIndex={-1}
      onClick={(e) => {
        e.currentTarget.blur();
        onOpenWorldMap();
      }}
      title="Clique para abrir o Mapa do Vale (Tab)"
      aria-label={`Minimapa de ${map.name}. Clique para abrir o Mapa do Vale.`}
      className="hidden sm:flex flex-col items-center gap-0.5 hm-wood-panel rounded-xl p-1.5 pointer-events-auto cursor-pointer hover:brightness-105 transition"
    >
      <canvas
        ref={canvasRef}
        width={MAP_COLS * 3}
        height={MAP_ROWS * 3}
        className="w-[104px] h-[72px] rounded-md border border-[#5b361a] bg-[#2b4224]"
        aria-hidden="true"
      />
      <div className="flex items-center gap-1 text-[9px] font-extrabold text-[#4f2e16] leading-none">
        <Compass className="w-2.5 h-2.5 text-[#9c5a08]" />
        <span>{map.shortName}</span>
      </div>
    </button>
  );
});

export const GameHUD: React.FC<GameHUDProps> = ({
  hud,
  activeSlotIndex,
  activeEntry,
  muted,
  toast,
  controllerName = null,
  photoMode = false,
  onTogglePhotoMode,
  onToggleHorse,
  onOpenWorkshop,
  onSelectSlot,
  onAction,
  onOpenBag,
  onOpenWorldMap,
  onOpenQuests,
  onToggleMute,
  onPause,
  onDPadChange,
}) => {
  const seasonMeta = SEASON_META[hud.season];
  const weekday = WEEKDAYS_PT[(hud.day - 1) % 7];
  const staminaPct = Math.max(0, Math.min(100, Math.round((hud.stamina / hud.maxStamina) * 100)));
  const fatiguePct = Math.max(0, Math.min(100, Math.round(hud.fatigue)));
  const lowStamina = staminaPct <= 25;
  const highFatigue = fatiguePct >= 60;

  if (photoMode) {
    return (
      <div className="fixed inset-0 z-20 pointer-events-none flex items-end justify-end p-3">
        <button
          type="button"
          onClick={onTogglePhotoMode}
          className="pointer-events-auto hm-wood-dark px-3.5 py-2 rounded-xl text-xs font-extrabold text-[#fff8e0] flex items-center gap-1.5 cursor-pointer"
        >
          <Camera className="w-4 h-4 text-[#ffd166]" />
          <span>Sair do Modo Foto (V)</span>
        </button>
      </div>
    );
  }

  const bindDPad = (dir: Direction) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      e.currentTarget.setPointerCapture?.(e.pointerId);
      onDPadChange(dir);
    },
    onPointerUp: (e: React.PointerEvent) => {
      e.preventDefault();
      onDPadChange(null);
    },
    onPointerCancel: () => onDPadChange(null),
    onPointerLeave: () => onDPadChange(null),
  });

  const getToolTier = (toolId: ToolId): ToolTier => {
    if (toolId !== 'mao' && toolId !== 'vara') {
      return hud.toolTiers[toolId];
    }
    return 0;
  };

  const activeLabel =
    activeEntry.kind === 'tool'
      ? activeEntry.id === 'regador'
        ? `Regador${getToolTier('regador') > 0 ? ` (${TOOL_TIER_NAMES[getToolTier('regador')]})` : ''} · ${hud.waterCanLevel}/${hud.maxWaterCan}`
        : `${TOOL_DEFS[activeEntry.id].name}${getToolTier(activeEntry.id) > 0 ? ` (${TOOL_TIER_NAMES[getToolTier(activeEntry.id)]})` : ''}`
      : ITEMS[activeEntry.id].name;

  // v0.1.1: on touch devices the D-pad is driven by input capability, not
  // viewport width. The old `grid md:hidden` hid it on tablets in landscape
  // (>= 768px), which removed the only touch movement control there.
  const isTouchDevice = useIsTouchDevice();
  const dpadVisibilityClass =
    hud.settings.dpadMode === 'hidden'
      ? 'hidden'
      : hud.settings.dpadMode === 'always'
      ? 'grid'
      : controllerName
      ? 'hidden'
      : isTouchDevice
      ? 'grid'
      : 'grid md:hidden';
  // Whether the D-pad occupies the left slot at desktop/tablet widths
  // (md+). Used to keep the quickbar centred: the spacer below is only
  // needed when the D-pad is hidden at those widths.
  const dpadVisibleAtMd =
    hud.settings.dpadMode === 'always' ||
    (hud.settings.dpadMode === 'auto' && !controllerName && isTouchDevice);

  return (
    <div className="fixed inset-0 z-20 pointer-events-none flex flex-col justify-between p-2 sm:p-3">
      {/* TOP BAR CLUSTER */}
      <div className="flex items-start justify-between gap-1.5 sm:gap-2 w-full">
        {/* Top-Left: Status Plaque + Optional Compact Active Quest Tracker */}
        <div className="flex flex-col items-start gap-1.5 min-w-0 flex-1 max-w-[208px] sm:max-w-[260px]">
          <div
            className="hm-wood-panel rounded-xl px-2 py-1.5 sm:px-3 sm:py-2 pointer-events-auto flex flex-col gap-1 w-full"
            aria-label="Status da Fazenda"
          >
            <div className="flex items-center justify-between gap-1.5">
              <div className="flex items-center gap-1 min-w-0">
                <SeasonPixelIcon season={hud.season} className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                <span className="font-pixel text-[10px] sm:text-xs font-bold text-[#3a2314] whitespace-nowrap">
                  {seasonMeta.short} {hud.day}
                  <span className="hidden sm:inline"> · {weekday}</span>
                </span>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <WeatherPixelIcon weather={hud.weather} className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span className="font-pixel text-[10px] sm:text-xs font-bold tabular-nums text-[#5b361a] whitespace-nowrap">
                  {formatClock(hud.minutes)}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-1.5">
              {/* Dual Stamina + Fatigue Bars */}
              <div className="flex flex-col gap-0.5 flex-1 min-w-0">
                <div className="flex items-center gap-1">
                  <span className="text-[9px] font-extrabold text-[#6b4222] w-4 shrink-0">EN</span>
                  <div
                    className="relative h-2 flex-1 rounded-sm bg-[#4a2a14] overflow-hidden border border-[#2c170a]"
                    role="progressbar"
                    aria-label="Energia"
                    aria-valuenow={Math.round(hud.stamina)}
                    aria-valuemin={0}
                    aria-valuemax={hud.maxStamina}
                  >
                    <div
                      className="h-full transition-transform duration-200 origin-left"
                      style={{
                        transform: `scaleX(${staminaPct / 100})`,
                        backgroundColor: lowStamina ? '#e53946' : '#53b848',
                      }}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <span className="text-[9px] font-extrabold text-[#6b4222] w-4 shrink-0">FD</span>
                  <div
                    className="relative h-1.5 flex-1 rounded-sm bg-[#4a2a14] overflow-hidden border border-[#2c170a]"
                    role="progressbar"
                    aria-label="Fadiga"
                    aria-valuenow={fatiguePct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <div
                      className="h-full transition-transform duration-200 origin-left"
                      style={{
                        transform: `scaleX(${fatiguePct / 100})`,
                        backgroundColor: highFatigue ? '#d9483b' : '#58a6e2',
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Gold Readout */}
              <div
                className="font-pixel text-[11px] sm:text-sm font-bold tabular-nums text-[#9c5a08] whitespace-nowrap shrink-0"
                data-testid="hud-gold"
              >
                {hud.gold} G
              </div>
            </div>
          </div>

          {/* Optional Compact 1-Line Active Quest Tracker */}
          {hud.settings.showQuestTracker && hud.storyObjectiveTitle && (
            <div
              className="hidden sm:flex items-center gap-1.5 hm-wood-dark rounded-lg px-2.5 py-1 max-w-full"
              title={hud.storyObjectiveDetail}
              data-testid="hud-story-objective"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#ffd166] shrink-0" />
              <span className="text-[11px] font-bold text-[#fff8e0] truncate">
                {hud.storyObjectiveTitle}
              </span>
            </div>
          )}
          {hud.settings.showQuestTracker && hud.activeQuestTitle && (
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenQuests();
              }}
              aria-label={`Missão ativa: ${hud.activeQuestTitle}`}
              className="hidden sm:flex items-center gap-1.5 hm-wood-dark rounded-lg px-2.5 py-1 pointer-events-auto cursor-pointer max-w-full text-left hover:brightness-110"
            >
              {hud.activeQuestReady ? (
                <Sparkles className="w-3.5 h-3.5 text-[#ffd166] shrink-0" />
              ) : (
                <ScrollText className="w-3.5 h-3.5 text-[#ffd166] shrink-0" />
              )}
              <span className="text-[11px] font-bold text-[#fff8e0] truncate">
                {hud.activeQuestTitle}
              </span>
              {hud.activeQuestProgress && (
                <span
                  className={`text-[10px] font-extrabold tabular-nums shrink-0 ${
                    hud.activeQuestReady ? 'text-[#8ce99a]' : 'text-[#ffd88a]'
                  }`}
                >
                  {hud.activeQuestReady ? 'Pronta!' : hud.activeQuestProgress}
                </span>
              )}
            </button>
          )}
        </div>

        {/* Top-Right: World Map, Quests, Audio, Pause + Live Minimap below */}
        <div className="flex flex-col items-end gap-1.5">
          <div className="flex items-center gap-1 sm:gap-1.5 pointer-events-auto">
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenWorldMap();
              }}
              aria-label="Abrir Mapa do Vale"
              title="Mapa do Vale (Tab)"
              className="hm-wood-dark min-h-[42px] sm:min-h-[44px] px-2.5 sm:px-3 rounded-xl flex items-center gap-1.5 text-xs font-bold text-[#fff8e0] cursor-pointer whitespace-nowrap shrink-0"
            >
              <MapIcon className="w-4 h-4 text-[#ffd166] shrink-0" />
              <span className="hidden sm:inline">
                {hud.interiorName ?? ZONE_MAPS[hud.zone].name}
                {!hud.interiorName && hud.zone === 'mine' ? ` · A${hud.mineFloor}` : ''}
              </span>
              <span className="sm:hidden">
                {hud.interiorName ?? ZONE_MAPS[hud.zone].shortName}
                {!hud.interiorName && hud.zone === 'mine' ? ` A${hud.mineFloor}` : ''}
              </span>
            </button>

            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenQuests();
              }}
              aria-label="Abrir Quadro de Missões"
              title="Missões do Vale (Q)"
              className="relative hm-wood-dark min-w-[42px] min-h-[42px] sm:min-w-[44px] sm:min-h-[44px] rounded-xl flex items-center justify-center text-[#ffe8b3] cursor-pointer shrink-0"
            >
              <ScrollText className="w-4 h-4 sm:w-5 sm:h-5" />
              {hud.claimableQuestsCount > 0 && (
                <span
                  className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#3ea84b] border border-[#fff8e0] text-[9px] font-extrabold text-white flex items-center justify-center"
                  aria-label={`${hud.claimableQuestsCount} missões prontas`}
                >
                  {hud.claimableQuestsCount}
                </span>
              )}
            </button>

            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleMute();
              }}
              aria-label={muted ? 'Ativar som' : 'Silenciar som'}
              title={muted ? 'Ativar música e sons (M)' : `Tocando: ${hud.nowPlayingTitle} (M para mutar)`}
              className="hm-wood-dark min-w-[42px] min-h-[42px] sm:min-w-[44px] sm:min-h-[44px] rounded-xl flex items-center justify-center text-[#fff8e0] cursor-pointer shrink-0"
            >
              {muted ? <VolumeX className="w-4 h-4 sm:w-5 sm:h-5 text-[#f4a261]" /> : <Volume2 className="w-4 h-4 sm:w-5 sm:h-5" />}
            </button>

            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onPause();
              }}
              aria-label="Pausar e Opções"
              title="Pausa, Opções e Vitrola (Esc)"
              className="hm-wood-dark min-w-[42px] min-h-[42px] sm:min-w-[44px] sm:min-h-[44px] rounded-xl flex items-center justify-center text-[#fff8e0] cursor-pointer shrink-0"
            >
              <Pause className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>

          {/* Toggleable Live Minimap for 32x22 World */}
          {hud.settings.showMinimap && !hud.interiorName && (
            <ZoneMinimap
              zone={hud.zone}
              playerX={hud.playerX}
              playerY={hud.playerY}
              onOpenWorldMap={onOpenWorldMap}
            />
          )}

          {/* Subtle Desktop Scene Soundtrack Readout */}
          {!muted && hud.nowPlayingTitle && (
            <div
              className="hidden sm:flex items-center gap-1 hm-wood-dark rounded-lg px-2 py-0.5 text-[10px] font-bold text-[#ffe9b8] max-w-[148px]"
              title={`Música da cena: ${hud.nowPlayingTitle}`}
              data-testid="hud-now-playing"
            >
              <Music className="w-3 h-3 text-[#ffd166] shrink-0" />
              <span className="truncate">{hud.nowPlayingTitle}</span>
            </div>
          )}

          {/* Subtle Connected Gamepad / Controller Indicator */}
          {controllerName && (
            <div
              className="flex items-center gap-1 hm-wood-dark rounded-lg px-2 py-0.5 text-[10px] font-bold text-[#b8f7c4] max-w-[156px]"
              title={`Controle conectado: ${controllerName}`}
              data-testid="hud-gamepad-badge"
            >
              <Gamepad2 className="w-3.5 h-3.5 text-[#7ae582] shrink-0" />
              <span className="truncate">{controllerName}</span>
            </div>
          )}
        </div>
      </div>

      {/* BOTTOM THUMB ZONE */}
      <div className="flex flex-col items-center gap-1.5 w-full">
        {/* Feedback Toast OR Facing Target Inspector */}
        {toast ? (
          <div
            role="status"
            className="hm-wood-dark rounded-lg px-3 py-1 text-xs sm:text-sm font-bold text-[#fff8d6] text-center max-w-[90vw] truncate"
          >
            {toast}
          </div>
        ) : hud.settings.showTileInspector && hud.facingInfo ? (
          <div className="hm-wood-dark/95 rounded-lg px-3 py-0.5 text-[11px] sm:text-xs font-bold text-[#ffe9b8] text-center max-w-[88vw] truncate">
            {hud.facingInfo}
          </div>
        ) : null}

        {/* Controls Row: Virtual D-Pad (Left) · Quickbar (Center) · Action & Bag (Right) */}
        <div className="w-full flex items-end justify-between gap-2">
          {/* Left: Virtual D-Pad (responsive based on dpadMode) */}
          <div
            className={`pointer-events-auto ${dpadVisibilityClass} grid-cols-3 grid-rows-3 gap-1 w-[112px] h-[112px] sm:w-[120px] sm:h-[120px] shrink-0`}
            aria-label="Direcional de movimento"
          >
            <div />
            <button
              type="button"
              tabIndex={-1}
              aria-label="Mover para cima"
              {...bindDPad('up')}
              className="hm-wood-dark rounded-lg flex items-center justify-center active:translate-y-0.5 cursor-pointer"
            >
              <ChevronUp className="w-5 h-5 text-[#ffe8b3]" />
            </button>
            <div />
            <button
              type="button"
              tabIndex={-1}
              aria-label="Mover para esquerda"
              {...bindDPad('left')}
              className="hm-wood-dark rounded-lg flex items-center justify-center active:translate-y-0.5 cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5 text-[#ffe8b3]" />
            </button>
            <div className="rounded-md bg-[#3c220f]/80 border border-[#7b4a24]" />
            <button
              type="button"
              tabIndex={-1}
              aria-label="Mover para direita"
              {...bindDPad('right')}
              className="hm-wood-dark rounded-lg flex items-center justify-center active:translate-y-0.5 cursor-pointer"
            >
              <ChevronRight className="w-5 h-5 text-[#ffe8b3]" />
            </button>
            <div />
            <button
              type="button"
              tabIndex={-1}
              aria-label="Mover para baixo"
              {...bindDPad('down')}
              className="hm-wood-dark rounded-lg flex items-center justify-center active:translate-y-0.5 cursor-pointer"
            >
              <ChevronDown className="w-5 h-5 text-[#ffe8b3]" />
            </button>
            <div />
          </div>

          {/* Spacer on desktop when D-pad is hidden so Quickbar stays perfectly centered */}
          {!dpadVisibleAtMd && <div className="hidden md:block w-[104px] shrink-0" />}

          {/* Center: Unified Tool & Seed Quickbar */}
          <div className="pointer-events-auto hidden md:flex flex-col items-center gap-1">
            <span className="hm-wood-dark rounded-md px-2.5 py-0.5 text-[11px] font-bold text-[#fff8dc] whitespace-nowrap">
              {activeLabel}
            </span>
            <div className="hm-wood-panel rounded-xl p-1.5 flex items-center gap-1.5">
              {TOOL_ORDER.map((toolId, idx) => {
                const selected = activeSlotIndex === idx;
                const tier = getToolTier(toolId);
                return (
                  <button
                    key={toolId}
                    type="button"
                    tabIndex={-1}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onSelectSlot(idx);
                    }}
                    aria-label={`${TOOL_DEFS[toolId].name} (Tecla ${idx + 1})`}
                    aria-pressed={selected}
                    className={`relative min-w-[46px] min-h-[46px] rounded-lg flex flex-col items-center justify-center cursor-pointer transition-transform ${
                      selected
                        ? 'bg-[#ffd88a] border-2 border-[#4a2711] scale-105'
                        : 'bg-[#e8d5b0] border-2 border-[#9e6e3e] hover:bg-[#f2e2c2]'
                    }`}
                  >
                    <ToolPixelIcon tool={toolId} className="w-6 h-6" />
                    <span className="absolute top-0.5 left-1 text-[9px] font-pixel font-bold text-[#5b361a]">
                      {idx + 1}
                    </span>
                    {tier > 0 && (
                      <span
                        className="absolute top-1 right-1 w-2 h-2 rounded-full border border-[#3a2314]"
                        style={{ backgroundColor: TIER_DOT_COLOR[tier] }}
                        title={TOOL_TIER_NAMES[tier]}
                      />
                    )}
                    {toolId === 'regador' && (
                      <span className="absolute bottom-0.5 right-1 text-[9px] font-bold tabular-nums text-[#1d5a8a]">
                        {hud.waterCanLevel}
                      </span>
                    )}
                  </button>
                );
              })}

              {/* Slot do item equipado */}
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  if (hud.heldItem) {
                    onSelectSlot(ITEM_SLOT_INDEX);
                  } else {
                    onOpenBag('bag');
                  }
                }}
                aria-label={
                  hud.heldItem
                    ? `Item equipado: ${ITEMS[hud.heldItem].name} (Tecla ${ITEM_SLOT_INDEX + 1})`
                    : `Abrir mochila para equipar semente ou item (Tecla ${ITEM_SLOT_INDEX + 1})`
                }
                aria-pressed={activeSlotIndex === ITEM_SLOT_INDEX}
                className={`relative min-w-[46px] min-h-[46px] rounded-lg flex flex-col items-center justify-center cursor-pointer transition-transform ${
                  activeSlotIndex === ITEM_SLOT_INDEX
                    ? 'bg-[#ffd88a] border-2 border-[#4a2711] scale-105'
                    : 'bg-[#e8d5b0] border-2 border-[#9e6e3e] hover:bg-[#f2e2c2]'
                }`}
              >
                {hud.heldItem ? (
                  <>
                    <ItemPixelIcon itemId={hud.heldItem} className="w-6 h-6" />
                    <span className="absolute bottom-0.5 right-1 text-[10px] font-extrabold tabular-nums text-[#3a2314]">
                      {hud.heldItemCount}
                    </span>
                  </>
                ) : (
                  <Backpack className="w-5 h-5 text-[#7c502b]" />
                )}
                <span className="absolute top-0.5 left-1 text-[9px] font-pixel font-bold text-[#5b361a]">
                  {ITEM_SLOT_INDEX + 1}
                </span>
              </button>
            </div>
          </div>

          {/* Right: Action Button (A) + Horse/Workshop + Bag + Almanac/Journal */}
          <div className="pointer-events-auto flex flex-col items-end gap-1.5 shrink-0">
            <div className="flex items-center gap-1.5">
              {hud.hasHorse && onToggleHorse && (
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onToggleHorse();
                  }}
                  aria-label={hud.ridingHorse ? 'Desmontar do cavalo' : 'Montar no cavalo'}
                  title={hud.ridingHorse ? 'Desmontar de Relâmpago (H)' : 'Montar em Relâmpago (H)'}
                  className={`min-w-[44px] min-h-[44px] px-2 rounded-xl flex items-center justify-center text-xs font-extrabold cursor-pointer ${
                    hud.ridingHorse
                      ? 'bg-[#d48b1c] border-2 border-[#fff4c2] text-white'
                      : 'hm-wood-dark text-[#ffe8b3]'
                  }`}
                >
                  <span>🐎</span>
                </button>
              )}
              {hud.zone === 'farm' && onOpenWorkshop && (
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onOpenWorkshop();
                  }}
                  aria-label="Abrir Oficina Artesanal"
                  title="Oficina Artesanal (G)"
                  className="hidden sm:flex hm-wood-dark min-w-[44px] min-h-[44px] rounded-xl items-center justify-center text-[#ffe8b3] cursor-pointer"
                >
                  <Hammer className="w-5 h-5" />
                </button>
              )}
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onOpenBag('almanac');
                }}
                aria-label="Abrir Enciclopédia, História e Correio"
                title="Diário e Enciclopédia"
                className="relative hm-wood-dark min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-[#ffe8b3] cursor-pointer"
              >
                <BookOpen className="w-5 h-5" />
                {hud.unreadMailCount > 0 && (
                  <span
                    className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#e53935] border border-[#fff8e0] text-[9px] font-extrabold text-white flex items-center justify-center"
                    aria-label={`${hud.unreadMailCount} cartas novas`}
                  >
                    {hud.unreadMailCount}
                  </span>
                )}
              </button>
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onOpenBag('bag');
                }}
                aria-label="Abrir Mochila"
                title="Mochila (B)"
                className="hm-wood-dark min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-[#ffe8b3] cursor-pointer"
              >
                <Backpack className="w-5 h-5" />
              </button>
            </div>

            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onAction();
              }}
              aria-label={`Executar ação: ${hud.actionHint}`}
              className="hm-btn min-w-[96px] min-h-[54px] px-4 rounded-2xl flex items-center justify-center gap-2 font-pixel text-xs sm:text-sm font-bold cursor-pointer"
            >
              <span className="w-6 h-6 rounded-full bg-[#3f200c] text-[#ffd88a] flex items-center justify-center text-xs shrink-0">
                A
              </span>
              <span className="whitespace-nowrap">{hud.actionHint}</span>
            </button>
          </div>
        </div>

        {/* Mobile Compact Tool Strip (shown below D-Pad/A only on small viewports) */}
        <div className="pointer-events-auto flex md:hidden items-center justify-center gap-1 hm-wood-panel rounded-xl p-1 w-full max-w-[430px]">
          {TOOL_ORDER.map((toolId, idx) => {
            const selected = activeSlotIndex === idx;
            const tier = getToolTier(toolId);
            return (
              <button
                key={toolId}
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onSelectSlot(idx);
                }}
                aria-label={TOOL_DEFS[toolId].name}
                aria-pressed={selected}
                className={`relative flex-1 min-h-[44px] rounded-lg flex items-center justify-center cursor-pointer ${
                  selected
                    ? 'bg-[#ffd88a] border-2 border-[#4a2711]'
                    : 'bg-[#e8d5b0] border border-[#9e6e3e]'
                }`}
              >
                <ToolPixelIcon tool={toolId} className="w-6 h-6" />
                {tier > 0 && (
                  <span
                    className="absolute top-1 right-1 w-2 h-2 rounded-full border border-[#3a2314]"
                    style={{ backgroundColor: TIER_DOT_COLOR[tier] }}
                  />
                )}
                {toolId === 'regador' && (
                  <span className="absolute bottom-0.5 right-1 text-[9px] font-bold tabular-nums text-[#1d5a8a]">
                    {hud.waterCanLevel}
                  </span>
                )}
              </button>
            );
          })}
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              if (hud.heldItem) onSelectSlot(ITEM_SLOT_INDEX);
              else onOpenBag('bag');
            }}
            aria-label={hud.heldItem ? ITEMS[hud.heldItem].name : 'Escolher semente ou item'}
            aria-pressed={activeSlotIndex === ITEM_SLOT_INDEX}
            className={`relative flex-1 min-h-[44px] rounded-lg flex items-center justify-center cursor-pointer ${
              activeSlotIndex === ITEM_SLOT_INDEX
                ? 'bg-[#ffd88a] border-2 border-[#4a2711]'
                : 'bg-[#e8d5b0] border border-[#9e6e3e]'
            }`}
          >
            {hud.heldItem ? (
              <>
                <ItemPixelIcon itemId={hud.heldItem} className="w-6 h-6" />
                <span className="absolute bottom-0.5 right-1 text-[9px] font-extrabold tabular-nums text-[#3a2314]">
                  {hud.heldItemCount}
                </span>
              </>
            ) : (
              <Backpack className="w-5 h-5 text-[#7c502b]" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
