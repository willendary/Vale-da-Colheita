import { ITEMS, VILLAGER_LIST } from './data';
import type {
  AgrovaleFinalChoice,
  DroughtChoice,
  EndingId,
  FinalEvaluation,
  ItemId,
  Season,
  Weather,
  WorldState,
} from './types';

/**
 * v0.6.0 — Anos 2 e 3: seca roteirizada, partilha da água, oferta final da
 * AgroVale, preparação da assembleia, avaliação com 3 finais e julgamento
 * de concursos de festival. Funções puras sempre que possível (testáveis);
 * as que mexem no mundo são idempotentes para replay de cutscene não
 * reaplicar consequências.
 */

// ---------------------------------------------------------------- seca ---

export type DroughtPhase = 'alerta' | 'seca' | 'pico' | 'chuva_salvadora' | 'recuperacao';

/** Calendário da seca: só no ano 2 (primavera tardia → verão → outono). */
export function droughtPhaseAt(year: number, season: Season, day: number): DroughtPhase | null {
  if (year !== 2) return null;
  if (season === 'primavera' && day >= 22) return 'alerta';
  if (season === 'verao') {
    if (day <= 7) return 'seca';
    if (day <= 25) return 'pico';
    if (day === 26) return 'chuva_salvadora';
    return 'recuperacao';
  }
  if (season === 'outono' && day <= 10) return 'recuperacao';
  return null;
}

export function droughtPhase(world: WorldState): DroughtPhase | null {
  return droughtPhaseAt(world.year, world.season, world.day);
}

/** Seca “valendo” para mecânicas (sem chuva, rio baixo, rega disputada). */
export function isDroughtActive(world: WorldState): boolean {
  const phase = droughtPhase(world);
  return phase === 'seca' || phase === 'pico';
}

/** Clima roteirizado da seca; null = clima normal sorteado. */
export function droughtWeatherOverride(
  year: number,
  season: Season,
  day: number
): Weather | null {
  const phase = droughtPhaseAt(year, season, day);
  if (phase === 'seca' || phase === 'pico') return 'ensolarado';
  if (phase === 'chuva_salvadora') return 'chuvoso';
  return null;
}

/** Nível do rio/lago 0..1 para visual (margem de lama) e diálogos. */
export function riverLevel(world: WorldState): number {
  const phase = droughtPhase(world);
  const choice = world.story.droughtChoice ?? null;
  switch (phase) {
    case 'alerta':
      return 0.75;
    case 'seca':
      return choice === 'mutirao_nascente' ? 0.6 : 0.45;
    case 'pico':
      if (choice === 'mutirao_nascente') return 0.42;
      if (choice === 'priorizar_fazenda') return 0.15;
      return 0.25;
    case 'chuva_salvadora':
      return 0.7;
    case 'recuperacao':
      return 0.88;
    default:
      return 1;
  }
}

export const DROUGHT_CHOICE_LABELS: Record<DroughtChoice, string> = {
  compartilhar: 'Rodízio de água da cooperativa',
  priorizar_fazenda: 'Priorizar a Fazenda Sol Nascente',
  mutirao_nascente: 'Mutirão da nascente (1.200 G)',
};

/**
 * O poço/aspersor automático funciona na seca conforme a escolha:
 * mutirão e priorizar = todo dia; rodízio (ou sem escolha) = dias alternados.
 */
export function sprinklerWorksOn(world: WorldState, day: number): boolean {
  if (!isDroughtActive(world)) return true;
  const choice = world.story.droughtChoice ?? null;
  if (choice === 'mutirao_nascente' || choice === 'priorizar_fazenda') return true;
  return day % 2 === 0;
}

/**
 * Quanto o regador enche ao buscar água. No pico da seca, sem rodízio nem
 * mutirão, o poço baixo só rende metade — regar vira decisão, não rotina.
 */
export function waterRefillAmount(world: WorldState): number {
  const max = world.player.maxWaterCan;
  if (droughtPhase(world) !== 'pico') return max;
  const choice = world.story.droughtChoice ?? null;
  if (choice === 'compartilhar' || choice === 'mutirao_nascente') return max;
  return Math.ceil(max / 2);
}

/** Estresse hídrico: no pico, planta que passou o dia sem água perde 1 dia de crescimento. */
export function droughtCropStress(world: WorldState): boolean {
  return droughtPhase(world) === 'pico';
}

export const MUTIRAO_COST_GOLD = 1200;
export const AGROVALE_BUYOUT_GOLD = 20000;
export const AGROVALE_LEASE_GOLD = 5000;

function shiftAllFriendship(world: WorldState, amount: number): void {
  for (const vid of VILLAGER_LIST) {
    const v = world.villagers[vid];
    if (v) v.friendship = Math.max(0, Math.min(600, v.friendship + amount));
  }
}

