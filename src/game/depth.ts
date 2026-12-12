/**
 * v0.5.0 — Profundidade de sistemas.
 *
 * Mina de 30 andares com marcos/elevador e andares especiais, peixes
 * lendários por estação/clima/hora, qualidade de prato e de produto
 * animal, área de efeito das ferramentas separadas e mercado da
 * cooperativa com variação diária/sazonal amigável.
 *
 * Tudo aqui é função pura (ou mutação explícita do WorldState) para ser
 * testável sem UI: engine.ts integra, GameModals/GameHUD só exibem.
 */
import { ITEMS, TOOL_UPGRADE_COSTS } from './data';
import type {
  Animal,
  Direction,
  ItemCategory,
  ItemId,
  MineNode,
  QualityTier,
  RecipeDef,
  Season,
  ToolTier,
  Weather,
  WorldState,
  ZoneId,
} from './types';

// ---------------------------------------------------------------- mina ---

export const MINE_MAX_FLOOR = 30;
/** Andares-marco: ao alcançar, o elevador passa a parar neles. */
export const MINE_CHECKPOINTS = [5, 10, 15, 20, 25, 30] as const;

export type MineFloorKind = 'normal' | 'tesouro' | 'termal' | 'lago' | 'camara_antiga' | 'coracao';

export interface MineFloorInfo {
  floor: number;
  kind: MineFloorKind;
  name: string;
  hint: string;
  isCheckpoint: boolean;
}

const SPECIAL_FLOORS: Record<number, { kind: MineFloorKind; name: string; hint: string }> = {
  10: {
    kind: 'tesouro',
    name: 'Galeria do Tesouro',
    hint: 'Baús antigos dos garimpeiros do vale. Abra com as Mãos ou a Picareta!',
  },
  15: {
    kind: 'termal',
    name: 'Fonte Termal Subterrânea',
    hint: 'Água quentinha no meio da rocha: descanse aqui para recuperar energia e fadiga.',
  },
  20: {
    kind: 'lago',
    name: 'Lago Subterrâneo',
    hint: 'Água escura e calma. Dizem que o Bagre de Cristal vive aqui o ano inteiro... pesque com a Vara!',
  },
  25: {
    kind: 'camara_antiga',
    name: 'Câmara Antiga',
    hint: 'Ferramentas de titânio dos fundadores do vale dormem num baú de pedra.',
  },
  30: {
    kind: 'coracao',
    name: 'Coração de Cristal',
    hint: 'O fundo da Mina do Vale: cristais lunares e os veios mais ricos de todos.',
  },
};

export function mineFloorInfo(floor: number): MineFloorInfo {
  const f = Math.max(1, Math.min(MINE_MAX_FLOOR, Math.floor(floor) || 1));
  const special = SPECIAL_FLOORS[f];
  const band =
    f <= 4
      ? 'Veios de cobre, prata e as primeiras gemas.'
      : f <= 9
        ? 'Ouro, gemas e os primeiros veios de mitril.'
        : f <= 14
          ? 'Mitril farto e rubis do vale nas paredes.'
          : f <= 19
            ? 'Titânio nas profundezas — material do tier antigo da forja.'
            : f <= 24
              ? 'Cristais lunares começam a brilhar na escuridão.'
              : 'As riquezas mais raras do Vale do Rio Claro.';
  return {
    floor: f,
    kind: special?.kind ?? 'normal',
    name: special?.name ?? `Andar ${f} da Mina`,
    hint: special?.hint ?? band,
    isCheckpoint: (MINE_CHECKPOINTS as readonly number[]).includes(f),
  };
}

/** Esforço de minerar cresce com a profundidade (risco), sem virar parede. */
export function mineEffortCost(floor: number): number {
  return 6 + Math.floor(Math.max(0, floor - 1) / 6); // 6 no A1 … 10 no A30
}

/**
 * Veios do andar: a composição escala com a profundidade e os andares
 * especiais trocam parte dos veios por baús/fonte. Determinístico por
 * (dia, andar) como antes — o layout é o mesmo mapa da mina.
 */
