import type {
  CropDef,
  GameSettings,
  ItemDef,
  ItemId,
  Season,
  ToolId,
  ToolTier,
  VillagerDef,
  VillagerId,
  ZoneId,
} from './types';
import { getShopStatus } from './routines';

// Calendário sazonal próprio: 4 estações de 30 dias no Vale do Rio Claro
export const DAYS_PER_SEASON = 30;
// Compatibilidade: o calendário completo de festivais vive em festivals.ts.
// FESTIVAL_DAY continua sendo o dia do festival principal de cada estação
// apenas para código legado/testes; a jogabilidade usa getFestivalOn().
export const FESTIVAL_DAY = 14;
export const THANKSGIVING_DAY = 25;
export const TILE_SIZE = 16;

export const SEASONS_ORDER: Season[] = ['primavera', 'verao', 'outono', 'inverno'];

export const DEFAULT_SETTINGS: GameSettings = {
  musicVolume: 0.72,
  sfxVolume: 0.85,
  ambientVolume: 0.75,
  jukeboxTrack: 'auto',
  clockPace: 'classic',
  showMinimap: true,
  showQuestTracker: true,
  showTileInspector: true,
  dpadMode: 'auto',
  particleQuality: 'high',
  visualQuality: 'alta',
  textScale: 'normal',
  reducedMotion: false,
  highContrast: false,
  fishingMinigame: true,
  nightBrightness: 'cozy',
  activeSaveSlot: 1,
};

export const TOOL_TIER_NAMES: Record<ToolTier, string> = {
  0: 'Comum',
  1: 'Cobre',
  2: 'Prata',
  3: 'Ouro',
  4: 'Mitril',
  5: 'Titânio Antigo',
};

export const TOOL_UPGRADE_COSTS: Record<
  Exclude<ToolTier, 0>,
  { gold: number; oreId: ItemId; oreQty: number; wood: number; reach: number }
> = {
  1: { gold: 1000, oreId: 'minerio_cobre', oreQty: 4, wood: 4, reach: 2 },
  2: { gold: 2500, oreId: 'minerio_prata', oreQty: 5, wood: 8, reach: 3 },
  3: { gold: 5000, oreId: 'minerio_ouro', oreQty: 5, wood: 14, reach: 4 },
  4: { gold: 9500, oreId: 'minerio_mitril', oreQty: 4, wood: 20, reach: 5 },
  5: { gold: 16000, oreId: 'minerio_titanio', oreQty: 4, wood: 24, reach: 6 },
};

export const ANIMAL_SHOP_PRICES = {
  chicken: 1500,
  sheep: 3000,
  cow: 4500,
  horse: 3800,
} as const;

export const FARM_UPGRADE_COSTS = {
  kitchen: {
    gold: 1800,
    wood: 10,
    stone: 8,
    name: 'Cozinha Completa',
    description: 'Desbloqueia as 26 receitas da sua Casa da Fazenda, com qualidade de prato!',
  },
  expandedBag: {
    gold: 1400,
    wood: 6,
    stone: 6,
    name: 'Mochila de Couro (+EN)',
    description: 'Aumenta sua Energia máxima em +25 EN e facilita expedições longas!',
  },
  sprinklerWell: {
    gold: 2200,
    wood: 12,
    stone: 12,
    name: 'Aspersores Automáticos',
    description: 'Rega automaticamente todas as lavouras plantadas toda manhã e +20 doses no Regador!',
  },
  artisanWorkshop: {
    gold: 2600,
    wood: 16,
    stone: 14,
    name: 'Oficina Artesanal',
    description: 'Instala Queijeira, Maioneseira, Tear de Lã, Prensa de Geleia e Fornalha na Fazenda!',
  },
  greenhouse: {
    gold: 5500,
    wood: 24,
    stone: 20,
    name: 'Estufa de Cristal (Pomar)',
    description: 'Libera 24 canteiros protegidos no Pomar para plantar qualquer estação até no Inverno!',
  },
  horseStable: {
    gold: 3200,
    wood: 18,
    stone: 10,
    name: 'Estábulo do Cavalo',
    description: 'Permite adotar o Cavalo Relâmpago no Rancho e cavalgar 60% mais rápido pelo vale!',
  },
  apiary: {
    gold: 2000,
    wood: 14,
    stone: 6,
    name: 'Apiário de Colmeias',
    description: 'Ativa colmeias produtivas que geram Mel Puro e Mel Floral a cada amanhecer!',
  },
  houseLevel2: {
    gold: 6800,
    wood: 30,
    stone: 25,
    name: 'Casa Ampliada (2º Nível)',
    description: 'Restaura 100% da Fadiga ao dormir e prepara a casa para o casamento com a Aliança do Vale!',
  },
} as const;

export const SEASON_META: Record<
  Season,
  {
    name: string;
    short: string;
    festivalName: string;
    festivalDesc: string;
    tvTip: string;
    grassBase: string;
    grassAlt: string;
    grassAccent: string;
    treeLeaf: string;
    treeShadow: string;
    skyTint: string;
    accentHex: string;
  }
> = {
  primavera: {
    name: 'Primavera',
    short: 'Prim',
    festivalName: 'Festival das Flores',
    festivalDesc: 'A praça se enche de pétalas de cerejeira e boa sorte para a colheita.',
    tvTip:
      'Dica Rural: Na Primavera, Nabos crescem em 4 dias e Morangos rebrotam. Explore a Mina do Vale ao norte do Lago para buscar Minério de Cobre!',
    grassBase: '#6ab04c',
    grassAlt: '#5ea142',
    grassAccent: '#86c95f',
    treeLeaf: '#f29cb8',
    treeShadow: '#c7688b',
    skyTint: 'rgba(255, 240, 220, 0.05)',
    accentHex: '#e77f9f',
  },
  verao: {
    name: 'Verão',
    short: 'Ver',
    festivalName: 'Noite das Lanternas',
    festivalDesc: 'Lanternas de papel descem o Rio Claro com pedidos escritos à mão.',
    tvTip:
      'Dica Rural: No Verão visite a Praia do Rio Claro ao sul da vila! O Caio prepara pratos tropicais e o mar esconde Atum Azul e Lagosta Real.',
    grassBase: '#4da342',
    grassAlt: '#429438',
    grassAccent: '#71bf54',
    treeLeaf: '#2f8a3d',
    treeShadow: '#1e632b',
    skyTint: 'rgba(255, 228, 150, 0.08)',
    accentHex: '#e59a28',
  },
  outono: {
    name: 'Outono',
    short: 'Out',
    festivalName: 'Festa da Colheita',
    festivalDesc: 'Todos celebram os frutos da terra com sopas aromáticas na praça.',
    tvTip:
      'Dica Rural: Batata-Doce é o tesouro do Outono! Guarde ração e cozinhe ensopados antes que a neve do Inverno congele o campo.',
    grassBase: '#b9933c',
    grassAlt: '#a88332',
    grassAccent: '#d3ae52',
    treeLeaf: '#d9632c',
    treeShadow: '#9a3d1c',
    skyTint: 'rgba(255, 175, 95, 0.10)',
    accentHex: '#d9632c',
  },
  inverno: {
    name: 'Inverno',
    short: 'Inv',
    festivalName: 'Festa Junina do Vale',
    festivalDesc: 'Bandeirinhas, quadrilha, fogueira e comidas de milho para espantar o frio.',
    tvTip:
      'Dica Rural: No Inverno a Mina do Vale continua aquecida! Extraia Prata, Ouro e Diamantes, cuide das Ovelhas e pesque no mar.',
    grassBase: '#dce9f2',
    grassAlt: '#cadbe8',
    grassAccent: '#f2f8fc',
    treeLeaf: '#9ebdd4',
    treeShadow: '#6d8ca6',
    skyTint: 'rgba(180, 215, 255, 0.11)',
    accentHex: '#5b9bd5',
  },
};

export const WEEKDAYS_PT = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

export const TOOL_DEFS: Record<
  ToolId,
  { id: ToolId; name: string; shortName: string; key: string; hint: string }
> = {
  mao: {
    id: 'mao',
    name: 'Mãos',
    shortName: 'Mãos',
    key: '1',
    hint: 'Colher, conversar, cuidar dos animais, abrir correio, missões e enviar itens',
  },
  enxada: {
    id: 'enxada',
    name: 'Enxada',
    shortName: 'Enxada',
    key: '2',
    hint: 'Ara o solo da lavoura e da estufa. Melhorias aumentam a área arada de uma vez',
  },
  picareta: {
    id: 'picareta',
    name: 'Picareta',
    shortName: 'Picareta',
    key: '3',
    hint: 'Quebra pedras no campo e extrai minérios e gemas na Mina do Vale (30 andares)',
  },
  regador: {
    id: 'regador',
    name: 'Regador',
    shortName: 'Regador',
    key: '4',
    hint: 'Rega plantações e recarrega no Poço da Fazenda ou nos lagos',
  },
  foice: {
    id: 'foice',
    name: 'Foice',
    shortName: 'Foice',
    key: '5',
    hint: 'Corta mato alto e plantas murchas. Melhorias limpam uma faixa maior',
  },
  machado: {
    id: 'machado',
    name: 'Machado',
    shortName: 'Machado',
    key: '6',
    hint: 'Corta galhos secos e rende Madeira para a forja e as obras',
  },
  vara: {
    id: 'vara',
    name: 'Vara de Pesca',
    shortName: 'Pesca',
    key: '7',
    hint: 'Pesque no lago da fazenda, no Lago da Montanha ou no pier da Praia do Rio Claro',
  },
};

export const CROPS: Record<string, CropDef> = {
  nabo: {
    id: 'nabo',
    seedId: 'semente_nabo',
    name: 'Nabo',
    season: 'primavera',
    daysToGrow: 4,
    sellPrice: 60,
    seedPrice: 35,
    staminaRestore: 12,
    color: '#fdf9f2',
    accentColor: '#c97fb6',
  },
  batata: {
    id: 'batata',
    seedId: 'semente_batata',
    name: 'Batata',
    season: 'primavera',
    daysToGrow: 7,
    sellPrice: 105,
    seedPrice: 55,
    staminaRestore: 16,
    color: '#d4a36a',
    accentColor: '#9b6b38',
  },
  morango: {
    id: 'morango',
    seedId: 'semente_morango',
    name: 'Morango',
    season: 'primavera',
    daysToGrow: 9,
    regrowDays: 4,
    sellPrice: 95,
    seedPrice: 130,
    staminaRestore: 20,
    color: '#e53946',
    accentColor: '#48a14d',
  },
  milho: {
    id: 'milho',
    seedId: 'semente_milho',
    name: 'Milho',
    season: 'verao',
    daysToGrow: 12,
    regrowDays: 4,
    sellPrice: 105,
    seedPrice: 120,
    staminaRestore: 18,
    color: '#f4c842',
    accentColor: '#4c9e3f',
  },
  tomate: {
    id: 'tomate',
    seedId: 'semente_tomate',
    name: 'Tomate',
    season: 'verao',
    daysToGrow: 9,
    regrowDays: 3,
    sellPrice: 85,
    seedPrice: 95,
    staminaRestore: 16,
    color: '#e44235',
    accentColor: '#3d8b37',
  },
  abacaxi: {
    id: 'abacaxi',
    seedId: 'semente_abacaxi',
    name: 'Abacaxi',
    season: 'verao',
    daysToGrow: 18,
    regrowDays: 5,
    sellPrice: 380,
    seedPrice: 300,
    staminaRestore: 28,
    color: '#f0b12b',
    accentColor: '#2d8c46',
  },
  cenoura: {
    id: 'cenoura',
    seedId: 'semente_cenoura',
    name: 'Cenoura',
    season: 'outono',
    daysToGrow: 7,
    sellPrice: 120,
    seedPrice: 65,
    staminaRestore: 16,
    color: '#eb7a26',
    accentColor: '#459c3b',
  },
  inhame: {
    id: 'inhame',
    seedId: 'semente_inhame',
    name: 'Batata-Doce',
    season: 'outono',
    daysToGrow: 6,
    regrowDays: 3,
    sellPrice: 100,
    seedPrice: 140,
    staminaRestore: 20,
    color: '#9b4a76',
    accentColor: '#6b2c52',
  },
  pimentao: {
    id: 'pimentao',
    seedId: 'semente_pimentao',
    name: 'Pimentão',
    season: 'outono',
    daysToGrow: 8,
    regrowDays: 3,
    sellPrice: 95,
    seedPrice: 110,
    staminaRestore: 18,
    color: '#3aa346',
    accentColor: '#d9483b',
  },
  repolho: {
    id: 'repolho',
    seedId: 'semente_repolho',
    name: 'Repolho Real',
    season: 'primavera',
    daysToGrow: 12,
    sellPrice: 260,
    seedPrice: 140,
    staminaRestore: 24,
    color: '#52b758',
    accentColor: '#b7f0a8',
  },
  melancia: {
    id: 'melancia',
    seedId: 'semente_melancia',
    name: 'Melancia Doce',
    season: 'verao',
    daysToGrow: 11,
    sellPrice: 290,
    seedPrice: 160,
    staminaRestore: 28,
    color: '#2e8b47',
    accentColor: '#f24b5c',
  },
  abobora: {
    id: 'abobora',
    seedId: 'semente_abobora',
    name: 'Abóbora Gigante',
    season: 'outono',
    daysToGrow: 12,
    sellPrice: 320,
    seedPrice: 180,
    staminaRestore: 26,
    color: '#e87822',
    accentColor: '#4c7a2d',
  },
  flor_neve: {
    id: 'flor_neve',
    seedId: 'semente_flor_neve',
    name: 'Flor de Neve',
    season: 'inverno',
    daysToGrow: 8,
    sellPrice: 240,
    seedPrice: 110,
    staminaRestore: 22,
    color: '#88d4f7',
    accentColor: '#ffffff',
  },
};

