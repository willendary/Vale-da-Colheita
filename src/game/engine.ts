import {
  ANIMAL_SHOP_PRICES,
  CROPS,
  DAYS_PER_SEASON,
  DEFAULT_SETTINGS,
  FARM_UPGRADE_COSTS,
  ITEMS,
  MAP_COLS,
  MAP_ROWS,
  SEASON_META,
  SEASONS_ORDER,
  TOOL_TIER_NAMES,
  TOOL_UPGRADE_COSTS,
  VILLAGERS,
  VILLAGER_LIST,
  ZONE_MAPS,
  isSolidTile,
} from './data';
import { growAnimalsOvernight, isBabyAnimal } from './polish';
import {
  ARTISAN_RECIPES,
  DEFAULT_APPEARANCE,
  MUSEUM_DONATABLE_ITEMS,
  SPRITE_CONTRACTS,
  createInitialBeehives,
  createInitialOrchardTrees,
  createInitialSkills,
  generateDailyBounties,
  getTimeOfDayGreeting,
  rollDailyFortune,
  rollDailySurgeItem,
  xpForNextSkillLevel,
} from './expansion';
import { QUESTS, RECIPES } from './quests';
import {
  MINE_CHECKPOINTS,
  MINE_MAX_FLOOR,
  MINE_NODE_LABELS,
  QUALITY_LABELS,
  ANIMAL_QUALITY_LABELS,
  animalProductItem,
  animalProductQuality,
  bestDishQuality,
  computeDishQuality,
  createMineNodesForFloor,
  getToolAreaTiles,
  legendaryCatchChance,
  legendaryFishAvailable,
  mineEffortCost,
  mineFloorInfo,
  recordDishQuality,
  recordShippedDishQuality,
  rollMineDrop,
  saleUnitPrice,
  shippedDishQualityCounts,
  takeBestDishQuality,
} from './depth';
export { getToolAreaTiles, MINE_MAX_FLOOR, mineFloorInfo } from './depth';
import { unlockSecret } from './secrets';
import {
  ENDING_LABELS,
  droughtPhaseAt,
  droughtPhase,
  droughtWeatherOverride,
  finalizeEvaluation,
  judgeFestivalEntry,
  sprinklerWorksOn,
  waterRefillAmount,
} from './finale';
export { applyStoryChoice, assemblyPrep, computeFinalEvaluation } from './finale';
import { festivalKey, getFestivalOn, getNextFestival } from './festivals';
import {
  getShopStatus,
  getVillagerRoutineLocation,
  shopHoursLabel,
  SHOPS,
  type ShopId,
  type VillagerRoutineLocation,
} from './routines';
import { computeStoryChapter, createMilestoneLetters, createStarterMailbox, syncStoryProgress } from './story';
import {
  childDialogue,
  childStageForAge,
  getChildLocation,
  isRomanceable,
  nextRelationshipEvent,
  spouseDialogue,
  CHILD_STAGE_LABELS,
} from './relationships';
import {
  FURNITURE_LABELS,
  INTERIORS,
  canWalkInterior,
  getInteriorEntryStatus,
  getVillagerInteriorPlacement,
  interiorCols,
  interiorForOutdoorDoor,
  interiorRows,
  interiorTileAt,
  isInteriorId,
} from './interiors';
import type {
  ActionFeedback,
  Animal,
  AnimalType,
  DaySummary,
  Direction,
  FarmPlot,
  FarmUpgrades,
  GroundItem,
  HotbarEntry,
  InteriorId,
  ItemId,
  MineNode,
  Season,
  ShippedEntry,
  SkillId,
  SpriteRole,
  QualityTier,
  ToolTier,
  UpgradeableToolId,
  VillagerId,
  Weather,
  WorldState,
  ZoneId,
} from './types';

export const SAVE_VERSION = 6;

export interface ZoneTransition {
  targetZone: ZoneId;
  spawnX: number;
  spawnY: number;
  dir: Direction;
}

export function plotKey(x: number, y: number): string {
  return `${x},${y}`;
}

export function getTileAt(zone: ZoneId, tx: number, ty: number) {
  const map = ZONE_MAPS[zone];
  if (ty < 0 || ty >= MAP_ROWS || tx < 0 || tx >= MAP_COLS) return 'tree' as const;
  return map.tiles[ty][tx];
}

export function getFacingTile(x: number, y: number, dir: Direction): { tx: number; ty: number } {
  const baseX = Math.round(x);
  const baseY = Math.round(y);
  switch (dir) {
    case 'up':
      return { tx: baseX, ty: baseY - 1 };
    case 'down':
      return { tx: baseX, ty: baseY + 1 };
    case 'left':
      return { tx: baseX - 1, ty: baseY };
    case 'right':
      return { tx: baseX + 1, ty: baseY };
  }
}

export function getToolLineTiles(
  startX: number,
  startY: number,
  dir: Direction,
  tier: ToolTier
): Array<{ tx: number; ty: number }> {
  const reach = tier === 0 ? 1 : TOOL_UPGRADE_COSTS[tier].reach;
  const dx = dir === 'right' ? 1 : dir === 'left' ? -1 : 0;
  const dy = dir === 'down' ? 1 : dir === 'up' ? -1 : 0;
  const list: Array<{ tx: number; ty: number }> = [];
  for (let i = 0; i < reach; i++) {
    list.push({ tx: startX + dx * i, ty: startY + dy * i });
  }
  return list;
}

export function rollWeather(season: Season, rng: () => number = Math.random): Weather {
  const r = rng();
  if (season === 'inverno') {
    if (r < 0.45) return 'nevando';
    if (r < 0.85) return 'ensolarado';
    return 'ventando';
  }
  if (season === 'primavera') {
    if (r < 0.58) return 'ensolarado';
    if (r < 0.82) return 'chuvoso';
    return 'ventando';
  }
  if (season === 'verao') {
    if (r < 0.66) return 'ensolarado';
    if (r < 0.88) return 'chuvoso';
    return 'ventando';
  }
  if (r < 0.54) return 'ensolarado';
  if (r < 0.78) return 'ventando';
  return 'chuvoso';
}

export function formatClock(minutes: number): string {
  const clamped = Math.max(0, Math.floor(minutes));
  const hrs = Math.floor(clamped / 60) % 24;
  const mins = Math.floor((clamped % 60) / 10) * 10;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}

export function grantSkillXp(
  world: WorldState,
  skill: SkillId,
  xp: number
): { leveledUp: boolean; newLevel: number } {
  const prog = world.skills[skill];
  if (!prog) return { leveledUp: false, newLevel: 1 };
  if (prog.level >= 10) return { leveledUp: false, newLevel: 10 };
  prog.xp += xp;
  let leveledUp = false;
  while (prog.level < 10 && prog.xp >= xpForNextSkillLevel(prog.level)) {
    prog.xp -= xpForNextSkillLevel(prog.level);
    prog.level += 1;
    leveledUp = true;
  }
  return { leveledUp, newLevel: prog.level };
}

export function awardPowerBerry(
  world: WorldState,
  sourceId: string
): { awarded: boolean; newMaxStamina: number } {
  if (world.player.powerBerriesFound.includes(sourceId)) {
    return { awarded: false, newMaxStamina: world.player.maxStamina };
  }
  world.player.powerBerriesFound.push(sourceId);
  world.player.maxStamina += 15;
  world.player.stamina = world.player.maxStamina;
  world.player.fatigue = 0;
  return { awarded: true, newMaxStamina: world.player.maxStamina };
}

export function applyEffort(world: WorldState, baseCost: number): { fainted: boolean } {
  const isRain =
    world.zone !== 'mine' &&
    world.zone !== 'orchard' &&
    (world.weather === 'chuvoso' || world.weather === 'nevando');
  const isLate = world.minutes >= 1200; // 20:00+
  const fatigueMult = (isRain ? 1.35 : 1) * (isLate ? 1.45 : 1);

  if (world.player.stamina >= baseCost) {
    world.player.stamina -= baseCost;
    if (isRain || isLate) {
      world.player.fatigue = Math.min(
        100,
        world.player.fatigue + Math.ceil(baseCost * 0.45 * fatigueMult)
      );
    }
  } else {
    const leftover = baseCost - world.player.stamina;
    world.player.stamina = 0;
    world.player.fatigue = Math.min(
      100,
      world.player.fatigue + Math.ceil((leftover + 2) * 1.4 * fatigueMult)
    );
  }

  return { fainted: world.player.fatigue >= 100 };
}

export function createInitialPlots(): Record<string, FarmPlot> {
  const plots: Record<string, FarmPlot> = {};
  const farmMap = ZONE_MAPS.farm;
  for (let y = 0; y < MAP_ROWS; y++) {
    for (let x = 0; x < MAP_COLS; x++) {
      if (farmMap.tiles[y][x] === 'soil_open') {
        plots[plotKey(x, y)] = {
          x,
          y,
          tilled: false,
          watered: false,
          fertilized: false,
          weed: false,
          stone: false,
          branch: false,
          cropId: null,
          growthDays: 0,
          mature: false,
          wilted: false,
          quality: 0,
        };
      }
    }
  }

  const starterTilled = [
    [4, 8],
    [5, 8],
    [6, 8],
  ];
  for (const [tx, ty] of starterTilled) {
    const p = plots[plotKey(tx, ty)];
    if (p) p.tilled = true;
  }

  const pSprout = plots[plotKey(4, 8)];
  if (pSprout) {
    pSprout.cropId = 'nabo';
    pSprout.growthDays = 1;
    pSprout.watered = false;
  }

  for (const p of Object.values(plots)) {
    if (p.y === 8 && p.x >= 4 && p.x <= 8) continue;
    if (p.y === 9 && p.x >= 4 && p.x <= 7) continue;

    const hash = Math.abs(Math.sin(p.x * 19.31 + p.y * 47.17) * 10000) % 1;
    if (hash < 0.14) p.weed = true;
    else if (hash < 0.24) p.stone = true;
    else if (hash < 0.34) p.branch = true;
  }

  const fixedStone = plots[plotKey(9, 8)];
  if (fixedStone) {
    fixedStone.weed = false;
    fixedStone.branch = false;
    fixedStone.stone = true;
  }
  const fixedBranch = plots[plotKey(3, 8)];
  if (fixedBranch) {
    fixedBranch.weed = false;
    fixedBranch.stone = false;
    fixedBranch.branch = true;
  }

  return plots;
}

export function createGreenhousePlots(): Record<string, FarmPlot> {
  const plots: Record<string, FarmPlot> = {};
  const orchardMap = ZONE_MAPS.orchard;
  for (let y = 0; y < MAP_ROWS; y++) {
    for (let x = 0; x < MAP_COLS; x++) {
      if (orchardMap.tiles[y][x] === 'greenhouse_soil') {
        plots[plotKey(x, y)] = {
          x,
          y,
          tilled: true,
          watered: false,
          fertilized: false,
          weed: false,
          stone: false,
          branch: false,
          cropId: null,
          growthDays: 0,
          mature: false,
          wilted: false,
          quality: 0,
        };
      }
    }
  }
  return plots;
}

export function createDailyMineNodes(day: number, floor = 1): MineNode[] {
  // v0.5.0: composição por profundidade (30 andares) vive em depth.ts.
  return createMineNodesForFloor(day, floor);
}

export function createInitialAnimals(): Animal[] {
  return [
    {
      id: 'chicken_1',
      name: 'Pipoca',
      type: 'chicken',
      zone: 'farm',
      x: 14.5,
      y: 4.3,
      vx: 0,
      vy: 0,
      dir: 'down',
      hearts: 1,
      pettedToday: false,
      fedToday: false,
      productReady: false,
      moveTimer: 2,
      heartBubbleTimer: 0,
    },
    {
      id: 'dog_1',
      name: 'Bolinha',
      type: 'dog',
      zone: 'farm',
      x: 3.5,
      y: 5.8,
      vx: 0,
      vy: 0,
      dir: 'right',
      hearts: 2,
      pettedToday: false,
      fedToday: false,
      productReady: false,
      moveTimer: 2.5,
      heartBubbleTimer: 0,
    },
  ];
}

export function createDailyGroundItems(season: Season, day: number): GroundItem[] {
  const items: GroundItem[] = [
    { id: `forage_lake_1_${day}`, zone: 'lake', x: 9, y: 14, itemId: 'erva_azul' },
    { id: `forage_lake_3_${day}`, zone: 'lake', x: 22, y: 16, itemId: 'erva_azul' },
    { id: `forage_beach_1_${day}`, zone: 'beach', x: 9, y: 10, itemId: 'concha_mar' },
    { id: `forage_beach_2_${day}`, zone: 'beach', x: 20, y: 11, itemId: 'concha_mar' },
    { id: `forage_beach_3_${day}`, zone: 'beach', x: 27, y: 11, itemId: 'estrela_mar' },
    { id: `forage_orchard_1_${day}`, zone: 'orchard', x: 8, y: 17, itemId: 'cogumelo' },
    {
      id: `forage_orchard_2_${day}`,
      zone: 'orchard',
      x: 24,
      y: 16,
      itemId: day % 3 === 0 || season === 'outono' ? 'trufa_negra' : 'cogumelo',
    },
  ];
  if (season !== 'inverno') {
    items.push({ id: `forage_lake_2_${day}`, zone: 'lake', x: 15, y: 15, itemId: 'flor_lua' });
    items.push({ id: `forage_farm_flower_${day}`, zone: 'farm', x: 24, y: 8, itemId: 'flor_lua' });
  } else {
    items.push({ id: `forage_lake_winter_${day}`, zone: 'lake', x: 15, y: 15, itemId: 'erva_azul' });
  }
  return items;
}

export function createInitialWorldState(farmName = 'Fazenda Sol Nascente'): WorldState {
  const villagers = {} as Record<VillagerId, WorldState['villagers'][VillagerId]>;
  for (const vid of VILLAGER_LIST) {
    villagers[vid] = {
      friendship: 10,
      talkedToday: false,
      giftedToday: false,
      discoveredFavorites: [],
    };
  }

  return {
    version: SAVE_VERSION,
    farmName,
    day: 1,
    season: 'primavera',
    year: 1,
    minutes: 360,
    weather: 'ensolarado',
    tomorrowWeather: 'ensolarado',
    fortuneToday: 'alta',
    surgeItemToday: 'nabo',
    gold: 250,
    totalEarnedAllTime: 0,
    totalHarvested: 0,
    zone: 'farm',
    interior: null,
    interiorReturn: null,
    mineFloor: 1,
    player: {
      x: 5,
      y: 5.5,
      dir: 'down',
      walkCycle: 0,
      isMoving: false,
      actionAnimTimer: 0,
      actionTool: null,
      stamina: 100,
      maxStamina: 100,
      fatigue: 0,
      waterCanLevel: 20,
      maxWaterCan: 20,
      heldItem: 'semente_nabo',
      ridingHorse: false,
      powerBerriesFound: [],
      appearance: { ...DEFAULT_APPEARANCE },
      toolTiers: { enxada: 0, picareta: 0, regador: 0, foice: 0, machado: 0 },
      toolExp: { enxada: 0, picareta: 0, regador: 0, foice: 0, machado: 0 },
    },
    inventory: {
      semente_nabo: 4,
      adubo: 2,
      racao: 3,
      erva_azul: 1,
      flor_lua: 1,
    },
    plots: createInitialPlots(),
    greenhousePlots: createGreenhousePlots(),
    orchardTrees: createInitialOrchardTrees(),
    beehives: createInitialBeehives(),
    mineNodes: createDailyMineNodes(1, 1),
    animals: createInitialAnimals(),
    groundItems: createDailyGroundItems('primavera', 1),
    villagers,
    shippedToday: {},
    dishQuality: {},
    shippedDishQuality: {},
    mineCheckpoints: [],
    legendaryFishCaught: [],
    earningsHistory: [],
    mailbox: createStarterMailbox(),
    claimedQuests: [],
    pinnedQuestId: 'q_clear_field',
    dailyBounties: generateDailyBounties('primavera', 1, () => 0.15),
    museumDonated: [],
    skills: createInitialSkills(),
    sprites: {
      waterDaysLeft: 0,
      harvestDaysLeft: 0,
      animalsDaysLeft: 0,
      hearts: 1,
      met: false,
    },
    upgrades: {
      kitchen: false,
      expandedBag: false,
      sprinklerWell: false,
      artisanWorkshop: false,
      greenhouse: false,
      horseStable: false,
      apiary: false,
      houseLevel2: false,
    },
    stats: {
      totalFishCaught: 0,
      totalOresMined: 0,
      totalMealsCooked: 0,
      totalGiftsGiven: 0,
      totalGoddessOfferings: 0,
      totalArtisanCrafted: 0,
      totalBountiesCompleted: 0,
      totalFestivalsWon: 0,
      maxMineFloor: 1,
      zonesVisited: ['farm'],
      discoveredItems: ['semente_nabo', 'adubo', 'racao', 'erva_azul', 'flor_lua'],
    },
    settings: { ...DEFAULT_SETTINGS },
    story: {
      chapter: 1,
      seenCutscenes: [],
      goddessMet: false,
      clearedDebrisCount: 0,
      totalDaysPlayed: 1,
      faintedCount: 0,
      blueFeatherGivenTo: null,
      spouseId: null,
      datingId: null,
      weddingDate: null,
      childExpectedDays: null,
      child: null,
      spouseGiftClaimedToday: false,
      festivalAttendedSeasonKey: null,
      festivalAttendedKeys: [],
      flags: {},
      notebookPages: [1],
      droughtChoice: null,
      agrovaleFinalChoice: null,
      evaluation: null,
      contestWins: 0,
      learnedRecipes: [],
      newGamePlus: false,
    },
    discoveredSecrets: [],
    visitedSeasons: ['primavera'],
    wellInspectCount: 0,
    tvInspectCount: 0,
    lastSummary: null,
    savedAt: null,
  };
}

export function markItemDiscovered(world: WorldState, itemId: ItemId): void {
  if (!world.stats.discoveredItems.includes(itemId)) {
    world.stats.discoveredItems.push(itemId);
  }
}

export function addInventory(world: WorldState, itemId: ItemId, qty = 1): void {
  if (qty <= 0) return;
  world.inventory[itemId] = (world.inventory[itemId] ?? 0) + qty;
  markItemDiscovered(world, itemId);
}

export function removeInventory(world: WorldState, itemId: ItemId, qty = 1): boolean {
  const current = world.inventory[itemId] ?? 0;
  if (current < qty) return false;
  const next = current - qty;
  if (next <= 0) {
    delete world.inventory[itemId];
    if (world.player.heldItem === itemId) {
      world.player.heldItem = null;
    }
  } else {
    world.inventory[itemId] = next;
  }
  return true;
}

export function canWalkTo(zone: ZoneId, x: number, y: number, world?: WorldState): boolean {
  const hw = 0.28;
  const hh = 0.22;
  const checks = [
    [x - hw, y - hh],
    [x + hw, y - hh],
    [x - hw, y + hh],
    [x + hw, y + hh],
  ];
  for (const [cx, cy] of checks) {
    const tx = Math.round(cx);
    const ty = Math.round(cy);
    const tile = getTileAt(zone, tx, ty);
    if (isSolidTile(tile)) return false;
    if (zone === 'mine' && world) {
      const blockedNode = world.mineNodes.some((n) => !n.mined && n.x === tx && n.y === ty);
      if (blockedNode) return false;
    }
  }
  return true;
}

/** Colisão do jogador: grade do interior quando dentro de um prédio (v0.3.1). */
export function canWalkPlayer(world: WorldState, x: number, y: number): boolean {
  if (world.interior) {
    return canWalkInterior(INTERIORS[world.interior], x, y);
  }
  return canWalkTo(world.zone, x, y, world);
}

/** Entra num interior caminhável respeitando horário/folga (v0.3.1). */
export function enterInterior(
  world: WorldState,
  interiorId: InteriorId
): { ok: boolean; message: string } {
  const def = INTERIORS[interiorId];
  const status = getInteriorEntryStatus(def, world.day, world.minutes, world.weather);
  if (!status.open) {
    return { ok: false, message: status.reason ?? `${def.name} está fechada agora.` };
  }
  world.interior = interiorId;
  world.interiorReturn = { ...def.exitSpawn, zone: def.zone };
  world.zone = def.zone;
  world.player.x = def.entry.x;
  world.player.y = def.entry.y;
  world.player.dir = def.entry.dir;
  world.player.ridingHorse = false;
  world.player.isMoving = false;
  return { ok: true, message: `${def.name} · ${def.subtitle}` };
}

