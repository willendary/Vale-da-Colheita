import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SAVE_VERSION,
  advanceDay,
  applyEffort,
  buyAnimal,
  buyFarmUpgrade,
  buyItem,
  canWalkTo,
  changeMineFloor,
  claimQuestReward,
  completeDailyBounty,
  cookRecipe,
  craftArtisanItem,
  createInitialWorldState,
  describeFacingTarget,
  deserializeWorld,
  donateToMuseum,
  eatItem,
  giftToVillager,
  hireSprite,
  participateInFestival,
  performAction,
  plotKey,
  resolveFishingCatch,
  serializeWorld,
  talkToVillager,
  toggleMountHorse,
  travelToZone,
  upgradeTool,
  whistleAnimals,
} from './engine';
import {
  CROPS,
  DAYS_PER_SEASON,
  FESTIVAL_DAY,
  ITEMS,
  MAP_COLS,
  MAP_ROWS,
  VILLAGER_LIST,
  ZONE_LIST,
  ZONE_MAPS,
  isShopOpenNow,
} from './data';
import { ACHIEVEMENTS, QUESTS, RECIPES } from './quests';
import { ARTISAN_RECIPES, MUSEUM_DONATABLE_ITEMS } from './expansion';

test('32x22 expanded 6-zone world starts with 160 farm plots, 24 greenhouse plots, 10 villagers, and v4 defaults', () => {
  assert.equal(MAP_COLS, 32);
  assert.equal(MAP_ROWS, 22);
  assert.equal(ZONE_LIST.length, 6);
  assert.equal(VILLAGER_LIST.length, 10);
  assert.equal(Object.keys(CROPS).length, 13);
  assert.equal(RECIPES.length, 26);
  assert.equal(QUESTS.length, 36);
  assert.equal(ACHIEVEMENTS.length, 36);
  assert.equal(ARTISAN_RECIPES.length, 11);
  assert.equal(MUSEUM_DONATABLE_ITEMS.length, 20);

  for (const z of ZONE_LIST) {
    assert.equal(ZONE_MAPS[z].tiles.length, MAP_ROWS);
    assert.equal(ZONE_MAPS[z].tiles[0].length, MAP_COLS);
  }

  const world = createInitialWorldState();
  assert.equal(world.version, SAVE_VERSION);
  assert.equal(world.season, 'primavera');
  assert.equal(world.day, 1);
  assert.equal(world.gold, 250);
  assert.equal(world.player.fatigue, 0);
  assert.equal(Object.keys(world.plots).length, 160);
  assert.equal(Object.keys(world.greenhousePlots).length, 24);
  assert.equal(world.orchardTrees.length, 6);
  assert.equal(world.beehives.length, 3);
  assert.equal(world.dailyBounties.length, 2);
  assert.equal(canWalkTo('farm', world.player.x, world.player.y, world), true);
  assert.equal(world.plots[plotKey(4, 8)].cropId, 'nabo');
  assert.equal(world.plots[plotKey(4, 8)].mature, false);
  assert.ok(world.mailbox.length >= 5);
  assert.equal(world.animals.length, 2);
  assert.ok(world.mineNodes.length >= 12);
});

