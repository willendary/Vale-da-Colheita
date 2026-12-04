import type {
  CropDef,
  ItemDef,
  ItemId,
  Season,
  ToolId,
  VillagerDef,
  VillagerId,
  ZoneId,
} from './types';

export const DAYS_PER_SEASON = 15;
export const FESTIVAL_DAY = 10;
export const TILE_SIZE = 16;

export const SEASONS_ORDER: Season[] = ['primavera', 'verao', 'outono', 'inverno'];

export const SEASON_META: Record<
  Season,
  {
    name: string;
    short: string;
    festivalName: string;
    festivalDesc: string;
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
    grassBase: '#6ab04c',
    grassAlt: '#5ea142',
    grassAccent: '#86c95f',
    treeLeaf: '#f29cb8',
    treeShadow: '#c7688b',
    skyTint: 'rgba(255, 240, 220, 0.06)',
    accentHex: '#e77f9f',
  },
  verao: {
    name: 'Verão',
    short: 'Ver',
    festivalName: 'Festival dos Fogos',
    festivalDesc: 'Noite quente de celebração com lanternas e amizade na vila.',
    grassBase: '#4da342',
    grassAlt: '#429438',
    grassAccent: '#71bf54',
    treeLeaf: '#2f8a3d',
    treeShadow: '#1e632b',
    skyTint: 'rgba(255, 228, 150, 0.09)',
    accentHex: '#e59a28',
  },
  outono: {
    name: 'Outono',
    short: 'Out',
    festivalName: 'Festival da Colheita',
    festivalDesc: 'Todos celebram os frutos da terra com sopas aromáticas na praça.',
    grassBase: '#b9933c',
    grassAlt: '#a88332',
    grassAccent: '#d3ae52',
    treeLeaf: '#d9632c',
    treeShadow: '#9a3d1c',
    skyTint: 'rgba(255, 175, 95, 0.11)',
    accentHex: '#d9632c',
  },
  inverno: {
    name: 'Inverno',
    short: 'Inv',
    festivalName: 'Festival da Neve',
    festivalDesc: 'Bonecos de neve iluminados aquecem o coração de toda a vila.',
    grassBase: '#dce9f2',
    grassAlt: '#cadbe8',
    grassAccent: '#f2f8fc',
    treeLeaf: '#9ebdd4',
    treeShadow: '#6d8ca6',
    skyTint: 'rgba(180, 215, 255, 0.12)',
    accentHex: '#5b9bd5',
  },
};

export const WEEKDAYS_PT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export const TOOL_DEFS: Record<
  ToolId,
  { id: ToolId; name: string; shortName: string; key: string; hint: string }
> = {
  mao: {
    id: 'mao',
    name: 'Mãos',
    shortName: 'Mãos',
    key: '1',
    hint: 'Colher, conversar, acariciar animais e enviar itens',
  },
  enxada: {
    id: 'enxada',
    name: 'Enxada',
    shortName: 'Enxada',
    key: '2',
    hint: 'Ara o solo da fazenda para plantar sementes',
  },
  regador: {
    id: 'regador',
    name: 'Regador',
    shortName: 'Regador',
    key: '3',
    hint: 'Rega plantações e recarrega no lago da fazenda',
  },
  foice: {
    id: 'foice',
    name: 'Foice',
    shortName: 'Foice',
    key: '4',
    hint: 'Limpa mato e ervas daninhas do terreno',
  },
  vara: {
    id: 'vara',
    name: 'Vara de Pesca',
    shortName: 'Pesca',
    key: '5',
    hint: 'Pesque peixes relaxando na beira do lago',
  },
};

