export type Season = 'primavera' | 'verao' | 'outono' | 'inverno';

export type Weather = 'ensolarado' | 'chuvoso' | 'ventando' | 'nevando';

export type ZoneId = 'farm' | 'village' | 'lake' | 'mine' | 'beach' | 'orchard';

/** v0.3.1: interiores caminháveis dos prédios principais. */
export type InteriorId =
  | 'casa_fazenda'
  | 'armazem'
  | 'forja'
  | 'biblioteca'
  | 'carpintaria'
  | 'clinica'
  | 'pousada'
  | 'barraca_praia';

/** Onde o jogador reaparece ao sair de um interior. */
export interface InteriorReturn {
  zone: ZoneId;
  x: number;
  y: number;
  dir: Direction;
}

export type Direction = 'down' | 'up' | 'left' | 'right';

export type GamePhase = 'title' | 'playing' | 'paused' | 'summary' | 'cutscene';

export type ToolId = 'mao' | 'enxada' | 'picareta' | 'regador' | 'foice' | 'machado' | 'vara';

/** v0.5.0: ferramentas separadas e melhoráveis na Forja do Firmino. */
export type UpgradeableToolId = 'enxada' | 'picareta' | 'regador' | 'foice' | 'machado';

export type ToolTier = 0 | 1 | 2 | 3 | 4 | 5; // 0: Comum, 1: Cobre, 2: Prata, 3: Ouro, 4: Mitril, 5: Titânio (antiga)

/** v0.5.0: qualidade de prato/produto animal — 0 normal, 1 boa, 2 ouro/obra-prima. */
export type QualityTier = 0 | 1 | 2;

export type ItemCategory =
  | 'seed'
  | 'crop'
  | 'fruit'
  | 'animal'
  | 'artisan'
  | 'fish'
  | 'forage'
  | 'supply'
  | 'material'
  | 'ore'
  | 'gem'
  | 'relic'
  | 'dish';

export type ItemId =
  // Seeds (13)
  | 'semente_nabo'
  | 'semente_batata'
  | 'semente_morango'
  | 'semente_repolho'
  | 'semente_milho'
  | 'semente_tomate'
  | 'semente_abacaxi'
  | 'semente_melancia'
  | 'semente_cenoura'
  | 'semente_inhame'
  | 'semente_pimentao'
  | 'semente_abobora'
  | 'semente_flor_neve'
  // Crops (13)
  | 'nabo'
  | 'batata'
  | 'morango'
  | 'repolho'
  | 'milho'
  | 'tomate'
  | 'abacaxi'
  | 'melancia'
  | 'cenoura'
  | 'inhame'
  | 'pimentao'
  | 'abobora'
  | 'flor_neve'
  // Orchard Fruits & Honey
  | 'maca'
  | 'pessego'
  | 'laranja'
  | 'cereja'
  | 'mel_puro'
  | 'mel_floral'
  // Animal Products
  | 'ovo'
  | 'ovo_bom'
  | 'ovo_dourado'
  | 'leite'
  | 'leite_bom'
  | 'leite_dourado'
  | 'la'
  | 'la_boa'
  | 'la_dourada'
  // Artisan Processed Goods
  | 'queijo_artesanal'
  | 'maionese_caseira'
  | 'fio_la'
  | 'geleia_morango'
  | 'cidra_dourada'
  | 'barra_cobre'
  | 'barra_prata'
  | 'barra_ouro'
  | 'barra_titanio'
  // Fish & Treasures
  | 'peixe_rio'
  | 'truta_dourada'
  | 'carpa_koi'
  | 'salmao_real'
  | 'atum_azul'
  | 'lagosta_real'
  | 'polvo_dourado'
  | 'peixe_lua'
  // v0.5.0: peixes lendários das quatro estações + lago subterrâneo
  | 'dourado_real'
  | 'pirarucu_ancestral'
  | 'tucunare_lunar'
  | 'bagre_cristal'
  | 'peixe_sol'
  // Forage & Relics
  | 'flor_lua'
  | 'erva_azul'
  | 'concha_mar'
  | 'estrela_mar'
  | 'cogumelo'
  | 'trufa_negra'
  | 'fossil_antigo'
  | 'reliquia_vale'
  // Supplies & Materials
  | 'racao'
  | 'adubo'
  | 'madeira'
  | 'pedra'
  // Ores & Gems
  | 'minerio_cobre'
  | 'minerio_prata'
  | 'minerio_ouro'
  | 'minerio_mitril'
  | 'quartzo_rosa'
  | 'ametista'
  | 'esmeralda'
  | 'diamante'
  | 'minerio_titanio'
  | 'cristal_lunar'
  | 'rubi_vale'
  // Cooked Dishes (20)
  | 'sopa_nabo'
  | 'omelete_caipira'
  | 'batata_assada'
  | 'vitamina_morango'
  | 'peixe_grelhado'
  | 'torta_abacaxi'
  | 'ensopado_outono'
  | 'leite_ervas'
  | 'sashimi_fresco'
  | 'banquete_vale'
  | 'torta_maca'
  | 'pessego_caramelado'
  | 'suco_laranja'
  | 'cha_mel'
  | 'risoto_trufa'
  | 'sopa_abobora'
  | 'fondue_queijo'
  | 'salmao_grelhado'
  | 'salada_melancia'
  | 'elixir_dourado'
  | 'moqueca_lendaria'
  | 'caldeirada_rio_claro'
  | 'pave_morango'
  | 'caldo_cristal'
  // Special
  | 'pena_azul'
  | 'buque_vale';