test('farming cycle: clear debris, till, apply fertilizer, plant, water 4 days, harvest fertilized/giant crop', () => {
  const world = createInitialWorldState();

  const stoneTile = { tx: 9, ty: 8 };
  assert.equal(world.plots[plotKey(stoneTile.tx, stoneTile.ty)].stone, true);
  assert.equal(performAction(world, { kind: 'tool', id: 'picareta' }, stoneTile).ok, true);
  assert.equal(world.plots[plotKey(stoneTile.tx, stoneTile.ty)].stone, false);
  assert.equal(world.inventory.pedra, 1);

  const branchTile = { tx: 3, ty: 8 };
  assert.equal(performAction(world, { kind: 'tool', id: 'machado' }, branchTile).ok, true);
  assert.equal(world.inventory.madeira, 1);

  const tx = 7;
  const ty = 8;
  assert.equal(performAction(world, { kind: 'tool', id: 'enxada' }, { tx, ty }).ok, true);
  assert.equal(performAction(world, { kind: 'item', id: 'adubo' }, { tx, ty }).ok, true);
  assert.equal(world.plots[plotKey(tx, ty)].fertilized, true);
  assert.equal(performAction(world, { kind: 'item', id: 'semente_nabo' }, { tx, ty }).ok, true);

  for (let i = 0; i < CROPS.nabo.daysToGrow; i++) {
    world.plots[plotKey(tx, ty)].watered = true;
    advanceDay(world, () => 0.1);
  }
  assert.equal(world.plots[plotKey(tx, ty)].mature, true);

  const harvestRes = performAction(world, { kind: 'tool', id: 'mao' }, { tx, ty }, () => 0.01);
  assert.equal(harvestRes.ok, true);
  assert.equal(world.inventory.nabo, 3);
  assert.ok(world.skills.lavoura.xp > 0 || world.skills.lavoura.level > 1);
});

test('30-day calendar wilts outdoor crops on rollover while Crystal Greenhouse protects out-of-season crops', () => {
  assert.equal(DAYS_PER_SEASON, 30);
  const world = createInitialWorldState();
  world.inventory.semente_milho = 2;

  const wrongSeason = performAction(world, { kind: 'item', id: 'semente_milho' }, { tx: 5, ty: 8 });
  assert.equal(wrongSeason.ok, false);
  assert.match(wrongSeason.message ?? '', /Verão/);

  world.upgrades.greenhouse = true;
  travelToZone(world, 'orchard');
  const ghPlotKey = plotKey(5, 4);
  assert.ok(world.greenhousePlots[ghPlotKey]);
  const plantGh = performAction(world, { kind: 'item', id: 'semente_milho' }, { tx: 5, ty: 4 });
  assert.equal(plantGh.ok, true);
  world.greenhousePlots[ghPlotKey].watered = true;

  world.day = DAYS_PER_SEASON;
  const summary = advanceDay(world, () => 0.2);
  assert.equal(summary.nextSeason, 'verao');
  assert.equal(world.plots[plotKey(4, 8)].wilted, true);
  assert.equal(world.greenhousePlots[ghPlotKey].wilted, false);
  assert.equal(world.greenhousePlots[ghPlotKey].growthDays, 1);
});

test('Orchard fruit trees, beehives, Artisan Workshop, Aprendizes da Cooperativa, and Museum donations', () => {
  const world = createInitialWorldState();
  const orch = travelToZone(world, 'orchard');
  assert.equal(orch.triggeredCutsceneId, 'orchard_discovery');

  const tree = world.orchardTrees[0];
  assert.equal(tree.fruitReady, true);
  const treeRes = performAction(world, { kind: 'tool', id: 'mao' }, { tx: tree.x, ty: tree.y });
  assert.equal(treeRes.ok, true);
  assert.equal(world.inventory[tree.fruitItemId], 2);

  const hive = world.beehives[0];
  assert.equal(hive.honeyReady, true);
  const hiveRes = performAction(world, { kind: 'tool', id: 'mao' }, { tx: hive.x, ty: hive.y });
  assert.equal(hiveRes.ok, true);
  assert.ok((world.inventory.mel_puro ?? 0) + (world.inventory.mel_floral ?? 0) >= 1);

  world.inventory.morango = 2;
  const craftRes = craftArtisanItem(world, 'art_geleia_morango');
  assert.equal(craftRes.ok, true);
  assert.equal(world.inventory.geleia_morango, 1);
  assert.equal(world.stats.totalArtisanCrafted, 1);

  world.gold = 2000;
  assert.equal(hireSprite(world, 'water').ok, true);
  assert.equal(hireSprite(world, 'animals').ok, true);
  assert.equal(world.sprites.waterDaysLeft, 3);
  assert.equal(world.sprites.animalsDaysLeft, 3);

  const daySum = advanceDay(world, () => 0.1);
  assert.ok(daySum.spritesHelpedSummary?.includes('Beto'));
  assert.ok(daySum.spritesHelpedSummary?.includes('Nino'));
  assert.equal(world.sprites.waterDaysLeft, 2);
  assert.equal(world.animals.find((a) => a.type === 'chicken')?.productReady, true);

  world.inventory.diamante = 1;
  const beforeGold = world.gold;
  const don = donateToMuseum(world, 'diamante');
  assert.equal(don.ok, true);
  assert.ok(world.museumDonated.includes('diamante'));
  assert.ok(world.gold > beforeGold);
  assert.equal(donateToMuseum(world, 'diamante').ok, false);
});