/** Sai do interior de volta para a frente da porta. */
export function exitInterior(world: WorldState): { ok: boolean; message: string } {
  if (!world.interior) return { ok: false, message: 'Você já está ao ar livre.' };
  const def = INTERIORS[world.interior];
  const ret = world.interiorReturn ?? { ...def.exitSpawn, zone: def.zone };
  world.interior = null;
  world.interiorReturn = null;
  world.zone = ret.zone;
  world.player.x = ret.x;
  world.player.y = ret.y;
  world.player.dir = ret.dir;
  world.player.isMoving = false;
  return { ok: true, message: `Você saiu de ${def.name}.` };
}

/** true quando o jogador pisa no tapete da porta de saída. */
export function checkInteriorExit(world: WorldState): boolean {
  if (!world.interior) return false;
  const def = INTERIORS[world.interior];
  const ch = interiorTileAt(def, Math.round(world.player.x), Math.round(world.player.y));
  return ch === 'D';
}

export function checkZonePortal(world: WorldState): ZoneTransition | null {
  if (world.interior) return null;
  const tx = Math.round(world.player.x);
  const ty = Math.round(world.player.y);
  const tile = getTileAt(world.zone, tx, ty);

  if (tile === 'portal_village') {
    if (world.zone === 'farm') return { targetZone: 'village', spawnX: 1.5, spawnY: 5.5, dir: 'right' };
    if (world.zone === 'lake') return { targetZone: 'village', spawnX: 23.5, spawnY: 1.5, dir: 'down' };
    return { targetZone: 'village', spawnX: 15.5, spawnY: 19.5, dir: 'up' };
  }
  if (tile === 'portal_farm') {
    if (world.zone === 'village') return { targetZone: 'farm', spawnX: 29.5, spawnY: 5.5, dir: 'left' };
    if (world.zone === 'lake') return { targetZone: 'farm', spawnX: 28.5, spawnY: 1.5, dir: 'down' };
    if (world.zone === 'orchard') return { targetZone: 'farm', spawnX: 1.8, spawnY: 12.5, dir: 'right' };
    return { targetZone: 'farm', spawnX: 20.5, spawnY: 19.5, dir: 'up' };
  }
  if (tile === 'portal_lake') {
    if (world.zone === 'farm') return { targetZone: 'lake', spawnX: 6.5, spawnY: 19.5, dir: 'up' };
    if (world.zone === 'village') return { targetZone: 'lake', spawnX: 24.5, spawnY: 19.5, dir: 'up' };
    if (world.zone === 'orchard') return { targetZone: 'lake', spawnX: 1.8, spawnY: 11.5, dir: 'right' };
    return { targetZone: 'lake', spawnX: 25.5, spawnY: 1.5, dir: 'down' };
  }
  if (tile === 'portal_orchard') {
    if (world.zone === 'lake') return { targetZone: 'orchard', spawnX: 29.5, spawnY: 4.5, dir: 'left' };
    return { targetZone: 'orchard', spawnX: 29.5, spawnY: 12.5, dir: 'left' };
  }
  if (tile === 'portal_mine') {
    return { targetZone: 'mine', spawnX: 15.5, spawnY: 19.5, dir: 'up' };
  }
  if (tile === 'portal_beach') {
    if (world.zone === 'farm') return { targetZone: 'beach', spawnX: 6.5, spawnY: 1.5, dir: 'down' };
    return { targetZone: 'beach', spawnX: 15.5, spawnY: 1.5, dir: 'down' };
  }
  return null;
}

export function travelToZone(
  world: WorldState,
  targetZone: ZoneId,
  spawnX?: number,
  spawnY?: number,
  dir: Direction = 'down'
): { triggeredCutsceneId?: string } {
  world.zone = targetZone;
  world.interior = null;
  world.interiorReturn = null;
  if (targetZone === 'mine') {
    world.player.ridingHorse = false;
  }
  if (!world.stats.zonesVisited.includes(targetZone)) {
    world.stats.zonesVisited.push(targetZone);
  }

  if (spawnX !== undefined && spawnY !== undefined) {
    world.player.x = spawnX;
    world.player.y = spawnY;
  } else if (targetZone === 'farm') {
    world.player.x = 5;
    world.player.y = 5.5;
  } else if (targetZone === 'village') {
    world.player.x = 15.5;
    world.player.y = 9.5;
  } else if (targetZone === 'lake') {
    world.player.x = 15.5;
    world.player.y = 12;
  } else if (targetZone === 'orchard') {
    world.player.x = 15.5;
    world.player.y = 12.5;
  } else if (targetZone === 'mine') {
    world.player.x = 15.5;
    world.player.y = 19.5;
    dir = 'up';
  } else {
    world.player.x = 15.5;
    world.player.y = 6;
  }
  world.player.dir = dir;

  if (targetZone === 'lake' && !world.story.seenCutscenes.includes('goddess_meeting')) {
    world.story.goddessMet = true;
    world.player.stamina = world.player.maxStamina;
    world.player.fatigue = 0;
    world.story.chapter = computeStoryChapter(world);
    return { triggeredCutsceneId: 'goddess_meeting' };
  }

  if (targetZone === 'orchard' && !world.story.seenCutscenes.includes('orchard_discovery')) {
    world.story.chapter = computeStoryChapter(world);
    return { triggeredCutsceneId: 'orchard_discovery' };
  }

  if (targetZone === 'mine' && !world.story.seenCutscenes.includes('mine_discovery')) {
    world.story.chapter = computeStoryChapter(world);
    return { triggeredCutsceneId: 'mine_discovery' };
  }

  if (targetZone === 'beach' && !world.story.seenCutscenes.includes('beach_arrival')) {
    world.story.chapter = computeStoryChapter(world);
    return { triggeredCutsceneId: 'beach_arrival' };
  }

  return {};
}

/**
 * v0.5.0: viaja para um andar da mina (1..30). Descer/subir de 1 em 1 é
 * sempre livre; o elevador só para nos marcos já alcançados (5,10,…,30).
 * Chegar num marco novo desbloqueia a parada e rende os segredos do andar.
 */
export function travelToMineFloor(
  world: WorldState,
  targetFloor: number,
  opts?: { viaElevator?: boolean }
): { ok: boolean; floor: number; message: string; powerBerryFound?: boolean; secretUnlocked?: string } {
  const target = Math.max(1, Math.min(MINE_MAX_FLOOR, Math.floor(targetFloor) || 1));
  if (target === world.mineFloor) {
    return { ok: false, floor: world.mineFloor, message: `Você já está no Andar ${target} da Mina.` };
  }
  if (opts?.viaElevator && target !== 1) {
    const unlocked = world.mineCheckpoints ?? [];
    if (!unlocked.includes(target)) {
      return {
        ok: false,
        floor: world.mineFloor,
        message: `O elevador ainda não para no Andar ${target}. Desça pelas escadas até lá uma primeira vez!`,
      };
    }
  }
  // Risco da profundidade: descer fundo cansa um pouco (sem parede).
  if (target > world.mineFloor) {
    const { fainted } = applyEffort(world, Math.min(8, 2 + Math.floor(target / 6)));
    if (fainted) {
      return { ok: false, floor: world.mineFloor, message: 'Você desmaiou de exaustão na escada da Mina!' };
    }
  }
  world.mineFloor = target;
  if (target > world.stats.maxMineFloor) world.stats.maxMineFloor = target;
  world.mineNodes = createDailyMineNodes(world.day + world.year * 100, target);
  world.player.x = 15.5;
  world.player.y = 5.5;
  world.player.dir = 'down';

  const info = mineFloorInfo(target);
  const notes: string[] = [];
  let powerBerryFound = false;
  let secretUnlocked: string | undefined;

  if (info.isCheckpoint) {
    world.mineCheckpoints = world.mineCheckpoints ?? [];
    if (!world.mineCheckpoints.includes(target)) {
      world.mineCheckpoints.push(target);
      world.mineCheckpoints.sort((a, b) => a - b);
      notes.push(`Marco alcançado! O elevador agora para no Andar ${target}.`);
    }
  }
  if (target >= 5) {
    const pb = awardPowerBerry(world, 'mine_deep');
    powerBerryFound = pb.awarded;
    if (pb.awarded) notes.push('Fruto da Terra encontrado! (+15 EN Máx!)');
    const sec = unlockSecret(world, 'mine_crystal_echo');
    if (sec?.unlocked) {
      notes.push(sec.message);
      secretUnlocked = 'mine_crystal_echo';
    }
  }
  if (target === 25) {
    const sec = unlockSecret(world, 'mine_ancient_chamber');
    if (sec?.unlocked) {
      // A ferramenta antiga do baú: picareta de Titânio direto, sem forja.
      world.player.toolTiers.picareta = 5;
      world.player.toolExp.picareta = 0;
      notes.push(sec.message);
      secretUnlocked = 'mine_ancient_chamber';
    }
  }
  if (target === 30) {
    const sec = unlockSecret(world, 'mine_crystal_heart');
    if (sec?.unlocked) {
      notes.push(sec.message);
      secretUnlocked = 'mine_crystal_heart';
    }
  }

  const verb = opts?.viaElevator ? 'Elevador' : target > 1 ? 'Desceu' : 'Subiu';
  return {
    ok: true,
    floor: target,
    powerBerryFound,
    secretUnlocked,
    message: `${verb} ao Andar ${target} — ${info.name}. ${info.hint}${notes.length ? ` ${notes.join(' ')}` : ''}`,
  };
}

export function changeMineFloor(
  world: WorldState,
  delta: number
): { ok: boolean; floor: number; message: string; powerBerryFound?: boolean; secretUnlocked?: string } {
  const target = world.mineFloor + delta;
  if (target < 1) {
    return { ok: false, floor: world.mineFloor, message: 'Você já está no Andar 1, perto da saída.' };
  }
  if (target > MINE_MAX_FLOOR) {
    return {
      ok: false,
      floor: world.mineFloor,
      message: `Andar ${MINE_MAX_FLOOR} é o fundo da Mina do Vale — o Coração de Cristal.`,
    };
  }
  return travelToMineFloor(world, target);
}

/** Descanso na Fonte Termal Subterrânea (andar 15): 1x por visita ao andar. */
export function restAtMineHotspring(world: WorldState): { ok: boolean; message: string } {
  const node = world.mineNodes.find((n) => n.tier === 'hotspring' && !n.mined);
  if (world.zone !== 'mine' || world.mineFloor !== 15 || !node) {
    return { ok: false, message: 'A fonte termal subterrânea fica no Andar 15 da Mina.' };
  }
  node.mined = true;
  const restored = Math.min(world.player.maxStamina - world.player.stamina, 55);
  const fatCleared = Math.min(world.player.fatigue, 55);
  world.player.stamina = Math.min(world.player.maxStamina, world.player.stamina + 55);
  world.player.fatigue = Math.max(0, world.player.fatigue - 55);
  world.minutes = Math.min(1380, world.minutes + 25);
  return {
    ok: true,
    message:
      restored > 0 || fatCleared > 0
        ? `Banho na Fonte Termal Subterrânea! (+${restored} EN, -${fatCleared} Fadiga)`
        : 'A água quentinha da fonte subterrânea relaxa até os ossos!',
  };
}

function recordVisitedSeason(world: WorldState, season: Season): string | null {
  if (!Array.isArray(world.visitedSeasons)) {
    world.visitedSeasons = [season];
  } else if (!world.visitedSeasons.includes(season)) {
    world.visitedSeasons.push(season);
  }
  if (SEASONS_ORDER.every((s) => world.visitedSeasons.includes(s))) {
    const sec = unlockSecret(world, 'four_seasons_master');
    if (sec?.unlocked) return sec.message;
  }
  return null;
}

export function jumpToSeason(
  world: WorldState,
  targetSeason: Season,
  weatherOverride?: Weather,
  rng: () => number = Math.random
): { ok: boolean; message: string; secretUnlocked?: string } {
  world.season = targetSeason;
  world.day = 1;
  world.weather =
    weatherOverride ??
    (targetSeason === 'inverno'
      ? 'nevando'
      : targetSeason === 'outono'
        ? 'ventando'
        : 'ensolarado');
  world.tomorrowWeather = rollWeather(targetSeason, rng);
  world.groundItems = createDailyGroundItems(targetSeason, 1);
  world.dailyBounties = generateDailyBounties(targetSeason, 1, rng);
  world.surgeItemToday = rollDailySurgeItem(targetSeason, rng);

  for (const tree of world.orchardTrees) {
    if (tree.season === targetSeason) {
      tree.fruitReady = true;
    }
  }
  for (const plot of Object.values(world.plots)) {
    plot.watered = plot.tilled && world.weather === 'chuvoso';
  }

  const secretMsg = recordVisitedSeason(world, targetSeason);
  const seasonLabel = SEASON_META[targetSeason].name;
  const seasonPrep = targetSeason === 'primavera' ? 'à' : 'ao';
  return {
    ok: true,
    secretUnlocked: secretMsg ? 'four_seasons_master' : undefined,
    message: secretMsg
      ? `Estação alterada para ${seasonLabel} (Dia 1)! ${secretMsg}`
      : `Bem-vindo ${seasonPrep} ${seasonLabel} (Dia 1)! A paisagem, os sons da natureza e a música mudaram.`,
  };
}

export function triggerTvEasterEgg(world: WorldState): { unlocked: boolean; message: string } {
  world.tvInspectCount = (world.tvInspectCount ?? 0) + 1;
  const is0444Window = world.minutes >= 1000 && world.minutes <= 1010; // 16:40 - 16:50
  if (is0444Window || world.tvInspectCount >= 4) {
    const sec = unlockSecret(world, 'grandfather_clock_0444');
    if (sec?.unlocked) {
      return { unlocked: true, message: sec.message };
    }
    return {
      unlocked: false,
      message: 'Fita VHS do Avô (Canal 4): “Quem escuta o vento e cuida da terra sempre colhe paz e amizade.”',
    };
  }
  const remaining = Math.max(1, 4 - world.tvInspectCount);
  return {
    unlocked: false,
    message: `Fita VHS com chuvisco... Tente às 16:44 ou ajuste o controle mais ${remaining}x!`,
  };
}

/** v0.6.0: Canal 6 da TV ensina o Chá da Nascente. */
export function learnTvRecipe(world: WorldState): { learned: boolean; message: string } {
  if ((world.story.learnedRecipes ?? []).includes('rec_cha_nascente')) {
    return {
      learned: false,
      message: 'Canal 6 · Receitas do Vale: hoje reprisa o Chá da Nascente (Flor da Lua + Mel Floral).',
    };
  }
  world.story.learnedRecipes = [...(world.story.learnedRecipes ?? []), 'rec_cha_nascente'];
  return {
    learned: true,
    message: 'Canal 6 · Receitas do Vale: você aprendeu o Chá da Nascente! Já está na sua cozinha.',
  };
}

export function triggerKonamiSecret(world: WorldState): { unlocked: boolean; message: string } {
  const sec = unlockSecret(world, 'konami_code');
  if (sec?.unlocked) {
    return { unlocked: true, message: sec.message };
  }
  world.player.stamina = world.player.maxStamina;
  world.player.fatigue = 0;
  return {
    unlocked: false,
    message: 'Código dos Fazendeiros ativado! Fogos no céu e Energia 100% restaurada!',
  };
}

export function checkAmbientZoneSecrets(world: WorldState): { secretId: string; message: string } | null {
  // v0.6.0: leito exposto no pico da seca guarda o tesouro do rio baixo.
  if (
    world.zone === 'lake' &&
    droughtPhase(world) === 'pico' &&
    !world.discoveredSecrets.includes('rio_baixo_tesouro')
  ) {
    const sec = unlockSecret(world, 'rio_baixo_tesouro');
    if (sec?.unlocked) return { secretId: 'rio_baixo_tesouro', message: sec.message };
  }

  if (
    world.weather === 'chuvoso' &&
    (world.zone === 'lake' || world.zone === 'orchard' || world.zone === 'farm') &&
    !world.discoveredSecrets.includes('rainbow_rain')
  ) {
    const sec = unlockSecret(world, 'rainbow_rain');
    if (sec?.unlocked) return { secretId: 'rainbow_rain', message: sec.message };
  }

  if (
    world.minutes >= 1260 &&
    world.weather !== 'chuvoso' &&
    world.zone !== 'mine' &&
    !world.discoveredSecrets.includes('midnight_meteor')
  ) {
    const sec = unlockSecret(world, 'midnight_meteor');
    if (sec?.unlocked) return { secretId: 'midnight_meteor', message: sec.message };
  }

  if (
    world.zone === 'beach' &&
    (world.player.x <= 4.5 || world.player.x >= 26.5) &&
    !world.discoveredSecrets.includes('bottle_beach')
  ) {
    const sec = unlockSecret(world, 'bottle_beach');
    if (sec?.unlocked) return { secretId: 'bottle_beach', message: sec.message };
  }

  return null;
}

export function toggleMountHorse(world: WorldState): { ok: boolean; mounted: boolean; message: string } {
  const hasHorse = world.animals.some((a) => a.type === 'horse');
  if (!hasHorse) {
    return {
      ok: false,
      mounted: false,
      message: 'Você ainda não tem um cavalo! Adote o Relâmpago no Rancho da Vila.',
    };
  }
  if (world.zone === 'mine') {
    world.player.ridingHorse = false;
    return {
      ok: false,
      mounted: false,
      message: 'Não é possível cavalgar dentro da Mina do Vale.',
    };
  }
  world.player.ridingHorse = !world.player.ridingHorse;
  return {
    ok: true,
    mounted: world.player.ridingHorse,
    message: world.player.ridingHorse
      ? 'Montou em Relâmpago! (+60% velocidade de deslocamento!)'
      : 'Desmontou do cavalo.',
  };
}

export function whistleAnimals(world: WorldState): { ok: boolean; message: string } {
  if (world.zone !== 'farm') {
    return { ok: false, message: 'O assobio chama seu cão e cavalo na Fazenda!' };
  }
  let called = 0;
  for (const a of world.animals) {
    if (a.type === 'dog' || a.type === 'horse') {
      a.x = Math.max(2, Math.min(MAP_COLS - 3, world.player.x + (a.type === 'dog' ? -1.1 : 1.2)));
      a.y = Math.max(4, Math.min(MAP_ROWS - 3, world.player.y + 0.5));
      a.heartBubbleTimer = 2.0;
      called += 1;
    }
  }
  return {
    ok: called > 0,
    message:
      called > 0
        ? 'Fiuu!! Bolinha e Relâmpago correram felizes até você!'
        : 'Nenhum animal companheiro por perto.',
  };
}

export function craftArtisanItem(
  world: WorldState,
  recipeId: string
): { ok: boolean; message: string } {
  const recipe = ARTISAN_RECIPES.find((r) => r.id === recipeId);
  if (!recipe) return { ok: false, message: 'Receita artesanal inválida.' };
  if ((world.inventory[recipe.inputItemId] ?? 0) < recipe.inputQty) {
    return {
      ok: false,
      message: `Falta ${recipe.inputQty}x ${ITEMS[recipe.inputItemId].shortName} na mochila.`,
    };
  }
  removeInventory(world, recipe.inputItemId, recipe.inputQty);
  addInventory(world, recipe.outputItemId, recipe.outputQty);
  world.stats.totalArtisanCrafted += 1;
  const skill: SkillId =
    recipe.machine === 'smelter'
      ? 'mineracao'
      : recipe.machine === 'jam_press'
      ? 'lavoura'
      : 'pecuaria';
  grantSkillXp(world, skill, 18);
  world.story.chapter = computeStoryChapter(world);
  return {
    ok: true,
    message: `Produziu ${recipe.outputQty}x ${ITEMS[recipe.outputItemId].name} na ${recipe.machineName}!`,
  };
}

export function hireSprite(
  world: WorldState,
  role: SpriteRole
): { ok: boolean; message: string } {
  const contract = SPRITE_CONTRACTS.find((c) => c.role === role);
  if (!contract) return { ok: false, message: 'Aprendiz inválido.' };
  if (world.gold < contract.costGold) {
    return { ok: false, message: `Ouro insuficiente! Precisa de ${contract.costGold} G.` };
  }
  world.gold -= contract.costGold;
  world.sprites.met = true;
  world.sprites.hearts = Math.min(10, world.sprites.hearts + 1);
  if (role === 'water') world.sprites.waterDaysLeft += contract.days;
  else if (role === 'harvest') world.sprites.harvestDaysLeft += contract.days;
  else world.sprites.animalsDaysLeft += contract.days;
  return {
    ok: true,
    message: `${contract.spriteName} foi contratado por +${contract.days} dias!`,
  };
}