export const CROPS: Record<string, CropDef> = {
  nabo: {
    id: 'nabo',
    seedId: 'semente_nabo',
    name: 'Nabo',
    season: 'primavera',
    daysToGrow: 3,
    sellPrice: 65,
    seedPrice: 25,
    staminaRestore: 14,
    color: '#fdf9f2',
    accentColor: '#c97fb6',
  },
  batata: {
    id: 'batata',
    seedId: 'semente_batata',
    name: 'Batata',
    season: 'primavera',
    daysToGrow: 5,
    sellPrice: 110,
    seedPrice: 40,
    staminaRestore: 18,
    color: '#d4a36a',
    accentColor: '#9b6b38',
  },
  morango: {
    id: 'morango',
    seedId: 'semente_morango',
    name: 'Morango',
    season: 'primavera',
    daysToGrow: 6,
    regrowDays: 3,
    sellPrice: 130,
    seedPrice: 80,
    staminaRestore: 22,
    color: '#e53946',
    accentColor: '#48a14d',
  },
  milho: {
    id: 'milho',
    seedId: 'semente_milho',
    name: 'Milho',
    season: 'verao',
    daysToGrow: 6,
    regrowDays: 3,
    sellPrice: 125,
    seedPrice: 70,
    staminaRestore: 20,
    color: '#f4c842',
    accentColor: '#4c9e3f',
  },
  tomate: {
    id: 'tomate',
    seedId: 'semente_tomate',
    name: 'Tomate',
    season: 'verao',
    daysToGrow: 5,
    regrowDays: 3,
    sellPrice: 105,
    seedPrice: 60,
    staminaRestore: 18,
    color: '#e44235',
    accentColor: '#3d8b37',
  },
  abacaxi: {
    id: 'abacaxi',
    seedId: 'semente_abacaxi',
    name: 'Abacaxi',
    season: 'verao',
    daysToGrow: 8,
    sellPrice: 280,
    seedPrice: 120,
    staminaRestore: 30,
    color: '#f0b12b',
    accentColor: '#2d8c46',
  },
  cenoura: {
    id: 'cenoura',
    seedId: 'semente_cenoura',
    name: 'Cenoura',
    season: 'outono',
    daysToGrow: 4,
    sellPrice: 115,
    seedPrice: 45,
    staminaRestore: 18,
    color: '#eb7a26',
    accentColor: '#459c3b',
  },
  inhame: {
    id: 'inhame',
    seedId: 'semente_inhame',
    name: 'Batata-Doce',
    season: 'outono',
    daysToGrow: 4,
    regrowDays: 2,
    sellPrice: 120,
    seedPrice: 75,
    staminaRestore: 22,
    color: '#9b4a76',
    accentColor: '#6b2c52',
  },
  pimentao: {
    id: 'pimentao',
    seedId: 'semente_pimentao',
    name: 'Pimentão',
    season: 'outono',
    daysToGrow: 5,
    regrowDays: 3,
    sellPrice: 135,
    seedPrice: 80,
    staminaRestore: 20,
    color: '#3aa346',
    accentColor: '#d9483b',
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
    buyPrice: 25,
    sellPrice: 12,
    description: 'Cresce rápido na Primavera (3 dias). Ideal para começar!',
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
    buyPrice: 40,
    sellPrice: 20,
    description: 'Colheita farta da Primavera (5 dias).',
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
    buyPrice: 80,
    sellPrice: 40,
    description: 'Frutifica várias vezes na Primavera (6 dias + rebrota em 3).',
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
    buyPrice: 70,
    sellPrice: 35,
    description: 'Clássico do Verão! Produz várias colheitas.',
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
    buyPrice: 60,
    sellPrice: 30,
    description: 'Cresce em 5 dias no Verão e volta a dar frutos.',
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
    buyPrice: 120,
    sellPrice: 60,
    description: 'Fruta valiosa do Verão (8 dias). Excelente lucro!',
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
    buyPrice: 45,
    sellPrice: 22,
    description: 'Cresce em 4 dias no Outono. Doce e crocante.',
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
    buyPrice: 75,
    sellPrice: 37,
    description: 'Rebrota a cada 2 dias no Outono! Muito lucrativa.',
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
    buyPrice: 80,
    sellPrice: 40,
    description: 'Colheita contínua no Outono (5 dias + rebrota em 3).',
    color: '#e8d7b8',
    accentColor: '#3aa346',
  },
  nabo: {
    id: 'nabo',
    name: 'Nabo Fresco',
    shortName: 'Nabo',
    category: 'crop',
    sellPrice: 65,
    staminaRestore: 14,
    description: 'Crocante e recém-colhido da terra.',
    color: '#fdf9f2',
    accentColor: '#c97fb6',
  },
  batata: {
    id: 'batata',
    name: 'Batata Dourada',
    shortName: 'Batata',
    category: 'crop',
    sellPrice: 110,
    staminaRestore: 18,
    description: 'Saborosa e muito apreciada na vila.',
    color: '#d4a36a',
    accentColor: '#9b6b38',
  },
  morango: {
    id: 'morango',
    name: 'Morango Doce',
    shortName: 'Morango',
    category: 'crop',
    sellPrice: 130,
    staminaRestore: 22,
    description: 'Aroma irresistível da Primavera.',
    color: '#e53946',
    accentColor: '#48a14d',
  },
  milho: {
    id: 'milho',
    name: 'Espiga de Milho',
    shortName: 'Milho',
    category: 'crop',
    sellPrice: 125,
    staminaRestore: 20,
    description: 'Grãos dourados maturados ao sol de Verão.',
    color: '#f4c842',
    accentColor: '#4c9e3f',
  },
  tomate: {
    id: 'tomate',
    name: 'Tomate Vermelho',
    shortName: 'Tomate',
    category: 'crop',
    sellPrice: 105,
    staminaRestore: 18,
    description: 'Suculento e brilhante.',
    color: '#e44235',
    accentColor: '#3d8b37',
  },
  abacaxi: {
    id: 'abacaxi',
    name: 'Abacaxi Tropical',
    shortName: 'Abacaxi',
    category: 'crop',
    sellPrice: 280,
    staminaRestore: 30,
    description: 'O tesouro doce do Verão.',
    color: '#f0b12b',
    accentColor: '#2d8c46',
  },
  cenoura: {
    id: 'cenoura',
    name: 'Cenoura do Campo',
    shortName: 'Cenoura',
    category: 'crop',
    sellPrice: 115,
    staminaRestore: 18,
    description: 'Raiz doce colhida no Outono.',
    color: '#eb7a26',
    accentColor: '#459c3b',
  },
  inhame: {
    id: 'inhame',
    name: 'Batata-Doce',
    shortName: 'B-Doce',
    category: 'crop',
    sellPrice: 120,
    staminaRestore: 22,
    description: 'Perfeita para assar em noites frescas de Outono.',
    color: '#9b4a76',
    accentColor: '#6b2c52',
  },
  pimentao: {
    id: 'pimentao',
    name: 'Pimentão Verde',
    shortName: 'Pimentão',
    category: 'crop',
    sellPrice: 135,
    staminaRestore: 20,
    description: 'Fresco e aromático.',
    color: '#3aa346',
    accentColor: '#d9483b',
  },
  ovo: {
    id: 'ovo',
    name: 'Ovo Caipira',
    shortName: 'Ovo',
    category: 'animal',
    sellPrice: 75,
    staminaRestore: 20,
    description: 'Posto esta manhã pelas galinhas felizes da fazenda.',
    color: '#fff9eb',
    accentColor: '#e2b857',
  },
  leite: {
    id: 'leite',
    name: 'Leite Fresco',
    shortName: 'Leite',
    category: 'animal',
    sellPrice: 135,
    staminaRestore: 28,
    description: 'Cremoso e nutritivo, direto da vaca Mimosa.',
    color: '#ffffff',
    accentColor: '#6bb7e5',
  },
  peixe_rio: {
    id: 'peixe_rio',
    name: 'Peixe do Lago',
    shortName: 'Peixe',
    category: 'fish',
    sellPrice: 95,
    staminaRestore: 18,
    description: 'Pescado nas águas calmas do vale.',
    color: '#4e9bd4',
    accentColor: '#b7dff8',
  },
  truta_dourada: {
    id: 'truta_dourada',
    name: 'Truta Dourada',
    shortName: 'Truta',
    category: 'fish',
    sellPrice: 240,
    staminaRestore: 32,
    description: 'Peixe raro que brilha como o pôr do sol.',
    color: '#f2b830',
    accentColor: '#fff0a8',
  },
  flor_lua: {
    id: 'flor_lua',
    name: 'Flor da Lua',
    shortName: 'Flor',
    category: 'forage',
    sellPrice: 45,
    staminaRestore: 8,
    description: 'Flor silvestre perfumada. Ótimo presente para moradores!',
    color: '#ffd659',
    accentColor: '#fff5c2',
  },
  erva_azul: {
    id: 'erva_azul',
    name: 'Erva Revigorante',
    shortName: 'Erva',
    category: 'forage',
    buyPrice: 55,
    sellPrice: 35,
    staminaRestore: 38,
    description: 'Restaura bastante energia durante o trabalho no campo.',
    color: '#3ea8d8',
    accentColor: '#98e2ff',
  },
  racao: {
    id: 'racao',
    name: 'Ração de Fazenda',
    shortName: 'Ração',
    category: 'supply',
    buyPrice: 20,
    sellPrice: 10,
    description: 'Alimente galinhas e vacas para aumentar afeto e produção.',
    color: '#d4a652',
    accentColor: '#8d5b24',
  },
};

