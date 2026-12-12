import type { ItemCategory, Season, VillagerId } from './types';

// Calendário de festivais do Vale do Rio Claro (v0.2.0).
// Três datas por estação, cada uma com atividade, anfitrião e recompensa
// próprios — no lugar do festival genérico único no dia 14.
export interface FestivalDef {
  id: string;
  season: Season;
  day: number; // 1..30
  name: string;
  description: string;
  activity: string;
  hostId: VillagerId | 'thomas';
  hostName: string;
  hostLine: string;
  /** Categorias de item que os jurados valorizam nesta festa. */
  preferredCategories: ItemCategory[];
  offeringHint: string;
  baseRewardGold: number;
  friendshipReward: number;
  /** A primeira vitória em qualquer festival concede o Fruto da Terra. */
  grantsPowerBerry: boolean;
}

export const FESTIVALS: FestivalDef[] = [
  // ---- Primavera ----
  {
    id: 'festa_semente_crioula',
    season: 'primavera',
    day: 7,
    name: 'Festa da Semente Crioula',
    description:
      'A cooperativa abre o banco de sementes do vale: cada família traz uma semente antiga para trocar e contar sua história.',
    activity: 'Troca de sementes e roda de histórias na praça',
    hostId: 'mary',
    hostName: 'Marina (Biblioteca)',
    hostLine:
      '“Seu avô guardava as sementes mais antigas do vale, sabia? Traga uma colheita ou semente e conte de onde ela veio!”',
    preferredCategories: ['seed', 'crop'],
    offeringHint: 'Sementes e colheitas da primavera valem o dobro para os jurados.',
    baseRewardGold: 300,
    friendshipReward: 12,
    grantsPowerBerry: false,
  },
  {
    id: 'festival_das_flores',
    season: 'primavera',
    day: 14,
    name: 'Festival das Flores',
    description: 'A praça se enche de pétalas e boa sorte para a colheita do ano.',
    activity: 'Concurso da colheita mais bonita da primavera',
    hostId: 'popuri',
    hostName: 'Flora (Criadora de Aves)',
    hostLine:
      '“Olha quantas pétalas dançando na praça! Apresente sua colheita mais bonita e encante todo mundo!”',
    preferredCategories: ['crop', 'fruit', 'forage'],
    offeringHint: 'Colheitas, frutas e flores colhidas são as favoritas.',
    baseRewardGold: 450,
    friendshipReward: 15,
    grantsPowerBerry: true,
  },
  {
    id: 'feira_cooperativa_primavera',
    season: 'primavera',
    day: 24,
    name: 'Feira da Cooperativa',
    description:
      'A banca da cooperativa reabre na praça: produtos da fazenda vendidos direto para a vila, sem atravessador.',
    activity: 'Feira de produtos artesanais e da fazenda',
    hostId: 'jeff',
    hostName: 'Jorge (Armazém)',
    hostLine:
      '“Feira boa é feira com produto da terra! Traga algo artesanal ou da sua lavoura e veja a banca encher.”',
    preferredCategories: ['artisan', 'animal', 'crop'],
    offeringHint: 'Produtos artesanais e de origem animal rendem mais.',
    baseRewardGold: 400,
    friendshipReward: 12,
    grantsPowerBerry: false,
  },
  // ---- Verão ----
  {
    id: 'festa_do_rio',
    season: 'verao',
    day: 8,
    name: 'Festa do Rio Claro',
    description:
      'Mutirão de limpeza das margens, corrida de barquinhos de papel e peixe na brasa na Praia do Rio Claro.',
    activity: 'Concurso de pesca e peixe na brasa',
    hostId: 'kai',
    hostName: 'Caio (Barraca da Praia)',
    hostLine:
      '“Hoje o rio é o anfitrião! Traga um peixe caprichado que eu ponho na brasa na hora.”',
    preferredCategories: ['fish'],
    offeringHint: 'Peixes são o prato principal: valem o dobro.',
    baseRewardGold: 400,
    friendshipReward: 12,
    grantsPowerBerry: false,
  },
  {
    id: 'noite_das_lanternas',
    season: 'verao',
    day: 18,
    name: 'Noite das Lanternas',
    description:
      'Lanternas de papel descem o rio com pedidos escritos à mão, e a praça vira um céu de luzinhas.',
    activity: 'Lanternas no rio e concurso de doces de verão',
    hostId: 'ann',
    hostName: 'Ana Clara (Pousada)',
    hostLine:
      '“Escrevi meu pedido na lanterna e preparei docinhos para a praça. Traga um prato ou fruta de verão!”',
    preferredCategories: ['dish', 'fruit'],
    offeringHint: 'Pratos e frutas de verão encantam os jurados.',
    baseRewardGold: 450,
    friendshipReward: 15,
    grantsPowerBerry: true,
  },
  {
    id: 'feira_de_verao',
    season: 'verao',
    day: 27,
    name: 'Feira de Verão da Cooperativa',
    description: 'A feira mais quente do ano: sucos, melancias geladas e a banca da cooperativa lotada.',
    activity: 'Feira de verão com degustação',
    hostId: 'karen',
    hostName: 'Camila',
    hostLine:
      '“Calor desses pede fruta gelada e boa companhia. Mostra aí o melhor da sua fazenda!”',
    preferredCategories: ['fruit', 'crop', 'dish'],
    offeringHint: 'Frutas e colheitas de verão são as estrelas.',
    baseRewardGold: 400,
    friendshipReward: 12,
    grantsPowerBerry: false,
  },
  // ---- Outono ----
  {
    id: 'festa_da_colheita',
    season: 'outono',
    day: 6,
    name: 'Festa da Colheita',
    description: 'Todos celebram os frutos da terra com sopas aromáticas na praça.',
    activity: 'Concurso da maior e melhor colheita do outono',
    hostId: 'thomas',
    hostName: 'Prefeito Heitor',
    hostLine:
      '“Viva a colheita do Vale do Rio Claro! Apresente o melhor produto da sua fazenda, vizinho!”',
    preferredCategories: ['crop', 'fruit'],
    offeringHint: 'Colheitas de outono (abóbora, batata-doce...) valem o dobro.',
    baseRewardGold: 500,
    friendshipReward: 15,
    grantsPowerBerry: true,
  },
  {
    id: 'concurso_de_sopas',
    season: 'outono',
    day: 16,
    name: 'Concurso de Sopas da Pousada',
    description: 'A Ana Clara julga as sopas da vila com colher de pau e coração mole.',
    activity: 'Concurso culinário de sopas e ensopados',
    hostId: 'ann',
    hostName: 'Ana Clara (Pousada)',
    hostLine:
      '“Sopa boa abraça por dentro! Traga um prato caprichado e dispute a colher de ouro.”',
    preferredCategories: ['dish'],
    offeringHint: 'Pratos cozinhados são obrigatórios para brilhar.',
    baseRewardGold: 450,
    friendshipReward: 12,
    grantsPowerBerry: false,
  },
  {
    id: 'dia_da_gratidao',
    season: 'outono',
    day: 25,
    name: 'Dia da Gratidão',
    description:
      'A vila agradece o ano com uma mesa comprida na praça: cada um traz um prato e uma história boa.',
    activity: 'Mesa comunitária e troca de presentes',
    hostId: 'elli',
    hostName: 'Helena (Clínica)',
    hostLine:
      '“Gratidão também alimenta. Traga um prato ou produto para a mesa comprida da praça.”',
    preferredCategories: ['dish', 'artisan', 'animal'],
    offeringHint: 'Pratos e produtos artesanais aquecem a mesa.',
    baseRewardGold: 400,
    friendshipReward: 18,
    grantsPowerBerry: false,
  },
  // ---- Inverno ----
  {
    id: 'festa_junina',
    season: 'inverno',
    day: 9,
    name: 'Festa Junina do Vale',
    description:
      'Bandeirinhas na praça, quadrilha, fogueira, pipoca, canjica e quentão sem álcool para espantar o frio.',
    activity: 'Quadrilha, fogueira e comidas de milho',
    hostId: 'gotz',
    hostName: 'Otávio (Carpinteiro)',
    hostLine:
      '“Arraiá bom tem fogueira acesa e milho na brasa! Traga colheita ou prato junino e entra na quadrilha!”',
    preferredCategories: ['crop', 'dish'],
    offeringHint: 'Milho e pratos juninos valem o dobro.',
    baseRewardGold: 500,
    friendshipReward: 15,
    grantsPowerBerry: true,
  },
  {
    id: 'festival_da_geada',
    season: 'inverno',
    day: 19,
    name: 'Festival da Geada',
    description: 'Bonecos de neve, chocolate quente e a flor de neve mais bonita do vale.',
    activity: 'Concurso de boneco de neve e produtos de inverno',
    hostId: 'popuri',
    hostName: 'Flora (Criadora de Aves)',
    hostLine:
      '“Fiz um boneco de neve parecido com uma galinha! Traga algo da fazenda para aquecer a festa.”',
    preferredCategories: ['animal', 'artisan', 'forage'],
    offeringHint: 'Produtos de animais, artesanais e achados do bosque brilham.',
    baseRewardGold: 400,
    friendshipReward: 12,
    grantsPowerBerry: false,
  },
  {
    id: 'noite_das_historias',
    season: 'inverno',
    day: 28,
    name: 'Noite das Histórias',
    description:
      'Ao redor da fogueira da biblioteca, os mais velhos contam como a cooperativa nasceu — e o que o caderno do seu avô guardava.',
    activity: 'Contação de histórias e chá de mel',
    hostId: 'mary',
    hostName: 'Marina (Biblioteca)',
    hostLine:
      '“Hoje a gente lê o arquivo da vila em voz alta. Traga um prato ou produto artesanal e sente perto do fogo.”',
    preferredCategories: ['dish', 'artisan'],
    offeringHint: 'Pratos e produtos artesanais acompanham as histórias.',
    baseRewardGold: 400,
    friendshipReward: 15,
    grantsPowerBerry: false,
  },
];

export function getFestivalOn(season: Season, day: number): FestivalDef | null {
  return FESTIVALS.find((f) => f.season === season && f.day === day) ?? null;
}

export function getFestivalsInSeason(season: Season): FestivalDef[] {
  return FESTIVALS.filter((f) => f.season === season).sort((a, b) => a.day - b.day);
}

export function getNextFestival(
  season: Season,
  day: number
): { festival: FestivalDef; daysUntil: number } | null {
  const order: Season[] = ['primavera', 'verao', 'outono', 'inverno'];
  const startIdx = order.indexOf(season);
  for (let offset = 0; offset < 4; offset += 1) {
    const s = order[(startIdx + offset) % 4];
    for (const f of getFestivalsInSeason(s)) {
      const daysUntil = offset * 30 + (f.day - day);
      if (daysUntil >= 0) return { festival: f, daysUntil };
    }
  }
  return null;
}

export function festivalKey(festival: FestivalDef, year: number): string {
  return `${festival.id}_${year}`;
}
