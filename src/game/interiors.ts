import { getShopStatus, getVillagerRoutineLocation, type ShopId } from './routines';
import type { Direction, InteriorId, Season, VillagerId, Weather, ZoneId } from './types';

/**
 * v0.3.1 — Interiores caminháveis.
 *
 * Cada prédio principal vira um lugar de verdade: mapa próprio (grade de
 * caracteres), porta de entrada/saída, colisão, móveis interativos e NPCs
 * presentes conforme a rotina (lojista atrás do balcão no horário, hóspedes
 * na pousada em dia de chuva, cônjuge em casa à noite...).
 *
 * O estado salvo é só `world.interior` + `world.interiorReturn` (opcionais):
 * saves antigos abrem do lado de fora, como antes.
 *
 * Legenda da grade:
 *  # parede · . piso · R tapete (anda) · D porta de saída (anda = sai)
 *  C balcão · B cama · T mesa · K fogão/cozinha · V TV · S prateleira
 *  X escrivania/diário · O sofá · P planta · F fornalha/bigorna
 *  L estante de livros · M vitrine do museu · W bancada de trabalho
 *  N leito da clínica · A caixas/barris · G cama de hóspede · H cadeira
 */

export interface InteriorDef {
  id: InteriorId;
  name: string;
  subtitle: string;
  /** Zona externa onde fica a porta. */
  zone: ZoneId;
  /** Tile da porta/balcão do lado de fora. */
  doorTile: { tx: number; ty: number };
  /** Onde o jogador aparece ao sair. */
  exitSpawn: { x: number; y: number; dir: Direction };
  /** Onde o jogador aparece ao entrar (perto da porta, olhando p/ dentro). */
  entry: { x: number; y: number; dir: Direction };
  grid: string[];
  floorColor: string;
  floorAltColor: string;
  wallColor: string;
  accentColor: string;
  hostId?: VillagerId;
  hostSpot?: { x: number; y: number };
  guestSpots: Array<{ x: number; y: number }>;
  shopId?: ShopId;
  /** Horário próprio (prédios que não são loja). */
  openMinutes?: number;
  closeMinutes?: number;
  closedReason?: string;
}

const GUEST_SPOTS = [
  { x: 3, y: 6 },
  { x: 10, y: 6 },
  { x: 3, y: 4 },
  { x: 10, y: 4 },
  { x: 5, y: 7 },
  { x: 8, y: 7 },
];