export function createMineNodesForFloor(day: number, floor: number): MineNode[] {
  const f = Math.max(1, Math.min(MINE_MAX_FLOOR, Math.floor(floor) || 1));
  const baseCoords: Array<[number, number]> = [
    [10, 14], [12, 16], [13, 13], [18, 13], [19, 16], [22, 14],
    [8, 17], [23, 17], [8, 9], [13, 9], [18, 9], [23, 9],
    [12, 5], [19, 5], [25, 5], [26, 7],
  ];
  const info = mineFloorInfo(f);
  // Riqueza 0..1 ao longo dos 30 andares.
  const depth = (f - 1) / (MINE_MAX_FLOOR - 1);

  return baseCoords.map(([x, y], idx) => {
    // Andares especiais: baús/fonte ocupam posições fixas e legíveis.
    if (info.kind === 'tesouro' && (idx === 4 || idx === 11 || idx === 14)) {
      return { id: `treasure_f${f}_${day}_${idx}`, x, y, tier: 'treasure' as const, mined: false };
    }
    if (info.kind === 'camara_antiga' && idx === 14) {
      return { id: `treasure_f${f}_${day}_${idx}`, x, y, tier: 'treasure' as const, mined: false };
    }
    if (info.kind === 'termal' && idx === 5) {
      return { id: `hotspring_f${f}_${day}_${idx}`, x, y, tier: 'hotspring' as const, mined: false };
    }

    // Pseudo-aleatório estável por nó/dia/andar p/ variar a mistura.
    const roll = Math.abs(Math.sin((idx + 1) * 37.7 + f * 91.3 + day * 13.1) * 10000) % 1;
    const score = depth * 0.72 + roll * 0.38 + (idx >= 12 ? 0.08 : 0);
    let tier: MineNode['tier'];
    if (f >= 20 && score > 0.92) tier = 'crystal';
    else if (f >= 15 && score > 0.8) tier = 'titanium';
    else if (f >= 5 && score > 0.72) tier = 'mithril';
    else if (score > 0.58) tier = 'gem';
    else if (score > 0.42) tier = 'gold';
    else if (score > 0.24) tier = 'silver';
    else tier = 'copper';
    // Garante pelo menos um veio "assinatura" do andar.
    if (idx === 15) {
      tier = f >= 20 ? 'crystal' : f >= 15 ? 'titanium' : f >= 5 ? 'mithril' : f >= 3 ? 'gem' : 'gold';
    }
    return { id: `ore_f${f}_${day}_${idx}`, x, y, tier, mined: false };
  });
}

/** Drop de um veio minerado, com gemas mais raras conforme a profundidade. */
export function rollMineDrop(tier: MineNode['tier'], floor: number, rng: () => number): ItemId {
  const r = rng();
  switch (tier) {
    case 'crystal':
      return r < 0.55 ? 'cristal_lunar' : r < 0.8 ? 'diamante' : 'minerio_titanio';
    case 'titanium':
      return r < 0.72 ? 'minerio_titanio' : r < 0.88 ? 'rubi_vale' : 'cristal_lunar';
    case 'mithril':
      return r < 0.72 ? 'minerio_mitril' : r < 0.88 ? 'diamante' : 'reliquia_vale';
    case 'gem':
      if (floor >= 12) return r < 0.3 ? 'rubi_vale' : r < 0.55 ? 'diamante' : r < 0.8 ? 'esmeralda' : 'ametista';
      if (floor >= 4) return r < 0.26 ? 'diamante' : r < 0.54 ? 'esmeralda' : r < 0.8 ? 'ametista' : 'fossil_antigo';
      return r < 0.32 ? 'diamante' : r < 0.65 ? 'ametista' : r < 0.88 ? 'quartzo_rosa' : 'fossil_antigo';
    case 'gold':
      return r < 0.72 ? 'minerio_ouro' : 'minerio_prata';
    case 'silver':
      return r < 0.75 ? 'minerio_prata' : 'minerio_cobre';
    default:
      return r < 0.78 ? 'minerio_cobre' : 'pedra';
  }
}