export function donateToMuseum(
  world: WorldState,
  itemId: ItemId
): { ok: boolean; message: string; rewardGold: number } {
  const entry = MUSEUM_DONATABLE_ITEMS.find((m) => m.itemId === itemId);
  if (!entry) return { ok: false, message: 'Este item não faz parte do acervo do Museu.', rewardGold: 0 };
  if (world.museumDonated.includes(itemId)) {
    return { ok: false, message: 'Esta peça já está exposta no Museu!', rewardGold: 0 };
  }
  if (!removeInventory(world, itemId, 1)) {
    return { ok: false, message: `Você precisa ter 1x ${ITEMS[itemId].name} na mochila.`, rewardGold: 0 };
  }
  world.museumDonated.push(itemId);
  world.gold += entry.rewardGold;
  world.totalEarnedAllTime += entry.rewardGold;
  if (world.villagers.mary) {
    world.villagers.mary.friendship = Math.min(600, world.villagers.mary.friendship + 25);
  }
  grantSkillXp(world, 'mineracao', 15);
  return {
    ok: true,
    rewardGold: entry.rewardGold,
    message: `Doou ${ITEMS[itemId].name} ao Museu! Marina agradeceu (+25 Amizade, +${entry.rewardGold} G)!`,
  };
}

export function completeDailyBounty(
  world: WorldState,
  bountyId: string
): { ok: boolean; message: string } {
  const bounty = world.dailyBounties.find((b) => b.id === bountyId);
  if (!bounty) return { ok: false, message: 'Pedido diário não encontrado.' };
  if (bounty.completed) return { ok: false, message: 'Este pedido já foi entregue hoje!' };
  if ((world.inventory[bounty.itemId] ?? 0) < bounty.qty) {
    return {
      ok: false,
      message: `Precisa de ${bounty.qty}x ${ITEMS[bounty.itemId].name} na mochila.`,
    };
  }
  removeInventory(world, bounty.itemId, bounty.qty);
  bounty.completed = true;
  world.gold += bounty.rewardGold;
  world.totalEarnedAllTime += bounty.rewardGold;
  world.stats.totalBountiesCompleted += 1;
  const v = world.villagers[bounty.villagerId];
  if (v) v.friendship = Math.min(600, v.friendship + bounty.rewardFriendship);
  return {
    ok: true,
    message: `Pedido entregue para ${VILLAGERS[bounty.villagerId].name}! (+${bounty.rewardGold} G, +${bounty.rewardFriendship} Amizade)`,
  };
}

export function getSeasonKey(world: WorldState): string {
  return `${world.season}_${world.year}`;
}

export function participateInFestival(
  world: WorldState,
  offeringItemId?: ItemId
): { ok: boolean; message: string; rewardGold: number; powerBerryFound: boolean } {
  const festival = getFestivalOn(world.season, world.day);
  if (!festival) {
    const next = getNextFestival(world.season, world.day);
    return {
      ok: false,
      message: next
        ? `Hoje não tem festa na praça. A próxima é ${next.festival.name}, em ${next.daysUntil} dia(s) (Dia ${next.festival.day}).`
        : 'Hoje não tem festa na praça.',
      rewardGold: 0,
      powerBerryFound: false,
    };
  }
  const key = festivalKey(festival, world.year);
  world.story.festivalAttendedKeys = world.story.festivalAttendedKeys ?? [];
  if (world.story.festivalAttendedKeys.includes(key)) {
    return {
      ok: false,
      message: `Você já celebrou ${festival.name} neste ano! Aproveite a música na praça!`,
      rewardGold: 0,
      powerBerryFound: false,
    };
  }
  let bonusGold = 0;
  let preferred = false;
  // v0.6.0: jurados do concurso avaliam a oferenda antes de ela sair da mochila.
  const judging =
    offeringItemId && (world.inventory[offeringItemId] ?? 0) > 0
      ? judgeFestivalEntry(
          world,
          offeringItemId,
          festival.preferredCategories.includes(ITEMS[offeringItemId].category)
        )
      : null;
  if (offeringItemId && removeInventory(world, offeringItemId, 1)) {
    preferred = festival.preferredCategories.includes(ITEMS[offeringItemId].category);
    bonusGold = Math.round(ITEMS[offeringItemId].sellPrice * (preferred ? 5 : 2.5));
    if (judging) {
      bonusGold += judging.bonusGold;
      if (judging.placement === 1) {
        world.story.contestWins = (world.story.contestWins ?? 0) + 1;
      }
    }
  }
  const rewardGold = festival.baseRewardGold + bonusGold;
  world.story.festivalAttendedKeys.push(key);
  world.story.festivalAttendedSeasonKey = getSeasonKey(world);
  world.gold += rewardGold;
  world.totalEarnedAllTime += rewardGold;
  world.stats.totalFestivalsWon += 1;
  for (const vid of VILLAGER_LIST) {
    world.villagers[vid].friendship = Math.min(
      600,
      world.villagers[vid].friendship + festival.friendshipReward
    );
  }
  const pb = festival.grantsPowerBerry
    ? awardPowerBerry(world, 'festival_champ')
    : { awarded: false };
  syncStoryProgress(world);
  return {
    ok: true,
    rewardGold,
    powerBerryFound: pb.awarded,
    message: pb.awarded
      ? `Campeão de ${festival.name}! +${rewardGold} G, +${festival.friendshipReward} Amizade geral e um Fruto da Terra (+15 EN Máx)!`
      : `Celebrou ${festival.name}! +${rewardGold} G${preferred ? ' (oferenda perfeita para a festa!)' : ''} e +${festival.friendshipReward} Amizade com todos os moradores!${judging ? ` ${judging.judgeLine}` : ''}`,
  };
}

export function resolveFishingCatch(
  world: WorldState,
  zone: ZoneId,
  quality: 'miss' | 'good' | 'perfect',
  rng: () => number = Math.random
): ActionFeedback {
  const { fainted } = applyEffort(world, 6);
  world.minutes = Math.min(1380, world.minutes + 15);
  world.player.actionAnimTimer = 0.38;
  world.player.actionTool = 'vara';
  if (fainted) {
    return { ok: false, fainted: true, message: 'Você desmaiou de exaustão!', sound: 'error' };
  }
  if (quality === 'miss') {
    return {
      ok: true,
      message: 'O peixe escapou da linha... Respire fundo e tente novamente!',
      sound: 'splash',
    };
  }

  const skillBonus = (world.skills.pesca?.level ?? 1) * 0.03 + (quality === 'perfect' ? 0.16 : 0);
  // v0.5.0: peixe lendário da estação/clima/hora (ou do lago subterrâneo).
  const legendary = legendaryFishAvailable(world, zone);
  const caughtLegendary =
    legendary !== null && rng() < legendaryCatchChance(world, quality) ? legendary : null;
  const roll = Math.max(0, rng() - skillBonus);
  let caught: ItemId = 'peixe_rio';

  if (zone === 'beach') {
    if (roll < 0.14) caught = 'peixe_lua';
    else if (roll < 0.3) caught = 'lagosta_real';
    else if (roll < 0.52) caught = 'polvo_dourado';
    else caught = 'atum_azul';
  } else if (zone === 'orchard') {
    if (roll < 0.25) caught = 'carpa_koi';
    else if (roll < 0.52) caught = 'salmao_real';
    else caught = 'peixe_rio';
  } else if (zone === 'lake') {
    if (roll < 0.24) caught = 'truta_dourada';
    else if (roll < 0.48) caught = 'salmao_real';
    else if (roll < 0.65) caught = 'carpa_koi';
    else caught = 'peixe_rio';
  } else {
    caught = roll < 0.18 ? 'truta_dourada' : 'peixe_rio';
  }

  if (caughtLegendary) caught = caughtLegendary.itemId;
  addInventory(world, caught, 1);
  world.stats.totalFishCaught += 1;
  grantSkillXp(world, 'pesca', caughtLegendary ? 40 : quality === 'perfect' ? 22 : 14);

  let berryMsg = '';
  let secretUnlocked: string | undefined;
  if (
    zone === 'beach' &&
    (caught === 'peixe_lua' || caught === 'lagosta_real' || world.stats.totalFishCaught >= 6)
  ) {
    const pb = awardPowerBerry(world, 'ocean_catch');
    if (pb.awarded) berryMsg = ' + FRUTA DO PODER (+15 EN Máx)!';
  }
  if (zone === 'lake' && world.weather === 'chuvoso') {
    const sec = unlockSecret(world, 'kappa_lake');
    if (sec?.unlocked) {
      berryMsg += ` ${sec.message}`;
      secretUnlocked = 'kappa_lake';
    }
  }
  if (zone === 'beach') {
    const sec = unlockSecret(world, 'bottle_beach');
    if (sec?.unlocked) {
      berryMsg += ` ${sec.message}`;
      secretUnlocked = 'bottle_beach';
    }
  }

  if (caughtLegendary) {
    world.legendaryFishCaught = world.legendaryFishCaught ?? [];
    const isNewLegend = !world.legendaryFishCaught.includes(caught);
    if (isNewLegend) world.legendaryFishCaught.push(caught);
    const sec = unlockSecret(world, 'legendary_fisher');
    if (sec?.unlocked) {
      berryMsg += ` ${sec.message}`;
      secretUnlocked = 'legendary_fisher';
    }
    berryMsg =
      ` PEIXE LENDÁRIO! Coleção: ${world.legendaryFishCaught.length}/5.` + berryMsg;
  }

  const prefix = quality === 'perfect' ? 'Fisgada Perfeita! ' : '';
  return {
    ok: true,
    secretUnlocked,
    message: `${prefix}Pescou ${ITEMS[caught].name}!${berryMsg}`,
    sound: secretUnlocked ? 'secret_chime' : quality === 'perfect' ? 'fanfare' : 'fish_bite',
    particle: {
      kind: quality === 'perfect' || secretUnlocked ? 'sparkle' : 'water',
      tileX: world.player.x,
      tileY: world.player.y,
      color: ITEMS[caught].color,
    },
  };
}

export function checkHeartEventCutscene(world: WorldState, villagerId: VillagerId): string | null {
  // v0.4.0: eventos nos 5 níveis p/ pretendentes + arco de amizade p/ os demais.
  return nextRelationshipEvent(world, villagerId);
}

export function getVillagerDialogue(world: WorldState, villagerId: VillagerId): string {
  const def = VILLAGERS[villagerId];
  const greeting = getTimeOfDayGreeting(world.minutes).prefix;
  if (world.story.spouseId === villagerId) {
    return `${greeting}${spouseDialogue(world, def.name)}`;
  }
  if (world.story.datingId === villagerId) {
    return `${greeting}Oi, meu bem! Que bom te ver. ${def.dialogues[world.season][(world.day - 1) % def.dialogues[world.season].length]}`;
  }
  if (world.season === def.birthdaySeason && world.day === def.birthdayDay) {
    return `${greeting}Hoje é o meu aniversário! Fico tão feliz que você veio conversar comigo neste dia especial!`;
  }
  if (getFestivalOn(world.season, world.day)) {
    return def.festivalDialogue[world.season];
  }
  if (world.weather === 'chuvoso') {
    return `${greeting}${def.rainDialogue}`;
  }
  // v0.6.0: a seca do ano 2 entra nas conversas da vila.
  const phase = droughtPhase(world);
  if (phase === 'seca' || phase === 'pico') {
    return `${greeting}O rio baixou tanto que dá para ver as pedras do fundo... ${def.dialogues[world.season][(world.day - 1) % def.dialogues[world.season].length]}`;
  }
  if (phase === 'alerta') {
    return `${greeting}Você viu o nível do rio? A cooperativa já fala em partilha de água para o verão. ${def.dialogues[world.season][(world.day - 1) % def.dialogues[world.season].length]}`;
  }
  const lines = def.dialogues[world.season];
  return `${greeting}${lines[(world.day - 1) % lines.length]}`;
}

export function talkToVillager(
  world: WorldState,
  villagerId: VillagerId
): { text: string; gainedFriendship: number; triggeredCutsceneId?: string; bonusGiftItem?: ItemId } {
  const state = world.villagers[villagerId];
  let gained = 0;
  if (!state.talkedToday) {
    gained = getFestivalOn(world.season, world.day) ? 10 : 4;
    state.friendship = Math.min(600, state.friendship + gained);
    state.talkedToday = true;
  }

  let bonusGiftItem: ItemId | undefined;
  if (world.story.spouseId === villagerId && !world.story.spouseGiftClaimedToday) {
    world.story.spouseGiftClaimedToday = true;
    const spouseGifts: ItemId[] = ['omelete_caipira', 'cha_mel', 'torta_maca', 'vitamina_morango'];
    bonusGiftItem = spouseGifts[(world.day - 1) % spouseGifts.length];
    addInventory(world, bonusGiftItem, 1);
  }

  const heartEvent = checkHeartEventCutscene(world, villagerId);
  const baseText = getVillagerDialogue(world, villagerId);
  // v0.6.0: Ana Clara ensina o Banquete da Cooperativa a partir de 2 corações.
  let learnedNote = '';
  if (
    villagerId === 'ann' &&
    state.friendship >= 200 &&
    !(world.story.learnedRecipes ?? []).includes('rec_banquete_cooperativa')
  ) {
    world.story.learnedRecipes = [...(world.story.learnedRecipes ?? []), 'rec_banquete_cooperativa'];
    learnedNote = ' Ah, e anota aí minha receita do Banquete da Cooperativa — já está na sua cozinha!';
  }
  return {
    text:
      (bonusGiftItem
        ? `${baseText} Preparei 1x ${ITEMS[bonusGiftItem].name} com carinho para o seu dia!`
        : baseText) + learnedNote,
    gainedFriendship: gained,
    triggeredCutsceneId: heartEvent ?? undefined,
    bonusGiftItem,
  };
}

export function giftToVillager(
  world: WorldState,
  villagerId: VillagerId,
  itemId: ItemId
): {
  ok: boolean;
  text: string;
  reaction: 'love' | 'like' | 'neutral';
  gainedFriendship: number;
  triggeredCutsceneId?: string;
} {
  const state = world.villagers[villagerId];
  const def = VILLAGERS[villagerId];

  if (itemId === 'buque_vale') {
    if (world.story.spouseId) {
      return { ok: false, text: 'Você já é casado(a)! Guarde as flores para enfeitar a casa.', reaction: 'neutral', gainedFriendship: 0 };
    }
    if (!isRomanceable(villagerId)) {
      return { ok: false, text: `${def.name} agradece as flores, mas o Buquê do Vale é para quem você quer namorar (Flora, Helena, Camila, Ana Clara ou Marina).`, reaction: 'neutral', gainedFriendship: 0 };
    }
    if (world.story.datingId && world.story.datingId !== villagerId) {
      return { ok: false, text: `Você já está namorando ${VILLAGERS[world.story.datingId].name}. Coração do vale não se divide!`, reaction: 'neutral', gainedFriendship: 0 };
    }
    if (world.story.datingId === villagerId) {
      return { ok: false, text: `${def.name} sorri: “A gente já namora, meu bem! Guarda o buquê para o nosso aniversário.”`, reaction: 'like', gainedFriendship: 0 };
    }
    if (state.friendship < 260) {
      return {
        ok: false,
        text: `${def.name} fica vermelha: “Um Buquê do Vale?! A gente ainda está se conhecendo... (precisa de 3 corações)”`,
        reaction: 'neutral',
        gainedFriendship: 0,
      };
    }
    if (!removeInventory(world, 'buque_vale', 1)) {
      return { ok: false, text: 'Você não possui o Buquê do Vale.', reaction: 'neutral', gainedFriendship: 0 };
    }
    world.story.datingId = villagerId;
    state.friendship = Math.min(600, state.friendship + 40);
    world.stats.totalGiftsGiven += 1;
    return {
      ok: true,
      text: `“Você... quer namorar comigo?! Sim, mil vezes sim! Prometo cuidar desse amor igual você cuida da fazenda.”`,
      reaction: 'love',
      gainedFriendship: 40,
      triggeredCutsceneId: 'dating_start',
    };
  }

  if (itemId === 'pena_azul') {
    if (world.story.spouseId) {
      return { ok: false, text: 'Você já é casado(a)! A Aliança do Vale já cumpriu seu papel.', reaction: 'neutral', gainedFriendship: 0 };
    }
    if (!isRomanceable(villagerId)) {
      return { ok: false, text: `${def.name} sorri: “A Aliança do Vale é para quem você namora (Flora, Helena, Camila, Ana Clara ou Marina).”`, reaction: 'neutral', gainedFriendship: 0 };
    }
    if (world.story.datingId !== villagerId) {
      return {
        ok: false,
        text: `${def.name} sorri encabulado(a): “A Aliança do Vale é linda, mas antes a gente precisa namorar! Traga um Buquê do Vale (3 corações).”`,
        reaction: 'neutral',
        gainedFriendship: 0,
      };
    }
    if (state.friendship < 500) {
      return {
        ok: false,
        text: `${def.name} sorri encabulado(a): “A Aliança do Vale é linda, mas ainda precisamos nos conhecer melhor (5 corações)!”`,
        reaction: 'neutral',
        gainedFriendship: 0,
      };
    }
    if (!removeInventory(world, 'pena_azul', 1)) {
      return { ok: false, text: 'Você não possui a Aliança do Vale.', reaction: 'neutral', gainedFriendship: 0 };
    }
    world.story.blueFeatherGivenTo = villagerId;
    world.story.spouseId = villagerId;
    world.story.datingId = null;
    world.story.weddingDate = { day: world.day, season: world.season, year: world.year };
    state.friendship = 600;
    world.stats.totalGiftsGiven += 1;
    return {
      ok: true,
      text: `“Você... está me dando a Aliança do Vale?! Sim!! Aceito construir uma vida linda ao seu lado aqui no Vale do Rio Claro!”`,
      reaction: 'love',
      gainedFriendship: 100,
      triggeredCutsceneId: 'blue_feather_proposal',
    };
  }

  if (state.giftedToday) {
    return {
      ok: false,
      text: `${def.name} já recebeu um presente seu hoje. Tente novamente amanhã!`,
      reaction: 'neutral',
      gainedFriendship: 0,
    };
  }
  // v0.5.0: prato de qualidade presenteia melhor (melhor unidade primeiro).
  const giftQuality = bestDishQuality(world, itemId);
  if (!removeInventory(world, itemId, 1)) {
    return {
      ok: false,
      text: 'Você não possui este item na mochila.',
      reaction: 'neutral',
      gainedFriendship: 0,
    };
  }
  takeBestDishQuality(world, itemId);

  state.giftedToday = true;
  world.stats.totalGiftsGiven += 1;
  const isBirthday = world.season === def.birthdaySeason && world.day === def.birthdayDay;
  const mult = isBirthday ? 2 : 1;

  if (!state.discoveredFavorites) state.discoveredFavorites = [];
  let reaction: 'love' | 'like' | 'neutral' = 'neutral';
  let gained = 3 * mult;
  let text = def.neutralGiftReply;
  if (def.lovedItems.includes(itemId)) {
    reaction = 'love';
    gained = 18 * mult;
    if (!state.discoveredFavorites.includes(itemId)) {
      state.discoveredFavorites.push(itemId);
    }
    text = isBirthday ? `Presente de aniversário do que eu mais amo?! ${def.loveGiftReply}` : def.loveGiftReply;
  } else if (def.likedItems.includes(itemId)) {
    reaction = 'like';
    gained = 9 * mult;
    if (!state.discoveredFavorites.includes(itemId)) {
      state.discoveredFavorites.push(itemId);
    }
    text = isBirthday ? `Que presente ótimo para o meu aniversário! ${def.likeGiftReply}` : def.likeGiftReply;
  }
  if (giftQuality > 0) {
    gained += giftQuality === 2 ? 18 : 8;
    text += ` E ainda por cima é um prato ${QUALITY_LABELS[giftQuality]} — que capricho!`;
    if (reaction === 'neutral') reaction = 'like';
  }
  state.friendship = Math.min(600, state.friendship + gained);
  const heartEvent = checkHeartEventCutscene(world, villagerId);
  return {
    ok: true,
    text,
    reaction,
    gainedFriendship: gained,
    triggeredCutsceneId: heartEvent ?? undefined,
  };
}