export const ITEMS: Record<ItemId, ItemDef> = {
  semente_nabo: {
    id: 'semente_nabo',
    name: 'Semente de Nabo',
    shortName: 'Sem. Nabo',
    category: 'seed',
    season: 'primavera',
    cropId: 'nabo',
    buyPrice: 35,
    sellPrice: 15,
    description: 'Cresce em 4 dias na Primavera. Raiz clássica para começar.',
    color: '#e8d7b8',
    accentColor: '#c97fb6',
  },
  semente_batata: {
    id: 'semente_batata',
    name: 'Semente de Batata',
    shortName: 'Sem. Batata',
    category: 'seed',
    season: 'primavera',
    cropId: 'batata',
    buyPrice: 55,
    sellPrice: 25,
    description: 'Cresce em 7 dias na Primavera. Bom retorno e sabor marcante.',
    color: '#e8d7b8',
    accentColor: '#c68a4b',
  },
  semente_morango: {
    id: 'semente_morango',
    name: 'Semente de Morango',
    shortName: 'Sem. Morango',
    category: 'seed',
    season: 'primavera',
    cropId: 'morango',
    buyPrice: 130,
    sellPrice: 60,
    description: 'Leva 9 dias e rebrota a cada 4 dias durante toda a Primavera.',
    color: '#e8d7b8',
    accentColor: '#e53946',
  },
  semente_milho: {
    id: 'semente_milho',
    name: 'Semente de Milho',
    shortName: 'Sem. Milho',
    category: 'seed',
    season: 'verao',
    cropId: 'milho',
    buyPrice: 120,
    sellPrice: 55,
    description: 'Leva 12 dias no Verão e produz novas espigas a cada 4 dias.',
    color: '#e8d7b8',
    accentColor: '#f4c842',
  },
  semente_tomate: {
    id: 'semente_tomate',
    name: 'Semente de Tomate',
    shortName: 'Sem. Tomate',
    category: 'seed',
    season: 'verao',
    cropId: 'tomate',
    buyPrice: 95,
    sellPrice: 45,
    description: 'Cresce em 9 dias no Verão e rebrota a cada 3 dias.',
    color: '#e8d7b8',
    accentColor: '#e44235',
  },
  semente_abacaxi: {
    id: 'semente_abacaxi',
    name: 'Semente de Abacaxi',
    shortName: 'Sem. Abacaxi',
    category: 'seed',
    season: 'verao',
    cropId: 'abacaxi',
    buyPrice: 300,
    sellPrice: 140,
    description: 'Cultivo nobre do Verão (18 dias + rebrota em 5). Altíssimo valor!',
    color: '#e8d7b8',
    accentColor: '#f0b12b',
  },
  semente_cenoura: {
    id: 'semente_cenoura',
    name: 'Semente de Cenoura',
    shortName: 'Sem. Cenoura',
    category: 'seed',
    season: 'outono',
    cropId: 'cenoura',
    buyPrice: 65,
    sellPrice: 30,
    description: 'Cresce em 7 dias no Outono. Doce e nutritiva.',
    color: '#e8d7b8',
    accentColor: '#eb7a26',
  },
  semente_inhame: {
    id: 'semente_inhame',
    name: 'Semente de Batata-Doce',
    shortName: 'Sem. B-Doce',
    category: 'seed',
    season: 'outono',
    cropId: 'inhame',
    buyPrice: 140,
    sellPrice: 65,
    description: 'Cresce em 6 dias e rebrota a cada 3 dias no Outono.',
    color: '#e8d7b8',
    accentColor: '#9b4a76',
  },
  semente_pimentao: {
    id: 'semente_pimentao',
    name: 'Semente de Pimentão',
    shortName: 'Sem. Pimentão',
    category: 'seed',
    season: 'outono',
    cropId: 'pimentao',
    buyPrice: 110,
    sellPrice: 50,
    description: 'Colheita contínua no Outono (8 dias + rebrota em 3).',
    color: '#e8d7b8',
    accentColor: '#3aa346',
  },
  nabo: {
    id: 'nabo',
    name: 'Nabo Fresco',
    shortName: 'Nabo',
    category: 'crop',
    sellPrice: 60,
    staminaRestore: 12,
    fatigueRestore: 4,
    description: 'Crocante e recém-colhido da terra.',
    color: '#fdf9f2',
    accentColor: '#c97fb6',
  },
  batata: {
    id: 'batata',
    name: 'Batata Dourada',
    shortName: 'Batata',
    category: 'crop',
    sellPrice: 105,
    staminaRestore: 16,
    fatigueRestore: 6,
    description: 'Saborosa e muito apreciada na vila.',
    color: '#d4a36a',
    accentColor: '#9b6b38',
  },
  morango: {
    id: 'morango',
    name: 'Morango Doce',
    shortName: 'Morango',
    category: 'crop',
    sellPrice: 95,
    staminaRestore: 20,
    fatigueRestore: 8,
    description: 'Aroma irresistível da Primavera.',
    color: '#e53946',
    accentColor: '#48a14d',
  },
  milho: {
    id: 'milho',
    name: 'Espiga de Milho',
    shortName: 'Milho',
    category: 'crop',
    sellPrice: 105,
    staminaRestore: 18,
    fatigueRestore: 7,
    description: 'Grãos dourados maturados ao sol de Verão.',
    color: '#f4c842',
    accentColor: '#4c9e3f',
  },
  tomate: {
    id: 'tomate',
    name: 'Tomate Vermelho',
    shortName: 'Tomate',
    category: 'crop',
    sellPrice: 85,
    staminaRestore: 16,
    fatigueRestore: 6,
    description: 'Suculento e brilhante.',
    color: '#e44235',
    accentColor: '#3d8b37',
  },
  abacaxi: {
    id: 'abacaxi',
    name: 'Abacaxi Tropical',
    shortName: 'Abacaxi',
    category: 'crop',
    sellPrice: 380,
    staminaRestore: 28,
    fatigueRestore: 12,
    description: 'O tesouro doce do Verão.',
    color: '#f0b12b',
    accentColor: '#2d8c46',
  },
  cenoura: {
    id: 'cenoura',
    name: 'Cenoura do Campo',
    shortName: 'Cenoura',
    category: 'crop',
    sellPrice: 120,
    staminaRestore: 16,
    fatigueRestore: 7,
    description: 'Raiz doce colhida no Outono.',
    color: '#eb7a26',
    accentColor: '#459c3b',
  },
  inhame: {
    id: 'inhame',
    name: 'Batata-Doce',
    shortName: 'B-Doce',
    category: 'crop',
    sellPrice: 100,
    staminaRestore: 20,
    fatigueRestore: 8,
    description: 'Perfeita para assar em noites frescas de Outono.',
    color: '#9b4a76',
    accentColor: '#6b2c52',
  },
  pimentao: {
    id: 'pimentao',
    name: 'Pimentão Verde',
    shortName: 'Pimentão',
    category: 'crop',
    sellPrice: 95,
    staminaRestore: 18,
    fatigueRestore: 7,
    description: 'Fresco e aromático.',
    color: '#3aa346',
    accentColor: '#d9483b',
  },
  ovo: {
    id: 'ovo',
    name: 'Ovo Caipira',
    shortName: 'Ovo',
    category: 'animal',
    sellPrice: 55,
    staminaRestore: 16,
    fatigueRestore: 6,
    description: 'Posto por uma galinha bem alimentada e cuidada.',
    color: '#fff9eb',
    accentColor: '#e2b857',
  },
  ovo_dourado: {
    id: 'ovo_dourado',
    name: 'Ovo Dourado (S)',
    shortName: 'Ovo Ouro',
    category: 'animal',
    sellPrice: 150,
    staminaRestore: 28,
    fatigueRestore: 15,
    description: 'Raríssimo! Produzido por galinhas com 6+ corações de afeto.',
    color: '#ffe27a',
    accentColor: '#c9881c',
  },
  leite: {
    id: 'leite',
    name: 'Leite Fresco',
    shortName: 'Leite',
    category: 'animal',
    sellPrice: 110,
    staminaRestore: 24,
    fatigueRestore: 10,
    description: 'Cremoso e nutritivo, direto do estábulo.',
    color: '#ffffff',
    accentColor: '#6bb7e5',
  },
  leite_dourado: {
    id: 'leite_dourado',
    name: 'Leite Dourado (S)',
    shortName: 'Leite Ouro',
    category: 'animal',
    sellPrice: 280,
    staminaRestore: 40,
    fatigueRestore: 22,
    description: 'Qualidade lendária de vacas muito amadas (6+ corações).',
    color: '#fff3c4',
    accentColor: '#d99c26',
  },
  la: {
    id: 'la',
    name: 'Lã Macia',
    shortName: 'Lã',
    category: 'animal',
    sellPrice: 220,
    description: 'Tosquiada de uma ovelha feliz. Vale um ótimo preço na Caixa de Envio!',
    color: '#f8f5ee',
    accentColor: '#d4c9b8',
  },
  la_dourada: {
    id: 'la_dourada',
    name: 'Lã Dourada (S)',
    shortName: 'Lã Ouro',
    category: 'animal',
    sellPrice: 460,
    description: 'Fios reluzentes de ovelhas com 6+ corações de carinho!',
    color: '#ffea94',
    accentColor: '#d1981d',
  },
  peixe_rio: {
    id: 'peixe_rio',
    name: 'Peixe do Lago',
    shortName: 'Peixe',
    category: 'fish',
    sellPrice: 65,
    staminaRestore: 15,
    fatigueRestore: 5,
    description: 'Pescado nas águas calmas do vale.',
    color: '#4e9bd4',
    accentColor: '#b7dff8',
  },
  truta_dourada: {
    id: 'truta_dourada',
    name: 'Truta Dourada',
    shortName: 'Truta',
    category: 'fish',
    sellPrice: 210,
    staminaRestore: 28,
    fatigueRestore: 14,
    description: 'Peixe raro que brilha como o pôr do sol no Lago da Montanha.',
    color: '#f2b830',
    accentColor: '#fff0a8',
  },
  atum_azul: {
    id: 'atum_azul',
    name: 'Atum Azul',
    shortName: 'Atum',
    category: 'fish',
    sellPrice: 165,
    staminaRestore: 24,
    fatigueRestore: 10,
    description: 'Peixe vigoroso pescado no pier da Praia do Rio Claro.',
    color: '#2563a6',
    accentColor: '#8cd3ff',
  },
  lagosta_real: {
    id: 'lagosta_real',
    name: 'Lagosta Real',
    shortName: 'Lagosta',
    category: 'fish',
    sellPrice: 340,
    staminaRestore: 36,
    fatigueRestore: 18,
    description: 'Tesouro raro das ondas profundas da Praia do Rio Claro!',
    color: '#d93d32',
    accentColor: '#ff9b70',
  },
  flor_lua: {
    id: 'flor_lua',
    name: 'Flor da Lua',
    shortName: 'Flor',
    category: 'forage',
    sellPrice: 30,
    staminaRestore: 6,
    fatigueRestore: 4,
    description: 'Flor silvestre perfumada. Ótimo presente para moradores!',
    color: '#ffd659',
    accentColor: '#fff5c2',
  },
  erva_azul: {
    id: 'erva_azul',
    name: 'Erva Revigorante',
    shortName: 'Erva',
    category: 'forage',
    buyPrice: 70,
    sellPrice: 30,
    staminaRestore: 32,
    fatigueRestore: 25,
    description: 'Alivia a fadiga e recupera bastante energia no campo.',
    color: '#3ea8d8',
    accentColor: '#98e2ff',
  },
  concha_mar: {
    id: 'concha_mar',
    name: 'Concha do Mar',
    shortName: 'Concha',
    category: 'forage',
    sellPrice: 55,
    description: 'Encontrada nas areias da Praia do Rio Claro. Guarda o som das ondas.',
    color: '#f7c5d3',
    accentColor: '#fff0f5',
  },
  estrela_mar: {
    id: 'estrela_mar',
    name: 'Estrela-do-Mar',
    shortName: 'Estrela',
    category: 'forage',
    sellPrice: 95,
    description: 'Estrela coral brilhante trazida pela maré da Praia do Rio Claro.',
    color: '#f2784b',
    accentColor: '#ffd4a3',
  },
  racao: {
    id: 'racao',
    name: 'Ração de Fazenda',
    shortName: 'Ração',
    category: 'supply',
    buyPrice: 25,
    sellPrice: 10,
    description: 'Essencial! Animais só produzem no dia seguinte se forem alimentados.',
    color: '#d4a652',
    accentColor: '#8d5b24',
  },
  madeira: {
    id: 'madeira',
    name: 'Madeira de Campo',
    shortName: 'Madeira',
    category: 'material',
    sellPrice: 12,
    description: 'Coletada ao cortar galhos secos. Usada na Forja e em melhorias da casa.',
    color: '#a86b3a',
    accentColor: '#693c19',
  },
  pedra: {
    id: 'pedra',
    name: 'Pedra Mineral',
    shortName: 'Pedra',
    category: 'material',
    sellPrice: 15,
    description: 'Coletada ao limpar pedras no campo ou na Mina.',
    color: '#9aa0a6',
    accentColor: '#5c636a',
  },
  minerio_cobre: {
    id: 'minerio_cobre',
    name: 'Minério de Cobre',
    shortName: 'Cobre',
    category: 'ore',
    sellPrice: 45,
    description: 'Extraído na Mina do Vale. Usado por Firmino para forjar ferramentas de Cobre.',
    color: '#d4743b',
    accentColor: '#f5b27f',
  },
  minerio_prata: {
    id: 'minerio_prata',
    name: 'Minério de Prata',
    shortName: 'Prata',
    category: 'ore',
    sellPrice: 95,
    description: 'Minério brilhante da Mina do Vale. Essencial para ferramentas de Prata!',
    color: '#b8c4cf',
    accentColor: '#eef5fa',
  },
  minerio_ouro: {
    id: 'minerio_ouro',
    name: 'Minério de Ouro',
    shortName: 'Ouro',
    category: 'ore',
    sellPrice: 185,
    description: 'Veio dourado raro da Mina do Vale. Forja ferramentas de Ouro!',
    color: '#f2be22',
    accentColor: '#fff2a6',
  },
  diamante: {
    id: 'diamante',
    name: 'Diamante do Vale',
    shortName: 'Diamante',
    category: 'ore',
    sellPrice: 600,
    description: 'Gema raríssima encontrada nas profundezas da Mina do Vale!',
    color: '#63d8f2',
    accentColor: '#e0fbff',
  },
  sopa_nabo: {
    id: 'sopa_nabo',
    name: 'Sopa de Nabo',
    shortName: 'Sopa Nabo',
    category: 'dish',
    sellPrice: 110,
    staminaRestore: 38,
    fatigueRestore: 22,
    description: 'Prato caseiro reconfortante feito na Cozinha da Fazenda.',
    color: '#f7ead0',
    accentColor: '#8bc34a',
  },
  omelete_caipira: {
    id: 'omelete_caipira',
    name: 'Omelete Caipira',
    shortName: 'Omelete',
    category: 'dish',
    sellPrice: 120,
    staminaRestore: 42,
    fatigueRestore: 25,
    description: 'Fofinho e nutritivo. A Ana Clara adora quando sente esse cheirinho!',
    color: '#ffd147',
    accentColor: '#e67e22',
  },
  batata_assada: {
    id: 'batata_assada',
    name: 'Batata Assada',
    shortName: 'Batata Ass.',
    category: 'dish',
    sellPrice: 160,
    staminaRestore: 48,
    fatigueRestore: 28,
    description: 'Quentinha e dourada, perfeita para longos dias na lavoura.',
    color: '#c98842',
    accentColor: '#ffe082',
  },
  vitamina_morango: {
    id: 'vitamina_morango',
    name: 'Vitamina de Morango',
    shortName: 'Vitamina',
    category: 'dish',
    sellPrice: 270,
    staminaRestore: 65,
    fatigueRestore: 40,
    description: 'Bebida cremosa de Morango com Leite Fresco.',
    color: '#ff7b9c',
    accentColor: '#fff5f7',
  },
  peixe_grelhado: {
    id: 'peixe_grelhado',
    name: 'Peixe Grelhado',
    shortName: 'P. Grelhado',
    category: 'dish',
    sellPrice: 135,
    staminaRestore: 44,
    fatigueRestore: 24,
    description: 'Douradinho na brasa, ótimo para repor forças na Mina.',
    color: '#c9793b',
    accentColor: '#f5d08a',
  },
  torta_abacaxi: {
    id: 'torta_abacaxi',
    name: 'Torta de Abacaxi',
    shortName: 'Torta Abac.',
    category: 'dish',
    sellPrice: 540,
    staminaRestore: 80,
    fatigueRestore: 50,
    description: 'Doce tropical refinado que vale uma fortuna na Vila!',
    color: '#f5be36',
    accentColor: '#9c5a1b',
  },
  ensopado_outono: {
    id: 'ensopado_outono',
    name: 'Ensopado de Outono',
    shortName: 'Ensopado',
    category: 'dish',
    sellPrice: 290,
    staminaRestore: 70,
    fatigueRestore: 45,
    description: 'Prato quente de Cenoura e Batata-Doce.',
    color: '#d96b27',
    accentColor: '#ffcf70',
  },
  leite_ervas: {
    id: 'leite_ervas',
    name: 'Leite com Ervas',
    shortName: 'Leite Erva',
    category: 'dish',
    sellPrice: 195,
    staminaRestore: 60,
    fatigueRestore: 55,
    description: 'Receita restauradora que espanta quase toda a fadiga!',
    color: '#b8ebd0',
    accentColor: '#ffffff',
  },
  sashimi_fresco: {
    id: 'sashimi_fresco',
    name: 'Sashimi do Oceano',
    shortName: 'Sashimi',
    category: 'dish',
    sellPrice: 260,
    staminaRestore: 55,
    fatigueRestore: 32,
    description: 'Fatias frescas de Atum Azul. O prato favorito do Caio!',
    color: '#e85d68',
    accentColor: '#ffd4d8',
  },
  banquete_vale: {
    id: 'banquete_vale',
    name: 'Banquete do Vale',
    shortName: 'Banquete',
    category: 'dish',
    sellPrice: 680,
    staminaRestore: 125,
    fatigueRestore: 100,
    description: 'Obra-prima gastronômica que restaura 100% da Energia e zera a Fadiga!',
    color: '#f2a922',
    accentColor: '#e53935',
  },
  pena_azul: {
    id: 'pena_azul',
    name: 'Aliança do Vale',
    shortName: 'Aliança do Vale',
    category: 'supply',
    buyPrice: 1000,
    sellPrice: 500,
    description:
      'Símbolo lendário de compromisso no Vale do Rio Claro. Ofereça a quem você namora, com 5 corações, para casar!',
    color: '#3a90e5',
    accentColor: '#b5e3ff',
  },
  buque_vale: {
    id: 'buque_vale',
    name: 'Buquê do Vale',
    shortName: 'Buquê do Vale',
    category: 'supply',
    buyPrice: 600,
    sellPrice: 300,
    description:
      'Flores das quatro estações amarradas com fita de palha. Ofereça a alguém com 3 corações para começar a namorar!',
    color: '#e85d75',
    accentColor: '#ffd166',
  },
  // === NEW v4 SEEDS & CROPS ===
  semente_repolho: {
    id: 'semente_repolho',
    name: 'Semente de Repolho Real',
    shortName: 'Sem. Repolho',
    category: 'seed',
    season: 'primavera',
    cropId: 'repolho',
    buyPrice: 140,
    sellPrice: 65,
    description: 'Cresce em 12 dias na Primavera. Alto lucro por colheita!',
    color: '#e8d7b8',
    accentColor: '#52b758',
  },
  semente_melancia: {
    id: 'semente_melancia',
    name: 'Semente de Melancia',
    shortName: 'Sem. Melancia',
    category: 'seed',
    season: 'verao',
    cropId: 'melancia',
    buyPrice: 160,
    sellPrice: 75,
    description: 'Cresce em 11 dias no Verão. Suculenta e refrescante!',
    color: '#e8d7b8',
    accentColor: '#f24b5c',
  },
  semente_abobora: {
    id: 'semente_abobora',
    name: 'Semente de Abóbora',
    shortName: 'Sem. Abóbora',
    category: 'seed',
    season: 'outono',
    cropId: 'abobora',
    buyPrice: 180,
    sellPrice: 85,
    description: 'Cresce em 12 dias no Outono. Rainha do Festa da Colheita!',
    color: '#e8d7b8',
    accentColor: '#e87822',
  },
  semente_flor_neve: {
    id: 'semente_flor_neve',
    name: 'Semente de Flor de Neve',
    shortName: 'Sem. Neve',
    category: 'seed',
    season: 'inverno',
    cropId: 'flor_neve',
    buyPrice: 110,
    sellPrice: 50,
    description: 'Rara semente resistente ao gelo! Cresce em 8 dias no Inverno.',
    color: '#d8eefc',
    accentColor: '#66c2f5',
  },
  repolho: {
    id: 'repolho',
    name: 'Repolho Real',
    shortName: 'Repolho',
    category: 'crop',
    season: 'primavera',
    sellPrice: 260,
    staminaRestore: 24,
    fatigueRestore: 10,
    description: 'Grande repolho crocante cultivado com carinho na Primavera.',
    color: '#52b758',
    accentColor: '#b7f0a8',
  },
  melancia: {
    id: 'melancia',
    name: 'Melancia Doce',
    shortName: 'Melancia',
    category: 'crop',
    season: 'verao',
    sellPrice: 290,
    staminaRestore: 28,
    fatigueRestore: 14,
    description: 'Fruta gigante e geladinha, adorada pelo Caio na Praia do Rio Claro.',
    color: '#2e8b47',
    accentColor: '#f24b5c',
  },
  abobora: {
    id: 'abobora',
    name: 'Abóbora Gigante',
    shortName: 'Abóbora',
    category: 'crop',
    season: 'outono',
    sellPrice: 320,
    staminaRestore: 26,
    fatigueRestore: 12,
    description: 'Abóbora dourada de outono perfeita para sopas e prêmios.',
    color: '#e87822',
    accentColor: '#4c7a2d',
  },
  flor_neve: {
    id: 'flor_neve',
    name: 'Flor de Neve',
    shortName: 'Flor Neve',
    category: 'crop',
    season: 'inverno',
    sellPrice: 240,
    staminaRestore: 22,
    fatigueRestore: 16,
    description: 'Flor cristalina que floresce sob a neve do vale.',
    color: '#88d4f7',
    accentColor: '#ffffff',
  },
  // === ORCHARD FRUITS & HONEY ===
  maca: {
    id: 'maca',
    name: 'Maçã Vermelha',
    shortName: 'Maçã',
    category: 'forage',
    sellPrice: 115,
    staminaRestore: 22,
    fatigueRestore: 10,
    description: 'Colhida das macieiras do Pomar. Favorita do carpinteiro Otávio!',
    color: '#d93838',
    accentColor: '#56a642',
  },
  pessego: {
    id: 'pessego',
    name: 'Pêssego Dourado',
    shortName: 'Pêssego',
    category: 'forage',
    sellPrice: 145,
    staminaRestore: 26,
    fatigueRestore: 12,
    description: 'Fruta aromática e aveludada dos pessegueiros do Verão.',
    color: '#f79c65',
    accentColor: '#f7d17e',
  },
  laranja: {
    id: 'laranja',
    name: 'Laranja Doce',
    shortName: 'Laranja',
    category: 'forage',
    sellPrice: 130,
    staminaRestore: 24,
    fatigueRestore: 12,
    description: 'Cítrica e vibrante, rende um ótimo Suco de Laranja!',
    color: '#f28c24',
    accentColor: '#509e3c',
  },
  cereja: {
    id: 'cereja',
    name: 'Cereja Silvestre',
    shortName: 'Cereja',
    category: 'forage',
    sellPrice: 125,
    staminaRestore: 20,
    fatigueRestore: 10,
    description: 'Pequenas cerejas rubi das cerejeiras do Pomar na Primavera.',
    color: '#c92442',
    accentColor: '#4c9438',
  },
  mel_puro: {
    id: 'mel_puro',
    name: 'Mel Puro',
    shortName: 'Mel',
    category: 'artisan',
    sellPrice: 150,
    staminaRestore: 28,
    fatigueRestore: 18,
    description: 'Mel dourado das colmeias do Pomar. Os Aprendizes do bosque adoram!',
    color: '#ebaa21',
    accentColor: '#fff0a8',
  },
  mel_floral: {
    id: 'mel_floral',
    name: 'Mel Floral Real',
    shortName: 'Mel Floral',
    category: 'artisan',
    sellPrice: 280,
    staminaRestore: 42,
    fatigueRestore: 28,
    description: 'Mel raro polinizado em flores silvestres, de valor altíssimo.',
    color: '#f5b82e',
    accentColor: '#ff9cc2',
  },
  // === ARTISAN PROCESSED GOODS ===
  queijo_artesanal: {
    id: 'queijo_artesanal',
    name: 'Queijo Artesanal',
    shortName: 'Queijo',
    category: 'artisan',
    sellPrice: 360,
    staminaRestore: 44,
    fatigueRestore: 22,
    description: 'Produzido na Queijeira da Oficina com leite fresco do estábulo.',
    color: '#f7cf48',
    accentColor: '#d9981e',
  },
  maionese_caseira: {
    id: 'maionese_caseira',
    name: 'Maionese Caseira',
    shortName: 'Maionese',
    category: 'artisan',
    sellPrice: 195,
    staminaRestore: 28,
    fatigueRestore: 14,
    description: 'Cremosa e fresca, feita na Maioneseira com ovos do galinheiro.',
    color: '#fff4cc',
    accentColor: '#e8b948',
  },
  fio_la: {
    id: 'fio_la',
    name: 'Fio de Lã Nobre',
    shortName: 'Fio de Lã',
    category: 'artisan',
    sellPrice: 440,
    description: 'Lã fiada no Tear da Oficina. Muito valorizada por artesãos!',
    color: '#f2e8f7',
    accentColor: '#c97ed9',
  },
  geleia_morango: {
    id: 'geleia_morango',
    name: 'Geleia Artesanal',
    shortName: 'Geleia',
    category: 'artisan',
    sellPrice: 290,
    staminaRestore: 40,
    fatigueRestore: 24,
    description: 'Conserva doce feita na Prensa de Geleia com frutas frescas.',
    color: '#d93654',
    accentColor: '#ffadbc',
  },
  cidra_dourada: {
    id: 'cidra_dourada',
    name: 'Cidra Dourada',
    shortName: 'Cidra',
    category: 'artisan',
    sellPrice: 310,
    staminaRestore: 42,
    fatigueRestore: 26,
    description: 'Bebida aromática de maçãs prensadas no Pomar.',
    color: '#e08924',
    accentColor: '#ffe09e',
  },
  barra_cobre: {
    id: 'barra_cobre',
    name: 'Barra de Cobre',
    shortName: 'Bar. Cobre',
    category: 'artisan',
    sellPrice: 260,
    description: 'Minério de Cobre refinado na Fornalha da Oficina.',
    color: '#d4743b',
    accentColor: '#f7bc88',
  },
  barra_prata: {
    id: 'barra_prata',
    name: 'Barra de Prata',
    shortName: 'Bar. Prata',
    category: 'artisan',
    sellPrice: 460,
    description: 'Prata pura fundida com brilho espelhado.',
    color: '#c4d2de',
    accentColor: '#f0f7fc',
  },
  barra_ouro: {
    id: 'barra_ouro',
    name: 'Barra de Ouro',
    shortName: 'Bar. Ouro',
    category: 'artisan',
    sellPrice: 780,
    description: 'Lingote de ouro maciço do Vale do Rio Claro!',
    color: '#f2be22',
    accentColor: '#fff3a8',
  },
  // === NEW FISH & OCEAN TREASURES ===
  carpa_koi: {
    id: 'carpa_koi',
    name: 'Carpa Koi',
    shortName: 'Carpa Koi',
    category: 'fish',
    sellPrice: 210,
    staminaRestore: 26,
    fatigueRestore: 10,
    description: 'Peixe ornamental vibrante do Lago da Montanha.',
    color: '#f26b38',
    accentColor: '#ffffff',
  },
  salmao_real: {
    id: 'salmao_real',
    name: 'Salmão Real',
    shortName: 'Salmão',
    category: 'fish',
    sellPrice: 260,
    staminaRestore: 32,
    fatigueRestore: 14,
    description: 'Salmão nobre das águas correntes do outono e montanha.',
    color: '#e86f5c',
    accentColor: '#ffd4c7',
  },
  polvo_dourado: {
    id: 'polvo_dourado',
    name: 'Polvo Dourado',
    shortName: 'Polvo',
    category: 'fish',
    sellPrice: 390,
    staminaRestore: 36,
    fatigueRestore: 16,
    description: 'Habitante raro e curioso dos recifes da Praia do Rio Claro.',
    color: '#e89835',
    accentColor: '#ffe39c',
  },
  peixe_lua: {
    id: 'peixe_lua',
    name: 'Peixe-Lua Lendário',
    shortName: 'Peixe-Lua',
    category: 'fish',
    sellPrice: 720,
    staminaRestore: 50,
    fatigueRestore: 28,
    description: 'Peixe lendário brilhante! Pode ser doado ao Museu ou vendido por uma fortuna.',
    color: '#6ec8f5',
    accentColor: '#fff59d',
  },
  // === MUSHROOMS, TRUFFLES, RELICS, FERTILIZER & DEEP GEMS ===
  cogumelo: {
    id: 'cogumelo',
    name: 'Cogumelo Silvestre',
    shortName: 'Cogumelo',
    category: 'forage',
    sellPrice: 95,
    staminaRestore: 20,
    fatigueRestore: 12,
    description: 'Nasce na sombra fresca das árvores do Pomar e Bosque.',
    color: '#c96f4b',
    accentColor: '#f7e5c6',
  },
  trufa_negra: {
    id: 'trufa_negra',
    name: 'Trufa Negra',
    shortName: 'Trufa',
    category: 'forage',
    sellPrice: 480,
    staminaRestore: 35,
    fatigueRestore: 22,
    description: 'Iguaria raríssima escondida no bosque do Pomar! Marina e Ana Clara adoram.',
    color: '#3b2d29',
    accentColor: '#8c7264',
  },
  fossil_antigo: {
    id: 'fossil_antigo',
    name: 'Fóssil Antigo',
    shortName: 'Fóssil',
    category: 'relic',
    sellPrice: 340,
    description: 'Concha petrificada de eras antigas. Doe para o Museu da Biblioteca da Marina!',
    color: '#c7b595',
    accentColor: '#6e5e46',
  },
  reliquia_vale: {
    id: 'reliquia_vale',
    name: 'Relíquia do Vale',
    shortName: 'Relíquia',
    category: 'relic',
    sellPrice: 520,
    description: 'Medalhão ancestral dos primeiros fundadores do Vale do Rio Claro. Peça rara do Museu!',
    color: '#d4a338',
    accentColor: '#56c7a5',
  },
  adubo: {
    id: 'adubo',
    name: 'Adubo Orgânico',
    shortName: 'Adubo',
    category: 'supply',
    buyPrice: 40,
    sellPrice: 15,
    description: 'Aplique em canteiros arados para elevar a qualidade (★ Prata / ★★ Ouro) e chance de colheita gigante!',
    color: '#5a8f3b',
    accentColor: '#d9b566',
  },
  minerio_mitril: {
    id: 'minerio_mitril',
    name: 'Minério de Mitril',
    shortName: 'Mitril',
    category: 'ore',
    sellPrice: 420,
    description: 'Metal lendário dos andares 5 a 14 da Mina. Permite forjar ferramentas de Mitril!',
    color: '#48b2e8',
    accentColor: '#d4f6ff',
  },
  quartzo_rosa: {
    id: 'quartzo_rosa',
    name: 'Quartzo Rosa',
    shortName: 'Quartzo',
    category: 'ore',
    sellPrice: 280,
    description: 'Cristal rosado dos andares médios da Mina. Presente romântico e item do Museu!',
    color: '#f28bb2',
    accentColor: '#ffe0ec',
  },
  ametista: {
    id: 'ametista',
    name: 'Ametista Cristalina',
    shortName: 'Ametista',
    category: 'ore',
    sellPrice: 360,
    description: 'Gema violeta radiante do Andar 4 da Mina. Pode ser doada ao Museu!',
    color: '#9b5de5',
    accentColor: '#e2c4ff',
  },
  esmeralda: {
    id: 'esmeralda',
    name: 'Esmeralda Pura',
    shortName: 'Esmeralda',
    category: 'ore',
    sellPrice: 460,
    description: 'Pedra preciosa verde-viva das profundezas da caverna.',
    color: '#2eb872',
    accentColor: '#a6f5cb',
  },
  // === 10 NEW GOURMET DISHES (TOTAL 20) ===
  torta_maca: {
    id: 'torta_maca',
    name: 'Torta de Maçã',
    shortName: 'Torta Maçã',
    category: 'dish',
    sellPrice: 260,
    staminaRestore: 56,
    fatigueRestore: 30,
    description: 'Torta dourada e quentinha feita com Maçãs do Pomar e Ovo.',
    color: '#d97634',
    accentColor: '#e53946',
  },
  pessego_caramelado: {
    id: 'pessego_caramelado',
    name: 'Pêssego Caramelado',
    shortName: 'Pêss. Caram.',
    category: 'dish',
    sellPrice: 290,
    staminaRestore: 60,
    fatigueRestore: 34,
    description: 'Sobremesa delicada de Pêssego Dourado com Mel Puro.',
    color: '#f29c4b',
    accentColor: '#fff0a8',
  },
  suco_laranja: {
    id: 'suco_laranja',
    name: 'Suco de Laranja',
    shortName: 'Suco Lar.',
    category: 'dish',
    sellPrice: 185,
    staminaRestore: 42,
    fatigueRestore: 28,
    description: 'Suco natural geladinho que revigora na hora!',
    color: '#f5921d',
    accentColor: '#ffdf85',
  },
  cha_mel: {
    id: 'cha_mel',
    name: 'Chá de Ervas com Mel',
    shortName: 'Chá c/ Mel',
    category: 'dish',
    sellPrice: 240,
    staminaRestore: 48,
    fatigueRestore: 52,
    description: 'Infusão calmante amada pela Marina. Remove quase toda a fadiga!',
    color: '#5ea86b',
    accentColor: '#f5c23b',
  },
  risoto_trufa: {
    id: 'risoto_trufa',
    name: 'Risoto de Trufa',
    shortName: 'Risoto Trufa',
    category: 'dish',
    sellPrice: 740,
    staminaRestore: 95,
    fatigueRestore: 65,
    description: 'Alta gastronomia com Trufa Negra e Queijo Artesanal!',
    color: '#e8d5a8',
    accentColor: '#4f3a32',
  },
  sopa_abobora: {
    id: 'sopa_abobora',
    name: 'Sopa de Abóbora',
    shortName: 'Sopa Abób.',
    category: 'dish',
    sellPrice: 410,
    staminaRestore: 72,
    fatigueRestore: 42,
    description: 'Creme aveludado de Abóbora Gigante com Leite.',
    color: '#e87822',
    accentColor: '#fff0c2',
  },
  fondue_queijo: {
    id: 'fondue_queijo',
    name: 'Fondue de Queijo',
    shortName: 'Fondue',
    category: 'dish',
    sellPrice: 480,
    staminaRestore: 80,
    fatigueRestore: 48,
    description: 'Clássico acolhedor de Inverno feito com Queijo Artesanal.',
    color: '#f7d24c',
    accentColor: '#c96f2d',
  },
  salmao_grelhado: {
    id: 'salmao_grelhado',
    name: 'Salmão Grelhado',
    shortName: 'Salmão Gr.',
    category: 'dish',
    sellPrice: 350,
    staminaRestore: 66,
    fatigueRestore: 36,
    description: 'Filé suculento de Salmão Real com ervas frescas.',
    color: '#e86852',
    accentColor: '#56a642',
  },
  salada_melancia: {
    id: 'salada_melancia',
    name: 'Salada de Melancia',
    shortName: 'Sal. Melanc.',
    category: 'dish',
    sellPrice: 360,
    staminaRestore: 68,
    fatigueRestore: 44,
    description: 'Refrescante combinação tropical de Melancia Doce e Cereja.',
    color: '#f24b5c',
    accentColor: '#48a852',
  },
  elixir_dourado: {
    id: 'elixir_dourado',
    name: 'Néctar Dourado',
    shortName: 'Néctar',
    category: 'dish',
    sellPrice: 890,
    staminaRestore: 150,
    fatigueRestore: 100,
    description: 'Néctar supremo de Mel Floral, Flor de Neve e Erva Azul! Energia e vigor máximos.',
    color: '#ffd23f',
    accentColor: '#90f2ff',
  },
  // === v0.5.0: profundidade (animais, pesca lendária, mina e cozinha) ===
  ovo_bom: {
    id: 'ovo_bom', name: 'Ovo Bom (★)', shortName: 'Ovo Bom', category: 'animal', sellPrice: 95,
    staminaRestore: 22, fatigueRestore: 10,
    description: 'Gema firme de galinha bem cuidada (afeto médio). Ingrediente que eleva a qualidade do prato!',
    color: '#ffe9b8', accentColor: '#d99a2b',
  },
  leite_bom: {
    id: 'leite_bom', name: 'Leite Bom (★)', shortName: 'Leite Bom', category: 'animal', sellPrice: 180,
    staminaRestore: 32, fatigueRestore: 16,
    description: 'Leite encorpado de vaca bem cuidada (afeto médio). Eleva a qualidade das receitas!',
    color: '#fff6da', accentColor: '#7fb6d9',
  },
  la_boa: {
    id: 'la_boa', name: 'Lã Boa (★)', shortName: 'Lã Boa', category: 'animal', sellPrice: 330,
    description: 'Fibra macia e limpa de ovelha bem cuidada (afeto médio).',
    color: '#fdf3d8', accentColor: '#c9a86a',
  },
  barra_titanio: {
    id: 'barra_titanio', name: 'Barra de Titânio', shortName: 'Barra Titânio', category: 'artisan', sellPrice: 1450,
    description: 'Lingote levíssimo e duríssimo, fundido do titânio das profundezas.',
    color: '#b9c7d6', accentColor: '#5f7d99',
  },
  dourado_real: {
    id: 'dourado_real', name: 'Dourado Real', shortName: 'Dourado Real', category: 'fish', sellPrice: 980,
    staminaRestore: 55, fatigueRestore: 30,
    description: 'Peixe lendário da Primavera: aparece no Lago da Montanha em manhã de chuva. Pista no diário de pesca!',
    color: '#f5b921', accentColor: '#fff3b0',
  },
  pirarucu_ancestral: {
    id: 'pirarucu_ancestral', name: 'Pirarucu Ancestral', shortName: 'Pirarucu', category: 'fish', sellPrice: 1150,
    staminaRestore: 60, fatigueRestore: 34,
    description: 'Gigante lendário do Verão: surge no Lago da Montanha à noite, com céu limpo.',
    color: '#8a4b2a', accentColor: '#d98c4a',
  },
  tucunare_lunar: {
    id: 'tucunare_lunar', name: 'Tucunaré Lunar', shortName: 'Tucunaré Lunar', category: 'fish', sellPrice: 1050,
    staminaRestore: 56, fatigueRestore: 32,
    description: 'Lendário do Outono: morde no Pomar ao entardecer, quando o vento sopra forte.',
    color: '#3e7d5b', accentColor: '#cfe8a8',
  },
  bagre_cristal: {
    id: 'bagre_cristal', name: 'Bagre de Cristal', shortName: 'Bagre Cristal', category: 'fish', sellPrice: 1300,
    staminaRestore: 62, fatigueRestore: 40,
    description: 'Lendário do Inverno: vive sob o gelo do Lago da Montanha em dia de neve... e no lago subterrâneo da mina!',
    color: '#bfe9f5', accentColor: '#5aa7c7',
  },
  peixe_sol: {
    id: 'peixe_sol', name: 'Peixe-Sol', shortName: 'Peixe-Sol', category: 'fish', sellPrice: 1080,
    staminaRestore: 58, fatigueRestore: 30,
    description: 'Lendário do Verão: brilha no píer da Praia ao meio-dia, sob sol forte.',
    color: '#ffb703', accentColor: '#fb8500',
  },
  minerio_titanio: {
    id: 'minerio_titanio', name: 'Minério de Titânio', shortName: 'Titânio', category: 'ore', sellPrice: 720,
    description: 'Metal das profundezas (andar 15+). Firmino forja o tier Titânio Antigo com ele!',
    color: '#93a9bd', accentColor: '#e6f0f7',
  },
  cristal_lunar: {
    id: 'cristal_lunar', name: 'Cristal Lunar', shortName: 'Cristal Lunar', category: 'gem', sellPrice: 950,
    description: 'Cristal que guarda luz própria, dos andares 20+ da Mina. Tesouro do Museu!',
    color: '#cdb4f6', accentColor: '#f3eaff',
  },
  rubi_vale: {
    id: 'rubi_vale', name: 'Rubi do Vale', shortName: 'Rubi', category: 'gem', sellPrice: 840,
    description: 'Rubi vermelho-rio dos veios profundos (andar 12+).',
    color: '#d90429', accentColor: '#ffb3c1',
  },
  moqueca_lendaria: {
    id: 'moqueca_lendaria', name: 'Moqueca Lendária', shortName: 'Moqueca', category: 'dish', sellPrice: 1650,
    staminaRestore: 120, fatigueRestore: 80,
    description: 'Moqueca de Dourado Real com tomate e pimentão. Orgulho da cozinha do vale!',
    color: '#e76f51', accentColor: '#f4a261',
  },
  caldeirada_rio_claro: {
    id: 'caldeirada_rio_claro', name: 'Caldeirada do Rio Claro', shortName: 'Caldeirada', category: 'dish', sellPrice: 1500,
    staminaRestore: 115, fatigueRestore: 75,
    description: 'Caldeirada generosa de Pirarucu Ancestral com inhame e ervas.',
    color: '#bc6c25', accentColor: '#dda15e',
  },
  pave_morango: {
    id: 'pave_morango', name: 'Pavê de Morango', shortName: 'Pavê Morango', category: 'dish', sellPrice: 620,
    staminaRestore: 85, fatigueRestore: 55,
    description: 'Camadas de morango, leite bom e ovo bom. Com ingredientes de qualidade vira obra-prima!',
    color: '#ff8fab', accentColor: '#fff0f3',
  },
  caldo_cristal: {
    id: 'caldo_cristal', name: 'Caldo de Cristal', shortName: 'Caldo Cristal', category: 'dish', sellPrice: 1420,
    staminaRestore: 110, fatigueRestore: 90,
    description: 'Caldo claro de Bagre de Cristal com erva revigorante. Espanta qualquer fadiga!',
    color: '#caf0f8', accentColor: '#48cae4',
  },
};

