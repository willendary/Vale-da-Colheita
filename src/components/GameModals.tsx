import React, { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  Camera,
  Check,
  Compass,
  Download,
  Gamepad2,
  Gift,
  Hammer,
  Heart,
  Home,
  Landmark,
  Mail,
  MapPin,
  Moon,
  Music,
  Palette,
  Pin,
  Play,
  Save,
  ScrollText,
  Settings,
  ShoppingBag,
  SkipForward,
  Sparkles,
  Trash2,
  TrendingUp,
  Tv,
  Upload,
  UtensilsCrossed,
  Wrench,
  X,
} from 'lucide-react';
import { SOUNDTRACK_LIST } from '../game/audio';
import {
  ANIMAL_SHOP_PRICES,
  CROPS,
  DAYS_PER_SEASON,
  FARM_UPGRADE_COSTS,
  ITEMS,
  SEASON_META,
  TOOL_TIER_NAMES,
  TOOL_UPGRADE_COSTS,
  VILLAGERS,
  VILLAGER_LIST,
  ZONE_LIST,
  ZONE_MAPS,
  getHeartLevel,
  getShopItemsForSeason,
} from '../game/data';
import {
  APPEARANCE_PRESETS,
  POWER_BERRY_SOURCES,
  SKILL_META,
  getFarmerRank,
  xpForNextSkillLevel,
} from '../game/expansion';
import { GAMEPAD_CONTROLS_GUIDE } from '../game/gamepad';
import { ACHIEVEMENTS, QUESTS, RECIPES } from '../game/quests';
import {
  ANIMAL_QUALITY_LABELS,
  LEGENDARY_FISH,
  QUALITY_LABELS,
  animalProductQuality,
  bestDishQuality,
  computeDishQuality,
  cooperativeDemandHints,
  dishQualityBreakdown,
  saleUnitPrice,
} from '../game/depth';
import { MUSEUM_DONATABLE_ITEMS } from '../game/expansion';
import { SECRETS, SEASON_SHOWCASE } from '../game/secrets';
import type { SaveSlotMeta, SaveSlotNumber } from '../game/storage';
import { getFestivalOn, getFestivalsInSeason } from '../game/festivals';
import {
  SHOP_LIST,
  getShopStatus,
  getVillagerRoutineLocation,
  shopHoursLabel,
} from '../game/routines';
import { CUTSCENES, GRANDFATHER_DIARY_ENTRIES, STORY_CHAPTERS, getStoryObjective } from '../game/story';
import { ENDING_LABELS, assemblyPrep, droughtPhase } from '../game/finale';
import type {
  AnimalType,
  DaySummary,
  FarmUpgrades,
  GameSettings,
  ItemId,
  MusicTrackId,
  PlayerAppearance,
  PortraitMood,
  QuestCategory,
  Season,
  SkillId,
  ToolTier,
  UpgradeableToolId,
  VillagerId,
  Weather,
  WorldState,
  ZoneId,
} from '../game/types';
import type { JournalTab } from './GameHUD';
import {
  ItemPixelIcon,
  SeasonPixelIcon,
  SpeakerPortrait,
  ToolPixelIcon,
  VillagerPortrait,
  WeatherPixelIcon,
} from './PixelIcons';
import { PWAInstallButton } from './PWAInstallButton';

export type ActiveModal =
  | null
  | { type: 'dialogue'; villagerId: VillagerId; text: string; reaction?: 'love' | 'like' | 'neutral'; mood?: PortraitMood }
  | { type: 'bag'; tab: JournalTab }
  | { type: 'quests' }
  | { type: 'world_map' }
  | { type: 'shop'; initialTab?: 'buy' | 'ranch' | 'forge' | 'upgrades' | 'sell' }
  | { type: 'house_menu'; initialTab?: 'tv' | 'kitchen' | 'diary' | 'jukebox' | 'appearance' }
  | { type: 'mailbox' }
  | { type: 'workshop' }
  | { type: 'sprites' }
  | { type: 'museum' }
  | { type: 'festival' }
  | { type: 'mine_elevator' }
  | { type: 'sleep_confirm' }
  | { type: 'summary'; summary: DaySummary }
  | { type: 'pause'; initialTab?: 'menu' | 'options' | 'jukebox' };

interface GameModalsProps {
  modal: ActiveModal;
  world: WorldState;
  nowPlayingTrackId: MusicTrackId;
  controllerName?: string | null;
  saveSlotsMeta: SaveSlotMeta[];
  onClose: () => void;
  onEquipItem: (itemId: ItemId) => void;
  onEatItem: (itemId: ItemId) => void;
  onGiftVillager: (villagerId: VillagerId, itemId: ItemId) => void;
  onOpenShop: (initialTab?: 'buy' | 'ranch' | 'forge' | 'upgrades' | 'sell') => void;
  onOpenMuseum: () => void;
  onBuyItem: (itemId: ItemId, qty: number) => void;
  onSellItem: (itemId: ItemId, qty: number) => void;
  onBuyAnimal: (type: Exclude<AnimalType, 'dog'>) => void;
  onUpgradeTool: (tool: UpgradeableToolId) => void;
  onBuyFarmUpgrade: (upgrade: keyof FarmUpgrades) => void;
  onCookRecipe: (recipeId: string) => void;
  onClaimQuest: (questId: string) => void;
  onCompleteBounty: (bountyId: string) => void;
  onPinQuest: (questId: string | null) => void;
  onTravelZone: (zone: ZoneId) => void;
  onUpdateSettings: (patch: Partial<GameSettings>) => void;
  onUpdateAppearance: (patch: Partial<PlayerAppearance>) => void;
  onNextTrack: () => void;
  onTogglePhotoMode: () => void;
  onRenameFarm: (name: string) => void;
  onExportSave: () => string;
  onImportSave: (json: string) => void;
  onSwitchSaveSlot: (slot: SaveSlotNumber) => void;
  onDeleteSaveSlot: (slot: SaveSlotNumber) => void;
  onMarkMailRead: (mailId: string) => void;
  onReplayCutscene: (cutsceneId: string) => void;
  onChangeSeason: (season: Season, weather?: Weather) => void;
  onCheckTvEasterEgg: () => void;
  onLearnTvRecipe: () => void;
  onConfirmSleep: () => void;
  onSaveNow: () => void;
  onRestartFarm: () => void;
  onReturnTitle: () => void;
}

const WEATHER_LABELS = {
  ensolarado: 'Ensolarado',
  chuvoso: 'Chuvoso (rega automática!)',
  ventando: 'Brisa Forte',
  nevando: 'Nevando',
};

const QUEST_CAT_LABELS: Record<'all' | QuestCategory, string> = {
  all: 'Todas',
  historia: 'História',
  fazenda: 'Fazenda',
  vila: 'Vila',
  exploracao: 'Exploração',
};

