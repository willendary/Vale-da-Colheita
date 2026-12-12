import type {
  ArtisanRecipeDef,
  Beehive,
  DailyBounty,
  ItemId,
  OrchardTree,
  PlayerAppearance,
  Season,
  SkillId,
  SpriteRole,
  VillagerId,
  WorldState,
} from './types';

export const DEFAULT_APPEARANCE: PlayerAppearance = {
  hatColor: '#2d68b8',
  outfitColor: '#2f6db8',
  hairColor: '#5c3318',
  skinColor: '#fce0c4',
};

export const APPEARANCE_PRESETS = {
  hats: [
    { name: 'Azul Clássico', hex: '#2d68b8' },
    { name: 'Vermelho Campo', hex: '#c93a3a' },
    { name: 'Verde Folha', hex: '#388743' },
    { name: 'Palha Dourada', hex: '#d9a438' },
    { name: 'Roxo Lavanda', hex: '#7a4ca8' },
  ],
  outfits: [
    { name: 'Jardineira Azul', hex: '#2f6db8' },
    { name: 'Verde Floresta', hex: '#387d44' },
    { name: 'Bordô Outono', hex: '#9c3648' },
    { name: 'Âmbar Sol', hex: '#c77a24' },
    { name: 'Índigo Noturno', hex: '#434b8a' },
  ],
  hairs: [
    { name: 'Castanho', hex: '#5c3318' },
    { name: 'Preto', hex: '#262121' },
    { name: 'Loiro Mel', hex: '#d4a13b' },
    { name: 'Ruivo', hex: '#b54a26' },
    { name: 'Prateado', hex: '#adb8c4' },
  ],
} as const;

export const ARTISAN_RECIPES: ArtisanRecipeDef[] = [
  {
    id: 'art_queijo',
    machine: 'cheese_maker',
    machineName: 'Queijeira',
    inputItemId: 'leite',
    inputQty: 1,
    outputItemId: 'queijo_artesanal',
    outputQty: 1,
    description: 'Transforma Leite Fresco em Queijo Artesanal (360 G)!',
  },
  {
    id: 'art_maionese',
    machine: 'mayo_maker',
    machineName: 'Maioneseira',
    inputItemId: 'ovo',
    inputQty: 1,
    outputItemId: 'maionese_caseira',
    outputQty: 1,
    description: 'Transforma Ovo Fresco em Maionese Caseira (195 G)!',
  },
  {
    id: 'art_fio_la',
    machine: 'yarn_loom',
    machineName: 'Tear de Lã',
    inputItemId: 'la',
    inputQty: 1,
    outputItemId: 'fio_la',
    outputQty: 1,
    description: 'Tece Lã Macia em Fio de Lã Nobre de altíssimo valor (440 G)!',
  },
  {
    id: 'art_geleia_morango',
    machine: 'jam_press',
    machineName: 'Prensa de Geleia',
    inputItemId: 'morango',
    inputQty: 2,
    outputItemId: 'geleia_morango',
    outputQty: 1,
    description: 'Prensa 2 Morangos em Geleia Artesanal deliciosa (290 G)!',
  },
  {
    id: 'art_cidra_maca',
    machine: 'jam_press',
    machineName: 'Prensa de Cidra',
    inputItemId: 'maca',
    inputQty: 2,
    outputItemId: 'cidra_dourada',
    outputQty: 1,
    description: 'Prensa 2 Maçãs do Pomar em Cidra Dourada (310 G)!',
  },
  {
    id: 'art_barra_cobre',
    machine: 'smelter',
    machineName: 'Fornalha',
    inputItemId: 'minerio_cobre',
    inputQty: 3,
    outputItemId: 'barra_cobre',
    outputQty: 1,
    description: 'Funde 3 Minérios de Cobre em uma Barra de Cobre (260 G).',
  },
  {
    id: 'art_barra_prata',
    machine: 'smelter',
    machineName: 'Fornalha',
    inputItemId: 'minerio_prata',
    inputQty: 3,
    outputItemId: 'barra_prata',
    outputQty: 1,
    description: 'Funde 3 Minérios de Prata em uma Barra de Prata (460 G).',
  },
  {
    id: 'art_barra_ouro',
    machine: 'smelter',
    machineName: 'Fornalha',
    inputItemId: 'minerio_ouro',
    inputQty: 3,
    outputItemId: 'barra_ouro',
    outputQty: 1,
    description: 'Funde 3 Minérios de Ouro em um Lingote de Ouro (780 G)!',
  },
  {
    id: 'art_barra_titanio',
    machine: 'smelter',
    machineName: 'Fornalha',
    inputItemId: 'minerio_titanio',
    inputQty: 3,
    outputItemId: 'barra_titanio',
    outputQty: 1,
    description: 'Funde 3 Minérios de Titânio em uma Barra de Titânio (1.450 G)!',
  },
  {
    id: 'art_queijo_bom',
    machine: 'cheese_maker',
    machineName: 'Queijeira',
    inputItemId: 'leite_bom',
    inputQty: 1,
    outputItemId: 'queijo_artesanal',
    outputQty: 2,
    description: 'Leite Bom rende 2 Queijos Artesanais de uma vez!',
  },
  {
    id: 'art_fio_la_boa',
    machine: 'yarn_loom',
    machineName: 'Tear de Lã',
    inputItemId: 'la_boa',
    inputQty: 1,
    outputItemId: 'fio_la',
    outputQty: 2,
    description: 'Lã Boa rende 2 Fios de Lã Nobre de uma vez!',
  },
];