export type HotbarEntry =
  | { kind: 'tool'; id: ToolId }
  | { kind: 'item'; id: ItemId };

export type MusicTrackId =
  | 'auto'
  | 'title'
  | 'primavera'
  | 'verao'
  | 'outono'
  | 'inverno'
  | 'village'
  | 'lake'
  | 'beach'
  | 'mine'
  | 'orchard'
  | 'house'
  | 'shop'
  | 'night'
  | 'festival'
  | 'wedding'
  | 'cutscene'
  | 'secret_theme';

export interface PlayerAppearance {
  hatColor: string;
  outfitColor: string;
  hairColor: string;
  skinColor: string;
}

export interface GameSettings {
  musicVolume: number; // 0..1
  sfxVolume: number; // 0..1
  ambientVolume: number; // 0..1
  jukeboxTrack: MusicTrackId;
  clockPace: 'classic' | 'relaxed' | 'brisk';
  showMinimap: boolean;
  showQuestTracker: boolean;
  showTileInspector: boolean;
  dpadMode: 'auto' | 'always' | 'hidden';
  particleQuality: 'high' | 'low';
  /** v0.3.0: luz/sombras/clima visual completos ('alta') ou leves p/ aparelhos fracos. Opcional p/ saves antigos. */
  visualQuality?: 'alta' | 'leve';
  /** v1.0.0: acessibilidade — escala de texto da interface. Opcional p/ saves antigos. */
  textScale?: 'normal' | 'grande' | 'extra';
  /** v1.0.0: reduz partículas/animações decorativas. Opcional p/ saves antigos. */
  reducedMotion?: boolean;
  /** v1.0.0: contraste reforçado no cenário. Opcional p/ saves antigos. */
  highContrast?: boolean;
  fishingMinigame: boolean;
  nightBrightness: 'cozy' | 'bright';
  activeSaveSlot: 1 | 2 | 3;
}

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
  fatigueRestore?: number;
  season?: Season;
  cropId?: ItemId;
  description: string;
  color: string;
  accentColor: string;
}

export interface RecipeDef {
  id: string;
  resultItemId: ItemId;
  name: string;
  description: string;
  ingredients: Array<{ itemId: ItemId; qty: number }>;
  requiresKitchenUpgrade?: boolean;
  /** v0.6.0: receita só aparece depois de aprendida (morador/TV). */
  learnedFrom?: string;
}