export const INTERIORS: Record<InteriorId, InteriorDef> = {
  casa_fazenda: {
    id: 'casa_fazenda',
    name: 'Casa da Fazenda',
    subtitle: 'TV · Cozinha · Diário · Dormir',
    zone: 'farm',
    doorTile: { tx: 5, ty: 4 },
    exitSpawn: { x: 5, y: 5.5, dir: 'down' },
    entry: { x: 7, y: 8, dir: 'up' },
    grid: [
      '##############',
      '#BB...TT..KKV#',
      '#BB...TT.....#',
      '#.....RR..SS.#',
      '#O....RR.....#',
      '#O....RR..XX.#',
      '#............#',
      '#..P......P..#',
      '#......RR....#',
      '#######D######',
    ],
    floorColor: '#c98e5a',
    floorAltColor: '#bd814e',
    wallColor: '#f2dfba',
    accentColor: '#b8482f',
    guestSpots: GUEST_SPOTS,
  },
  armazem: {
    id: 'armazem',
    name: 'Armazém do Jorge',
    subtitle: 'Sementes · Insumos · Aliança do Vale',
    zone: 'village',
    doorTile: { tx: 12, ty: 4 },
    exitSpawn: { x: 12, y: 5.5, dir: 'down' },
    entry: { x: 7, y: 8, dir: 'up' },
    grid: [
      '##############',
      '#SSS.SSS.SSS.#',
      '#............#',
      '#....CCCC....#',
      '#............#',
      '#AA...RR...AA#',
      '#AA...RR...AA#',
      '#.....RR..P..#',
      '#............#',
      '#######D######',
    ],
    floorColor: '#d9b078',
    floorAltColor: '#cda468',
    wallColor: '#f7e9cc',
    accentColor: '#3e7d3a',
    hostId: 'jeff',
    hostSpot: { x: 7, y: 2 },
    guestSpots: GUEST_SPOTS,
    shopId: 'armazem',
  },
  forja: {
    id: 'forja',
    name: 'Forja do Firmino',
    subtitle: '5 ferramentas até Titânio Antigo',
    zone: 'village',
    doorTile: { tx: 28, ty: 4 },
    exitSpawn: { x: 28, y: 5.5, dir: 'down' },
    entry: { x: 7, y: 8, dir: 'up' },
    grid: [
      '##############',
      '#FF....SS..AA#',
      '#FF..........#',
      '#....CCCC....#',
      '#............#',
      '#W....RR...W.#',
      '#.....RR.....#',
      '#AA...RR..P..#',
      '#............#',
      '#######D######',
    ],
    floorColor: '#9a8a7a',
    floorAltColor: '#8d7d6c',
    wallColor: '#e8d8c0',
    accentColor: '#e06428',
    hostId: 'saibara',
    hostSpot: { x: 7, y: 2 },
    guestSpots: GUEST_SPOTS,
    shopId: 'forja',
  },
  biblioteca: {
    id: 'biblioteca',
    name: 'Biblioteca & Museu da Marina',
    subtitle: 'Livros · Acervo do Vale',
    zone: 'village',
    doorTile: { tx: 4, ty: 17 },
    exitSpawn: { x: 4, y: 18.5, dir: 'down' },
    entry: { x: 7, y: 8, dir: 'up' },
    grid: [
      '##############',
      '#LLL.LLL.LLL.#',
      '#............#',
      '#....CCCC....#',
      '#............#',
      '#MM...RR...MM#',
      '#.....RR.....#',
      '#TT...RR...TT#',
      '#HH........HH#',
      '#######D######',
    ],
    floorColor: '#b98a5e',
    floorAltColor: '#ac7d52',
    wallColor: '#e6eef2',
    accentColor: '#3a6ea5',
    hostId: 'mary',
    hostSpot: { x: 7, y: 2 },
    guestSpots: GUEST_SPOTS,
    shopId: 'biblioteca',
  },
  carpintaria: {
    id: 'carpintaria',
    name: 'Carpintaria do Otávio',
    subtitle: 'Obras · Estufa · Ampliações',
    zone: 'orchard',
    doorTile: { tx: 25, ty: 5 },
    exitSpawn: { x: 25, y: 6.5, dir: 'down' },
    entry: { x: 7, y: 8, dir: 'up' },
    grid: [
      '##############',
      '#WW....SS..AA#',
      '#WW..........#',
      '#....CCCC....#',
      '#............#',
      '#AA...RR...AA#',
      '#.....RR.....#',
      '#P....RR...P.#',
      '#............#',
      '#######D######',
    ],
    floorColor: '#c49a68',
    floorAltColor: '#b58c5a',
    wallColor: '#f0e2c8',
    accentColor: '#8a5a2b',
    hostId: 'gotz',
    hostSpot: { x: 7, y: 2 },
    guestSpots: GUEST_SPOTS,
    shopId: 'carpintaria',
  },
  clinica: {
    id: 'clinica',
    name: 'Clínica da Helena',
    subtitle: 'Consulta · Descanso · Cuidados',
    zone: 'village',
    doorTile: { tx: 4, ty: 4 },
    exitSpawn: { x: 4, y: 5.5, dir: 'down' },
    entry: { x: 7, y: 8, dir: 'up' },
    grid: [
      '##############',
      '#NN....SS..P.#',
      '#NN..........#',
      '#....CCCC....#',
      '#............#',
      '#NN...RR...TT#',
      '#NN...RR...HH#',
      '#.....RR.....#',
      '#............#',
      '#######D######',
    ],
    floorColor: '#d8e4e0',
    floorAltColor: '#c9d8d2',
    wallColor: '#f4fbf7',
    accentColor: '#2e9e8b',
    hostId: 'elli',
    hostSpot: { x: 7, y: 2 },
    guestSpots: GUEST_SPOTS,
    openMinutes: 7 * 60,
    closeMinutes: 19 * 60,
    closedReason: 'A Clínica da Helena atende das 07:00 às 19:00. Fora desse horário, descanse em casa!',
  },
  pousada: {
    id: 'pousada',
    name: 'Pousada da Ana Clara',
    subtitle: 'Café · Jantar · Conversa boa',
    zone: 'village',
    doorTile: { tx: 19, ty: 4 },
    exitSpawn: { x: 19, y: 5.5, dir: 'down' },
    entry: { x: 7, y: 8, dir: 'up' },
    grid: [
      '##############',
      '#GG...KK..GG.#',
      '#GG..........#',
      '#....CCCC....#',
      '#............#',
      '#TT...RR...TT#',
      '#HH...RR...HH#',
      '#TT...RR...TT#',
      '#HH...RR...HH#',
      '#######D######',
    ],
    floorColor: '#d9a86c',
    floorAltColor: '#cc9a5e',
    wallColor: '#fbeed3',
    accentColor: '#c0392b',
    hostId: 'ann',
    hostSpot: { x: 7, y: 2 },
    guestSpots: GUEST_SPOTS,
    openMinutes: 7 * 60,
    closeMinutes: 22 * 60,
    closedReason: 'A Pousada da Ana Clara recebe visitas das 07:00 às 22:00.',
  },
  barraca_praia: {
    id: 'barraca_praia',
    name: 'Barraca do Caio',
    subtitle: 'Peixe grelhado · Brisa do mar',
    zone: 'beach',
    doorTile: { tx: 24, ty: 6 },
    exitSpawn: { x: 24, y: 7.5, dir: 'down' },
    entry: { x: 7, y: 8, dir: 'up' },
    grid: [
      '##############',
      '#SS....KK..AA#',
      '#SS..........#',
      '#....CCCC....#',
      '#............#',
      '#TT...RR...TT#',
      '#HH...RR...HH#',
      '#P....RR...P.#',
      '#............#',
      '#######D######',
    ],
    floorColor: '#e8d29a',
    floorAltColor: '#dec488',
    wallColor: '#fdf3d8',
    accentColor: '#1a9e8f',
    hostId: 'kai',
    hostSpot: { x: 7, y: 2 },
    guestSpots: GUEST_SPOTS,
    openMinutes: 8 * 60,
    closeMinutes: 20 * 60,
    closedReason: 'A Barraca do Caio funciona das 08:00 às 20:00, quando o tempo ajuda.',
  },
};

