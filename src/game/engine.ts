import {
  CROPS,
  DAYS_PER_SEASON,
  FESTIVAL_DAY,
  ITEMS,
  MAP_COLS,
  MAP_ROWS,
  SEASON_META,
  SEASONS_ORDER,
  VILLAGERS,
  VILLAGER_LIST,
  ZONE_MAPS,
  isSolidTile,
} from './data';
import type {
  ActionFeedback,
  Animal,
  DaySummary,
  Direction,
  FarmPlot,
  GroundItem,
  HotbarEntry,
  ItemId,
  Season,
  ShippedEntry,
  VillagerId,
  Weather,
  WorldState,
  ZoneId,
} from './types';

export const SAVE_VERSION = 1;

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

export function rollWeather(season: Season, rng: () => number = Math.random): Weather {
  const r = rng();
  if (season === 'inverno') {
    if (r < 0.45) return 'nevando';
    if (r < 0.85) return 'ensolarado';
    return 'ventando';
  }
  if (season === 'primavera') {
    if (r < 0.6) return 'ensolarado';
    if (r < 0.82) return 'chuvoso';
    return 'ventando';
  }
  if (season === 'verao') {
    if (r < 0.68) return 'ensolarado';
    if (r < 0.88) return 'chuvoso';
    return 'ventando';
  }
  // outono
  if (r < 0.55) return 'ensolarado';
  if (r < 0.78) return 'ventando';
  return 'chuvoso';
}

export function formatClock(minutes: number): string {
  const clamped = Math.max(0, Math.floor(minutes));
  const hrs = Math.floor(clamped / 60) % 24;
  const mins = Math.floor((clamped % 60) / 10) * 10;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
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
          weed: false,
          stone: false,
          cropId: null,
          growthDays: 0,
          mature: false,
          wilted: false,
        };
      }
    }
  }

  // Starter inviting tilled patch right near the farmhouse path!
  const starterTilled = [
    [3, 6],
    [4, 6],
    [5, 6],
    [3, 7],
    [4, 7],
    [5, 7],
  ];
  for (const [tx, ty] of starterTilled) {
    const p = plots[plotKey(tx, ty)];
    if (p) p.tilled = true;
  }

  // Two starter sprouting Turnips and one ready-to-harvest Turnip for instant tactile reward
  const pReady = plots[plotKey(3, 6)];
  if (pReady) {
    pReady.cropId = 'nabo';
    pReady.growthDays = 3;
    pReady.mature = true;
    pReady.watered = true;
  }
  const pSprout = plots[plotKey(4, 6)];
  if (pSprout) {
    pSprout.cropId = 'nabo';
    pSprout.growthDays = 1;
    pSprout.watered = true;
  }

  // A few decorative weeds on the far edge of the field to clear with Sickle
  const weeds = [
    [8, 10],
    [9, 10],
    [9, 11],
    [2, 11],
  ];
  for (const [wx, wy] of weeds) {
    const p = plots[plotKey(wx, wy)];
    if (p) p.weed = true;
  }

  return plots;
}