/**
 * Aplica a consequência de uma escolha de história (cutscene). Se a escolha
 * já foi feita, não reaplica — rever a cena no diário é seguro.
 */
export function applyStoryChoice(
  world: WorldState,
  choice:
    | { kind: 'drought'; value: DroughtChoice }
    | { kind: 'agrovale_final'; value: AgrovaleFinalChoice }
): { applied: boolean; message: string } {
  world.story.flags = world.story.flags ?? {};
  if (choice.kind === 'drought') {
    if (world.story.droughtChoice) return { applied: false, message: '' };
    world.story.droughtChoice = choice.value;
    if (choice.value === 'compartilhar') {
      shiftAllFriendship(world, 12);
      world.story.flags.rodizio_agua = true;
      return {
        applied: true,
        message: 'Rodízio de água combinado: aspersor em dias alternados, vila unida (+12 amizade geral).',
      };
    }
    if (choice.value === 'priorizar_fazenda') {
      shiftAllFriendship(world, -12);
      world.story.flags.priorizou_fazenda_seca = true;
      return {
        applied: true,
        message: 'Sua fazenda terá água todo dia — mas a vila sentiu a decisão (−12 amizade geral, rio mais baixo).',
      };
    }
    const cost = Math.min(MUTIRAO_COST_GOLD, world.gold);
    world.gold -= cost;
    shiftAllFriendship(world, 18);
    world.story.flags.nascente_recuperada = true;
    return {
      applied: true,
      message: `Mutirão da nascente organizado (−${cost} G): água todo dia, rio se recuperando e +18 amizade geral!`,
    };
  }

  if (world.story.agrovaleFinalChoice) return { applied: false, message: '' };
  world.story.agrovaleFinalChoice = choice.value;
  if (choice.value === 'aceitar') {
    world.gold += AGROVALE_BUYOUT_GOLD;
    world.totalEarnedAllTime += AGROVALE_BUYOUT_GOLD;
    world.story.flags.agrovale_aceitou_compra = true;
    return {
      applied: true,
      message: `Sinal da AgroVale recebido: +${AGROVALE_BUYOUT_GOLD} G. A assembleia vai confirmar a venda.`,
    };
  }
  if (choice.value === 'negociar') {
    world.gold += AGROVALE_LEASE_GOLD;
    world.totalEarnedAllTime += AGROVALE_LEASE_GOLD;
    world.story.flags.agrovale_arrendamento_parcial = true;
    return {
      applied: true,
      message: `Arrendamento parcial negociado: +${AGROVALE_LEASE_GOLD} G e a fazenda continua sua.`,
    };
  }
  shiftAllFriendship(world, 10);
  world.story.flags.agrovale_recusada_final = true;
  return {
    applied: true,
    message: 'Proposta recusada na frente de todo mundo: +10 amizade geral. A assembleia decide.',
  };
}

// ------------------------------------------------- preparação da assembleia ---

export interface AssemblyPrepItem {
  id: string;
  label: string;
  current: number;
  target: number;
  done: boolean;
}

/** Checklist comunitário do ano 3, mostrado no diário e nas missões. */
export function assemblyPrep(world: WorldState): AssemblyPrepItem[] {
  const friendships = VILLAGER_LIST.map((vid) => world.villagers[vid]?.friendship ?? 0);
  const avgFriendship = Math.round(
    friendships.reduce((sum, f) => sum + f, 0) / Math.max(1, friendships.length)
  );
  const items: Array<Omit<AssemblyPrepItem, 'done'>> = [
    { id: 'amizades', label: 'Amizade média da vila (pontos)', current: avgFriendship, target: 300 },
    {
      id: 'museu',
      label: 'Peças doadas ao Museu do Vale',
      current: world.museumDonated.length,
      target: 10,
    },
    {
      id: 'festivais',
      label: 'Festivais celebrados nos 3 anos',
      current: (world.story.festivalAttendedKeys ?? []).length,
      target: 18,
    },
    {
      id: 'envios',
      label: 'Ouro ganho com a cooperativa (total)',
      current: world.totalEarnedAllTime,
      target: 30000,
    },
    {
      id: 'sementes',
      label: 'Páginas do caderno / banco de sementes',
      current: (world.story.notebookPages ?? [1]).length,
      target: 12,
    },
    {
      id: 'concurso',
      label: 'Concursos de festival vencidos (1º lugar)',
      current: world.story.contestWins ?? 0,
      target: 1,
    },
  ];
  return items.map((item) => ({ ...item, done: item.current >= item.target }));
}

// ------------------------------------------------------------- avaliação ---