export type ArtisanMachineId = 'cheese_maker' | 'mayo_maker' | 'yarn_loom' | 'jam_press' | 'smelter';

export interface ArtisanRecipeDef {
  id: string;
  machine: ArtisanMachineId;
  machineName: string;
  inputItemId: ItemId;
  inputQty: number;
  outputItemId: ItemId;
  outputQty: number;
  description: string;
}

export interface FarmPlot {
  x: number;
  y: number;
  tilled: boolean;
  watered: boolean;
  fertilized?: boolean;
  weed: boolean;
  stone: boolean;
  branch: boolean;
  cropId: ItemId | null;
  growthDays: number;
  mature: boolean;
  wilted: boolean;
  quality?: 0 | 1 | 2; // 0: Normal, 1: Prata ★, 2: Ouro ★★
  giant?: boolean;
}

export interface OrchardTree {
  id: string;
  x: number;
  y: number;
  fruitItemId: 'maca' | 'pessego' | 'laranja' | 'cereja';
  season: Season;
  name: string;
  fruitReady: boolean;
}

export interface Beehive {
  id: string;
  zone: ZoneId;
  x: number;
  y: number;
  honeyReady: boolean;
  floralBonus: boolean;
}

export interface MineNode {
  id: string;
  x: number;
  y: number;
  tier: 'copper' | 'silver' | 'gold' | 'gem' | 'mithril' | 'titanium' | 'crystal' | 'treasure' | 'hotspring';
  mined: boolean;
}

export type AnimalType = 'chicken' | 'cow' | 'sheep' | 'horse' | 'dog';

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
  /** v0.5.0: conversou com o animal hoje (afeto extra). Opcional p/ saves antigos. */
  talkedToday?: boolean;
  productReady: boolean;
  /** v0.5.0: qualidade do produto pronto (normal/boa/ouro). */
  productQuality?: QualityTier;
  moveTimer: number;
  heartBubbleTimer: number;
  /** v1.0.0: idade em dias do filhote; undefined = adulto (saves antigos). */
  ageDays?: number;
}

export interface GroundItem {
  id: string;
  zone: ZoneId;
  x: number;
  y: number;
  itemId: ItemId;
}

export type VillagerId =
  | 'popuri'
  | 'elli'
  | 'karen'
  | 'jeff'
  | 'zack'
  | 'saibara'
  | 'kai'
  | 'ann'
  | 'gotz'
  | 'mary';

export type SpeakerId = VillagerId | 'thomas' | 'goddess' | 'grandfather' | 'sprite' | 'player';

export type PortraitMood = 'neutral' | 'happy' | 'blush' | 'surprised' | 'sad';

export interface VillagerState {
  friendship: number; // 0..600 (100 pts per heart)
  talkedToday: boolean;
  giftedToday: boolean;
  discoveredFavorites?: ItemId[];
}

export interface VillagerDef {
  id: VillagerId;
  name: string;
  role: string;
  birthdaySeason: Season;
  birthdayDay: number;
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
  /** v0.5.0: qualidade do prato enviado e variação de mercado aplicada. */
  quality?: QualityTier;
  marketMult?: number;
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
  fainted?: boolean;
  newLettersCount?: number;
  spritesHelpedSummary?: string;
  /** v0.4.0: novidade da família (ajuda do cônjuge, filho, aniversário). */
  familyNote?: string;
  surgeItemTomorrow?: ItemId;
  fortuneTomorrow?: 'alta' | 'normal' | 'misterio';
  /** v0.5.0: leitura do mercado da cooperativa no fechamento do dia. */
  marketNote?: string;
  /** v0.6.0: aviso da seca do ano 2 / da assembleia no fechamento do dia. */
  droughtNote?: string;
  /** v0.6.0: a assembleia avaliou a fazenda nesta virada (fim do ano 3). */
  evaluationNote?: string;
}