export const VILLAGERS: Record<VillagerId, VillagerDef> = {
  popuri: {
    id: 'popuri',
    name: 'Flora',
    role: 'Criadora de Aves',
    birthdaySeason: 'verao',
    birthdayDay: 3,
    hairColor: '#f28eb2',
    outfitColor: '#f7d560',
    accentColor: '#e85d75',
    skinColor: '#fce0c4',
    homeZone: 'village',
    x: 12,
    y: 11,
    lovedItems: ['ovo', 'ovo_dourado', 'morango', 'vitamina_morango', 'flor_lua'],
    likedItems: ['nabo', 'leite', 'abacaxi', 'omelete_caipira'],
    bio: 'Cheia de energia e apaixonada pelas galinhas e flores da primavera.',
    scheduleHint: 'Manhã no Pomar, tarde no Lago e entardecer na Praça. Domingo: Praia.',
    dialogues: {
      primavera: [
        'Bom dia! A praça ficou enorme com os novos jardins de cerejeira. Como vai a galinha Pipoca?',
        'Lembre-se de dar Ração todo dia para as galinhas e ovelhas! Animais felizes dão produtos Dourados!',
      ],
      verao: [
        'Ufa, que sol maravilhoso! Meu aniversário é dia 3 de Verão — adoro morangos e vitaminas!',
        'Já foi até a Praia do Rio Claro lá no sul? A brisa do mar é deliciosa!',
      ],
      outono: [
        'As folhas caindo deixam a praça tão nostálgica... Você já testou cozinhar na sua casa?',
        'O cheiro do campo no outono me dá fome na hora!',
      ],
      inverno: [
        'Brrr! Ainda bem que existe a Fonte Termal perto do lago para tirar a fadiga.',
        'Mesmo na neve, cuidar dos animais deixa o dia quentinho.',
      ],
    },
    festivalDialogue: {
      primavera: 'Feliz Festival das Flores! Olha quantas pétalas dançando na praça!',
      verao: 'Hoje tem Noite das Lanternas! Vamos celebrar juntos sob as estrelas!',
      outono: 'Viva o Festa da Colheita! Sua fazenda gigante está ficando maravilhosa!',
      inverno: 'Feliz Festa Junina do Vale! Fiz um boneco de neve parecido com uma galinha!',
    },
    rainDialogue:
      'Adoro o barulhinho da chuva! Mas cuidado: trabalhar muito na chuva aumenta sua fadiga mais depressa!',
    loveGiftReply: 'Uau!! Isso é o que eu mais amo! Muito obrigada, você fez meu dia brilhar!',
    likeGiftReply: 'Que legal, eu gosto bastante disso! Obrigada por lembrar de mim.',
    neutralGiftReply: 'Oh, obrigada pelo presente! Vou guardar com carinho.',
  },
  elli: {
    id: 'elli',
    name: 'Helena',
    role: 'Enfermeira da Vila',
    birthdaySeason: 'primavera',
    birthdayDay: 16,
    hairColor: '#7a4b32',
    outfitColor: '#6fa8dc',
    accentColor: '#ffffff',
    skinColor: '#fde2c8',
    homeZone: 'village',
    x: 6,
    y: 7,
    lovedItems: ['leite', 'leite_dourado', 'leite_ervas', 'flor_lua', 'erva_azul'],
    likedItems: ['nabo', 'morango', 'tomate', 'cenoura', 'sopa_nabo'],
    bio: 'Gentil e atenciosa, cuida da saúde de todos os moradores na Clínica da Vila.',
    scheduleHint: 'Clínica de manhã e à tarde, almoço na Praça. Domingo de folga: Lago e Praça.',
    dialogues: {
      primavera: [
        'Olá! Agora que a fazenda tem tantos canteiros, observe sua Energia e Fadiga para não exagerar!',
        'Se preparar um Leite com Ervas na cozinha de casa, sua fadiga desaparece rapidinho.',
      ],
      verao: [
        'No verão o calor cansa mais rápido. Um copo de leite ou uma erva azul faz maravilhas!',
        'A Fonte Termal lá no Bosque & Lago é ótima depois de minerar na caverna.',
      ],
      outono: [
        'O outono traz ventos frescos. Um Ensopado de Outono aquece o corpo e traz disposição.',
        'Já conferiu o Quadro de Missões na praça? A vila toda gosta de ajudar uns aos outros!',
      ],
      inverno: [
        'Agasalhe-se bem neste inverno! Se sentir cansaço, dê um mergulho na Fonte Termal.',
        'O inverno é perfeito para cozinhar, minerar com calma e conversar com amigos.',
      ],
    },
    festivalDialogue: {
      primavera: 'O Festival das Flores renova a alegria de todos nós. Aproveite muito!',
      verao: 'Que noite linda no Noite das Lanternas! Desejo muita saúde e colheitas prósperas.',
      outono: 'O Festa da Colheita está delicioso! Obrigada por trazer tanta vida ao vale.',
      inverno: 'Feliz Festa Junina do Vale! Que o calor da nossa amizade dure o ano inteiro.',
    },
    rainDialogue:
      'Tome cuidado para não pegar friagem na chuva! Uma Erva Revigorante reduz bastante a fadiga.',
    loveGiftReply: 'Nossa, você acertou em cheio! Eu simplesmente adoro isso. Muito obrigada!',
    likeGiftReply: 'Que gentileza sua! Muito obrigada, faz bem demais.',
    neutralGiftReply: 'Obrigada por compartilhar comigo!',
  },
  karen: {
    id: 'karen',
    name: 'Camila',
    role: 'Aventureira da Vila',
    birthdaySeason: 'outono',
    birthdayDay: 15,
    hairColor: '#e5c158',
    outfitColor: '#7d5ba6',
    accentColor: '#f2e8cf',
    skinColor: '#fce0c4',
    homeZone: 'lake',
    x: 13,
    y: 12,
    lovedItems: ['batata', 'batata_assada', 'milho', 'truta_dourada', 'sashimi_fresco'],
    likedItems: ['peixe_rio', 'pimentao', 'inhame', 'ovo', 'atum_azul'],
    bio: 'Sincera, divertida e apaixonada pela brisa do lago e boas conversas.',
    scheduleHint: 'Lago de manhã, Praia no fim da manhã, Praça à tarde e pôr do sol no Lago.',
    dialogues: {
      primavera: [
        'Ei! A vista aqui no lago é imbatível, né? E ali ao norte tem a entrada da Mina do Vale!',
        'Admiro quem tem paciência para restaurar um campo tão grande pouco a pouco.',
      ],
      verao: [
        'O verão pede milho assado e pescaria no fim da tarde!',
        'Se levar uma flor à Fonte Cristalina da Clara aqui na margem, a água mineral restaura suas forças!',
      ],
      outono: [
        'O reflexo das árvores alaranjadas no lago é minha cena favorita. Meu aniversário é dia 15!',
        'Traz uma batata assada ou peixe grelhado depois para celebrarmos!',
      ],
      inverno: [
        'Mesmo congelando, a Fonte Termal aqui do lado deixa tudo perfeito.',
        'O silêncio do inverno no lago acalma qualquer pensamento.',
      ],
    },
    festivalDialogue: {
      primavera: 'Bora comemorar o Festival das Flores! Hoje ninguém trabalha até tarde!',
      verao: 'O reflexo dos fogos no lago hoje vai ser inesquecível!',
      outono: 'Esse Festa da Colheita está nota dez. Sua fazenda está cada dia mais bonita!',
      inverno: 'Festa Junina do Vale com vista pro lago gelado... melhor coisa!',
    },
    rainDialogue:
      'A chuva batendo na água do lago deixa os peixes mais agitados. Ótima hora para pescar!',
    loveGiftReply: 'Ei, isso é incrível! Como sabia que eu amo isso? Valeu mesmo!',
    likeGiftReply: 'Boa escolha! Curti demais, obrigada.',
    neutralGiftReply: 'Valeu pelo gesto, fazendeiro!',
  },
  jeff: {
    id: 'jeff',
    name: 'Jorge',
    role: 'Dono do Armazém',
    birthdaySeason: 'inverno',
    birthdayDay: 29,
    hairColor: '#9c7853',
    outfitColor: '#4c7a57',
    accentColor: '#f5deb3',
    skinColor: '#f9d8b6',
    homeZone: 'village',
    x: 12,
    y: 5.4,
    lovedItems: ['tomate', 'cenoura', 'abacaxi', 'ensopado_outono'],
    likedItems: ['nabo', 'batata', 'milho', 'inhame', 'sopa_nabo'],
    bio: 'Administra o Armazém da Vila com sementes, ração, animais e reformas para sua casa.',
    scheduleHint: 'Armazém Seg–Sáb 09:00–17:00. Domingo de folga: Praça e pescaria no Lago.',
    dialogues: {
      primavera: [
        'Bem-vindo ao Armazém! Agora também ofereço reformas da Cozinha Completa e Mochila de Couro!',
        'Passe na aba Rancho quando quiser adotar Galinhas, Ovelhas produtoras de Lã ou Vacas!',
      ],
      verao: [
        'Chegaram as sementes de Verão! Milho, Tomate e o valioso Abacaxi estão no estoque.',
        'Dê uma olhada no Quadro de Missões ali ao lado — vários vizinhos deixaram pedidos com ótimas recompensas!',
      ],
      outono: [
        'Outono é a melhor estação para planejar o Inverno! Estoque ração para os animais.',
        'Sempre que quiser comprar sementes ou vender direto, fale comigo no balcão!',
      ],
      inverno: [
        'No inverno o solo congela, mas continuo vendendo Ração, Ervas e melhorias da fazenda!',
        'Aproveite o inverno para minerar e planejar uma Primavera espetacular!',
      ],
    },
    festivalDialogue: {
      primavera: 'Que belo Festival das Flores! Boas plantações nesta nova estação!',
      verao: 'Feliz Noite das Lanternas! O movimento na vila está maravilhoso!',
      outono: 'Feliz Festa da Colheita! Seus produtos são os mais frescos do vale!',
      inverno: 'Feliz Festa Junina do Vale! Obrigado por apoiar o Armazém o ano todo!',
    },
    rainDialogue:
      'Dia de chuva é ótimo para passar no Armazém e planejar as próximas safras.',
    loveGiftReply: 'Que qualidade extraordinária! Muito obrigado, vou saborear hoje mesmo!',
    likeGiftReply: 'Excelente produto da sua fazenda! Muito obrigado.',
    neutralGiftReply: 'Muito obrigado! Sempre bom conversar com você.',
  },
  zack: {
    id: 'zack',
    name: 'Nestor',
    role: 'Coletor da Caixa de Envio',
    birthdaySeason: 'verao',
    birthdayDay: 29,
    hairColor: '#543b2a',
    outfitColor: '#b55239',
    accentColor: '#e8c468',
    skinColor: '#eec29a',
    homeZone: 'lake',
    x: 21,
    y: 13,
    lovedItems: ['peixe_rio', 'truta_dourada', 'atum_azul', 'lagosta_real', 'inhame'],
    likedItems: ['batata', 'milho', 'abacaxi', 'ovo', 'peixe_grelhado'],
    bio: 'Recolhe tudo que você coloca na Caixa de Envio e paga em ouro todas as noites.',
    scheduleHint: 'Passa na Fazenda de manhã, Praça no almoço, Praia à tarde e Pousada à noite.',
    dialogues: {
      primavera: [
        'Haha! Coloque colheitas, lã, minérios e peixes na Caixa de Envio. Eu passo toda noite!',
        'Já usou o Mapa do Vale lá no topo da tela? Ele mostra todas as 5 regiões!',
      ],
      verao: [
        'Verão pesado de trabalho, mas ver o ouro entrar no Resumo do Dia compensa tudo!',
        'Ouvi dizer que a Lagosta Real da Praia do Rio Claro vale mais de 300 G!',
      ],
      outono: [
        'A caixa de envio anda cheia neste outono! Excelente trabalho na lavoura.',
        'Lembre-se: quando o dia 30 termina, a estação vira e as plantas antigas murcham!',
      ],
      inverno: [
        'Mesmo no inverno, ovos, leite, lã e diamantes da mina rendem uma fortuna!',
        'Firmeza, parceiro! A primavera sempre volta mais forte.',
      ],
    },
    festivalDialogue: {
      primavera: 'Grande Festival das Flores! Que venha um ano repleto de fartura!',
      verao: 'Belo Noite das Lanternas! Vamos brindar ao trabalho bem feito!',
      outono: 'Festa da Colheita! Ninguém trabalhou mais duro que você!',
      inverno: 'Feliz Festa Junina do Vale! O inverno passa rápido quando a vila está unida!',
    },
    rainDialogue: 'Chuva não me impede de recolher sua Caixa de Envio! Pode mandar ver.',
    loveGiftReply: 'Eita, maravilha!! Disso eu gosto demais! Valeu de coração!',
    likeGiftReply: 'Opa, boa! Muito obrigado, parceiro!',
    neutralGiftReply: 'Valeu! Agradeço a lembrança.',
  },
  saibara: {
    id: 'saibara',
    name: 'Firmino',
    role: 'Mestre Ferreiro',
    birthdaySeason: 'primavera',
    birthdayDay: 11,
    hairColor: '#cfd6dc',
    outfitColor: '#6b4423',
    accentColor: '#d97736',
    skinColor: '#e8be96',
    homeZone: 'village',
    x: 28,
    y: 5.5,
    lovedItems: ['minerio_ouro', 'diamante', 'minerio_prata', 'nabo'],
    likedItems: ['minerio_cobre', 'pedra', 'sopa_nabo', 'leite'],
    bio: 'Artesão veterano da Vila do Rio Claro. Forja ferramentas de Cobre, Prata e Ouro com minérios da Mina!',
    scheduleHint: 'Forja Seg–Sáb 08:00–17:00. Domingo de folga: pescaria no Lago e Praça.',
    dialogues: {
      primavera: [
        'Hmph! Uma boa ferramenta é o coração do fazendeiro. Entre na Mina do Vale ao norte do lago para conseguir Minério de Cobre!',
        'Use sua Enxada, Regador e Foice até 100% de prática e traga minérios aqui no meu balcão da Forja!',
      ],
      verao: [
        'O calor da forja não me assusta. Dizem que os veios mais profundos da mina guardam Diamantes!',
        'Seu avô vinha aqui todo verão afiar a enxada dele. Ele tinha paciência de aço.',
      ],
      outono: [
        'Com ferramentas de Prata e Ouro você ara e rega até 4 canteiros de uma só vez no seu campo gigante!',
        'Respeite o ferro e a terra, jovem. Nada bom nasce da pressa.',
      ],
      inverno: [
        'Inverno é a estação dos ferreiros e mineradores! Vá até a Mina do Vale todos os dias!',
        'Se encontrar Minério de Ouro, guarde com cuidado para a melhoria final.',
      ],
    },
    festivalDialogue: {
      primavera: 'Hmph, até um velho ferreiro sorri no Festival das Flores!',
      verao: 'Os fogos de artifício lembram as faíscas da minha bigorna!',
      outono: 'Colheita honesta merece respeito. Parabéns pelo trabalho!',
      inverno: 'Belo Festa Junina do Vale. Mantenha o fogo do coração aceso!',
    },
    rainDialogue: 'A chuva esfria o telhado da forja. Bom dia para minerar na caverna seca!',
    loveGiftReply: 'Ho-ho! Excelente qualidade! Você tem bom olho, jovem fazendeiro!',
    likeGiftReply: 'Hmph, muito bom. Agradeço a consideração.',
    neutralGiftReply: 'Obrigado. Vou guardar na oficina.',
  },
  kai: {
    id: 'kai',
    name: 'Caio',
    role: 'Chef da Praia do Rio Claro',
    birthdaySeason: 'verao',
    birthdayDay: 22,
    hairColor: '#3b2416',
    outfitColor: '#8e3b96',
    accentColor: '#ffd166',
    skinColor: '#d99e6c',
    homeZone: 'beach',
    x: 24,
    y: 7.5,
    lovedItems: ['abacaxi', 'torta_abacaxi', 'milho', 'atum_azul', 'sashimi_fresco'],
    likedItems: ['tomate', 'lagosta_real', 'peixe_grelhado', 'estrela_mar'],
    bio: 'Alegre, descontraído e apaixonado pelo mar. Administra a barraca à beira da Praia do Rio Claro.',
    scheduleHint: 'Barraca na Praia, píer no almoço e Praça à tarde. Chuva/inverno: Pousada.',
    dialogues: {
      primavera: [
        'E aí, parceiro! Que bom ver gente nova na Praia do Rio Claro! Experimenta pescar lá na ponta do pier de madeira!',
        'As marés trazem Conchas e Estrelas-do-Mar fresquinhas na areia toda manhã!',
      ],
      verao: [
        'VERÃO É A MELHOR ÉPOCA DO ANO!! Se plantar Abacaxi e trouxer aqui, vira meu melhor amigo na hora!',
        'Escuta essa música tropical das ondas... aqui ninguém fica estressado!',
      ],
      outono: [
        'O vento do outono no mar deixa as águas calminhas para pescar Atum Azul e Lagosta Real!',
        'Se cozinhar um Sashimi na sua cozinha, vai ver como o sabor é incrível!',
      ],
      inverno: [
        'Haha, todo mundo acha que a praia fica fria no inverno, mas eu adoro o som do mar gelado!',
        'Um Peixe Grelhado quentinho resolve qualquer frio!',
      ],
    },
    festivalDialogue: {
      primavera: 'Festival das Flores! Até trouxe umas conchas pra decorar a praça!',
      verao: 'Noite das Lanternas é a minha noite favorita! Vamos aproveitar!',
      outono: 'Comida boa no Festa da Colheita é comigo mesmo!',
      inverno: 'Brrr, mas a festa de inverno da vila aquece qualquer um!',
    },
    rainDialogue: 'Chuva no mar deixa o peixe grande encostar bem perto do pier! Aproveita!',
    loveGiftReply: 'NOSSA!! Mandou bem demais!! Isso é simplesmente o meu favorito no mundo!',
    likeGiftReply: 'Opa, curti muito! Valeu mesmo, parceiro!',
    neutralGiftReply: 'Valeu pela moral! Aparece sempre aqui na praia!',
  },
  ann: {
    id: 'ann',
    name: 'Ana Clara',
    role: 'Cozinheira da Pousada',
    birthdaySeason: 'verao',
    birthdayDay: 17,
    hairColor: '#d9632c',
    outfitColor: '#4c9956',
    accentColor: '#fff3c4',
    skinColor: '#fde0c4',
    homeZone: 'village',
    x: 19,
    y: 6.2,
    lovedItems: ['omelete_caipira', 'torta_abacaxi', 'banquete_vale', 'morango', 'ovo_dourado'],
    likedItems: ['ovo', 'leite', 'batata_assada', 'ensopado_outono', 'vitamina_morango'],
    bio: 'Animada, determinada e apaixonada por culinária caseira na Pousada da Vila do Rio Claro.',
    scheduleHint: 'Pousada de manhã, feirinha na Praça, Pomar à tarde e jantar na Pousada.',
    dialogues: {
      primavera: [
        'Oi!! Você já entrou na sua casa para usar a Cozinha? Mesmo antes de reformar, já dá para fazer Sopa de Nabo e Omelete!',
        'Adoro testar receitas novas! Quando tiver a Cozinha Completa, vai fazer até Banquete do Vale!',
      ],
      verao: [
        'O verão traz frutas tão doces! Meu aniversário é dia 17 de Verão, e eu nunca recuso um prato caseiro!',
        'Se estiver com a fadiga alta, comer um prato cozinhado recupera muito mais do que vegetais crus!',
      ],
      outono: [
        'Outono é a estação oficial dos ensopados quentinhos na Pousada!',
        'Sua fazenda enorme está deixando o vale inteiro orgulhoso!',
      ],
      inverno: [
        'No inverno eu passo o dia perto do fogão preparando sopas aromáticas!',
        'Experimente cozinhar Leite com Ervas antes de explorar a Mina do Vale!',
      ],
    },
    festivalDialogue: {
      primavera: 'Feliz Festival das Flores! Preparei vários docinhos para a praça!',
      verao: 'Que noite vibrante no Noite das Lanternas! Vamos festejar!',
      outono: 'O Festa da Colheita é o meu favorito — comida boa por toda parte!',
      inverno: 'Feliz Festa Junina do Vale! Chocolate quente e sopas para todo mundo!',
    },
    rainDialogue: 'Dia chuvoso combina demais com cozinha quentinha e música animada!',
    loveGiftReply: 'UAU, QUE DELÍCIA!! Você sabe exatamente como conquistar meu estômago e meu coração!',
    likeGiftReply: 'Mmm, adorei!! Muito obrigada pelo carinho!',
    neutralGiftReply: 'Obrigada! Muito gentil da sua parte!',
  },
  gotz: {
    id: 'gotz',
    name: 'Otávio',
    role: 'Carpinteiro das Colinas',
    birthdaySeason: 'outono',
    birthdayDay: 2,
    hairColor: '#5e3d28',
    outfitColor: '#3a6b47',
    accentColor: '#d99a38',
    skinColor: '#e8bc96',
    homeZone: 'orchard',
    x: 24,
    y: 7,
    lovedItems: ['maca', 'mel_puro', 'madeira', 'torta_maca', 'cidra_dourada'],
    likedItems: ['ovo', 'leite', 'batata', 'queijo_artesanal', 'abobora'],
    bio: 'Mestre carpinteiro de coração gigante. Cuida do Pomar e constrói a Estufa, Estábulo e Oficina da sua fazenda!',
    scheduleHint: 'Carpintaria no Pomar Seg–Sáb 08:00–18:00. Domingo de folga: Praça e Lago.',
    dialogues: {
      primavera: [
        'Ha! Bom te ver no Pomar! Seu avô e eu erguemos estas cercas juntos décadas atrás.',
        'Junte Madeira e Pedras! Posso construir a Estufa de Cristal, a Oficina Artesanal e o Estábulo do Cavalo!',
      ],
      verao: [
        'Os pessegueiros e laranjeiras carregam rápido no sol quente! Experimente prensar frutas na Oficina!',
        'Com um Cavalo no Estábulo, você cruza todas as 6 regiões do vale num piscar de olhos!',
      ],
      outono: [
        'O cheiro das maçãs frescas no outono é imbatível! Meu aniversário é dia 2 de Outono.',
        'Procure cogumelos e trufas negras perto das árvores sombreadas aqui no Pomar!',
      ],
      inverno: [
        'A madeira de inverno é resistente demais! Se construiu a Estufa de Cristal, pode plantar mesmo na neve!',
        'Tome um gole de Cidra Dourada para espantar o frio das montanhas!',
      ],
    },
    festivalDialogue: {
      primavera: 'Belo Festival das Flores! As cerejeiras do Pomar também estão lindas!',
      verao: 'Os fogos iluminando o mar são uma obra de arte da natureza!',
      outono: 'Festa da Colheita! Vamos celebrar a fartura do nosso vale!',
      inverno: 'Feliz Festa Junina do Vale! Que o telhado da sua fazenda esteja sempre quentinho!',
    },
    rainDialogue: 'A chuva nutre as árvores frutíferas e faz nascer cogumelos no bosque!',
    loveGiftReply: 'Uau!! Isso sim é presente de respeito! Muito obrigado, amigo!',
    likeGiftReply: 'Ótima escolha! Vai me dar energia para serrar madeira o dia todo!',
    neutralGiftReply: 'Obrigado por lembrar deste velho carpinteiro!',
  },
  mary: {
    id: 'mary',
    name: 'Marina',
    role: 'Bibliotecária & Curadora',
    birthdaySeason: 'inverno',
    birthdayDay: 20,
    hairColor: '#2c2538',
    outfitColor: '#9e546e',
    accentColor: '#f5e2c4',
    skinColor: '#fde4cc',
    homeZone: 'village',
    x: 6,
    y: 16,
    lovedItems: ['cha_mel', 'cogumelo', 'trufa_negra', 'flor_lua', 'fossil_antigo', 'reliquia_vale'],
    likedItems: ['erva_azul', 'mel_floral', 'quartzo_rosa', 'ametista', 'flor_neve'],
    bio: 'Apaixonada por livros, botânica e história do Vale do Rio Claro. Cuida da Biblioteca e do Museu de Relíquias!',
    scheduleHint: 'Biblioteca & Museu Ter–Dom 09:00–18:00. Segunda de folga: Praça e Lago.',
    dialogues: {
      primavera: [
        'Olá! A Biblioteca agora abriga o Museu do Vale! Traga fósseis, gemas e peixes lendários para nossa exposição.',
        'Li no diário antigo que existem 5 Frutos da Terra escondidos por todo o vale!',
      ],
      verao: [
        'A Mina tem 30 andares, sabia? Marco a cada 5 pro elevador. No 15 tem fonte termal, no 25 um baú dos fundadores... e titânio pra forjar o tier antigo!',
        'Um Chá de Ervas com Mel é a melhor companhia para uma tarde de leitura.',
      ],
      outono: [
        'Os registros mostram que os Aprendizes Rurais moram numa casa de madeira no Bosque & Lago!',
        'Trufas Negras crescem silenciosamente sob as copas do Pomar das Colinas.',
      ],
      inverno: [
        'Meu aniversário é dia 20 de Inverno! Adoro quando a neve deixa a Biblioteca silenciosa e aconchegante.',
        'Cada relíquia doada ao Museu ajuda a preservar a memória da família do seu avô!',
      ],
    },
    festivalDialogue: {
      primavera: 'As pétalas da Primavera lembram páginas de poesia voando na praça!',
      verao: 'Os fogos no céu são inesquecíveis... vou escrever um conto sobre esta noite!',
      outono: 'A história das colheitas do vale merece um capítulo inteiro na Biblioteca!',
      inverno: 'Feliz Festa Junina do Vale! Que o novo ano traga grandes descobertas!',
    },
    rainDialogue: 'O som da chuva na janela da Biblioteca é perfeito para catalogar fósseis!',
    loveGiftReply: 'Nossa!! Que maravilha incrível!! Vou guardar isto como um verdadeiro tesouro!',
    likeGiftReply: 'Que gentileza a sua! Eu gosto muito disso, obrigada!',
    neutralGiftReply: 'Obrigada pelo presente, é muito gentil da sua parte.',
  },
};