test('30-floor mine, Mitril Tier 4 forging, and Fruto da Terra reward on Floor 5', () => {
  const world = createInitialWorldState();
  const mineRes = travelToZone(world, 'mine');
  assert.equal(mineRes.triggeredCutsceneId, 'mine_discovery');

  const copperNode = world.mineNodes.find((n) => n.tier === 'copper' && !n.mined)!;
  assert.equal(canWalkTo('mine', copperNode.x, copperNode.y, world), false);
  assert.equal(
    performAction(world, { kind: 'tool', id: 'picareta' }, { tx: copperNode.x, ty: copperNode.y }, () => 0.2).ok,
    true
  );
  assert.equal(canWalkTo('mine', copperNode.x, copperNode.y, world), true);

  const f5 = changeMineFloor(world, 4);
  assert.equal(f5.ok, true);
  assert.equal(world.mineFloor, 5);
  assert.equal(f5.powerBerryFound, true);
  assert.equal(world.player.maxStamina, 115);
  assert.ok(world.mineNodes.some((n) => n.tier === 'mithril'));

  world.gold = 25000;
  world.inventory.minerio_cobre = 10;
  world.inventory.minerio_prata = 10;
  world.inventory.minerio_ouro = 10;
  world.inventory.minerio_mitril = 10;
  world.inventory.madeira = 50;
  for (let t = 1; t <= 4; t++) {
    world.player.toolExp.regador = 100;
    const upg = upgradeTool(world, 'regador');
    assert.equal(upg.ok, true);
    assert.equal(world.player.toolTiers.regador, t);
  }
  assert.equal(world.player.maxWaterCan, 80);
});

test('Horse riding, whistle, Fishing Minigame resolution, Festivals, Daily Bounties, Marriage & Market Surge', () => {
  const world = createInitialWorldState();
  world.gold = 20000;

  assert.equal(buyAnimal(world, 'horse').ok, true);
  assert.equal(toggleMountHorse(world).mounted, true);
  assert.equal(whistleAnimals(world).ok, true);

  travelToZone(world, 'beach');
  const startFish = performAction(world, { kind: 'tool', id: 'vara' }, { tx: 15, ty: 19 });
  assert.equal(startFish.ok, true);
  assert.ok(startFish.startFishing);
  const catchRes = resolveFishingCatch(world, 'beach', 'perfect', () => 0.05);
  assert.equal(catchRes.ok, true);
  assert.equal(world.stats.totalFishCaught, 1);

  const bounty = world.dailyBounties[0];
  world.inventory[bounty.itemId] = bounty.qty;
  assert.equal(completeDailyBounty(world, bounty.id).ok, true);
  assert.equal(world.stats.totalBountiesCompleted, 1);

  world.day = FESTIVAL_DAY;
  const fest = participateInFestival(world);
  assert.equal(fest.ok, true);
  assert.equal(fest.powerBerryFound, true);
  assert.equal(world.stats.totalFestivalsWon, 1);

  world.villagers.popuri.friendship = 520;
  world.inventory.buque_vale = 1;
  assert.equal(giftToVillager(world, 'popuri', 'buque_vale').ok, true);
  assert.equal(world.story.datingId, 'popuri');
  world.inventory.pena_azul = 1;
  const prop = giftToVillager(world, 'popuri', 'pena_azul');
  assert.equal(prop.ok, true);
  assert.equal(prop.triggeredCutsceneId, 'blue_feather_proposal');
  assert.equal(world.story.spouseId, 'popuri');

  const spouseTalk = talkToVillager(world, 'popuri');
  assert.ok(spouseTalk.bonusGiftItem);

  travelToZone(world, 'farm');
  world.surgeItemToday = 'nabo';
  world.inventory.nabo = 2;
  assert.equal(performAction(world, { kind: 'item', id: 'nabo' }, { tx: 7, ty: 4 }).ok, true);
  const summary = advanceDay(world, () => 0.1);
  // v1.0.0: EM ALTA (+35%) + bônus de arranque da cooperativa no ano 1 (+10%).
  assert.equal(summary.totalEarned, Math.round(ITEMS.nabo.sellPrice * 1.35 * 1.1));
  assert.equal(world.earningsHistory.length, 1);
});