export const MINE_NODE_LABELS: Record<MineNode['tier'], string> = {
  copper: 'Veio de Cobre',
  silver: 'Veio de Prata',
  gold: 'Veio de Ouro',
  gem: 'Veio de Gemas Raras',
  mithril: 'Veio Lendário de Mitril!',
  titanium: 'Veio de Titânio das Profundezas!',
  crystal: 'Cristal Lunar Brilhante!',
  treasure: 'Baú Antigo dos Garimpeiros',
  hotspring: 'Fonte Termal Subterrânea',
};

// ------------------------------------------------------- pesca lendária ---

export interface LegendaryFishDef {
  itemId: ItemId;
  zone: ZoneId;
  season: Season | 'qualquer';
  weather: Weather | 'qualquer';
  /** Janela de horário em minutos do dia [início, fim). */
  minutes: [number, number];
  /** Andar da mina onde também aparece (lago subterrâneo). */
  mineFloor?: number;
  clue: string;
}

export const LEGENDARY_FISH: LegendaryFishDef[] = [
  {
    itemId: 'dourado_real', zone: 'lake', season: 'primavera', weather: 'chuvoso',
    minutes: [360, 720],
    clue: 'Primavera, Lago da Montanha, manhã de chuva: algo dourado risca a água.',
  },
  {
    itemId: 'peixe_sol', zone: 'beach', season: 'verao', weather: 'ensolarado',
    minutes: [660, 900],
    clue: 'Verão, píer da Praia, sol do meio-dia: um brilho laranja gira sob o píer.',
  },
  {
    itemId: 'pirarucu_ancestral', zone: 'lake', season: 'verao', weather: 'ensolarado',
    minutes: [1140, 1380],
    clue: 'Verão, Lago da Montanha, noite de céu limpo: o gigante acorda.',
  },
  {
    itemId: 'tucunare_lunar', zone: 'orchard', season: 'outono', weather: 'ventando',
    minutes: [960, 1200],
    clue: 'Outono, águas do Pomar, entardecer de vento forte: listras verdes na correnteza.',
  },
  {
    itemId: 'bagre_cristal', zone: 'lake', season: 'inverno', weather: 'nevando',
    minutes: [360, 1380], mineFloor: 20,
    clue: 'Inverno, Lago da Montanha sob neve — ou o Lago Subterrâneo (andar 20) o ano todo.',
  },
];

export function legendaryFishAvailable(
  world: Pick<WorldState, 'season' | 'weather' | 'minutes' | 'mineFloor'>,
  zone: ZoneId
): LegendaryFishDef | null {
  for (const def of LEGENDARY_FISH) {
    const inMineLake = zone === 'mine' && def.mineFloor !== undefined && world.mineFloor === def.mineFloor;
    if (inMineLake) return def;
    if (def.zone !== zone) continue;
    if (def.season !== 'qualquer' && def.season !== world.season) continue;
    if (def.weather !== 'qualquer' && def.weather !== world.weather) continue;
    if (world.minutes < def.minutes[0] || world.minutes >= def.minutes[1]) continue;
    return def;
  }
  return null;
}

/** Chance de fisgar o lendário quando as condições batem (fisgada perfeita ajuda). */
export function legendaryCatchChance(
  world: Pick<WorldState, 'skills' | 'fortuneToday'>,
  quality: 'good' | 'perfect'
): number {
  const skill = world.skills.pesca?.level ?? 1;
  return Math.min(
    0.6,
    0.16 + skill * 0.02 + (quality === 'perfect' ? 0.14 : 0) + (world.fortuneToday === 'alta' ? 0.05 : 0)
  );
}

// ------------------------------------------------- qualidade (cozinha) ---

export const QUALITY_LABELS: Record<QualityTier, string> = {
  0: 'Normal',
  1: 'Boa ★',
  2: 'Obra-prima ★★',
};
export const ANIMAL_QUALITY_LABELS: Record<QualityTier, string> = {
  0: 'Normal',
  1: 'Boa ★',
  2: 'Ouro ★★',
};
export const QUALITY_PRICE_MULT: Record<QualityTier, number> = { 0: 1, 1: 1.35, 2: 1.8 };