export const VILLAGER_LIST: VillagerId[] = [
  'popuri',
  'elli',
  'karen',
  'jeff',
  'zack',
  'saibara',
  'kai',
  'ann',
  'gotz',
  'mary',
];

export function getHeartLevel(friendship: number): {
  hearts: number;
  label: string;
  color: string;
} {
  if (friendship >= 500) return { hearts: 5, label: 'Coração Vermelho', color: '#e63946' };
  if (friendship >= 380) return { hearts: 4, label: 'Coração Amarelo', color: '#f4b942' };
  if (friendship >= 260) return { hearts: 3, label: 'Coração Verde', color: '#4caf50' };
  if (friendship >= 150) return { hearts: 2, label: 'Coração Azul', color: '#3b82f6' };
  if (friendship >= 60) return { hearts: 1, label: 'Coração Roxo', color: '#9c59b6' };
  return { hearts: 0, label: 'Conhecido', color: '#6e5a4b' };
}

export function getShopItemsForSeason(
  season: Season,
  includeBlueFeather = false,
  includeBouquet = false
): ItemId[] {
  const seasonalSeeds = (Object.values(ITEMS) as ItemDef[])
    .filter((i) => i.category === 'seed' && i.season === season)
    .map((i) => i.id);
  const base: ItemId[] = [...seasonalSeeds, 'adubo', 'racao', 'erva_azul'];
  if (includeBouquet) base.push('buque_vale');
  if (includeBlueFeather) base.push('pena_azul');
  return base;
}

