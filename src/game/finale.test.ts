import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceDay,
  cookRecipe,
  createInitialWorldState,
  deserializeWorld,
  learnTvRecipe,
  participateInFestival,
  plotKey,
  serializeWorld,
  talkToVillager,
} from './engine';
import {
  applyStoryChoice,
  assemblyPrep,
  computeFinalEvaluation,
  droughtPhaseAt,
  droughtWeatherOverride,
  judgeFestivalEntry,
  resolveEnding,
  riverLevel,
  sprinklerWorksOn,
  waterRefillAmount,
} from './finale';
import { getStoryCutsceneForMorning, getStoryObjective, syncStoryProgress } from './story';
import type { WorldState } from './types';

function strongWorld(): WorldState {
  const world = createInitialWorldState();
  world.year = 3;
  world.season = 'inverno';
  world.day = 30;
  world.totalHarvested = 400;
  world.totalEarnedAllTime = 80000;
  world.gold = 5000;
  for (const vid of Object.keys(world.villagers) as Array<keyof typeof world.villagers>) {
    world.villagers[vid].friendship = 560;
  }
  world.story.spouseId = 'popuri';
  world.story.festivalAttendedKeys = Array.from({ length: 30 }, (_, i) => `fest_${i}`);
  world.stats.totalBountiesCompleted = 30;
  world.claimedQuests = Array.from({ length: 36 }, (_, i) => `q_${i}`);
  world.museumDonated = Array.from({ length: 20 }, () => 'diamante' as const);
  world.discoveredSecrets = Array.from({ length: 18 }, (_, i) => `secret_${i}`);
  world.story.notebookPages = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  world.story.flags = { cooperativa_reaberta: true };
  world.story.droughtChoice = 'mutirao_nascente';
  world.story.agrovaleFinalChoice = 'recusar';
  world.story.contestWins = 2;
  for (const key of Object.keys(world.upgrades) as Array<keyof typeof world.upgrades>) {
    world.upgrades[key] = true;
  }
  for (const animal of world.animals) animal.hearts = 10;
  return world;
}

test('v0.6.0 seca: calendário, clima forçado, rio baixo e rega disputada', () => {
  assert.equal(droughtPhaseAt(2, 'primavera', 21), null);
  assert.equal(droughtPhaseAt(2, 'primavera', 22), 'alerta');
  assert.equal(droughtPhaseAt(2, 'verao', 3), 'seca');
  assert.equal(droughtPhaseAt(2, 'verao', 15), 'pico');
  assert.equal(droughtPhaseAt(2, 'verao', 26), 'chuva_salvadora');
  assert.equal(droughtPhaseAt(2, 'outono', 5), 'recuperacao');
  assert.equal(droughtPhaseAt(1, 'verao', 15), null);
  assert.equal(droughtPhaseAt(3, 'verao', 15), null);
  assert.equal(droughtWeatherOverride(2, 'verao', 15), 'ensolarado');
  assert.equal(droughtWeatherOverride(2, 'verao', 26), 'chuvoso');
  assert.equal(droughtWeatherOverride(2, 'inverno', 15), null);

  const world = createInitialWorldState();
  world.year = 2;
  world.season = 'verao';
  world.day = 15;
  assert.ok(riverLevel(world) < 0.3);
  world.story.droughtChoice = 'priorizar_fazenda';
  assert.ok(riverLevel(world) < 0.2);
  assert.equal(waterRefillAmount(world), Math.ceil(world.player.maxWaterCan / 2));
  assert.equal(sprinklerWorksOn(world, 16), true);
  world.story.droughtChoice = 'compartilhar';
  assert.equal(waterRefillAmount(world), world.player.maxWaterCan);
  assert.equal(sprinklerWorksOn(world, 16), true); // rodízio: dia par
  assert.equal(sprinklerWorksOn(world, 17), false);
  world.story.droughtChoice = 'mutirao_nascente';
  assert.equal(sprinklerWorksOn(world, 17), true);
  assert.ok(riverLevel(world) > 0.35);
});