export interface MailLetter {
  id: string;
  sender: string;
  senderId: SpeakerId;
  title: string;
  body: string;
  dayReceived: string;
  read: boolean;
}

export type CutsceneBackdrop =
  | 'sunset_farm'
  | 'morning_porch'
  | 'goddess_lake'
  | 'village_square'
  | 'clinic_room'
  | 'season_turn'
  | 'starry_valley'
  | 'crystal_mine'
  | 'sunny_beach'
  | 'orchard_hills'
  | 'wedding_chapel';

export interface CutsceneChoice {
  label: string;
  reply: string;
  replySpeaker: SpeakerId;
  replyMood?: PortraitMood;
  friendshipBonus?: { villagerId: VillagerId; amount: number };
  /** v0.6.0: escolha de história com consequência (seca / oferta final). */
  storyChoice?:
    | { kind: 'drought'; value: DroughtChoice }
    | { kind: 'agrovale_final'; value: AgrovaleFinalChoice };
}

export interface CutsceneStep {
  speaker: SpeakerId;
  speakerName: string;
  mood?: PortraitMood;
  backdrop: CutsceneBackdrop;
  text: string;
  choices?: CutsceneChoice[];
}

export interface CutsceneDef {
  id: string;
  title: string;
  chapterLabel: string;
  steps: CutsceneStep[];
}

export type QuestCategory = 'historia' | 'vila' | 'fazenda' | 'exploracao';

export interface QuestDef {
  id: string;
  title: string;
  category: QuestCategory;
  giver: SpeakerId;
  giverName: string;
  description: string;
  goalLabel: string;
  target: number;
  rewardGold: number;
  rewardItems?: Array<{ itemId: ItemId; qty: number }>;
  rewardFriendship?: { villagerId: VillagerId; amount: number };
  getProgress: (world: WorldState) => number;
}

export interface DailyBounty {
  id: string;
  villagerId: VillagerId;
  itemId: ItemId;
  qty: number;
  rewardGold: number;
  rewardFriendship: number;
  completed: boolean;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  icon: string;
  tier?: 'bronze' | 'prata' | 'ouro';
  isUnlocked: (world: WorldState) => boolean;
}

export interface FarmUpgrades {
  kitchen: boolean;
  expandedBag: boolean;
  sprinklerWell: boolean;
  greenhouse: boolean;
  artisanWorkshop: boolean;
  horseStable: boolean;
  apiary: boolean;
  houseLevel2: boolean;
}

export type SkillId = 'lavoura' | 'pecuaria' | 'mineracao' | 'pesca' | 'culinaria';

export interface SkillProgress {
  level: number; // 1..10
  xp: number;
}

export type SpriteRole = 'water' | 'harvest' | 'animals';

export interface HarvestSpritesState {
  waterDaysLeft: number;
  harvestDaysLeft: number;
  animalsDaysLeft: number;
  hearts: number; // 0..10
  met: boolean;
}

export interface FarmStats {
  totalFishCaught: number;
  totalOresMined: number;
  totalMealsCooked: number;
  totalGiftsGiven: number;
  totalGoddessOfferings: number;
  totalArtisanCrafted: number;
  totalBountiesCompleted: number;
  totalFestivalsWon: number;
  maxMineFloor: number;
  zonesVisited: ZoneId[];
  discoveredItems: ItemId[];
}

export interface PlayerState {
  x: number;
  y: number;
  dir: Direction;
  walkCycle: number;
  isMoving: boolean;
  actionAnimTimer: number;
  actionTool: ToolId | null;
  stamina: number;
  maxStamina: number;
  fatigue: number;
  waterCanLevel: number;
  maxWaterCan: number;
  heldItem: ItemId | null;
  toolTiers: Record<UpgradeableToolId, ToolTier>;
  toolExp: Record<UpgradeableToolId, number>;
  ridingHorse: boolean;
  powerBerriesFound: string[];
  appearance: PlayerAppearance;
}