export const MUSEUM_DONATABLE_ITEMS: Array<{
  itemId: ItemId;
  category: 'Relíquia' | 'Gema' | 'Peixe Lendário';
  rewardGold: number;
  lore: string;
}> = [
  { itemId: 'fossil_antigo', category: 'Relíquia', rewardGold: 420, lore: 'Concha jurássica preservada nas camadas do Vale do Rio Claro.' },
  { itemId: 'reliquia_vale', category: 'Relíquia', rewardGold: 620, lore: 'Medalhão original da fundação da vila há 200 anos.' },
  { itemId: 'quartzo_rosa', category: 'Gema', rewardGold: 340, lore: 'Cristal mineral rosado de brilho suave encontrado nas rochas da serra.' },
  { itemId: 'ametista', category: 'Gema', rewardGold: 450, lore: 'Geodo violeta formado nas profundezas do Andar 4.' },
  { itemId: 'esmeralda', category: 'Gema', rewardGold: 550, lore: 'Esmeralda pura de cor verde-floresta translúcida.' },
  { itemId: 'diamante', category: 'Gema', rewardGold: 750, lore: 'A joia mais rara e brilhante da Câmara de Cristal.' },
  { itemId: 'minerio_mitril', category: 'Gema', rewardGold: 580, lore: 'Metal lendário forjado apenas pelos maiores ferreiros.' },
  { itemId: 'truta_dourada', category: 'Peixe Lendário', rewardGold: 360, lore: 'Espécime dourado raro das águas cristalinas do lago.' },
  { itemId: 'lagosta_real', category: 'Peixe Lendário', rewardGold: 480, lore: 'Crustáceo majestoso dos recifes da Praia do Rio Claro.' },
  { itemId: 'polvo_dourado', category: 'Peixe Lendário', rewardGold: 520, lore: 'Polvo reluzente que raramente se aproxima do píer.' },
  { itemId: 'peixe_lua', category: 'Peixe Lendário', rewardGold: 900, lore: 'Lenda viva do mar do vale — brilha sob o luar!' },
  { itemId: 'trufa_negra', category: 'Relíquia', rewardGold: 560, lore: 'A trufa aromática mais cobiçada das colinas.' },
  { itemId: 'minerio_titanio', category: 'Gema', rewardGold: 900, lore: 'Titânio das profundezas (andar 15+), metal dos fundadores do vale.' },
  { itemId: 'cristal_lunar', category: 'Gema', rewardGold: 1200, lore: 'Cristal que guarda luz própria, do Coração de Cristal (andar 30).' },
  { itemId: 'rubi_vale', category: 'Gema', rewardGold: 800, lore: 'Rubi vermelho-rio dos veios profundos da mina.' },
  { itemId: 'dourado_real', category: 'Peixe Lendário', rewardGold: 1100, lore: 'Lendário da Primavera: Lago da Montanha em manhã de chuva.' },
  { itemId: 'peixe_sol', category: 'Peixe Lendário', rewardGold: 1150, lore: 'Lendário do Verão: píer da Praia sob o sol do meio-dia.' },
  { itemId: 'pirarucu_ancestral', category: 'Peixe Lendário', rewardGold: 1250, lore: 'Gigante do Verão que acorda no Lago da Montanha à noite.' },
  { itemId: 'tucunare_lunar', category: 'Peixe Lendário', rewardGold: 1180, lore: 'Lendário do Outono: águas do Pomar em entardecer de vento.' },
  { itemId: 'bagre_cristal', category: 'Peixe Lendário', rewardGold: 1400, lore: 'Lendário do Inverno sob o gelo — e do Lago Subterrâneo, andar 20.' },
];

