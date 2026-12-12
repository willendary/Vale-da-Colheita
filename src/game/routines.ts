import type { InteriorId, Season, VillagerId, Weather, ZoneId } from './types';

/**
 * v0.3.0 — Rotinas dos moradores e horários das lojas.
 *
 * Lógica pura (sem estado novo no save): a posição de cada NPC é derivada de
 * dia da semana, hora, clima, estação e festival. Assim o save antigo continua
 * válido e conversa/presente/missões funcionam onde o NPC estiver.
 *
 * Convenção de dias (a mesma do HUD): dia 1 = segunda … dia 7 = domingo,
 * repetindo a cada 7 dias dentro da estação de 30 dias.
 */

export const WEEKDAY_NAMES_PT = [
  'Segunda',
  'Terça',
  'Quarta',
  'Quinta',
  'Sexta',
  'Sábado',
  'Domingo',
] as const;

/** 0 = segunda … 6 = domingo. */
export function weekdayIndex(day: number): number {
  return (((day - 1) % 7) + 7) % 7;
}

export function formatMinutes(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

// ---------------------------------------------------------------------------
// Lojas: horário de funcionamento e dia de folga semanal
// ---------------------------------------------------------------------------

export type ShopId = 'armazem' | 'forja' | 'carpintaria' | 'biblioteca';

export interface ShopDef {
  id: ShopId;
  name: string;
  ownerId: VillagerId;
  ownerName: string;
  openMinutes: number;
  closeMinutes: number;
  /** 0 = segunda … 6 = domingo */
  closedWeekday: number;
}

export const SHOPS: Record<ShopId, ShopDef> = {
  armazem: {
    id: 'armazem',
    name: 'Armazém do Jorge',
    ownerId: 'jeff',
    ownerName: 'Jorge',
    openMinutes: 9 * 60,
    closeMinutes: 17 * 60,
    closedWeekday: 6, // domingo
  },
  forja: {
    id: 'forja',
    name: 'Forja do Firmino',
    ownerId: 'saibara',
    ownerName: 'Firmino',
    openMinutes: 8 * 60,
    closeMinutes: 17 * 60,
    closedWeekday: 6, // domingo
  },
  carpintaria: {
    id: 'carpintaria',
    name: 'Carpintaria do Otávio',
    ownerId: 'gotz',
    ownerName: 'Otávio',
    openMinutes: 8 * 60,
    closeMinutes: 18 * 60,
    closedWeekday: 6, // domingo
  },
  biblioteca: {
    id: 'biblioteca',
    name: 'Biblioteca & Museu da Marina',
    ownerId: 'mary',
    ownerName: 'Marina',
    openMinutes: 9 * 60,
    closeMinutes: 18 * 60,
    closedWeekday: 0, // segunda
  },
};

export const SHOP_LIST: ShopDef[] = [SHOPS.armazem, SHOPS.forja, SHOPS.carpintaria, SHOPS.biblioteca];

export function shopHoursLabel(shop: ShopDef): string {
  const days =
    shop.closedWeekday === 6
      ? 'Seg–Sáb'
      : shop.closedWeekday === 0
        ? 'Ter–Dom'
        : `Fecha ${WEEKDAY_NAMES_PT[shop.closedWeekday]}`;
  return `${days} ${formatMinutes(shop.openMinutes)}–${formatMinutes(shop.closeMinutes)} · Folga: ${WEEKDAY_NAMES_PT[shop.closedWeekday]}`;
}

export interface ShopStatus {
  open: boolean;
  reason?: string;
  label: string;
}

export function getShopStatus(shopId: ShopId, day: number, minutes: number): ShopStatus {
  const shop = SHOPS[shopId];
  const label = shopHoursLabel(shop);
  if (weekdayIndex(day) === shop.closedWeekday) {
    return {
      open: false,
      label,
      reason: `${shop.name} está de folga hoje (${WEEKDAY_NAMES_PT[shop.closedWeekday]}). Horário: ${label}.`,
    };
  }
  if (minutes < shop.openMinutes) {
    return {
      open: false,
      label,
      reason: `${shop.name} ainda não abriu. ${shop.ownerName} atende a partir das ${formatMinutes(shop.openMinutes)} (${label}).`,
    };
  }
  if (minutes >= shop.closeMinutes) {
    return {
      open: false,
      label,
      reason: `${shop.name} já fechou por hoje. Horário: ${label}.`,
    };
  }
  return { open: true, label };
}

// ---------------------------------------------------------------------------
// Rotinas dos moradores
// ---------------------------------------------------------------------------

export interface RoutineStop {
  /** Minuto do dia em que o morador chega a este ponto (360 = 06:00). */
  from: number;
  zone: ZoneId;
  x: number;
  y: number;
  /** O que ele está fazendo ali (mostrado no diário/inspetor). */
  activity: string;
}

export interface RoutineContext {
  day: number;
  minutes: number;
  weather: Weather;
  season: Season;
  isFestivalDay?: boolean;
}

export interface VillagerRoutineLocation {
  zone: ZoneId;
  x: number;
  y: number;
  activity: string;
  /** true enquanto desliza entre dois pontos da mesma zona. */
  moving: boolean;
  /** v0.3.1: interior onde o morador está (null/ausente = ao ar livre). */
  interior?: InteriorId | null;
}

const stop = (
  from: number,
  zone: ZoneId,
  x: number,
  y: number,
  activity: string
): RoutineStop => ({ from, zone, x, y, activity });

/** Dia útil comum (seg–sáb, sem chuva forte). */
const WEEKDAY_ROUTINES: Record<VillagerId, RoutineStop[]> = {
  popuri: [
    stop(360, 'village', 13.5, 10.2, 'na Praça, alimentando os passarinhos'),
    stop(540, 'orchard', 13.2, 11.2, 'no Pomar, cuidando das aves e frutas'),
    stop(780, 'village', 12, 11, 'na Praça, perto da Fonte'),
    stop(960, 'lake', 12.2, 11.2, 'passeando pelo Bosque & Lago'),
    stop(1140, 'village', 14, 13.6, 'na Praça, vendo o entardecer na Fonte'),
    stop(1260, 'village', 9, 9.2, 'em casa, na Vila'),
  ],
  elli: [
    stop(360, 'village', 4.6, 5.6, 'abrindo a Clínica'),
    stop(540, 'village', 4.6, 5.6, 'atendendo na Clínica'),
    stop(780, 'village', 13.2, 9.2, 'almoçando na Praça'),
    stop(840, 'village', 4.6, 5.6, 'atendendo na Clínica'),
    stop(1080, 'village', 14.2, 14.2, 'caminhando na Praça'),
    stop(1200, 'village', 5.4, 5.6, 'em casa, ao lado da Clínica'),
  ],
  karen: [
    stop(360, 'lake', 13, 12, 'contemplando o Lago da Montanha'),
    stop(600, 'beach', 14.2, 11.2, 'na Praia, perto do píer'),
    stop(840, 'village', 17.4, 10.2, 'na Praça da Vila'),
    stop(1020, 'lake', 15.2, 10.6, 'no Lago, vendo o pôr do sol'),
    stop(1200, 'village', 19, 5.6, 'na Pousada, conversando'),
  ],
  jeff: [
    stop(360, 'village', 12, 5.5, 'arrumando o Armazém antes de abrir'),
    stop(540, 'village', 12, 5.5, 'atendendo no Armazém (09:00–17:00)'),
    stop(1050, 'village', 15.2, 9.2, 'na Praça, depois de fechar o Armazém'),
    stop(1140, 'village', 18.2, 5.6, 'jantando na Pousada'),
    stop(1260, 'village', 11, 5.5, 'em casa, nos fundos do Armazém'),
  ],
  zack: [
    stop(360, 'lake', 21, 13, 'no Bosque & Lago, preparando a coleta'),
    stop(480, 'farm', 8.6, 6.2, 'na Fazenda, conferindo a Caixa de Envio'),
    stop(660, 'village', 10.2, 12.2, 'na Praça, entregando encomendas'),
    stop(900, 'beach', 17.2, 10.2, 'na Praia, recolhendo garrafas e conchas'),
    stop(1080, 'village', 20.2, 5.6, 'na Pousada, descansando'),
    stop(1260, 'lake', 21, 13, 'em casa, no Bosque & Lago'),
  ],
  saibara: [
    stop(360, 'village', 28, 5.6, 'acendendo a fornalha da Forja'),
    stop(480, 'village', 28, 5.6, 'trabalhando na Forja (08:00–17:00)'),
    stop(1050, 'village', 20.4, 13.2, 'na Praça, esfriando a cabeça'),
    stop(1200, 'village', 27.2, 5.6, 'em casa, ao lado da Forja'),
  ],
  kai: [
    stop(360, 'beach', 24, 7.6, 'preparando a barraca na Praia'),
    stop(660, 'beach', 16.6, 11.2, 'no píer da Praia, pescando o almoço'),
    stop(900, 'village', 16.2, 9.2, 'na Praça, comprando ingredientes'),
    stop(1020, 'beach', 24, 7.6, 'servindo na barraca da Praia'),
    stop(1200, 'village', 19.6, 5.6, 'na Pousada, trocando receitas'),
  ],
  ann: [
    stop(360, 'village', 19, 6.2, 'preparando o café da Pousada'),
    stop(540, 'village', 12.6, 7.2, 'na feirinha da Praça, comprando ingredientes'),
    stop(660, 'village', 19, 6.2, 'cozinhando na Pousada'),
    stop(900, 'orchard', 16.2, 10.2, 'no Pomar, colhendo frutas para as tortas'),
    stop(1020, 'village', 19, 6.2, 'servindo o jantar na Pousada'),
    stop(1200, 'village', 15.2, 14.4, 'na Praça, perto da Fonte'),
  ],
  gotz: [
    stop(360, 'orchard', 24.4, 6.8, 'serrando madeira na Carpintaria'),
    stop(480, 'orchard', 24.6, 6.6, 'atendendo na Carpintaria (08:00–18:00)'),
    stop(1080, 'village', 21.2, 12.2, 'na Praça, conversando com os vizinhos'),
    stop(1200, 'orchard', 24.4, 6.8, 'em casa, na Cabana do Pomar'),
  ],
  mary: [
    stop(360, 'village', 6.2, 17.2, 'organizando a Biblioteca antes de abrir'),
    stop(540, 'village', 6.2, 17.2, 'na Biblioteca & Museu (09:00–18:00)'),
    stop(1110, 'village', 11.2, 14.2, 'lendo na Praça, perto da Fonte'),
    stop(1230, 'village', 6.2, 17.2, 'em casa, ao lado da Biblioteca'),
  ],
};

/** Domingo (folga de armazém/forja/carpintaria) e segunda da Marina. */
const DAY_OFF_ROUTINES: Partial<Record<VillagerId, RoutineStop[]>> = {
  popuri: [
    stop(360, 'village', 13.5, 10.2, 'na Praça, alimentando os passarinhos'),
    stop(600, 'beach', 12.2, 9.2, 'na Praia, catando conchas'),
    stop(900, 'village', 12, 11, 'na Praça, perto da Fonte'),
    stop(1140, 'lake', 12.2, 11.2, 'passeando pelo Bosque & Lago'),
    stop(1260, 'village', 9, 9.2, 'em casa, na Vila'),
  ],
  elli: [
    stop(360, 'village', 5.4, 5.6, 'em casa, ao lado da Clínica (folga)'),
    stop(600, 'lake', 11.2, 11.2, 'no Bosque & Lago, perto da Fonte Cristalina'),
    stop(900, 'village', 14.2, 14.2, 'na Praça, tomando chimarrão'),
    stop(1140, 'village', 19, 5.6, 'visitando a Pousada'),
    stop(1260, 'village', 5.4, 5.6, 'em casa, ao lado da Clínica'),
  ],
  jeff: [
    stop(360, 'village', 11, 5.5, 'em casa, nos fundos do Armazém (folga)'),
    stop(600, 'village', 15.2, 9.2, 'na Praça, sem pressa nenhuma'),
    stop(900, 'lake', 17.2, 11.2, 'pescando no Bosque & Lago'),
    stop(1140, 'village', 18.2, 5.6, 'jantando na Pousada'),
    stop(1260, 'village', 11, 5.5, 'em casa, nos fundos do Armazém'),
  ],
  saibara: [
    stop(360, 'village', 27.2, 5.6, 'em casa, ao lado da Forja (folga)'),
    stop(540, 'lake', 15.2, 10.6, 'pescando no Lago da Montanha'),
    stop(900, 'village', 20.4, 13.2, 'na Praça, jogando conversa fora'),
    stop(1140, 'village', 19.6, 5.6, 'na Pousada, provando a sopa da Ana Clara'),
    stop(1260, 'village', 27.2, 5.6, 'em casa, ao lado da Forja'),
  ],
  gotz: [
    stop(360, 'orchard', 24.4, 6.8, 'em casa, na Cabana do Pomar (folga)'),
    stop(600, 'village', 21.2, 12.2, 'na Praça da Vila'),
    stop(900, 'lake', 19.2, 11.2, 'caminhando pelo Bosque & Lago'),
    stop(1140, 'village', 20.2, 5.6, 'na Pousada, descansando'),
    stop(1260, 'orchard', 24.4, 6.8, 'em casa, na Cabana do Pomar'),
  ],
  mary: [
    stop(360, 'village', 6.2, 17.2, 'em casa, ao lado da Biblioteca (folga)'),
    stop(600, 'village', 11.2, 14.2, 'lendo na Praça, perto da Fonte'),
    stop(900, 'lake', 12.2, 11.2, 'no Bosque & Lago, catalogando plantas'),
    stop(1140, 'village', 15.2, 14.4, 'na Praça, vendo o entardecer'),
    stop(1230, 'village', 6.2, 17.2, 'em casa, ao lado da Biblioteca'),
  ],
};

/** Chuva/neve: quem pode se abriga (pousada, biblioteca, local de trabalho). */
const RAIN_ROUTINES: Partial<Record<VillagerId, RoutineStop[]>> = {
  popuri: [
    stop(360, 'village', 19, 5.6, 'se abrigando da chuva na Pousada'),
    stop(780, 'village', 12.6, 9.2, 'na Praça, de capa de chuva, vendo a Fonte'),
    stop(1020, 'village', 19, 5.6, 'se abrigando da chuva na Pousada'),
    stop(1260, 'village', 9, 9.2, 'em casa, na Vila'),
  ],
  karen: [
    stop(360, 'village', 19.6, 5.6, 'se abrigando da chuva na Pousada'),
    stop(780, 'lake', 13, 12, 'no Lago, curtindo a chuva de capa'),
    stop(1080, 'village', 19, 5.6, 'na Pousada, tomando sopa quente'),
  ],
  zack: [
    stop(360, 'lake', 21, 13, 'em casa, no Bosque & Lago, esperando a chuva passar'),
    stop(660, 'village', 20.2, 5.6, 'se abrigando da chuva na Pousada'),
    stop(1020, 'village', 10.2, 12.2, 'na Praça, fazendo a coleta de capa'),
    stop(1260, 'lake', 21, 13, 'em casa, no Bosque & Lago'),
  ],
  kai: [
    stop(360, 'village', 19.6, 5.6, 'na Pousada — barraca da Praia fechada pela chuva'),
    stop(900, 'village', 16.2, 9.2, 'na Praça, de capa de chuva'),
    stop(1080, 'village', 19.6, 5.6, 'na Pousada, trocando receitas'),
  ],
  ann: [
    stop(360, 'village', 19, 6.2, 'cozinhando na Pousada (dia de sopa!)'),
    stop(900, 'village', 12.6, 7.2, 'na Praça, comprando ingredientes de capa'),
    stop(1020, 'village', 19, 6.2, 'servindo o jantar na Pousada'),
  ],
};

/** Pontos ao redor da Fonte da Praça em dia de festival (09:00–18:00). */
const FESTIVAL_SPOTS: Array<{ x: number; y: number }> = [
  { x: 12.4, y: 10.2 },
  { x: 13.8, y: 9.4 },
  { x: 18.6, y: 9.6 },
  { x: 19.6, y: 11.4 },
  { x: 12.2, y: 13.4 },
  { x: 19.4, y: 13.6 },
  { x: 14.2, y: 14.6 },
  { x: 17.8, y: 14.4 },
  { x: 10.6, y: 11.6 },
  { x: 21.2, y: 11.8 },
];

const VILLAGER_ORDER: VillagerId[] = [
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

/** Minutos de deslize suave antes de chegar ao próximo ponto da mesma zona. */
export const ROUTINE_TRAVEL_MINUTES = 30;

function pickRoutine(vid: VillagerId, ctx: RoutineContext): RoutineStop[] {
  const wd = weekdayIndex(ctx.day);
  const isDayOff =
    (wd === 6 && DAY_OFF_ROUTINES[vid] !== undefined) ||
    (vid === 'mary' && wd === 0);
  const raining = ctx.weather === 'chuvoso' || ctx.weather === 'nevando';
  if (raining && RAIN_ROUTINES[vid] && !isDayOff) return RAIN_ROUTINES[vid]!;
  if (isDayOff) return DAY_OFF_ROUTINES[vid]!;
  // Caio no inverno troca a praia pela vila no meio do dia.
  if (vid === 'kai' && ctx.season === 'inverno') {
    return [
      stop(360, 'beach', 24, 7.6, 'conferindo a barraca na Praia (inverno)'),
      stop(600, 'village', 16.2, 9.2, 'na Praça — praia fria demais no inverno'),
      stop(900, 'village', 19.6, 5.6, 'ajudando na cozinha da Pousada'),
      stop(1140, 'beach', 24, 7.6, 'fechando a barraca na Praia'),
      stop(1260, 'village', 19.6, 5.6, 'na Pousada, trocando receitas'),
    ];
  }
  return WEEKDAY_ROUTINES[vid];
}

export function getVillagerRoutineLocation(
  vid: VillagerId,
  ctx: RoutineContext
): VillagerRoutineLocation {
  if (ctx.isFestivalDay && ctx.minutes >= 540 && ctx.minutes < 1080) {
    const spot = FESTIVAL_SPOTS[VILLAGER_ORDER.indexOf(vid) % FESTIVAL_SPOTS.length];
    return {
      zone: 'village',
      x: spot.x,
      y: spot.y,
      activity: 'na Praça, curtindo o festival',
      moving: false,
    };
  }

  const stops = pickRoutine(vid, ctx);
  let current = stops[0];
  let next: RoutineStop | null = null;
  for (let i = 0; i < stops.length; i++) {
    if (ctx.minutes >= stops[i].from) {
      current = stops[i];
      next = stops[i + 1] ?? null;
    } else {
      next = stops[i];
      break;
    }
  }

  // Deslize suave dentro da mesma zona nos minutos finais antes do próximo
  // ponto: o NPC "caminha" até lá em vez de teleportar. Entre zonas a troca
  // acontece no horário marcado (como nos clássicos do gênero).
  if (
    next &&
    next.zone === current.zone &&
    next.from - ctx.minutes <= ROUTINE_TRAVEL_MINUTES &&
    ctx.minutes < next.from
  ) {
    const t = 1 - (next.from - ctx.minutes) / ROUTINE_TRAVEL_MINUTES;
    const eased = t * t * (3 - 2 * t);
    return {
      zone: current.zone,
      x: current.x + (next.x - current.x) * eased,
      y: current.y + (next.y - current.y) * eased,
      activity: `a caminho: ${next.activity}`,
      moving: eased > 0.02 && eased < 0.98,
    };
  }

  return { zone: current.zone, x: current.x, y: current.y, activity: current.activity, moving: false };
}

/** Resumo curto da rotina para o diário (aba Vila). */
export function routineSummary(vid: VillagerId): string {
  switch (vid) {
    case 'popuri':
      return 'Manhã no Pomar, tarde no Lago e entardecer na Praça. Domingo: Praia.';
    case 'elli':
      return 'Clínica de manhã e à tarde, almoço na Praça. Domingo de folga: Lago e Praça.';
    case 'karen':
      return 'Lago de manhã, Praia no fim da manhã, Praça à tarde e pôr do sol no Lago.';
    case 'jeff':
      return 'Armazém Seg–Sáb 09:00–17:00. Domingo de folga: Praça e pescaria no Lago.';
    case 'zack':
      return 'Passa na Fazenda de manhã, Praça no almoço, Praia à tarde e Pousada à noite.';
    case 'saibara':
      return 'Forja Seg–Sáb 08:00–17:00. Domingo de folga: pescaria no Lago e Praça.';
    case 'kai':
      return 'Barraca na Praia, píer no almoço e Praça à tarde. Chuva/inverno: Pousada.';
    case 'ann':
      return 'Pousada de manhã, feirinha na Praça, Pomar à tarde e jantar na Pousada.';
    case 'gotz':
      return 'Carpintaria no Pomar Seg–Sáb 08:00–18:00. Domingo de folga: Praça e Lago.';
    case 'mary':
      return 'Biblioteca & Museu Ter–Dom 09:00–18:00. Segunda de folga: Praça e Lago.';
  }
}
