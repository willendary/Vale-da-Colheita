export type Season = 'primavera' | 'verao' | 'outono' | 'inverno';

export type Weather = 'ensolarado' | 'chuvoso' | 'ventando' | 'nevando';

export type ZoneId = 'farm' | 'village' | 'lake';

export type Direction = 'down' | 'up' | 'left' | 'right';

export type GamePhase = 'title' | 'playing' | 'paused' | 'summary';

export type ToolId = 'mao' | 'enxada' | 'regador' | 'foice' | 'vara';

export type ItemCategory = 'seed' | 'crop' | 'animal' | 'fish' | 'forage' | 'supply';

export type ItemId =
  | 'semente_nabo'
  | 'semente_batata'
  | 'semente_morango'
  | 'semente_milho'
  | 'semente_tomate'
  | 'semente_abacaxi'
  | 'semente_cenoura'
  | 'semente_inhame'
  | 'semente_pimentao'
  | 'nabo'
  | 'batata'
  | 'morango'
  | 'milho'
  | 'tomate'
  | 'abacaxi'
  | 'cenoura'
  | 'inhame'
  | 'pimentao'
  | 'ovo'
  | 'leite'
  | 'peixe_rio'
  | 'truta_dourada'
  | 'flor_lua'
  | 'erva_azul'
  | 'racao';

export type HotbarEntry =
  | { kind: 'tool'; id: ToolId }
  | { kind: 'item'; id: ItemId };

export interface CropDef {
  id: ItemId;
  seedId: ItemId;
  name: string;
  season: Season;
  daysToGrow: number;
  regrowDays?: number;
  sellPrice: number;
  seedPrice: number;
  staminaRestore: number;
  color: string;
  accentColor: string;
}

export interface ItemDef {
  id: ItemId;
  name: string;
  shortName: string;
  category: ItemCategory;
  sellPrice: number;
  buyPrice?: number;
  staminaRestore?: number;
  season?: Season;
  cropId?: ItemId;
  description: string;
  color: string;
  accentColor: string;
}

export interface FarmPlot {
  x: number;
  y: number;
  tilled: boolean;
  watered: boolean;
  weed: boolean;
  stone: boolean;
  cropId: ItemId | null;
  growthDays: number;
  mature: boolean;
  wilted: boolean;
}

export type AnimalType = 'chicken' | 'cow' | 'dog';

export interface Animal {
  id: string;
  name: string;
  type: AnimalType;
  zone: ZoneId;
  x: number;
  y: number;
  vx: number;
  vy: number;
  dir: Direction;
  hearts: number; // 0..10
  pettedToday: boolean;
  fedToday: boolean;
  productReady: boolean;
  moveTimer: number;
  heartBubbleTimer: number;
}

export interface GroundItem {
  id: string;
  zone: ZoneId;
  x: number;
  y: number;
  itemId: ItemId;
}

export type VillagerId = 'popuri' | 'elli' | 'karen' | 'jeff' | 'zack';

export interface VillagerState {
  id: VillagerId;
  friendship: number; // 0..600
  talkedToday: boolean;
  giftedToday: boolean;
}

export interface VillagerDef {
  id: VillagerId;
  name: string;
  role: string;
  hairColor: string;
  outfitColor: string;
  accentColor: string;
  skinColor: string;
  homeZone: ZoneId;
  x: number;
  y: number;
  lovedItems: ItemId[];
  likedItems: ItemId[];
  bio: string;
  scheduleHint: string;
  dialogues: Record<Season, string[]>;
  festivalDialogue: Record<Season, string>;
  rainDialogue: string;
  loveGiftReply: string;
  likeGiftReply: string;
  neutralGiftReply: string;
}

export interface ShippedEntry {
  itemId: ItemId;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface DaySummary {
  completedDay: number;
  completedSeason: Season;
  completedYear: number;
  nextDay: number;
  nextSeason: Season;
  nextYear: number;
  nextWeather: Weather;
  shipped: ShippedEntry[];
  totalEarned: number;
  cropsGrown: number;
  cropsWilted: number;
  isFestivalTomorrow: boolean;
  festivalName?: string;
}

export interface PlayerState {
  x: number; // tile units (float)
  y: number;
  dir: Direction;
  walkCycle: number;
  isMoving: boolean;
  actionAnimTimer: number;
  actionTool: ToolId | null;
  stamina: number;
  maxStamina: number;
  waterCanLevel: number;
  maxWaterCan: number;
  heldItem: ItemId | null;
}

export interface WorldState {
  version: number;
  farmName: string;
  day: number; // 1..15 per season
  season: Season;
  year: number;
  minutes: number; // 360 (06:00) to 1440 (24:00)
  weather: Weather;
  tomorrowWeather: Weather;
  gold: number;
  totalEarnedAllTime: number;
  totalHarvested: number;
  zone: ZoneId;
  player: PlayerState;
  inventory: Partial<Record<ItemId, number>>;
  plots: Record<string, FarmPlot>; // key `${x},${y}`
  animals: Animal[];
  groundItems: GroundItem[];
  villagers: Record<VillagerId, VillagerState>;
  shippedToday: Partial<Record<ItemId, number>>;
  lastSummary: DaySummary | null;
  savedAt: string | null;
}

export interface ActionFeedback {
  ok: boolean;
  message?: string;
  sound?: 'hoe' | 'water' | 'seed' | 'harvest' | 'ship' | 'pet' | 'fish' | 'coin' | 'talk' | 'eat' | 'error' | 'splash' | 'sleep';
  particle?: {
    kind: 'dirt' | 'water' | 'sparkle' | 'heart' | 'leaf' | 'coin' | 'steam';
    tileX: number;
    tileY: number;
    color?: string;
  };
  openModal?:
    | { type: 'dialogue'; villagerId: VillagerId; text: string; reaction?: 'love' | 'like' | 'neutral' }
    | { type: 'shop' }
    | { type: 'sleep_confirm' };
  zoneTransition?: { targetZone: ZoneId; spawnX: number; spawnY: number; dir: Direction };
}