/** Compatibilidade: horário do Armazém (ver routines.ts para todas as lojas). */
export function isShopOpenNow(day: number, minutes: number): { open: boolean; reason?: string } {
  const status = getShopStatus('armazem', day, minutes);
  return { open: status.open, reason: status.reason };
}

// Vast 32x22 hand-painted worlds (2.5x larger than v2!)
export const MAP_COLS = 32;
export const MAP_ROWS = 22;

export type TileKind =
  | 'grass'
  | 'path'
  | 'sand'
  | 'pier'
  | 'cave_floor'
  | 'cave_wall'
  | 'soil_open'
  | 'greenhouse_soil'
  | 'greenhouse_wall'
  | 'water'
  | 'hotspring'
  | 'house_wall'
  | 'house_door'
  | 'mailbox'
  | 'farm_board'
  | 'well'
  | 'workshop_bench'
  | 'windmill'
  | 'barn_wall'
  | 'coop_wall'
  | 'shop_wall'
  | 'shop_counter'
  | 'inn_wall'
  | 'forge_wall'
  | 'forge_counter'
  | 'library_wall'
  | 'museum_counter'
  | 'carpenter_wall'
  | 'carpenter_counter'
  | 'sprite_hut'
  | 'mine_ladder'
  | 'quest_board'
  | 'goddess_shrine'
  | 'beach_shack'
  | 'shipping_bin'
  | 'fence'
  | 'tree'
  | 'fountain'
  | 'portal_village'
  | 'portal_farm'
  | 'portal_lake'
  | 'portal_mine'
  | 'portal_beach'
  | 'portal_orchard';