test('v0.6.0 seca no advanceDay: sem chuva, estresse hídrico e chuva salvadora', () => {
  const world = createInitialWorldState();
  world.year = 2;
  world.season = 'verao';
  world.day = 10;
  world.weather = 'ensolarado';
  world.tomorrowWeather = 'chuvoso'; // a seca ignora a previsão
  const plot = world.plots[plotKey(10, 10)] ?? Object.values(world.plots)[0];
  plot.tilled = true;
  plot.cropId = 'milho';
  plot.growthDays = 3;
  plot.mature = false;
  plot.watered = false;
  const summary = advanceDay(world, () => 0.99);
  assert.equal(world.day, 11);
  assert.equal(world.weather, 'ensolarado');
  assert.equal(plot.growthDays, 2); // pico sem água: −1 dia
  assert.match(summary.droughtNote ?? '', /Pico da seca/);

  world.day = 25;
  plot.growthDays = 3;
  plot.watered = false;
  advanceDay(world, () => 0.99);
  assert.equal(world.day, 26);
  assert.equal(world.weather, 'chuvoso'); // chuva salvadora roteirizada
});

test('v0.6.0 escolhas com consequência e replay seguro', () => {
  const world = createInitialWorldState();
  world.gold = 2000;
  const before = world.villagers.jeff.friendship;
  const res = applyStoryChoice(world, { kind: 'drought', value: 'mutirao_nascente' });
  assert.equal(res.applied, true);
  assert.equal(world.gold, 800);
  assert.ok(world.villagers.jeff.friendship > before);
  assert.equal(world.story.flags?.nascente_recuperada, true);
  // Rever a cutscene não cobra de novo.
  assert.equal(applyStoryChoice(world, { kind: 'drought', value: 'priorizar_fazenda' }).applied, false);
  assert.equal(world.gold, 800);
  assert.equal(world.story.droughtChoice, 'mutirao_nascente');

  const goldBefore = world.gold;
  assert.equal(applyStoryChoice(world, { kind: 'agrovale_final', value: 'aceitar' }).applied, true);
  assert.equal(world.gold, goldBefore + 20000);
  assert.equal(applyStoryChoice(world, { kind: 'agrovale_final', value: 'recusar' }).applied, false);
});

test('v0.6.0 avaliação: critérios, nota e os três finais', () => {
  const strong = computeFinalEvaluation(strongWorld());
  assert.ok(strong.farm >= 90);
  assert.ok(strong.relationships >= 90);
  assert.ok(strong.community >= 90);
  assert.ok(strong.secretsMuseum >= 90);
  assert.equal(strong.storyChoices, 100);
  assert.ok(strong.total >= 90);
  assert.equal(strong.ending, 'cooperativa');

  const sold = strongWorld();
  sold.story.agrovaleFinalChoice = 'aceitar';
  assert.equal(computeFinalEvaluation(sold).ending, 'agrovale');

  const weak = createInitialWorldState();
  weak.story.agrovaleFinalChoice = 'recusar';
  const weakEval = computeFinalEvaluation(weak);
  assert.ok(weakEval.total < 34);
  assert.equal(weakEval.ending, 'agrovale'); // venda forçada

  assert.equal(resolveEnding(70, 'negociar'), 'cooperativa');
  assert.equal(resolveEnding(45, 'recusar'), 'independente');
  assert.equal(resolveEnding(45, null), 'independente');
  assert.equal(resolveEnding(20, 'negociar'), 'independente');
  assert.equal(resolveEnding(20, 'recusar'), 'agrovale');
  assert.equal(resolveEnding(95, 'aceitar'), 'agrovale');
});

test('v0.6.0 assembleia na virada do ano 3 e jogo livre continua', () => {
  const world = strongWorld();
  const summary = advanceDay(world, () => 0.5);
  assert.equal(world.year, 4);
  assert.equal(world.season, 'primavera');
  assert.ok(world.story.evaluation);
  assert.equal(world.story.evaluation?.ending, 'cooperativa');
  assert.equal(world.story.newGamePlus, true);
  assert.equal(world.story.flags?.avaliacao_pendente, true);
  assert.match(summary.evaluationNote ?? '', /Assembleia realizada/);
  // Caderno completo + assembleia = segredo da carta.
  assert.ok(world.discoveredSecrets.includes('carta_pos_assembleia'));
  assert.equal(getStoryCutsceneForMorning(world), 'final_cooperativa');
  assert.match(getStoryObjective(world).title, /Triunfo da Cooperativa/);
  // Jogo livre: continua avançando sem reavaliar.
  const total = world.story.evaluation?.total;
  advanceDay(world, () => 0.5);
  assert.equal(world.year, 4);
  assert.equal(world.day, 2);
  assert.equal(world.story.evaluation?.total, total);
});