export const VILLAGERS: Record<VillagerId, VillagerDef> = {
  popuri: {
    id: 'popuri',
    name: 'Popuri',
    role: 'Criadora de Aves',
    hairColor: '#f28eb2',
    outfitColor: '#f7d560',
    accentColor: '#e85d75',
    skinColor: '#fce0c4',
    homeZone: 'village',
    x: 6,
    y: 7,
    lovedItems: ['ovo', 'morango', 'flor_lua'],
    likedItems: ['nabo', 'leite', 'abacaxi'],
    bio: 'Cheia de energia e apaixonada pelas galinhas e flores da primavera.',
    scheduleHint: 'Costuma passear perto da fonte na Praça da Vila.',
    dialogues: {
      primavera: [
        'Bom dia! As flores estão desabrochando por toda a vila. Como vão as galinhas da sua fazenda?',
        'Se você acariciar suas galinhas todos os dias, elas botam ovos ainda mais gostosos!',
      ],
      verao: [
        'Ufa, que sol maravilhoso! Nada melhor que um morango gelado ou um abacaxi fresco.',
        'Adoro ver sua fazenda ficando tão bonita e verde!',
      ],
      outono: [
        'As folhas caindo deixam a praça tão nostálgica... Você já plantou batata-doce?',
        'O cheiro do campo no outono me dá fome na hora!',
      ],
      inverno: [
        'Brrr! Ainda bem que existe a Fonte Termal perto do lago para esquentar as mãos.',
        'Mesmo na neve, cuidar dos animais deixa o dia quentinho.',
      ],
    },
    festivalDialogue: {
      primavera: 'Feliz Festival das Flores! Olha quantas pétalas dançando no vento!',
      verao: 'Hoje tem Festival dos Fogos! Vamos celebrar juntos sob as estrelas!',
      outono: 'Viva o Festival da Colheita! Sua dedicação à fazenda inspira toda a vila!',
      inverno: 'Feliz Festival da Neve! Fiz um boneco de neve parecido com uma galinha!',
    },
    rainDialogue: 'Adoro o barulhinho da chuva! Pelo menos você não precisa regar as plantas hoje, né?',
    loveGiftReply: 'Uau!! Isso é o que eu mais amo! Muito obrigada, você fez meu dia brilhar!',
    likeGiftReply: 'Que legal, eu gosto bastante disso! Obrigada por lembrar de mim.',
    neutralGiftReply: 'Oh, obrigada pelo presente! Vou guardar com carinho.',
  },
  elli: {
    id: 'elli',
    name: 'Elli',
    role: 'Enfermeira da Vila',
    hairColor: '#7a4b32',
    outfitColor: '#6fa8dc',
    accentColor: '#ffffff',
    skinColor: '#fde2c8',
    homeZone: 'village',
    x: 13,
    y: 8,
    lovedItems: ['leite', 'flor_lua', 'erva_azul'],
    likedItems: ['nabo', 'morango', 'tomate', 'cenoura'],
    bio: 'Gentil e atenciosa, cuida da saúde de todos os moradores com um sorriso.',
    scheduleHint: 'Fica na frente da Praça e perto do jardim central.',
    dialogues: {
      primavera: [
        'Olá! Lembre-se de não trabalhar até ficar sem energia. Coma uma erva ou descanse na cama!',
        'O ar da primavera faz tão bem para a saúde. Fico feliz em ver você bem!',
      ],
      verao: [
        'No verão o calor cansa mais rápido. Um copo de leite fresco ajuda a repor as forças!',
        'A Fonte Termal lá no lago faz maravilhas para os músculos cansados.',
      ],
      outono: [
        'O outono traz ventos frescos. Uma sopa de cenoura e batata-doce aquece a alma.',
        'Você tem cuidado tão bem da terra quanto de si mesmo?',
      ],
      inverno: [
        'Agasalhe-se bem neste inverno! Se sentir cansaço, dê um mergulho na Fonte Termal.',
        'O inverno é o momento perfeito para pescar, cuidar dos animais e conversar com amigos.',
      ],
    },
    festivalDialogue: {
      primavera: 'O Festival das Flores renova a alegria de todos nós. Aproveite muito!',
      verao: 'Que noite linda no Festival dos Fogos! Desejo muita saúde e colheitas prósperas.',
      outono: 'O Festival da Colheita está delicioso! Obrigada por trazer tanta vida ao vale.',
      inverno: 'Feliz Festival da Neve! Que o calor da nossa amizade dure o ano inteiro.',
    },
    rainDialogue: 'Tome cuidado para não pegar friagem na chuva! Uma erva azul sempre ajuda.',
    loveGiftReply: 'Nossa, você acertou em cheio! Eu simplesmente adoro isso. Muito obrigada!',
    likeGiftReply: 'Que gentileza sua! Muito obrigada, faz bem demais.',
    neutralGiftReply: 'Obrigada por compartilhar comigo!',
  },
  karen: {
    id: 'karen',
    name: 'Karen',
    role: 'Espírito Livre',
    hairColor: '#e5c158',
    outfitColor: '#7d5ba6',
    accentColor: '#f2e8cf',
    skinColor: '#fce0c4',
    homeZone: 'lake',
    x: 9,
    y: 6,
    lovedItems: ['batata', 'milho', 'truta_dourada'],
    likedItems: ['peixe_rio', 'pimentao', 'inhame', 'ovo'],
    bio: 'Sincera, divertida e apaixonada pela brisa do lago e boas conversas.',
    scheduleHint: 'Adora contemplar as águas no Bosque & Lago.',
    dialogues: {
      primavera: [
        'Ei! A vista aqui no lago é imbatível, né? Se tiver uma vara de pesca, tenta a sorte!',
        'Admiro quem tem coragem de recomeçar uma fazenda do zero.',
      ],
      verao: [
        'O verão pede milho assado e pescaria no fim da tarde!',
        'Ouvi dizer que tem Truta Dourada nadando nessas águas cristalinas.',
      ],
      outono: [
        'O reflexo das árvores alaranjadas no lago é minha cena favorita do ano.',
        'Traz uma batata-doce ou pimentão depois, a gente comemora a colheita!',
      ],
      inverno: [
        'Mesmo congelando, a Fonte Termal aqui do lado deixa tudo perfeito.',
        'O silêncio do inverno no lago acalma qualquer pensamento.',
      ],
    },
    festivalDialogue: {
      primavera: 'Bora comemorar o Festival das Flores! Hoje ninguém trabalha até tarde!',
      verao: 'O reflexo dos fogos no lago hoje vai ser inesquecível!',
      outono: 'Esse Festival da Colheita está nota dez. Sua fazenda tá voando!',
      inverno: 'Festival da Neve com vista pro lago gelado... melhor coisa!',
    },
    rainDialogue: 'A chuva batendo na água do lago deixa os peixes mais agitados. Ótima hora para pescar!',
    loveGiftReply: 'Ei, isso é incrível! Como sabia que eu amo isso? Valeu mesmo!',
    likeGiftReply: 'Boa escolha! Curti demais, obrigada.',
    neutralGiftReply: 'Valeu pelo gesto, fazendeiro!',
  },
  jeff: {
    id: 'jeff',
    name: 'Jeff',
    role: 'Dono do Armazém',
    hairColor: '#9c7853',
    outfitColor: '#4c7a57',
    accentColor: '#f5deb3',
    skinColor: '#f9d8b6',
    homeZone: 'village',
    x: 10,
    y: 4,
    lovedItems: ['tomate', 'cenoura', 'abacaxi'],
    likedItems: ['nabo', 'batata', 'milho', 'inhame'],
    bio: 'Administra o Armazém da Vila com sementes frescas de cada estação e ração.',
    scheduleHint: 'Sempre no balcão do Armazém, ao norte da Praça da Vila.',
    dialogues: {
      primavera: [
        'Bem-vindo ao Armazém! Tenho sementes de Nabo, Batata e Morango fresquinhas para a Primavera.',
        'Dica de amigo: sementes que rebrotam rendem muito ouro ao longo da estação!',
      ],
      verao: [
        'Chegaram as sementes de Verão! Milho, Tomate e o valioso Abacaxi estão no estoque.',
        'Não esqueça de comprar ração para manter seus animais super felizes.',
      ],
      outono: [
        'Outono é a melhor estação para lucrar! Batata-doce cresce rápido e rebrota sem parar.',
        'Sempre que quiser comprar sementes ou vender algo rápido, fale comigo no balcão!',
      ],
      inverno: [
        'No inverno o solo congela, mas continuo vendendo Ração e Ervas Revigorantes para você.',
        'Aproveite o inverno para guardar ouro e planejar uma Primavera espetacular!',
      ],
    },
    festivalDialogue: {
      primavera: 'Que belo Festival das Flores! Boas plantações nesta nova estação!',
      verao: 'Feliz Festival dos Fogos! O movimento na vila está maravilhoso!',
      outono: 'Feliz Festival da Colheita! Seus produtos são os mais frescos do vale!',
      inverno: 'Feliz Festival da Neve! Obrigado por apoiar o Armazém o ano todo!',
    },
    rainDialogue: 'Dia de chuva é ótimo para passar no Armazém e abastecer o estoque de sementes.',
    loveGiftReply: 'Que qualidade extraordinária! Muito obrigado, vou saborear hoje mesmo!',
    likeGiftReply: 'Excelente produto da sua fazenda! Muito obrigado.',
    neutralGiftReply: 'Muito obrigado! Sempre bom conversar com você.',
  },
  zack: {
    id: 'zack',
    name: 'Zack',
    role: 'Coletor da Caixa de Envio',
    hairColor: '#543b2a',
    outfitColor: '#b55239',
    accentColor: '#e8c468',
    skinColor: '#eec29a',
    homeZone: 'lake',
    x: 14,
    y: 9,
    lovedItems: ['peixe_rio', 'truta_dourada', 'inhame'],
    likedItems: ['batata', 'milho', 'abacaxi', 'ovo'],
    bio: 'Recolhe tudo que você coloca na Caixa de Envio e paga em ouro todas as noites.',
    scheduleHint: 'Descansa perto do pier do Bosque & Lago depois das entregas.',
    dialogues: {
      primavera: [
        'Haha! Coloque suas colheitas, ovos e peixes na Caixa de Envio ao lado da sua casa. Eu passo toda noite!',
        'Quanto mais você envia, mais rápido sua fazenda fica famosa no vale!',
      ],
      verao: [
        'Verão pesado de trabalho, mas ver o ouro entrar no Resumo do Dia compensa tudo!',
        'Pescar aqui no lago é meu passatempo favorito.',
      ],
      outono: [
        'A caixa de envio anda cheia neste outono! Excelente trabalho na lavoura.',
        'Lembre-se: quando a estação vira no dia 15, as plantas da estação antiga murcham!',
      ],
      inverno: [
        'Mesmo no inverno, ovos, leite e peixes rendem uma boa grana na Caixa de Envio!',
        'Firmeza, parceiro! A primavera sempre volta mais forte.',
      ],
    },
    festivalDialogue: {
      primavera: 'Grande Festival das Flores! Que venha um ano repleto de fartura!',
      verao: 'Belo Festival dos Fogos! Vamos brindar ao trabalho bem feito!',
      outono: 'Festival da Colheita! Ninguém trabalhou mais duro que você!',
      inverno: 'Feliz Festival da Neve! O inverno passa rápido quando a vila está unida!',
    },
    rainDialogue: 'Chuva não me impede de recolher sua Caixa de Envio! Pode mandar ver.',
    loveGiftReply: 'Eita, maravilha!! Disso eu gosto demais! Valeu de coração!',
    likeGiftReply: 'Opa, boa! Muito obrigado, parceiro!',
    neutralGiftReply: 'Valeu! Agradeço a lembrança.',
  },
};

