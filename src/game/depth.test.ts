import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceDay,
  changeMineFloor,
  cookRecipe,
  createDailyMineNodes,
  createInitialWorldState,
  deserializeWorld,
  giftToVillager,
  performAction,
  plotKey,
  resolveFishingCatch,
  restAtMineHotspring,
  sellItemDirect,
  serializeWorld,
  travelToMineFloor,
  travelToZone,
  upgradeTool,
} from './engine';
import {
  LEGENDARY_FISH,
  MINE_MAX_FLOOR,
  animalProductItem,
  animalProductQuality,
  computeDishQuality,
  cooperativeDemandHints,
  getToolAreaTiles,
  legendaryFishAvailable,
  marketMultiplier,
  mineFloorInfo,
  saleUnitPrice,
} from './depth';
import { RECIPES } from './quests';
import { ITEMS } from './data';

test('v0.5.0 mina: 30 andares, marcos/elevador e andares especiais', () => {
  const world = createInitialWorldState();
  travelToZone(world, 'mine');

  // Elevador não para em marco não alcançado; escada desce livre.
  assert.equal(travelToMineFloor(world, 10, { viaElevator: true }).ok, false);
  assert.equal(changeMineFloor(world, 1).ok, true);
  assert.equal(world.mineFloor, 2);

  // Marco 5 desbloqueia elevador + Fruto da Terra (regra antiga).
  const f5 = travelToMineFloor(world, 5);
  assert.equal(f5.ok, true);
  assert.equal(f5.powerBerryFound, true);
  assert.ok(world.mineCheckpoints?.includes(5));
  assert.equal(travelToMineFloor(world, 1, { viaElevator: true }).ok, true);
  assert.equal(travelToMineFloor(world, 5, { viaElevator: true }).ok, true);

  // Andares especiais têm nome, baús e fonte.
  assert.equal(mineFloorInfo(10).kind, 'tesouro');
  assert.equal(mineFloorInfo(15).kind, 'termal');
  assert.equal(mineFloorInfo(20).kind, 'lago');
  assert.equal(mineFloorInfo(25).kind, 'camara_antiga');
  assert.equal(mineFloorInfo(30).kind, 'coracao');
  assert.ok(createDailyMineNodes(1, 10).some((n) => n.tier === 'treasure'));
  assert.ok(createDailyMineNodes(1, 15).some((n) => n.tier === 'hotspring'));
  assert.ok(createDailyMineNodes(1, 30).some((n) => n.tier === 'crystal'));
  assert.ok(createDailyMineNodes(1, 16).some((n) => n.tier === 'titanium'));

  // Fonte termal subterrânea restaura uma vez por visita ao andar.
  travelToMineFloor(world, 15);
  world.player.stamina = 20;
  world.player.fatigue = 60;
  const rest = restAtMineHotspring(world);
  assert.equal(rest.ok, true);
  assert.equal(world.player.stamina, 75);
  assert.equal(world.player.fatigue, 5);
  assert.equal(restAtMineHotspring(world).ok, false);

  // Câmara antiga: segredo + picareta de Titânio; fundo: Coração de Cristal.
  const f25 = travelToMineFloor(world, 25);
  assert.equal(f25.secretUnlocked, 'mine_ancient_chamber');
  assert.equal(world.player.toolTiers.picareta, 5);
  const f30 = travelToMineFloor(world, MINE_MAX_FLOOR);
  assert.equal(f30.secretUnlocked, 'mine_crystal_heart');
  assert.equal(world.stats.maxMineFloor, 30);
  assert.equal(changeMineFloor(world, 1).ok, false);
  assert.ok((world.inventory.cristal_lunar ?? 0) >= 1);
});