const clamp100 = (value: number): number => Math.max(0, Math.min(100, Math.round(value)));

export const ENDING_LABELS: Record<EndingId, { title: string; epilogue: string }> = {
  cooperativa: {
    title: 'Final — Triunfo da Cooperativa',
    epilogue:
      'A assembleia vota com a praça cheia: a Fazenda Sol Nascente fica, a marca do vale entra nas prateleiras da cidade e a AgroVale desiste do vale. Seu avô, onde estiver, está sorrindo. O jogo livre continua: ano 4 em diante, no seu ritmo.',
  },
  agrovale: {
    title: 'Final — A AgroVale Compra a Terra',
    epilogue:
      'A assembleia confirma a venda e a monocultura avança sobre a Sol Nascente. Mas o contrato garante seu sítio e sua casa: você continua morando e plantando no vale, agora como vizinho que guarda as sementes crioulas para quando o vento virar. O jogo livre continua.',
  },
  independente: {
    title: 'Final — Independente, do Seu Jeito',
    epilogue:
      'Nem triunfo nem venda: a assembleia mantém a fazenda com você, a cooperativa segue menor e a AgroVale fica na espreita — mas a terra é sua, a feira continua e o rio corre. Equilíbrio também é vitória. O jogo livre continua.',
  },
};

/** Metas revisadas na v1.0 (playtest 3 anos): dedicado sem grind chega ao final bom. */
export const EVALUATION_TARGETS = {
  harvestedForFullFarm: 240,
  earnedForFullFarm: 45000,
  avgFriendshipForFull: 500,
  festivalsForFullCommunity: 24,
  questsForFullCommunity: 30,
  cooperativeEndingMin: 55,
  independentEndingMin: 32,
} as const;

/**
 * Decide o final a partir da nota e da resposta à AgroVale.
 * Aceitar compra = venda; nota alta = cooperativa; nota média = independente;
 * nota baixa recusando = venda forçada; nota baixa negociando = independente.
 */
export function resolveEnding(total: number, choice: AgrovaleFinalChoice | null): EndingId {
  if (choice === 'aceitar') return 'agrovale';
  if (total >= EVALUATION_TARGETS.cooperativeEndingMin) return 'cooperativa';
  if (total >= EVALUATION_TARGETS.independentEndingMin) return 'independente';
  return choice === 'negociar' ? 'independente' : 'agrovale';
}

/** Calcula a avaliação final (sem gravar no mundo). */
export function computeFinalEvaluation(world: WorldState): FinalEvaluation {
  const productive = world.animals.filter(
    (a) => a.type === 'chicken' || a.type === 'cow' || a.type === 'sheep'
  );
  const avgAnimalHearts = productive.length
    ? productive.reduce((sum, a) => sum + a.hearts, 0) / productive.length
    : 0;
  const upgradesOwned = Object.values(world.upgrades).filter(Boolean).length;
  const farm = clamp100(
    Math.min(40, (world.totalHarvested / EVALUATION_TARGETS.harvestedForFullFarm) * 40) +
      Math.min(30, (world.totalEarnedAllTime / EVALUATION_TARGETS.earnedForFullFarm) * 30) +
      (upgradesOwned / 8) * 20 +
      (avgAnimalHearts / 10) * 10
  );

  const friendships = VILLAGER_LIST.map((vid) => world.villagers[vid]?.friendship ?? 0);
  const avgFriendship = friendships.reduce((s, f) => s + f, 0) / Math.max(1, friendships.length);
  const maxFriendship = Math.max(0, ...friendships);
  const relationships = clamp100(
    Math.min(70, (avgFriendship / EVALUATION_TARGETS.avgFriendshipForFull) * 70) +
      (maxFriendship / 600) * 20 +
      (world.story.spouseId ? 10 : world.story.datingId ? 5 : 0)
  );

  const flags = world.story.flags ?? {};
  const community = clamp100(
    Math.min(35, ((world.story.festivalAttendedKeys ?? []).length / EVALUATION_TARGETS.festivalsForFullCommunity) * 35) +
      Math.min(20, (world.stats.totalBountiesCompleted / 30) * 20) +
      Math.min(25, (world.claimedQuests.length / EVALUATION_TARGETS.questsForFullCommunity) * 25) +
      (flags.cooperativa_reaberta ? 10 : 0) +
      Math.min(10, (world.story.contestWins ?? 0) * 5)
  );

  const secretsMuseum = clamp100(
    Math.min(45, (world.museumDonated.length / 20) * 45) +
      Math.min(35, (world.discoveredSecrets.length / 18) * 35) +
      ((world.story.notebookPages ?? [1]).length / 12) * 20
  );

  const droughtPoints =
    world.story.droughtChoice === 'mutirao_nascente'
      ? 30
      : world.story.droughtChoice === 'compartilhar'
        ? 22
        : world.story.droughtChoice === 'priorizar_fazenda'
          ? 5
          : 12;
  const agrovalePoints =
    world.story.agrovaleFinalChoice === 'recusar'
      ? 30
      : world.story.agrovaleFinalChoice === 'negociar'
        ? 20
        : world.story.agrovaleFinalChoice === 'aceitar'
          ? 0
          : 15;
  const storyChoices = clamp100(40 + droughtPoints + agrovalePoints);

  const total = clamp100(
    farm * 0.25 + relationships * 0.2 + community * 0.25 + secretsMuseum * 0.15 + storyChoices * 0.15
  );

  return {
    farm,
    relationships,
    community,
    secretsMuseum,
    storyChoices,
    total,
    ending: resolveEnding(total, world.story.agrovaleFinalChoice ?? null),
    evaluatedYear: world.year,
  };
}

