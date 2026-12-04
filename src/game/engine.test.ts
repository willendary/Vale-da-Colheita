import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceDay,
  buyItem,
  canWalkTo,
  createInitialWorldState,
  deserializeWorld,
  eatItem,
  giftToVillager,
  performAction,
  plotKey,
  serializeWorld,
  talkToVillager,
} from './engine';
import { DAYS_PER_SEASON } from './data';

test('initial world spawns farmer on an open path with starter farm state', () => {
  const world = createInitialWorldState();
  assert.equal(world.season, 'primavera');
  assert.equal(world.day, 1);
  assert.equal(world.gold, 500);
  assert.equal(canWalkTo('farm', world.player.x, world.player.y), true);
  assert.equal(world.plots[plotKey(3, 6)].mature, true);
});

test('full farming cycle: till, plant, water, sleep overnight, grow and harvest', () => {
  const world = createInitialWorldState();
  const tx = 6;
  const ty = 6;

  // Till soil with Enxada
  const tillRes = performAction(world, { kind: 'tool', id: 'enxada' }, { tx, ty });
  assert.equal(tillRes.ok, true);
  assert.equal(world.plots[plotKey(tx, ty)].tilled, true);

  // Plant Nabo seed
  const seedsBefore = world.inventory.semente_nabo ?? 0;
  const plantRes = performAction(world, { kind: 'item', id: 'semente_nabo' }, { tx, ty });
  assert.equal(plantRes.ok, true);
  assert.equal(world.plots[plotKey(tx, ty)].cropId, 'nabo');
  assert.equal(world.inventory.semente_nabo, seedsBefore - 1);

  // Water soil
  const waterRes = performAction(world, { kind: 'tool', id: 'regador' }, { tx, ty });
  assert.equal(waterRes.ok, true);
  assert.equal(world.plots[plotKey(tx, ty)].watered, true);

  // Sleep 3 days (watering each day) -> Turnip matures (3 daysToGrow)
  for (let i = 0; i < 3; i++) {
    world.plots[plotKey(tx, ty)].watered = true;
    advanceDay(world, () => 0.1);
  }
  assert.equal(world.plots[plotKey(tx, ty)].mature, true);

  // Harvest mature Turnip
  const harvestRes = performAction(world, { kind: 'tool', id: 'mao' }, { tx, ty });
  assert.equal(harvestRes.ok, true);
  assert.equal(world.inventory.nabo, 1);
  assert.equal(world.plots[plotKey(tx, ty)].cropId, null);
});

test('season validation prevents planting out-of-season seeds and wilts crops on season rollover', () => {
  const world = createInitialWorldState();
  world.inventory.semente_milho = 2; // Summer seed

  const wrongSeason = performAction(world, { kind: 'item', id: 'semente_milho' }, { tx: 5, ty: 6 });
  assert.equal(wrongSeason.ok, false);
  assert.match(wrongSeason.message ?? '', /Verão/);

  // Advance to end of Spring (Day 15 -> Day 1 Verão)
  world.day = DAYS_PER_SEASON;
  const summary = advanceDay(world, () => 0.2);
  assert.equal(summary.nextSeason, 'verao');
  assert.equal(summary.nextDay, 1);
  assert.equal(world.plots[plotKey(3, 6)].wilted, true);
  assert.ok(summary.cropsWilted >= 1);
});

test('shipping bin tallies overnight revenue and awards gold', () => {
  const world = createInitialWorldState();
  world.inventory.nabo = 2;
  const startGold = world.gold;

  const ship1 = performAction(world, { kind: 'item', id: 'nabo' }, { tx: 6, ty: 3 });
  assert.equal(ship1.ok, true);
  const ship2 = performAction(world, { kind: 'item', id: 'nabo' }, { tx: 6, ty: 3 });
  assert.equal(ship2.ok, true);
  assert.equal(world.inventory.nabo, undefined);

  const summary = advanceDay(world, () => 0.1);
  assert.equal(summary.totalEarned, 130);
  assert.equal(world.gold, startGold + 130);
});

test('social interaction: talking and giving loved gifts increases villager friendship', () => {
  const world = createInitialWorldState();
  const before = world.villagers.popuri.friendship;

  const talk1 = talkToVillager(world, 'popuri');
  assert.ok(talk1.gainedFriendship > 0);
  const talk2 = talkToVillager(world, 'popuri');
  assert.equal(talk2.gainedFriendship, 0); // daily talk cap

  world.inventory.ovo = 1;
  const gift = giftToVillager(world, 'popuri', 'ovo');
  assert.equal(gift.ok, true);
  assert.equal(gift.reaction, 'love');
  assert.equal(world.villagers.popuri.friendship, before + talk1.gainedFriendship + 55);
});

test('shop purchasing, eating stamina recovery, and offline serialization round-trip', () => {
  const world = createInitialWorldState();
  const buy = buyItem(world, 'semente_nabo', 2);
  assert.equal(buy.ok, true);
  assert.equal(world.gold, 450);

  world.player.stamina = 40;
  const eat = eatItem(world, 'erva_azul');
  assert.equal(eat.ok, true);
  assert.equal(world.player.stamina, 78);

  const json = serializeWorld(world);
  const restored = deserializeWorld(json);
  assert.ok(restored);
  assert.equal(restored.gold, 450);
  assert.equal(restored.player.stamina, 78);
  assert.equal(restored.farmName, world.farmName);
});