test('v0.5.0 mina: baú de tesouro e picareta em área nos tiers altos', () => {
  const world = createInitialWorldState();
  travelToZone(world, 'mine');
  travelToMineFloor(world, 10);
  const chest = world.mineNodes.find((n) => n.tier === 'treasure')!;
  const goldBefore = world.gold;
  const open = performAction(world, { kind: 'tool', id: 'mao' }, { tx: chest.x, ty: chest.y }, () => 0.1);
  assert.equal(open.ok, true);
  assert.ok(world.gold > goldBefore);
  assert.equal(chest.mined, true);

  // Enxada não minera mais; picareta Prata+ quebra veios vizinhos da área.
  travelToMineFloor(world, 1);
  const node = world.mineNodes.find((n) => n.tier === 'copper')!;
  const wrong = performAction(world, { kind: 'tool', id: 'enxada' }, { tx: node.x, ty: node.y });
  assert.equal(wrong.ok, false);
  assert.match(wrong.message ?? '', /Picareta/);
  world.player.toolTiers.picareta = 4;
  world.player.dir = 'right';
  const mined = performAction(world, { kind: 'tool', id: 'picareta' }, { tx: node.x, ty: node.y }, () => 0.5);
  assert.equal(mined.ok, true);
  assert.equal(node.mined, true);
});

test('v0.5.0 pesca lendária: condições, coleção, segredo e lago subterrâneo', () => {
  assert.equal(LEGENDARY_FISH.length, 5);
  const world = createInitialWorldState();

  // Dourado Real: primavera + chuva + manhã no lago.
  world.season = 'primavera';
  world.weather = 'chuvoso';
  world.minutes = 480;
  assert.equal(legendaryFishAvailable(world, 'lake')?.itemId, 'dourado_real');
  world.weather = 'ensolarado';
  assert.equal(legendaryFishAvailable(world, 'lake'), null);
  world.weather = 'chuvoso';
  travelToZone(world, 'lake');
  const caught = resolveFishingCatch(world, 'lake', 'perfect', () => 0.01);
  assert.equal(caught.ok, true);
  assert.match(caught.message ?? '', /Dourado Real/);
  assert.deepEqual(world.legendaryFishCaught, ['dourado_real']);
  assert.ok(world.discoveredSecrets.includes('legendary_fisher'));

  // Bagre de Cristal no lago subterrâneo (andar 20) fora do inverno.
  world.season = 'verao';
  world.weather = 'ensolarado';
  world.minutes = 600;
  travelToZone(world, 'mine');
  travelToMineFloor(world, 20);
  assert.equal(legendaryFishAvailable(world, 'mine')?.itemId, 'bagre_cristal');
  const bagre = resolveFishingCatch(world, 'mine', 'perfect', () => 0.01);
  assert.match(bagre.message ?? '', /Bagre de Cristal/);
  assert.equal(world.legendaryFishCaught?.length, 2);
});

test('v0.5.0 cozinha: qualidade por ingrediente/variedade, preço e presente', () => {
  const sopa = RECIPES.find((r) => r.id === 'rec_sopa_nabo')!;
  const pave = RECIPES.find((r) => r.id === 'rec_pave_morango')!;
  const moqueca = RECIPES.find((r) => r.id === 'rec_moqueca_lendaria')!;
  assert.equal(computeDishQuality(sopa, 1), 0);
  assert.equal(computeDishQuality(pave, 1), 2); // dois ingredientes bons + variedade
  assert.equal(computeDishQuality(moqueca, 1), 2);

  const world = createInitialWorldState();
  world.upgrades.kitchen = true;
  world.inventory.dourado_real = 1;
  world.inventory.tomate = 1;
  world.inventory.pimentao = 1;
  const cooked = cookRecipe(world, 'rec_moqueca_lendaria');
  assert.equal(cooked.ok, true);
  assert.equal(cooked.quality, 2);
  assert.equal(cooked.secretUnlocked, 'masterpiece_dish');
  assert.deepEqual(world.dishQuality?.moqueca_lendaria, [0, 0, 1]);

  // Obra-prima vende por 80% a mais que o preço de mercado normal.
  const normal = saleUnitPrice(world, 'moqueca_lendaria', 0).unitPrice;
  const obra = saleUnitPrice(world, 'moqueca_lendaria', 2).unitPrice;
  assert.ok(obra >= Math.round(normal * 1.75));
  const sold = sellItemDirect(world, 'moqueca_lendaria', 1);
  assert.equal(sold.earned, obra);
  assert.deepEqual(world.dishQuality?.moqueca_lendaria, [0, 0, 0]);

  // Presente de prato Boa rende amizade extra.
  world.inventory.leite = 1;
  world.inventory.erva_azul = 1;
  assert.equal(cookRecipe(world, 'rec_leite_ervas').quality, 1);
  const before = world.villagers.popuri.friendship;
  const gift = giftToVillager(world, 'popuri', 'leite_ervas');
  assert.equal(gift.ok, true);
  assert.ok(world.villagers.popuri.friendship - before >= 11);
  assert.match(gift.text, /Boa/);
});

