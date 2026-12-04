import React from 'react';
import {
  Backpack,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  MapPin,
  Pause,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ITEMS, SEASON_META, TOOL_DEFS, WEEKDAYS_PT, ZONE_MAPS } from '../game/data';
import { formatClock } from '../game/engine';
import type { Direction, HotbarEntry, ItemId, Season, ToolId, Weather, ZoneId } from '../game/types';
import { ItemPixelIcon, SeasonPixelIcon, ToolPixelIcon, WeatherPixelIcon } from './PixelIcons';

export interface HudSnapshot {
  day: number;
  season: Season;
  year: number;
  minutes: number;
  weather: Weather;
  gold: number;
  stamina: number;
  maxStamina: number;
  waterCanLevel: number;
  maxWaterCan: number;
  zone: ZoneId;
  heldItem: ItemId | null;
  heldItemCount: number;
  actionHint: string;
}

interface GameHUDProps {
  hud: HudSnapshot;
  activeSlotIndex: number; // 0..4 tools, 5 = held item
  activeEntry: HotbarEntry;
  muted: boolean;
  toast: string | null;
  onSelectSlot: (idx: number) => void;
  onAction: () => void;
  onOpenBag: (tab?: 'bag' | 'village' | 'calendar') => void;
  onTravelZone: (zone: ZoneId) => void;
  onToggleMute: () => void;
  onPause: () => void;
  onDPadChange: (dir: Direction | null) => void;
}

const TOOL_ORDER: ToolId[] = ['mao', 'enxada', 'regador', 'foice', 'vara'];
const ZONE_ORDER: ZoneId[] = ['farm', 'village', 'lake'];