export const SKILL_META: Record<
  SkillId,
  { name: string; perkDesc: string; color: string }
> = {
  lavoura: {
    name: 'Lavoura',
    perkDesc: '+4% valor das colheitas e maior chance de qualidade ★ por nível.',
    color: '#4ea845',
  },
  pecuaria: {
    name: 'Pecuária',
    perkDesc: '+5% chance de produtos Dourados e artesanais mais valiosos por nível.',
    color: '#d98c2b',
  },
  mineracao: {
    name: 'Mineração',
    perkDesc: '+6% chance de gemas raras e extração dupla na Mina por nível.',
    color: '#6b5eb8',
  },
  pesca: {
    name: 'Pesca',
    perkDesc: 'Zona verde maior no minigame e mais peixes lendários por nível.',
    color: '#2e8ec7',
  },
  culinaria: {
    name: 'Culinária',
    perkDesc: '+5% energia restaurada e preço maior nos pratos cozinhados por nível.',
    color: '#d44d38',
  },
};

export const SPRITE_CONTRACTS: Array<{
  role: SpriteRole;
  spriteName: string;
  color: string;
  title: string;
  desc: string;
  costGold: number;
  days: number;
}> = [
  {
    role: 'water',
    spriteName: 'Beto (Rega)',
    color: '#e04f4f',
    title: 'Regagem Matinal (3 Dias)',
    desc: 'Rega automaticamente até 40 canteiros plantados toda manhã na Fazenda e na Estufa!',
    costGold: 240,
    days: 3,
  },
  {
    role: 'harvest',
    spriteName: 'Lucas (Colheita)',
    color: '#eb8d28',
    title: 'Colheita Matinal (3 Dias)',
    desc: 'Colhe automaticamente todas as plantas maduras ao amanhecer e envia para sua Caixa de Envio!',
    costGold: 320,
    days: 3,
  },
  {
    role: 'animals',
    spriteName: 'Nino (Rancho)',
    color: '#49a853',
    title: 'Carinho & Ração (3 Dias)',
    desc: 'Alimenta e faz carinho em todas as suas galinhas, ovelhas, vacas e cavalo toda manhã!',
    costGold: 260,
    days: 3,
  },
];

export const POWER_BERRY_SOURCES: Record<string, { title: string; hint: string }> = {
  mine_deep: { title: 'Fruta das Profundezas', hint: 'Encontrada ao alcançar o Andar 5 da Mina do Vale (são 30 andares!).' },
  ocean_catch: { title: 'Fruta das Marés', hint: 'Pescada no oceano da Praia do Rio Claro.' },
  goddess_gift: { title: 'Prêmio da Fonte', hint: 'Presenteada pela botânica Clara após 3 amostras na Fonte Cristalina.' },
  orchard_harvest: { title: 'Fruta do Pomar', hint: 'Encontrada colhendo frutas ou trufas no Pomar das Colinas.' },
  festival_champ: { title: 'Troféu do Festival', hint: 'Recebido ao vencer seu primeiro festival principal do vale!' },
};