const PREMIUM_INGREDIENTS = new Set<ItemId>([
  'ovo_dourado', 'leite_dourado', 'la_dourada', 'mel_floral', 'trufa_negra',
  'lagosta_real', 'peixe_lua', 'polvo_dourado', 'truta_dourada', 'salmao_real',
  'dourado_real', 'pirarucu_ancestral', 'tucunare_lunar', 'bagre_cristal', 'peixe_sol',
  'queijo_artesanal', 'geleia_morango', 'cidra_dourada', 'flor_neve',
]);
const GOOD_INGREDIENTS = new Set<ItemId>([
  'ovo_bom', 'leite_bom', 'la_boa', 'mel_puro', 'erva_azul', 'cogumelo',
  'carpa_koi', 'atum_azul', 'maionese_caseira',
]);

export function ingredientQualityPoints(itemId: ItemId): number {
  if (PREMIUM_INGREDIENTS.has(itemId)) return 2;
  if (GOOD_INGREDIENTS.has(itemId)) return 1;
  return 0;
}

/**
 * Qualidade do prato: ingredientes bons/premium + variedade + perícia.
 * Receita simples de 1 ingrediente comum = Normal; com ingrediente bom ou
 * 3 ingredientes variados vira Boa; premium + variedade/perícia = Obra-prima.
 */
export function computeDishQuality(recipe: RecipeDef, cookingLevel: number): QualityTier {
  const points = recipe.ingredients.reduce(
    (acc, ing) => acc + ingredientQualityPoints(ing.itemId) * Math.min(2, ing.qty),
    0
  );
  const variety = new Set(recipe.ingredients.map((i) => i.itemId)).size;
  const score = points + Math.max(0, variety - 1) + (cookingLevel >= 5 ? 1 : 0) + (cookingLevel >= 8 ? 1 : 0);
  if (score >= 4) return 2;
  if (score >= 2) return 1;
  return 0;
}

type QualityCounts = [number, number, number];

function qualityCounts(
  store: Partial<Record<ItemId, QualityCounts>> | undefined,
  itemId: ItemId
): QualityCounts {
  const raw = store?.[itemId];
  if (!raw) return [0, 0, 0];
  return [Math.max(0, raw[0] | 0), Math.max(0, raw[1] | 0), Math.max(0, raw[2] | 0)];
}

/** Registra um prato recém-cozinhado com sua qualidade. */
export function recordDishQuality(world: WorldState, itemId: ItemId, quality: QualityTier): void {
  world.dishQuality = world.dishQuality ?? {};
  const counts = qualityCounts(world.dishQuality, itemId);
  counts[quality] += 1;
  world.dishQuality[itemId] = counts;
}

/** Melhor qualidade disponível na mochila (pratos sem registro = Normal). */
export function bestDishQuality(world: WorldState, itemId: ItemId): QualityTier {
  const counts = qualityCounts(world.dishQuality, itemId);
  if (counts[2] > 0) return 2;
  if (counts[1] > 0) return 1;
  return 0;
}

/** Resumo p/ UI: quantos de cada qualidade (o resto do estoque é Normal). */
export function dishQualityBreakdown(
  world: WorldState,
  itemId: ItemId
): { normal: number; boa: number; obraPrima: number } {
  const total = world.inventory[itemId] ?? 0;
  const counts = qualityCounts(world.dishQuality, itemId);
  const boa = Math.min(counts[1], total);
  const obraPrima = Math.min(counts[2], Math.max(0, total - boa));
  return { normal: Math.max(0, total - boa - obraPrima), boa, obraPrima };
}

/**
 * Consome a melhor unidade do prato (enviar/vender/comer/presentear usa a
 * melhor primeiro) e devolve a qualidade dela. Chamar junto do
 * removeInventory correspondente.
 */
export function takeBestDishQuality(world: WorldState, itemId: ItemId): QualityTier {
  if (ITEMS[itemId].category !== 'dish') return 0;
  const quality = bestDishQuality(world, itemId);
  if (quality > 0 && world.dishQuality) {
    const counts = qualityCounts(world.dishQuality, itemId);
    counts[quality] = Math.max(0, counts[quality] - 1);
    world.dishQuality[itemId] = counts;
  }
  return quality;
}