export const INTERIOR_LIST: InteriorDef[] = Object.values(INTERIORS);

export function isInteriorId(value: unknown): value is InteriorId {
  return typeof value === 'string' && value in INTERIORS;
}

export function interiorCols(def: InteriorDef): number {
  return def.grid[0].length;
}

export function interiorRows(def: InteriorDef): number {
  return def.grid.length;
}

export function interiorTileAt(def: InteriorDef, tx: number, ty: number): string {
  if (ty < 0 || ty >= def.grid.length || tx < 0 || tx >= def.grid[0].length) return '#';
  return def.grid[ty][tx];
}

export function isInteriorWalkableChar(ch: string): boolean {
  return ch === '.' || ch === 'R' || ch === 'D';
}

/** Colisão do jogador dentro de um interior (mesma caixa do lado de fora). */
export function canWalkInterior(def: InteriorDef, x: number, y: number): boolean {
  const hw = 0.28;
  const hh = 0.22;
  const checks: Array<[number, number]> = [
    [x - hw, y - hh],
    [x + hw, y - hh],
    [x - hw, y + hh],
    [x + hw, y + hh],
  ];
  for (const [cx, cy] of checks) {
    const ch = interiorTileAt(def, Math.round(cx), Math.round(cy));
    if (!isInteriorWalkableChar(ch)) return false;
  }
  return true;
}