export const GameHUD: React.FC<GameHUDProps> = ({
  hud,
  activeSlotIndex,
  activeEntry,
  muted,
  toast,
  onSelectSlot,
  onAction,
  onOpenBag,
  onTravelZone,
  onToggleMute,
  onPause,
  onDPadChange,
}) => {
  const seasonMeta = SEASON_META[hud.season];
  const weekday = WEEKDAYS_PT[(hud.day - 1) % 7];
  const staminaPct = Math.max(0, Math.min(100, Math.round((hud.stamina / hud.maxStamina) * 100)));
  const lowStamina = staminaPct <= 25;

  const nextZone = ZONE_ORDER[(ZONE_ORDER.indexOf(hud.zone) + 1) % ZONE_ORDER.length];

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

  const activeLabel =
    activeEntry.kind === 'tool'
      ? activeEntry.id === 'regador'
        ? `Regador (${hud.waterCanLevel}/${hud.maxWaterCan})`
        : TOOL_DEFS[activeEntry.id].name
      : ITEMS[activeEntry.id].name;

  return (
    <div className="fixed inset-0 z-20 pointer-events-none flex flex-col justify-between p-2 sm:p-3">
      {/* TOP BAR CLUSTER */}
      <div className="flex items-start justify-between gap-1.5 sm:gap-2 w-full">
        {/* Top-Left: Season, Day, Clock, Weather, Gold & Stamina */}
        <div
          className="hm-wood-panel rounded-xl px-2 py-1.5 sm:px-3 sm:py-2 pointer-events-auto flex flex-col gap-1 min-w-0 flex-1 max-w-[196px] sm:max-w-[236px]"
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
            {/* Stamina Bar */}
            <div className="flex items-center gap-1 flex-1 min-w-0">
              <span className="text-[10px] font-extrabold text-[#6b4222] shrink-0">EN</span>
              <div
                className="relative h-2.5 flex-1 rounded-sm bg-[#4a2a14] overflow-hidden border border-[#2c170a]"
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
              <span className="hidden sm:inline text-[10px] font-extrabold tabular-nums text-[#4a2a14] shrink-0">
                {Math.round(hud.stamina)}
              </span>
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

        {/* Top-Right: Zone Travel, Audio Mute, Pause */}
        <div className="flex items-center gap-1.5 pointer-events-auto">
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onTravelZone(nextZone);
            }}
            aria-label={`Viajar para ${ZONE_MAPS[nextZone].name}`}
            title={`Ir para ${ZONE_MAPS[nextZone].name}`}
            className="hm-wood-dark min-h-[44px] px-2.5 sm:px-3 rounded-xl flex items-center gap-1.5 text-xs font-bold text-[#fff8e0] cursor-pointer whitespace-nowrap shrink-0"
          >
            <MapPin className="w-4 h-4 text-[#ffd166] shrink-0" />
            <span className="hidden xs:inline sm:inline">{ZONE_MAPS[hud.zone].name}</span>
            <span className="sm:hidden">
              {hud.zone === 'farm' ? 'Fazenda' : hud.zone === 'village' ? 'Vila' : 'Lago'}
            </span>
          </button>

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMute();
            }}
            aria-label={muted ? 'Ativar som' : 'Silenciar som'}
            className="hm-wood-dark min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-[#fff8e0] cursor-pointer shrink-0"
          >
            {muted ? <VolumeX className="w-5 h-5 text-[#f4a261]" /> : <Volume2 className="w-5 h-5" />}
          </button>

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onPause();
            }}
            aria-label="Pausar jogo"
            className="hm-wood-dark min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-[#fff8e0] cursor-pointer shrink-0"
          >
            <Pause className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* BOTTOM THUMB ZONE */}
      <div className="flex flex-col items-center gap-1.5 w-full">
        {/* Feedback Toast */}
        {toast && (
          <div
            role="status"
            className="hm-wood-dark rounded-lg px-3 py-1 text-xs sm:text-sm font-bold text-[#fff8d6] text-center max-w-[90vw] truncate"
          >
            {toast}
          </div>
        )}

        {/* Controls Row: Virtual D-Pad (Left) · Quickbar (Center) · Action & Bag (Right) */}
        <div className="w-full flex items-end justify-between gap-2">
          {/* Left: Compact Mobile Virtual D-Pad */}
          <div
            className="pointer-events-auto grid grid-cols-3 grid-rows-3 gap-1 w-[112px] h-[112px] sm:w-[120px] sm:h-[120px] shrink-0"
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

          {/* Center: Unified Tool & Seed Quickbar */}
          <div className="pointer-events-auto hidden md:flex flex-col items-center gap-1">
            <span className="text-[11px] font-bold text-[#fff8dc] text-stroke-dark whitespace-nowrap">
              {activeLabel}
            </span>
            <div className="hm-wood-panel rounded-xl p-1.5 flex items-center gap-1.5">
              {TOOL_ORDER.map((toolId, idx) => {
                const selected = activeSlotIndex === idx;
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
                    {toolId === 'regador' && (
                      <span className="absolute bottom-0.5 right-1 text-[9px] font-bold tabular-nums text-[#1d5a8a]">
                        {hud.waterCanLevel}
                      </span>
                    )}
                  </button>
                );
              })}

              {/* Slot 6: Held Seed / Item */}
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  if (hud.heldItem) {
                    onSelectSlot(5);
                  } else {
                    onOpenBag('bag');
                  }
                }}
                aria-label={
                  hud.heldItem
                    ? `Item equipado: ${ITEMS[hud.heldItem].name} (Tecla 6)`
                    : 'Abrir mochila para equipar semente ou item (Tecla 6)'
                }
                aria-pressed={activeSlotIndex === 5}
                className={`relative min-w-[46px] min-h-[46px] rounded-lg flex flex-col items-center justify-center cursor-pointer transition-transform ${
                  activeSlotIndex === 5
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
                  6
                </span>
              </button>
            </div>
          </div>

          {/* Right: Action Button (A) + Bag + Journal */}
          <div className="pointer-events-auto flex flex-col items-end gap-1.5 shrink-0">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onOpenBag('village');
                }}
                aria-label="Abrir Diário da Vila e Estações"
                className="hm-wood-dark min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-[#ffe8b3] cursor-pointer"
              >
                <BookOpen className="w-5 h-5" />
              </button>
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onOpenBag('bag');
                }}
                aria-label="Abrir Mochila"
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
              className="hm-btn min-w-[92px] min-h-[54px] px-4 rounded-2xl flex items-center justify-center gap-2 font-pixel text-xs sm:text-sm font-bold cursor-pointer"
            >
              <span className="w-6 h-6 rounded-full bg-[#3f200c] text-[#ffd88a] flex items-center justify-center text-xs shrink-0">
                A
              </span>
              <span className="whitespace-nowrap">{hud.actionHint}</span>
            </button>
          </div>
        </div>

        {/* Mobile Compact Tool Strip (shown below D-Pad/A only on small viewports) */}
        <div className="pointer-events-auto flex md:hidden items-center justify-center gap-1 hm-wood-panel rounded-xl p-1 w-full max-w-[360px]">
          {TOOL_ORDER.map((toolId, idx) => {
            const selected = activeSlotIndex === idx;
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
              if (hud.heldItem) onSelectSlot(5);
              else onOpenBag('bag');
            }}
            aria-label={hud.heldItem ? ITEMS[hud.heldItem].name : 'Escolher semente ou item'}
            aria-pressed={activeSlotIndex === 5}
            className={`relative flex-1 min-h-[44px] rounded-lg flex items-center justify-center cursor-pointer ${
              activeSlotIndex === 5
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