export function createInitialOrchardTrees(): OrchardTree[] {
  return [
    { id: 'tree_cherry_1', x: 6, y: 13, fruitItemId: 'cereja', season: 'primavera', name: 'Cerejeira do Pomar', fruitReady: true },
    { id: 'tree_cherry_2', x: 10, y: 15, fruitItemId: 'cereja', season: 'primavera', name: 'Cerejeira Florida', fruitReady: true },
    { id: 'tree_peach_1', x: 16, y: 6, fruitItemId: 'pessego', season: 'verao', name: 'Pessegueiro Dourado', fruitReady: false },
    { id: 'tree_orange_1', x: 24, y: 15, fruitItemId: 'laranja', season: 'verao', name: 'Laranjeira Doce', fruitReady: false },
    { id: 'tree_apple_1', x: 26, y: 9, fruitItemId: 'maca', season: 'outono', name: 'Macieira do Avô', fruitReady: true },
    { id: 'tree_apple_2', x: 28, y: 15, fruitItemId: 'maca', season: 'outono', name: 'Macieira das Colinas', fruitReady: false },
  ];
}

export function createInitialBeehives(): Beehive[] {
  return [
    { id: 'hive_orchard_1', zone: 'orchard', x: 13, y: 5, honeyReady: true, floralBonus: false },
    { id: 'hive_orchard_2', zone: 'orchard', x: 15, y: 5, honeyReady: true, floralBonus: true },
    { id: 'hive_farm_1', zone: 'farm', x: 23, y: 10, honeyReady: false, floralBonus: false },
  ];
}

export function createInitialSkills(): Record<SkillId, { level: number; xp: number }> {
  return {
    lavoura: { level: 1, xp: 0 },
    pecuaria: { level: 1, xp: 0 },
    mineracao: { level: 1, xp: 0 },
    pesca: { level: 1, xp: 0 },
    culinaria: { level: 1, xp: 0 },
  };
}

export function xpForNextSkillLevel(level: number): number {
  return 60 + level * 45;
}

export function getFarmerRank(world: WorldState): {
  title: string;
  score: number;
  nextScore: number;
} {
  const skillSum = Object.values(world.skills).reduce((acc, s) => acc + s.level, 0);
  const upgradesCount = Object.values(world.upgrades).filter(Boolean).length;
  const score =
    world.claimedQuests.length * 40 +
    world.museumDonated.length * 35 +
    world.stats.discoveredItems.length * 10 +
    skillSum * 15 +
    upgradesCount * 60 +
    world.player.powerBerriesFound.length * 70 +
    (world.story.spouseId ? 150 : 0);

  const ranks = [
    { min: 0, title: 'Aprendiz da Terra', next: 250 },
    { min: 250, title: 'Semeador do Vale', next: 600 },
    { min: 600, title: 'Guardião da Colheita', next: 1100 },
    { min: 1100, title: 'Mestre Artesão', next: 1700 },
    { min: 1700, title: 'Herói do Vale do Rio Claro', next: 2400 },
    { min: 2400, title: 'Lenda Eterna da Natureza', next: 3000 },
  ];
  let current = ranks[0];
  for (const r of ranks) {
    if (score >= r.min) current = r;
  }
  return { title: current.title, score, nextScore: current.next };
}

const SURGE_CANDIDATES: Record<Season, ItemId[]> = {
  primavera: ['nabo', 'batata', 'morango', 'repolho', 'cereja', 'queijo_artesanal', 'peixe_rio'],
  verao: ['milho', 'tomate', 'abacaxi', 'melancia', 'pessego', 'atum_azul', 'geleia_morango'],
  outono: ['cenoura', 'inhame', 'pimentao', 'abobora', 'maca', 'trufa_negra', 'cidra_dourada'],
  inverno: ['flor_neve', 'minerio_ouro', 'diamante', 'queijo_artesanal', 'fio_la', 'barra_ouro', 'fondue_queijo'],
};