/** v0.4.0: estágios de crescimento do filho. */
export type ChildStage = 'bebe' | 'engatinhando' | 'andando' | 'crianca';

export interface ChildState {
  name: string;
  ageDays: number;
  bornDay: number;
  bornSeason: Season;
  bornYear: number;
  affection: number;
}

/** v0.6.0: escolha na seca do ano 2 (partilha da água da cooperativa). */
export type DroughtChoice = 'compartilhar' | 'priorizar_fazenda' | 'mutirao_nascente';

/** v0.6.0: resposta à oferta final da AgroVale no ano 3. */
export type AgrovaleFinalChoice = 'recusar' | 'negociar' | 'aceitar';

/** v0.6.0: os três finais da assembleia. */
export type EndingId = 'cooperativa' | 'agrovale' | 'independente';

/** v0.6.0: avaliação final (fim do ano 3), guardada no save para o epílogo/diário. */
export interface FinalEvaluation {
  /** Pontos por critério (0..100 cada). */
  farm: number;
  relationships: number;
  community: number;
  secretsMuseum: number;
  storyChoices: number;
  /** Média ponderada 0..100. */
  total: number;
  ending: EndingId;
  /** Ano em que a avaliação foi feita (4 = manhã seguinte ao fim do ano 3). */
  evaluatedYear: number;
}

export interface StoryProgress {
  chapter: number; // 1..4
  seenCutscenes: string[];
  goddessMet: boolean;
  clearedDebrisCount: number;
  totalDaysPlayed: number;
  faintedCount: number;
  blueFeatherGivenTo: VillagerId | null;
  spouseId: VillagerId | null;
  /** v0.4.0: namoro (Buquê do Vale) antes do casamento. */
  datingId?: VillagerId | null;
  weddingDate?: { day: number; season: Season; year: number } | null;
  /** Dias até o filho nascer (null = não esperado). */
  childExpectedDays?: number | null;
  child?: ChildState | null;
  spouseGiftClaimedToday?: boolean;
  festivalAttendedSeasonKey?: string | null;
  /** v0.2.0: chaves `${festivalId}_${ano}` já celebradas (calendário novo). */
  festivalAttendedKeys?: string[];
  /** v0.2.0: flags da história (cooperativa, empresa, capítulos do ano 1). */
  flags?: Record<string, boolean>;
  /** v0.2.0: páginas do caderno do avô já recuperadas (1..12). */
  notebookPages?: number[];
  /** v0.6.0: escolha da partilha de água na seca do ano 2. */
  droughtChoice?: DroughtChoice | null;
  /** v0.6.0: resposta à oferta final da AgroVale (ano 3). */
  agrovaleFinalChoice?: AgrovaleFinalChoice | null;
  /** v0.6.0: avaliação da assembleia (null até o fim do ano 3). */
  evaluation?: FinalEvaluation | null;
  /** v0.6.0: vitórias em concursos de festival (julgamento com oferenda). */
  contestWins?: number;
  /** v0.6.0: receitas aprendidas com moradores/TV (ids de RecipeDef). */
  learnedRecipes?: string[];
  /** v0.6.0: após a assembleia, o jogo livre continua (ano 4+); flag de legado. */
  newGamePlus?: boolean;
}