/** Deposita um prato na Caixa de Envio guardando a qualidade p/ o fechamento. */
export function recordShippedDishQuality(world: WorldState, itemId: ItemId, quality: QualityTier): void {
  world.shippedDishQuality = world.shippedDishQuality ?? {};
  const counts = qualityCounts(world.shippedDishQuality, itemId);
  counts[quality] += 1;
  world.shippedDishQuality[itemId] = counts;
}

export function shippedDishQualityCounts(world: WorldState, itemId: ItemId): QualityCounts {
  return qualityCounts(world.shippedDishQuality, itemId);
}

// -------------------------------------------------- qualidade (animais) ---

/** Limiar de ouro cai com a perícia Pecuária (regra que já existia). */
export function animalGoldThreshold(pecuariaLevel: number): number {
  return Math.max(3.5, 6 - pecuariaLevel * 0.25);
}

export function animalProductQuality(animal: Animal, pecuariaLevel: number): QualityTier {
  if (animal.hearts >= animalGoldThreshold(pecuariaLevel)) return 2;
  if (animal.hearts >= 2.5) return 1;
  return 0;
}

export function animalProductItem(animal: Animal, quality: QualityTier): ItemId | null {
  switch (animal.type) {
    case 'chicken':
      return quality === 2 ? 'ovo_dourado' : quality === 1 ? 'ovo_bom' : 'ovo';
    case 'cow':
      return quality === 2 ? 'leite_dourado' : quality === 1 ? 'leite_bom' : 'leite';
    case 'sheep':
      return quality === 2 ? 'la_dourada' : quality === 1 ? 'la_boa' : 'la';
    default:
      return null;
  }
}

// ------------------------------------------------------- ferramentas -----

/**
 * Área de efeito das ferramentas: linha do alcance do tier e, a partir do
 * Ouro, faixa lateral (3 de largura nos primeiros canteiros; faixa cheia
 * no Mitril/Titânio). Sem carregamento — um toque, área previsível.
 */
export function getToolAreaTiles(
  startX: number,
  startY: number,
  dir: Direction,
  tier: ToolTier
): Array<{ tx: number; ty: number }> {
  const reach = tier === 0 ? 1 : TOOL_UPGRADE_COSTS[tier].reach;
  const dx = dir === 'right' ? 1 : dir === 'left' ? -1 : 0;
  const dy = dir === 'down' ? 1 : dir === 'up' ? -1 : 0;
  const px = dy; // perpendicular
  const py = dx;
  const wideSteps = tier >= 4 ? reach : tier === 3 ? Math.min(2, reach) : 0;
  const list: Array<{ tx: number; ty: number }> = [];
  const seen = new Set<string>();
  const push = (tx: number, ty: number) => {
    const key = `${tx},${ty}`;
    if (!seen.has(key)) {
      seen.add(key);
      list.push({ tx, ty });
    }
  };
  for (let i = 0; i < reach; i++) {
    push(startX + dx * i, startY + dy * i);
    if (i < wideSteps) {
      push(startX + dx * i + px, startY + dy * i + py);
      push(startX + dx * i - px, startY + dy * i - py);
    }
  }
  return list;
}

// ------------------------------------------------------------ mercado ----

const SEASON_INDEX: Record<Season, number> = { primavera: 0, verao: 1, outono: 2, inverno: 3 };

function hash01(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 10000) / 10000;
}

export interface MarketDate {
  day: number;
  season: Season;
  year: number;
}

/**
 * Variação de preço da cooperativa: sazonal (safra da estação vale um
 * pouco menos por abundância; fora de estação vale mais; minério/gema
 * sobem no inverno, peixe no verão) × diária determinística (±~10%).
 * Faixa amigável: 0,88× a 1,22× — nunca uma parede de grind. O item em
 * ALTA do dia continua garantido a 1,35× (regra antiga preservada).
 */
