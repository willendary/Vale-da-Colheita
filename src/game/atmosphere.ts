import type { Season, Weather, ZoneId } from './types';

/**
 * v0.3.0 — Luz dinâmica e atmosfera (lógica pura, testável).
 *
 * O relógio do jogo vai das 06:00 (360) às 24:00 (1440). Modelamos o sol
 * nascendo ~06:30 e se pondo ~19:00: elevação senoidal, azimute de leste
 * para oeste. Daí derivam direção/comprimento/opacidade das sombras, o tom
 * quente do amanhecer/entardecer e a escuridão da noite. Chuva/neve achatam
 * as sombras (céu encoberto) e vento não muda a luz.
 */

export interface SunState {
  /** 0 = horizonte/noite, 1 = sol a pino. */
  elevation: number;
  /** -1 = leste (manhã), 0 = meio-dia, 1 = oeste (tarde). */
  azimuth: number;
  /** Deslocamento horizontal da sombra, em fração da altura do objeto. */
  shadowDx: number;
  /** Deslocamento vertical (sempre para "baixo" na tela, mais curto). */
  shadowDy: number;
  /** 1 = sombra curta do meio-dia; >2 = sombra longa do amanhecer/entardecer. */
  shadowLength: number;
  /** Opacidade da sombra projetada (0 à noite/chuva forte). */
  shadowAlpha: number;
  /** 0..1 — intensidade do tom dourado (amanhecer/entardecer). */
  warmth: number;
  /** 0..1 — escuridão noturna (0 de dia, 1 noite fechada). */
  darkness: number;
  /** 0..1 — acendimento de janelas/lampiões (começa no entardecer). */
  lampGlow: number;
}

const SUNRISE = 390; // 06:30
const SUNSET = 1140; // 19:00

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function getSunState(minutes: number, weather: Weather): SunState {
  const dayProgress = (minutes - SUNRISE) / (SUNSET - SUNRISE); // 0..1 durante o dia
  const elevation = dayProgress > 0 && dayProgress < 1 ? Math.sin(dayProgress * Math.PI) : 0;
  const azimuth = Math.max(-1, Math.min(1, dayProgress * 2 - 1));

  const overcast = weather === 'chuvoso' ? 0.25 : weather === 'nevando' ? 0.45 : 1;
  const shadowLength = elevation > 0.02 ? Math.min(2.6, 0.55 + (1 - elevation) * 1.9) : 0;
  // Sombra aponta para o lado oposto ao sol na tela: de manhã o sol está à
  // esquerda e a sombra cai para a direita; à tarde, o contrário.
  const shadowDx = -azimuth * (shadowLength - 0.4);
  const shadowDy = 0.22 + (1 - elevation) * 0.18;
  const shadowAlpha = elevation > 0.02 ? (0.16 + elevation * 0.2) * overcast : 0;

  // Tom quente perto do horizonte (amanhecer e entardecer), some ao meio-dia.
  const warmth =
    elevation > 0
      ? clamp01(1 - elevation * 1.9) * (weather === 'chuvoso' ? 0.35 : 1)
      : minutes < SUNRISE
        ? smoothstep(330, SUNRISE, minutes) * 0.5
        : 0;

  // Escuridão: entra depois das 18:20, fecha por volta das 20:40.
  const darkness = smoothstep(1100, 1240, minutes);
  // Lampiões/janelas acendem a partir das 17:40.
  const lampGlow = smoothstep(1060, 1180, minutes);

  return {
    elevation,
    azimuth,
    shadowDx,
    shadowDy,
    shadowLength,
    shadowAlpha,
    warmth,
    darkness,
    lampGlow,
  };
}

/**
 * Neblina da manhã: forte ao amanhecer (principalmente no lago e na fazenda,
 * mais no inverno/outono), dissipando até ~09:30. Chuva mantém um véu leve.
 */
export function getFogStrength(
  minutes: number,
  weather: Weather,
  zone: ZoneId,
  season: Season
): number {
  if (zone === 'mine') return 0;
  const zoneFactor = zone === 'lake' ? 1 : zone === 'farm' ? 0.75 : zone === 'beach' ? 0.6 : 0.5;
  const seasonFactor = season === 'inverno' ? 1 : season === 'outono' ? 0.85 : 0.65;
  const morning = 1 - smoothstep(400, 570, minutes); // 06:40 -> 09:30
  let fog = morning * zoneFactor * seasonFactor;
  if (weather === 'chuvoso') fog = Math.max(fog, 0.22 * zoneFactor);
  if (weather === 'ventando') fog *= 0.35;
  return clamp01(fog);
}

/** Escurecimento do chão molhado quando chove (0 = seco). */
export function getWetGroundStrength(weather: Weather): number {
  return weather === 'chuvoso' ? 1 : weather === 'nevando' ? 0.35 : 0;
}