test('stamina/fatigue fainting, shop hours, cooking, upgrades, quests, facing inspector, and v3 -> v4 save migration', () => {
  const world = createInitialWorldState();

  world.player.waterCanLevel = 3;
  assert.equal(performAction(world, { kind: 'tool', id: 'regador' }, { tx: 10, ty: 4 }).ok, true);
  assert.equal(world.player.waterCanLevel, world.player.maxWaterCan);
  world.player.x = 5;
  world.player.y = 5;
  world.player.dir = 'up';
  assert.match(describeFacingTarget(world) ?? '', /Casa da Fazenda/);

  world.player.stamina = 4;
  world.player.fatigue = 92;
  world.weather = 'chuvoso';
  world.minutes = 1260;
  assert.equal(applyEffort(world, 6).fainted, true);
  const faintSum = advanceDay(world, () => 0.1, { fainted: true });
  assert.equal(faintSum.fainted, true);
  assert.equal(world.minutes, 600);
  assert.equal(isShopOpenNow(7, 600).open, false);
  assert.equal(isShopOpenNow(1, 600).open, true);

  world.gold = 25000;
  world.inventory.madeira = 100;
  world.inventory.pedra = 100;
  assert.equal(buyFarmUpgrade(world, 'kitchen').ok, true);
  assert.equal(buyFarmUpgrade(world, 'expandedBag').ok, true);
  assert.equal(buyFarmUpgrade(world, 'sprinklerWell').ok, true);
  assert.equal(buyItem(world, 'semente_nabo', 1).ok, true);

  world.inventory.nabo = 2;
  assert.equal(cookRecipe(world, 'rec_sopa_nabo').ok, true);
  assert.equal(world.stats.totalMealsCooked, 1);

  world.player.stamina = 40;
  world.player.fatigue = 20;
  assert.equal(eatItem(world, 'sopa_nabo').ok, true);

  world.totalHarvested = 10;
  assert.equal(claimQuestReward(world, 'q_first_harvest').ok, true);

  const json = serializeWorld(world);
  const restored = deserializeWorld(json);
  assert.ok(restored);
  assert.equal(restored.version, SAVE_VERSION);

  const legacyV3 = JSON.parse(json);
  legacyV3.version = 3;
  delete legacyV3.villagers.gotz;
  delete legacyV3.villagers.mary;
  delete legacyV3.greenhousePlots;
  delete legacyV3.orchardTrees;
  delete legacyV3.beehives;
  delete legacyV3.skills;
  delete legacyV3.sprites;
  delete legacyV3.dailyBounties;
  const migrated = deserializeWorld(JSON.stringify(legacyV3));
  assert.ok(migrated);
  assert.equal(migrated.version, SAVE_VERSION);
  assert.ok(migrated.villagers.gotz);
  assert.ok(migrated.villagers.mary);
  assert.equal(Object.keys(migrated.greenhousePlots).length, 24);
  assert.equal(migrated.orchardTrees.length, 6);
  assert.equal(migrated.dailyBounties.length, 2);
});