export const FURNITURE_LABELS: Record<string, string> = {
  '#': 'Parede',
  D: 'Porta de saída · ande até o tapete para sair',
  C: 'Balcão de atendimento',
  B: 'Cama · dormir e encerrar o dia',
  T: 'Mesa',
  K: 'Fogão e cozinha',
  V: 'Televisão do Vale',
  S: 'Prateleira',
  X: 'Escrivania · diário e objetivos',
  O: 'Sofá · descansar um pouco',
  P: 'Planta bem cuidada',
  F: 'Fornalha e bigorna',
  L: 'Estante de livros',
  M: 'Vitrine do museu',
  W: 'Bancada de trabalho',
  N: 'Leito da clínica · descansar',
  A: 'Caixas e barris',
  G: 'Cama de hóspede',
  H: 'Cadeira',
};

/**
 * Qual interior uma porta/parede externa abre. Tocar na parede do prédio
 * também entra (facilita no toque), não só no tile exato da porta.
 */
export function interiorForOutdoorTile(
  zone: ZoneId,
  tileKind: string
): InteriorId | null {
  if (zone === 'farm' && (tileKind === 'house_door' || tileKind === 'house_wall')) {
    return 'casa_fazenda';
  }
  if (zone === 'village') {
    if (tileKind === 'shop_counter' || tileKind === 'shop_wall') return 'armazem';
    if (tileKind === 'forge_counter' || tileKind === 'forge_wall') return 'forja';
    if (tileKind === 'museum_counter' || tileKind === 'library_wall') return 'biblioteca';
    if (tileKind === 'inn_wall') return 'pousada';
    if (tileKind === 'house_wall') return 'clinica';
    if (tileKind === 'house_door') return 'pousada'; // porta desenhada na pousada/clínica: resolvida por posição abaixo
  }
  if (zone === 'orchard' && (tileKind === 'carpenter_counter' || tileKind === 'carpenter_wall')) {
    return 'carpintaria';
  }
  if (zone === 'beach' && (tileKind === 'beach_shack' || tileKind === 'house_door')) {
    return 'barraca_praia';
  }
  return null;
}

/** Porta externa exata (house_door existe na clínica, pousada e barraca). */
export function interiorForOutdoorDoor(
  zone: ZoneId,
  tileKind: string,
  tx: number,
  ty: number
): InteriorId | null {
  if (tileKind === 'house_door') {
    for (const def of INTERIOR_LIST) {
      if (def.zone === zone && def.doorTile.tx === tx && def.doorTile.ty === ty) {
        return def.id;
      }
    }
  }
  return interiorForOutdoorTile(zone, tileKind);
}

export interface InteriorEntryStatus {
  open: boolean;
  reason?: string;
  label: string;
}