export const VILLAGER_LIST: VillagerId[] = ['popuri', 'elli', 'karen', 'jeff', 'zack'];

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

export function getShopItemsForSeason(season: Season): ItemId[] {
  const seasonalSeeds = (Object.values(ITEMS) as ItemDef[])
    .filter((i) => i.category === 'seed' && i.season === season)
    .map((i) => i.id);
  return [...seasonalSeeds, 'racao', 'erva_azul'];
}

// Map Dimensions: 20 x 14 tiles (320 x 224 virtual pixels — super crisp retro PS1/GBA scale!)
export const MAP_COLS = 20;
export const MAP_ROWS = 14;

export type TileKind =
  | 'grass'
  | 'path'
  | 'soil_open'
  | 'water'
  | 'hotspring'
  | 'house_wall'
  | 'house_door'
  | 'barn_wall'
  | 'coop_wall'
  | 'shop_wall'
  | 'shop_counter'
  | 'shipping_bin'
  | 'fence'
  | 'tree'
  | 'fountain'
  | 'portal_village'
  | 'portal_farm'
  | 'portal_lake';

export interface ZoneMap {
  id: ZoneId;
  name: string;
  tiles: TileKind[][];
}

function buildFarmMap(): ZoneMap {
  // 20 cols x 14 rows
  const grid: TileKind[][] = Array.from({ length: MAP_ROWS }, () =>
    Array.from({ length: MAP_COLS }, () => 'grass' as TileKind)
  );

  // Outer tree border top & left & bottom
  for (let x = 0; x < MAP_COLS; x++) {
    grid[0][x] = 'tree';
    grid[MAP_ROWS - 1][x] = 'tree';
  }
  for (let y = 0; y < MAP_ROWS; y++) {
    grid[y][0] = 'tree';
    grid[y][MAP_COLS - 1] = 'tree';
  }

  // Farmhouse (cols 2..5, rows 1..3) with door at (4,3)
  for (let y = 1; y <= 3; y++) {
    for (let x = 2; x <= 5; x++) {
      grid[y][x] = 'house_wall';
    }
  }
  grid[3][4] = 'house_door';

  // Shipping Bin right next to farmhouse porch at (6, 3)
  grid[3][6] = 'shipping_bin';

  // Coop (cols 9..11, rows 1..2) & Barn (cols 13..16, rows 1..2)
  for (let y = 1; y <= 2; y++) {
    for (let x = 9; x <= 11; x++) grid[y][x] = 'coop_wall';
    for (let x = 13; x <= 16; x++) grid[y][x] = 'barn_wall';
  }

  // Open welcoming cobblestone/dirt path from farmhouse door down & east to Village exit
  // At least 2 tiles wide so player spawns comfortably on open path!
  for (let x = 2; x <= 18; x++) {
    grid[4][x] = 'path';
    grid[5][x] = 'path';
  }
  for (let y = 4; y <= 11; y++) {
    grid[y][11] = 'path';
    grid[y][12] = 'path';
  }

  // East Portal to Village (rows 4..5, col 19)
  grid[4][19] = 'portal_village';
  grid[5][19] = 'portal_village';

  // North-East Portal to Lake (row 0, cols 17..18)
  grid[0][17] = 'portal_lake';
  grid[0][18] = 'portal_lake';
  grid[1][17] = 'path';
  grid[1][18] = 'path';
  grid[2][17] = 'path';
  grid[2][18] = 'path';
  grid[3][17] = 'path';
  grid[3][18] = 'path';

  // Main Fertile Farm Field (cols 2..10, rows 6..11)
  for (let y = 6; y <= 11; y++) {
    for (let x = 2; x <= 10; x++) {
      grid[y][x] = 'soil_open';
    }
  }

  // Farm Pond (bottom-right: cols 14..17, rows 9..11) for refilling watering can & fishing!
  for (let y = 9; y <= 11; y++) {
    for (let x = 14; x <= 17; x++) {
      grid[y][x] = 'water';
    }
  }

  // Cozy wooden fences bordering field & pasture
  grid[6][1] = 'fence';
  grid[12][2] = 'fence';
  grid[12][3] = 'fence';
  grid[12][4] = 'fence';
  grid[12][8] = 'fence';
  grid[12][9] = 'fence';
  grid[12][10] = 'fence';

  return { id: 'farm', name: 'Fazenda do Vale', tiles: grid };
}

