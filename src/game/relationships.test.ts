import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceDay,
  createInitialWorldState,
  deserializeWorld,
  giftToVillager,
  getVillagerLocation,
  performAction,
  serializeWorld,
  talkToVillager,
} from './engine';
import {
  HEART_THRESHOLDS,
  RELATIONSHIP_CUTSCENES,
  ROMANCEABLE,
  childStageForAge,
  getChildLocation,
  nextRelationshipEvent,
} from './relationships';
import { CUTSCENES } from './story';

test('v0.4.0: 5 pretendentes com evento de coração nos 5 níveis', () => {
  assert.deepEqual(ROMANCEABLE, ['popuri', 'elli', 'karen', 'ann', 'mary']);
  for (const vid of ROMANCEABLE) {
    for (let level = 1; level <= 5; level++) {
      const id = `heart_${vid}_${level}`;
      assert.ok(CUTSCENES[id], `falta cutscene ${id}`);
      assert.ok(CUTSCENES[id].steps.length >= 2);
    }
  }
  for (const vid of ['jeff', 'zack', 'saibara', 'kai', 'gotz'] as const) {
    assert.ok(CUTSCENES[`friend_${vid}_1`], `falta arco de amizade de ${vid}`);
  }
  assert.ok(RELATIONSHIP_CUTSCENES.dating_start);
  assert.ok(RELATIONSHIP_CUTSCENES.family_child_arrival);
});

test('v0.4.0: evento dispara no limiar certo e só uma vez', () => {
  const world = createInitialWorldState();
  world.villagers.mary.friendship = HEART_THRESHOLDS[0] - 1;
  assert.equal(nextRelationshipEvent(world, 'mary'), null);
  world.villagers.mary.friendship = HEART_THRESHOLDS[0];
  assert.equal(nextRelationshipEvent(world, 'mary'), 'heart_mary_1');
  const talk = talkToVillager(world, 'mary');
  assert.equal(talk.triggeredCutsceneId, 'heart_mary_1');
  world.story.seenCutscenes.push('heart_mary_1');
  assert.equal(nextRelationshipEvent(world, 'mary'), null);
  world.villagers.mary.friendship = 500;
  assert.equal(nextRelationshipEvent(world, 'mary'), 'heart_mary_2');
});

test('v0.4.0: namoro exige Buquê do Vale e 3 corações; casamento exige namoro e 5', () => {
  const world = createInitialWorldState();
  world.villagers.popuri.friendship = 520;
  world.inventory.pena_azul = 1;
  const early = giftToVillager(world, 'popuri', 'pena_azul');
  assert.equal(early.ok, false);
  assert.match(early.text, /namorar/);
  assert.equal(world.inventory.pena_azul, 1);

  world.villagers.popuri.friendship = 200;
  world.inventory.buque_vale = 1;
  const tooSoon = giftToVillager(world, 'popuri', 'buque_vale');
  assert.equal(tooSoon.ok, false);
  assert.equal(world.inventory.buque_vale, 1);

  world.villagers.popuri.friendship = 300;
  const dating = giftToVillager(world, 'popuri', 'buque_vale');
  assert.equal(dating.ok, true);
  assert.equal(dating.triggeredCutsceneId, 'dating_start');
  assert.equal(world.story.datingId, 'popuri');

  // Não dá para namorar outra pessoa ao mesmo tempo
  world.villagers.elli.friendship = 400;
  world.inventory.buque_vale = 1;
  assert.equal(giftToVillager(world, 'elli', 'buque_vale').ok, false);

  world.villagers.popuri.friendship = 520;
  const wedding = giftToVillager(world, 'popuri', 'pena_azul');
  assert.equal(wedding.ok, true);
  assert.equal(world.story.spouseId, 'popuri');
  assert.equal(world.story.datingId, null);
  assert.deepEqual(world.story.weddingDate, { day: world.day, season: world.season, year: world.year });
});