/**
 * Grava a avaliação se ainda não existe (chamado na virada para o ano 4).
 * Retorna a avaliação nova, ou null se já tinha sido feita.
 */
export function finalizeEvaluation(world: WorldState): FinalEvaluation | null {
  if (world.story.evaluation) return null;
  const evaluation = computeFinalEvaluation(world);
  world.story.evaluation = evaluation;
  world.story.newGamePlus = true;
  world.story.flags = { ...(world.story.flags ?? {}), assembleia_realizada: true };
  return evaluation;
}

// ------------------------------------------------------- concurso festival ---

export interface ContestJudging {
  points: number;
  /** 1, 2, 3 ou 0 = participação. */
  placement: 0 | 1 | 2 | 3;
  bonusGold: number;
  judgeLine: string;
}

const GOLDEN_ANIMAL_ITEMS: ItemId[] = ['ovo_dourado', 'leite_dourado', 'la_dourada'];
const GOOD_ANIMAL_ITEMS: ItemId[] = ['ovo_bom', 'leite_bom', 'la_boa'];

/**
 * Julgamento do concurso de festival (colheita/animal/prato): o produto levado é
 * avaliada por categoria preferida, valor, qualidade e — para produtos de
 * origem animal — pelo afeto do melhor animal da fazenda.
 */
export function judgeFestivalEntry(
  world: WorldState,
  offeringItemId: ItemId | undefined,
  preferred: boolean
): ContestJudging | null {
  if (!offeringItemId) return null;
  const def = ITEMS[offeringItemId];
  let points = 30 + (preferred ? 25 : 0) + Math.min(25, def.sellPrice / 20);

  if (def.category === 'dish') {
    const counts = world.dishQuality?.[offeringItemId];
    const bestQuality = counts ? (counts[2] > 0 ? 2 : counts[1] > 0 ? 1 : 0) : 0;
    points += bestQuality * 10;
  }
  if (GOLDEN_ANIMAL_ITEMS.includes(offeringItemId)) points += 20;
  else if (GOOD_ANIMAL_ITEMS.includes(offeringItemId)) points += 10;
  if (def.category === 'animal') {
    const bestHearts = Math.max(
      0,
      ...world.animals
        .filter((a) => a.type === 'chicken' || a.type === 'cow' || a.type === 'sheep')
        .map((a) => a.hearts)
    );
    points += Math.min(15, bestHearts * 1.5);
  }
  if (def.category === 'artisan') points += 8;

  const friendships = VILLAGER_LIST.map((vid) => world.villagers[vid]?.friendship ?? 0);
  const avgFriendship = friendships.reduce((s, f) => s + f, 0) / Math.max(1, friendships.length);
  points += (avgFriendship / 600) * 10;

  const rounded = Math.round(points);
  if (rounded >= 85) {
    return {
      points: rounded,
      placement: 1,
      bonusGold: 800,
      judgeLine: `Jurados: ${rounded} pontos — 1º LUGAR do concurso! A praça inteira aplaudiu sua ${def.name}.`,
    };
  }
  if (rounded >= 65) {
    return {
      points: rounded,
      placement: 2,
      bonusGold: 400,
      judgeLine: `Jurados: ${rounded} pontos — 2º lugar! Por pouco o troféu não veio para a Sol Nascente.`,
    };
  }
  if (rounded >= 45) {
    return {
      points: rounded,
      placement: 3,
      bonusGold: 200,
      judgeLine: `Jurados: ${rounded} pontos — 3º lugar, com louvor da banca da cooperativa.`,
    };
  }
  return {
    points: rounded,
    placement: 0,
    bonusGold: 50,
    judgeLine: `Jurados: ${rounded} pontos — participação honrosa. Produto na categoria certa e de qualidade sobe no pódio!`,
  };
}