function buildVillageMap(): ZoneMap {
  const grid: TileKind[][] = Array.from({ length: MAP_ROWS }, () =>
    Array.from({ length: MAP_COLS }, () => 'grass' as TileKind)
  );

  for (let x = 0; x < MAP_COLS; x++) {
    grid[0][x] = 'tree';
    grid[MAP_ROWS - 1][x] = 'tree';
  }
  for (let y = 0; y < MAP_ROWS; y++) {
    grid[y][0] = 'tree';
    grid[y][MAP_COLS - 1] = 'tree';
  }

  // West Portal back to Farm (rows 4..5, col 0)
  grid[4][0] = 'portal_farm';
  grid[5][0] = 'portal_farm';

  // North Portal to Lake (row 0, cols 15..16)
  grid[0][15] = 'portal_lake';
  grid[0][16] = 'portal_lake';

  // Main cobblestone plaza & avenues
  for (let x = 1; x <= 18; x++) {
    grid[4][x] = 'path';
    grid[5][x] = 'path';
  }
  for (let y = 5; y <= 10; y++) {
    for (let x = 5; x <= 14; x++) {
      grid[y][x] = 'path';
    }
  }
  for (let y = 1; y <= 5; y++) {
    grid[y][15] = 'path';
    grid[y][16] = 'path';
  }

  // Jeff's General Store (Armazém) at cols 8..12, rows 1..3
  for (let y = 1; y <= 3; y++) {
    for (let x = 8; x <= 12; x++) {
      grid[y][x] = 'shop_wall';
    }
  }
  // Open counter in front of Jeff
  grid[3][10] = 'shop_counter';

  // Clinic house (cols 2..5, rows 1..3)
  for (let y = 1; y <= 3; y++) {
    for (let x = 2; x <= 5; x++) {
      grid[y][x] = 'house_wall';
    }
  }

  // Village Square Fountain in center (cols 9..10, rows 7..8)
  grid[7][9] = 'fountain';
  grid[7][10] = 'fountain';
  grid[8][9] = 'fountain';
  grid[8][10] = 'fountain';

  return { id: 'village', name: 'Vila Mineral', tiles: grid };
}