export function buyItem(
  world: WorldState,
  itemId: ItemId,
  qty = 1
): { ok: boolean; message: string } {
  const def = ITEMS[itemId];
  if (!def || !def.buyPrice || qty <= 0) {
    return { ok: false, message: 'Este item não está à venda.' };
  }
  const cost = def.buyPrice * qty;
  if (world.gold < cost) {
    return { ok: false, message: `Ouro insuficiente! Precisa de ${cost} G.` };
  }
  world.gold -= cost;
  addInventory(world, itemId, qty);
  return { ok: true, message: `Comprou ${qty}x ${def.name} por ${cost} G!` };
}

export function buyAnimal(
  world: WorldState,
  type: Exclude<AnimalType, 'dog'>,
  customName?: string
): { ok: boolean; message: string } {
  const price = ANIMAL_SHOP_PRICES[type];
  const currentCount = world.animals.filter((a) => a.type === type).length;
  const maxAllowed = type === 'chicken' ? 6 : type === 'cow' ? 4 : type === 'sheep' ? 3 : 1;

  if (currentCount >= maxAllowed) {
    return {
      ok: false,
      message:
        type === 'chicken'
          ? 'O galinheiro já está cheio (máx. 6 galinhas).'
          : type === 'cow'
          ? 'O estábulo de vacas está cheio (máx. 4 vacas).'
          : type === 'sheep'
          ? 'O cercado de ovelhas está cheio (máx. 3 ovelhas).'
          : 'Você já possui o seu fiel cavalo Relâmpago!',
    };
  }
  if (world.gold < price) {
    return { ok: false, message: `Ouro insuficiente! Precisa de ${price} G.` };
  }

  world.gold -= price;
  const chickenNames = ['Pipoca', 'Canela', 'Amora', 'Pérola', 'Nuvem', 'Mel'];
  const cowNames = ['Mimosa', 'Estrela', 'Belinha', 'Aurora'];
  const sheepNames = ['Algodão', 'Floco', 'Lãzinha'];
  const name =
    customName ??
    (type === 'chicken'
      ? chickenNames[currentCount] ?? `Galinha ${currentCount + 1}`
      : type === 'cow'
      ? cowNames[currentCount] ?? `Vaca ${currentCount + 1}`
      : type === 'sheep'
      ? sheepNames[currentCount] ?? `Ovelha ${currentCount + 1}`
      : 'Relâmpago');

  if (type === 'horse') {
    world.upgrades.horseStable = true;
  }

  world.animals.push({
    id: `${type}_${Date.now()}_${currentCount}`,
    name,
    type,
    zone: 'farm',
    x:
      type === 'chicken'
        ? 13.5 + (currentCount % 4) * 0.9
        : type === 'cow'
        ? 18.5 + currentCount * 1.1
        : type === 'sheep'
        ? 22.8 + currentCount * 1.1
        : 2.8,
    y: type === 'sheep' ? 7.8 : type === 'horse' ? 6.5 : 4.4,
    vx: 0,
    vy: 0,
    dir: 'down',
    hearts: type === 'horse' ? 2 : 1,
    pettedToday: false,
    fedToday: true,
    productReady: false,
    moveTimer: 2.2,
    heartBubbleTimer: 1.5,
  });

  world.story.chapter = computeStoryChapter(world);
  return {
    ok: true,
    message:
      type === 'horse'
        ? `${name} chegou à fazenda! Pressione [H] para cavalgar (+60% velocidade)!`
        : `${name} chegou à sua fazenda! Alimente todos os dias.`,
  };
}

export function buyFarmUpgrade(
  world: WorldState,
  upgradeKey: keyof FarmUpgrades
): { ok: boolean; message: string } {
  if (world.upgrades[upgradeKey]) {
    return { ok: false, message: 'Esta melhoria já foi construída!' };
  }
  const req = FARM_UPGRADE_COSTS[upgradeKey];
  const wood = world.inventory.madeira ?? 0;
  const stone = world.inventory.pedra ?? 0;
  if (world.gold < req.gold || wood < req.wood || stone < req.stone) {
    return {
      ok: false,
      message: `Precisa de ${req.gold} G, ${req.wood} Madeiras e ${req.stone} Pedras.`,
    };
  }
  world.gold -= req.gold;
  removeInventory(world, 'madeira', req.wood);
  removeInventory(world, 'pedra', req.stone);
  world.upgrades[upgradeKey] = true;

  if (upgradeKey === 'expandedBag') {
    world.player.maxStamina += 25;
    world.player.stamina = world.player.maxStamina;
  } else if (upgradeKey === 'sprinklerWell') {
    world.player.maxWaterCan += 20;
    world.player.waterCanLevel = world.player.maxWaterCan;
  } else if (upgradeKey === 'houseLevel2') {
    world.player.maxStamina += 20;
    world.player.stamina = world.player.maxStamina;
  } else if (upgradeKey === 'horseStable' && !world.animals.some((a) => a.type === 'horse')) {
    world.animals.push({
      id: `horse_stable_${Date.now()}`,
      name: 'Relâmpago',
      type: 'horse',
      zone: 'farm',
      x: 2.8,
      y: 6.5,
      vx: 0,
      vy: 0,
      dir: 'right',
      hearts: 2,
      pettedToday: false,
      fedToday: true,
      productReady: false,
      moveTimer: 2,
      heartBubbleTimer: 2,
    });
  }

  return { ok: true, message: `Construiu ${req.name}!` };
}

export function cookRecipe(
  world: WorldState,
  recipeId: string
): { ok: boolean; message: string; quality?: QualityTier; secretUnlocked?: string } {
  const recipe = RECIPES.find((r) => r.id === recipeId);
  if (!recipe) return { ok: false, message: 'Receita não encontrada.' };
  if (recipe.learnedFrom && !(world.story.learnedRecipes ?? []).includes(recipe.id)) {
    return { ok: false, message: `Receita ainda não aprendida. ${recipe.learnedFrom}` };
  }
  if (recipe.requiresKitchenUpgrade && !world.upgrades.kitchen) {
    return { ok: false, message: 'Compre a Cozinha Completa no Armazém para fazer esta receita!' };
  }
  for (const ing of recipe.ingredients) {
    if ((world.inventory[ing.itemId] ?? 0) < ing.qty) {
      return {
        ok: false,
        message: `Falta ${ing.qty}x ${ITEMS[ing.itemId].name} na mochila.`,
      };
    }
  }
  for (const ing of recipe.ingredients) {
    removeInventory(world, ing.itemId, ing.qty);
  }
  // v0.5.0: qualidade pelo ingrediente/variedade/perícia, guardada no estoque.
  const quality = computeDishQuality(recipe, world.skills.culinaria?.level ?? 1);
  addInventory(world, recipe.resultItemId, 1);
  recordDishQuality(world, recipe.resultItemId, quality);
  world.stats.totalMealsCooked += 1;
  grantSkillXp(world, 'culinaria', quality === 2 ? 30 : quality === 1 ? 22 : 16);
  let secretUnlocked: string | undefined;
  let secretMsg = '';
  if (quality === 2) {
    const sec = unlockSecret(world, 'masterpiece_dish');
    if (sec?.unlocked) {
      secretUnlocked = 'masterpiece_dish';
      secretMsg = ` ${sec.message}`;
    }
  }
  return {
    ok: true,
    quality,
    secretUnlocked,
    message:
      quality === 2
        ? `Preparou ${recipe.name} — OBRA-PRIMA ★★! Vale 80% a mais e encanta quem receber.${secretMsg}`
        : quality === 1
          ? `Preparou ${recipe.name} — qualidade Boa ★! Vale 35% a mais.`
          : `Preparou ${recipe.name}! (Ingredientes bons/dourados elevam a qualidade)`,
  };
}

export function claimQuestReward(
  world: WorldState,
  questId: string
): { ok: boolean; message: string } {
  const quest = QUESTS.find((q) => q.id === questId);
  if (!quest) return { ok: false, message: 'Missão inválida.' };
  if (world.claimedQuests.includes(questId)) {
    return { ok: false, message: 'Recompensa já resgatada!' };
  }
  if (quest.getProgress(world) < quest.target) {
    return { ok: false, message: 'Você ainda não concluiu todos os objetivos desta missão.' };
  }

  world.claimedQuests.push(questId);
  world.gold += quest.rewardGold;
  world.totalEarnedAllTime += quest.rewardGold;

  if (quest.rewardItems) {
    for (const ri of quest.rewardItems) {
      addInventory(world, ri.itemId, ri.qty);
    }
  }
  if (quest.rewardFriendship) {
    const v = world.villagers[quest.rewardFriendship.villagerId];
    if (v) v.friendship = Math.min(600, v.friendship + quest.rewardFriendship.amount);
  }

  if (world.pinnedQuestId === questId) {
    const next = QUESTS.find((q) => !world.claimedQuests.includes(q.id));
    world.pinnedQuestId = next ? next.id : null;
  }

  return {
    ok: true,
    message: `Missão concluída! Recebeu ${quest.rewardGold} G${quest.rewardItems ? ' + itens bônus' : ''}!`,
  };
}

export function upgradeTool(
  world: WorldState,
  tool: UpgradeableToolId
): { ok: boolean; message: string } {
  const currentTier = world.player.toolTiers[tool];
  if (currentTier >= 5) {
    return { ok: false, message: 'Esta ferramenta já é de Titânio Antigo, o tier máximo!' };
  }
  if (world.player.toolExp[tool] < 100) {
    return {
      ok: false,
      message: `Pratique mais no campo! Experiência atual: ${world.player.toolExp[tool]}% / 100%.`,
    };
  }
  const nextTier = (currentTier + 1) as Exclude<ToolTier, 0>;
  const req = TOOL_UPGRADE_COSTS[nextTier];
  const oreOwned = world.inventory[req.oreId] ?? 0;
  const wood = world.inventory.madeira ?? 0;

  if (world.gold < req.gold || oreOwned < req.oreQty || wood < req.wood) {
    return {
      ok: false,
      message: `Faltam recursos: precisa de ${req.gold} G, ${req.oreQty}x ${ITEMS[req.oreId].shortName} e ${req.wood} Madeiras.`,
    };
  }

  world.gold -= req.gold;
  removeInventory(world, req.oreId, req.oreQty);
  removeInventory(world, 'madeira', req.wood);
  world.player.toolTiers[tool] = nextTier;
  world.player.toolExp[tool] = 0;

  if (tool === 'regador') {
    const bonus = world.upgrades.sprinklerWell ? 20 : 0;
    const capacities: Record<ToolTier, number> = { 0: 20, 1: 30, 2: 45, 3: 60, 4: 80, 5: 100 };
    world.player.maxWaterCan = capacities[nextTier] + bonus;
    world.player.waterCanLevel = world.player.maxWaterCan;
  }

  world.story.chapter = computeStoryChapter(world);
  const toolLabel =
    tool === 'enxada'
      ? 'Enxada'
      : tool === 'picareta'
        ? 'Picareta'
        : tool === 'regador'
          ? 'Regador'
          : tool === 'foice'
            ? 'Foice'
            : 'Machado';
  return {
    ok: true,
    message: `Firmino forjou ${toolLabel} de ${TOOL_TIER_NAMES[nextTier]}! Alcance: ${req.reach} canteiros${nextTier >= 3 ? ' em faixa larga' : ''}!`,
  };
}

export function sellItemDirect(
  world: WorldState,
  itemId: ItemId,
  qty = 1
): { ok: boolean; message: string; earned: number } {
  const def = ITEMS[itemId];
  if (!def || qty <= 0) return { ok: false, message: 'Item inválido.', earned: 0 };
  if ((world.inventory[itemId] ?? 0) < qty) {
    return { ok: false, message: 'Quantidade insuficiente na mochila.', earned: 0 };
  }
  // v0.5.0: preço do dia da cooperativa + qualidade (melhor prato primeiro).
  let earned = 0;
  let bestQuality: QualityTier = 0;
  for (let i = 0; i < qty; i++) {
    const quality = takeBestDishQuality(world, itemId);
    if (quality > bestQuality) bestQuality = quality;
    earned += saleUnitPrice(world, itemId, quality).unitPrice;
    removeInventory(world, itemId, 1);
  }
  world.gold += earned;
  world.totalEarnedAllTime += earned;
  const isSurge = world.surgeItemToday === itemId;
  return {
    ok: true,
    message: isSurge
      ? `Vendeu ${qty}x ${def.name} em ALTA (+35%) por ${earned} G!`
      : bestQuality > 0
        ? `Vendeu ${qty}x ${def.name} (${QUALITY_LABELS[bestQuality]}) por ${earned} G!`
        : `Vendeu ${qty}x ${def.name} por ${earned} G!`,
    earned,
  };
}

export function eatItem(
  world: WorldState,
  itemId: ItemId
): { ok: boolean; message: string; restored: number } {
  const def = ITEMS[itemId];
  if (!def || !def.staminaRestore) {
    return { ok: false, message: 'Este item não pode ser consumido.', restored: 0 };
  }
  const eatQuality = bestDishQuality(world, itemId);
  if (!removeInventory(world, itemId, 1)) {
    return { ok: false, message: 'Você não tem mais este item.', restored: 0 };
  }
  takeBestDishQuality(world, itemId);
  const qualityBonus = eatQuality === 2 ? 25 : eatQuality === 1 ? 12 : 0;
  const cookingBonus =
    (def.category === 'dish' ? (world.skills.culinaria?.level ?? 1) * 2 : 0) + qualityBonus;
  const before = world.player.stamina;
  world.player.stamina = Math.min(
    world.player.maxStamina,
    world.player.stamina + def.staminaRestore + cookingBonus
  );
  const restored = world.player.stamina - before;
  const fatReduce = (def.fatigueRestore ?? 5) + (def.category === 'dish' ? 2 : 0);
  world.player.fatigue = Math.max(0, world.player.fatigue - fatReduce);
  return {
    ok: true,
    message: `Comeu ${def.name}${eatQuality > 0 ? ` (${QUALITY_LABELS[eatQuality]})` : ''} (+${restored} EN, -${fatReduce} Fadiga)!`,
    restored,
  };
}

export function getVillagerLocation(
  world: WorldState,
  vid: VillagerId
): VillagerRoutineLocation {
  if (world.story.spouseId === vid && world.minutes >= 450 && world.minutes < 660) {
    // v0.4.0: de manhã o cônjuge ajuda na fazenda (antes: varanda).
    return { zone: 'farm', x: 9.5, y: 6.2, activity: 'ajudando na lavoura da fazenda', moving: false, interior: null };
  }
  const ctx = {
    day: world.day,
    minutes: world.minutes,
    weather: world.weather,
    season: world.season,
    isFestivalDay: Boolean(getFestivalOn(world.season, world.day)),
    spouseId: world.story.spouseId,
  };
  // v0.3.1: lojista atrás do balcão, hóspedes na pousada, cônjuge em casa à
  // noite — quem está dentro de um prédio some da rua e aparece lá dentro.
  const placement = getVillagerInteriorPlacement(vid, ctx);
  if (placement) {
    return {
      zone: INTERIORS[placement.interior].zone,
      x: placement.x,
      y: placement.y,
      activity: placement.activity,
      moving: false,
      interior: placement.interior,
    };
  }
  return { ...getVillagerRoutineLocation(vid, ctx), interior: null };
}

function findNearbyVillager(world: WorldState, tx: number, ty: number): VillagerId | null {
  for (const vid of VILLAGER_LIST) {
    const pos = getVillagerLocation(world, vid);
    if ((pos.interior ?? null) !== (world.interior ?? null)) continue;
    if (!world.interior && pos.zone !== world.zone) continue;
    const dist = Math.hypot(pos.x - tx, pos.y - ty);
    const distPlayer = Math.hypot(pos.x - world.player.x, pos.y - world.player.y);
    if (dist <= 1.35 || distPlayer <= 1.55) {
      return vid;
    }
  }
  return null;
}

function findNearbyAnimal(world: WorldState, tx: number, ty: number): Animal | null {
  for (const animal of world.animals) {
    if (animal.zone !== world.zone) continue;
    const dist = Math.hypot(animal.x - tx, animal.y - ty);
    const distPlayer = Math.hypot(animal.x - world.player.x, animal.y - world.player.y);
    if (dist <= 1.15 || distPlayer <= 1.35) {
      return animal;
    }
  }
  return null;
}

function shopCounterLabel(world: WorldState, shopId: ShopId): string {
  const shop = SHOPS[shopId];
  const status = getShopStatus(shopId, world.day, world.minutes);
  return `${shop.name} · ${shopHoursLabel(shop)} · ${status.open ? 'Aberto agora' : 'Fechado agora'}`;
}