export function createInitialAnimals(): Animal[] {
  return [
    {
      id: 'chicken_1',
      name: 'Pipoca',
      type: 'chicken',
      zone: 'farm',
      x: 10,
      y: 3.3,
      vx: 0,
      vy: 0,
      dir: 'down',
      hearts: 2,
      pettedToday: false,
      fedToday: false,
      productReady: true,
      moveTimer: 2,
      heartBubbleTimer: 0,
    },
    {
      id: 'chicken_2',
      name: 'Canela',
      type: 'chicken',
      zone: 'farm',
      x: 11.2,
      y: 3.5,
      vx: 0,
      vy: 0,
      dir: 'left',
      hearts: 1,
      pettedToday: false,
      fedToday: false,
      productReady: false,
      moveTimer: 3.4,
      heartBubbleTimer: 0,
    },
    {
      id: 'cow_1',
      name: 'Mimosa',
      type: 'cow',
      zone: 'farm',
      x: 14.5,
      y: 3.4,
      vx: 0,
      vy: 0,
      dir: 'down',
      hearts: 2,
      pettedToday: false,
      fedToday: false,
      productReady: true,
      moveTimer: 4.1,
      heartBubbleTimer: 0,
    },
    {
      id: 'dog_1',
      name: 'Bolinha',
      type: 'dog',
      zone: 'farm',
      x: 2.5,
      y: 4.6,
      vx: 0,
      vy: 0,
      dir: 'right',
      hearts: 3,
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
    { id: `egg_morning_${day}`, zone: 'farm', x: 9, y: 3, itemId: 'ovo' },
    { id: `forage_lake_1_${day}`, zone: 'lake', x: 7, y: 9, itemId: 'erva_azul' },
  ];
  if (season !== 'inverno') {
    items.push({ id: `forage_lake_2_${day}`, zone: 'lake', x: 11, y: 10, itemId: 'flor_lua' });
  } else {
    items.push({ id: `forage_lake_winter_${day}`, zone: 'lake', x: 11, y: 10, itemId: 'erva_azul' });
  }
  return items;
}

export function createInitialWorldState(farmName = 'Fazenda Sol Nascente'): WorldState {
  const villagers = {} as Record<VillagerId, WorldState['villagers'][VillagerId]>;
  for (const vid of VILLAGER_LIST) {
    villagers[vid] = {
      id: vid,
      friendship: vid === 'popuri' ? 40 : 20,
      talkedToday: false,
      giftedToday: false,
    };
  }

  return {
    version: SAVE_VERSION,
    farmName,
    day: 1,
    season: 'primavera',
    year: 1,
    minutes: 360, // 06:00 AM
    weather: 'ensolarado',
    tomorrowWeather: 'ensolarado',
    gold: 500,
    totalEarnedAllTime: 0,
    totalHarvested: 0,
    zone: 'farm',
    player: {
      x: 4,
      y: 4.5, // Wide open path right below Farmhouse porch, facing South toward farm field!
      dir: 'down',
      walkCycle: 0,
      isMoving: false,
      actionAnimTimer: 0,
      actionTool: null,
      stamina: 100,
      maxStamina: 100,
      waterCanLevel: 20,
      maxWaterCan: 20,
      heldItem: 'semente_nabo',
    },
    inventory: {
      semente_nabo: 6,
      semente_batata: 3,
      racao: 4,
      erva_azul: 2,
      flor_lua: 1,
    },
    plots: createInitialPlots(),
    animals: createInitialAnimals(),
    groundItems: createDailyGroundItems('primavera', 1),
    villagers,
    shippedToday: {},
    lastSummary: null,
    savedAt: null,
  };
}

export function addInventory(world: WorldState, itemId: ItemId, qty = 1): void {
  if (qty <= 0) return;
  world.inventory[itemId] = (world.inventory[itemId] ?? 0) + qty;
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

export function canWalkTo(zone: ZoneId, x: number, y: number): boolean {
  // Check 4 corners of player's feet hitbox (compact 0.56 x 0.44 tile footprint)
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
  }
  return true;
}

export function checkZonePortal(world: WorldState): ActionFeedback['zoneTransition'] | null {
  const tx = Math.round(world.player.x);
  const ty = Math.round(world.player.y);
  const tile = getTileAt(world.zone, tx, ty);
  if (tile === 'portal_village') {
    if (world.zone === 'farm') {
      return { targetZone: 'village', spawnX: 1.4, spawnY: 4.5, dir: 'right' };
    }
    return { targetZone: 'village', spawnX: 15.5, spawnY: 1.4, dir: 'down' };
  }
  if (tile === 'portal_farm') {
    if (world.zone === 'village') {
      return { targetZone: 'farm', spawnX: 17.6, spawnY: 4.5, dir: 'left' };
    }
    return { targetZone: 'farm', spawnX: 17.5, spawnY: 1.4, dir: 'down' };
  }
  if (tile === 'portal_lake') {
    if (world.zone === 'farm') {
      return { targetZone: 'lake', spawnX: 4.5, spawnY: 11.6, dir: 'up' };
    }
    return { targetZone: 'lake', spawnX: 14.5, spawnY: 11.6, dir: 'up' };
  }
  return null;
}

export function travelToZone(
  world: WorldState,
  targetZone: ZoneId,
  spawnX?: number,
  spawnY?: number,
  dir: Direction = 'down'
): void {
  world.zone = targetZone;
  if (spawnX !== undefined && spawnY !== undefined) {
    world.player.x = spawnX;
    world.player.y = spawnY;
  } else if (targetZone === 'farm') {
    world.player.x = 4;
    world.player.y = 4.5;
  } else if (targetZone === 'village') {
    world.player.x = 3;
    world.player.y = 4.5;
  } else {
    world.player.x = 5;
    world.player.y = 10.5;
  }
  world.player.dir = dir;
}

export function getVillagerDialogue(world: WorldState, villagerId: VillagerId): string {
  const def = VILLAGERS[villagerId];
  if (world.day === FESTIVAL_DAY) {
    return def.festivalDialogue[world.season];
  }
  if (world.weather === 'chuvoso') {
    return def.rainDialogue;
  }
  const lines = def.dialogues[world.season];
  return lines[(world.day - 1) % lines.length];
}

export function talkToVillager(
  world: WorldState,
  villagerId: VillagerId
): { text: string; gainedFriendship: number } {
  const state = world.villagers[villagerId];
  let gained = 0;
  if (!state.talkedToday) {
    gained = world.day === FESTIVAL_DAY ? 25 : 15;
    state.friendship = Math.min(600, state.friendship + gained);
    state.talkedToday = true;
  }
  return {
    text: getVillagerDialogue(world, villagerId),
    gainedFriendship: gained,
  };
}

export function giftToVillager(
  world: WorldState,
  villagerId: VillagerId,
  itemId: ItemId
): { ok: boolean; text: string; reaction: 'love' | 'like' | 'neutral'; gainedFriendship: number } {
  const state = world.villagers[villagerId];
  const def = VILLAGERS[villagerId];
  if (state.giftedToday) {
    return {
      ok: false,
      text: `${def.name} já recebeu um presente seu hoje. Tente novamente amanhã!`,
      reaction: 'neutral',
      gainedFriendship: 0,
    };
  }
  if (!removeInventory(world, itemId, 1)) {
    return {
      ok: false,
      text: 'Você não possui este item na mochila.',
      reaction: 'neutral',
      gainedFriendship: 0,
    };
  }
  state.giftedToday = true;
  let reaction: 'love' | 'like' | 'neutral' = 'neutral';
  let gained = 15;
  let text = def.neutralGiftReply;
  if (def.lovedItems.includes(itemId)) {
    reaction = 'love';
    gained = 55;
    text = def.loveGiftReply;
  } else if (def.likedItems.includes(itemId)) {
    reaction = 'like';
    gained = 30;
    text = def.likeGiftReply;
  }
  state.friendship = Math.min(600, state.friendship + gained);
  return { ok: true, text, reaction, gainedFriendship: gained };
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

export function sellItemDirect(
  world: WorldState,
  itemId: ItemId,
  qty = 1
): { ok: boolean; message: string; earned: number } {
  const def = ITEMS[itemId];
  if (!def || qty <= 0) return { ok: false, message: 'Item inválido.', earned: 0 };
  if (!removeInventory(world, itemId, qty)) {
    return { ok: false, message: 'Quantidade insuficiente na mochila.', earned: 0 };
  }
  const earned = def.sellPrice * qty;
  world.gold += earned;
  world.totalEarnedAllTime += earned;
  return { ok: true, message: `Vendeu ${qty}x ${def.name} por ${earned} G!`, earned };
}

export function eatItem(
  world: WorldState,
  itemId: ItemId
): { ok: boolean; message: string; restored: number } {
  const def = ITEMS[itemId];
  if (!def || !def.staminaRestore) {
    return { ok: false, message: 'Este item não pode ser consumido.', restored: 0 };
  }
  if (!removeInventory(world, itemId, 1)) {
    return { ok: false, message: 'Você não tem mais este item.', restored: 0 };
  }
  const before = world.player.stamina;
  world.player.stamina = Math.min(world.player.maxStamina, world.player.stamina + def.staminaRestore);
  const restored = world.player.stamina - before;
  return {
    ok: true,
    message: `Comeu ${def.name} (+${restored} Energia)!`,
    restored,
  };
}

function findNearbyVillager(world: WorldState, tx: number, ty: number): VillagerId | null {
  for (const vid of VILLAGER_LIST) {
    const def = VILLAGERS[vid];
    if (def.homeZone !== world.zone) continue;
    const dist = Math.hypot(def.x - tx, def.y - ty);
    const distPlayer = Math.hypot(def.x - world.player.x, def.y - world.player.y);
    if (dist <= 1.2 || distPlayer <= 1.45) {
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

export function performAction(
  world: WorldState,
  activeEntry: HotbarEntry,
  targetOverride?: { tx: number; ty: number },
  rng: () => number = Math.random
): ActionFeedback {
  const { tx, ty } = targetOverride ?? getFacingTile(world.player.x, world.player.y, world.player.dir);
  const tile = getTileAt(world.zone, tx, ty);

  // 1. Farmhouse Door -> Sleep & Save Day
  if (tile === 'house_door') {
    return {
      ok: true,
      sound: 'talk',
      openModal: { type: 'sleep_confirm' },
    };
  }

  // 2. Jeff's Shop Counter -> Open Store
  if (tile === 'shop_counter') {
    return {
      ok: true,
      sound: 'coin',
      openModal: { type: 'shop' },
    };
  }

  // 3. Hot Spring -> Relax & Restore Stamina
  if (tile === 'hotspring') {
    const restored = Math.min(world.player.maxStamina - world.player.stamina, 40);
    world.player.stamina = Math.min(world.player.maxStamina, world.player.stamina + 40);
    world.minutes = Math.min(1380, world.minutes + 20);
    return {
      ok: true,
      message:
        restored > 0
          ? `Banho relaxante na Fonte Termal! (+${restored} Energia)`
          : 'A água quentinha da Fonte Termal acalma o espírito!',
      sound: 'splash',
      particle: { kind: 'steam', tileX: tx, tileY: ty },
    };
  }

  // 4. Shipping Bin -> Ship held/active item (or explain if empty)
  if (tile === 'shipping_bin') {
    const itemToShip: ItemId | null =
      activeEntry.kind === 'item'
        ? activeEntry.id
        : world.player.heldItem;
    if (itemToShip && ITEMS[itemToShip].category !== 'seed' && ITEMS[itemToShip].category !== 'supply') {
      if (removeInventory(world, itemToShip, 1)) {
        world.shippedToday[itemToShip] = (world.shippedToday[itemToShip] ?? 0) + 1;
        const def = ITEMS[itemToShip];
        return {
          ok: true,
          message: `Enviado ${def.name} (${def.sellPrice} G ao dormir)!`,
          sound: 'ship',
          particle: { kind: 'coin', tileX: tx, tileY: ty },
        };
      }
    }
    return {
      ok: false,
      message: 'Segure uma colheita, ovo, leite ou peixe para enviar na Caixa!',
      sound: 'error',
    };
  }

  // 5. Villager Interaction (Talk or Gift)
  const nearbyVillager = findNearbyVillager(world, tx, ty);
  if (nearbyVillager) {
    const giftItem =
      activeEntry.kind === 'item' && ITEMS[activeEntry.id].category !== 'seed'
        ? activeEntry.id
        : world.player.heldItem;

    if (giftItem && activeEntry.kind === 'item') {
      const res = giftToVillager(world, nearbyVillager, giftItem);
      const vDef = VILLAGERS[nearbyVillager];
      return {
        ok: res.ok,
        sound: res.ok ? 'pet' : 'error',
        particle: res.ok ? { kind: 'heart', tileX: vDef.x, tileY: vDef.y } : undefined,
        openModal: {
          type: 'dialogue',
          villagerId: nearbyVillager,
          text: res.text,
          reaction: res.reaction,
        },
      };
    }

    const talk = talkToVillager(world, nearbyVillager);
    const vDef = VILLAGERS[nearbyVillager];
    return {
      ok: true,
      sound: 'talk',
      particle: talk.gainedFriendship > 0 ? { kind: 'heart', tileX: vDef.x, tileY: vDef.y } : undefined,
      openModal: {
        type: 'dialogue',
        villagerId: nearbyVillager,
        text: talk.text,
      },
    };
  }

  // 6. Pick up ground forageables / eggs
  const groundIdx = world.groundItems.findIndex(
    (g) => g.zone === world.zone && Math.hypot(g.x - tx, g.y - ty) <= 0.9
  );
  if (groundIdx !== -1 && activeEntry.kind === 'tool' && activeEntry.id === 'mao') {
    const picked = world.groundItems.splice(groundIdx, 1)[0];
    addInventory(world, picked.itemId, 1);
    return {
      ok: true,
      message: `Pegou ${ITEMS[picked.itemId].name}!`,
      sound: 'harvest',
      particle: { kind: 'sparkle', tileX: picked.x, tileY: picked.y },
    };
  }

  // 7. Animal Interaction (Feed with ração, or Pet & Milk/Collect with hands)
  const animal = findNearbyAnimal(world, tx, ty);
  if (animal) {
    if (activeEntry.kind === 'item' && activeEntry.id === 'racao') {
      if (animal.type === 'dog') {
        animal.heartBubbleTimer = 1.6;
        return {
          ok: true,
          message: `${animal.name} abanou o rabo feliz!`,
          sound: 'pet',
          particle: { kind: 'heart', tileX: animal.x, tileY: animal.y },
        };
      }
      if (!animal.fedToday && removeInventory(world, 'racao', 1)) {
        animal.fedToday = true;
        animal.hearts = Math.min(10, animal.hearts + 1);
        animal.heartBubbleTimer = 1.6;
        return {
          ok: true,
          message: `Alimentou ${animal.name}! Ela ficou super feliz.`,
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

    // Pet or collect product
    if (animal.type === 'cow' && animal.productReady) {
      animal.productReady = false;
      animal.pettedToday = true;
      animal.heartBubbleTimer = 1.6;
      addInventory(world, 'leite', 1);
      return {
        ok: true,
        message: `Ordenhou ${animal.name} e conseguiu Leite Fresco!`,
        sound: 'harvest',
        particle: { kind: 'sparkle', tileX: animal.x, tileY: animal.y },
      };
    }
    if (animal.type === 'chicken' && animal.productReady) {
      animal.productReady = false;
      animal.pettedToday = true;
      animal.heartBubbleTimer = 1.6;
      addInventory(world, 'ovo', 1);
      return {
        ok: true,
        message: `Pegou um Ovo Caipira fresquinho da ${animal.name}!`,
        sound: 'harvest',
        particle: { kind: 'sparkle', tileX: animal.x, tileY: animal.y },
      };
    }
    if (!animal.pettedToday) {
      animal.pettedToday = true;
      animal.hearts = Math.min(10, animal.hearts + 1);
    }
    animal.heartBubbleTimer = 1.6;
    return {
      ok: true,
      message: `${animal.name} adorou o carinho!`,
      sound: 'pet',
      particle: { kind: 'heart', tileX: animal.x, tileY: animal.y },
    };
  }

  // 8. Watering Can refill or Fishing at Water
  if (tile === 'water') {
    if (activeEntry.kind === 'tool' && activeEntry.id === 'regador') {
      world.player.waterCanLevel = world.player.maxWaterCan;
      world.player.actionAnimTimer = 0.25;
      world.player.actionTool = 'regador';
      return {
        ok: true,
        message: 'Regador cheio de água fresca! (20/20)',
        sound: 'water',
        particle: { kind: 'water', tileX: tx, tileY: ty },
      };
    }
    if (activeEntry.kind === 'tool' && activeEntry.id === 'vara') {
      if (world.player.stamina < 6) {
        return { ok: false, message: 'Sem energia! Coma algo ou descanse.', sound: 'error' };
      }
      world.player.stamina = Math.max(0, world.player.stamina - 6);
      world.minutes = Math.min(1380, world.minutes + 15);
      world.player.actionAnimTimer = 0.38;
      world.player.actionTool = 'vara';
      const roll = rng();
      const rareChance = world.zone === 'lake' ? 0.3 : 0.12;
      const catchChance = world.weather === 'chuvoso' ? 0.9 : 0.78;
      if (roll < rareChance) {
        addInventory(world, 'truta_dourada', 1);
        return {
          ok: true,
          message: 'Incrível!! Pescou uma Truta Dourada!',
          sound: 'fish',
          particle: { kind: 'sparkle', tileX: tx, tileY: ty },
        };
      }
      if (roll < catchChance) {
        addInventory(world, 'peixe_rio', 1);
        return {
          ok: true,
          message: 'Pescou um Peixe do Lago!',
          sound: 'fish',
          particle: { kind: 'water', tileX: tx, tileY: ty },
        };
      }
      return {
        ok: true,
        message: 'O peixe escapou... Tente jogar a linha de novo!',
        sound: 'splash',
        particle: { kind: 'water', tileX: tx, tileY: ty },
      };
    }
  }

  // 9. Farm Plot Interactions (only in farm zone)
  if (world.zone === 'farm') {
    const plot = world.plots[plotKey(tx, ty)];
    if (plot) {
      // Harvest mature crop with Hands (or even if pressing A on mature crop with empty hands)
      if (plot.cropId && plot.mature && !plot.wilted) {
        const crop = CROPS[plot.cropId];
        addInventory(world, crop.id, 1);
        world.totalHarvested += 1;
        if (crop.regrowDays) {
          plot.mature = false;
          plot.growthDays = Math.max(0, crop.daysToGrow - crop.regrowDays);
        } else {
          plot.cropId = null;
          plot.growthDays = 0;
          plot.mature = false;
        }
        return {
          ok: true,
          message: `Colheu ${crop.name}!`,
          sound: 'harvest',
          particle: { kind: 'sparkle', tileX: tx, tileY: ty, color: crop.color },
        };
      }

      // Tool: Sickle -> Clear weeds or wilted crops
      if (activeEntry.kind === 'tool' && activeEntry.id === 'foice') {
        world.player.actionAnimTimer = 0.25;
        world.player.actionTool = 'foice';
        if (plot.weed) {
          plot.weed = false;
          world.player.stamina = Math.max(0, world.player.stamina - 2);
          return {
            ok: true,
            message: 'Mato cortado!',
            sound: 'hoe',
            particle: { kind: 'leaf', tileX: tx, tileY: ty },
          };
        }
        if (plot.wilted) {
          plot.cropId = null;
          plot.wilted = false;
          plot.growthDays = 0;
          plot.mature = false;
          return {
            ok: true,
            message: 'Planta murcha removida.',
            sound: 'hoe',
            particle: { kind: 'leaf', tileX: tx, tileY: ty },
          };
        }
        return { ok: false, message: 'Use a Foice em mato ou plantas murchas.', sound: 'error' };
      }

      // Tool: Hoe -> Till soil
      if (activeEntry.kind === 'tool' && activeEntry.id === 'enxada') {
        if (world.season === 'inverno') {
          return {
            ok: false,
            message: 'O solo está congelado no Inverno! Cuide dos animais e pesque.',
            sound: 'error',
          };
        }
        if (plot.weed) {
          return { ok: false, message: 'Corte o mato com a Foice primeiro!', sound: 'error' };
        }
        if (plot.tilled) {
          return { ok: false, message: 'Este terreno já está arado.', sound: 'error' };
        }
        if (world.player.stamina < 4) {
          return { ok: false, message: 'Energia baixa! Coma uma erva ou durma.', sound: 'error' };
        }
        world.player.stamina -= 4;
        world.player.actionAnimTimer = 0.25;
        world.player.actionTool = 'enxada';
        plot.tilled = true;
        plot.watered = world.weather === 'chuvoso';
        return {
          ok: true,
          message: 'Solo arado!',
          sound: 'hoe',
          particle: { kind: 'dirt', tileX: tx, tileY: ty },
        };
      }

      // Tool: Watering Can -> Water tilled soil
      if (activeEntry.kind === 'tool' && activeEntry.id === 'regador') {
        if (!plot.tilled) {
          return { ok: false, message: 'Are a terra com a Enxada antes de regar.', sound: 'error' };
        }
        if (world.player.waterCanLevel <= 0) {
          return {
            ok: false,
            message: 'Regador vazio! Encha-o no lago ao sudeste da fazenda.',
            sound: 'error',
          };
        }
        if (world.player.stamina < 3) {
          return { ok: false, message: 'Sem energia! Coma algo ou durma.', sound: 'error' };
        }
        world.player.stamina -= 3;
        world.player.waterCanLevel -= 1;
        world.player.actionAnimTimer = 0.26;
        world.player.actionTool = 'regador';
        plot.watered = true;
        return {
          ok: true,
          message: 'Terra regada!',
          sound: 'water',
          particle: { kind: 'water', tileX: tx, tileY: ty },
        };
      }

      // Item: Plant Seed
      if (activeEntry.kind === 'item' && ITEMS[activeEntry.id].category === 'seed') {
        const seedDef = ITEMS[activeEntry.id];
        if (world.season === 'inverno') {
          return { ok: false, message: 'Sementes não brotam no Inverno.', sound: 'error' };
        }
        if (seedDef.season && seedDef.season !== world.season) {
          return {
            ok: false,
            message: `${seedDef.name} só cresce na estação ${SEASON_META[seedDef.season].name}!`,
            sound: 'error',
          };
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
        if (world.weather === 'chuvoso') {
          plot.watered = true;
        }
        return {
          ok: true,
          message: `Plantou ${seedDef.name}! Não esqueça de regar.`,
          sound: 'seed',
          particle: { kind: 'dirt', tileX: tx, tileY: ty },
        };
      }
    }
  }

  // 10. Eating edible item if holding it and nothing else to interact with
  if (activeEntry.kind === 'item' && ITEMS[activeEntry.id].staminaRestore && world.player.stamina < world.player.maxStamina) {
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

export function advanceDay(world: WorldState, rng: () => number = Math.random): DaySummary {
  const completedDay = world.day;
  const completedSeason = world.season;
  const completedYear = world.year;

  // 1. Tally Shipped Items
  const shipped: ShippedEntry[] = [];
  let totalEarned = 0;
  for (const [id, qty] of Object.entries(world.shippedToday)) {
    const itemId = id as ItemId;
    if (!qty || qty <= 0) continue;
    const unitPrice = ITEMS[itemId].sellPrice;
    const total = unitPrice * qty;
    shipped.push({ itemId, quantity: qty, unitPrice, total });
    totalEarned += total;
  }
  world.gold += totalEarned;
  world.totalEarnedAllTime += totalEarned;
  world.shippedToday = {};

  // 2. Advance Calendar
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
  const nextWeather = seasonChanged ? rollWeather(nextSeason, rng) : world.tomorrowWeather;
  const nextTomorrowWeather = rollWeather(nextSeason, rng);

  world.day = nextDay;
  world.season = nextSeason;
  world.year = nextYear;
  world.weather = nextWeather;
  world.tomorrowWeather = nextTomorrowWeather;
  world.minutes = 360; // 06:00 AM

  // 4. Grow & Update Farm Plots
  let cropsGrown = 0;
  let cropsWilted = 0;
  for (const plot of Object.values(world.plots)) {
    if (plot.cropId && !plot.wilted) {
      const crop = CROPS[plot.cropId];
      if (crop.season !== nextSeason) {
        plot.wilted = true;
        plot.mature = false;
        cropsWilted += 1;
      } else if (plot.watered || prevWasRain) {
        if (!plot.mature) {
          plot.growthDays += 1;
          cropsGrown += 1;
          if (plot.growthDays >= crop.daysToGrow) {
            plot.mature = true;
          }
        }
      }
    }
    // Reset watering for morning unless it is raining today!
    plot.watered = plot.tilled && nextWeather === 'chuvoso';
  }

  // 5. Animals overnight reset & daily production
  for (const animal of world.animals) {
    if (animal.type === 'chicken' || animal.type === 'cow') {
      animal.productReady = true;
    }
    animal.pettedToday = false;
    animal.fedToday = false;
    animal.heartBubbleTimer = 0;
  }

  // 6. Respawn daily ground forageables & morning egg
  world.groundItems = createDailyGroundItems(nextSeason, nextDay);

  // 7. Reset Villager daily flags
  for (const vid of VILLAGER_LIST) {
    world.villagers[vid].talkedToday = false;
    world.villagers[vid].giftedToday = false;
  }

  // 8. Refresh Player at Farmhouse porch
  world.zone = 'farm';
  world.player.x = 4;
  world.player.y = 4.5;
  world.player.dir = 'down';
  world.player.stamina = world.player.maxStamina;

  const isFestivalTomorrow = nextDay === FESTIVAL_DAY;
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
    festivalName: isFestivalTomorrow ? SEASON_META[nextSeason].festivalName : undefined,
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

export function deserializeWorld(raw: string): WorldState | null {
  try {
    const parsed = JSON.parse(raw) as WorldState;
    if (!parsed || typeof parsed !== 'object' || parsed.version !== SAVE_VERSION) {
      return null;
    }
    if (!parsed.player || !parsed.plots || !parsed.villagers || !parsed.season) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}