export interface WorldState {
  version: number;
  farmName: string;
  day: number; // 1..30
  season: Season;
  year: number;
  minutes: number; // 360 (06:00) to 1440 (24:00)
  weather: Weather;
  tomorrowWeather: Weather;
  fortuneToday: 'alta' | 'normal' | 'misterio';
  surgeItemToday: ItemId;
  gold: number;
  totalEarnedAllTime: number;
  totalHarvested: number;
  zone: ZoneId;
  /** v0.3.1: interior atual (null/ausente = ao ar livre). Opcional p/ saves antigos. */
  interior?: InteriorId | null;
  interiorReturn?: InteriorReturn | null;
  mineFloor: number; // 1..30 (v0.5.0)
  player: PlayerState;
  inventory: Partial<Record<ItemId, number>>;
  plots: Record<string, FarmPlot>;
  greenhousePlots: Record<string, FarmPlot>;
  orchardTrees: OrchardTree[];
  beehives: Beehive[];
  mineNodes: MineNode[];
  animals: Animal[];
  groundItems: GroundItem[];
  villagers: Record<VillagerId, VillagerState>;
  shippedToday: Partial<Record<ItemId, number>>;
  /** v0.5.0: qualidade dos pratos na mochila [normal, boa, obra-prima] por item. */
  dishQuality?: Partial<Record<ItemId, [number, number, number]>>;
  /** v0.5.0: qualidade dos pratos já depositados na Caixa de Envio hoje. */
  shippedDishQuality?: Partial<Record<ItemId, [number, number, number]>>;
  /** v0.5.0: andares-marco da mina já alcançados (elevador). */
  mineCheckpoints?: number[];
  /** v0.5.0: peixes lendários já pescados (coleção). */
  legendaryFishCaught?: ItemId[];
  earningsHistory: Array<{ label: string; earned: number }>;
  mailbox: MailLetter[];
  claimedQuests: string[];
  pinnedQuestId: string | null;
  dailyBounties: DailyBounty[];
  museumDonated: ItemId[];
  skills: Record<SkillId, SkillProgress>;
  sprites: HarvestSpritesState;
  upgrades: FarmUpgrades;
  stats: FarmStats;
  settings: GameSettings;
  story: StoryProgress;
  discoveredSecrets: string[];
  visitedSeasons: Season[];
  wellInspectCount?: number;
  tvInspectCount?: number;
  lastSummary: DaySummary | null;
  savedAt: string | null;
}

export type SoundEffectId =
  | 'hoe'
  | 'water'
  | 'seed'
  | 'harvest'
  | 'ship'
  | 'coin'
  | 'pet'
  | 'talk'
  | 'sleep'
  | 'eat'
  | 'splash'
  | 'error'
  | 'mail'
  | 'upgrade'
  | 'mine'
  | 'quest'
  | 'cook'
  | 'shear'
  | 'whistle'
  | 'craft'
  | 'fanfare'
  | 'firework'
  | 'fish_bite'
  | 'chicken_voice'
  | 'cow_voice'
  | 'sheep_voice'
  | 'dog_bark'
  | 'horse_neigh'
  | 'secret_chime';

export interface ActionFeedback {
  ok: boolean;
  message?: string;
  sound?: SoundEffectId;
  fainted?: boolean;
  /** v0.3.1: o jogador acabou de entrar num interior (p/ fade/áudio/save). */
  enteredInterior?: InteriorId;
  triggerCutsceneId?: string;
  secretUnlocked?: string;
  startFishing?: { zone: ZoneId; tx: number; ty: number };
  particle?: {
    kind: 'dirt' | 'water' | 'leaf' | 'heart' | 'coin' | 'sparkle' | 'steam' | 'ore';
    tileX: number;
    tileY: number;
    color?: string;
  };
  openModal?:
    | { type: 'dialogue'; villagerId: VillagerId; text: string; reaction?: 'love' | 'like' | 'neutral'; mood?: PortraitMood }
    | { type: 'shop'; initialTab?: 'buy' | 'ranch' | 'forge' | 'upgrades' | 'sell' }
    | { type: 'house_menu'; initialTab?: 'tv' | 'kitchen' | 'diary' | 'jukebox' }
    | { type: 'mailbox' }
    | { type: 'quests' }
    | { type: 'workshop' }
    | { type: 'sprites' }
    | { type: 'museum' }
    | { type: 'festival' }
    | { type: 'mine_elevator' }
    | { type: 'sleep_confirm' };
}
