import { SECRETS } from './secrets';
import { getStoryObjective } from './story';

export { EVALUATION_TARGETS } from './finale';
import type { Animal, AnimalType, WorldState } from './types';

/**
 * v1.0.0 — Polimento final: objetivo sempre visível, filhotes de animais,
 * auditoria de segredos/museu e constantes de balanceamento revisadas com
 * playtest simulado dos 3 anos. Funções puras/testáveis sempre que possível.
 */

// ------------------------------------------------------------- objetivo ---

/** Objetivo atual (história) — nunca vazio, em qualquer ano/estado do save. */
export function currentObjective(world: WorldState): { title: string; detail: string } {
  const objective = getStoryObjective(world);
  if (objective.title.trim() && objective.detail.trim()) return objective;
  return {
    title: 'Cuidar da Fazenda Sol Nascente',
    detail: 'Plante, cuide dos animais, celebre os festivais e faça amizade com a vila.',
  };
}

// ------------------------------------------------------------- filhotes ---

/** Dias até o filhote virar adulto e começar a produzir. */
export const BABY_GROW_DAYS: Record<'chicken' | 'cow' | 'sheep', number> = {
  chicken: 10,
  sheep: 18,
  cow: 24,
};

/** Capacidade máxima por espécie (mesma da loja de animais). */
export const ANIMAL_CAPACITY: Record<'chicken' | 'cow' | 'sheep', number> = {
  chicken: 6,
  cow: 4,
  sheep: 3,
};

const BABY_NAMES: Record<'chicken' | 'cow' | 'sheep', string[]> = {
  chicken: ['Pintinho', 'Amarelinho', 'Bolinha', 'Pipoca Jr.'],
  cow: ['Bezerro', 'Floquinho', 'Pintado', 'Luar'],
  sheep: ['Cordeirinho', 'Nuvem Jr.', 'Algodão Jr.', 'Soneca'],
};

const BABY_LABEL: Record<'chicken' | 'cow' | 'sheep', string> = {
  chicken: 'pintinho',
  cow: 'bezerro',
  sheep: 'cordeirinho',
};

export function isBabyAnimal(animal: Animal): boolean {
  if (animal.type !== 'chicken' && animal.type !== 'cow' && animal.type !== 'sheep') return false;
  return (animal.ageDays ?? BABY_GROW_DAYS[animal.type]) < BABY_GROW_DAYS[animal.type];
}

export function babyDaysLeft(animal: Animal): number {
  if (!isBabyAnimal(animal)) return 0;
  const type = animal.type as 'chicken' | 'cow' | 'sheep';
  return Math.max(0, BABY_GROW_DAYS[type] - (animal.ageDays ?? 0));
}

export function animalStageLabel(animal: Animal): string {
  if (!isBabyAnimal(animal)) return 'adulto';
  const type = animal.type as 'chicken' | 'cow' | 'sheep';
  return `${BABY_LABEL[type]} (cresce em ${babyDaysLeft(animal)} dia(s))`;
}

/**
 * Crescimento noturno dos filhotes + nascimento ocasional quando há dois
 * adultos bem cuidados da mesma espécie e espaço no cercado. Determinístico
 * com o rng injetado (testável); retorna notas para o resumo do dia.
 */
export function growAnimalsOvernight(
  world: WorldState,
  rng: () => number = Math.random
): string[] {
  const notes: string[] = [];

  for (const animal of world.animals) {
    if (animal.type !== 'chicken' && animal.type !== 'cow' && animal.type !== 'sheep') continue;
    if (animal.ageDays === undefined) continue; // adulto de save antigo
    if (animal.ageDays < BABY_GROW_DAYS[animal.type]) {
      animal.ageDays += 1;
      if (animal.ageDays >= BABY_GROW_DAYS[animal.type]) {
        notes.push(`${animal.name} cresceu e já pode produzir!`);
      }
    }
  }

  for (const type of ['chicken', 'cow', 'sheep'] as const) {
    const herd = world.animals.filter((a) => a.type === type);
    const adults = herd.filter((a) => !isBabyAnimal(a));
    const babies = herd.filter((a) => isBabyAnimal(a));
    if (adults.length < 2 || babies.length >= 2) continue;
    if (herd.length >= ANIMAL_CAPACITY[type]) continue;
    const avgHearts = adults.reduce((sum, a) => sum + a.hearts, 0) / adults.length;
    if (avgHearts < 4) continue;
    // ~3,5% por noite por espécie bem cuidada: filhote é presente, não fábrica.
    if (rng() >= 0.035) continue;
    const parent = adults[0];
    const name =
      BABY_NAMES[type][herd.length % BABY_NAMES[type].length] ?? `Filhote ${herd.length + 1}`;
    world.animals.push({
      id: `${type}_baby_${world.year}_${world.season}_${world.day}_${herd.length}`,
      name,
      type,
      zone: 'farm',
      x: Math.min(30, parent.x + 0.7),
      y: Math.min(20, parent.y + 0.4),
      vx: 0,
      vy: 0,
      dir: 'down',
      hearts: Math.min(5, Math.max(1, Math.round(avgHearts / 2))),
      pettedToday: false,
      fedToday: true,
      productReady: false,
      moveTimer: 2.2,
      heartBubbleTimer: 2,
      ageDays: 0,
    });
    notes.push(`Nasceu um ${BABY_LABEL[type]} na fazenda: ${name}! Cuide bem dele.`);
  }

  return notes;
}

// ------------------------------------------------- auditoria de coleções ---

export interface CollectionAudit {
  secretsTotal: number;
  secretsWithHint: number;
  secretsMissingHint: string[];
  museumTotal: number;
}

/** Todo segredo precisa de pista dentro do jogo (regra do plano, camada 1–5). */
export function auditCollections(museumTotal: number): CollectionAudit {
  const missing = SECRETS.filter((s) => !s.hint || s.hint.trim().length < 12).map((s) => s.id);
  return {
    secretsTotal: SECRETS.length,
    secretsWithHint: SECRETS.length - missing.length,
    secretsMissingHint: missing,
    museumTotal,
  };
}

// ------------------------------------------------------- balanceamento ----


export type ProductiveAnimalType = Extract<AnimalType, 'chicken' | 'cow' | 'sheep'>;