export function describeFacingTarget(world: WorldState): string | null {
  const { tx, ty } = getFacingTile(world.player.x, world.player.y, world.player.dir);
  const tile = getTileAt(world.zone, tx, ty);

  if (world.interior) {
    const def = INTERIORS[world.interior];
    const vIn = findNearbyVillager(world, tx, ty);
    if (vIn) {
      const vDef = VILLAGERS[vIn];
      const st = world.villagers[vIn];
      const spouseTag = world.story.spouseId === vIn ? ' · ♥ Cônjuge' : '';
      const loc = getVillagerLocation(world, vIn);
      return `${vDef.name} (${vDef.role})${spouseTag} · Amizade ${st.friendship}/600 · ${loc.activity}`;
    }
    const childLoc = getChildLocation(world);
    if (childLoc?.interior === world.interior && Math.hypot(childLoc.x - tx, childLoc.y - ty) <= 1.35) {
      return `${world.story.child!.name} · ${childLoc.activity} · Carinho ${world.story.child!.affection}`;
    }
    const ch = interiorTileAt(def, tx, ty);
    if (ch === 'C') return `${def.name} · Balcão de atendimento · Interaja para falar/comprar`;
    if (FURNITURE_LABELS[ch]) return `${def.name} · ${FURNITURE_LABELS[ch]}`;
    return `${def.name} · ${def.subtitle}`;
  }

  const v = findNearbyVillager(world, tx, ty);
  if (v) {
    const def = VILLAGERS[v];
    const st = world.villagers[v];
    const spouseTag = world.story.spouseId === v ? ' · ♥ Cônjuge' : '';
    const loc = getVillagerLocation(world, v);
    return `${def.name} (${def.role})${spouseTag} · Amizade ${st.friendship}/600 · ${loc.activity}`;
  }

  const childOut = getChildLocation(world);
  if (
    childOut &&
    !childOut.interior &&
    world.zone === 'farm' &&
    Math.hypot(childOut.x - tx, childOut.y - ty) <= 1.35
  ) {
    return `${world.story.child!.name} · ${childOut.activity} · Carinho ${world.story.child!.affection}`;
  }

  const doorInterior = interiorForOutdoorDoor(world.zone, tile, tx, ty);
  if (doorInterior) {
    const def = INTERIORS[doorInterior];
    const status = getInteriorEntryStatus(def, world.day, world.minutes, world.weather);
    return `${def.name} · ${status.open ? 'Entrar' : 'Fechado agora'} · ${status.label}`;
  }

  const a = findNearbyAnimal(world, tx, ty);
  if (a) {
    const status = a.productReady
      ? 'Produto pronto!'
      : a.type === 'dog'
      ? a.pettedToday
        ? 'Feliz'
        : 'Quer carinho'
      : a.type === 'horse'
      ? 'Pressione [H] para montar!'
      : a.fedToday
      ? 'Alimentada'
      : 'Precisa de Ração';
    const quality =
      a.type === 'chicken' || a.type === 'cow' || a.type === 'sheep'
        ? ` · Produto ${ANIMAL_QUALITY_LABELS[a.productQuality ?? animalProductQuality(a, world.skills.pecuaria?.level ?? 1)]}`
        : '';
    return `${a.name} · ♥ ${a.hearts.toFixed(1)}/10 · ${status}${quality}`;
  }

  if (world.zone === 'orchard') {
    const tree = world.orchardTrees.find((t) => Math.hypot(t.x - tx, t.y - ty) <= 1.1);
    if (tree) {
      const fName = ITEMS[tree.fruitItemId].shortName;
      return tree.fruitReady
        ? `${tree.name} · Frutas (${fName}) prontas para colher!`
        : `${tree.name} · Aguardando nova safra (${SEASON_META[tree.season].name})`;
    }
    const gPlot = world.greenhousePlots[plotKey(tx, ty)];
    if (gPlot) {
      if (!world.upgrades.greenhouse) {
        return 'Estufa de Cristal (Trancada) · Restaure com Otávio ou no Armazém!';
      }
      if (gPlot.cropId) {
        const crop = CROPS[gPlot.cropId];
        if (gPlot.mature) return `Estufa: ${crop.name} · Pronta para colher!`;
        return `Estufa: ${crop.name} · Dia ${gPlot.growthDays}/${crop.daysToGrow} · ${gPlot.watered ? 'Regado' : 'Seco'}`;
      }
      return 'Solo da Estufa (Todas as Estações!) · Plante qualquer semente';
    }
  }

  const hive = world.beehives.find((h) => h.zone === world.zone && Math.hypot(h.x - tx, h.y - ty) <= 1.0);
  if (hive) {
    return hive.honeyReady
      ? 'Colmeia · Mel pronto para colher!'
      : 'Colmeia · Abelhas produzindo mel para amanhã';
  }

  if (world.zone === 'mine') {
    const node = world.mineNodes.find((n) => !n.mined && n.x === tx && n.y === ty);
    if (node) {
      const action =
        node.tier === 'treasure'
          ? 'Abra com Mãos/Picareta'
          : node.tier === 'hotspring'
            ? 'Interaja para descansar (+55 EN)'
            : 'Use a Picareta [3]';
      return `${MINE_NODE_LABELS[node.tier]} (Andar ${world.mineFloor}/30) · ${action}`;
    }
    if (tile === 'water') {
      return world.mineFloor === 20
        ? 'Lago Subterrâneo · Pesque com a Vara [7] — o Bagre de Cristal vive aqui!'
        : 'Poço de Cristal da Mina · Pesque com a Vara [7]';
    }
  }

  if (world.zone === 'farm') {
    const plot = world.plots[plotKey(tx, ty)];
    if (plot) {
      if (plot.cropId) {
        const crop = CROPS[plot.cropId];
        const fertTag = plot.fertilized ? ' ★ Adubado' : '';
        if (plot.wilted) return `${crop.name} (Murcha · corte com Foice)`;
        if (plot.mature) return `${crop.name}${fertTag} · Pronta para colher!`;
        return `${crop.name}${fertTag} · Dia ${plot.growthDays}/${crop.daysToGrow} · ${plot.watered ? 'Regado' : 'Seco'}`;
      }
      if (plot.stone) return 'Pedra no campo · Quebre com a Picareta [3] (+Pedra)';
      if (plot.branch) return 'Galho seco · Corte com o Machado [6] (+Madeira)';
      if (plot.weed) return 'Mato alto · Limpe com Foice';
      if (plot.tilled) {
        const fertTag = plot.fertilized ? ' ★ Adubado' : '';
        return plot.watered
          ? `Solo arado e regado${fertTag} · Pronto para semente`
          : `Solo arado${fertTag} · Plante semente, adube ou regue`;
      }
    }
  }

  if (tile === 'house_door') return `Casa da Fazenda · TV, Cozinha (${RECIPES.length} receitas), Espelho, Diário e Dormir`;
  if (tile === 'workshop_bench') return 'Oficina Artesanal [G] · Queijo, Maionese, Geleia, Fio de Lã e Fornalha';
  if (tile === 'mailbox') return `Caixa de Correio · ${world.mailbox.filter((m) => !m.read).length} não lidas`;
  if (tile === 'shipping_bin') return 'Caixa de Envio da Cooperativa · Preço do dia ao dormir (quadro de demanda nas Missões)';
  if (tile === 'well') return 'Poço da Fazenda · Encha o Regador [3]';
  if (tile === 'quest_board' || tile === 'farm_board') return 'Quadro de Missões · 30 Missões e Pedidos Diários';
  if (tile === 'shop_counter') return shopCounterLabel(world, 'armazem');
  if (tile === 'forge_counter') return `${shopCounterLabel(world, 'forja')} · 5 ferramentas até Titânio Antigo`;
  if (tile === 'museum_counter') return `${shopCounterLabel(world, 'biblioteca')} · Acervo ${world.museumDonated.length}/${MUSEUM_DONATABLE_ITEMS.length}`;
  if (tile === 'carpenter_counter') return `${shopCounterLabel(world, 'carpintaria')} · Obras e Estufa`;
  if (tile === 'sprite_hut') return 'Casa dos Aprendizes · Contrate ajuda rural na fazenda!';
  if (tile === 'mine_ladder') {
    const info = mineFloorInfo(world.mineFloor);
    return `Escada/Elevador da Mina · Andar ${world.mineFloor}/30 (${info.name}) · Interaja para viajar`;
  }
  if (tile === 'hotspring') return 'Fonte Termal · Restaura +35 EN e reduz Fadiga';
  if (tile === 'goddess_shrine') return 'Fonte Cristalina · Leve uma flor ou colheita para Clara';

  return null;
}


/** Conversa/presente com um morador (vale na rua e dentro dos interiores). */
function interactWithVillager(
  world: WorldState,
  nearbyVillager: VillagerId,
  activeEntry: HotbarEntry
): ActionFeedback {
  const vPos = getVillagerLocation(world, nearbyVillager);
  const giftItem =
    activeEntry.kind === 'item' &&
    ITEMS[activeEntry.id].category !== 'seed' &&
    activeEntry.id !== 'adubo'
      ? activeEntry.id
      : null;

  if (giftItem) {
    const res = giftToVillager(world, nearbyVillager, giftItem);
    if (res.triggeredCutsceneId) {
      return {
        ok: true,
        sound: 'fanfare',
        particle: { kind: 'heart', tileX: vPos.x, tileY: vPos.y },
        triggerCutsceneId: res.triggeredCutsceneId,
      };
    }
    return {
      ok: res.ok,
      sound: res.ok ? 'pet' : 'error',
      particle: res.ok ? { kind: 'heart', tileX: vPos.x, tileY: vPos.y } : undefined,
      openModal: {
        type: 'dialogue',
        villagerId: nearbyVillager,
        text: res.text,
        reaction: res.reaction,
        mood: res.reaction === 'love' ? 'blush' : res.reaction === 'like' ? 'happy' : 'neutral',
      },
    };
  }

  const talk = talkToVillager(world, nearbyVillager);
  if (talk.triggeredCutsceneId) {
    return {
      ok: true,
      sound: 'pet',
      particle: { kind: 'heart', tileX: vPos.x, tileY: vPos.y },
      triggerCutsceneId: talk.triggeredCutsceneId,
    };
  }
  return {
    ok: true,
    sound: 'talk',
    particle: talk.gainedFriendship > 0 ? { kind: 'heart', tileX: vPos.x, tileY: vPos.y } : undefined,
    openModal: {
      type: 'dialogue',
      villagerId: nearbyVillager,
      text: talk.text,
      mood: getFestivalOn(world.season, world.day) || world.story.spouseId === nearbyVillager ? 'happy' : 'neutral',
    },
  };
}

/** Carinho no filho (v0.4.0): em casa ou brincando no quintal. */
function interactWithChild(world: WorldState, tx: number, ty: number): ActionFeedback | null {
  const loc = getChildLocation(world);
  if (!loc || !world.story.child) return null;
  if ((loc.interior ?? null) !== (world.interior ?? null)) return null;
  if (!world.interior && world.zone !== 'farm') return null;
  if (Math.hypot(loc.x - tx, loc.y - ty) > 1.5 && Math.hypot(loc.x - world.player.x, loc.y - world.player.y) > 1.7) {
    return null;
  }
  world.story.child.affection += 1;
  return {
    ok: true,
    sound: 'pet',
    message: childDialogue(world),
    particle: { kind: 'heart', tileX: loc.x, tileY: loc.y },
  };
}

/** Ação dentro de um interior caminhável (v0.3.1): balcão, cama, fogão, TV... */
function performInteriorAction(
  world: WorldState,
  activeEntry: HotbarEntry,
  tx: number,
  ty: number
): ActionFeedback {
  const interiorId = world.interior!;
  const def = INTERIORS[interiorId];

  const childRes = interactWithChild(world, tx, ty);
  if (childRes) return childRes;

  const ch = interiorTileAt(def, tx, ty);
  // Balcão tem prioridade sobre o lojista atrás dele (senão nunca abre a
  // loja); com presente na mão, a ação vai para a pessoa.
  const holdingGift =
    activeEntry.kind === 'item' &&
    ITEMS[activeEntry.id].category !== 'seed' &&
    activeEntry.id !== 'adubo';
  const nearbyVillager = findNearbyVillager(world, tx, ty);
  if (nearbyVillager && (ch !== 'C' || holdingGift)) {
    return interactWithVillager(world, nearbyVillager, activeEntry);
  }

  if (ch === 'D') {
    const res = exitInterior(world);
    return { ok: res.ok, sound: 'talk', message: res.message };
  }

  if (ch === 'C') {
    switch (interiorId) {
      case 'armazem':
        return { ok: true, sound: 'coin', openModal: { type: 'shop', initialTab: 'buy' } };
      case 'forja':
        return { ok: true, sound: 'coin', openModal: { type: 'shop', initialTab: 'forge' } };
      case 'carpintaria':
        return { ok: true, sound: 'coin', openModal: { type: 'shop', initialTab: 'upgrades' } };
      case 'biblioteca':
        return { ok: true, sound: 'mail', openModal: { type: 'museum' } };
      case 'clinica': {
        if (world.player.stamina >= world.player.maxStamina && world.player.fatigue <= 0) {
          return {
            ok: true,
            sound: 'talk',
            message: 'Helena sorri: “Você está ótimo! Continue se alimentando bem e dormindo cedo.”',
          };
        }
        if (world.gold < 50) {
          return { ok: false, sound: 'error', message: 'A consulta custa 50 G. Helena sugere descansar no leito, que é de graça.' };
        }
        world.gold -= 50;
        world.player.stamina = world.player.maxStamina;
        world.player.fatigue = 0;
        world.minutes = Math.min(1380, world.minutes + 20);
        return {
          ok: true,
          sound: 'quest',
          message: 'Consulta com a Helena: energia restaurada e fadiga zerada! (-50 G)',
          particle: { kind: 'sparkle', tileX: tx, tileY: ty, color: '#8ef5d0' },
        };
      }
      case 'pousada': {
        if (world.player.stamina >= world.player.maxStamina && world.player.fatigue <= 0) {
          return { ok: true, sound: 'talk', message: 'Ana Clara: “Senta um pouco, toma um chimarrão. A casa é sua!”' };
        }
        if (world.gold < 60) {
          return { ok: false, sound: 'error', message: 'A refeição da pousada custa 60 G. Sente-se numa mesa para descansar de graça.' };
        }
        world.gold -= 60;
        world.player.stamina = Math.min(world.player.maxStamina, world.player.stamina + 45);
        world.player.fatigue = Math.max(0, world.player.fatigue - 25);
        world.minutes = Math.min(1380, world.minutes + 20);
        return {
          ok: true,
          sound: 'eat',
          message: 'Refeição caseira da Ana Clara: +45 EN e -25 Fadiga! (-60 G)',
          particle: { kind: 'steam', tileX: tx, tileY: ty },
        };
      }
      case 'barraca_praia': {
        if (world.gold < 90) {
          return { ok: false, sound: 'error', message: 'O peixe grelhado do Caio custa 90 G.' };
        }
        world.gold -= 90;
        addInventory(world, 'peixe_grelhado', 1);
        return {
          ok: true,
          sound: 'coin',
          message: 'Caio serviu 1x Peixe Grelhado fresquinho da Praia do Rio Claro! (-90 G)',
          particle: { kind: 'steam', tileX: tx, tileY: ty },
        };
      }
      default:
        break;
    }
  }

  if (ch === 'B' && interiorId === 'casa_fazenda') {
    return { ok: true, sound: 'sleep', openModal: { type: 'sleep_confirm' } };
  }
  if (ch === 'K' && interiorId === 'casa_fazenda') {
    return { ok: true, sound: 'cook', openModal: { type: 'house_menu', initialTab: 'kitchen' } };
  }
  if (ch === 'V' && interiorId === 'casa_fazenda') {
    return { ok: true, sound: 'talk', openModal: { type: 'house_menu', initialTab: 'tv' } };
  }
  if ((ch === 'X' || ch === 'T') && interiorId === 'casa_fazenda') {
    return { ok: true, sound: 'mail', openModal: { type: 'house_menu', initialTab: 'diary' } };
  }
  if (ch === 'M' && interiorId === 'biblioteca') {
    return { ok: true, sound: 'mail', openModal: { type: 'museum' } };
  }
  if (ch === 'F' && interiorId === 'forja') {
    return { ok: true, sound: 'mine', openModal: { type: 'shop', initialTab: 'forge' } };
  }
  if (ch === 'W' && interiorId === 'carpintaria') {
    return { ok: true, sound: 'craft', openModal: { type: 'shop', initialTab: 'upgrades' } };
  }

  if (ch === 'O' || ch === 'H' || ch === 'T' || ch === 'N' || ch === 'G') {
    const restored = Math.min(world.player.maxStamina - world.player.stamina, 10);
    world.player.stamina = Math.min(world.player.maxStamina, world.player.stamina + 10);
    world.player.fatigue = Math.max(0, world.player.fatigue - 5);
    world.minutes = Math.min(1380, world.minutes + 10);
    return {
      ok: true,
      sound: 'talk',
      message:
        restored > 0
          ? `Você descansou um pouco em ${def.name}. (+${restored} EN)`
          : `Um momento de calma em ${def.name}. O vale espera lá fora.`,
    };
  }

  const flavor: Record<string, string> = {
    S: 'Prateleiras bem organizadas, com cheiro de madeira e papel.',
    L: 'Livros sobre o vale, sementes crioulas e histórias de família.',
    A: 'Caixas e barris etiquetados com capricho.',
    P: 'Uma planta verdinha, regada com carinho.',
    K: 'O fogão está quentinho e cheira a comida boa.',
    F: 'A fornalha crepita, pronta para o próximo trabalho.',
    W: 'Ferramentas alinhadas e madeira cheirando a pinho.',
    M: 'A vitrine guarda tesouros doados pela comunidade.',
    '#': 'Parede firme, pintada com capricho.',
  };
  return {
    ok: true,
    sound: 'talk',
    message: flavor[ch] ?? `${def.name} · ${def.subtitle}. Ande até a porta para sair.`,
  };
}