test('v0.4.0: cônjuge ajuda na fazenda, fica em casa cedo/noite e rega/alimenta', () => {
  const world = createInitialWorldState();
  world.story.spouseId = 'ann';
  world.minutes = 420; // 07:00 em casa
  assert.equal(getVillagerLocation(world, 'ann').interior, 'casa_fazenda');
  world.minutes = 540; // 09:00 ajudando na lavoura
  const morning = getVillagerLocation(world, 'ann');
  assert.equal(morning.interior, null);
  assert.equal(morning.zone, 'farm');
  world.minutes = 1200; // 20:00 em casa
  assert.equal(getVillagerLocation(world, 'ann').interior, 'casa_fazenda');

  // Dia par: rega a lavoura; dia ímpar: alimenta os animais
  const plot = Object.values(world.plots).find((p) => p.tilled) ?? Object.values(world.plots)[0];
  plot.tilled = true;
  plot.watered = false;
  world.day = 1;
  const summary = advanceDay(world, () => 0.1);
  assert.equal(world.day, 2);
  assert.equal(plot.watered, true);
  assert.match(summary.familyNote ?? '', /Ana Clara regou/);
});

test('v0.4.0: filho chega após casamento + casa ampliada e cresce em estágios', () => {
  const world = createInitialWorldState();
  world.story.spouseId = 'elli';
  world.upgrades.houseLevel2 = true;
  let summary = advanceDay(world, () => 0.1);
  assert.equal(world.story.childExpectedDays, 21);
  assert.match(summary.familyNote ?? '', /bebê está a caminho/);
  for (let i = 0; i < 21; i++) summary = advanceDay(world, () => 0.1);
  assert.ok(world.story.child);
  assert.equal(world.story.child.name, 'Lia');
  assert.equal(world.story.flags?.child_arrival_pending, true);
  assert.match(summary.familyNote ?? '', /Nasceu Lia/);

  assert.equal(childStageForAge(0), 'bebe');
  assert.equal(childStageForAge(30), 'engatinhando');
  assert.equal(childStageForAge(60), 'andando');
  assert.equal(childStageForAge(120), 'crianca');

  // Bebê fica em casa; criança brinca no quintal de dia
  world.minutes = 600;
  assert.equal(getChildLocation(world)?.interior, 'casa_fazenda');
  world.story.child.ageDays = 130;
  const yard = getChildLocation(world);
  assert.equal(yard?.interior, null);
  assert.equal(yard?.zone, 'farm');

  // Interagir com a criança no quintal rende carinho e diálogo
  world.zone = 'farm';
  world.interior = null;
  world.player.x = yard!.x;
  world.player.y = yard!.y + 1;
  world.player.dir = 'up';
  const res = performAction(world, { kind: 'tool', id: 'mao' }, { tx: Math.round(yard!.x), ty: Math.round(yard!.y) });
  assert.equal(res.ok, true);
  assert.ok((res.message ?? '').includes('Lia'));
  assert.equal(world.story.child.affection, 1);
});

test('v0.4.0: aniversário de casamento rende torta e nota no resumo', () => {
  const world = createInitialWorldState();
  world.story.spouseId = 'karen';
  world.story.weddingDate = { day: 2, season: 'primavera', year: 1 };
  world.day = 1;
  world.season = 'primavera';
  world.year = 2;
  const summary = advanceDay(world, () => 0.1);
  assert.match(summary.familyNote ?? '', /Aniversário de casamento/);
  assert.ok((world.inventory.torta_maca ?? 0) >= 1);
});

test('v0.4.0: save antigo casado continua válido e família persiste no roundtrip', () => {
  const legacy = JSON.parse(serializeWorld(createInitialWorldState()));
  legacy.story.spouseId = 'popuri';
  delete legacy.story.datingId;
  delete legacy.story.child;
  const loadedLegacy = deserializeWorld(JSON.stringify(legacy));
  assert.ok(loadedLegacy);
  assert.equal(loadedLegacy.story.spouseId, 'popuri');
  assert.equal(loadedLegacy.story.child, null);

  const world = createInitialWorldState();
  world.story.datingId = 'mary';
  world.story.child = {
    name: 'Lia', ageDays: 45, bornDay: 3, bornSeason: 'verao', bornYear: 2, affection: 7,
  };
  const loaded = deserializeWorld(serializeWorld(world));
  assert.ok(loaded);
  assert.equal(loaded.story.datingId, 'mary');
  assert.equal(loaded.story.child?.ageDays, 45);
  assert.equal(loaded.story.child?.affection, 7);
});