export function rollDailySurgeItem(season: Season, rng: () => number): ItemId {
  const list = SURGE_CANDIDATES[season];
  return list[Math.floor(rng() * list.length)] ?? 'nabo';
}

export function rollDailyFortune(rng: () => number): 'alta' | 'normal' | 'misterio' {
  const r = rng();
  if (r < 0.35) return 'alta';
  if (r < 0.8) return 'normal';
  return 'misterio';
}

export function generateDailyBounties(
  season: Season,
  day: number,
  rng: () => number = Math.random
): DailyBounty[] {
  const pool: Array<{ villagerId: VillagerId; itemId: ItemId; qty: number; gold: number }> = [
    { villagerId: 'elli', itemId: 'erva_azul', qty: 2, gold: 180 },
    { villagerId: 'popuri', itemId: 'ovo', qty: 2, gold: 240 },
    { villagerId: 'karen', itemId: 'flor_lua', qty: 2, gold: 210 },
    { villagerId: 'saibara', itemId: 'minerio_cobre', qty: 3, gold: 280 },
    { villagerId: 'gotz', itemId: 'madeira', qty: 4, gold: 220 },
    { villagerId: 'mary', itemId: 'cogumelo', qty: 2, gold: 290 },
    { villagerId: 'ann', itemId: 'leite', qty: 1, gold: 260 },
    { villagerId: 'kai', itemId: 'concha_mar', qty: 2, gold: 230 },
    { villagerId: 'zack', itemId: 'peixe_rio', qty: 2, gold: 250 },
    { villagerId: 'jeff', itemId: season === 'primavera' ? 'nabo' : season === 'verao' ? 'tomate' : season === 'outono' ? 'cenoura' : 'flor_neve', qty: 2, gold: 310 },
  ];

  const picked: DailyBounty[] = [];
  const used = new Set<number>();
  for (let slot = 0; slot < 2 && used.size < pool.length; slot++) {
    let idx = Math.floor(rng() * pool.length) % pool.length;
    if (idx < 0) idx = 0;
    let guard = 0;
    while (used.has(idx) && guard < pool.length) {
      idx = (idx + 1) % pool.length;
      guard += 1;
    }
    used.add(idx);
    const p = pool[idx];
    picked.push({
      id: `bounty_${season}_${day}_${idx}`,
      villagerId: p.villagerId,
      itemId: p.itemId,
      qty: p.qty,
      rewardGold: p.gold,
      rewardFriendship: 22,
      completed: false,
    });
  }
  return picked;
}

export function getTimeOfDayGreeting(minutes: number): {
  period: 'manha' | 'tarde' | 'noite';
  prefix: string;
} {
  if (minutes < 720) return { period: 'manha', prefix: 'Bom dia! ' };
  if (minutes < 1080) return { period: 'tarde', prefix: 'Boa tarde! ' };
  return { period: 'noite', prefix: 'Boa noite! ' };
}

export function getVillagerActiveCoords(
  villagerId: VillagerId,
  baseX: number,
  baseY: number,
  minutes: number
): { x: number; y: number } {
  // Subtle PS1-inspired schedule drift across morning / afternoon / evening
  const offset =
    minutes < 660 ? { dx: 0, dy: 0 } : minutes < 1020 ? { dx: 1.2, dy: 0.6 } : { dx: -0.8, dy: 0.3 };
  if (villagerId === 'jeff' || villagerId === 'saibara' || villagerId === 'gotz' || villagerId === 'mary') {
    // Shopkeepers stay close to their counters
    return { x: baseX, y: baseY };
  }
  return { x: baseX + offset.dx, y: baseY + offset.dy };
}