test('v0.6.0 páginas 9–12 e cutscenes dos anos 2 e 3 por data', () => {
  const world = createInitialWorldState();
  world.year = 2;
  world.season = 'primavera';
  world.day = 22;
  syncStoryProgress(world);
  assert.ok(world.story.notebookPages?.includes(9));
  assert.equal(getStoryCutsceneForMorning(world), 'ano2_seca_alerta');

  world.season = 'verao';
  world.day = 1;
  world.story.seenCutscenes.push('ano2_seca_alerta');
  assert.equal(getStoryCutsceneForMorning(world), 'ano2_partilha_agua');
  world.day = 10;
  syncStoryProgress(world);
  assert.ok(world.story.notebookPages?.includes(10));

  world.year = 3;
  world.season = 'primavera';
  world.day = 3;
  syncStoryProgress(world);
  assert.ok(world.story.notebookPages?.includes(11));
  world.story.seenCutscenes.push('ano2_partilha_agua', 'ano2_chuva_salvadora', 'ano2_escola_rural');
  assert.equal(getStoryCutsceneForMorning(world), 'ano3_marca_cooperativa');

  world.season = 'outono';
  world.day = 10;
  syncStoryProgress(world);
  assert.ok(world.story.notebookPages?.includes(12));
  world.story.seenCutscenes.push('ano3_marca_cooperativa');
  assert.equal(getStoryCutsceneForMorning(world), 'ano3_oferta_final');
});

test('v0.6.0 concurso de festival julgado e preparação da assembleia', () => {
  const world = createInitialWorldState();
  world.inventory.ovo_dourado = 1;
  for (const animal of world.animals) animal.hearts = 10;
  for (const vid of Object.keys(world.villagers) as Array<keyof typeof world.villagers>) {
    world.villagers[vid].friendship = 600;
  }
  const judging = judgeFestivalEntry(world, 'ovo_dourado', true);
  assert.equal(judging?.placement, 1);
  assert.ok((judging?.bonusGold ?? 0) > 0);
  assert.equal(judgeFestivalEntry(world, undefined, true), null);

  // Participar de festival com produto dourado registra a vitória.
  world.season = 'inverno';
  world.day = 19; // Festival da Geada
  const res = participateInFestival(world, 'ovo_dourado');
  assert.equal(res.ok, true);
  assert.match(res.message, /Jurados:/);
  assert.equal(world.story.contestWins, 1);

  const prep = assemblyPrep(strongWorld());
  assert.equal(prep.length, 6);
  assert.ok(prep.every((item) => item.done));
});

test('v0.6.0 receitas aprendidas com moradora e TV', () => {
  const world = createInitialWorldState();
  world.upgrades.kitchen = true;
  world.inventory.flor_lua = 1;
  world.inventory.mel_floral = 1;
  assert.equal(cookRecipe(world, 'rec_cha_nascente').ok, false);
  assert.equal(learnTvRecipe(world).learned, true);
  assert.equal(learnTvRecipe(world).learned, false);
  assert.equal(cookRecipe(world, 'rec_cha_nascente').ok, true);

  world.villagers.ann.friendship = 250;
  const talk = talkToVillager(world, 'ann');
  assert.match(talk.text, /Banquete da Cooperativa/);
  assert.ok(world.story.learnedRecipes?.includes('rec_banquete_cooperativa'));
});

test('v0.6.0 migração: save v5 carrega com padrões da assembleia', () => {
  const world = createInitialWorldState();
  world.year = 2;
  world.season = 'verao';
  world.day = 15;
  world.weather = 'chuvoso';
  const parsed = JSON.parse(serializeWorld(world)) as Record<string, unknown>;
  parsed.version = 5;
  const story = parsed.story as Record<string, unknown>;
  delete story.droughtChoice;
  delete story.agrovaleFinalChoice;
  delete story.evaluation;
  delete story.contestWins;
  delete story.learnedRecipes;
  delete story.newGamePlus;
  const loaded = deserializeWorld(JSON.stringify(parsed));
  assert.ok(loaded);
  assert.equal(loaded.version, 6);
  assert.equal(loaded.story.droughtChoice, null);
  assert.equal(loaded.story.agrovaleFinalChoice, null);
  assert.equal(loaded.story.evaluation, null);
  assert.equal(loaded.story.contestWins, 0);
  assert.deepEqual(loaded.story.learnedRecipes, []);
  assert.equal(loaded.story.newGamePlus, false);
  // Save no meio da seca já acorda com o clima roteirizado.
  assert.equal(loaded.weather, 'ensolarado');

  // Avaliação corrompida é descartada, não quebra o save.
  story.evaluation = { total: 'muito', ending: 'final_secreto' };
  story.droughtChoice = 'roubar_agua';
  const sanitized = deserializeWorld(JSON.stringify(parsed));
  assert.equal(sanitized?.story.evaluation, null);
  assert.equal(sanitized?.story.droughtChoice, null);
});