function fmt(minutes: number): string {
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

export function getInteriorEntryStatus(
  def: InteriorDef,
  day: number,
  minutes: number,
  weather: Weather
): InteriorEntryStatus {
  if (def.shopId) {
    const status = getShopStatus(def.shopId, day, minutes);
    return { open: status.open, reason: status.reason, label: status.label };
  }
  if (def.openMinutes === undefined || def.closeMinutes === undefined) {
    return { open: true, label: 'Sempre aberta para você' };
  }
  const label = `Todos os dias ${fmt(def.openMinutes)}–${fmt(def.closeMinutes)}`;
  if (def.id === 'barraca_praia' && (weather === 'chuvoso' || weather === 'nevando')) {
    return {
      open: false,
      label,
      reason: 'A Barraca do Caio está fechada por causa do tempo. O Caio se abrigou na Pousada!',
    };
  }
  if (minutes < def.openMinutes || minutes >= def.closeMinutes) {
    return { open: false, label, reason: def.closedReason ?? `${def.name} está fechada agora (${label}).` };
  }
  return { open: true, label };
}

// ---------------------------------------------------------------------------
// Presença dos moradores dentro dos interiores (derivada da rotina)
// ---------------------------------------------------------------------------

export interface InteriorOccupant {
  villagerId: VillagerId;
  interior: InteriorId;
  x: number;
  y: number;
  activity: string;
}

export interface OccupantContext {
  day: number;
  minutes: number;
  weather: Weather;
  season: Season;
  isFestivalDay?: boolean;
  spouseId?: VillagerId | null;
}

const VILLAGER_ORDER: VillagerId[] = [
  'popuri', 'elli', 'karen', 'jeff', 'zack', 'saibara', 'kai', 'ann', 'gotz', 'mary',
];

/** Casa de cada morador quando a rotina diz "em casa" (os demais ainda não têm interior próprio). */
const HOME_INTERIOR: Partial<Record<VillagerId, InteriorId>> = {
  jeff: 'armazem',
  saibara: 'forja',
  gotz: 'carpintaria',
  mary: 'biblioteca',
  elli: 'clinica',
};

function placementFor(
  vid: VillagerId,
  ctx: OccupantContext
): { interior: InteriorId; activity: string; host: boolean } | null {
  const festival = ctx.isFestivalDay && ctx.minutes >= 540 && ctx.minutes < 1080;
  if (festival) return null;

  // Cônjuge em casa cedinho e à noite (v0.4.0); de manhã ajuda na fazenda.
  if (ctx.spouseId === vid && (ctx.minutes >= 1140 || ctx.minutes < 450)) {
    return {
      interior: 'casa_fazenda',
      activity: ctx.minutes >= 1140 ? 'em casa, esperando você para o jantar' : 'em casa, preparando o café da manhã',
      host: true,
    };
  }

  const routine = getVillagerRoutineLocation(vid, ctx);
  const act = routine.activity;

  // Lojistas atrás do balcão enquanto a loja está aberta (ou arrumando antes).
  for (const def of INTERIOR_LIST) {
    if (def.hostId !== vid || !def.shopId) continue;
    const status = getShopStatus(def.shopId, ctx.day, ctx.minutes);
    if (status.open) return { interior: def.id, activity: act, host: true };
    if (/arrumando|acendendo|serrando|organizando/.test(act)) {
      return { interior: def.id, activity: act, host: true };
    }
  }

  if (vid === 'elli' && act.includes('Clínica')) {
    return { interior: 'clinica', activity: act, host: true };
  }
  if (vid === 'ann' && act.includes('Pousada')) {
    return { interior: 'pousada', activity: act, host: true };
  }
  if (vid === 'kai' && act.includes('barraca')) {
    return { interior: 'barraca_praia', activity: act, host: true };
  }
  // Hóspedes da pousada (chuva, jantar, conversa da noite).
  if (act.includes('Pousada')) {
    return { interior: 'pousada', activity: act, host: false };
  }
  if (act.startsWith('em casa')) {
    const home = HOME_INTERIOR[vid];
    if (home) return { interior: home, activity: act, host: true };
  }
  return null;
}

/** Todos os moradores que estão dentro de algum interior agora. */
export function getInteriorOccupants(ctx: OccupantContext): InteriorOccupant[] {
  const guestCount = new Map<InteriorId, number>();
  const occupants: InteriorOccupant[] = [];
  for (const vid of VILLAGER_ORDER) {
    const placement = placementFor(vid, ctx);
    if (!placement) continue;
    const def = INTERIORS[placement.interior];
    let spot: { x: number; y: number };
    if (placement.host && def.hostSpot) {
      spot = def.hostSpot;
    } else if (placement.interior === 'casa_fazenda') {
      spot = { x: 5, y: 6 };
    } else {
      const idx = guestCount.get(placement.interior) ?? 0;
      guestCount.set(placement.interior, idx + 1);
      spot = def.guestSpots[idx % def.guestSpots.length];
    }
    occupants.push({
      villagerId: vid,
      interior: placement.interior,
      x: spot.x,
      y: spot.y,
      activity: placement.activity,
    });
  }
  return occupants;
}

export function getVillagerInteriorPlacement(
  vid: VillagerId,
  ctx: OccupantContext
): InteriorOccupant | null {
  return getInteriorOccupants(ctx).find((o) => o.villagerId === vid) ?? null;
}