test('v0.5.0 animais: afeto (ração+carinho+conversa) e produto normal/boa/ouro', () => {
  const world = createInitialWorldState();
  const chicken = world.animals.find((a) => a.type === 'chicken')!;
  assert.equal(animalProductQuality({ ...chicken, hearts: 1 }, 1), 0);
  assert.equal(animalProductQuality({ ...chicken, hearts: 3 }, 1), 1);
  assert.equal(animalProductQuality({ ...chicken, hearts: 7 }, 1), 2);
  assert.equal(animalProductItem(chicken, 1), 'ovo_bom');
  assert.equal(animalProductItem(chicken, 2), 'ovo_dourado');

  // Carinho + conversa no mesmo dia somam afeto; ração agenda o produto.
  world.player.x = chicken.x;
  world.player.y = chicken.y + 0.5;
  world.player.dir = 'up';
  const target = { tx: Math.round(chicken.x), ty: Math.round(chicken.y) };
  const heartsBefore = chicken.hearts;
  assert.equal(performAction(world, { kind: 'tool', id: 'mao' }, target).ok, true);
  const talk = performAction(world, { kind: 'tool', id: 'mao' }, target);
  assert.match(talk.message ?? '', /conversou/);
  assert.ok(chicken.hearts > heartsBefore + 0.4);
  assert.equal(performAction(world, { kind: 'item', id: 'racao' }, target).ok, true);

  chicken.hearts = 3; // faixa Boa
  advanceDay(world, () => 0.1);
  assert.equal(chicken.productReady, true);
  assert.equal(chicken.productQuality, 1);
  assert.equal(chicken.talkedToday, false);
  world.player.x = chicken.x;
  world.player.y = chicken.y + 0.5;
  const collect = performAction(world, { kind: 'tool', id: 'mao' }, target);
  assert.match(collect.message ?? '', /Ovo Bom/);
  assert.equal(world.inventory.ovo_bom, 1);
});

test('v0.5.0 ferramentas separadas: funções, área de efeito e forja até Titânio', () => {
  // Área: comum 1, cobre linha 2, ouro faixa larga, titânio faixa cheia.
  assert.equal(getToolAreaTiles(10, 10, 'right', 0).length, 1);
  assert.equal(getToolAreaTiles(10, 10, 'right', 1).length, 2);
  assert.ok(getToolAreaTiles(10, 10, 'right', 3).length > 4);
  assert.equal(getToolAreaTiles(10, 10, 'right', 5).length, 18);

  const world = createInitialWorldState();
  // Pedra: só picareta. Galho: só machado. Mato: só foice.
  assert.equal(performAction(world, { kind: 'tool', id: 'enxada' }, { tx: 9, ty: 8 }).ok, false);
  assert.equal(performAction(world, { kind: 'tool', id: 'foice' }, { tx: 3, ty: 8 }).ok, false);
  assert.equal(performAction(world, { kind: 'tool', id: 'machado' }, { tx: 3, ty: 8 }).ok, true);
  assert.equal(world.inventory.madeira, 1);
  assert.equal(performAction(world, { kind: 'tool', id: 'picareta' }, { tx: 9, ty: 8 }).ok, true);
  assert.equal(world.inventory.pedra, 1);

  // Forja da picareta até Titânio com titânio da mina profunda.
  world.gold = 99999;
  world.inventory.madeira = 99;
  world.inventory.minerio_cobre = 9;
  world.inventory.minerio_prata = 9;
  world.inventory.minerio_ouro = 9;
  world.inventory.minerio_mitril = 9;
  world.inventory.minerio_titanio = 9;
  for (let tier = 1; tier <= 5; tier++) {
    world.player.toolExp.picareta = 100;
    assert.equal(upgradeTool(world, 'picareta').ok, true);
    assert.equal(world.player.toolTiers.picareta, tier);
  }
  assert.equal(upgradeTool(world, 'picareta').ok, false);
  assert.ok(world.plots[plotKey(9, 8)]);
});

