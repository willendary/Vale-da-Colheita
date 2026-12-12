import test from 'node:test';
import assert from 'node:assert/strict';
import { advanceDay, createInitialWorldState, deserializeWorld, serializeWorld } from './engine';
import { MUSEUM_DONATABLE_ITEMS } from './expansion';
import { computeFinalEvaluation, resolveEnding } from './finale';
import {
  animalStageLabel,
  auditCollections,
  currentObjective,
  growAnimalsOvernight,
  isBabyAnimal,
} from './polish';
import type { Animal } from './types';

function chicken(id: string, hearts = 6, ageDays?: number): Animal {
  return {
    id,
    name: id,
    type: 'chicken',
    zone: 'farm',
    x: 13,
    y: 4,
    vx: 0,
    vy: 0,
    dir: 'down',
    hearts,
    pettedToday: true,
    fedToday: true,
    productReady: false,
    moveTimer: 1,
    heartBubbleTimer: 0,
    ageDays,
  };
}

test('v1.0.0 objetivo atual nunca fica vazio em nenhum ano', () => {
  const world = createInitialWorldState();
  for (const year of [1, 2, 3, 4, 7]) {
    world.year = year;
    const objective = currentObjective(world);
    assert.ok(objective.title.length > 3, `ano ${year}`);
    assert.ok(objective.detail.length > 10, `ano ${year}`);
  }
});

test('v1.0.0 filhote nasce de adultos bem cuidados, cresce e só então produz', () => {
  const world = createInitialWorldState();
  world.animals = [chicken('a'), chicken('b')];
  const notes = growAnimalsOvernight(world, () => 0); // rng 0 = nasce
  assert.equal(world.animals.length, 3);
  const baby = world.animals[2];
  assert.ok(isBabyAnimal(baby));
  assert.match(notes.join(' '), /pintinho/);
  assert.match(animalStageLabel(baby), /pintinho/);

  // Filhote alimentado não produz ovo.
  baby.fedToday = true;
  baby.pettedToday = true;
  advanceDay(world, () => 0.99);
  assert.equal(baby.productReady, false);
  assert.equal(baby.ageDays, 1);

  // Cresce até adulto em 10 dias e passa a produzir.
  baby.ageDays = 9;
  baby.fedToday = true;
  advanceDay(world, () => 0.99);
  assert.equal(isBabyAnimal(baby), false);
  baby.fedToday = true;
  advanceDay(world, () => 0.99);
  assert.equal(baby.productReady, true);
});

test('v1.0.0 sem filhote quando cercado cheio ou afeto baixo', () => {
  const world = createInitialWorldState();
  world.animals = [chicken('a', 2), chicken('b', 2)];
  growAnimalsOvernight(world, () => 0);
  assert.equal(world.animals.length, 2);
  world.animals = Array.from({ length: 6 }, (_, i) => chicken(`c${i}`, 9));
  growAnimalsOvernight(world, () => 0);
  assert.equal(world.animals.length, 6);
});

test('v1.0.0 auditoria: todo segredo tem pista e museu é completável', () => {
  const audit = auditCollections(MUSEUM_DONATABLE_ITEMS.length);
  assert.equal(audit.secretsMissingHint.length, 0);
  assert.equal(audit.secretsWithHint, audit.secretsTotal);
  assert.ok(audit.secretsTotal >= 18);
  assert.equal(audit.museumTotal, 20);
});

test('v1.0.0 avaliação: jogador dedicado sem grind alcança final da cooperativa', () => {
  const world = createInitialWorldState();
  world.year = 3;
  world.totalHarvested = 200;
  world.totalEarnedAllTime = 38000;
  for (const vid of Object.keys(world.villagers) as Array<keyof typeof world.villagers>) {
    world.villagers[vid].friendship = 420;
  }
  world.story.festivalAttendedKeys = Array.from({ length: 20 }, (_, i) => `f${i}`);
  world.stats.totalBountiesCompleted = 18;
  world.claimedQuests = Array.from({ length: 22 }, (_, i) => `q${i}`);
  world.museumDonated = Array.from({ length: 10 }, () => 'diamante' as const);
  world.discoveredSecrets = Array.from({ length: 8 }, (_, i) => `s${i}`);
  world.story.notebookPages = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  world.story.flags = { cooperativa_reaberta: true };
  world.story.droughtChoice = 'compartilhar';
  world.story.agrovaleFinalChoice = 'recusar';
  world.story.contestWins = 1;
  const evaluation = computeFinalEvaluation(world);
  assert.ok(evaluation.total >= 55, `nota ${evaluation.total}`);
  assert.equal(evaluation.ending, 'cooperativa');
  assert.equal(resolveEnding(54, 'recusar'), 'independente');
  assert.equal(resolveEnding(31, 'recusar'), 'agrovale');
});

test('v1.0.0 save antigo carrega com acessibilidade e animais adultos', () => {
  const world = createInitialWorldState();
  const raw = JSON.parse(serializeWorld(world)) as Record<string, unknown>;
  const settings = raw.settings as Record<string, unknown>;
  delete settings.textScale;
  delete settings.reducedMotion;
  delete settings.highContrast;
  const restored = deserializeWorld(JSON.stringify(raw));
  assert.ok(restored);
  assert.equal(restored.settings.textScale ?? 'normal', 'normal');
  assert.equal(Boolean(restored.settings.reducedMotion), false);
  for (const animal of restored.animals) assert.equal(isBabyAnimal(animal), false);
});