export function performAction(
  world: WorldState,
  activeEntry: HotbarEntry,
  targetOverride?: { tx: number; ty: number },
  rng: () => number = Math.random,
  opts?: { skipMinigame?: boolean }
): ActionFeedback {
  const { tx, ty } = targetOverride ?? getFacingTile(world.player.x, world.player.y, world.player.dir);
  const tile = getTileAt(world.zone, tx, ty);

  // 0. Dentro de um interior caminhável (v0.3.1)
  if (world.interior) {
    return performInteriorAction(world, activeEntry, tx, ty);
  }

  // 1. Porta/parede de prédio: entra no interior caminhável (v0.3.1).
  //    Casa, lojas, clínica, pousada e barraca agora são lugares de verdade;
  //    o balcão lá dentro abre as mesmas janelas de antes.
  const doorInterior = interiorForOutdoorDoor(world.zone, tile, tx, ty);
  if (doorInterior) {
    const res = enterInterior(world, doorInterior);
    return {
      ok: res.ok,
      sound: res.ok ? 'talk' : 'error',
      message: res.message,
      enteredInterior: res.ok ? doorInterior : undefined,
    };
  }

  // 1a. Artisan Workshop Bench
  if (tile === 'workshop_bench') {
    return {
      ok: true,
      sound: 'craft',
      openModal: { type: 'workshop' },
    };
  }

  // 1b. Mailbox
  if (tile === 'mailbox') {
    return {
      ok: true,
      sound: 'mail',
      openModal: { type: 'mailbox' },
    };
  }

  // 1c. Quadro de missões (ou quadro da festa em dia de festival na vila)
  if (tile === 'quest_board' || tile === 'farm_board') {
    const todayFestival = getFestivalOn(world.season, world.day);
    if (
      tile === 'quest_board' &&
      todayFestival &&
      !(world.story.festivalAttendedKeys ?? []).includes(festivalKey(todayFestival, world.year))
    ) {
      return {
        ok: true,
        sound: 'fanfare',
        openModal: { type: 'festival' },
      };
    }
    return {
      ok: true,
      sound: 'mail',
      openModal: { type: 'quests' },
    };
  }

  // 1f. Aprendizes da Cooperativa Forest Hut
  if (tile === 'sprite_hut') {
    world.sprites.met = true;
    const teaTrigger =
      world.season === 'primavera' ||
      (activeEntry.kind === 'item' && (activeEntry.id === 'cha_mel' || activeEntry.id === 'flor_lua'));
    const teaSec = teaTrigger ? unlockSecret(world, 'sprite_tea_party') : null;
    if (!world.story.seenCutscenes.includes('sprites_meeting')) {
      return {
        ok: true,
        sound: teaSec?.unlocked ? 'secret_chime' : 'fanfare',
        secretUnlocked: teaSec?.unlocked ? 'sprite_tea_party' : undefined,
        message: teaSec?.unlocked ? teaSec.message : undefined,
        triggerCutsceneId: 'sprites_meeting',
      };
    }
    return {
      ok: true,
      sound: teaSec?.unlocked ? 'secret_chime' : 'quest',
      secretUnlocked: teaSec?.unlocked ? 'sprite_tea_party' : undefined,
      message: teaSec?.unlocked ? teaSec.message : undefined,
      openModal: { type: 'sprites' },
    };
  }

  // 1g. Escada/elevador da Mina (v0.5.0: 30 andares, marcos a cada 5)
  if (tile === 'mine_ladder') {
    return {
      ok: true,
      sound: 'mine',
      openModal: { type: 'mine_elevator' },
      particle: { kind: 'sparkle', tileX: tx, tileY: ty, color: '#9cf5ff' },
    };
  }

  // 1h. Goddess Shrine Offering
  if (tile === 'goddess_shrine') {
    const offerItem =
      activeEntry.kind === 'item' &&
      (ITEMS[activeEntry.id].category === 'crop' ||
        ITEMS[activeEntry.id].category === 'forage' ||
        ITEMS[activeEntry.id].category === 'fruit')
        ? activeEntry.id
        : null;
    if (offerItem && removeInventory(world, offerItem, 1)) {
      world.stats.totalGoddessOfferings += 1;
      world.player.stamina = Math.min(world.player.maxStamina, world.player.stamina + 45);
      world.player.fatigue = Math.max(0, world.player.fatigue - 35);
      let berryMsg = '';
      if (world.stats.totalGoddessOfferings >= 3) {
        const pb = awardPowerBerry(world, 'goddess_gift');
        if (pb.awarded) berryMsg = ' Clara lhe presenteou com uma FRUTA DO PODER rara (+15 EN Máx)!';
      }
      return {
        ok: true,
        message: `Clara agradeceu seu(a) ${ITEMS[offerItem].shortName} e serviu água da Fonte! (+45 EN, -35 Fadiga)${berryMsg}`,
        sound: berryMsg ? 'fanfare' : 'quest',
        particle: { kind: 'sparkle', tileX: tx, tileY: ty, color: '#8ef5d0' },
      };
    }
    return {
      ok: false,
      message: 'Segure uma flor, fruta ou colheita [6] para levar à Fonte Cristalina da Clara!',
      sound: 'talk',
    };
  }

  // 3. Hot Spring
  if (tile === 'hotspring') {
    const restored = Math.min(world.player.maxStamina - world.player.stamina, 35);
    const fatCleared = Math.min(world.player.fatigue, 35);
    world.player.stamina = Math.min(world.player.maxStamina, world.player.stamina + 35);
    world.player.fatigue = Math.max(0, world.player.fatigue - 35);
    world.minutes = Math.min(1380, world.minutes + 25);
    return {
      ok: true,
      message:
        restored > 0 || fatCleared > 0
          ? `Banho na Fonte Termal! (+${restored} EN, -${fatCleared} Fadiga)`
          : 'A água quentinha da Fonte Termal relaxa o corpo e a mente!',
      sound: 'splash',
      particle: { kind: 'steam', tileX: tx, tileY: ty },
    };
  }

  // 3b. Farm Well (+ Secret Treasure on 3rd inspection!)
  if (tile === 'well') {
    world.player.waterCanLevel = waterRefillAmount(world);
    world.player.actionAnimTimer = 0.25;
    world.player.actionTool = 'regador';
    world.wellInspectCount = (world.wellInspectCount ?? 0) + 1;
    let wellSecMsg = '';
    let secretUnlocked: string | undefined;
    if (world.wellInspectCount >= 3) {
      const sec = unlockSecret(world, 'chimney_treasure');
      if (sec?.unlocked) {
        wellSecMsg = ` ${sec.message}`;
        secretUnlocked = 'chimney_treasure';
      }
    }
    return {
      ok: true,
      secretUnlocked,
      message: `${world.player.waterCanLevel < world.player.maxWaterCan ? 'Poço baixo na seca: regador só até a metade' : 'Regador cheio no Poço da Fazenda'}! (${world.player.waterCanLevel}/${world.player.maxWaterCan})${wellSecMsg}`,
      sound: secretUnlocked ? 'secret_chime' : 'water',
      particle: { kind: secretUnlocked ? 'sparkle' : 'water', tileX: tx, tileY: ty },
    };
  }

  // 4. Shipping Bin
  if (tile === 'shipping_bin') {
    const itemToShip: ItemId | null =
      activeEntry.kind === 'item' ? activeEntry.id : world.player.heldItem;
    if (
      itemToShip &&
      ITEMS[itemToShip].category !== 'seed' &&
      ITEMS[itemToShip].category !== 'supply'
    ) {
      const shipQuality = bestDishQuality(world, itemToShip);
      if (removeInventory(world, itemToShip, 1)) {
        takeBestDishQuality(world, itemToShip);
        recordShippedDishQuality(world, itemToShip, shipQuality);
        world.shippedToday[itemToShip] = (world.shippedToday[itemToShip] ?? 0) + 1;
        const def = ITEMS[itemToShip];
        const isSurge = world.surgeItemToday === itemToShip;
        const est = saleUnitPrice(world, itemToShip, shipQuality).unitPrice;
        return {
          ok: true,
          message: isSurge
            ? `Enviado ${def.name} em ALTA (+35% = ${est} G ao dormir)!`
            : shipQuality > 0
              ? `Enviado ${def.name} (${QUALITY_LABELS[shipQuality]} = ${est} G ao dormir)!`
              : `Enviado ${def.name} (${est} G ao dormir, preço do dia da cooperativa)!`,
          sound: 'ship',
          particle: { kind: 'coin', tileX: tx, tileY: ty },
        };
      }
    }
    return {
      ok: false,
      message: 'Segure uma colheita, fruta, queijo, mel, minério, prato ou peixe para enviar!',
      sound: 'error',
    };
  }

  // 4c. Filho brincando no quintal (v0.4.0)
  const childRes = interactWithChild(world, tx, ty);
  if (childRes) return childRes;

  // 5. Villager Interaction
  const nearbyVillager = findNearbyVillager(world, tx, ty);
  if (nearbyVillager) {
    return interactWithVillager(world, nearbyVillager, activeEntry);
  }

  // 5b. Orchard Trees & Beehives harvesting
  if (world.zone === 'orchard') {
    const tree = world.orchardTrees.find((t) => Math.hypot(t.x - tx, t.y - ty) <= 1.15);
    if (tree) {
      if (tree.fruitReady) {
        tree.fruitReady = false;
        addInventory(world, tree.fruitItemId, 2);
        grantSkillXp(world, 'lavoura', 12);
        let berryMsg = '';
        let secretUnlocked: string | undefined;
        if (rng() < 0.2) {
          const pb = awardPowerBerry(world, 'orchard_harvest');
          if (pb.awarded) berryMsg = ' + FRUTA DO PODER (+15 EN Máx)!';
        }
        if (tree.fruitItemId === 'maca') {
          const sec = unlockSecret(world, 'orchard_golden_apple');
          if (sec?.unlocked) {
            berryMsg += ` ${sec.message}`;
            secretUnlocked = 'orchard_golden_apple';
          }
        }
        return {
          ok: true,
          secretUnlocked,
          message: `Colheu 2x ${ITEMS[tree.fruitItemId].name} frescas da ${tree.name}!${berryMsg}`,
          sound: secretUnlocked ? 'secret_chime' : berryMsg ? 'fanfare' : 'harvest',
          particle: {
            kind: 'sparkle',
            tileX: tree.x,
            tileY: tree.y,
            color: ITEMS[tree.fruitItemId].color,
          },
        };
      }
      return {
        ok: false,
        message: `${tree.name}: novas frutas crescem com o tempo no pomar!`,
        sound: 'talk',
      };
    }
  }

  const hive = world.beehives.find((h) => h.zone === world.zone && Math.hypot(h.x - tx, h.y - ty) <= 1.05);
  if (hive) {
    if (hive.honeyReady) {
      hive.honeyReady = false;
      const floral = hive.floralBonus || world.upgrades.apiary || (world.skills.lavoura?.level ?? 1) >= 4;
      const honeyId: ItemId = floral ? 'mel_floral' : 'mel_puro';
      addInventory(world, honeyId, 1);
      grantSkillXp(world, 'lavoura', 10);
      return {
        ok: true,
        message: `Colheu ${ITEMS[honeyId].name} da Colmeia!`,
        sound: 'harvest',
        particle: { kind: 'sparkle', tileX: hive.x, tileY: hive.y, color: '#f5be3e' },
      };
    }
    return {
      ok: false,
      message: 'As abelhas estão trabalhando! Volte amanhã para colher mel.',
      sound: 'talk',
    };
  }

  // 6. Pick up ground forageables
  const groundIdx = world.groundItems.findIndex(
    (g) => g.zone === world.zone && Math.hypot(g.x - tx, g.y - ty) <= 0.95
  );
  if (groundIdx !== -1 && activeEntry.kind === 'tool' && activeEntry.id === 'mao') {
    const picked = world.groundItems.splice(groundIdx, 1)[0];
    addInventory(world, picked.itemId, 1);
    let berryMsg = '';
    if (picked.itemId === 'trufa_negra') {
      const pb = awardPowerBerry(world, 'orchard_harvest');
      if (pb.awarded) berryMsg = ' + FRUTA DO PODER encontrada (+15 EN Máx)!';
    }
    return {
      ok: true,
      message: `Pegou ${ITEMS[picked.itemId].name}!${berryMsg}`,
      sound: berryMsg ? 'fanfare' : 'harvest',
      particle: { kind: 'sparkle', tileX: picked.x, tileY: picked.y },
    };
  }

  // 6b. Veios, baús e fonte da Mina (v0.5.0: picareta separada, 30 andares)
  if (world.zone === 'mine') {
    const node = world.mineNodes.find((n) => !n.mined && Math.hypot(n.x - tx, n.y - ty) <= 0.85);
    if (node) {
      if (node.tier === 'hotspring') {
        const res = restAtMineHotspring(world);
        return {
          ok: res.ok,
          message: res.message,
          sound: res.ok ? 'splash' : 'error',
          particle: { kind: 'steam', tileX: node.x, tileY: node.y },
        };
      }
      if (node.tier === 'treasure') {
        node.mined = true;
        const isAncient = world.mineFloor === 25;
        const gold = isAncient ? 1500 : 500 + Math.floor(rng() * 500);
        world.gold += gold;
        world.totalEarnedAllTime += gold;
        const loot: ItemId = isAncient ? 'cristal_lunar' : rng() < 0.5 ? 'rubi_vale' : 'diamante';
        addInventory(world, loot, 1);
        grantSkillXp(world, 'mineracao', 25);
        return {
          ok: true,
          message: isAncient
            ? `Baú da Câmara Antiga aberto! +${gold} G e 1x ${ITEMS[loot].name}!`
            : `Baú dos garimpeiros aberto! +${gold} G e 1x ${ITEMS[loot].name}!`,
          sound: 'fanfare',
          particle: { kind: 'sparkle', tileX: node.x, tileY: node.y, color: '#ffd166' },
        };
      }
      if (activeEntry.kind === 'tool' && activeEntry.id === 'picareta') {
        const tier = world.player.toolTiers.picareta;
        // Picareta Prata+ quebra também os veios vizinhos da área de efeito.
        const area = getToolAreaTiles(tx, ty, world.player.dir, tier);
        const targets =
          tier >= 2
            ? world.mineNodes.filter(
                (n) =>
                  !n.mined &&
                  n.tier !== 'treasure' &&
                  n.tier !== 'hotspring' &&
                  area.some((t) => t.tx === n.x && t.ty === n.y)
              )
            : [node];
        const { fainted } = applyEffort(
          world,
          mineEffortCost(world.mineFloor) + Math.max(0, targets.length - 1) * 3
        );
        world.player.actionAnimTimer = 0.28;
        world.player.actionTool = 'picareta';
        world.player.toolExp.picareta = Math.min(100, world.player.toolExp.picareta + 7 * targets.length);
        if (fainted) {
          return { ok: false, fainted: true, message: 'Você desmaiou na Mina!', sound: 'error' };
        }
        const drops: string[] = [];
        for (const target of targets) {
          target.mined = true;
          world.stats.totalOresMined += 1;
          const drop = rollMineDrop(target.tier, world.mineFloor, rng);
          const bonusChance = (world.skills.mineracao?.level ?? 1) * 0.06;
          const qty = rng() < bonusChance ? 2 : 1;
          addInventory(world, drop, qty);
          drops.push(qty > 1 ? `2x ${ITEMS[drop].name}` : ITEMS[drop].name);
          grantSkillXp(
            world,
            'mineracao',
            target.tier === 'crystal' || target.tier === 'titanium'
              ? 34
              : target.tier === 'mithril'
                ? 28
                : target.tier === 'gem'
                  ? 22
                  : 14
          );
        }
        world.story.chapter = computeStoryChapter(world);
        return {
          ok: true,
          message:
            targets.length > 1
              ? `Picareta em área! Minerou ${drops.join(' + ')}!`
              : `Minerou ${drops[0]}!`,
          sound: node.tier === 'mithril' || node.tier === 'crystal' ? 'fanfare' : 'mine',
          particle: { kind: 'ore', tileX: node.x, tileY: node.y, color: '#ffd166' },
        };
      }
      return {
        ok: false,
        message: 'Use a Picareta [3] para minerar este veio! (A enxada agora é só da lavoura)',
        sound: 'error',
      };
    }
  }

  // 7. Animal Interaction
  const animal = findNearbyAnimal(world, tx, ty);
  if (animal) {
    if (activeEntry.kind === 'item' && activeEntry.id === 'racao') {
      if (animal.type === 'dog' || animal.type === 'horse') {
        animal.heartBubbleTimer = 1.6;
        animal.hearts = Math.min(10, Number((animal.hearts + 0.3).toFixed(2)));
        return {
          ok: true,
          message:
            animal.type === 'horse'
              ? `${animal.name} relinchou feliz! Pressione [H] para cavalgar!`
              : `${animal.name} abanou o rabo feliz!`,
          sound: 'pet',
          particle: { kind: 'heart', tileX: animal.x, tileY: animal.y },
        };
      }
      if (!animal.fedToday && removeInventory(world, 'racao', 1)) {
        animal.fedToday = true;
        animal.hearts = Math.min(10, Number((animal.hearts + 0.4).toFixed(2)));
        animal.heartBubbleTimer = 1.6;
        grantSkillXp(world, 'pecuaria', 8);
        return {
          ok: true,
          message: `Alimentou ${animal.name}! Produzirá amanhã (qualidade ${ANIMAL_QUALITY_LABELS[animalProductQuality(animal, world.skills.pecuaria?.level ?? 1)]}).`,
          sound: 'pet',
          particle: { kind: 'heart', tileX: animal.x, tileY: animal.y },
        };
      }
      return {
        ok: false,
        message: `${animal.name} já comeu hoje!`,
        sound: 'talk',
      };
    }

    // v0.5.0: produto com qualidade normal/boa/ouro pelo afeto.
    if (
      (animal.type === 'sheep' || animal.type === 'cow' || animal.type === 'chicken') &&
      animal.productReady
    ) {
      animal.productReady = false;
      animal.pettedToday = true;
      animal.heartBubbleTimer = 1.6;
      const quality =
        animal.productQuality ??
        animalProductQuality(animal, world.skills.pecuaria?.level ?? 1);
      animal.productQuality = undefined;
      const item = animalProductItem(animal, quality)!;
      addInventory(world, item, 1);
      grantSkillXp(world, 'pecuaria', quality === 2 ? 20 : quality === 1 ? 16 : 12);
      const verb =
        animal.type === 'sheep' ? 'Tosquiou' : animal.type === 'cow' ? 'Ordenhou' : 'Pegou o ovo de';
      return {
        ok: true,
        message:
          quality === 2
            ? `Maravilha! ${verb} ${animal.name}: ${ITEMS[item].name}! Afeto alto rende ouro!`
            : quality === 1
              ? `${verb} ${animal.name}: ${ITEMS[item].name}! Continue cuidando para chegar ao Ouro ★★.`
              : `${verb} ${animal.name}: ${ITEMS[item].name}. Alimente, acaricie e converse todo dia para melhorar a qualidade!`,
        sound: animal.type === 'sheep' ? 'shear' : 'harvest',
        particle: { kind: 'sparkle', tileX: animal.x, tileY: animal.y },
      };
    }

    let talkedNow = false;
    if (!animal.pettedToday) {
      animal.pettedToday = true;
      animal.hearts = Math.min(10, Number((animal.hearts + 0.35).toFixed(2)));
      grantSkillXp(world, 'pecuaria', 6);
    } else if (!animal.talkedToday) {
      // v0.5.0: segundo toque no dia = conversar (afeto extra, 1x/dia).
      animal.talkedToday = true;
      talkedNow = true;
      animal.hearts = Math.min(10, Number((animal.hearts + 0.15).toFixed(2)));
      grantSkillXp(world, 'pecuaria', 4);
    }
    animal.heartBubbleTimer = 1.6;
    let morningSecretMsg = '';
    let secretUnlocked: string | undefined;
    if ((animal.type === 'dog' || animal.type === 'chicken') && world.minutes <= 430) {
      const sec = unlockSecret(world, 'golden_chicken_whisper');
      if (sec?.unlocked) {
        morningSecretMsg = ` ${sec.message}`;
        secretUnlocked = 'golden_chicken_whisper';
      }
    }
    const voiceSound =
      secretUnlocked
        ? 'secret_chime'
        : animal.type === 'dog'
          ? 'dog_bark'
          : animal.type === 'horse'
            ? 'horse_neigh'
            : animal.type === 'cow'
              ? 'cow_voice'
              : animal.type === 'sheep'
                ? 'sheep_voice'
                : 'chicken_voice';
    return {
      ok: true,
      secretUnlocked,
      message:
        (talkedNow
          ? `Você conversou com ${animal.name} (♥ ${animal.hearts.toFixed(1)}/10). Afeto sobe a qualidade do produto!`
          : animal.type === 'dog'
          ? `${animal.name} adorou o carinho!`
          : animal.type === 'horse'
          ? `${animal.name} está pronto! Pressione [H] para montar!`
          : animal.fedToday
          ? `${animal.name} está feliz e bem alimentada!`
          : `${animal.name} adorou o carinho! (Lembre-se de dar Ração hoje)`) + morningSecretMsg,
      sound: voiceSound,
      particle: { kind: secretUnlocked ? 'sparkle' : 'heart', tileX: animal.x, tileY: animal.y },
    };
  }

  // 8. Watering Can Refill, Kappa Offering, or Fishing at Water
  if (tile === 'water') {
    if (
      world.zone === 'lake' &&
      activeEntry.kind === 'item' &&
      (activeEntry.id === 'nabo' ||
        activeEntry.id === 'repolho' ||
        activeEntry.id === 'erva_azul' ||
        activeEntry.id === 'melancia' ||
        activeEntry.id === 'pimentao' ||
        activeEntry.id === 'flor_lua')
    ) {
      if (removeInventory(world, activeEntry.id, 1)) {
        const sec = unlockSecret(world, 'kappa_lake');
        return {
          ok: true,
          secretUnlocked: sec?.unlocked ? 'kappa_lake' : undefined,
          message: sec?.unlocked
            ? sec.message
            : 'A Lontra Dourada apareceu nas águas do Lago, pegou seu petisco e mergulhou feliz!',
          sound: sec?.unlocked ? 'secret_chime' : 'splash',
          particle: { kind: 'sparkle', tileX: tx, tileY: ty, color: '#58e887' },
        };
      }
    }
    if (activeEntry.kind === 'tool' && activeEntry.id === 'regador') {
      world.player.waterCanLevel = waterRefillAmount(world);
      world.player.actionAnimTimer = 0.25;
      world.player.actionTool = 'regador';
      return {
        ok: true,
        message: `${world.player.waterCanLevel < world.player.maxWaterCan ? 'Rio baixo na seca: regador só até a metade' : 'Regador cheio'}! (${world.player.waterCanLevel}/${world.player.maxWaterCan})`,
        sound: 'water',
        particle: { kind: 'water', tileX: tx, tileY: ty },
      };
    }
    if (activeEntry.kind === 'tool' && activeEntry.id === 'vara') {
      if (world.settings.fishingMinigame && !opts?.skipMinigame) {
        return {
          ok: true,
          sound: 'fish_bite',
          startFishing: { zone: world.zone, tx, ty },
        };
      }
      const roll = rng();
      const catchChance = world.weather === 'chuvoso' ? 0.88 : 0.78;
      const quality: 'miss' | 'good' | 'perfect' =
        roll < 0.22 ? 'perfect' : roll < catchChance ? 'good' : 'miss';
      return resolveFishingCatch(world, world.zone, quality, rng);
    }
  }

  // 9. Farm & Crystal Greenhouse Plot Interactions
  const isGreenhouse = world.zone === 'orchard';
  const activePlots = isGreenhouse ? world.greenhousePlots : world.plots;
  if (world.zone === 'farm' || isGreenhouse) {
    const plot = activePlots[plotKey(tx, ty)];
    if (plot) {
      if (isGreenhouse && !world.upgrades.greenhouse) {
        return {
          ok: false,
          message: 'A Estufa de Cristal precisa ser restaurada! Fale com Otávio no Pomar ou abra o Armazém.',
          sound: 'error',
        };
      }

      // Harvest mature crop
      if (plot.cropId && plot.mature && !plot.wilted) {
        const crop = CROPS[plot.cropId];
        const giantChance =
          (plot.fertilized ? 0.16 : 0.04) + (world.skills.lavoura?.level ?? 1) * 0.015;
        const isGiant = rng() < giantChance;
        const yieldQty = isGiant ? 3 : plot.fertilized ? 2 : 1;
        addInventory(world, crop.id, yieldQty);
        world.totalHarvested += yieldQty;
        grantSkillXp(world, 'lavoura', isGiant ? 26 : 14);
        world.story.chapter = computeStoryChapter(world);
        if (crop.regrowDays) {
          plot.mature = false;
          plot.growthDays = Math.max(0, crop.daysToGrow - crop.regrowDays);
        } else {
          plot.cropId = null;
          plot.growthDays = 0;
          plot.mature = false;
          plot.fertilized = false;
          plot.quality = 0;
        }
        return {
          ok: true,
          message: isGiant
            ? `COLHEITA GIGANTE!! 3x ${crop.name}!!`
            : yieldQty > 1
            ? `Colheita ★★ Adubada! 2x ${crop.name}!`
            : `Colheu ${crop.name}!`,
          sound: isGiant ? 'fanfare' : 'harvest',
          particle: { kind: 'sparkle', tileX: tx, tileY: ty, color: crop.color },
        };
      }

      // Apply Organic Fertilizer (adubo)
      if (activeEntry.kind === 'item' && activeEntry.id === 'adubo') {
        if (!plot.tilled) {
          return { ok: false, message: 'Are o canteiro antes de aplicar Adubo Orgânico!', sound: 'error' };
        }
        if (plot.fertilized) {
          return { ok: false, message: 'Este canteiro já está adubado (★)!', sound: 'talk' };
        }
        if (removeInventory(world, 'adubo', 1)) {
          plot.fertilized = true;
          plot.quality = 2;
          return {
            ok: true,
            message: 'Adubo Orgânico aplicado! Esta safra renderá colheita dobrada ou gigante!',
            sound: 'seed',
            particle: { kind: 'sparkle', tileX: tx, tileY: ty, color: '#9de67c' },
          };
        }
      }

      // v0.5.0: ferramentas separadas — foice (mato/murcha), machado
      // (galhos/madeira), picareta (pedras), enxada (arar). Área de efeito
      // cresce com o tier (linha, depois faixa larga).
      if (activeEntry.kind === 'tool' && activeEntry.id === 'foice') {
        world.player.actionAnimTimer = 0.25;
        world.player.actionTool = 'foice';
        const targets = getToolAreaTiles(tx, ty, world.player.dir, world.player.toolTiers.foice);
        let cleared = 0;
        for (const t of targets) {
          const p = activePlots[plotKey(t.tx, t.ty)];
          if (!p) continue;
          if (p.weed) {
            p.weed = false;
            cleared += 1;
            world.story.clearedDebrisCount += 1;
          } else if (p.wilted) {
            p.cropId = null;
            p.wilted = false;
            p.growthDays = 0;
            p.mature = false;
            p.fertilized = false;
            cleared += 1;
          }
        }
        if (cleared > 0) {
          const { fainted } = applyEffort(world, 3 + Math.max(0, cleared - 1));
          world.player.toolExp.foice = Math.min(100, world.player.toolExp.foice + cleared * 5);
          grantSkillXp(world, 'lavoura', cleared * 4);
          if (fainted) return { ok: false, fainted: true, message: 'Você desmaiou de cansaço!', sound: 'error' };
          return {
            ok: true,
            message: cleared > 1 ? `Foice em área: limpou ${cleared} canteiros!` : 'Mato limpo!',
            sound: 'hoe',
            particle: { kind: 'leaf', tileX: tx, tileY: ty },
          };
        }
        return {
          ok: false,
          message: plot.branch
            ? 'Galho seco se corta com o Machado [6]!'
            : 'Use a Foice [5] em mato alto ou plantas murchas.',
          sound: 'error',
        };
      }

      if (activeEntry.kind === 'tool' && activeEntry.id === 'machado') {
        world.player.actionAnimTimer = 0.25;
        world.player.actionTool = 'machado';
        const targets = getToolAreaTiles(tx, ty, world.player.dir, world.player.toolTiers.machado);
        let branches = 0;
        for (const t of targets) {
          const p = activePlots[plotKey(t.tx, t.ty)];
          if (!p?.branch) continue;
          p.branch = false;
          branches += 1;
          world.story.clearedDebrisCount += 1;
        }
        if (branches > 0) {
          const woodQty = branches * (world.player.toolTiers.machado >= 3 ? 2 : 1);
          addInventory(world, 'madeira', woodQty);
          const { fainted } = applyEffort(world, 4 + branches * 2);
          world.player.toolExp.machado = Math.min(100, world.player.toolExp.machado + branches * 6);
          grantSkillXp(world, 'lavoura', branches * 4);
          if (fainted) return { ok: false, fainted: true, message: 'Você desmaiou de cansaço!', sound: 'error' };
          return {
            ok: true,
            message: `Machado certeiro! Cortou ${branches} galho(s) seco(s) (+${woodQty} Madeira)`,
            sound: 'hoe',
            particle: { kind: 'leaf', tileX: tx, tileY: ty, color: '#a86b3a' },
          };
        }
        return {
          ok: false,
          message: plot.weed
            ? 'Mato alto se limpa com a Foice [5]!'
            : 'Use o Machado [6] em galhos secos para render Madeira.',
          sound: 'error',
        };
      }

      if (activeEntry.kind === 'tool' && activeEntry.id === 'picareta') {
        world.player.actionAnimTimer = 0.25;
        world.player.actionTool = 'picareta';
        const targets = getToolAreaTiles(tx, ty, world.player.dir, world.player.toolTiers.picareta);
        let stones = 0;
        for (const t of targets) {
          const p = activePlots[plotKey(t.tx, t.ty)];
          if (!p?.stone) continue;
          p.stone = false;
          stones += 1;
          world.story.clearedDebrisCount += 1;
        }
        if (stones > 0) {
          addInventory(world, 'pedra', stones);
          const { fainted } = applyEffort(world, 5 + stones * 2);
          world.player.toolExp.picareta = Math.min(100, world.player.toolExp.picareta + stones * 6);
          grantSkillXp(world, 'mineracao', stones * 4);
          if (fainted) return { ok: false, fainted: true, message: 'Você desmaiou de exaustão!', sound: 'error' };
          return {
            ok: true,
            message: stones > 1 ? `Picareta em área: quebrou ${stones} pedras! (+${stones} Pedra)` : 'Pedra quebrada! (+1 Pedra Mineral)',
            sound: 'mine',
            particle: { kind: 'dirt', tileX: tx, tileY: ty, color: '#9aa0a6' },
          };
        }
        return {
          ok: false,
          message: 'Use a Picareta [3] em pedras do campo e nos veios da Mina!',
          sound: 'error',
        };
      }

      if (activeEntry.kind === 'tool' && activeEntry.id === 'enxada') {
        world.player.actionAnimTimer = 0.25;
        world.player.actionTool = 'enxada';

        if (plot.stone) {
          return { ok: false, message: 'Pedra se quebra com a Picareta [3]!', sound: 'error' };
        }
        if (!isGreenhouse && world.season === 'inverno') {
          return {
            ok: false,
            message: 'O solo externo está congelado no Inverno! Use a Estufa de Cristal no Pomar ou explore a Mina!',
            sound: 'error',
          };
        }
        if (plot.weed || plot.branch) {
          return {
            ok: false,
            message: plot.weed
              ? 'Limpe o mato com a Foice [5] primeiro!'
              : 'Corte o galho com o Machado [6] primeiro!',
            sound: 'error',
          };
        }

        const targets = getToolAreaTiles(tx, ty, world.player.dir, world.player.toolTiers.enxada);
        let tilledCount = 0;
        for (const t of targets) {
          const p = activePlots[plotKey(t.tx, t.ty)];
          if (!p || p.tilled || p.weed || p.stone || p.branch) continue;
          p.tilled = true;
          p.watered = !isGreenhouse && world.weather === 'chuvoso';
          tilledCount += 1;
        }

        if (tilledCount === 0) {
          return { ok: false, message: 'Este terreno já está arado.', sound: 'error' };
        }

        const { fainted } = applyEffort(world, 4 + (tilledCount - 1) * 2);
        world.player.toolExp.enxada = Math.min(100, world.player.toolExp.enxada + tilledCount * 5);
        grantSkillXp(world, 'lavoura', tilledCount * 5);
        if (fainted) return { ok: false, fainted: true, message: 'Você desmaiou de exaustão!', sound: 'error' };
        return {
          ok: true,
          message: tilledCount > 1 ? `Arou ${tilledCount} canteiros!` : 'Solo arado!',
          sound: 'hoe',
          particle: { kind: 'dirt', tileX: tx, tileY: ty },
        };
      }

      if (activeEntry.kind === 'tool' && activeEntry.id === 'regador') {
        if (!plot.tilled) {
          return { ok: false, message: 'Are a terra com a Enxada antes de regar.', sound: 'error' };
        }
        if (world.player.waterCanLevel <= 0) {
          return {
            ok: false,
            message: 'Regador vazio! Encha no Poço ao lado da casa ou no lago.',
            sound: 'error',
          };
        }

        const targets = getToolAreaTiles(tx, ty, world.player.dir, world.player.toolTiers.regador);
        let wateredCount = 0;
        for (const t of targets) {
          if (world.player.waterCanLevel <= 0) break;
          const p = activePlots[plotKey(t.tx, t.ty)];
          if (!p || !p.tilled) continue;
          p.watered = true;
          world.player.waterCanLevel -= 1;
          wateredCount += 1;
        }

        world.player.actionAnimTimer = 0.26;
        world.player.actionTool = 'regador';
        const cost = world.upgrades.sprinklerWell ? 2 : 3 + Math.max(0, wateredCount - 1);
        const { fainted } = applyEffort(world, cost);
        world.player.toolExp.regador = Math.min(100, world.player.toolExp.regador + wateredCount * 5);
        grantSkillXp(world, 'lavoura', wateredCount * 3);
        if (fainted) return { ok: false, fainted: true, message: 'Você desmaiou de exaustão!', sound: 'error' };
        return {
          ok: true,
          message: wateredCount > 1 ? `Regou ${wateredCount} canteiros!` : 'Terra regada!',
          sound: 'water',
          particle: { kind: 'water', tileX: tx, tileY: ty },
        };
      }

      if (activeEntry.kind === 'item' && ITEMS[activeEntry.id].category === 'seed') {
        const seedDef = ITEMS[activeEntry.id];
        if (!isGreenhouse) {
          if (world.season === 'inverno' && seedDef.season !== 'inverno') {
            return {
              ok: false,
              message: 'No Inverno, plante esta semente na Estufa de Cristal do Pomar!',
              sound: 'error',
            };
          }
          if (seedDef.season && seedDef.season !== world.season) {
            return {
              ok: false,
              message: `${seedDef.name} só cresce na estação ${SEASON_META[seedDef.season].name} (ou na Estufa de Cristal)!`,
              sound: 'error',
            };
          }
        }
        if (!plot.tilled) {
          return { ok: false, message: 'Are o terreno com a Enxada primeiro!', sound: 'error' };
        }
        if (plot.cropId) {
          return { ok: false, message: 'Já existe uma plantação neste canteiro.', sound: 'error' };
        }
        if (!removeInventory(world, activeEntry.id, 1)) {
          return { ok: false, message: 'Sem sementes deste tipo na mochila.', sound: 'error' };
        }
        plot.cropId = seedDef.cropId ?? null;
        plot.growthDays = 0;
        plot.mature = false;
        plot.wilted = false;
        if (!isGreenhouse && world.weather === 'chuvoso') {
          plot.watered = true;
        }
        grantSkillXp(world, 'lavoura', 6);
        return {
          ok: true,
          message: isGreenhouse
            ? `Plantou ${seedDef.name} na Estufa de Cristal!`
            : `Plantou ${seedDef.name}! Regue todos os dias.`,
          sound: 'seed',
          particle: { kind: 'dirt', tileX: tx, tileY: ty },
        };
      }
    }
  }

  // 10. Eating edible item
  if (
    activeEntry.kind === 'item' &&
    ITEMS[activeEntry.id].staminaRestore &&
    (world.player.stamina < world.player.maxStamina || world.player.fatigue > 0)
  ) {
    const res = eatItem(world, activeEntry.id);
    if (res.ok) {
      return {
        ok: true,
        message: res.message,
        sound: 'eat',
        particle: { kind: 'sparkle', tileX: world.player.x, tileY: world.player.y },
      };
    }
  }

  return { ok: false };
}