export interface ZoneMap {
  id: ZoneId;
  name: string;
  shortName: string;
  subtitle: string;
  description: string;
  tiles: TileKind[][];
}

function makeBorderedGrid(fill: TileKind, border: TileKind): TileKind[][] {
  const grid: TileKind[][] = Array.from({ length: MAP_ROWS }, () =>
    Array.from({ length: MAP_COLS }, () => fill)
  );
  for (let x = 0; x < MAP_COLS; x++) {
    grid[0][x] = border;
    grid[MAP_ROWS - 1][x] = border;
  }
  for (let y = 0; y < MAP_ROWS; y++) {
    grid[y][0] = border;
    grid[y][MAP_COLS - 1] = border;
  }
  return grid;
}

function buildFarmMap(): ZoneMap {
  const grid = makeBorderedGrid('grass', 'tree');

  // Farmhouse (cols 3..6, rows 2..4), door at (5,4)
  for (let y = 2; y <= 4; y++) {
    for (let x = 3; x <= 6; x++) grid[y][x] = 'house_wall';
  }
  grid[4][5] = 'house_door';

  // Classic Farm Mailbox (2,4), Shipping Bin (7,4), Farm Board (8,4), Stone Well (10,4), Workshop Bench (11,4)
  grid[4][2] = 'mailbox';
  grid[4][7] = 'shipping_bin';
  grid[4][8] = 'farm_board';
  grid[4][10] = 'well';
  grid[4][11] = 'workshop_bench';

  // Chicken Coop (cols 13..16, rows 2..3)
  for (let y = 2; y <= 3; y++) {
    for (let x = 13; x <= 16; x++) grid[y][x] = 'coop_wall';
  }

  // Spacious Cow & Sheep Barn (cols 18..22, rows 2..3)
  for (let y = 2; y <= 3; y++) {
    for (let x = 18; x <= 22; x++) grid[y][x] = 'barn_wall';
  }

  // Iconic Spinning Windmill & Silo (cols 25..27, rows 2..4)
  for (let y = 2; y <= 4; y++) {
    for (let x = 25; x <= 27; x++) grid[y][x] = 'windmill';
  }

  // Grand Farm Roads (rows 5..6 across farm, cols 20..21 vertical avenue to Beach)
  for (let x = 2; x <= 30; x++) {
    grid[5][x] = 'path';
    grid[6][x] = 'path';
  }
  for (let y = 5; y <= 20; y++) {
    grid[y][20] = 'path';
    grid[y][21] = 'path';
  }

  // North-East trail to Bosque & Lago (cols 28..29, rows 1..5)
  for (let y = 1; y <= 5; y++) {
    grid[y][28] = 'path';
    grid[y][29] = 'path';
  }
  grid[0][28] = 'portal_lake';
  grid[0][29] = 'portal_lake';

  // East Exit to Vila do Rio Claro
  grid[5][31] = 'portal_village';
  grid[6][31] = 'portal_village';

  // South Exit to Praia do Rio Claro
  grid[21][20] = 'portal_beach';
  grid[21][21] = 'portal_beach';

  // West Exit to Pomar & Estufa
  grid[12][0] = 'portal_orchard';
  grid[13][0] = 'portal_orchard';
  grid[12][1] = 'path';
  grid[13][1] = 'path';
  grid[12][2] = 'path';
  grid[13][2] = 'path';

  // HUGE Fertile Farm Field (cols 3..18, rows 8..17 = 160 fertile plots!)
  for (let y = 8; y <= 17; y++) {
    for (let x = 3; x <= 18; x++) {
      grid[y][x] = 'soil_open';
    }
  }

  // Scenic Farm Pond (cols 23..28, rows 13..18) + small fishing pier
  for (let y = 13; y <= 18; y++) {
    for (let x = 23; x <= 28; x++) {
      grid[y][x] = 'water';
    }
  }
  grid[15][22] = 'path';
  grid[16][22] = 'path';
  grid[15][23] = 'pier';
  grid[16][23] = 'pier';

  // Decorative Wooden Fences framing the giant field & pasture
  for (let x = 3; x <= 18; x++) {
    if (x !== 10 && x !== 11) grid[18][x] = 'fence';
  }
  for (let y = 8; y <= 17; y++) {
    if (y !== 12 && y !== 13) grid[y][2] = 'fence';
  }
  // Pasture southern fence
  for (let x = 23; x <= 29; x++) {
    if (x !== 26) grid[11][x] = 'fence';
  }

  return {
    id: 'farm',
    name: 'Fazenda do Vale',
    shortName: 'Fazenda',
    subtitle: '160 Canteiros · Rancho · Moinho',
    description: 'Sua ampla fazenda herdada do avô com casa, cozinha, poço, moinho, estábulo, galinheiro e lagoa.',
    tiles: grid,
  };
}