test('v0.2.0: identidade brasileira, calendário de festivais, caderno e migração de save', async () => {
  const { FESTIVALS, getFestivalOn, getFestivalsInSeason } = await import('./festivals');
  const { VILLAGERS } = await import('./data');
  const { GRANDFATHER_DIARY_ENTRIES, getStoryObjective, syncStoryProgress } = await import(
    './story'
  );

  // Renomes exibidos, IDs internos estáveis (save compatível)
  assert.equal(VILLAGERS.popuri.name, 'Flora');
  assert.equal(VILLAGERS.elli.name, 'Helena');
  assert.equal(VILLAGERS.karen.name, 'Camila');
  assert.equal(VILLAGERS.jeff.name, 'Jorge');
  assert.equal(VILLAGERS.zack.name, 'Nestor');
  assert.equal(VILLAGERS.saibara.name, 'Firmino');
  assert.equal(VILLAGERS.kai.name, 'Caio');
  assert.equal(VILLAGERS.ann.name, 'Ana Clara');
  assert.equal(VILLAGERS.gotz.name, 'Otávio');
  assert.equal(VILLAGERS.mary.name, 'Marina');
  assert.equal(ITEMS.pena_azul.name, 'Aliança do Vale');

  // Calendário: 12 festas, 3 por estação, dias distintos dentro da estação
  assert.equal(FESTIVALS.length, 12);
  for (const season of ['primavera', 'verao', 'outono', 'inverno'] as const) {
    const inSeason = getFestivalsInSeason(season);
    assert.equal(inSeason.length, 3);
    assert.equal(new Set(inSeason.map((f) => f.day)).size, 3);
  }
  assert.equal(getFestivalOn('inverno', 9)?.name, 'Festa Junina do Vale');
  assert.equal(getFestivalOn('primavera', 1), null);

  // Participar fora de dia de festa falha; na festa, oferenda preferida rende mais
  const world = createInitialWorldState();
  assert.equal(participateInFestival(world).ok, false);
  world.season = 'inverno';
  world.day = 9;
  world.inventory.milho = 1;
  const junina = participateInFestival(world, 'milho');
  assert.equal(junina.ok, true);
  assert.ok(junina.rewardGold > 500);
  assert.equal(participateInFestival(world).ok, false); // já celebrou neste ano

  // História ano 1: flags e páginas do caderno
  const story = createInitialWorldState();
  story.day = 12;
  story.totalHarvested = 30;
  syncStoryProgress(story);
  assert.equal(story.story.flags?.empresa_ofereceu_compra, true);
  assert.equal(story.story.flags?.cooperativa_reaberta, true);
  assert.ok((story.story.notebookPages ?? []).includes(2));
  assert.equal(GRANDFATHER_DIARY_ENTRIES.length, 12);
  assert.ok(getStoryObjective(story).title.length > 0);

  // Save antigo (sem campos v0.2) migra sem perder amizade/cônjuge/inventário
  const legacy = JSON.parse(serializeWorld(createInitialWorldState()));
  legacy.villagers.popuri.friendship = 520;
  legacy.story.spouseId = 'popuri';
  legacy.story.festivalAttendedSeasonKey = 'primavera_1';
  delete legacy.story.flags;
  delete legacy.story.notebookPages;
  delete legacy.story.festivalAttendedKeys;
  legacy.inventory.pena_azul = 1;
  const migrated = deserializeWorld(JSON.stringify(legacy));
  assert.ok(migrated);
  assert.equal(migrated.villagers.popuri.friendship, 520);
  assert.equal(migrated.story.spouseId, 'popuri');
  assert.equal(migrated.inventory.pena_azul, 1);
  assert.deepEqual(migrated.story.notebookPages, [1]);
  assert.deepEqual(migrated.story.festivalAttendedKeys, []);
});