export function advanceDay(
  world: WorldState,
  rng: () => number = Math.random,
  opts?: { fainted?: boolean }
): DaySummary {
  const completedDay = world.day;
  const completedSeason = world.season;
  const completedYear = world.year;
  const fainted = Boolean(opts?.fainted);

  // 1. Fechamento da Caixa de Envio (v0.5.0: mercado do dia + qualidade)
  const shipped: ShippedEntry[] = [];
  let totalEarned = 0;
  let bestSale: { itemId: ItemId; unitPrice: number } | null = null;
  for (const [id, qty] of Object.entries(world.shippedToday)) {
    const itemId = id as ItemId;
    if (!qty || qty <= 0) continue;
    const def = ITEMS[itemId];
    if (def.category === 'dish') {
      // Cada qualidade fecha num preço (obra-prima vale 80% a mais).
      const counts = shippedDishQualityCounts(world, itemId);
      let remaining = qty;
      for (const quality of [2, 1, 0] as QualityTier[]) {
        const qQty = quality === 0 ? remaining : Math.min(counts[quality], remaining);
        if (qQty <= 0) continue;
        remaining -= qQty;
        const { unitPrice, marketMult } = saleUnitPrice(world, itemId, quality);
        shipped.push({ itemId, quantity: qQty, unitPrice, total: unitPrice * qQty, quality, marketMult });
        totalEarned += unitPrice * qQty;
        if (!bestSale || unitPrice > bestSale.unitPrice) bestSale = { itemId, unitPrice };
      }
    } else {
      const { unitPrice, marketMult } = saleUnitPrice(world, itemId, 0);
      shipped.push({ itemId, quantity: qty, unitPrice, total: unitPrice * qty, marketMult });
      totalEarned += unitPrice * qty;
      if (!bestSale || unitPrice > bestSale.unitPrice) bestSale = { itemId, unitPrice };
    }
  }
  world.gold += totalEarned;
  world.totalEarnedAllTime += totalEarned;
  world.shippedToday = {};
  world.shippedDishQuality = {};
  const shortLabel = `${SEASON_META[completedSeason].name.slice(0, 3)} ${completedDay}`;
  world.earningsHistory = [...world.earningsHistory, { label: shortLabel, earned: totalEarned }].slice(-7);
  const marketNote =
    shipped.length === 0
      ? 'Caixa vazia hoje. O quadro da cooperativa (Missões) mostra o que está valorizado amanhã.'
      : bestSale
        ? `Cooperativa pagou ${totalEarned} G. Melhor preço do dia: ${ITEMS[bestSale.itemId].name} a ${bestSale.unitPrice} G/un.`
        : undefined;

  // 2. Advance 30-Day PS1 Calendar
  let nextDay = world.day + 1;
  let nextSeason = world.season;
  let nextYear = world.year;
  let seasonChanged = false;

  if (nextDay > DAYS_PER_SEASON) {
    nextDay = 1;
    seasonChanged = true;
    const idx = SEASONS_ORDER.indexOf(world.season);
    if (idx === SEASONS_ORDER.length - 1) {
      nextSeason = SEASONS_ORDER[0];
      nextYear += 1;
    } else {
      nextSeason = SEASONS_ORDER[idx + 1];
    }
  }

  // 3. Weather transition
  const prevWasRain = world.weather === 'chuvoso';
  // v0.6.0: seca roteirizada do ano 2 força o clima (sem chuva até o dia 26).
  const nextWeather =
    droughtWeatherOverride(nextYear, nextSeason, nextDay) ??
    (seasonChanged ? rollWeather(nextSeason, rng) : world.tomorrowWeather);
  const nextTomorrowWeather =
    droughtWeatherOverride(nextYear, nextSeason, nextDay + 1) ?? rollWeather(nextSeason, rng);

  world.day = nextDay;
  world.season = nextSeason;
  world.year = nextYear;
  world.weather = nextWeather;
  world.tomorrowWeather = nextTomorrowWeather;
  world.minutes = fainted ? 600 : 360;
  recordVisitedSeason(world, nextSeason);

  // 4. Grow & Update Farm Plots + Greenhouse Plots
  let cropsGrown = 0;
  let cropsWilted = 0;
  // v0.4.0: cônjuge ajuda na fazenda — rega num dia, cuida dos animais no outro.
  const spouseWatersToday = Boolean(world.story.spouseId) && nextDay % 2 === 0;
  const spouseFeedsToday = Boolean(world.story.spouseId) && nextDay % 2 === 1;
  const sprinklerOn = world.upgrades.sprinklerWell && sprinklerWorksOn(world, nextDay);
  const autoWater =
    nextWeather === 'chuvoso' ||
    sprinklerOn ||
    world.sprites.waterDaysLeft > 0 ||
    spouseWatersToday;
  let cropsStressed = 0;

  for (const plot of Object.values(world.plots)) {
    if (plot.cropId && !plot.wilted) {
      const crop = CROPS[plot.cropId];
      if (crop.season !== nextSeason) {
        plot.wilted = true;
        plot.mature = false;
        cropsWilted += 1;
      } else if (plot.watered || prevWasRain || world.sprites.waterDaysLeft > 0) {
        if (!plot.mature) {
          plot.growthDays += 1;
          cropsGrown += 1;
          if (plot.growthDays >= crop.daysToGrow) {
            plot.mature = true;
          }
        }
      } else if (!plot.mature && droughtPhaseAt(completedYear, completedSeason, completedDay) === 'pico') {
        // Pico da seca: dia sem água custa 1 dia de crescimento.
        plot.growthDays = Math.max(0, plot.growthDays - 1);
        cropsStressed += 1;
      }
    }
    plot.watered = plot.tilled && autoWater;
  }

  if (world.upgrades.greenhouse) {
    for (const plot of Object.values(world.greenhousePlots)) {
      if (plot.cropId && !plot.wilted) {
        const crop = CROPS[plot.cropId];
        if (plot.watered || world.sprites.waterDaysLeft > 0 || world.upgrades.sprinklerWell) {
          if (!plot.mature) {
            plot.growthDays += 1;
            cropsGrown += 1;
            if (plot.growthDays >= crop.daysToGrow) {
              plot.mature = true;
            }
          }
        }
      }
      plot.watered = plot.tilled && (sprinklerOn || world.sprites.waterDaysLeft > 0);
    }
  }

  // 4b. Aprendizes da Cooperativa overnight work!
  const spriteNotes: string[] = [];
  if (world.sprites.waterDaysLeft > 0) {
    spriteNotes.push('Beto regou toda a lavoura');
    world.sprites.waterDaysLeft = Math.max(0, world.sprites.waterDaysLeft - 1);
  }
  if (world.sprites.harvestDaysLeft > 0) {
    let spriteHarvestCount = 0;
    const allPlots = [
      ...Object.values(world.plots),
      ...(world.upgrades.greenhouse ? Object.values(world.greenhousePlots) : []),
    ];
    for (const plot of allPlots) {
      if (plot.cropId && plot.mature && !plot.wilted) {
        const crop = CROPS[plot.cropId];
        addInventory(world, crop.id, 1);
        world.totalHarvested += 1;
        spriteHarvestCount += 1;
        if (crop.regrowDays) {
          plot.mature = false;
          plot.growthDays = Math.max(0, crop.daysToGrow - crop.regrowDays);
        } else {
          plot.cropId = null;
          plot.growthDays = 0;
          plot.mature = false;
          plot.fertilized = false;
        }
      }
    }
    if (spriteHarvestCount > 0) {
      spriteNotes.push(`Lucas colheu ${spriteHarvestCount} safra(s)`);
    }
    world.sprites.harvestDaysLeft = Math.max(0, world.sprites.harvestDaysLeft - 1);
  }

  // 5. Realistic Animal Care (+ Apprentice helper!)
  const animalSpriteActive = world.sprites.animalsDaysLeft > 0;
  for (const animal of world.animals) {
    if (
      (animalSpriteActive || spouseFeedsToday) &&
      (animal.type === 'chicken' || animal.type === 'cow' || animal.type === 'sheep')
    ) {
      animal.fedToday = true;
      animal.pettedToday = true;
      animal.hearts = Math.min(10, Number((animal.hearts + 0.25).toFixed(2)));
    }
    if (animal.type === 'chicken' || animal.type === 'cow' || animal.type === 'sheep') {
      if (isBabyAnimal(animal)) {
        // v1.0.0: filhote ainda não produz; cuidado rende afeto.
        animal.productReady = false;
        animal.productQuality = undefined;
        if (animal.fedToday && (animal.pettedToday || animal.talkedToday)) {
          animal.hearts = Math.min(10, Number((animal.hearts + 0.2).toFixed(2)));
        }
      } else if (animal.fedToday) {
        animal.productReady = true;
        // Cuidado completo (ração + carinho/conversa) acelera o afeto.
        if (animal.pettedToday || animal.talkedToday) {
          animal.hearts = Math.min(10, Number((animal.hearts + 0.15).toFixed(2)));
        }
        animal.productQuality = animalProductQuality(
          animal,
          world.skills.pecuaria?.level ?? 1
        );
      } else {
        animal.productReady = false;
        animal.productQuality = undefined;
        animal.hearts = Math.max(0, Number((animal.hearts - 0.35).toFixed(2)));
      }
    }
    animal.pettedToday = false;
    animal.talkedToday = false;
    animal.fedToday = false;
    animal.heartBubbleTimer = 0;
  }
  if (animalSpriteActive) {
    spriteNotes.push('Nino alimentou e acariciou os animais');
    world.sprites.animalsDaysLeft = Math.max(0, world.sprites.animalsDaysLeft - 1);
  }
  // v1.0.0: filhotes crescem e, com adultos bem cuidados, pode nascer um.
  const babyNotes = growAnimalsOvernight(world, rng);

  // 5b. Orchard Trees & Beehives regrow!
  for (const tree of world.orchardTrees) {
    if (!tree.fruitReady && (tree.season === nextSeason || nextDay % 3 === 0)) {
      tree.fruitReady = true;
    }
  }
  for (const hive of world.beehives) {
    if (!hive.honeyReady && (world.upgrades.apiary || nextDay % 2 === 1)) {
      hive.honeyReady = true;
    }
  }

  // 6. Respawn daily forageables, Mine ore nodes, Daily Bounties, Fortune & Market Surge
  world.groundItems = createDailyGroundItems(nextSeason, nextDay);
  world.mineFloor = 1;
  world.mineNodes = createDailyMineNodes(nextDay + nextYear * 100, 1);
  world.dailyBounties = generateDailyBounties(nextSeason, nextDay, rng);
  world.fortuneToday = rollDailyFortune(rng);
  world.surgeItemToday = rollDailySurgeItem(nextSeason, rng);

  // 7. Reset Villager & Spouse daily flags
  for (const vid of VILLAGER_LIST) {
    world.villagers[vid].talkedToday = false;
    world.villagers[vid].giftedToday = false;
  }
  world.story.spouseGiftClaimedToday = false;

  // 8. Refresh Player at Farmhouse porch
  world.zone = 'farm';
  world.interior = null;
  world.interiorReturn = null;
  world.player.x = 5;
  world.player.y = 5.5;
  world.player.dir = 'down';
  world.player.ridingHorse = false;
  world.player.stamina = fainted ? Math.round(world.player.maxStamina * 0.65) : world.player.maxStamina;
  world.player.fatigue = fainted ? 25 : 0;

  // 9. Story progression & new Mailbox letters
  world.story.totalDaysPlayed += 1;
  if (fainted) world.story.faintedCount += 1;
  world.story.chapter = computeStoryChapter(world);
  syncStoryProgress(world);
  // v0.6.0: fim do ano 3 → assembleia avalia e o epílogo fica pendente.
  let evaluationNote: string | undefined;
  if (nextYear >= 4 && !world.story.evaluation) {
    const evaluation = finalizeEvaluation(world);
    if (evaluation) {
      world.story.flags = { ...(world.story.flags ?? {}), avaliacao_pendente: true };
      evaluationNote = `Assembleia realizada: nota ${evaluation.total}/100 — ${ENDING_LABELS[evaluation.ending].title}.`;
      if ((world.story.notebookPages ?? []).length >= 12) {
        unlockSecret(world, 'carta_pos_assembleia');
      }
    }
  }
  const newLetters = createMilestoneLetters(world);
  if (newLetters.length > 0) {
    world.mailbox = [...newLetters, ...world.mailbox];
  }

  // 9b. Família (v0.4.0): ajuda do cônjuge, filho a caminho/crescendo, aniversário
  const familyNotes: string[] = [];
  if (world.story.spouseId) {
    const spouseName = VILLAGERS[world.story.spouseId].name;
    familyNotes.push(
      spouseWatersToday
        ? `${spouseName} regou a lavoura cedinho`
        : `${spouseName} alimentou e acariciou os animais`
    );
    const wedding = world.story.weddingDate;
    if (
      wedding &&
      wedding.day === nextDay &&
      wedding.season === nextSeason &&
      nextYear > wedding.year
    ) {
      addInventory(world, 'torta_maca', 1);
      familyNotes.push(
        `Aniversário de casamento com ${spouseName}! Ela preparou uma Torta de Maçã para celebrar`
      );
    }
    if (!world.story.child && world.upgrades.houseLevel2) {
      if (world.story.childExpectedDays === null || world.story.childExpectedDays === undefined) {
        world.story.childExpectedDays = 21;
        familyNotes.push(
          `${spouseName} tem uma notícia maravilhosa: um bebê está a caminho! Prepare o quartinho na casa ampliada`
        );
        world.mailbox = [
          {
            id: `mail_child_expected_${nextYear}_${nextSeason}_${nextDay}`,
            sender: spouseName,
            senderId: world.story.spouseId,
            title: 'Uma notícia maravilhosa',
            body: 'Meu amor, prepare o coração: nossa família vai crescer! Em algumas semanas conheceremos nossa filha. O quartinho na casa ampliada já está esperando por ela. Com todo o meu amor.',
            dayReceived: `${nextSeason} ${nextDay}, Ano ${nextYear}`,
            read: false,
          },
          ...world.mailbox,
        ];
      } else if (world.story.childExpectedDays > 0) {
        world.story.childExpectedDays -= 1;
        if (world.story.childExpectedDays === 0) {
          world.story.child = {
            name: 'Lia',
            ageDays: 0,
            bornDay: nextDay,
            bornSeason: nextSeason,
            bornYear: nextYear,
            affection: 0,
          };
          world.story.childExpectedDays = null;
          world.story.flags = { ...(world.story.flags ?? {}), child_arrival_pending: true };
          familyNotes.push('Nasceu Lia, filha do vale! Visite-a na Casa da Fazenda');
        }
      }
    }
  }
  if (world.story.child) {
    const before = childStageForAge(world.story.child.ageDays);
    world.story.child.ageDays += 1;
    const after = childStageForAge(world.story.child.ageDays);
    if (after !== before) {
      familyNotes.push(
        `${world.story.child.name} cresceu: agora está ${CHILD_STAGE_LABELS[after]}!`
      );
      world.mailbox = [
        {
          id: `mail_child_stage_${after}_${nextYear}_${nextSeason}_${nextDay}`,
          sender: 'Família do Rio Claro',
          senderId: world.story.spouseId ?? 'thomas',
          title: `${world.story.child.name} cresceu!`,
          body: `Nossa pequena ${world.story.child.name} entrou numa nova fase: ${CHILD_STAGE_LABELS[after]}. O tempo voa na fazenda — aproveite cada dia com ela em casa e no quintal.`,
          dayReceived: `${nextSeason} ${nextDay}, Ano ${nextYear}`,
          read: false,
        },
        ...world.mailbox,
      ];
    }
  }

  const festivalTomorrow = getFestivalOn(nextSeason, nextDay);
  const isFestivalTomorrow = Boolean(festivalTomorrow);
  const summary: DaySummary = {
    completedDay,
    completedSeason,
    completedYear,
    nextDay,
    nextSeason,
    nextYear,
    nextWeather,
    shipped,
    totalEarned,
    cropsGrown,
    cropsWilted,
    isFestivalTomorrow,
    festivalName: festivalTomorrow ? festivalTomorrow.name : undefined,
    fainted,
    newLettersCount: newLetters.length,
    spritesHelpedSummary: spriteNotes.length > 0 ? spriteNotes.join(' · ') : undefined,
    familyNote:
      [...familyNotes, ...babyNotes].length > 0
        ? [...familyNotes, ...babyNotes].join(' · ')
        : undefined,
    surgeItemTomorrow: world.surgeItemToday,
    fortuneTomorrow: world.fortuneToday,
    marketNote,
    droughtNote:
      droughtPhase(world) === 'pico'
        ? `Pico da seca: rio baixo, sem chuva até o dia 26${cropsStressed > 0 ? ` e ${cropsStressed} planta(s) sofreram estresse hídrico` : ''}.`
        : droughtPhase(world) === 'seca'
          ? 'Seca do ano 2: o rio baixou e a água virou assunto da cooperativa.'
          : droughtPhase(world) === 'chuva_salvadora'
            ? 'A chuva salvadora chegou ao vale! Rio e açude se recuperando.'
            : droughtPhase(world) === 'alerta'
              ? 'Alerta de seca: o verão do ano 2 vem sem chuva. Prepare-se para a partilha da água.'
              : undefined,
    evaluationNote,
  };
  world.lastSummary = summary;
  return summary;
}