function buildVillageMap(): ZoneMap {
  const grid = makeBorderedGrid('grass', 'tree');

  // West Portal to Farm
  grid[5][0] = 'portal_farm';
  grid[6][0] = 'portal_farm';

  // North-East Portal to Bosque & Lago
  grid[0][23] = 'portal_lake';
  grid[0][24] = 'portal_lake';

  // South Portal to Praia do Rio Claro
  grid[21][15] = 'portal_beach';
  grid[21][16] = 'portal_beach';

  // Main Boulevards
  for (let x = 1; x <= 30; x++) {
    grid[5][x] = 'path';
    grid[6][x] = 'path';
  }
  for (let y = 1; y <= 6; y++) {
    grid[y][23] = 'path';
    grid[y][24] = 'path';
  }
  for (let y = 6; y <= 20; y++) {
    grid[y][15] = 'path';
    grid[y][16] = 'path';
  }

  // Grand Cobblestone Town Square (cols 7..24, rows 8..16)
  for (let y = 8; y <= 16; y++) {
    for (let x = 7; x <= 24; x++) {
      grid[y][x] = 'path';
    }
  }
  // Connector paths from main road to plaza
  for (let x = 11; x <= 20; x++) {
    grid[7][x] = 'path';
  }

  // 1. Helena's Clinic (cols 3..6, rows 2..4, door at 4,4 — interior v0.3.1)
  for (let y = 2; y <= 4; y++) {
    for (let x = 3; x <= 6; x++) grid[y][x] = 'house_wall';
  }
  grid[4][4] = 'house_door';

  // Village Quest Board right beside main square at (8, 4)
  grid[4][8] = 'quest_board';

  // 2. Jorge's General Store (cols 10..14, rows 2..4, counter at 12,4)
  for (let y = 2; y <= 4; y++) {
    for (let x = 10; x <= 14; x++) grid[y][x] = 'shop_wall';
  }
  grid[4][12] = 'shop_counter';

  // 3. Ana Clara's Cozy Village Inn (cols 17..21, rows 2..4, door at 19,4 — interior v0.3.1)
  for (let y = 2; y <= 4; y++) {
    for (let x = 17; x <= 21; x++) grid[y][x] = 'inn_wall';
  }
  grid[4][19] = 'house_door';

  // 4. Firmino's Blacksmith Forge (cols 26..29, rows 2..4, counter at 28,4)
  for (let y = 2; y <= 4; y++) {
    for (let x = 26; x <= 29; x++) grid[y][x] = 'forge_wall';
  }
  grid[4][28] = 'forge_counter';

  // Grand Central Tiered Fountain (cols 15..16, rows 11..12)
  grid[11][15] = 'fountain';
  grid[11][16] = 'fountain';
  grid[12][15] = 'fountain';
  grid[12][16] = 'fountain';

  // 5. Marina's Village Library & Museum (cols 2..5, rows 15..17, counter at 4,17)
  for (let y = 15; y <= 17; y++) {
    for (let x = 2; x <= 5; x++) grid[y][x] = 'library_wall';
  }
  grid[17][4] = 'museum_counter';
  grid[18][4] = 'path';
  grid[18][5] = 'path';
  grid[18][6] = 'path';
  grid[17][6] = 'path';

  // Scenic Park Trees & Fences in south corners
  grid[18][25] = 'tree';
  grid[18][26] = 'tree';
  for (let x = 8; x <= 12; x++) grid[18][x] = 'fence';
  for (let x = 19; x <= 23; x++) grid[18][x] = 'fence';

  return {
    id: 'village',
    name: 'Vila do Rio Claro',
    shortName: 'Vila',
    subtitle: 'Armazém · Forja · Pousada · Missões',
    description: 'Coração acolhedor da comunidade com o Armazém do Jorge, Forja do Firmino, Pousada da Ana Clara, Clínica e Quadro de Missões.',
    tiles: grid,
  };
}