export function marketMultiplier(
  date: MarketDate,
  itemId: ItemId,
  surgeItemId?: ItemId
): number {
  if (surgeItemId === itemId) return 1.35;
  const def = ITEMS[itemId];
  let seasonal = 1;
  if (def.category === 'crop' || def.category === 'fruit') {
    seasonal = def.season === date.season ? 0.94 : def.season ? 1.14 : 1.02;
  } else if (def.category === 'ore' || def.category === 'gem') {
    seasonal = date.season === 'inverno' ? 1.12 : 1;
  } else if (def.category === 'fish') {
    seasonal = date.season === 'verao' ? 1.1 : date.season === 'inverno' ? 1.06 : 1;
  } else if (def.category === 'dish' || def.category === 'artisan') {
    seasonal = 1.04;
  } else if (def.category === 'animal') {
    seasonal = date.season === 'inverno' ? 1.08 : 1;
  }
  const daily = 0.92 + hash01(`${date.year}-${SEASON_INDEX[date.season]}-${date.day}-${itemId}`) * 0.18;
  return Math.max(0.88, Math.min(1.22, seasonal * daily));
}

/** Preço unitário de venda/envio já com mercado + qualidade do prato. */
export function saleUnitPrice(
  world: WorldState,
  itemId: ItemId,
  quality: QualityTier = 0
): { unitPrice: number; marketMult: number } {
  const def = ITEMS[itemId];
  const marketMult = marketMultiplier(world, itemId, world.surgeItemToday);
  let unitPrice = def.sellPrice * marketMult;
  if (def.category === 'dish') unitPrice *= QUALITY_PRICE_MULT[quality];
  if (def.category === 'artisan' && world.upgrades.artisanWorkshop) unitPrice *= 1.2;
  // v1.0.0: bônus de arranque da cooperativa no ano 1 (margem inicial apertada).
  if (world.year === 1 && (def.category === 'crop' || def.category === 'animal')) {
    unitPrice *= 1.1;
  }
  if (def.category === 'crop' && (world.skills.lavoura?.level ?? 1) > 1) {
    unitPrice *= 1 + (world.skills.lavoura.level - 1) * 0.04;
  }
  return { unitPrice: Math.max(1, Math.round(unitPrice)), marketMult };
}

export interface DemandHint {
  itemId: ItemId;
  mult: number;
  label: string;
}

const DEMAND_POOL: ItemId[] = [
  'nabo', 'morango', 'milho', 'tomate', 'cenoura', 'abobora', 'flor_neve',
  'ovo', 'leite', 'la', 'queijo_artesanal', 'geleia_morango', 'mel_floral',
  'peixe_rio', 'atum_azul', 'minerio_cobre', 'minerio_prata', 'minerio_ouro',
  'minerio_mitril', 'diamante', 'trufa_negra', 'sopa_nabo', 'fondue_queijo',
];

/** Quadro da cooperativa: o que está valorizado hoje (e o item em alta). */
export function cooperativeDemandHints(world: WorldState, limit = 4): DemandHint[] {
  const hints = DEMAND_POOL.map((itemId) => {
    const mult = marketMultiplier(world, itemId, world.surgeItemToday);
    return {
      itemId,
      mult,
      label:
        itemId === world.surgeItemToday
          ? 'EM ALTA hoje (+35%)'
          : mult >= 1.12
            ? 'Procurado pela cooperativa'
            : mult >= 1.04
              ? 'Preço bom hoje'
              : mult <= 0.94
                ? 'Abundante na estação'
                : 'Preço normal',
    };
  });
  hints.sort((a, b) => b.mult - a.mult);
  const surge = hints.find((h) => h.itemId === world.surgeItemToday);
  const rest = hints.filter((h) => h.itemId !== world.surgeItemToday).slice(0, Math.max(0, limit - 1));
  return surge ? [surge, ...rest] : rest;
}

export const CATEGORY_LABELS: Partial<Record<ItemCategory, string>> = {
  crop: 'Colheitas',
  fruit: 'Frutas do pomar',
  animal: 'Produtos animais',
  artisan: 'Artesanais',
  fish: 'Peixes',
  ore: 'Minérios',
  gem: 'Gemas',
  dish: 'Pratos',
  forage: 'Coleta silvestre',
};