export function serializeWorld(world: WorldState): string {
  const stamped: WorldState = {
    ...world,
    savedAt: new Date().toISOString(),
  };
  return JSON.stringify(stamped);
}

/**
 * Migração de save v0.2.0: IDs internos de moradores/itens não mudaram
 * (só os nomes exibidos), então amizades, cônjuge e inventário seguem
 * válidos. Aqui só garantimos os campos novos da história e convertemos
 * o festival antigo (um por estação) para o calendário novo sem bloquear
 * as festas restantes da estação.
 */
export function migrateStoryProgress(
  base: WorldState['story'],
  parsed: Partial<WorldState['story']> | undefined
): WorldState['story'] {
  const story: WorldState['story'] = {
    ...base,
    ...(parsed ?? {}),
    flags: { ...(parsed?.flags ?? {}) },
    notebookPages: Array.isArray(parsed?.notebookPages)
      ? [...new Set(parsed.notebookPages.filter((n) => n >= 1 && n <= 12))]
      : [1],
    festivalAttendedKeys: Array.isArray(parsed?.festivalAttendedKeys)
      ? [...parsed.festivalAttendedKeys]
      : [],
  };
  if (!story.notebookPages || story.notebookPages.length === 0) story.notebookPages = [1];
  // v0.4.0: namoro/casamento/filho — saves antigos (inclusive casados) seguem válidos.
  if (story.datingId === undefined) story.datingId = null;
  if (story.weddingDate === undefined) story.weddingDate = null;
  if (story.childExpectedDays === undefined) story.childExpectedDays = null;
  if (
    story.child !== undefined &&
    story.child !== null &&
    (typeof story.child.name !== 'string' || typeof story.child.ageDays !== 'number')
  ) {
    story.child = null;
  }
  if (story.child === undefined) story.child = null;
  if (story.spouseId) story.datingId = null;
  // v0.6.0: seca/assembleia — saves antigos nascem sem escolha nem avaliação.
  const droughtChoices = ['compartilhar', 'priorizar_fazenda', 'mutirao_nascente'];
  if (!story.droughtChoice || !droughtChoices.includes(story.droughtChoice)) {
    story.droughtChoice = null;
  }
  const agrovaleChoices = ['recusar', 'negociar', 'aceitar'];
  if (!story.agrovaleFinalChoice || !agrovaleChoices.includes(story.agrovaleFinalChoice)) {
    story.agrovaleFinalChoice = null;
  }
  const ev = story.evaluation;
  if (
    !ev ||
    typeof ev.total !== 'number' ||
    !['cooperativa', 'agrovale', 'independente'].includes(ev.ending)
  ) {
    story.evaluation = null;
  }
  story.contestWins =
    typeof story.contestWins === 'number' && story.contestWins > 0
      ? Math.floor(story.contestWins)
      : 0;
  story.learnedRecipes = Array.isArray(story.learnedRecipes)
    ? story.learnedRecipes.filter((id) => typeof id === 'string')
    : [];
  story.newGamePlus = Boolean(story.newGamePlus || story.evaluation);
  return story;
}

export function deserializeWorld(raw: string): WorldState | null {
  try {
    const parsed = JSON.parse(raw) as Partial<WorldState>;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      !parsed.player ||
      !parsed.plots ||
      !parsed.villagers ||
      !parsed.season
    ) {
      return null;
    }
    if (
      parsed.version !== SAVE_VERSION &&
      parsed.version !== 5 &&
      parsed.version !== 4 &&
      parsed.version !== 3 &&
      parsed.version !== 2 &&
      parsed.version !== 1
    ) {
      return null;
    }

    const base = createInitialWorldState(parsed.farmName ?? 'Fazenda Sol Nascente');
    const isUpgradingFromSmallMap = (parsed.version ?? 1) < 3;

    const mergedVillagers = { ...base.villagers };
    for (const vid of VILLAGER_LIST) {
      if (parsed.villagers[vid]) {
        mergedVillagers[vid] = {
          ...base.villagers[vid],
          ...parsed.villagers[vid],
          discoveredFavorites: Array.isArray(parsed.villagers[vid].discoveredFavorites)
            ? parsed.villagers[vid].discoveredFavorites
            : [],
        };
      }
    }

    const mergedPlots: Record<string, FarmPlot> = isUpgradingFromSmallMap ? { ...base.plots } : {};
    if (!isUpgradingFromSmallMap) {
      for (const [k, p] of Object.entries(parsed.plots)) {
        mergedPlots[k] = {
          ...p,
          fertilized: Boolean((p as Partial<FarmPlot>).fertilized),
          branch: Boolean((p as Partial<FarmPlot>).branch),
          stone: Boolean((p as Partial<FarmPlot>).stone),
        };
      }
    }

    // v0.3.1: interior salvo só vale se for conhecido e o jogador estiver
    // dentro dos limites dele; senão acorda do lado de fora (save antigo).
    const parsedInterior = isInteriorId(parsed.interior) && !isUpgradingFromSmallMap
      ? parsed.interior
      : null;
    const interiorDef = parsedInterior ? INTERIORS[parsedInterior] : null;
    const interiorPosOk =
      interiorDef !== null &&
      parsed.player.x >= 0 &&
      parsed.player.x < interiorCols(interiorDef) &&
      parsed.player.y >= 0 &&
      parsed.player.y < interiorRows(interiorDef);
    const validInterior = interiorPosOk ? parsedInterior : null;
    const rawReturn = parsed.interiorReturn;
    const validReturn =
      validInterior && rawReturn && typeof rawReturn.x === 'number' && typeof rawReturn.y === 'number'
        ? rawReturn
        : validInterior
          ? { ...INTERIORS[validInterior].exitSpawn, zone: INTERIORS[validInterior].zone }
          : null;

    // v0.5.0: ferramentas separadas herdam tier/exp das combinadas
    // (picareta ← enxada, machado ← foice) para ninguém perder progresso.
    const rawTiers = (parsed.player.toolTiers ?? {}) as Partial<Record<UpgradeableToolId, ToolTier>>;
    const rawExp = (parsed.player.toolExp ?? {}) as Partial<Record<UpgradeableToolId, number>>;
    const clampTier = (v: unknown): ToolTier =>
      (Math.max(0, Math.min(5, Math.floor(Number(v) || 0))) as ToolTier);
    const migratedToolTiers: Record<UpgradeableToolId, ToolTier> = {
      enxada: clampTier(rawTiers.enxada),
      picareta: clampTier(rawTiers.picareta ?? rawTiers.enxada),
      regador: clampTier(rawTiers.regador),
      foice: clampTier(rawTiers.foice),
      machado: clampTier(rawTiers.machado ?? rawTiers.foice),
    };
    const migratedToolExp: Record<UpgradeableToolId, number> = {
      enxada: rawExp.enxada ?? 0,
      picareta: rawExp.picareta ?? rawExp.enxada ?? 0,
      regador: rawExp.regador ?? 0,
      foice: rawExp.foice ?? 0,
      machado: rawExp.machado ?? rawExp.foice ?? 0,
    };
    const maxMineFloor = Math.max(
      1,
      Math.min(MINE_MAX_FLOOR, parsed.stats?.maxMineFloor ?? parsed.mineFloor ?? 1)
    );
    const migratedCheckpoints = Array.isArray(parsed.mineCheckpoints)
      ? [...new Set(parsed.mineCheckpoints.filter((f) => MINE_CHECKPOINTS.includes(f as never)))]
      : MINE_CHECKPOINTS.filter((f) => f <= maxMineFloor);
    const legendaryIds: ItemId[] = [
      'dourado_real', 'pirarucu_ancestral', 'tucunare_lunar', 'bagre_cristal', 'peixe_sol',
    ];
    const migratedLegendary = Array.isArray(parsed.legendaryFishCaught)
      ? parsed.legendaryFishCaught.filter((id) => legendaryIds.includes(id))
      : legendaryIds.filter((id) => parsed.stats?.discoveredItems?.includes(id));
    const migratedAnimals = (Array.isArray(parsed.animals) && parsed.animals.length > 0
      ? parsed.animals
      : base.animals
    ).map((a) => ({
      ...a,
      talkedToday: Boolean(a.talkedToday),
      productQuality: (a.productQuality === 1 || a.productQuality === 2
        ? a.productQuality
        : a.productReady
          ? 0
          : undefined) as QualityTier | undefined,
    }));

    return {
      ...base,
      ...parsed,
      interior: validInterior,
      interiorReturn: validReturn,
      version: SAVE_VERSION,
      zone: isUpgradingFromSmallMap ? 'farm' : parsed.zone ?? 'farm',
      mineFloor: Math.max(1, Math.min(MINE_MAX_FLOOR, parsed.mineFloor ?? 1)),
      weather:
        droughtWeatherOverride(parsed.year ?? 1, parsed.season, parsed.day ?? 1) ??
        parsed.weather ??
        base.weather,
      fortuneToday: parsed.fortuneToday ?? base.fortuneToday,
      surgeItemToday: parsed.surgeItemToday ?? base.surgeItemToday,
      player: {
        ...base.player,
        ...parsed.player,
        x: isUpgradingFromSmallMap ? 5 : parsed.player.x,
        y: isUpgradingFromSmallMap ? 5.5 : parsed.player.y,
        fatigue: parsed.player.fatigue ?? 0,
        ridingHorse: Boolean((parsed.player as Partial<WorldState['player']>).ridingHorse),
        powerBerriesFound: Array.isArray((parsed.player as Partial<WorldState['player']>).powerBerriesFound)
          ? (parsed.player as WorldState['player']).powerBerriesFound
          : [],
        appearance: {
          ...DEFAULT_APPEARANCE,
          ...((parsed.player as Partial<WorldState['player']>).appearance ?? {}),
        },
        toolTiers: migratedToolTiers,
        toolExp: migratedToolExp,
      },
      plots: mergedPlots,
      greenhousePlots: parsed.greenhousePlots ?? base.greenhousePlots,
      orchardTrees:
        Array.isArray(parsed.orchardTrees) && parsed.orchardTrees.length > 0
          ? parsed.orchardTrees
          : base.orchardTrees,
      beehives:
        Array.isArray(parsed.beehives) && parsed.beehives.length > 0
          ? parsed.beehives
          : base.beehives,
      mineNodes:
        Array.isArray(parsed.mineNodes) && parsed.mineNodes.length > 0
          ? parsed.mineNodes
          : base.mineNodes,
      villagers: mergedVillagers,
      mailbox:
        Array.isArray(parsed.mailbox) && parsed.mailbox.length > 0
          ? parsed.mailbox
          : base.mailbox,
      claimedQuests: Array.isArray(parsed.claimedQuests) ? parsed.claimedQuests : [],
      pinnedQuestId: parsed.pinnedQuestId ?? base.pinnedQuestId,
      dailyBounties:
        Array.isArray(parsed.dailyBounties) && parsed.dailyBounties.length > 0
          ? parsed.dailyBounties
          : base.dailyBounties,
      museumDonated: Array.isArray(parsed.museumDonated) ? parsed.museumDonated : [],
      skills: { ...base.skills, ...(parsed.skills ?? {}) },
      sprites: { ...base.sprites, ...(parsed.sprites ?? {}) },
      earningsHistory: Array.isArray(parsed.earningsHistory) ? parsed.earningsHistory : [],
      upgrades: { ...base.upgrades, ...(parsed.upgrades ?? {}) },
      stats: {
        ...base.stats,
        ...(parsed.stats ?? {}),
        maxMineFloor,
        zonesVisited:
          Array.isArray(parsed.stats?.zonesVisited) && parsed.stats.zonesVisited.length > 0
            ? parsed.stats.zonesVisited
            : base.stats.zonesVisited,
        discoveredItems:
          Array.isArray(parsed.stats?.discoveredItems) && parsed.stats.discoveredItems.length > 0
            ? parsed.stats.discoveredItems
            : base.stats.discoveredItems,
      },
      animals: migratedAnimals,
      dishQuality: parsed.dishQuality ?? {},
      shippedDishQuality: parsed.shippedDishQuality ?? {},
      mineCheckpoints: migratedCheckpoints,
      legendaryFishCaught: migratedLegendary,
      settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) },
      story: migrateStoryProgress(base.story, parsed.story),

      discoveredSecrets: Array.isArray(parsed.discoveredSecrets) ? parsed.discoveredSecrets : [],
      visitedSeasons:
        Array.isArray(parsed.visitedSeasons) && parsed.visitedSeasons.length > 0
          ? parsed.visitedSeasons
          : [parsed.season ?? 'primavera'],
      wellInspectCount: parsed.wellInspectCount ?? 0,
      tvInspectCount: parsed.tvInspectCount ?? 0,
    };
  } catch {
    return null;
  }
}