test('v0.5.0 economia: variação amigável, alta garantida, demanda e resumo', () => {
  const world = createInitialWorldState();
  // Alta do dia continua exatamente +35% (regra antiga).
  assert.equal(marketMultiplier(world, 'nabo', 'nabo'), 1.35);
  // Fora da alta, a variação fica numa faixa amigável.
  for (const itemId of ['batata', 'milho', 'diamante', 'peixe_rio', 'queijo_artesanal'] as const) {
    const mult = marketMultiplier(world, itemId, world.surgeItemToday);
    assert.ok(mult >= 0.88 && mult <= 1.22, `${itemId} ${mult}`);
  }
  // Determinístico: mesmo dia, mesmo preço.
  assert.equal(
    saleUnitPrice(world, 'milho').unitPrice,
    saleUnitPrice(world, 'milho').unitPrice
  );
  const hints = cooperativeDemandHints(world);
  assert.equal(hints.length, 4);
  assert.equal(hints[0].itemId, world.surgeItemToday);

  // Envio de prato obra-prima fecha separado no resumo, com nota de mercado.
  world.upgrades.kitchen = true;
  world.inventory.dourado_real = 1;
  world.inventory.tomate = 1;
  world.inventory.pimentao = 1;
  cookRecipe(world, 'rec_moqueca_lendaria');
  const ship = performAction(world, { kind: 'item', id: 'moqueca_lendaria' }, { tx: 7, ty: 4 });
  assert.equal(ship.ok, true);
  assert.match(ship.message ?? '', /Obra-prima/);
  const summary = advanceDay(world, () => 0.1);
  const entry = summary.shipped.find((e) => e.itemId === 'moqueca_lendaria');
  assert.equal(entry?.quality, 2);
  assert.ok((entry?.unitPrice ?? 0) > ITEMS.moqueca_lendaria.sellPrice);
  assert.match(summary.marketNote ?? '', /Cooperativa pagou/);
});

test('v0.5.0 save: migração de save antigo herda ferramentas e campos novos', () => {
  const world = createInitialWorldState();
  world.player.toolTiers.enxada = 3;
  world.player.toolExp.enxada = 40;
  world.player.toolTiers.foice = 2;
  world.stats.maxMineFloor = 12;
  const legacy = JSON.parse(serializeWorld(world));
  legacy.version = 4;
  delete legacy.player.toolTiers.picareta;
  delete legacy.player.toolTiers.machado;
  delete legacy.player.toolExp.picareta;
  delete legacy.player.toolExp.machado;
  delete legacy.dishQuality;
  delete legacy.shippedDishQuality;
  delete legacy.mineCheckpoints;
  delete legacy.legendaryFishCaught;
  for (const a of legacy.animals) {
    delete a.talkedToday;
    delete a.productQuality;
  }
  const migrated = deserializeWorld(JSON.stringify(legacy));
  assert.ok(migrated);
  assert.equal(migrated.player.toolTiers.picareta, 3);
  assert.equal(migrated.player.toolExp.picareta, 40);
  assert.equal(migrated.player.toolTiers.machado, 2);
  assert.deepEqual(migrated.mineCheckpoints, [5, 10]);
  assert.deepEqual(migrated.legendaryFishCaught, []);
  assert.deepEqual(migrated.dishQuality, {});

  // Roundtrip novo preserva qualidade, coleção e marcos.
  migrated.dishQuality = { pave_morango: [0, 1, 0] };
  migrated.legendaryFishCaught = ['dourado_real'];
  const restored = deserializeWorld(serializeWorld(migrated));
  assert.ok(restored);
  assert.deepEqual(restored.dishQuality?.pave_morango, [0, 1, 0]);
  assert.deepEqual(restored.legendaryFishCaught, ['dourado_real']);
  assert.deepEqual(restored.mineCheckpoints, [5, 10]);
});