function buildLakeMap(): ZoneMap {
  const grid = makeBorderedGrid('grass', 'tree');

  // South-West Portal to Farm
  grid[MAP_ROWS - 1][6] = 'portal_farm';
  grid[MAP_ROWS - 1][7] = 'portal_farm';

  // South-East Portal to Village
  grid[MAP_ROWS - 1][24] = 'portal_village';
  grid[MAP_ROWS - 1][25] = 'portal_village';

  // North-East Cavern Portal to Mina do Vale!
  grid[0][25] = 'portal_mine';
  grid[0][26] = 'portal_mine';

  // Winding Forest Trails
  for (let y = 11; y <= 20; y++) {
    grid[y][6] = 'path';
    grid[y][7] = 'path';
    grid[y][24] = 'path';
    grid[y][25] = 'path';
  }
  for (let x = 6; x <= 26; x++) {
    grid[11][x] = 'path';
    grid[12][x] = 'path';
  }
  // Trail north to the Mine entrance
  for (let y = 1; y <= 11; y++) {
    grid[y][25] = 'path';
    grid[y][26] = 'path';
  }
  // Rock cliff frame around Mine entrance
  grid[1][24] = 'cave_wall';
  grid[1][27] = 'cave_wall';
  grid[2][24] = 'cave_wall';
  grid[2][27] = 'cave_wall';

  // Huge Mountain Lake (cols 9..22, rows 2..9)
  for (let y = 2; y <= 9; y++) {
    for (let x = 9; x <= 22; x++) {
      grid[y][x] = 'water';
    }
  }
  // Wooden Fishing Pier reaching into the Lake
  grid[9][15] = 'pier';
  grid[9][16] = 'pier';
  grid[10][15] = 'path';
  grid[10][16] = 'path';

  // Fonte Cristalina da Guardiã da Nascente at (11, 10) right on the lakeside
  grid[10][11] = 'goddess_shrine';

  // Large Steaming Mountain Hot Spring (cols 3..6, rows 4..7)
  for (let y = 4; y <= 7; y++) {
    for (let x = 3; x <= 6; x++) {
      grid[y][x] = 'hotspring';
    }
  }
  for (let y = 8; y <= 11; y++) {
    grid[y][4] = 'path';
    grid[y][5] = 'path';
  }

  // West Portal to Pomar & Estufa
  grid[11][0] = 'portal_orchard';
  grid[12][0] = 'portal_orchard';
  for (let x = 1; x <= 5; x++) {
    grid[11][x] = 'path';
    grid[12][x] = 'path';
  }

  // Casa dos Aprendizes da Cooperativa (cols 2..4, rows 16..18)
  for (let y = 16; y <= 18; y++) {
    for (let x = 2; x <= 4; x++) grid[y][x] = 'sprite_hut';
  }
  grid[17][5] = 'path';
  grid[18][5] = 'path';

  // Forest Grove Decorative Trees
  const grove = [
    [10, 16], [11, 17], [18, 16], [19, 17], [28, 14], [29, 16],
    [28, 5], [29, 7],
  ];
  for (const [tx, ty] of grove) {
    grid[ty][tx] = 'tree';
  }

  return {
    id: 'lake',
    name: 'Bosque & Lago',
    shortName: 'Lago',
    subtitle: 'Fonte Cristalina · Termal · Aprendizes · Mina',
    description: 'Trilhas na montanha com a Fonte Cristalina, Fonte Termal relaxante, Casa dos Aprendizes e acesso à Mina e ao Pomar.',
    tiles: grid,
  };
}

function buildMineMap(): ZoneMap {
  const grid = makeBorderedGrid('cave_floor', 'cave_wall');

  // South Exit back to Bosque & Lago
  grid[MAP_ROWS - 1][15] = 'portal_lake';
  grid[MAP_ROWS - 1][16] = 'portal_lake';

  // Inner cavern rock pillars to create authentic mining chambers
  const pillars = [
    [5, 12], [6, 12], [5, 13],
    [24, 12], [25, 12], [25, 13],
    [11, 7], [12, 7], [19, 7], [20, 7],
    [11, 15], [20, 15],
  ];
  for (const [px, py] of pillars) {
    grid[py][px] = 'cave_wall';
  }

  // Underground Crystal Pool (cols 3..8, rows 3..7)
  for (let y = 3; y <= 7; y++) {
    for (let x = 3; x <= 8; x++) {
      grid[y][x] = 'water';
    }
  }

  // Wooden Minecart Track / Walkway down the center & branches
  for (let y = 4; y <= 20; y++) {
    grid[y][15] = 'path';
    grid[y][16] = 'path';
  }
  for (let x = 9; x <= 26; x++) {
    grid[10][x] = 'path';
    grid[11][x] = 'path';
  }

  // Escada/elevador da mina (30 andares, marcos a cada 5)
  grid[3][15] = 'mine_ladder';
  grid[3][16] = 'mine_ladder';

  return {
    id: 'mine',
    name: 'Mina do Vale',
    shortName: 'Mina',
    subtitle: '30 Andares · Elevador · Tesouros · Titânio · Cristais',
    description: 'Caverna profunda com 30 andares, elevador de marcos, tesouros, fonte termal subterrânea e titânio antigo!',
    tiles: grid,
  };
}

function buildBeachMap(): ZoneMap {
  const grid = makeBorderedGrid('sand', 'tree');

  // Lush grassy coastal bluff along top rows 1..3
  for (let y = 1; y <= 3; y++) {
    for (let x = 1; x < MAP_COLS - 1; x++) {
      grid[y][x] = 'grass';
    }
  }

  // North-West Portal to Farm
  grid[0][6] = 'portal_farm';
  grid[0][7] = 'portal_farm';
  for (let y = 1; y <= 4; y++) {
    grid[y][6] = 'path';
    grid[y][7] = 'path';
  }

  // North-Center Portal to Village
  grid[0][15] = 'portal_village';
  grid[0][16] = 'portal_village';
  for (let y = 1; y <= 5; y++) {
    grid[y][15] = 'path';
    grid[y][16] = 'path';
  }

  // Caio's Tropical Beach Shack (cols 22..26, rows 4..6, door at 24,6 — interior v0.3.1)
  for (let y = 4; y <= 6; y++) {
    for (let x = 22; x <= 26; x++) {
      grid[y][x] = 'beach_shack';
    }
  }
  grid[6][24] = 'house_door';

  // Sparkling Mineral Ocean along southern half (rows 14..21)
  for (let y = 14; y <= 21; y++) {
    for (let x = 0; x < MAP_COLS; x++) {
      grid[y][x] = 'water';
    }
  }

  // Long Wooden Ocean Fishing Pier (cols 15..16, rows 12..18)
  for (let y = 12; y <= 18; y++) {
    grid[y][15] = 'pier';
    grid[y][16] = 'pier';
  }

  // Coastal Palm/Pine accents
  grid[3][3] = 'tree';
  grid[3][11] = 'tree';
  grid[3][28] = 'tree';

  return {
    id: 'beach',
    name: 'Praia do Rio Claro',
    shortName: 'Praia',
    subtitle: 'Pesca Oceânica · Conchas · Barraca do Caio',
    description: 'Praia ensolarada de areias douradas, ondas calmas, pier de pesca marinha, conchas raras e a barraca do Caio.',
    tiles: grid,
  };
}

function buildOrchardMap(): ZoneMap {
  const grid = makeBorderedGrid('grass', 'tree');

  // East Portal to Farm (rows 12..13)
  grid[12][MAP_COLS - 1] = 'portal_farm';
  grid[13][MAP_COLS - 1] = 'portal_farm';

  // North-East Portal to Bosque & Lago (rows 4..5)
  grid[4][MAP_COLS - 1] = 'portal_lake';
  grid[5][MAP_COLS - 1] = 'portal_lake';

  // Scenic Orchard Roads
  for (let x = 14; x <= 30; x++) {
    grid[12][x] = 'path';
    grid[13][x] = 'path';
  }
  for (let y = 4; y <= 13; y++) {
    grid[y][20] = 'path';
    grid[y][21] = 'path';
  }
  for (let x = 20; x <= 30; x++) {
    grid[4][x] = 'path';
    grid[5][x] = 'path';
  }
  for (let x = 5; x <= 20; x++) {
    grid[9][x] = 'path';
    grid[10][x] = 'path';
  }

  // Crystal Greenhouse Frame & 24 All-Season Plots (cols 5..10, rows 4..7)
  for (let x = 4; x <= 11; x++) {
    grid[3][x] = 'greenhouse_wall';
    if (x !== 7 && x !== 8) grid[8][x] = 'greenhouse_wall';
  }
  for (let y = 3; y <= 8; y++) {
    grid[y][4] = 'greenhouse_wall';
    grid[y][11] = 'greenhouse_wall';
  }
  for (let y = 4; y <= 7; y++) {
    for (let x = 5; x <= 10; x++) {
      grid[y][x] = 'greenhouse_soil';
    }
  }
  grid[8][7] = 'path';
  grid[8][8] = 'path';

  // Otávio's Carpenter Cabin (cols 23..27, rows 2..5, counter at 25,5)
  for (let y = 2; y <= 5; y++) {
    for (let x = 23; x <= 27; x++) grid[y][x] = 'carpenter_wall';
  }
  grid[5][25] = 'carpenter_counter';
  grid[6][24] = 'path';
  grid[6][25] = 'path';
  grid[6][26] = 'path';

  // Peaceful Hill Stream Pond (cols 14..18, rows 16..19)
  for (let y = 16; y <= 19; y++) {
    for (let x = 14; x <= 18; x++) grid[y][x] = 'water';
  }
  grid[15][16] = 'pier';

  // Decorative Orchard Fences
  for (let x = 4; x <= 12; x++) grid[19][x] = 'fence';
  for (let x = 21; x <= 28; x++) grid[19][x] = 'fence';

  return {
    id: 'orchard',
    name: 'Pomar & Estufa',
    shortName: 'Pomar',
    subtitle: 'Árvores Frutíferas · Estufa · Apiário · Otávio',
    description: 'Colinas perfumadas com macieiras, pessegueiros, laranjeiras, colmeias de mel, cogumelos raros, a Estufa de Cristal e a Cabana do Carpinteiro Otávio.',
    tiles: grid,
  };
}

export const ZONE_MAPS: Record<ZoneId, ZoneMap> = {
  farm: buildFarmMap(),
  village: buildVillageMap(),
  lake: buildLakeMap(),
  mine: buildMineMap(),
  beach: buildBeachMap(),
  orchard: buildOrchardMap(),
};

export const ZONE_LIST: ZoneId[] = ['farm', 'village', 'lake', 'orchard', 'mine', 'beach'];

export function isSolidTile(tile: TileKind): boolean {
  return (
    tile === 'tree' ||
    tile === 'cave_wall' ||
    tile === 'water' ||
    tile === 'hotspring' ||
    tile === 'house_wall' ||
    tile === 'house_door' ||
    tile === 'greenhouse_wall' ||
    tile === 'mailbox' ||
    tile === 'farm_board' ||
    tile === 'well' ||
    tile === 'workshop_bench' ||
    tile === 'windmill' ||
    tile === 'barn_wall' ||
    tile === 'coop_wall' ||
    tile === 'shop_wall' ||
    tile === 'shop_counter' ||
    tile === 'inn_wall' ||
    tile === 'forge_wall' ||
    tile === 'forge_counter' ||
    tile === 'library_wall' ||
    tile === 'museum_counter' ||
    tile === 'carpenter_wall' ||
    tile === 'carpenter_counter' ||
    tile === 'sprite_hut' ||
    tile === 'mine_ladder' ||
    tile === 'quest_board' ||
    tile === 'goddess_shrine' ||
    tile === 'beach_shack' ||
    tile === 'shipping_bin' ||
    tile === 'fence' ||
    tile === 'fountain'
  );
}