export const GameModals: React.FC<GameModalsProps> = ({
  modal,
  world,
  nowPlayingTrackId,
  controllerName = null,
  saveSlotsMeta,
  onClose,
  onEquipItem,
  onEatItem,
  onGiftVillager,
  onOpenShop,
  onOpenMuseum,
  onBuyItem,
  onSellItem,
  onBuyAnimal,
  onUpgradeTool,
  onBuyFarmUpgrade,
  onCookRecipe,
  onClaimQuest,
  onCompleteBounty,
  onPinQuest,
  onTravelZone,
  onUpdateSettings,
  onUpdateAppearance,
  onNextTrack,
  onTogglePhotoMode,
  onRenameFarm,
  onExportSave,
  onImportSave,
  onSwitchSaveSlot,
  onDeleteSaveSlot,
  onMarkMailRead,
  onReplayCutscene,
  onChangeSeason,
  onCheckTvEasterEgg,
  onLearnTvRecipe,
  onConfirmSleep,
  onSaveNow,
  onRestartFarm,
  onReturnTitle,
}) => {
  const [bagTab, setBagTab] = useState<JournalTab>('bag');
  const [almanacSub, setAlmanacSub] = useState<'skills' | 'items' | 'animals' | 'achievements' | 'secrets'>('skills');
  const [questFilter, setQuestFilter] = useState<'all' | QuestCategory>('all');
  const [shopTab, setShopTab] = useState<'buy' | 'ranch' | 'forge' | 'upgrades' | 'sell'>('buy');
  const [houseTab, setHouseTab] = useState<'tv' | 'kitchen' | 'diary' | 'appearance' | 'jukebox'>('tv');
  const [pauseTab, setPauseTab] = useState<'menu' | 'options' | 'jukebox'>('menu');
  const [showGiftList, setShowGiftList] = useState(false);
  const [farmNameInput, setFarmNameInput] = useState(world.farmName);
  const [importText, setImportText] = useState('');
  const [exportCopied, setExportCopied] = useState(false);

  useEffect(() => {
    if (modal?.type === 'bag') setBagTab(modal.tab);
    if (modal?.type === 'shop') setShopTab(modal.initialTab ?? 'buy');
    if (modal?.type === 'house_menu') setHouseTab(modal.initialTab ?? 'tv');
    if (modal?.type === 'pause') {
      setPauseTab(modal.initialTab ?? 'menu');
      setFarmNameInput(world.farmName);
      setExportCopied(false);
    }
    if (modal?.type !== 'dialogue') setShowGiftList(false);
    if (modal?.type === 'mailbox') {
      world.mailbox.forEach((m) => {
        if (!m.read) onMarkMailRead(m.id);
      });
    }
  }, [modal]);

  if (
    !modal ||
    modal.type === 'workshop' ||
    modal.type === 'sprites' ||
    modal.type === 'museum' ||
    modal.type === 'mine_elevator' ||
    modal.type === 'festival'
  ) {
    return null;
  }

  // Reusable Quests & Daily Bounties Renderer (shared by Quests Modal and Journal Quests Tab)
  const renderQuestsBoard = () => {
    const filtered = QUESTS.filter((q) => questFilter === 'all' || q.category === questFilter);
    const completedCount = world.claimedQuests.length;

    return (
      <div className="space-y-3">
        {/* v0.5.0: Quadro da Cooperativa — demanda e preço do dia */}
        <div className="rounded-xl bg-[#e7f6e6] border-2 border-[#5ca358] p-3 space-y-2">
          <span className="font-pixel text-[11px] font-bold text-[#1f4d1e] flex items-center gap-1.5">
            <TrendingUp className="w-3.5 h-3.5" />
            Quadro da Cooperativa · Preços de hoje na Caixa de Envio
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {cooperativeDemandHints(world).map((hint) => (
              <div
                key={hint.itemId}
                className="flex items-center gap-2 bg-[#fbf6e3] rounded-lg px-2.5 py-1.5 border border-[#a8c69a]"
              >
                <ItemPixelIcon itemId={hint.itemId} className="w-6 h-6 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-extrabold text-[#3a2314] truncate">
                    {ITEMS[hint.itemId].name}
                  </p>
                  <p className="text-[10px] font-bold text-[#2f6e2d]">{hint.label}</p>
                </div>
                <span className="font-pixel text-[11px] font-bold tabular-nums text-[#9c5a08] shrink-0">
                  {saleUnitPrice(world, hint.itemId).unitPrice} G
                </span>
              </div>
            ))}
          </div>
          <p className="text-[10px] font-semibold text-[#3d5c33] leading-snug">
            Preços variam com o dia e a estação (safra da estação vale um pouco
            menos; fora de estação, mais). Pratos Boa ★/Obra-prima ★★ valem
            35%/80% a mais.
          </p>
        </div>

        {/* Daily Bounties Section */}
        {world.dailyBounties.length > 0 && (
          <div className="rounded-xl bg-[#fff4d8] border-2 border-[#c98b2e] p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-pixel text-[11px] font-bold text-[#75400d] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#d48617]" />
                Pedidos Diários da Vila (Renovam todo amanhecer)
              </span>
              <span className="text-[10px] font-extrabold text-[#8a551c]">
                Entregues: {world.stats.totalBountiesCompleted}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {world.dailyBounties.map((b) => {
                const owned = world.inventory[b.itemId] ?? 0;
                const canDeliver = !b.completed && owned >= b.qty;
                return (
                  <div
                    key={b.id}
                    className={`rounded-lg p-2.5 border flex items-center justify-between gap-2 ${
                      b.completed
                        ? 'bg-[#e3f2d5] border-[#69a85d] opacity-80'
                        : 'bg-[#fbf1d9] border-[#c7a772]'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <VillagerPortrait villagerId={b.villagerId} className="w-9 h-9 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold text-[#3a2314] truncate">
                          {VILLAGERS[b.villagerId].name}: {b.qty}× {ITEMS[b.itemId].shortName}
                        </p>
                        <p className="text-[10px] font-bold text-[#7c502b]">
                          +{b.rewardGold} G · +{b.rewardFriendship} ♥ · Tem {owned}/{b.qty}
                        </p>
                      </div>
                    </div>
                    {b.completed ? (
                      <span className="text-[10px] font-extrabold text-[#2a6b24] px-2 py-1 rounded bg-[#cfe9c1] shrink-0">
                        Entregue ✓
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={!canDeliver}
                        onClick={() => onCompleteBounty(b.id)}
                        className={`min-h-[34px] px-2.5 rounded-lg text-[11px] font-extrabold shrink-0 ${
                          canDeliver
                            ? 'hm-btn-green cursor-pointer'
                            : 'bg-[#d8c7a6] text-[#846f50] cursor-not-allowed'
                        }`}
                      >
                        Entregar
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#f7ecd2] border-2 border-[#b38f5c] px-3 py-2">
          <div className="flex items-center gap-2">
            <ScrollText className="w-4 h-4 text-[#8c5019]" />
            <span className="text-xs font-extrabold text-[#3a2314]">
              Missões Concluídas: {completedCount}/{QUESTS.length}
            </span>
          </div>
          <div className="flex flex-wrap gap-1">
            {(Object.keys(QUEST_CAT_LABELS) as ('all' | QuestCategory)[]).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setQuestFilter(cat)}
                className={`px-2 py-1 rounded-md text-[10px] font-extrabold cursor-pointer ${
                  questFilter === cat
                    ? 'bg-[#5b361a] text-[#fff8e0]'
                    : 'bg-[#e3cfa5] text-[#4f321c] hover:bg-[#ecdab4]'
                }`}
              >
                {QUEST_CAT_LABELS[cat]}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          {filtered.map((q) => {
            const claimed = world.claimedQuests.includes(q.id);
            const currentProg = q.getProgress(world);
            const ready = !claimed && currentProg >= q.target;
            const pct = Math.min(100, Math.round((currentProg / Math.max(1, q.target)) * 100));
            const isPinned = world.pinnedQuestId === q.id;

            return (
              <div
                key={q.id}
                className={`rounded-xl p-3 border-2 space-y-2 ${
                  claimed
                    ? 'bg-[#e5d9bc] border-[#b5a37e] opacity-75'
                    : ready
                    ? 'bg-[#e6f5d5] border-[#4d9440]'
                    : 'bg-[#efe0bd] border-[#b38f5c]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <SpeakerPortrait speakerId={q.giver} mood={ready ? 'happy' : 'neutral'} className="w-10 h-10" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h3 className="font-pixel text-xs font-bold text-[#3a2314]">{q.title}</h3>
                        <span className="text-[10px] font-extrabold text-[#7c502b]">
                          ({QUEST_CAT_LABELS[q.category]})
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-[#4f321c] mt-0.5">{q.description}</p>
                      <p className="text-[11px] font-bold text-[#8c5a14] mt-1">
                        Recompensa: {q.rewardGold} G
                        {q.rewardItems && q.rewardItems.length > 0
                          ? ` + ${q.rewardItems.map((ri) => `${ri.qty}× ${ITEMS[ri.itemId].shortName}`).join(', ')}`
                          : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1.5 shrink-0">
                    {claimed ? (
                      <span className="px-2.5 py-1 rounded-lg bg-[#c5d9b0] text-[#285921] text-[11px] font-extrabold flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" />
                        Feita
                      </span>
                    ) : ready ? (
                      <button
                        type="button"
                        onClick={() => onClaimQuest(q.id)}
                        className="hm-btn-green min-h-[38px] px-3 rounded-xl text-xs font-extrabold cursor-pointer whitespace-nowrap"
                      >
                        Resgatar!
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onPinQuest(isPinned ? null : q.id)}
                        title={isPinned ? 'Desafixar do HUD' : 'Fixar no HUD'}
                        className={`min-h-[34px] px-2.5 rounded-lg text-[11px] font-extrabold flex items-center gap-1 cursor-pointer ${
                          isPinned
                            ? 'bg-[#5b361a] text-[#ffd88a]'
                            : 'hm-btn-cream text-[#5b361a]'
                        }`}
                      >
                        <Pin className="w-3 h-3" />
                        <span>{isPinned ? 'Fixada' : 'Fixar'}</span>
                      </button>
                    )}
                  </div>
                </div>

                {!claimed && (
                  <div className="flex items-center gap-2">
                    <div className="h-2 flex-1 rounded-sm bg-[#4a2a14] overflow-hidden">
                      <div
                        className="h-full transition-all"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: ready ? '#4caf50' : '#e6a122',
                        }}
                      />
                    </div>
                    <span className="text-[11px] font-extrabold tabular-nums text-[#5a3b22]">
                      {Math.min(currentProg, q.target)}/{q.target}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // Reusable Jukebox Renderer (shared by House Menu and Pause Modal)
  const renderJukeboxPanel = () => {
    const currentOverride = world.settings.jukeboxTrack;
    return (
      <div className="space-y-3">
        <div className="rounded-xl bg-[#2a1f36] border-2 border-[#6e4c85] p-3.5 text-[#fff6e8] flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#ffd166]">
              <Music className="w-3.5 h-3.5" />
              <span>Vitrola PS1 MIDI · {SOUNDTRACK_LIST.length} Faixas Acústicas</span>
            </div>
            <p className="font-pixel text-xs sm:text-sm font-bold text-white mt-0.5 truncate">
              Tocando agora: {SOUNDTRACK_LIST.find((t) => t.id === nowPlayingTrackId)?.title ?? 'Canção da Colina (Tema Principal)'}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onNextTrack}
              className="min-h-[36px] px-2.5 rounded-lg text-xs font-extrabold cursor-pointer bg-[#463459] text-[#fff2cc] hover:bg-[#594270] flex items-center gap-1"
            >
              <SkipForward className="w-3.5 h-3.5" />
              <span>Próxima</span>
            </button>
            <button
              type="button"
              onClick={() => onUpdateSettings({ jukeboxTrack: 'auto' })}
              className={`min-h-[36px] px-3 rounded-lg text-xs font-extrabold cursor-pointer whitespace-nowrap ${
                currentOverride === 'auto'
                  ? 'bg-[#ffd166] text-[#2a1f36]'
                  : 'bg-[#463459] text-[#f2e8ff] hover:bg-[#594270]'
              }`}
            >
              Auto (Por Local)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {SOUNDTRACK_LIST.map((track) => {
            const isSelected = currentOverride === track.id;
            const isPlaying = nowPlayingTrackId === track.id;
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => onUpdateSettings({ jukeboxTrack: track.id })}
                className={`rounded-xl p-2.5 border-2 text-left flex items-center justify-between gap-2 cursor-pointer transition ${
                  isSelected || isPlaying
                    ? 'bg-[#fff2ce] border-[#b86419]'
                    : 'bg-[#efe0bd] border-[#b38f5c] hover:bg-[#f7ebd0]'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-[#3a2314] truncate">{track.title}</p>
                  <p className="text-[10px] font-bold text-[#7c502b] truncate">
                    {track.subtitle} · {track.bpm} BPM
                  </p>
                </div>
                <span
                  className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                    isPlaying ? 'bg-[#3ea84b] text-white' : 'bg-[#d9c093] text-[#5b361a]'
                  }`}
                >
                  <Play className="w-3.5 h-3.5" />
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  // 0. WORLD MAP MODAL (6 EXPLORABLE 32x22 ZONES + FAST TRAVEL)
  if (modal.type === 'world_map') {
    const zoneColors: Record<ZoneId, string> = {
      farm: '#5ea844',
      village: '#d4823b',
      lake: '#3896b8',
      mine: '#5c4d6b',
      beach: '#34b5c4',
      orchard: '#7db844',
    };

    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/55 p-3 sm:p-5 pointer-events-auto">
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mapa do Vale do Rio Claro"
          className="hm-wood-panel w-full max-w-2xl max-h-[88vh] rounded-2xl p-4 sm:p-5 flex flex-col gap-3 overflow-hidden"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Compass className="w-5 h-5 text-[#9c5a08]" />
              <div>
                <h2 className="font-pixel text-sm sm:text-base font-bold text-[#3a2314]">
                  Mapa do Vale do Rio Claro ({ZONE_LIST.length} Regiões Amplas)
                </h2>
                <p className="text-xs font-bold text-[#7c502b]">
                  Toque em qualquer local para viajar imediatamente ou caminhe pelas trilhas!
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar mapa"
              className="hm-btn-cream min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto pr-1 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {ZONE_LIST.map((zid) => {
              const info = ZONE_MAPS[zid];
              const isHere = world.zone === zid;
              const locals = VILLAGER_LIST.filter((v) => VILLAGERS[v].homeZone === zid);
              return (
                <div
                  key={zid}
                  className={`rounded-xl p-3 border-2 flex flex-col justify-between gap-2.5 ${
                    isHere
                      ? 'bg-[#fff3ce] border-[#b86419]'
                      : 'bg-[#efe0bd] border-[#b38f5c]'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-[#3a2314] shrink-0"
                          style={{ backgroundColor: zoneColors[zid] }}
                        />
                        <h3 className="font-pixel text-xs sm:text-sm font-bold text-[#3a2314] truncate">
                          {info.name}
                        </h3>
                      </div>
                      {isHere && (
                        <span className="text-[10px] font-extrabold text-[#2b6b26] bg-[#d8f2ce] px-2 py-0.5 rounded-md">
                          Você está aqui
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] font-extrabold text-[#8c5019]">{info.subtitle}</p>
                    <p className="text-xs font-semibold text-[#4f321c] leading-snug">{info.description}</p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#d6be90]">
                    <div className="flex items-center gap-1 min-w-0 overflow-hidden">
                      {locals.length > 0 ? (
                        locals.map((vid) => (
                          <div key={vid} title={VILLAGERS[vid].name}>
                            <VillagerPortrait villagerId={vid} className="w-7 h-7" />
                          </div>
                        ))
                      ) : (
                        <span className="text-[10px] font-bold text-[#7c502b]">
                          {zid === 'mine'
                            ? `${world.mineNodes.filter((n) => !n.mined).length} veios hoje`
                            : `${world.animals.length} animais`}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={isHere}
                      onClick={() => {
                        onClose();
                        onTravelZone(zid);
                      }}
                      className={`min-h-[38px] px-3.5 rounded-xl text-xs font-extrabold flex items-center gap-1 shrink-0 ${
                        isHere
                          ? 'bg-[#d6c5a3] text-[#7c6a4e] cursor-default'
                          : 'hm-btn-green cursor-pointer'
                      }`}
                    >
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{isHere ? 'Atual' : 'Viajar'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // 0b. STANDALONE QUESTS BOARD MODAL
  if (modal.type === 'quests') {
    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/55 p-3 sm:p-5 pointer-events-auto">
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Quadro de Missões do Vale"
          className="hm-wood-panel w-full max-w-xl max-h-[88vh] rounded-2xl p-4 sm:p-5 flex flex-col gap-3 overflow-hidden"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ScrollText className="w-5 h-5 text-[#8c5019]" />
              <div>
                <h2 className="font-pixel text-sm sm:text-base font-bold text-[#3a2314]">
                  Quadro de Missões do Vale
                </h2>
                <p className="text-xs font-bold text-[#7c502b]">
                  Complete tarefas da fazenda, vila, mina e cozinha para ganhar Ouro e itens raros!
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar missões"
              className="hm-btn-cream min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto pr-1">{renderQuestsBoard()}</div>
        </div>
      </div>
    );
  }

  // 1. DIALOGUE MODAL (Classic Bottom RPG Frame with Expressive Mood Portrait)
  if (modal.type === 'dialogue') {
    const def = VILLAGERS[modal.villagerId];
    const vState = world.villagers[modal.villagerId];
    const heart = getHeartLevel(vState.friendship);
    const giftableItems = (Object.entries(world.inventory) as [ItemId, number][]).filter(
      ([id, count]) => count > 0 && ITEMS[id].category !== 'seed'
    );

    return (
      <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/45 p-3 sm:p-6 pointer-events-auto">
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Conversa com ${def.name}`}
          className="hm-wood-panel w-full max-w-xl rounded-2xl p-4 sm:p-5 flex flex-col gap-3"
        >
          <div className="flex items-start gap-3">
            <VillagerPortrait villagerId={modal.villagerId} mood={modal.mood} className="w-16 h-16" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-pixel text-sm sm:text-base font-bold text-[#3a2314]">
                    {def.name}
                  </h2>
                  <p className="text-xs font-bold text-[#7c502b]">{def.role}</p>
                </div>
                <div className="flex items-center gap-1" aria-label={`${heart.hearts} de 5 corações`}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Heart
                      key={i}
                      className="w-4 h-4"
                      style={{
                        color: i < heart.hearts ? heart.color : '#b89f7d',
                        fill: i < heart.hearts ? heart.color : 'transparent',
                      }}
                    />
                  ))}
                </div>
              </div>
              <p className="mt-2 text-sm sm:text-base font-bold leading-relaxed text-[#2d1a0d]">
                “{modal.text}”
              </p>
            </div>
          </div>

          {showGiftList && !vState.giftedToday && (
            <div className="border-t-2 border-[#cbb07d] pt-2.5">
              <p className="text-xs font-extrabold text-[#6b4222] mb-2">
                Escolha um presente da sua mochila:
              </p>
              {giftableItems.length === 0 ? (
                <p className="text-xs text-[#7c502b]">
                  Colha vegetais, flores, ovos, minérios ou pratos cozinhados para presentear!
                </p>
              ) : (
                <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
                  {giftableItems.map(([id, qty]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        onGiftVillager(modal.villagerId, id);
                        setShowGiftList(false);
                      }}
                      className="hm-btn-cream min-h-[40px] px-2.5 py-1 rounded-lg flex items-center gap-1.5 text-xs font-bold cursor-pointer"
                    >
                      <ItemPixelIcon itemId={id} className="w-5 h-5" />
                      <span>{ITEMS[id].shortName}</span>
                      <span className="tabular-nums text-[#7c502b]">×{qty}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
            {modal.villagerId === 'jeff' && (
              <button
                type="button"
                onClick={() => onOpenShop('buy')}
                className="hm-btn-green min-h-[44px] px-4 rounded-xl flex items-center gap-2 text-xs sm:text-sm font-bold cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Abrir Armazém</span>
              </button>
            )}
            {modal.villagerId === 'saibara' && (
              <button
                type="button"
                onClick={() => onOpenShop('forge')}
                className="hm-btn-green min-h-[44px] px-4 rounded-xl flex items-center gap-2 text-xs sm:text-sm font-bold cursor-pointer"
              >
                <Hammer className="w-4 h-4" />
                <span>Abrir Forja</span>
              </button>
            )}
            {modal.villagerId === 'gotz' && (
              <button
                type="button"
                onClick={() => onOpenShop('upgrades')}
                className="hm-btn-green min-h-[44px] px-4 rounded-xl flex items-center gap-2 text-xs sm:text-sm font-bold cursor-pointer"
              >
                <Wrench className="w-4 h-4" />
                <span>Obras da Fazenda</span>
              </button>
            )}
            {modal.villagerId === 'mary' && (
              <button
                type="button"
                onClick={onOpenMuseum}
                className="hm-btn-green min-h-[44px] px-4 rounded-xl flex items-center gap-2 text-xs sm:text-sm font-bold cursor-pointer"
              >
                <Landmark className="w-4 h-4" />
                <span>Museu & Acervo</span>
              </button>
            )}
            {!vState.giftedToday && (
              <button
                type="button"
                onClick={() => setShowGiftList((s) => !s)}
                className="hm-btn-cream min-h-[44px] px-3.5 rounded-xl flex items-center gap-1.5 text-xs sm:text-sm font-bold cursor-pointer"
              >
                <Gift className="w-4 h-4 text-[#c94a5a]" />
                <span>Presentear</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="hm-btn min-h-[44px] px-5 rounded-xl text-xs sm:text-sm font-bold cursor-pointer"
            >
              Fechar
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 2. HOUSE MENU MODAL (TV Weather, Kitchen Cooking, Grandfather's Diary, Jukebox, Sleep & Save)
  if (modal.type === 'house_menu') {
    const seasonMeta = SEASON_META[world.season];
    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/55 p-3 sm:p-5 pointer-events-auto">
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Interior da Casa da Fazenda"
          className="hm-wood-panel w-full max-w-xl max-h-[88vh] rounded-2xl p-4 sm:p-5 flex flex-col gap-3 overflow-hidden"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-pixel text-sm sm:text-base font-bold text-[#3a2314]">
                {world.farmName} · Casa
              </h2>
              <p className="text-xs font-bold text-[#7c502b]">
                Ano {world.year} · {seasonMeta.name}, Dia {world.day}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Sair da casa"
              className="hm-btn-cream min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center gap-1 bg-[#dfca9d] p-1 rounded-xl border-2 border-[#8c5d30] overflow-x-auto">
            {(
              [
                { id: 'tv', label: 'TV & Sorte', icon: Tv },
                { id: 'kitchen', label: `Cozinha (${RECIPES.length})`, icon: UtensilsCrossed },
                { id: 'diary', label: 'Diário', icon: BookOpen },
                { id: 'appearance', label: 'Espelho', icon: Palette },
                { id: 'jukebox', label: 'Vitrola', icon: Music },
              ] as const
            ).map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setHouseTab(t.id)}
                  className={`min-h-[36px] px-3 rounded-lg text-xs font-extrabold flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                    houseTab === t.id ? 'bg-[#5b361a] text-[#fff8e0]' : 'text-[#4f321c] hover:bg-[#ecdab4]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex-1 overflow-y-auto pr-1 space-y-2.5">
            {houseTab === 'tv' && (
              <div className="space-y-3">
                <div className="rounded-xl bg-[#263445] border-4 border-[#5b361a] p-4 text-[#f5f9ff] space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#90cdf4]">
                      Canal 1 · Previsão de Amanhã
                    </span>
                    <WeatherPixelIcon weather={world.tomorrowWeather} className="w-6 h-6" />
                  </div>
                  <p className="font-pixel text-sm sm:text-base font-bold text-[#ffe58f]">
                    {WEATHER_LABELS[world.tomorrowWeather]}
                  </p>
                  <p className="text-xs leading-relaxed text-[#dbeafe]">
                    {world.tomorrowWeather === 'chuvoso'
                      ? 'Prepare-se: amanhã vai chover! As lavouras serão regadas sozinhas, mas trabalhar na chuva aumenta a fadiga.'
                      : world.tomorrowWeather === 'nevando'
                      ? 'Flocos suaves cobrirão o vale amanhã. Ótimo dia para minerar nos 30 andares da Mina (elevador de marcos!) e relaxar na Fonte Termal!'
                      : 'Amanhã o céu estará limpo sobre o Vale do Rio Claro. Um dia perfeito para cuidar da Fazenda, do Pomar e dos animais!'}
                  </p>
                </div>

                {/* Canal 2: Daily Fortune & Market Surge (+35%) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="rounded-xl bg-[#fff3d6] border-2 border-[#c98b2e] p-3 space-y-1">
                    <p className="text-[11px] font-extrabold uppercase text-[#8a4d0e] flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Canal 2 · Sorte do Dia</span>
                    </p>
                    <p className="font-pixel text-xs font-bold text-[#3a2314]">
                      {world.fortuneToday === 'alta'
                        ? 'Sorte Dourada! ★★★'
                        : world.fortuneToday === 'misterio'
                        ? 'Brisa Limpa ✨'
                        : 'Sorte Equilibrada ★'}
                    </p>
                    <p className="text-[11px] font-semibold text-[#5a3b22]">
                      {world.fortuneToday === 'alta'
                        ? 'Maior chance de safras gigantes (3×), gemas raras na mina e peixes lendários!'
                        : world.fortuneToday === 'misterio'
                        ? 'Dia de ar puro na serra — ótimo momento para explorar a Mina e visitar a Fonte Cristalina!'
                        : 'Um dia sereno e produtivo para todas as tarefas da fazenda.'}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#e7f6e6] border-2 border-[#5ca358] p-3 space-y-1">
                    <p className="text-[11px] font-extrabold uppercase text-[#246622] flex items-center gap-1.5">
                      <TrendingUp className="w-3.5 h-3.5" />
                      <span>Mercado em Alta (+35%)</span>
                    </p>
                    <div className="flex items-center gap-2 pt-0.5">
                      <ItemPixelIcon itemId={world.surgeItemToday} className="w-7 h-7 shrink-0" />
                      <div className="min-w-0">
                        <p className="font-pixel text-xs font-bold text-[#1f4d1e] truncate">
                          {ITEMS[world.surgeItemToday].name}
                        </p>
                        <p className="text-[11px] font-bold text-[#2f6e2d]">
                          Venda hoje por {saleUnitPrice(world, world.surgeItemToday).unitPrice} G na Caixa ou no Armazém!
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl bg-[#e8f3fb] border-2 border-[#7fb6d9] p-3">
                  <p className="text-xs font-extrabold text-[#1d4f7a]">
                    Canal 5 · Diário de Pesca — lendas da estação ({(world.legendaryFishCaught ?? []).length}/5)
                  </p>
                  {LEGENDARY_FISH.filter((f) => f.season === world.season).map((f) => (
                    <p key={f.itemId} className="mt-1 text-xs font-semibold leading-relaxed text-[#2c4a63]">
                      {(world.legendaryFishCaught ?? []).includes(f.itemId) ? '✓ ' : '🎣 '}
                      {ITEMS[f.itemId].name}: {f.clue}
                    </p>
                  ))}
                </div>

                <div className="rounded-xl bg-[#efe0bd] border-2 border-[#b38f5c] p-3">
                  <p className="text-xs font-extrabold text-[#3a2314]">
                    Canal 3 · Vida no Campo ({seasonMeta.name})
                  </p>
                  <p className="mt-1 text-xs font-semibold leading-relaxed text-[#5a3b22]">
                    “{seasonMeta.tvTip}”
                  </p>
                </div>

                {/* Canal 6 · Receitas do Vale (v0.6.0) */}
                <div className="rounded-xl bg-[#fff3d6] border-2 border-[#d99d36] p-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-[#8a4d0e]">
                      Canal 6 · Receitas do Vale
                    </p>
                    <p className="text-[11px] font-semibold text-[#6b4222] mt-0.5">
                      {(world.story.learnedRecipes ?? []).includes('rec_cha_nascente')
                        ? 'Chá da Nascente aprendido! Flor da Lua + Mel Floral na sua cozinha.'
                        : 'Hoje: Chá da Nascente, o chá do mutirão. Assista para aprender a receita!'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onLearnTvRecipe}
                    className="min-h-[36px] px-3 rounded-lg bg-[#b97a1e] hover:bg-[#a06815] text-xs font-extrabold text-white shrink-0 cursor-pointer"
                  >
                    Assistir
                  </button>
                </div>

                {/* Fita VHS do Avô · Canal 4 */}
                <div className="rounded-xl bg-[#4a3623] border-2 border-[#8c6742] p-3 flex items-center justify-between gap-3 text-[#fff7e6]">
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-[#ffd88a]">
                      Fita VHS do Avô · Canal 4
                    </p>
                    <p className="text-[11px] font-semibold text-[#ead9bc] mt-0.5">
                      {world.discoveredSecrets.includes('grandfather_clock_0444')
                        ? 'Gravação antiga do Avô assistida com sucesso!'
                        : 'Fita com chuvisco... Experimente assistir às 16:44 ou ajustar o controle.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onCheckTvEasterEgg}
                    className="min-h-[36px] px-3 rounded-lg bg-[#8c5a2b] hover:bg-[#a66e37] text-xs font-extrabold text-white shrink-0 cursor-pointer"
                  >
                    Reproduzir
                  </button>
                </div>
              </div>
            )}

            {houseTab === 'appearance' && (
              <div className="space-y-3">
                <div className="rounded-xl bg-[#f7ecd2] border-2 border-[#b38f5c] p-3 flex items-center justify-between gap-3">
                  <div>
                    <h3 className="font-pixel text-xs font-bold text-[#3a2314]">
                      Espelho do Fazendeiro
                    </h3>
                    <p className="text-xs font-semibold text-[#5a3b22] mt-0.5">
                      Personalize as cores do seu boné, jardineira e cabelo em tempo real no mapa!
                    </p>
                  </div>
                  <div
                    className="w-12 h-12 rounded-xl border-2 border-[#5b361a] flex flex-col items-center justify-center shrink-0"
                    style={{ backgroundColor: '#efe0bd' }}
                  >
                    <span
                      className="w-7 h-2.5 rounded-t-full border border-[#3a2314]"
                      style={{ backgroundColor: world.player.appearance.hatColor }}
                    />
                    <span
                      className="w-6 h-2 rounded-b-sm"
                      style={{ backgroundColor: world.player.appearance.hairColor }}
                    />
                    <span
                      className="w-7 h-4 rounded-b-md border border-[#3a2314] mt-0.5"
                      style={{ backgroundColor: world.player.appearance.outfitColor }}
                    />
                  </div>
                </div>

                {(
                  [
                    { label: 'Cor do Boné', field: 'hatColor' as const, list: APPEARANCE_PRESETS.hats },
                    { label: 'Cor da Jardineira', field: 'outfitColor' as const, list: APPEARANCE_PRESETS.outfits },
                    { label: 'Cor do Cabelo', field: 'hairColor' as const, list: APPEARANCE_PRESETS.hairs },
                  ] as const
                ).map((group) => (
                  <div key={group.field} className="rounded-xl bg-[#efe0bd] border-2 border-[#b38f5c] p-3 space-y-2">
                    <p className="text-xs font-extrabold text-[#3a2314]">{group.label}</p>
                    <div className="flex flex-wrap gap-2">
                      {group.list.map((opt) => {
                        const active = world.player.appearance[group.field] === opt.hex;
                        return (
                          <button
                            key={opt.hex}
                            type="button"
                            onClick={() => onUpdateAppearance({ [group.field]: opt.hex })}
                            className={`px-2.5 py-1.5 rounded-lg border-2 flex items-center gap-2 text-xs font-bold cursor-pointer ${
                              active
                                ? 'bg-[#fff2cc] border-[#5b361a] text-[#3a2314]'
                                : 'bg-[#f7ebd0] border-[#c4a678] text-[#5a3b22]'
                            }`}
                          >
                            <span
                              className="w-4 h-4 rounded-full border border-black/30 shrink-0"
                              style={{ backgroundColor: opt.hex }}
                            />
                            <span>{opt.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {houseTab === 'kitchen' && (
              <div className="space-y-2.5">
                {!world.upgrades.kitchen ? (
                  <div className="rounded-xl bg-[#f7ecd2] border-2 border-[#b38f5c] p-4 text-center space-y-2.5">
                    <UtensilsCrossed className="w-8 h-8 text-[#9c5a08] mx-auto" />
                    <h3 className="font-pixel text-sm font-bold text-[#3a2314]">
                      Cozinha ainda não construída!
                    </h3>
                    <p className="text-xs font-semibold text-[#5a3b22] leading-relaxed">
                      Encomende a Cozinha da Casa na aba <strong>Melhorias</strong> ({FARM_UPGRADE_COSTS.kitchen.gold} G + {FARM_UPGRADE_COSTS.kitchen.wood} Madeiras) para preparar {RECIPES.length} receitas deliciosas que restauram muita energia e valem ouro!
                    </p>
                  </div>
                ) : (
                  <>
                    <p className="text-xs font-bold text-[#6b4222]">
                      Prepare receitas caseiras! Ingredientes bons/dourados/lendários e
                      variedade elevam a qualidade: Boa ★ (+35%) e Obra-prima ★★ (+80%).
                    </p>
                    <div className="grid grid-cols-1 gap-2">
                      {RECIPES.map((rec) => {
                        const out = ITEMS[rec.resultItemId];
                        const locked =
                          Boolean(rec.learnedFrom) &&
                          !(world.story.learnedRecipes ?? []).includes(rec.id);
                        const canCook =
                          !locked &&
                          rec.ingredients.every(
                            (ing) => (world.inventory[ing.itemId] ?? 0) >= ing.qty
                          );
                        const quality = computeDishQuality(rec, world.skills.culinaria.level);
                        const qualityPrice = saleUnitPrice(world, rec.resultItemId, quality).unitPrice;
                        return (
                          <div
                            key={rec.id}
                            className="rounded-xl bg-[#efe0bd] border-2 border-[#b38f5c] p-3 flex items-center justify-between gap-2.5"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="w-10 h-10 rounded-lg bg-[#e2cda2] border border-[#8c5d30] flex items-center justify-center shrink-0">
                                <ItemPixelIcon itemId={rec.resultItemId} className="w-7 h-7" />
                              </div>
                              <div className="min-w-0">
                                <p className="text-xs sm:text-sm font-extrabold text-[#3a2314] truncate">
                                  {rec.name}{' '}
                                  <span className="text-[11px] font-bold text-[#3b7d31]">
                                    (+{out.staminaRestore} EN · {qualityPrice} G hoje · {QUALITY_LABELS[quality]})
                                  </span>
                                </p>
                                <p className="text-[11px] font-semibold text-[#6b4222]">
                                  {locked
                                    ? `🔒 Receita não aprendida — ${rec.learnedFrom}`
                                    : rec.ingredients
                                    .map((ing) => {
                                      const have = world.inventory[ing.itemId] ?? 0;
                                      return `${ITEMS[ing.itemId].shortName} (${have}/${ing.qty})`;
                                    })
                                      .join(' + ')}
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              disabled={!canCook}
                              onClick={() => onCookRecipe(rec.id)}
                              className={`min-h-[38px] px-3 rounded-xl text-xs font-extrabold shrink-0 ${
                                canCook
                                  ? 'hm-btn-green cursor-pointer'
                                  : 'bg-[#cbb893] text-[#7c6a4e] border-2 border-[#a89572] cursor-not-allowed'
                              }`}
                            >
                              Cozinhar
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
            )}

            {houseTab === 'diary' && (
              <div className="space-y-2">
                <p className="text-xs font-extrabold text-[#6e4621]">
                  Caderno de campo do avô: {(world.story.notebookPages ?? [1]).length}/12 páginas
                  recuperadas
                </p>
                {GRANDFATHER_DIARY_ENTRIES.map((entry) => {
                  const unlocked = (world.story.notebookPages ?? [1]).includes(entry.page);
                  return (
                    <div
                      key={entry.title}
                      className={`rounded-xl border-2 p-3 ${
                        unlocked
                          ? 'bg-[#efe0bd] border-[#b38f5c]'
                          : 'bg-[#e3d5b8] border-[#c9b48a] opacity-80'
                      }`}
                    >
                      <h3 className="font-pixel text-xs font-bold text-[#3a2314]">
                        {unlocked ? entry.title : `Página ${entry.page} — ainda não recuperada`}
                      </h3>
                      <p className="mt-1 text-xs font-semibold leading-relaxed text-[#4f321c]">
                        {unlocked ? entry.text : `Pista: ${entry.unlockHint}`}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}

            {houseTab === 'jukebox' && renderJukeboxPanel()}
          </div>

          <div className="border-t-2 border-[#cbb07d] pt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onSaveNow}
              className="hm-btn-cream min-h-[46px] px-4 rounded-xl text-xs sm:text-sm font-extrabold flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Salvar</span>
            </button>
            <button
              type="button"
              onClick={onConfirmSleep}
              className="hm-btn-green flex-1 min-h-[46px] px-4 rounded-xl font-pixel text-xs sm:text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Moon className="w-4 h-4" />
              <span>Dormir e Encerrar Dia</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 3. FARM MAILBOX MODAL
  if (modal.type === 'mailbox') {
    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/55 p-3 sm:p-5 pointer-events-auto">
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Caixa de Correio"
          className="hm-wood-panel w-full max-w-lg max-h-[84vh] rounded-2xl p-4 sm:p-5 flex flex-col gap-3 overflow-hidden"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Mail className="w-5 h-5 text-[#5c3012]" />
              <h2 className="font-pixel text-sm sm:text-base font-bold text-[#3a2314]">
                Caixa de Correio ({world.mailbox.length})
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar correio"
              className="hm-btn-cream min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto pr-1 space-y-2.5">
            {world.mailbox.map((letter) => (
              <div
                key={letter.id}
                className="rounded-xl bg-[#f7ecd2] border-2 border-[#b38f5c] p-3 flex items-start gap-3"
              >
                <SpeakerPortrait speakerId={letter.senderId} mood="happy" className="w-12 h-12" />
                <div className="flex-1 min-w-0">
                  <h3 className="font-pixel text-xs sm:text-sm font-bold text-[#3a2314]">
                    {letter.title}
                  </h3>
                  <p className="text-[11px] font-bold text-[#7c502b]">
                    De: {letter.sender} · {letter.dayReceived}
                  </p>
                  <p className="mt-1.5 text-xs sm:text-sm font-semibold leading-relaxed text-[#3a2314]">
                    {letter.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // 4. EXPANDED 7-TAB JOURNAL MODAL (BAG, QUESTS, ALMANAC, STORY, MAIL, VILLAGE, CALENDAR)
  if (modal.type === 'bag') {
    const ownedItems = (Object.entries(world.inventory) as [ItemId, number][]).filter(
      ([, qty]) => qty > 0
    );
    const seasonMeta = SEASON_META[world.season];
    const chapterInfo = STORY_CHAPTERS[Math.min(STORY_CHAPTERS.length - 1, Math.max(0, world.story.chapter - 1))];
    const unreadCount = world.mailbox.filter((m) => !m.read).length;
    const allCatalogIds = (Object.keys(ITEMS) as ItemId[]).filter((id) => ITEMS[id].category !== 'seed');
    const discoveredCount = allCatalogIds.filter((id) => world.stats.discoveredItems.includes(id)).length;
    const unlockedAchCount = ACHIEVEMENTS.filter((a) => a.isUnlocked(world)).length;

    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/55 p-3 sm:p-5 pointer-events-auto">
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mochila e Diário da Fazenda"
          className="hm-wood-panel w-full max-w-2xl max-h-[88vh] rounded-2xl p-4 sm:p-5 flex flex-col gap-3 overflow-hidden"
        >
          {/* Header & Scrollable 7 Tabs */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1 bg-[#dfca9d] p-1 rounded-xl border-2 border-[#8c5d30] overflow-x-auto">
              {(
                [
                  { id: 'bag', label: 'Mochila' },
                  { id: 'quests', label: 'Missões' },
                  { id: 'almanac', label: 'Enciclopédia' },
                  { id: 'story', label: 'História' },
                  { id: 'mail', label: unreadCount > 0 ? `Cartas (${unreadCount})` : 'Cartas' },
                  { id: 'village', label: `Vila (${VILLAGER_LIST.length})` },
                  { id: 'calendar', label: 'Estações' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setBagTab(t.id);
                    if (t.id === 'mail') {
                      world.mailbox.forEach((m) => {
                        if (!m.read) onMarkMailRead(m.id);
                      });
                    }
                  }}
                  className={`min-h-[36px] px-2.5 rounded-lg text-xs font-extrabold cursor-pointer whitespace-nowrap ${
                    bagTab === t.id
                      ? 'bg-[#5b361a] text-[#fff8e0]'
                      : 'text-[#4f321c] hover:bg-[#ecdab4]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar diário"
              className="hm-btn-cream min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto pr-1 space-y-2.5">
            {bagTab === 'bag' && (
              <>
                <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#6b4222]">
                  <span>
                    Equipe sementes para plantar, colheitas para a Caixa de Envio, ou coma pratos para restaurar Energia!
                  </span>
                  <span className="shrink-0 bg-[#e6d3aa] px-2 py-0.5 rounded-md border border-[#b38f5c] text-[#3a2314]">
                    {ownedItems.length} tipos · {world.upgrades.expandedBag ? 'Mochila Grande' : 'Mochila Padrão'}
                  </span>
                </div>
                {ownedItems.length === 0 ? (
                  <div className="py-10 text-center text-sm font-bold text-[#7c502b]">
                    Sua mochila está vazia. Visite o Armazém do Jorge na Vila!
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {ownedItems.map(([id, qty]) => {
                      const def = ITEMS[id];
                      const isEquipped = world.player.heldItem === id;
                      return (
                        <div
                          key={id}
                          className={`rounded-xl p-2.5 border-2 flex flex-col gap-2 ${
                            isEquipped
                              ? 'bg-[#fff3ce] border-[#b86419]'
                              : 'bg-[#efe0bd] border-[#b38f5c]'
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <div className="w-10 h-10 rounded-lg bg-[#e2cda2] border border-[#8c5d30] flex items-center justify-center shrink-0">
                              <ItemPixelIcon itemId={id} className="w-7 h-7" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-1">
                                <span className="text-sm font-extrabold text-[#3a2314] truncate">
                                  {def.name}
                                </span>
                                <span className="font-pixel text-xs font-bold tabular-nums text-[#6b4222]">
                                  ×{qty}
                                </span>
                              </div>
                              <p className="text-[11px] font-semibold text-[#6b4222] leading-snug">
                                {saleUnitPrice(world, id, bestDishQuality(world, id)).unitPrice} G hoje · {def.description}
                                {def.category === 'dish' &&
                                  (() => {
                                    const q = dishQualityBreakdown(world, id);
                                    return q.boa + q.obraPrima > 0
                                      ? ` Qualidade: ${q.normal} Normal · ${q.boa} Boa ★ · ${q.obraPrima} Obra-prima ★★.`
                                      : '';
                                  })()}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                onEquipItem(id);
                                onClose();
                              }}
                              className="hm-btn-green flex-1 min-h-[38px] px-2.5 rounded-lg text-xs font-bold cursor-pointer"
                            >
                              {isEquipped ? 'Equipado' : 'Equipar [8]'}
                            </button>
                            {def.staminaRestore && (
                              <button
                                type="button"
                                onClick={() => onEatItem(id)}
                                className="hm-btn-cream min-h-[38px] px-2.5 rounded-lg text-xs font-extrabold cursor-pointer whitespace-nowrap"
                              >
                                Comer (+{def.staminaRestore})
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}

            {bagTab === 'quests' && renderQuestsBoard()}

            {bagTab === 'almanac' && (
              <div className="space-y-3">
                {/* Sub-tabs inside Enciclopédia */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  {(
                    [
                      { id: 'skills', label: 'Perícias & Rank' },
                      { id: 'secrets', label: `Segredos (${world.discoveredSecrets.length}/${SECRETS.length})` },
                      { id: 'items', label: `Catálogo (${discoveredCount}/${allCatalogIds.length})` },
                      { id: 'animals', label: `Animais (${world.animals.length})` },
                      { id: 'achievements', label: `Conquistas (${unlockedAchCount}/${ACHIEVEMENTS.length})` },
                    ] as const
                  ).map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setAlmanacSub(sub.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer ${
                        almanacSub === sub.id
                          ? 'bg-[#5b361a] text-[#fff8e0]'
                          : 'bg-[#e3cfa5] text-[#4f321c] hover:bg-[#ecdab4]'
                      }`}
                    >
                      {sub.label}
                    </button>
                  ))}
                </div>

                {almanacSub === 'skills' && (() => {
                  const rank = getFarmerRank(world);
                  const maxEarn = Math.max(100, ...world.earningsHistory.map((e) => e.earned));
                  return (
                    <div className="space-y-3">
                      {/* Farmer Rank Banner */}
                      <div className="rounded-xl bg-[#fff3d1] border-2 border-[#c48723] p-3 flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#8f5514]">
                            Título do Fazendeiro
                          </span>
                          <h3 className="font-pixel text-sm font-bold text-[#3a2314]">{rank.title}</h3>
                        </div>
                        <div className="text-right">
                          <span className="font-pixel text-xs font-bold tabular-nums text-[#8f5514]">
                            {rank.score} / {rank.nextScore} pts
                          </span>
                          <p className="text-[10px] font-bold text-[#6b4222]">
                            Museu: {world.museumDonated.length}/{MUSEUM_DONATABLE_ITEMS.length} · Frutos da Terra: {world.player.powerBerriesFound.length}/5
                          </p>
                        </div>
                      </div>

                      {/* 5 Skills */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {(Object.keys(SKILL_META) as SkillId[]).map((sid) => {
                          const meta = SKILL_META[sid];
                          const prog = world.skills[sid];
                          const nextXp = xpForNextSkillLevel(prog.level);
                          const pct = prog.level >= 10 ? 100 : Math.min(100, Math.round((prog.xp / nextXp) * 100));
                          return (
                            <div
                              key={sid}
                              className="rounded-xl bg-[#efe0bd] border-2 border-[#b38f5c] p-2.5 space-y-1.5"
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-pixel text-xs font-bold text-[#3a2314]">
                                  {meta.name}
                                </span>
                                <span
                                  className="px-2 py-0.5 rounded-md text-[10px] font-extrabold text-white"
                                  style={{ backgroundColor: meta.color }}
                                >
                                  Nv. {prog.level}/10
                                </span>
                              </div>
                              <div className="h-2 rounded-full bg-[#4a2a14] overflow-hidden">
                                <div
                                  className="h-full transition-all"
                                  style={{ width: `${pct}%`, backgroundColor: meta.color }}
                                />
                              </div>
                              <p className="text-[10px] font-bold text-[#5a3b22] leading-snug">
                                {meta.perkDesc}
                              </p>
                            </div>
                          );
                        })}
                      </div>

                      {/* 5 Frutos da Terra */}
                      <div className="rounded-xl bg-[#f7ecd2] border-2 border-[#b38f5c] p-3 space-y-2">
                        <h4 className="font-pixel text-xs font-bold text-[#3a2314]">
                          Frutos da Terra ({world.player.powerBerriesFound.length}/5 · +15 Energia Máx cada)
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                          {Object.entries(POWER_BERRY_SOURCES).map(([key, info]) => {
                            const found = world.player.powerBerriesFound.includes(key);
                            return (
                              <div
                                key={key}
                                className={`rounded-lg p-2 border flex items-start gap-2 ${
                                  found
                                    ? 'bg-[#e6f5d5] border-[#4d9440]'
                                    : 'bg-[#ebe0c6] border-[#c2ad86]'
                                }`}
                              >
                                <Sparkles
                                  className={`w-4 h-4 shrink-0 mt-0.5 ${
                                    found ? 'text-[#d92b4b]' : 'text-[#8c7b5e]'
                                  }`}
                                />
                                <div className="min-w-0">
                                  <p className="text-[11px] font-extrabold text-[#3a2314]">
                                    {info.title} {found ? '✓' : ''}
                                  </p>
                                  <p className="text-[10px] font-semibold text-[#5a3b22]">
                                    {info.hint}
                                  </p>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* 7-Day Earnings Chart */}
                      <div className="rounded-xl bg-[#efe0bd] border-2 border-[#b38f5c] p-3 space-y-2">
                        <h4 className="font-pixel text-xs font-bold text-[#3a2314] flex items-center gap-1.5">
                          <TrendingUp className="w-4 h-4 text-[#2e7d32]" />
                          <span>Histórico de Lucros (Últimos 7 Dias)</span>
                        </h4>
                        {world.earningsHistory.length === 0 ? (
                          <p className="text-xs font-semibold text-[#7c502b]">
                            Envie itens na Caixa de Envio e durma para acompanhar o gráfico de ganhos da fazenda!
                          </p>
                        ) : (
                          <div className="flex items-end gap-2 h-24 pt-2">
                            {world.earningsHistory.map((bar, i) => {
                              const hPct = Math.max(8, Math.round((bar.earned / maxEarn) * 100));
                              return (
                                <div key={i} className="flex-1 flex flex-col items-center justify-end gap-1 h-full">
                                  <span className="text-[9px] font-extrabold tabular-nums text-[#7c502b]">
                                    {bar.earned}G
                                  </span>
                                  <div className="w-full flex-1 flex items-end">
                                    <div
                                      className="w-full rounded-t-md bg-[#4ea845] border border-[#2d6927]"
                                      style={{ height: `${hPct}%` }}
                                    />
                                  </div>
                                  <span className="text-[9px] font-bold text-[#4f321c] truncate max-w-full">
                                    {bar.label}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })()}

                {almanacSub === 'items' && (
                  <div className="space-y-3">
                    <div className="rounded-xl bg-[#e8f3fb] border-2 border-[#7fb6d9] p-3">
                      <h4 className="font-pixel text-xs font-bold text-[#1d4f7a] mb-2">
                        Diário de Pesca Lendária ({(world.legendaryFishCaught ?? []).length}/5)
                      </h4>
                      <div className="grid grid-cols-1 gap-1.5">
                        {LEGENDARY_FISH.map((f) => {
                          const caught = (world.legendaryFishCaught ?? []).includes(f.itemId);
                          return (
                            <div
                              key={f.itemId}
                              className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 border ${
                                caught ? 'bg-[#e6f5d5] border-[#4d9440]' : 'bg-[#fbf6e3] border-[#b8cfe0]'
                              }`}
                            >
                              <ItemPixelIcon itemId={f.itemId} className={`w-6 h-6 shrink-0 ${caught ? '' : 'grayscale opacity-50'}`} />
                              <p className="text-[11px] font-bold text-[#2c4a63] leading-snug">
                                {caught ? '✓ ' : ''}
                                {ITEMS[f.itemId].name} — {f.clue}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                    <div className="rounded-xl bg-[#f7ecd2] border-2 border-[#b38f5c] p-3">
                      <h4 className="font-pixel text-xs font-bold text-[#3a2314] mb-2">
                        Guia de Lavouras por Estação
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {Object.values(CROPS).map((c) => (
                          <div
                            key={c.id}
                            className="flex items-center justify-between gap-2 bg-[#efe0bd] rounded-lg px-2.5 py-1.5 border border-[#c7a773]"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <ItemPixelIcon itemId={c.id} className="w-6 h-6 shrink-0" />
                              <div className="min-w-0">
                                <p className="text-xs font-extrabold text-[#3a2314] truncate">{c.name}</p>
                                <p className="text-[10px] font-bold text-[#7c502b]">
                                  {SEASON_META[c.season].short} · {c.daysToGrow}d
                                  {c.regrowDays ? ` (rebrota ${c.regrowDays}d)` : ''}
                                </p>
                              </div>
                            </div>
                            <span className="font-pixel text-[11px] font-bold text-[#9c5a08] shrink-0">
                              {ITEMS[c.id].sellPrice} G
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                      {allCatalogIds.map((id) => {
                        const seen = world.stats.discoveredItems.includes(id);
                        const def = ITEMS[id];
                        return (
                          <div
                            key={id}
                            className={`rounded-lg p-2 border flex items-center gap-2 ${
                              seen
                                ? 'bg-[#efe0bd] border-[#b38f5c]'
                                : 'bg-[#dfd3b6] border-[#baa886] opacity-65'
                            }`}
                          >
                            <ItemPixelIcon itemId={id} className={`w-6 h-6 shrink-0 ${seen ? '' : 'grayscale opacity-50'}`} />
                            <div className="min-w-0">
                              <p className="text-[11px] font-extrabold text-[#3a2314] truncate">
                                {seen ? def.shortName : '???'}
                              </p>
                              <p className="text-[10px] font-bold text-[#7c502b] tabular-nums">
                                {seen ? `${def.sellPrice} G` : 'Não coletado'}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {almanacSub === 'animals' && (
                  <div className="space-y-2">
                    {world.animals.map((a) => (
                      <div
                        key={a.id}
                        className="rounded-xl bg-[#efe0bd] border-2 border-[#b38f5c] p-3 flex items-center justify-between gap-3"
                      >
                        <div>
                          <p className="font-pixel text-xs sm:text-sm font-bold text-[#3a2314]">
                            {a.name}{' '}
                            <span className="font-sans text-xs font-bold text-[#7c502b]">
                              ({a.type === 'chicken' ? 'Galinha' : a.type === 'cow' ? 'Vaca' : a.type === 'sheep' ? 'Ovelha' : a.type === 'horse' ? 'Cavalo' : 'Cachorro'})
                            </span>
                          </p>
                          <p className="text-[11px] font-bold text-[#5a3b22] mt-0.5">
                            ♥ {a.hearts.toFixed(1)}/10 · {a.fedToday ? 'Alimentado ✓' : 'Precisa de Ração'} ·{' '}
                            {a.pettedToday ? 'Carinho ✓' : 'Sem carinho'} ·{' '}
                            {a.talkedToday ? 'Conversa ✓' : 'Sem conversa'}
                            {(a.type === 'chicken' || a.type === 'cow' || a.type === 'sheep') &&
                              ` · Produto ${ANIMAL_QUALITY_LABELS[a.productQuality ?? animalProductQuality(a, world.skills.pecuaria.level)]}`}
                            {a.productReady ? ' · Pronto para coletar!' : ''}
                          </p>
                        </div>
                        <div className="flex items-center gap-0.5 shrink-0">
                          {Array.from({ length: 10 }).map((_, idx) => (
                            <Heart
                              key={idx}
                              className="w-3 h-3"
                              style={{
                                color: idx < a.hearts ? '#e53946' : '#bda583',
                                fill: idx < a.hearts ? '#e53946' : 'transparent',
                              }}
                            />
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {almanacSub === 'achievements' && (
                  <div className="space-y-3">
                    {/* Lifetime Farm Stats */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                      <div className="rounded-xl bg-[#f7ecd2] border border-[#b38f5c] p-2">
                        <div className="text-[10px] font-bold text-[#6b4222]">Peixes Pescados</div>
                        <div className="font-pixel text-sm font-bold tabular-nums text-[#2673a8]">
                          {world.stats.totalFishCaught}
                        </div>
                      </div>
                      <div className="rounded-xl bg-[#f7ecd2] border border-[#b38f5c] p-2">
                        <div className="text-[10px] font-bold text-[#6b4222]">Minérios Extraídos</div>
                        <div className="font-pixel text-sm font-bold tabular-nums text-[#9c5a08]">
                          {world.stats.totalOresMined}
                        </div>
                      </div>
                      <div className="rounded-xl bg-[#f7ecd2] border border-[#b38f5c] p-2">
                        <div className="text-[10px] font-bold text-[#6b4222]">Pratos Cozinhados</div>
                        <div className="font-pixel text-sm font-bold tabular-nums text-[#c44d2b]">
                          {world.stats.totalMealsCooked}
                        </div>
                      </div>
                      <div className="rounded-xl bg-[#f7ecd2] border border-[#b38f5c] p-2">
                        <div className="text-[10px] font-bold text-[#6b4222]">Ouro Acumulado</div>
                        <div className="font-pixel text-xs font-bold tabular-nums text-[#9c5a08]">
                          {world.totalEarnedAllTime} G
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {ACHIEVEMENTS.map((ach) => {
                        const unlocked = ach.isUnlocked(world);
                        const tierBadge =
                          ach.tier === 'ouro'
                            ? { label: 'Ouro', cls: 'bg-[#ffd86b] text-[#5e3900]' }
                            : ach.tier === 'prata'
                            ? { label: 'Prata', cls: 'bg-[#d8e1eb] text-[#32404f]' }
                            : { label: 'Bronze', cls: 'bg-[#e6bfa0] text-[#592f14]' };
                        return (
                          <div
                            key={ach.id}
                            className={`rounded-xl p-2.5 border-2 flex items-start gap-2.5 ${
                              unlocked
                                ? 'bg-[#e6f5d5] border-[#4d9440]'
                                : 'bg-[#e5d9bc] border-[#b8a580] opacity-75'
                            }`}
                          >
                            <Award
                              className={`w-5 h-5 shrink-0 mt-0.5 ${
                                unlocked ? 'text-[#d48b1c]' : 'text-[#8c7b5e]'
                              }`}
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-1">
                                <p className="text-xs font-extrabold text-[#3a2314] truncate">{ach.title}</p>
                                <span className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold shrink-0 ${tierBadge.cls}`}>
                                  {tierBadge.label}
                                </span>
                              </div>
                              <p className="text-[11px] font-semibold text-[#5a3b22]">{ach.description}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {almanacSub === 'secrets' && (
                  <div className="space-y-3">
                    <div className="rounded-xl bg-[#2a1f36] border-2 border-[#6e4c85] p-3.5 text-[#fff6e8] flex items-center justify-between gap-2">
                      <div>
                        <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#ffd166]">
                          Mistérios & Easter Eggs do Vale
                        </p>
                        <h3 className="font-pixel text-xs sm:text-sm font-bold text-white mt-0.5">
                          Segredos Descobertos: {world.discoveredSecrets.length} / {SECRETS.length}
                        </h3>
                      </div>
                      <Sparkles className="w-6 h-6 text-[#ffd166] shrink-0" />
                    </div>

                    <div className="grid grid-cols-1 gap-2">
                      {SECRETS.map((sec) => {
                        const found = world.discoveredSecrets.includes(sec.id);
                        return (
                          <div
                            key={sec.id}
                            className={`rounded-xl p-3 border-2 space-y-1 ${
                              found
                                ? 'bg-[#e6f5d5] border-[#4d9440]'
                                : 'bg-[#efe0bd] border-[#b38f5c]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <p className="font-pixel text-xs font-bold text-[#3a2314]">
                                {found ? `✦ ${sec.title}` : '??? · Segredo Escondido'}
                              </p>
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-extrabold shrink-0 ${
                                  found
                                    ? 'bg-[#2e7d32] text-white'
                                    : 'bg-[#d4bf92] text-[#5c3e1e]'
                                }`}
                              >
                                {found ? sec.badge : 'Pista'}
                              </span>
                            </div>
                            <p className="text-xs font-semibold leading-relaxed text-[#4f321c]">
                              {found ? sec.lore : sec.hint}
                            </p>
                            {found && (
                              <p className="text-[11px] font-extrabold text-[#2b6b26]">
                                Recompensa recebida: {sec.rewardDesc}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {bagTab === 'story' && (
              <div className="space-y-3">
                <div className="rounded-xl bg-[#f7ecd2] border-2 border-[#a87842] p-3.5 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-[#8c5019]">
                    <Sparkles className="w-4 h-4 text-[#d48b1c]" />
                    <span>Condição da Cooperativa · Ano {world.year} de 3 · Vale do Rio Claro</span>
                  </div>
                  <h3 className="font-pixel text-sm sm:text-base font-bold text-[#3a2314]">
                    {chapterInfo.title}
                  </h3>
                  <p className="text-xs font-bold text-[#7c502b]">{chapterInfo.subtitle}</p>
                  <p className="text-xs sm:text-sm font-semibold leading-relaxed text-[#3a2314]">
                    {chapterInfo.summary}
                  </p>
                  <div className="rounded-lg bg-[#fff4d4] border border-[#d99d36] p-2.5">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#8c5019]">
                      Objetivo atual
                    </p>
                    <p className="text-xs font-extrabold text-[#3a2314]">
                      {getStoryObjective(world).title}
                    </p>
                    <p className="text-xs font-semibold text-[#4f321c]">
                      {getStoryObjective(world).detail}
                    </p>
                    <p className="text-[11px] font-bold text-[#7c502b] mt-1">
                      Caderno do avô: {(world.story.notebookPages ?? [1]).length}/12 páginas ·
                      Festivais celebrados: {(world.story.festivalAttendedKeys ?? []).length}
                    </p>
                  </div>
                </div>

                {/* v0.6.0: seca, preparação da assembleia e avaliação final */}
                {droughtPhase(world) && (
                  <div className="rounded-xl bg-[#fdeeda] border-2 border-[#d98a2b] p-3">
                    <p className="text-xs font-extrabold text-[#8a4d0e]">
                      ☀️ Seca do ano 2 · fase: {droughtPhase(world)}
                    </p>
                    <p className="text-xs font-semibold text-[#6b4222] mt-0.5">
                      {world.story.droughtChoice
                        ? 'Partilha da água decidida na cooperativa. No pico, planta sem água perde crescimento.'
                        : 'A cooperativa ainda vai decidir a partilha da água no verão.'}
                    </p>
                  </div>
                )}
                {(world.year >= 2 || world.story.evaluation) && (
                  <div className="rounded-xl bg-[#efe0bd] border-2 border-[#b38f5c] p-3 space-y-1.5">
                    <h4 className="font-pixel text-xs font-bold text-[#3a2314]">
                      Preparação da Assembleia (fim do ano 3)
                    </h4>
                    {assemblyPrep(world).map((item) => (
                      <div key={item.id} className="flex items-center justify-between gap-2 text-xs font-bold">
                        <span className={item.done ? 'text-[#2b6b26]' : 'text-[#4f321c]'}>
                          {item.done ? '✓' : '○'} {item.label}
                        </span>
                        <span className="tabular-nums text-[#7c502b]">
                          {Math.min(item.current, item.target)}/{item.target}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
                {world.story.evaluation && (
                  <div className="rounded-xl bg-[#e7f7ea] border-2 border-[#5ba365] p-3 space-y-1.5">
                    <h4 className="font-pixel text-xs font-bold text-[#1f5228]">
                      {ENDING_LABELS[world.story.evaluation.ending].title} · Nota{' '}
                      {world.story.evaluation.total}/100
                    </h4>
                    {(
                      [
                        ['Fazenda', world.story.evaluation.farm],
                        ['Relacionamentos', world.story.evaluation.relationships],
                        ['Comunidade', world.story.evaluation.community],
                        ['Segredos e museu', world.story.evaluation.secretsMuseum],
                        ['Escolhas da história', world.story.evaluation.storyChoices],
                      ] as Array<[string, number]>
                    ).map(([label, value]) => (
                      <div key={label} className="flex items-center gap-2 text-xs font-bold text-[#2b4a2e]">
                        <span className="w-36 shrink-0">{label}</span>
                        <span className="flex-1 h-2.5 rounded-full bg-[#cfe6d2] overflow-hidden">
                          <span
                            className="block h-full bg-[#3b7d31]"
                            style={{ width: `${value}%` }}
                          />
                        </span>
                        <span className="tabular-nums">{value}</span>
                      </div>
                    ))}
                    <p className="text-xs font-semibold leading-relaxed text-[#2b4a2e]">
                      {ENDING_LABELS[world.story.evaluation.ending].epilogue}
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                  <div className="rounded-xl bg-[#efe0bd] border border-[#b38f5c] p-2">
                    <div className="text-[10px] font-bold text-[#6b4222]">Dias Vividos</div>
                    <div className="font-pixel text-sm font-bold tabular-nums text-[#3a2314]">
                      {world.story.totalDaysPlayed}
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#efe0bd] border border-[#b38f5c] p-2">
                    <div className="text-[10px] font-bold text-[#6b4222]">Colheitas</div>
                    <div className="font-pixel text-sm font-bold tabular-nums text-[#3b7d31]">
                      {world.totalHarvested}
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#efe0bd] border border-[#b38f5c] p-2">
                    <div className="text-[10px] font-bold text-[#6b4222]">Campo Limpo</div>
                    <div className="font-pixel text-sm font-bold tabular-nums text-[#6b4222]">
                      {world.story.clearedDebrisCount}
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#efe0bd] border border-[#b38f5c] p-2">
                    <div className="text-[10px] font-bold text-[#6b4222]">Fonte</div>
                    <div className="font-pixel text-xs font-bold text-[#2b7a62]">
                      {world.story.goddessMet ? 'Visitada' : 'Lago Norte'}
                    </div>
                  </div>
                </div>

                <div className="rounded-xl bg-[#efe0bd] border-2 border-[#b38f5c] p-3 space-y-2">
                  <h4 className="font-pixel text-xs font-bold text-[#3a2314]">
                    Memórias e Cutscenes ({world.story.seenCutscenes.length})
                  </h4>
                  {world.story.seenCutscenes.length === 0 ? (
                    <p className="text-xs font-semibold text-[#6b4222]">
                      Explore o Lago, a Mina, a Praia e faça amizades na vila para desbloquear cenas especiais!
                    </p>
                  ) : (
                    <div className="space-y-1.5">
                      {world.story.seenCutscenes.map((cid) => {
                        const cs = CUTSCENES[cid];
                        if (!cs) return null;
                        return (
                          <div
                            key={cid}
                            className="flex items-center justify-between gap-2 bg-[#f7ecd2] rounded-lg px-3 py-2 border border-[#c7a773]"
                          >
                            <div className="min-w-0">
                              <p className="text-xs font-extrabold text-[#3a2314] truncate">{cs.title}</p>
                              <p className="text-[10px] font-bold text-[#7c502b]">{cs.chapterLabel}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => onReplayCutscene(cid)}
                              className="hm-btn-cream min-h-[34px] px-2.5 rounded-lg text-xs font-extrabold flex items-center gap-1 cursor-pointer shrink-0"
                            >
                              <Play className="w-3.5 h-3.5" />
                              <span>Rever</span>
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {bagTab === 'mail' && (
              <div className="space-y-2.5">
                {world.mailbox.map((letter) => (
                  <div
                    key={letter.id}
                    className="rounded-xl bg-[#f7ecd2] border-2 border-[#b38f5c] p-3 flex items-start gap-3"
                  >
                    <SpeakerPortrait speakerId={letter.senderId} mood="happy" className="w-11 h-11" />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-pixel text-xs font-bold text-[#3a2314]">{letter.title}</h3>
                      <p className="text-[11px] font-bold text-[#7c502b]">
                        {letter.sender} · {letter.dayReceived}
                      </p>
                      <p className="mt-1 text-xs font-semibold leading-relaxed text-[#4f321c]">
                        {letter.body}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {bagTab === 'village' && (
              <div className="space-y-2.5">
                {VILLAGER_LIST.map((vid) => {
                  const def = VILLAGERS[vid];
                  const state = world.villagers[vid];
                  const heart = getHeartLevel(state.friendship);
                  return (
                    <div
                      key={vid}
                      className="rounded-xl bg-[#efe0bd] border-2 border-[#b38f5c] p-3 flex items-start gap-3"
                    >
                      <VillagerPortrait villagerId={vid} className="w-12 h-12" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-pixel text-xs sm:text-sm font-bold text-[#3a2314] flex items-center gap-1.5">
                            <span>{def.name}</span>
                            {world.story.spouseId === vid && (
                              <span className="font-sans text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-[#ffd4de] text-[#991b3b]">
                                Cônjuge ♥
                              </span>
                            )}
                            {world.story.datingId === vid && (
                              <span className="font-sans text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-[#ffe4ec] text-[#9d2c4a]">
                                Namorando ♥
                              </span>
                            )}
                          </span>
                          <div className="flex items-center gap-0.5">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Heart
                                key={i}
                                className="w-3.5 h-3.5"
                                style={{
                                  color: i < heart.hearts ? heart.color : '#bda583',
                                  fill: i < heart.hearts ? heart.color : 'transparent',
                                }}
                              />
                            ))}
                          </div>
                        </div>
                        <p className="text-xs font-bold text-[#7c502b]">
                          {def.role} · {heart.label} · Aniv.: {SEASON_META[def.birthdaySeason].short} {def.birthdayDay}
                        </p>
                        <p className="text-xs text-[#4f321c] mt-1">{def.scheduleHint}</p>
                        <p className="text-[11px] font-extrabold text-[#2d6927] mt-1">
                          📍 Agora:{' '}
                          {
                            getVillagerRoutineLocation(vid, {
                              day: world.day,
                              minutes: world.minutes,
                              weather: world.weather,
                              season: world.season,
                              isFestivalDay: Boolean(getFestivalOn(world.season, world.day)),
                            }).activity
                          }
                        </p>
                        <p className="text-[11px] font-bold text-[#6b4222] mt-1">
                          Ama: {def.lovedItems.map((i) => ITEMS[i].shortName).join(', ')}
                          {state.discoveredFavorites && state.discoveredFavorites.length > 0
                            ? ` · Descobertos: ${state.discoveredFavorites.map((i) => ITEMS[i].shortName).join(', ')}`
                            : ''}
                          {state.talkedToday ? ' · Conversou hoje' : ''}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {bagTab === 'calendar' && (
              <div className="space-y-3">
                <div className="rounded-xl bg-[#efe0bd] border-2 border-[#b38f5c] p-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <SeasonPixelIcon season={world.season} className="w-8 h-8" />
                    <div>
                      <h3 className="font-pixel text-sm font-bold text-[#3a2314]">
                        {seasonMeta.name} · Ano {world.year}
                      </h3>
                      <p className="text-xs font-bold text-[#6b4222]">
                        Dia {world.day} de {DAYS_PER_SEASON}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center justify-end gap-1.5 text-xs font-extrabold text-[#3a2314]">
                      <span>Amanhã:</span>
                      <WeatherPixelIcon weather={world.tomorrowWeather} className="w-4 h-4" />
                    </div>
                    <p className="text-[11px] font-bold text-[#6b4222]">
                      {WEATHER_LABELS[world.tomorrowWeather]}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-6 gap-1">
                  {Array.from({ length: DAYS_PER_SEASON }, (_, idx) => {
                    const d = idx + 1;
                    const isToday = d === world.day;
                    const festivalThatDay = getFestivalOn(world.season, d);
                    const isFestival = Boolean(festivalThatDay);
                    const isThanks = festivalThatDay?.id === 'dia_da_gratidao';
                    const bday = VILLAGER_LIST.find(
                      (vid) => VILLAGERS[vid].birthdaySeason === world.season && VILLAGERS[vid].birthdayDay === d
                    );
                    return (
                      <div
                        key={d}
                        className={`rounded-lg p-1.5 text-center border-2 ${
                          isToday
                            ? 'bg-[#ffd88a] border-[#4a2711]'
                            : isFestival
                            ? 'bg-[#f8d7da] border-[#c94a5a]'
                            : bday
                            ? 'bg-[#e3f2d3] border-[#5b9944]'
                            : 'bg-[#efe0bd] border-[#c4a678]'
                        }`}
                      >
                        <div className="font-pixel text-[11px] font-bold tabular-nums text-[#3a2314]">
                          {d}
                        </div>
                        <div className="text-[9px] font-extrabold text-[#5a3b22] truncate">
                          {isFestival
                            ? festivalThatDay!.name.replace('Festival ', '').replace('Festa ', '')
                            : bday
                            ? `🎂${VILLAGERS[bday].name}`
                            : isThanks
                            ? 'Gratidão'
                            : isToday
                            ? 'Hoje'
                            : ''}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="rounded-xl bg-[#efe0bd] border-2 border-[#b38f5c] p-3 text-xs leading-relaxed text-[#4f321c] space-y-1.5">
                  <p className="font-extrabold text-[#3a2314]">
                    Festas de {seasonMeta.name} na Vila do Rio Claro
                  </p>
                  {getFestivalsInSeason(world.season).map((f) => (
                    <p key={f.id} className="mt-0.5">
                      <strong>
                        Dia {f.day}: {f.name}
                      </strong>{' '}
                      — {f.activity}. {f.offeringHint}
                    </p>
                  ))}
                  <p className="text-[11px] font-bold text-[#7c502b]">
                    Você recebe uma carta na véspera de cada festa. Participe pelo quadro da praça
                    no dia da festa.
                  </p>
                </div>

                {/* Horários das lojas e folgas (v0.3.0) */}
                <div className="rounded-xl bg-[#efe0bd] border-2 border-[#b38f5c] p-3 text-xs leading-relaxed text-[#4f321c] space-y-1.5">
                  <p className="font-extrabold text-[#3a2314]">🕘 Horários das lojas</p>
                  {SHOP_LIST.map((shop) => {
                    const status = getShopStatus(shop.id, world.day, world.minutes);
                    return (
                      <p key={shop.id} className="mt-0.5 flex flex-wrap justify-between gap-1">
                        <span>
                          <strong>{shop.name}</strong> — {shopHoursLabel(shop)}
                        </span>
                        <span
                          className={`font-extrabold ${status.open ? 'text-[#2d6927]' : 'text-[#b03a2e]'}`}
                        >
                          {status.open ? 'Aberto agora' : 'Fechado agora'}
                        </span>
                      </p>
                    );
                  })}
                  <p className="text-[11px] font-bold text-[#7c502b]">
                    Os moradores têm rotina: trabalho, praça, lago e folga semanal. Veja onde cada
                    um está agora na aba Vila.
                  </p>
                </div>

                {/* As 4 Estações do Ano Showcase + Quick Season Explorer */}
                <div className="rounded-xl bg-[#f7ecd2] border-2 border-[#a87842] p-3 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h4 className="font-pixel text-xs font-bold text-[#3a2314]">
                        As 4 Estações do Ano ({world.visitedSeasons.length}/4 vivenciadas)
                      </h4>
                      <p className="text-[11px] font-semibold text-[#6b4222]">
                        Cada estação transforma o mapa, a música, o clima e os sons da natureza!
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onChangeSeason(world.season, 'chuvoso')}
                        className="px-2.5 py-1 rounded-lg bg-[#386fa4] text-white text-[10px] font-extrabold cursor-pointer hover:brightness-110"
                      >
                        🌧 Testar Chuva
                      </button>
                      <button
                        type="button"
                        onClick={() => onChangeSeason(world.season, 'ensolarado')}
                        className="px-2.5 py-1 rounded-lg bg-[#d48b1c] text-white text-[10px] font-extrabold cursor-pointer hover:brightness-110"
                      >
                        ☀ Sol
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {SEASON_SHOWCASE.map((sc) => {
                      const isCurrent = world.season === sc.id;
                      const visited = world.visitedSeasons.includes(sc.id);
                      return (
                        <div
                          key={sc.id}
                          className={`rounded-xl p-2.5 border-2 flex flex-col justify-between gap-2 ${
                            isCurrent
                              ? 'bg-[#fff3ce] border-[#b86419]'
                              : 'bg-[#efe0bd] border-[#c4a678]'
                          }`}
                        >
                          <div className="space-y-1">
                            <div className="flex items-center justify-between gap-1.5">
                              <div className="flex items-center gap-1.5">
                                <SeasonPixelIcon season={sc.id} className="w-5 h-5 shrink-0" />
                                <span className="font-pixel text-xs font-bold text-[#3a2314]">
                                  {sc.name}
                                </span>
                              </div>
                              <span className="text-[10px] font-extrabold text-[#6b4222]">
                                {isCurrent ? 'Atual' : visited ? 'Visitada ✓' : sc.musicTitle}
                              </span>
                            </div>
                            <p className="text-[11px] font-bold text-[#4f321c] leading-snug">
                              {sc.visualDesc}
                            </p>
                            <p className="text-[10px] font-semibold text-[#6b4222] leading-snug">
                              <strong>Sons:</strong> {sc.ambientDesc}
                            </p>
                            <p className="text-[10px] font-semibold text-[#2d6927] leading-snug">
                              <strong>Safras:</strong> {sc.cropsHighlight}
                            </p>
                          </div>

                          <button
                            type="button"
                            disabled={isCurrent}
                            onClick={() => onChangeSeason(sc.id, sc.defaultWeather)}
                            className={`min-h-[34px] px-2.5 rounded-lg text-[11px] font-extrabold ${
                              isCurrent
                                ? 'bg-[#d6c5a3] text-[#7c6a4e] cursor-default'
                                : 'hm-btn-green cursor-pointer'
                            }`}
                          >
                            {isCurrent ? 'Estação Atual' : `Explorar ${sc.name}`}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // 5. JEFF'S GENERAL STORE, RANCH, SAIBARA'S FORGE & FARM UPGRADES
  if (modal.type === 'shop') {
    const anyMaxHeart = Object.values(world.villagers).some((v) => v.friendship >= 500);
    const anyDatingHeart = (['popuri', 'elli', 'karen', 'ann', 'mary'] as VillagerId[]).some(
      (vid) => world.villagers[vid].friendship >= 200
    );
    const shopItems = getShopItemsForSeason(world.season, anyMaxHeart, anyDatingHeart && !world.story.spouseId);
    const sellableItems = (Object.entries(world.inventory) as [ItemId, number][]).filter(
      ([, qty]) => qty > 0
    );
    const chickenCount = world.animals.filter((a) => a.type === 'chicken').length;
    const cowCount = world.animals.filter((a) => a.type === 'cow').length;
    const sheepCount = world.animals.filter((a) => a.type === 'sheep').length;
    const horseCount = world.animals.filter((a) => a.type === 'horse').length;
    const woodOwned = world.inventory.madeira ?? 0;
    const copperOwned = world.inventory.minerio_cobre ?? 0;
    const silverOwned = world.inventory.minerio_prata ?? 0;
    const goldOreOwned = world.inventory.minerio_ouro ?? 0;
    const mithrilOwned = world.inventory.minerio_mitril ?? 0;

    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/55 p-3 sm:p-5 pointer-events-auto">
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Armazém e Serviços da Vila"
          className="hm-wood-panel w-full max-w-xl max-h-[88vh] rounded-2xl p-4 sm:p-5 flex flex-col gap-3 overflow-hidden"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-pixel text-sm sm:text-base font-bold text-[#3a2314]">
                Armazém, Rancho & Forja
              </h2>
              <p className="text-xs font-bold text-[#7c502b]">
                {SEASON_META[world.season].name} · Seu Ouro:{' '}
                <strong className="tabular-nums text-[#9c5a08]">{world.gold} G</strong>
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar armazém"
              className="hm-btn-cream min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center gap-1 bg-[#dfca9d] p-1 rounded-xl border-2 border-[#8c5d30] overflow-x-auto">
            {(
              [
                { id: 'buy', label: 'Sementes' },
                { id: 'ranch', label: 'Rancho' },
                { id: 'forge', label: 'Forja' },
                { id: 'upgrades', label: 'Melhorias' },
                { id: 'sell', label: 'Vender' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setShopTab(t.id)}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-extrabold cursor-pointer whitespace-nowrap ${
                  shopTab === t.id ? 'bg-[#5b361a] text-[#fff8e0]' : 'text-[#4f321c]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto pr-1 space-y-2">
            {shopTab === 'buy' &&
              shopItems.map((id) => {
                const def = ITEMS[id];
                const price = def.buyPrice ?? 0;
                const canAfford = world.gold >= price;
                const owned = world.inventory[id] ?? 0;
                return (
                  <div
                    key={id}
                    className="rounded-xl bg-[#efe0bd] border-2 border-[#b38f5c] p-3 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-10 h-10 rounded-lg bg-[#e2cda2] border border-[#8c5d30] flex items-center justify-center shrink-0">
                        <ItemPixelIcon itemId={id} className="w-7 h-7" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-extrabold text-[#3a2314] truncate">
                          {def.name}{' '}
                          {owned > 0 && (
                            <span className="text-xs font-bold text-[#6b4222]">(Tem {owned})</span>
                          )}
                        </p>
                        <p className="text-[11px] font-semibold text-[#6b4222]">
                          {def.description}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => onBuyItem(id, 1)}
                      className={`min-h-[42px] px-3.5 rounded-xl font-pixel text-xs font-bold tabular-nums whitespace-nowrap shrink-0 ${
                        canAfford
                          ? 'hm-btn-green cursor-pointer'
                          : 'bg-[#cbb893] text-[#7c6a4e] border-2 border-[#a89572] cursor-not-allowed'
                      }`}
                    >
                      {price} G
                    </button>
                  </div>
                );
              })}

            {shopTab === 'ranch' && (
              <div className="space-y-2.5">
                <p className="text-xs font-bold text-[#6b4222]">
                  Expanda seu galinheiro e estábulo! Alimente todos os dias com Ração para receber Ovos, Lã e Leite (e versões Douradas a partir de 6 corações!).
                </p>

                <div className="rounded-xl bg-[#efe0bd] border-2 border-[#b38f5c] p-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-extrabold text-[#3a2314]">
                      Galinha Poedeira ({chickenCount}/6)
                    </p>
                    <p className="text-[11px] font-semibold text-[#6b4222]">
                      Bota 1 Ovo por manhã quando alimentada com Ração.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={world.gold < ANIMAL_SHOP_PRICES.chicken || chickenCount >= 6}
                    onClick={() => onBuyAnimal('chicken')}
                    className={`min-h-[42px] px-3.5 rounded-xl font-pixel text-xs font-bold tabular-nums whitespace-nowrap shrink-0 ${
                      world.gold >= ANIMAL_SHOP_PRICES.chicken && chickenCount < 6
                        ? 'hm-btn-green cursor-pointer'
                        : 'bg-[#cbb893] text-[#7c6a4e] border-2 border-[#a89572] cursor-not-allowed'
                    }`}
                  >
                    {chickenCount >= 6 ? 'Lotado' : `${ANIMAL_SHOP_PRICES.chicken} G`}
                  </button>
                </div>

                <div className="rounded-xl bg-[#efe0bd] border-2 border-[#b38f5c] p-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-extrabold text-[#3a2314]">
                      Ovelha Lanuda ({sheepCount}/4)
                    </p>
                    <p className="text-[11px] font-semibold text-[#6b4222]">
                      Produz Lã Macia (220 G) ou Lã Dourada (460 G) pronta para tosquia!
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={world.gold < ANIMAL_SHOP_PRICES.sheep || sheepCount >= 4}
                    onClick={() => onBuyAnimal('sheep')}
                    className={`min-h-[42px] px-3.5 rounded-xl font-pixel text-xs font-bold tabular-nums whitespace-nowrap shrink-0 ${
                      world.gold >= ANIMAL_SHOP_PRICES.sheep && sheepCount < 4
                        ? 'hm-btn-green cursor-pointer'
                        : 'bg-[#cbb893] text-[#7c6a4e] border-2 border-[#a89572] cursor-not-allowed'
                    }`}
                  >
                    {sheepCount >= 4 ? 'Lotado' : `${ANIMAL_SHOP_PRICES.sheep} G`}
                  </button>
                </div>

                <div className="rounded-xl bg-[#efe0bd] border-2 border-[#b38f5c] p-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-extrabold text-[#3a2314]">
                      Vaca Leiteira ({cowCount}/4)
                    </p>
                    <p className="text-[11px] font-semibold text-[#6b4222]">
                      Produz Leite Fresco diariamente (Leite Dourado a 6+ corações!).
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={world.gold < ANIMAL_SHOP_PRICES.cow || cowCount >= 4}
                    onClick={() => onBuyAnimal('cow')}
                    className={`min-h-[42px] px-3.5 rounded-xl font-pixel text-xs font-bold tabular-nums whitespace-nowrap shrink-0 ${
                      world.gold >= ANIMAL_SHOP_PRICES.cow && cowCount < 4
                        ? 'hm-btn-green cursor-pointer'
                        : 'bg-[#cbb893] text-[#7c6a4e] border-2 border-[#a89572] cursor-not-allowed'
                    }`}
                  >
                    {cowCount >= 4 ? 'Lotado' : `${ANIMAL_SHOP_PRICES.cow} G`}
                  </button>
                </div>
                <div className="rounded-xl bg-[#efe0bd] border-2 border-[#b38f5c] p-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-extrabold text-[#3a2314]">
                      Cavalo Relâmpago ({horseCount}/1)
                    </p>
                    <p className="text-[11px] font-semibold text-[#6b4222]">
                      Cavalgue pelo Vale do Rio Claro com +60% de velocidade! Tecla [H] para montar e [F] para assobiar.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={world.gold < ANIMAL_SHOP_PRICES.horse || horseCount >= 1}
                    onClick={() => onBuyAnimal('horse')}
                    className={`min-h-[42px] px-3.5 rounded-xl font-pixel text-xs font-bold tabular-nums whitespace-nowrap shrink-0 ${
                      world.gold >= ANIMAL_SHOP_PRICES.horse && horseCount < 1
                        ? 'hm-btn-green cursor-pointer'
                        : 'bg-[#cbb893] text-[#7c6a4e] border-2 border-[#a89572] cursor-not-allowed'
                    }`}
                  >
                    {horseCount >= 1 ? 'Adotado ✓' : `${ANIMAL_SHOP_PRICES.horse} G`}
                  </button>
                </div>
              </div>
            )}

            {shopTab === 'forge' && (
              <div className="space-y-2.5">
                <p className="text-xs font-bold text-[#6b4222]">
                  Forja do Firmino · 5 ferramentas separadas até Titânio Antigo (Ouro+ = faixa larga).
                  Materiais: Cobre ({copperOwned}), Prata ({silverOwned}), Ouro ({goldOreOwned}),
                  Mitril ({mithrilOwned}), Titânio ({world.inventory.minerio_titanio ?? 0}), Madeira ({woodOwned}).
                </p>
                {(['enxada', 'picareta', 'regador', 'foice', 'machado'] as const).map((toolId) => {
                  const tier = world.player.toolTiers[toolId];
                  const exp = world.player.toolExp[toolId];
                  const nextTier = (tier + 1) as Exclude<ToolTier, 0>;
                  const req = tier < 5 ? TOOL_UPGRADE_COSTS[nextTier] : null;
                  const oreOwned = req ? world.inventory[req.oreId] ?? 0 : 0;
                  const canForge =
                    req !== null &&
                    exp >= 100 &&
                    world.gold >= req.gold &&
                    oreOwned >= req.oreQty &&
                    woodOwned >= req.wood;
                  const label =
                    toolId === 'enxada'
                      ? 'Enxada [2] · arar'
                      : toolId === 'picareta'
                        ? 'Picareta [3] · pedra/mina'
                        : toolId === 'regador'
                          ? 'Regador [4] · regar'
                          : toolId === 'foice'
                            ? 'Foice [5] · mato'
                            : 'Machado [6] · galhos';

                  return (
                    <div
                      key={toolId}
                      className="rounded-xl bg-[#efe0bd] border-2 border-[#b38f5c] p-3 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <div className="w-10 h-10 rounded-lg bg-[#e2cda2] border border-[#8c5d30] flex items-center justify-center shrink-0">
                            <ToolPixelIcon tool={toolId} className="w-6 h-6" />
                          </div>
                          <div>
                            <p className="text-sm font-extrabold text-[#3a2314]">
                              {label} · {TOOL_TIER_NAMES[tier]}
                            </p>
                            {req ? (
                              <p className="text-[11px] font-bold text-[#6b4222]">
                                Próximo: {TOOL_TIER_NAMES[nextTier]} ({req.reach} canteiros) · {req.gold}G, {req.oreQty}× {ITEMS[req.oreId].shortName}, {req.wood} Madeiras
                              </p>
                            ) : (
                              <p className="text-[11px] font-bold text-[#3b7d31]">Titânio Antigo — nível máximo!</p>
                            )}
                          </div>
                        </div>

                        {req && (
                          <button
                            type="button"
                            disabled={!canForge}
                            onClick={() => onUpgradeTool(toolId)}
                            className={`min-h-[40px] px-3 rounded-xl text-xs font-extrabold flex items-center gap-1 whitespace-nowrap shrink-0 ${
                              canForge
                                ? 'hm-btn-green cursor-pointer'
                                : 'bg-[#cbb893] text-[#7c6a4e] border-2 border-[#a89572] cursor-not-allowed'
                            }`}
                          >
                            <Hammer className="w-3.5 h-3.5" />
                            <span>Forjar</span>
                          </button>
                        )}
                      </div>

                      {req && (
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-extrabold text-[#5a3b22]">EXP</span>
                          <div className="h-2 flex-1 rounded-sm bg-[#4a2a14] overflow-hidden">
                            <div
                              className="h-full bg-[#e6a122]"
                              style={{ width: `${Math.min(100, exp)}%` }}
                            />
                          </div>
                          <span className="text-[10px] font-extrabold tabular-nums text-[#5a3b22]">
                            {exp}%
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {shopTab === 'upgrades' && (
              <div className="space-y-2.5">
                <p className="text-xs font-bold text-[#6b4222]">
                  Obras permanentes do Carpinteiro Otávio! Madeiras: {woodOwned} · Pedras: {world.inventory.pedra ?? 0}.
                </p>

                {(Object.keys(FARM_UPGRADE_COSTS) as (keyof FarmUpgrades)[]).map((key) => {
                  const cfg = FARM_UPGRADE_COSTS[key];
                  const owned = world.upgrades[key];
                  const canBuy =
                    !owned &&
                    world.gold >= cfg.gold &&
                    woodOwned >= cfg.wood &&
                    (world.inventory.pedra ?? 0) >= cfg.stone;
                  return (
                    <div
                      key={key}
                      className={`rounded-xl p-3 border-2 flex items-center justify-between gap-3 ${
                        owned ? 'bg-[#e6f5d5] border-[#4d9440]' : 'bg-[#efe0bd] border-[#b38f5c]'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-extrabold text-[#3a2314] flex items-center gap-1.5">
                          <Wrench className="w-4 h-4 text-[#8c5019] shrink-0" />
                          <span>{cfg.name}</span>
                        </p>
                        <p className="text-[11px] font-semibold text-[#5a3b22] mt-0.5">{cfg.description}</p>
                        <p className="text-[11px] font-extrabold text-[#9c5a08] mt-1">
                          {cfg.gold} G + {cfg.wood} Madeiras + {cfg.stone} Pedras
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={owned || !canBuy}
                        onClick={() => onBuyFarmUpgrade(key)}
                        className={`min-h-[42px] px-3.5 rounded-xl font-pixel text-xs font-bold shrink-0 ${
                          owned
                            ? 'bg-[#c5d9b0] text-[#285921] cursor-default'
                            : canBuy
                            ? 'hm-btn-green cursor-pointer'
                            : 'bg-[#cbb893] text-[#7c6a4e] border-2 border-[#a89572] cursor-not-allowed'
                        }`}
                      >
                        {owned ? 'Instalado ✓' : 'Construir'}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {shopTab === 'sell' &&
              (sellableItems.length === 0 ? (
                <p className="py-10 text-center text-sm font-bold text-[#7c502b]">
                  Nenhum item na mochila para vender agora.
                </p>
              ) : (
                sellableItems.map(([id, qty]) => {
                  const def = ITEMS[id];
                  const isSurge = id === world.surgeItemToday;
                  const sellQuality = bestDishQuality(world, id);
                  const unitPrice = saleUnitPrice(world, id, sellQuality).unitPrice;
                  return (
                    <div
                      key={id}
                      className={`rounded-xl border-2 p-3 flex items-center justify-between gap-2 ${
                        isSurge ? 'bg-[#e7f6e6] border-[#4d9440]' : 'bg-[#efe0bd] border-[#b38f5c]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <ItemPixelIcon itemId={id} className="w-7 h-7 shrink-0" />
                        <div className="min-w-0">
                          <p className="text-sm font-extrabold text-[#3a2314] truncate flex items-center gap-1.5">
                            <span>{def.name} ×{qty}</span>
                            {isSurge && (
                              <span className="px-1.5 py-0.5 rounded bg-[#2e7d32] text-white text-[9px] font-extrabold">
                                +35% ALTA!
                              </span>
                            )}
                          </p>
                          <p className="text-xs font-bold text-[#7c502b] tabular-nums">
                            {unitPrice} G cada (preço de hoje)
                            {sellQuality > 0 ? ` · melhor prato ${QUALITY_LABELS[sellQuality]}` : ''}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => onSellItem(id, 1)}
                          className="hm-btn min-h-[38px] px-2.5 rounded-xl text-xs font-extrabold cursor-pointer whitespace-nowrap"
                        >
                          Vender 1
                        </button>
                        {qty > 1 && (
                          <button
                            type="button"
                            onClick={() => onSellItem(id, qty)}
                            className="hm-btn-green min-h-[38px] px-2.5 rounded-xl text-xs font-extrabold cursor-pointer whitespace-nowrap"
                          >
                            Tudo
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              ))}
          </div>
        </div>
      </div>
    );
  }

  // 6. SLEEP CONFIRMATION MODAL
  if (modal.type === 'sleep_confirm') {
    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/55 p-4 pointer-events-auto">
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Dormir e encerrar o dia"
          className="hm-wood-panel w-full max-w-sm rounded-2xl p-5 text-center space-y-4"
        >
          <div className="mx-auto w-12 h-12 rounded-xl bg-[#3c2d5e] border-2 border-[#23193b] flex items-center justify-center">
            <Moon className="w-6 h-6 text-[#ffe082]" />
          </div>
          <div>
            <h2 className="font-pixel text-base font-bold text-[#3a2314]">Dormir até amanhã?</h2>
            <p className="mt-1.5 text-sm font-semibold text-[#5a3b22]">
              Suas plantações regadas vão crescer, a Mina será renovada, Nestor pagará pela Caixa de Envio e sua fazenda será salva offline.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="hm-btn-cream flex-1 min-h-[46px] rounded-xl text-sm font-extrabold cursor-pointer"
            >
              Continuar Dia
            </button>
            <button
              type="button"
              onClick={onConfirmSleep}
              className="hm-btn-green flex-1 min-h-[46px] rounded-xl text-sm font-extrabold cursor-pointer"
            >
              Dormir e Salvar
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 7. END-OF-DAY SUMMARY MODAL (RESUMO DO DIA)
  if (modal.type === 'summary') {
    const { summary } = modal;
    const nextSeasonMeta = SEASON_META[summary.nextSeason];
    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#141a2e]/85 p-4 pointer-events-auto">
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Resumo do Dia"
          className="hm-wood-panel w-full max-w-md rounded-2xl p-5 space-y-3.5"
        >
          <div className="text-center border-b-2 border-[#cbb07d] pb-3">
            <h2 className="font-pixel text-base sm:text-lg font-bold text-[#3a2314]">
              Resumo do Dia {summary.completedDay}
            </h2>
            <p className="text-xs font-bold text-[#6b4222] mt-0.5">
              {SEASON_META[summary.completedSeason].name} · Ano {summary.completedYear}
            </p>
          </div>

          {summary.fainted && (
            <div className="rounded-xl bg-[#f8d7da] border border-[#c94a5a] p-2.5 text-xs font-extrabold text-[#7a1c28] text-center">
              Você desmaiou de fadiga e acordou às 10:00 após descansar na Clínica da Helena.
            </div>
          )}

          <div className="space-y-1.5 max-h-32 overflow-y-auto">
            {summary.shipped.length === 0 ? (
              <p className="text-sm font-semibold text-[#7c502b] text-center py-2">
                Nenhum item enviado na Caixa de Envio hoje.
              </p>
            ) : (
              summary.shipped.map((entry, entryIdx) => (
                <div
                  key={`${entry.itemId}-${entry.quality ?? 0}-${entryIdx}`}
                  className="flex items-center justify-between text-sm font-bold text-[#3a2314] bg-[#efe0bd] rounded-lg px-3 py-1.5"
                >
                  <span className="flex items-center gap-2">
                    <ItemPixelIcon itemId={entry.itemId} className="w-5 h-5" />
                    {ITEMS[entry.itemId].name} ×{entry.quantity}
                    {entry.quality ? ` (${QUALITY_LABELS[entry.quality]})` : ''}
                    {entry.marketMult && entry.marketMult !== 1
                      ? ` · mercado ${entry.marketMult.toFixed(2)}×`
                      : ''}
                  </span>
                  <span className="font-pixel text-xs tabular-nums text-[#9c5a08]">
                    +{entry.total} G
                  </span>
                </div>
              ))
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 text-center">
            <div className="rounded-xl bg-[#efe0bd] border border-[#b38f5c] p-2.5">
              <div className="text-[11px] font-bold text-[#6b4222]">Ganho na Caixa</div>
              <div className="font-pixel text-base font-bold tabular-nums text-[#9c5a08]">
                +{summary.totalEarned} G
              </div>
            </div>
            <div className="rounded-xl bg-[#efe0bd] border border-[#b38f5c] p-2.5">
              <div className="text-[11px] font-bold text-[#6b4222]">Plantas Cresceram</div>
              <div className="font-pixel text-base font-bold tabular-nums text-[#3b7d31]">
                {summary.cropsGrown}
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-[#e7d3aa] border border-[#a8824c] p-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <SeasonPixelIcon season={summary.nextSeason} className="w-6 h-6" />
              <div>
                <div className="text-xs font-extrabold text-[#3a2314]">
                  Amanhã: {nextSeasonMeta.name}, Dia {summary.nextDay}
                </div>
                <div className="text-[11px] font-bold text-[#6b4222]">
                  Clima: {WEATHER_LABELS[summary.nextWeather]}
                </div>
              </div>
            </div>
            <WeatherPixelIcon weather={summary.nextWeather} className="w-6 h-6 shrink-0" />
          </div>

          {summary.familyNote && (
            <div className="rounded-xl bg-[#ffe4ec] border border-[#e85d75] p-2.5 text-xs font-extrabold text-[#7a1f35] text-center">
              ♥ Família: {summary.familyNote}
            </div>
          )}

          {summary.spritesHelpedSummary && (
            <div className="rounded-xl bg-[#e7f7ea] border border-[#5ba365] p-2.5 text-xs font-extrabold text-[#1f5228] text-center">
              🧑‍🌾 Aprendizes Rurais: {summary.spritesHelpedSummary}
            </div>
          )}

          {summary.droughtNote && (
            <div className="rounded-xl bg-[#fdeeda] border border-[#d98a2b] p-2 text-xs font-bold text-[#7a4a08] text-center">
              ☀️ {summary.droughtNote}
            </div>
          )}

          {summary.evaluationNote && (
            <div className="rounded-xl bg-[#e7f7ea] border border-[#5ba365] p-2.5 text-xs font-extrabold text-[#1f5228] text-center">
              🏆 {summary.evaluationNote} Veja o detalhamento na aba História do diário.
            </div>
          )}

          {summary.marketNote && (
            <div className="rounded-xl bg-[#e7f6e6] border border-[#5ca358] p-2 text-xs font-bold text-[#1f4d1e] text-center">
              {summary.marketNote}
            </div>
          )}

          {summary.surgeItemTomorrow && (
            <div className="rounded-xl bg-[#fff3d6] border border-[#c98b2e] p-2 text-xs font-bold text-[#6e3f0e] text-center">
              Mercado em alta amanhã (+35%): <strong>{ITEMS[summary.surgeItemTomorrow].name}</strong>
            </div>
          )}

          {summary.newLettersCount && summary.newLettersCount > 0 ? (
            <div className="rounded-xl bg-[#e3f2d3] border border-[#5b9944] p-2.5 flex items-center justify-center gap-2 text-xs font-extrabold text-[#2a5c1d]">
              <Mail className="w-4 h-4 shrink-0" />
              <span>Nova carta chegou na sua Caixa de Correio!</span>
            </div>
          ) : null}

          {summary.isFestivalTomorrow && summary.festivalName && (
            <div className="rounded-xl bg-[#f8d7da] border border-[#c94a5a] p-2.5 flex items-center gap-2 text-xs font-extrabold text-[#7a1c28]">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>Hoje é {summary.festivalName} na Praça da Vila!</span>
            </div>
          )}

          <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-[#3b7d31]">
            <Check className="w-4 h-4" />
            <span>Progresso salvo offline no Slot {world.settings.activeSaveSlot ?? 1}</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="hm-btn-green w-full min-h-[48px] rounded-xl font-pixel text-sm font-bold cursor-pointer"
          >
            Acordar no Dia {summary.nextDay}
          </button>
        </div>
      </div>
    );
  }

  // 8. EXPANDED PAUSE, OPTIONS & JUKEBOX MODAL
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/55 p-3 sm:p-5 pointer-events-auto">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Pausa e Opções"
        className="hm-wood-panel w-full max-w-lg max-h-[88vh] rounded-2xl p-4 sm:p-5 flex flex-col gap-3 overflow-hidden"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 bg-[#dfca9d] p-1 rounded-xl border-2 border-[#8c5d30]">
            {(
              [
                { id: 'menu', label: 'Pausa', icon: Home },
                { id: 'options', label: 'Opções', icon: Settings },
                { id: 'jukebox', label: 'Vitrola', icon: Music },
              ] as const
            ).map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setPauseTab(t.id)}
                  className={`min-h-[36px] px-3 rounded-lg text-xs font-extrabold flex items-center gap-1.5 cursor-pointer ${
                    pauseTab === t.id ? 'bg-[#5b361a] text-[#fff8e0]' : 'text-[#4f321c]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar pausa"
            className="hm-btn-cream min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto pr-1 space-y-3">
          {pauseTab === 'menu' && (
            <>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-[#efe0bd] border border-[#b38f5c] p-2">
                  <div className="text-[10px] font-bold text-[#6b4222]">Estação</div>
                  <div className="font-pixel text-xs font-bold text-[#3a2314]">
                    {SEASON_META[world.season].short} {world.day}
                  </div>
                </div>
                <div className="rounded-xl bg-[#efe0bd] border border-[#b38f5c] p-2">
                  <div className="text-[10px] font-bold text-[#6b4222]">Ouro</div>
                  <div className="font-pixel text-xs font-bold tabular-nums text-[#9c5a08]">
                    {world.gold} G
                  </div>
                </div>
                <div className="rounded-xl bg-[#efe0bd] border border-[#b38f5c] p-2">
                  <div className="text-[10px] font-bold text-[#6b4222]">Missões</div>
                  <div className="font-pixel text-xs font-bold tabular-nums text-[#3b7d31]">
                    {world.claimedQuests.length}/{QUESTS.length}
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="hm-btn-green w-full min-h-[46px] rounded-xl font-pixel text-sm font-bold cursor-pointer"
                >
                  Continuar Jogando
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onTogglePhotoMode();
                  }}
                  className="hm-btn-cream w-full min-h-[44px] rounded-xl flex items-center justify-center gap-2 text-sm font-extrabold cursor-pointer"
                >
                  <Camera className="w-4 h-4" />
                  <span>Modo Foto Sem Interface [V]</span>
                </button>

                <button
                  type="button"
                  onClick={onSaveNow}
                  className="hm-btn-cream w-full min-h-[44px] rounded-xl flex items-center justify-center gap-2 text-sm font-extrabold cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Salvar Agora (Slot {world.settings.activeSaveSlot ?? 1})</span>
                </button>

                <PWAInstallButton compact />

                <div className="rounded-xl bg-[#efe0bd] border border-[#b38f5c] p-2.5 text-[11px] font-bold text-[#5a3b22] leading-relaxed space-y-1">
                  <div>
                    <strong>Teclado:</strong> WASD/Setas mover · Espaço agir · [1-7] ferramentas · [8] item · [H] Cavalo · [F] Assobio · [G] Oficina · [V] Modo Foto · [Tab] Mapa · [Q] Missões
                  </div>
                  <div className="flex items-center gap-1.5 text-[#2d6a32]">
                    <Gamepad2 className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      <strong>Controle:</strong>{' '}
                      {controllerName
                        ? `Conectado (${controllerName}) · Analógico/D-Pad, A/B, LB/RB, X/Y, Start`
                        : 'Compatível com Bluetooth/USB/Android · Analógico/D-Pad, A/B, LB/RB, X/Y, Start'}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onRestartFarm}
                  className="hm-btn-cream w-full min-h-[44px] rounded-xl text-sm font-extrabold text-[#8b3a24] cursor-pointer"
                >
                  Reiniciar Fazenda (Slot Atual)
                </button>

                <button
                  type="button"
                  onClick={onReturnTitle}
                  className="hm-btn w-full min-h-[44px] rounded-xl text-sm font-extrabold cursor-pointer"
                >
                  Tela Inicial
                </button>
              </div>
            </>
          )}

          {pauseTab === 'options' && (
            <div className="space-y-3">
              {/* Volume Sliders */}
              <div className="rounded-xl bg-[#efe0bd] border-2 border-[#b38f5c] p-3 space-y-2.5">
                <h3 className="font-pixel text-xs font-bold text-[#3a2314]">Áudio, Música & Natureza</h3>
                <label className="flex items-center justify-between gap-3 text-xs font-bold text-[#4f321c]">
                  <span className="w-28">Música ({Math.round(world.settings.musicVolume * 100)}%)</span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(world.settings.musicVolume * 100)}
                    onChange={(e) => onUpdateSettings({ musicVolume: Number(e.target.value) / 100 })}
                    className="flex-1 accent-[#5b361a]"
                  />
                </label>
                <label className="flex items-center justify-between gap-3 text-xs font-bold text-[#4f321c]">
                  <span className="w-28">Natureza ({Math.round((world.settings.ambientVolume ?? 0.75) * 100)}%)</span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round((world.settings.ambientVolume ?? 0.75) * 100)}
                    onChange={(e) => onUpdateSettings({ ambientVolume: Number(e.target.value) / 100 })}
                    className="flex-1 accent-[#2e7d32]"
                  />
                </label>
                <label className="flex items-center justify-between gap-3 text-xs font-bold text-[#4f321c]">
                  <span className="w-28">Efeitos ({Math.round(world.settings.sfxVolume * 100)}%)</span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(world.settings.sfxVolume * 100)}
                    onChange={(e) => onUpdateSettings({ sfxVolume: Number(e.target.value) / 100 })}
                    className="flex-1 accent-[#5b361a]"
                  />
                </label>
                <p className="text-[10px] font-semibold text-[#6b4222]">
                  Sons da Natureza incluem pássaros, gaivotas, animais da fazenda, vento, chuva, ondas do mar, sapos e grilos noturnos.
                </p>
              </div>

              {/* Gameplay & Clock Pace */}
              <div className="rounded-xl bg-[#efe0bd] border-2 border-[#b38f5c] p-3 space-y-2.5">
                <h3 className="font-pixel text-xs font-bold text-[#3a2314]">Ritmo e Interface</h3>
                <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#4f321c]">
                  <span>Ritmo do Relógio:</span>
                  <div className="flex gap-1">
                    {(
                      [
                        { id: 'relaxed', label: 'Calmo' },
                        { id: 'classic', label: 'Clássico' },
                        { id: 'brisk', label: 'Ágil' },
                      ] as const
                    ).map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => onUpdateSettings({ clockPace: p.id })}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold cursor-pointer ${
                          world.settings.clockPace === p.id
                            ? 'bg-[#5b361a] text-[#fff8e0]'
                            : 'bg-[#dfd0aa] text-[#4f321c]'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#4f321c]">
                  <span>Botões Direcionais:</span>
                  <div className="flex gap-1">
                    {(
                      [
                        { id: 'auto', label: 'Auto' },
                        { id: 'always', label: 'Sempre' },
                        { id: 'hidden', label: 'Esconder' },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => onUpdateSettings({ dpadMode: m.id })}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold cursor-pointer ${
                          world.settings.dpadMode === m.id
                            ? 'bg-[#5b361a] text-[#fff8e0]'
                            : 'bg-[#dfd0aa] text-[#4f321c]'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-1.5 pt-1">
                  {(
                    [
                      { key: 'showMinimap' as const, label: 'Minimapa' },
                      { key: 'showQuestTracker' as const, label: 'Missão no HUD' },
                      { key: 'showTileInspector' as const, label: 'Inspetor de Terreno' },
                      { key: 'fishingMinigame' as const, label: 'Minigame de Pesca' },
                    ] as const
                  ).map((toggle) => (
                    <label
                      key={toggle.key}
                      className="flex items-center gap-2 bg-[#f7ecd2] rounded-lg px-2.5 py-1.5 text-xs font-bold text-[#3a2314] cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={world.settings[toggle.key]}
                        onChange={(e) => onUpdateSettings({ [toggle.key]: e.target.checked })}
                        className="accent-[#3b7d31] w-4 h-4"
                      />
                      <span>{toggle.label}</span>
                    </label>
                  ))}
                  <label className="flex items-center gap-2 bg-[#f7ecd2] rounded-lg px-2.5 py-1.5 text-xs font-bold text-[#3a2314] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={world.settings.particleQuality === 'high'}
                      onChange={(e) =>
                        onUpdateSettings({ particleQuality: e.target.checked ? 'high' : 'low' })
                      }
                      className="accent-[#3b7d31] w-4 h-4"
                    />
                    <span>Pétalas & Clima</span>
                  </label>
                  <label className="flex items-center gap-2 bg-[#f7ecd2] rounded-lg px-2.5 py-1.5 text-xs font-bold text-[#3a2314] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={world.settings.nightBrightness === 'bright'}
                      onChange={(e) =>
                        onUpdateSettings({ nightBrightness: e.target.checked ? 'bright' : 'cozy' })
                      }
                      className="accent-[#3b7d31] w-4 h-4"
                    />
                    <span>Noite Mais Clara</span>
                  </label>
                  <label className="flex items-center gap-2 bg-[#f7ecd2] rounded-lg px-2.5 py-1.5 text-xs font-bold text-[#3a2314] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={world.settings.visualQuality !== 'leve'}
                      onChange={(e) =>
                        onUpdateSettings({ visualQuality: e.target.checked ? 'alta' : 'leve' })
                      }
                      className="accent-[#3b7d31] w-4 h-4"
                    />
                    <span>Luz & Sombras (visual pintado)</span>
                  </label>
                  <label className="flex items-center gap-2 bg-[#f7ecd2] rounded-lg px-2.5 py-1.5 text-xs font-bold text-[#3a2314] cursor-pointer min-h-[44px]">
                    <input
                      type="checkbox"
                      checked={Boolean(world.settings.reducedMotion)}
                      onChange={(e) =>
                        onUpdateSettings({ reducedMotion: e.target.checked })
                      }
                      className="accent-[#3b7d31] w-4 h-4"
                    />
                    <span>Reduzir movimento/partículas</span>
                  </label>
                  <label className="flex items-center gap-2 bg-[#f7ecd2] rounded-lg px-2.5 py-1.5 text-xs font-bold text-[#3a2314] cursor-pointer min-h-[44px]">
                    <input
                      type="checkbox"
                      checked={Boolean(world.settings.highContrast)}
                      onChange={(e) =>
                        onUpdateSettings({ highContrast: e.target.checked })
                      }
                      className="accent-[#3b7d31] w-4 h-4"
                    />
                    <span>Contraste reforçado</span>
                  </label>
                </div>
                <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#4f321c] pt-1">
                  <span>Tamanho do texto:</span>
                  <div className="flex gap-1">
                    {(
                      [
                        { id: 'normal', label: 'Normal' },
                        { id: 'grande', label: 'Grande' },
                        { id: 'extra', label: 'Extra' },
                      ] as const
                    ).map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => onUpdateSettings({ textScale: p.id })}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold cursor-pointer min-h-[36px] ${
                          (world.settings.textScale ?? 'normal') === p.id
                            ? 'bg-[#5b361a] text-[#fff8e0]'
                            : 'bg-[#dfd0aa] text-[#4f321c]'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Gamepad / Controller Support & Mapping Guide */}
              <div
                className="rounded-xl bg-[#efe0bd] border-2 border-[#b38f5c] p-3 space-y-2"
                data-testid="options-gamepad-card"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-pixel text-xs font-bold text-[#3a2314] flex items-center gap-1.5">
                    <Gamepad2 className="w-4 h-4 text-[#2e7d32]" />
                    <span>Controle / Gamepad</span>
                  </h3>
                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold ${
                      controllerName
                        ? 'bg-[#2e7d32] text-white'
                        : 'bg-[#dfd0aa] text-[#5c3d22]'
                    }`}
                  >
                    {controllerName ? `Conectado: ${controllerName}` : 'Aguardando controle'}
                  </span>
                </div>
                <p className="text-[11px] font-semibold text-[#6b4222]">
                  Funciona com controles Bluetooth, USB, Xbox, PlayStation, Switch Pro e Android (Backbone/Kishi/8BitDo). Conecte e aperte qualquer botão!
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-0.5">
                  {GAMEPAD_CONTROLS_GUIDE.map((bind) => (
                    <div
                      key={bind.buttons}
                      className="flex items-center justify-between gap-2 bg-[#f7ecd2] border border-[#d6be92] rounded-lg px-2 py-1 text-[10px]"
                    >
                      <span className="font-extrabold text-[#3a2314] shrink-0">{bind.buttons}</span>
                      <span className="font-semibold text-[#6b4222] text-right truncate">{bind.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* 3 Offline Save Slots */}
              <div className="rounded-xl bg-[#efe0bd] border-2 border-[#b38f5c] p-3 space-y-2">
                <h3 className="font-pixel text-xs font-bold text-[#3a2314]">
                  3 Slots de Save Offline
                </h3>
                <div className="space-y-1.5">
                  {saveSlotsMeta.map((slotMeta) => {
                    const isCurrent = (world.settings.activeSaveSlot ?? 1) === slotMeta.slot;
                    return (
                      <div
                        key={slotMeta.slot}
                        className={`rounded-lg p-2 border flex items-center justify-between gap-2 ${
                          isCurrent
                            ? 'bg-[#e6f5d5] border-[#4d9440]'
                            : 'bg-[#f7ecd2] border-[#c4a678]'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-extrabold text-[#3a2314] truncate">
                            Slot {slotMeta.slot} {isCurrent ? '(Ativo)' : ''} ·{' '}
                            {slotMeta.occupied ? slotMeta.farmName : 'Vazio'}
                          </p>
                          {slotMeta.occupied && slotMeta.season && (
                            <p className="text-[10px] font-bold text-[#6b4222]">
                              {SEASON_META[slotMeta.season].short} {slotMeta.day}, Ano {slotMeta.year} · {slotMeta.gold} G
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          {!isCurrent && (
                            <button
                              type="button"
                              onClick={() => onSwitchSaveSlot(slotMeta.slot)}
                              className="hm-btn-green px-2.5 py-1 rounded-lg text-[11px] font-extrabold cursor-pointer"
                            >
                              {slotMeta.occupied ? 'Carregar' : 'Usar'}
                            </button>
                          )}
                          {slotMeta.occupied && !isCurrent && (
                            <button
                              type="button"
                              aria-label={`Apagar slot ${slotMeta.slot}`}
                              onClick={() => onDeleteSaveSlot(slotMeta.slot)}
                              className="hm-btn-cream p-1.5 rounded-lg text-[#9e2b25] cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Farm Name & Offline Backup */}
              <div className="rounded-xl bg-[#efe0bd] border-2 border-[#b38f5c] p-3 space-y-2.5">
                <h3 className="font-pixel text-xs font-bold text-[#3a2314]">Nome da Fazenda & Backup</h3>
                <div className="flex gap-2">
                  <input
                    type="text"
                    maxLength={28}
                    value={farmNameInput}
                    onChange={(e) => setFarmNameInput(e.target.value)}
                    aria-label="Nome da fazenda"
                    className="flex-1 rounded-lg border-2 border-[#a8824c] bg-[#fffaf0] px-2.5 py-1.5 text-xs font-bold text-[#3a2314]"
                  />
                  <button
                    type="button"
                    onClick={() => onRenameFarm(farmNameInput.trim() || 'Fazenda do Vale')}
                    className="hm-btn-green px-3 rounded-lg text-xs font-extrabold cursor-pointer"
                  >
                    Renomear
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const json = onExportSave();
                      navigator.clipboard?.writeText(json).catch(() => {});
                      setExportCopied(true);
                    }}
                    className="hm-btn-cream flex-1 min-h-[38px] px-3 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{exportCopied ? 'Save Copiado!' : 'Copiar Backup JSON'}</span>
                  </button>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Cole aqui o JSON de backup para restaurar..."
                    value={importText}
                    onChange={(e) => setImportText(e.target.value)}
                    className="flex-1 rounded-lg border-2 border-[#a8824c] bg-[#fffaf0] px-2.5 py-1.5 text-xs font-semibold text-[#3a2314]"
                  />
                  <button
                    type="button"
                    disabled={!importText.trim()}
                    onClick={() => {
                      onImportSave(importText);
                      setImportText('');
                    }}
                    className="hm-btn-cream px-3 rounded-lg text-xs font-extrabold flex items-center gap-1 cursor-pointer disabled:opacity-50"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Importar</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {pauseTab === 'jukebox' && renderJukeboxPanel()}
        </div>
      </div>
    </div>
  );
};