function buildLakeMap(): ZoneMap {
  const grid: TileKind[][] = Array.from({ length: MAP_ROWS }, () =>
    Array.from({ length: MAP_COLS }, () => 'grass' as TileKind)
  );

  for (let x = 0; x < MAP_COLS; x++) {
    grid[0][x] = 'tree';
    grid[MAP_ROWS - 1][x] = 'tree';
  }
  for (let y = 0; y < MAP_ROWS; y++) {
    grid[y][0] = 'tree';
    grid[y][MAP_COLS - 1] = 'tree';
  }

  // South-West Portal back to Farm (row 13, cols 4..5)
  grid[MAP_ROWS - 1][4] = 'portal_farm';
  grid[MAP_ROWS - 1][5] = 'portal_farm';

  // South-East Portal back to Village (row 13, cols 14..15)
  grid[MAP_ROWS - 1][14] = 'portal_village';
  grid[MAP_ROWS - 1][15] = 'portal_village';

  // Paths connecting portals and scenic overlooks
  for (let y = 6; y <= 12; y++) {
    grid[y][4] = 'path';
    grid[y][5] = 'path';
    grid[y][14] = 'path';
    grid[y][15] = 'path';
  }
  for (let x = 4; x <= 15; x++) {
    grid[6][x] = 'path';
    grid[7][x] = 'path';
  }

  // Mountain Lake (cols 6..13, rows 1..5)
  for (let y = 1; y <= 5; y++) {
    for (let x = 6; x <= 13; x++) {
      grid[y][x] = 'water';
    }
  }
  // Wooden fishing pier extending into lake at col 9..10, row 5
  grid[5][9] = 'path';
  grid[5][10] = 'path';

  // Steaming Hot Spring (Fonte Termal) at cols 2..4, rows 2..4
  for (let y = 2; y <= 4; y++) {
    for (let x = 2; x <= 4; x++) {
      grid[y][x] = 'hotspring';
    }
  }
  grid[5][3] = 'path';
  grid[5][4] = 'path';

  return { id: 'lake', name: 'Bosque & Lago', tiles: grid };
}

export const ZONE_MAPS: Record<ZoneId, ZoneMap> = {
  farm: buildFarmMap(),
  village: buildVillageMap(),
  lake: buildLakeMap(),
};

export function isSolidTile(tile: TileKind): boolean {
  return (
    tile === 'tree' ||
    tile === 'water' ||
    tile === 'hotspring' ||
    tile === 'house_wall' ||
    tile === 'house_door' ||
    tile === 'barn_wall' ||
    tile === 'coop_wall' ||
    tile === 'shop_wall' ||
    tile === 'shop_counter' ||
    tile === 'shipping_bin' ||
    tile === 'fence' ||
    tile === 'fountain'
  );
}
