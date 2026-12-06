import type { GamePhase, MusicTrackId, Season, SoundEffectId, Weather, ZoneId } from './types';

const NOTE_FREQ: Record<string, number> = {
  C3: 130.81, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, Fs3: 185.0, G3: 196.0, Ab3: 207.65, A3: 220.0, Bb3: 233.08, B3: 246.94,
  C4: 261.63, Cs4: 277.18, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.0, Ab4: 415.3, A4: 440.0, Bb4: 466.16, B4: 493.88,
  C5: 523.25, Cs5: 554.37, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, Ab5: 830.61, A5: 880.0, Bb5: 932.33, B5: 987.77,
  C6: 1046.5, D6: 1174.66, E6: 1318.51, G6: 1567.98,
};

export interface SongDef {
  id: Exclude<MusicTrackId, 'auto'>;
  title: string;
  subtitle: string;
  bpm: number;
  leadWave: OscillatorType;
  harmonyWave: OscillatorType;
  hasDrums: boolean;
  swing: number;
  lead: string[];
  harmony: string[];
  bass: string[];
}

export type SceneInterior = 'none' | 'house' | 'shop' | 'wedding';

export interface SceneAudioContext {
  phase: GamePhase;
  season: Season;
  zone: ZoneId;
  weather: Weather;
  minutes: number;
  isFestival: boolean;
  interior: SceneInterior;
  hasAnimals: boolean;
  jukeboxOverride?: MusicTrackId;
}

export interface AmbientProfile {
  windLevel: number; // 0..1
  rainLevel: number; // 0..1
  surfLevel: number; // 0..1 (ocean waves)
  caveDripLevel: number; // 0..1 (mine cavern)
  birdsRate: number; // 0..1 (songbirds)
  seagullsRate: number; // 0..1 (beach gulls)
  animalsRate: number; // 0..1 (chickens, cows, sheep, dog, rooster)
  cricketsRate: number; // 0..1 (night crickets & owls)
  frogsRate: number; // 0..1 (rain/lake frogs)
  indoorsMuffled: boolean;
}

export const SOUNDTRACK_LIST: SongDef[] = [
  {
    id: 'title',
    title: 'Canção da Colina',
    subtitle: 'Título · Abertura Nostálgica',
    bpm: 108,
    leadWave: 'triangle',
    harmonyWave: 'sine',
    hasDrums: false,
    swing: 0.03,
    lead: [
      'D5','Fs5','A5','B5','A5','Fs5','E5','D5',
      'E5','Fs5','A5','D6','B5','_','A5','_',
      'G5','A5','B5','D6','Cs6','B5','A5','Fs5',
      'E5','Fs5','G5','E5','D5','_','A4','_',
    ].map((n) => (n === 'Cs6' ? 'D6' : n)),
    harmony: [
      'A4','_','D5','_','Fs5','_','A4','_',
      'B4','_','D5','_','G5','_','D5','_',
      'B4','_','D5','_','E5','_','D5','_',
      'G4','_','A4','_','Fs4','_','D4','_',
    ],
    bass: [
      'D3','A3','D3','A3','B3','Fs3','B3','Fs3',
      'G3','D3','G3','D3','A3','E3','A3','_',
      'G3','D3','G3','D3','Fs3','D3','B3','Fs3',
      'E3','B3','A3','E3','D3','A3','D3','_',
    ],
  },
  {
    id: 'primavera',
    title: 'Manhã no Vale',
    subtitle: 'Fazenda · Primavera Pastoral',
    bpm: 126,
    leadWave: 'triangle',
    harmonyWave: 'sine',
    hasDrums: true,
    swing: 0.04,
    lead: [
      'G5','A5','B5','D6','B5','A5','G5','E5',
      'D5','E5','G5','A5','G5','_','B4','_',
      'C5','D5','E5','G5','Fs5','E5','D5','B4',
      'A4','B4','D5','Fs5','G5','_','_','_',
    ],
    harmony: [
      'B4','_','D5','_','D5','_','B4','_',
      'B4','_','B4','_','D5','_','G4','_',
      'E4','_','G4','_','A4','_','Fs4','_',
      'Fs4','_','A4','_','B4','_','D5','_',
    ],
    bass: [
      'G3','D3','G3','D3','E3','B3','E3','B3',
      'G3','D3','B3','D3','G3','D3','G3','_',
      'C3','G3','C3','G3','D3','A3','D3','A3',
      'D3','A3','Fs3','A3','G3','D3','G3','_',
    ],
  },
  {
    id: 'verao',
    title: 'Brisa Dourada',
    subtitle: 'Fazenda · Verão Ensolarado',
    bpm: 136,
    leadWave: 'square',
    harmonyWave: 'triangle',
    hasDrums: true,
    swing: 0.08,
    lead: [
      'E5','G5','A5','C6','A5','G5','E5','D5',
      'C5','E5','G5','A5','G5','_','E5','_',
      'F5','A5','C6','D6','C6','A5','G5','E5',
      'D5','E5','G5','B5','C6','_','G5','_',
    ],
    harmony: [
      'G4','_','C5','_','E5','_','C5','_',
      'G4','_','C5','_','C5','_','G4','_',
      'A4','_','C5','_','F5','_','C5','_',
      'G4','_','B4','_','E5','_','C5','_',
    ],
    bass: [
      'C3','G3','C3','G3','A3','E3','A3','G3',
      'C3','G3','E3','G3','C3','G3','C3','_',
      'F3','C3','F3','C3','C3','G3','E3','C3',
      'G3','D3','G3','B3','C3','G3','C3','_',
    ],
  },
  {
    id: 'outono',
    title: 'Dança das Folhas',
    subtitle: 'Fazenda · Outono Folk',
    bpm: 120,
    leadWave: 'triangle',
    harmonyWave: 'sine',
    hasDrums: true,
    swing: 0.05,
    lead: [
      'D5','F5','A5','G5','F5','E5','D5','C5',
      'D5','E5','F5','A5','G5','_','E5','_',
      'Bb5','A5','G5','F5','E5','F5','G5','A5',
      'G5','F5','E5','Cs5','D5','_','A4','_',
    ],
    harmony: [
      'A4','_','D5','_','C5','_','A4','_',
      'A4','_','A4','_','Cs5','_','A4','_',
      'D5','_','Bb4','_','C5','_','E5','_',
      'Bb4','_','A4','_','F4','_','D4','_',
    ],
    bass: [
      'D3','A3','D3','A3','C3','G3','C3','G3',
      'Bb3','F3','Bb3','F3','A3','E3','A3','_',
      'G3','D3','G3','D3','C3','G3','C3','G3',
      'A3','E3','A3','E3','D3','A3','D3','_',
    ],
  },
  {
    id: 'inverno',
    title: 'Cristais de Neve',
    subtitle: 'Fazenda · Valsa de Inverno',
    bpm: 110,
    leadWave: 'sine',
    harmonyWave: 'triangle',
    hasDrums: false,
    swing: 0,
    lead: [
      'C5','E5','G5','B5','A5','G5','E5','_',
      'D5','F5','A5','G5','F5','E5','D5','_',
      'E5','G5','C6','D6','C6','B5','A5','G5',
      'F5','A5','G5','B5','C6','_','G5','_',
    ],
    harmony: [
      'G4','_','C5','_','E5','_','C5','_',
      'A4','_','D5','_','B4','_','G4','_',
      'C5','_','E5','_','G5','_','E5','_',
      'A4','_','D5','_','E5','_','C5','_',
    ],
    bass: [
      'C3','G3','E3','G3','A3','E3','A3','_',
      'D3','A3','F3','A3','G3','D3','G3','_',
      'C3','G3','C3','E3','F3','C3','A3','_',
      'F3','C3','G3','D3','C3','G3','C3','_',
    ],
  },
  {
    id: 'village',
    title: 'Praça da Vila Mineral',
    subtitle: 'Vila · Acordeão Alegre',
    bpm: 130,
    leadWave: 'triangle',
    harmonyWave: 'square',
    hasDrums: true,
    swing: 0.06,
    lead: [
      'C5','E5','G5','A5','G5','E5','C5','D5',
      'E5','G5','C6','B5','A5','_','G5','_',
      'F5','A5','G5','E5','D5','F5','E5','C5',
      'D5','E5','F5','G5','C5','_','G4','_',
    ],
    harmony: [
      'E4','G4','C5','_','G4','_','E4','_',
      'G4','C5','E5','_','C5','_','B4','_',
      'A4','C5','B4','_','F4','_','E4','_',
      'F4','G4','B4','_','E4','_','C4','_',
    ],
    bass: [
      'C3','G3','C3','G3','G3','D3','G3','D3',
      'C3','G3','E3','G3','F3','C3','G3','_',
      'F3','C3','C3','G3','D3','A3','C3','G3',
      'G3','D3','G3','B3','C3','G3','C3','_',
    ],
  },
  {
    id: 'lake',
    title: 'Sussurro da Fonte',
    subtitle: 'Bosque & Lago · Harpa da Deusa',
    bpm: 102,
    leadWave: 'sine',
    harmonyWave: 'triangle',
    hasDrums: false,
    swing: 0,
    lead: [
      'A5','_','E5','G5','A5','B5','C6','_',
      'B5','A5','G5','E5','D5','_','E5','_',
      'C6','_','B5','A5','G5','E5','G5','A5',
      'G5','E5','D5','C5','A4','_','E5','_',
    ],
    harmony: [
      'C5','E5','_','A4','C5','E5','G5','_',
      'G4','B4','D5','_','G4','B4','_','_',
      'E5','G5','_','C5','B4','D5','E5','_',
      'B4','G4','E4','_','E4','A4','C5','_',
    ],
    bass: [
      'A3','_','E3','_','F3','_','C3','_',
      'G3','_','D3','_','E3','_','B3','_',
      'F3','_','C3','_','G3','_','D3','_',
      'E3','_','G3','_','A3','_','E3','_',
    ],
  },
  {
    id: 'orchard',
    title: 'Pomar das Colinas',
    subtitle: 'Pomar · Flauta Doce & Harpa',
    bpm: 118,
    leadWave: 'sine',
    harmonyWave: 'triangle',
    hasDrums: false,
    swing: 0.04,
    lead: [
      'F5','A5','C6','A5','G5','F5','D5','C5',
      'D5','F5','A5','G5','F5','_','C5','_',
      'Bb5','A5','G5','F5','G5','A5','C6','D6',
      'C6','A5','G5','E5','F5','_','C5','_',
    ],
    harmony: [
      'A4','C5','F5','_','C5','_','A4','_',
      'Bb4','D5','F5','_','C5','_','A4','_',
      'D5','F5','Bb4','_','C5','_','F5','_',
      'C5','F5','C5','_','A4','_','F4','_',
    ],
    bass: [
      'F3','C3','F3','C3','D3','A3','D3','A3',
      'Bb3','F3','Bb3','F3','C3','G3','C3','_',
      'Bb3','F3','G3','D3','C3','G3','F3','C3',
      'C3','G3','C3','E3','F3','C3','F3','_',
    ],
  },
  {
    id: 'beach',
    title: 'Ondas da Praia Mineral',
    subtitle: 'Praia · Calipso Tropical',
    bpm: 134,
    leadWave: 'triangle',
    harmonyWave: 'sine',
    hasDrums: true,
    swing: 0.1,
    lead: [
      'G5','_','E5','G5','A5','G5','E5','C5',
      'D5','E5','G5','A5','G5','_','_','E5',
      'C6','_','A5','G5','E5','G5','A5','C6',
      'B5','A5','G5','D5','E5','_','C5','_',
    ],
    harmony: [
      'C5','_','G4','_','C5','_','G4','_',
      'B4','_','G4','_','B4','_','G4','_',
      'F5','_','C5','_','E5','_','C5','_',
      'D5','_','B4','_','C5','_','G4','_',
    ],
    bass: [
      'C3','_','G3','C3','F3','_','C3','G3',
      'G3','_','D3','G3','C3','_','G3','_',
      'F3','_','C3','F3','C3','_','G3','C3',
      'G3','_','D3','G3','C3','G3','C3','_',
    ],
  },
  {
    id: 'mine',
    title: 'Ecos da Mina de Cristal',
    subtitle: 'Mina · Ritmo Misterioso',
    bpm: 116,
    leadWave: 'square',
    harmonyWave: 'sine',
    hasDrums: true,
    swing: 0,
    lead: [
      'E5','G5','B5','G5','Fs5','E5','D5','B4',
      'E5','G5','B5','C6','B5','_','G5','_',
      'A5','G5','Fs5','E5','D5','Fs5','A5','B5',
      'G5','Fs5','E5','D5','E5','_','B4','_',
    ],
    harmony: [
      'B4','_','E5','_','D5','_','B4','_',
      'B4','_','E5','_','G5','_','E5','_',
      'C5','_','A4','_','A4','_','D5','_',
      'B4','_','B4','_','G4','_','E4','_',
    ],
    bass: [
      'E3','B3','E3','B3','D3','A3','D3','A3',
      'C3','G3','C3','G3','B3','Fs3','B3','_',
      'A3','E3','A3','E3','D3','A3','D3','A3',
      'C3','G3','B3','Fs3','E3','B3','E3','_',
    ],
  },
  {
    id: 'house',
    title: 'Lareira Aconchegante',
    subtitle: 'Casa · Violão & Calma Rural',
    bpm: 98,
    leadWave: 'triangle',
    harmonyWave: 'sine',
    hasDrums: false,
    swing: 0.04,
    lead: [
      'C5','E5','G5','_','E5','G5','A5','_',
      'G5','F5','E5','D5','C5','_','G4','_',
      'F5','E5','D5','C5','D5','E5','G5','_',
      'E5','D5','C5','B4','C5','_','_','_',
    ],
    harmony: [
      'E4','_','C5','_','G4','_','C5','_',
      'B4','_','G4','_','E4','_','C4','_',
      'A4','_','F4','_','G4','_','B4','_',
      'G4','_','F4','_','E4','_','C4','_',
    ],
    bass: [
      'C3','_','G3','_','A3','_','E3','_',
      'F3','_','G3','_','C3','_','G3','_',
      'F3','_','C3','_','G3','_','D3','_',
      'G3','_','G3','_','C3','_','G3','_',
    ],
  },
  {
    id: 'shop',
    title: 'Balcão do Armazém',
    subtitle: 'Comércio · Polca Saltitante',
    bpm: 138,
    leadWave: 'square',
    harmonyWave: 'triangle',
    hasDrums: true,
    swing: 0.05,
    lead: [
      'Bb4','D5','F5','G5','F5','D5','Bb4','C5',
      'D5','F5','Bb5','A5','G5','_','F5','_',
      'Eb5','G5','F5','D5','C5','Eb5','D5','Bb4',
      'C5','D5','F5','A5','Bb5','_','F5','_',
    ],
    harmony: [
      'D4','_','F4','_','Bb4','_','F4','_',
      'F4','_','Bb4','_','Eb5','_','D5','_',
      'G4','_','Bb4','_','F4','_','D4','_',
      'Eb4','_','F4','_','D4','_','Bb4','_',
    ],
    bass: [
      'Bb3','F3','Bb3','F3','G3','D3','G3','D3',
      'Eb3','Bb3','Eb3','Bb3','F3','C3','F3','_',
      'Eb3','Bb3','Bb3','F3','C3','G3','Bb3','F3',
      'F3','C3','F3','A3','Bb3','F3','Bb3','_',
    ],
  },
  {
    id: 'night',
    title: 'Brisa Sob as Estrelas',
    subtitle: 'Noite · Noturno Relaxante',
    bpm: 94,
    leadWave: 'sine',
    harmonyWave: 'sine',
    hasDrums: false,
    swing: 0,
    lead: [
      'E5','_','G5','B5','A5','_','G5','_',
      'Fs5','_','E5','D5','E5','_','B4','_',
      'C5','_','E5','G5','Fs5','_','E5','D5',
      'B4','_','D5','Fs5','E5','_','_','_',
    ],
    harmony: [
      'B4','_','_','E5','C5','_','_','B4',
      'A4','_','_','Fs4','G4','_','_','_',
      'G4','_','_','C5','A4','_','_','Fs4',
      'G4','_','_','A4','G4','_','_','_',
    ],
    bass: [
      'E3','_','B3','_','C3','_','G3','_',
      'D3','_','A3','_','E3','_','B3','_',
      'C3','_','G3','_','D3','_','A3','_',
      'G3','_','B3','_','E3','_','_','_',
    ],
  },
  {
    id: 'festival',
    title: 'Festa no Vale!',
    subtitle: 'Festival · Celebração Festiva',
    bpm: 144,
    leadWave: 'triangle',
    harmonyWave: 'square',
    hasDrums: true,
    swing: 0.06,
    lead: [
      'G5','A5','B5','D6','B5','A5','G5','E5',
      'G5','A5','B5','G5','A5','_','D5','_',
      'C6','B5','A5','G5','Fs5','G5','A5','B5',
      'D6','B5','A5','Fs5','G5','_','D5','_',
    ],
    harmony: [
      'B4','D5','G5','_','D5','_','C5','_',
      'B4','D5','G5','_','D5','_','A4','_',
      'E5','G5','E5','_','D5','_','Fs5','_',
      'G5','D5','Fs5','_','B4','_','G4','_',
    ],
    bass: [
      'G3','D3','G3','D3','C3','G3','C3','G3',
      'G3','D3','G3','B3','D3','A3','D3','_',
      'C3','G3','C3','E3','D3','A3','D3','Fs3',
      'G3','D3','D3','A3','G3','D3','G3','_',
    ],
  },
  {
    id: 'wedding',
    title: 'Promessa das Flores',
    subtitle: 'Romance · Marcha Festiva',
    bpm: 112,
    leadWave: 'triangle',
    harmonyWave: 'sine',
    hasDrums: false,
    swing: 0,
    lead: [
      'C5','F5','F5','F5','C5','G5','E5','F5',
      'C5','F5','Bb5','A5','G5','F5','E5','G5',
      'A5','G5','F5','D5','C5','F5','G5','A5',
      'Bb5','A5','G5','E5','F5','_','C6','_',
    ],
    harmony: [
      'A4','C5','C5','_','G4','C5','Bb4','A4',
      'A4','C5','D5','C5','C5','A4','G4','C5',
      'C5','Bb4','A4','Bb4','A4','C5','C5','F5',
      'D5','C5','C5','Bb4','A4','_','F5','_',
    ],
    bass: [
      'F3','C3','F3','C3','C3','G3','C3','F3',
      'F3','C3','Bb3','F3','C3','G3','C3','_',
      'F3','C3','Bb3','F3','F3','C3','C3','A3',
      'Bb3','F3','C3','G3','F3','C3','F3','_',
    ],
  },
  {
    id: 'cutscene',
    title: 'Memórias do Avô',
    subtitle: 'História · Caixinha de Música',
    bpm: 84,
    leadWave: 'sine',
    harmonyWave: 'sine',
    hasDrums: false,
    swing: 0,
    lead: [
      'G4','B4','D5','E5','D5','_','B4','_',
      'A4','C5','E5','D5','B4','_','G4','_',
      'E4','G4','B4','C5','B4','A4','G4','_',
      'A4','B4','D5','B4','G4','_','_','_',
    ],
    harmony: [
      'D4','_','G4','_','G4','_','D4','_',
      'E4','_','A4','_','G4','_','D4','_',
      'C4','_','E4','_','D4','_','B3','_',
      'D4','_','Fs4','_','D4','_','G4','_',
    ],
    bass: [
      'G3','_','_','_','B3','_','_','_',
      'C3','_','_','_','G3','_','_','_',
      'E3','_','_','_','D3','_','_','_',
      'D3','_','_','_','G3','_','_','_',
    ],
  },
  {
    id: 'secret_theme',
    title: 'Melodia Secreta do Kappa',
    subtitle: 'Segredo · Chiptune 8-Bit Retrô',
    bpm: 148,
    leadWave: 'square',
    harmonyWave: 'square',
    hasDrums: true,
    swing: 0.04,
    lead: [
      'C5','E5','G5','C6','B5','G5','E5','G5',
      'A5','C6','D6','C6','B5','_','G5','_',
      'F5','A5','C6','B5','A5','G5','E5','C5',
      'D5','F5','G5','B5','C6','_','E6','_',
    ],
    harmony: [
      'G4','_','C5','_','G4','_','C5','_',
      'F4','_','A4','_','G4','_','D5','_',
      'A4','_','F4','_','C5','_','G4','_',
      'B4','_','D5','_','E5','_','C5','_',
    ],
    bass: [
      'C3','G3','C3','G3','E3','B3','E3','B3',
      'F3','C3','F3','C3','G3','D3','G3','_',
      'F3','C3','F3','C3','C3','G3','E3','C3',
      'G3','D3','G3','B3','C3','G3','C3','_',
    ],
  },
];

export const SOUNDTRACK_BY_ID: Record<Exclude<MusicTrackId, 'auto'>, SongDef> =
  Object.fromEntries(SOUNDTRACK_LIST.map((s) => [s.id, s])) as Record<
    Exclude<MusicTrackId, 'auto'>,
    SongDef
  >;

/**
 * Pure scene-to-soundtrack resolver so every scene & interior has a distinct track
 * and can be deterministically verified in unit tests.
 */
export function resolveSceneTrack(ctx: SceneAudioContext): Exclude<MusicTrackId, 'auto'> {
  if (ctx.phase === 'cutscene') {
    return ctx.interior === 'wedding' ? 'wedding' : 'cutscene';
  }
  if (ctx.phase === 'title') {
    return 'title';
  }
  if (ctx.jukeboxOverride && ctx.jukeboxOverride !== 'auto') {
    return ctx.jukeboxOverride;
  }
  if (ctx.interior === 'wedding') return 'wedding';
  if (ctx.interior === 'house') return 'house';
  if (ctx.interior === 'shop') return 'shop';
  if (ctx.isFestival && (ctx.zone === 'village' || ctx.zone === 'beach')) {
    return 'festival';
  }
  if (ctx.zone === 'mine') return 'mine';
  if (ctx.minutes >= 1170) return 'night'; // 19:30+
  if (ctx.zone === 'lake') return 'lake';
  if (ctx.zone === 'beach') return 'beach';
  if (ctx.zone === 'orchard') return 'orchard';
  if (ctx.zone === 'village') return 'village';
  return ctx.season;
}

/**
 * Pure ambient nature soundscape profile computed from scene, season, weather, and hour.
 */
export function getAmbientProfile(ctx: SceneAudioContext): AmbientProfile {
  if (ctx.phase === 'title') {
    return {
      windLevel: 0.22,
      rainLevel: 0,
      surfLevel: 0,
      caveDripLevel: 0,
      birdsRate: 0.65,
      seagullsRate: 0,
      animalsRate: 0.25,
      cricketsRate: 0,
      frogsRate: 0,
      indoorsMuffled: false,
    };
  }
  if (ctx.zone === 'mine') {
    return {
      windLevel: 0.08,
      rainLevel: 0,
      surfLevel: 0,
      caveDripLevel: 0.85,
      birdsRate: 0,
      seagullsRate: 0,
      animalsRate: 0,
      cricketsRate: 0,
      frogsRate: 0,
      indoorsMuffled: false,
    };
  }

  const indoors = ctx.interior === 'house' || ctx.interior === 'shop' || ctx.interior === 'wedding';
  const isNight = ctx.minutes >= 1140; // 19:00+
  const isRain = ctx.weather === 'chuvoso';
  const isWind = ctx.weather === 'ventando';
  const isSnow = ctx.weather === 'nevando';
  const muffle = indoors ? 0.35 : 1;

  let windLevel = 0.14;
  if (isWind) windLevel = 0.78;
  else if (isSnow || ctx.season === 'inverno') windLevel = 0.48;
  else if (ctx.season === 'outono') windLevel = 0.34;
  else if (ctx.zone === 'beach') windLevel = 0.38;
  windLevel *= muffle;

  const rainLevel = isRain ? 0.85 * (indoors ? 0.42 : 1) : 0;
  const surfLevel = ctx.zone === 'beach' ? (isWind ? 0.85 : 0.62) * muffle : 0;

  let birdsRate = 0;
  if (!indoors && !isNight && !isRain && ctx.zone !== 'beach') {
    if (ctx.season === 'primavera') birdsRate = 0.85;
    else if (ctx.season === 'verao') birdsRate = 0.7;
    else if (ctx.season === 'outono') birdsRate = 0.45;
    else birdsRate = 0.18;
    if (ctx.zone === 'orchard' || ctx.zone === 'lake') {
      birdsRate = Math.min(1, birdsRate + 0.15);
    }
  }

  const seagullsRate = !indoors && !isNight && !isRain && ctx.zone === 'beach' ? 0.72 : 0;
  const animalsRate = !indoors && ctx.zone === 'farm' && ctx.hasAnimals && !isNight ? (isRain ? 0.2 : 0.75) : 0;
  const cricketsRate = !indoors && isNight && !isRain && ctx.season !== 'inverno' ? 0.78 : 0;
  const frogsRate = !indoors && (ctx.zone === 'lake' || isRain) && ctx.season !== 'inverno' ? (isRain ? 0.68 : 0.5) : 0;

  return {
    windLevel,
    rainLevel,
    surfLevel,
    caveDripLevel: 0,
    birdsRate,
    seagullsRate,
    animalsRate,
    cricketsRate,
    frogsRate,
    indoorsMuffled: indoors,
  };
}

class FarmAudioEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private longNoiseBuffer: AudioBuffer | null = null;
  private muted = false;
  private paused = false;
  private musicVolume = 0.72;
  private sfxVolume = 0.85;
  private ambientVolume = 0.75;
  private bgmTimer: number | null = null;
  private ambientTimer: number | null = null;
  private stepIndex = 0;

  // Continuous ambient noise bed nodes
  private windGain: GainNode | null = null;
  private windFilter: BiquadFilterNode | null = null;
  private rainGain: GainNode | null = null;
  private rainFilter: BiquadFilterNode | null = null;
  private surfGain: GainNode | null = null;
  private ambientBedsStarted = false;

  private sceneCtx: SceneAudioContext = {
    phase: 'title',
    season: 'primavera',
    zone: 'farm',
    weather: 'ensolarado',
    minutes: 420,
    isFestival: false,
    interior: 'none',
    hasAnimals: true,
    jukeboxOverride: 'auto',
  };

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();

      // Short white noise buffer for percussion & SFX
      const shortLen = Math.floor(this.ctx.sampleRate * 0.25);
      const shortBuf = this.ctx.createBuffer(1, shortLen, this.ctx.sampleRate);
      const shortData = shortBuf.getChannelData(0);
      for (let i = 0; i < shortLen; i++) {
        shortData[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = shortBuf;

      // 3-second seamless pink-ish noise buffer for wind, rain, ocean surf
      const longLen = Math.floor(this.ctx.sampleRate * 3);
      const longBuf = this.ctx.createBuffer(1, longLen, this.ctx.sampleRate);
      const longData = longBuf.getChannelData(0);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < longLen; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.95 * b2 + white * 0.048;
        longData[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.14) * 1.4));
      }
      this.longNoiseBuffer = longBuf;
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.ensureAmbientBeds();
    return this.ctx;
  }

  private ensureAmbientBeds(): void {
    if (!this.ctx || !this.longNoiseBuffer || this.ambientBedsStarted) return;
    this.ambientBedsStarted = true;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Wind bed (bandpass noise with slow breathing LFO)
    const windSrc = ctx.createBufferSource();
    windSrc.buffer = this.longNoiseBuffer;
    windSrc.loop = true;
    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.setValueAtTime(420, now);
    windFilter.Q.setValueAtTime(1.4, now);
    const windLfo = ctx.createOscillator();
    windLfo.type = 'sine';
    windLfo.frequency.setValueAtTime(0.14, now);
    const windLfoGain = ctx.createGain();
    windLfoGain.gain.setValueAtTime(190, now);
    windLfo.connect(windLfoGain);
    windLfoGain.connect(windFilter.frequency);
    const windGain = ctx.createGain();
    windGain.gain.setValueAtTime(0.0001, now);
    windSrc.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(ctx.destination);
    windSrc.start(now);
    windLfo.start(now);
    this.windFilter = windFilter;
    this.windGain = windGain;

    // Rain bed (high-mid filtered steady rain)
    const rainSrc = ctx.createBufferSource();
    rainSrc.buffer = this.longNoiseBuffer;
    rainSrc.loop = true;
    const rainFilter = ctx.createBiquadFilter();
    rainFilter.type = 'bandpass';
    rainFilter.frequency.setValueAtTime(2200, now);
    rainFilter.Q.setValueAtTime(0.65, now);
    const rainGain = ctx.createGain();
    rainGain.gain.setValueAtTime(0.0001, now);
    rainSrc.connect(rainFilter);
    rainFilter.connect(rainGain);
    rainGain.connect(ctx.destination);
    rainSrc.start(now);
    this.rainFilter = rainFilter;
    this.rainGain = rainGain;

    // Ocean surf bed (lowpass noise with wave crest LFO)
    const surfSrc = ctx.createBufferSource();
    surfSrc.buffer = this.longNoiseBuffer;
    surfSrc.loop = true;
    const surfFilter = ctx.createBiquadFilter();
    surfFilter.type = 'lowpass';
    surfFilter.frequency.setValueAtTime(460, now);
    const surfLfo = ctx.createOscillator();
    surfLfo.type = 'sine';
    surfLfo.frequency.setValueAtTime(0.16, now);
    const surfLfoGain = ctx.createGain();
    surfLfoGain.gain.setValueAtTime(230, now);
    surfLfo.connect(surfLfoGain);
    surfLfoGain.connect(surfFilter.frequency);
    const surfGain = ctx.createGain();
    surfGain.gain.setValueAtTime(0.0001, now);
    surfSrc.connect(surfFilter);
    surfFilter.connect(surfGain);
    surfGain.connect(ctx.destination);
    surfSrc.start(now);
    surfLfo.start(now);
    this.surfGain = surfGain;
  }

  public resolveTargetSong(): Exclude<MusicTrackId, 'auto'> {
    return resolveSceneTrack(this.sceneCtx);
  }

  public getCurrentSong(): SongDef {
    return SOUNDTRACK_BY_ID[this.resolveTargetSong()];
  }

  public getAmbientProfile(): AmbientProfile {
    return getAmbientProfile(this.sceneCtx);
  }

  public unlock(): void {
    this.ensureContext();
    this.refreshTrack(false);
    this.syncAmbientBeds();
    this.ensureAmbientLoop();
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (mute) {
      this.stopBgm();
      this.stopAmbientLoop();
    } else if (!this.paused) {
      this.ensureContext();
      this.refreshTrack(false);
      this.ensureAmbientLoop();
    }
    this.syncAmbientBeds();
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setVolumes(musicVol: number, sfxVol: number, ambientVol = this.ambientVolume): void {
    this.musicVolume = Math.max(0, Math.min(1, musicVol));
    this.sfxVolume = Math.max(0, Math.min(1, sfxVol));
    this.ambientVolume = Math.max(0, Math.min(1, ambientVol));

    if (this.musicVolume <= 0.01) {
      this.stopBgm();
    } else if (!this.muted && !this.paused && this.ctx && this.bgmTimer === null) {
      this.refreshTrack(false);
    }

    if (this.ambientVolume <= 0.01) {
      this.stopAmbientLoop();
    } else if (!this.muted && !this.paused && this.ctx) {
      this.ensureAmbientLoop();
    }
    this.syncAmbientBeds();
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
    if (paused) {
      this.stopBgm();
      this.stopAmbientLoop();
    } else if (!this.muted && this.ctx) {
      this.refreshTrack(false);
      this.ensureAmbientLoop();
    }
    this.syncAmbientBeds();
  }

  public setSceneContext(next: Partial<SceneAudioContext>): void {
    const prevSong = this.resolveTargetSong();
    this.sceneCtx = { ...this.sceneCtx, ...next };
    const nextSong = this.resolveTargetSong();
    if (prevSong !== nextSong) {
      this.refreshTrack(true);
    }
    this.syncAmbientBeds();
    if (!this.muted && !this.paused && this.ctx && this.ambientVolume > 0.01) {
      this.ensureAmbientLoop();
    }
  }

  /** Backward-compatible convenience wrapper */
  public setContext(season: Season, zone: ZoneId, isFestival: boolean, isNight = false): void {
    this.setSceneContext({
      season,
      zone,
      isFestival,
      minutes: isNight ? 1200 : 600,
    });
  }

  public setSeason(season: Season): void {
    this.setSceneContext({ season });
  }

  public setJukeboxTrack(track: MusicTrackId): void {
    this.sceneCtx = { ...this.sceneCtx, jukeboxOverride: track };
    this.ensureContext();
    this.refreshTrack(true);
  }

  public nextJukeboxTrack(shuffle = false): Exclude<MusicTrackId, 'auto'> {
    const cur = this.resolveTargetSong();
    const idx = SOUNDTRACK_LIST.findIndex((s) => s.id === cur);
    let nextIdx = (idx + 1) % SOUNDTRACK_LIST.length;
    if (shuffle && SOUNDTRACK_LIST.length > 1) {
      do {
        nextIdx = Math.floor(Math.random() * SOUNDTRACK_LIST.length);
      } while (nextIdx === idx);
    }
    const nextId = SOUNDTRACK_LIST[nextIdx].id;
    this.setJukeboxTrack(nextId);
    return nextId;
  }

  public setCutsceneMode(active: boolean, isWedding = false): void {
    this.setSceneContext({
      phase: active ? 'cutscene' : 'playing',
      interior: isWedding ? 'wedding' : active ? this.sceneCtx.interior : 'none',
    });
  }

  public stopBgm(): void {
    if (this.bgmTimer !== null) {
      window.clearTimeout(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  private stopAmbientLoop(): void {
    if (this.ambientTimer !== null) {
      window.clearTimeout(this.ambientTimer);
      this.ambientTimer = null;
    }
  }

  private syncAmbientBeds(): void {
    if (!this.ctx || !this.windGain || !this.rainGain || !this.surfGain) return;
    const now = this.ctx.currentTime;
    const active = !this.muted && !this.paused && this.ambientVolume > 0.01;
    const profile = this.getAmbientProfile();
    const aVol = active ? this.ambientVolume : 0;

    this.windGain.gain.cancelScheduledValues(now);
    this.windGain.gain.setTargetAtTime(Math.max(0.0001, profile.windLevel * 0.085 * aVol), now, 0.35);

    this.rainGain.gain.cancelScheduledValues(now);
    this.rainGain.gain.setTargetAtTime(Math.max(0.0001, profile.rainLevel * 0.095 * aVol), now, 0.3);

    if (this.rainFilter) {
      this.rainFilter.frequency.setTargetAtTime(profile.indoorsMuffled ? 920 : 2250, now, 0.25);
    }
    if (this.windFilter) {
      this.windFilter.frequency.setTargetAtTime(
        this.sceneCtx.season === 'inverno' ? 540 : profile.indoorsMuffled ? 260 : 410,
        now,
        0.25
      );
    }

    this.surfGain.gain.cancelScheduledValues(now);
    this.surfGain.gain.setTargetAtTime(Math.max(0.0001, profile.surfLevel * 0.11 * aVol), now, 0.4);
  }

  private ensureAmbientLoop(): void {
    if (this.ambientTimer !== null || this.muted || this.paused || this.ambientVolume <= 0.01) return;
    this.scheduleNextAmbientEvent();
  }

  private scheduleNextAmbientEvent(): void {
    if (this.muted || this.paused || this.ambientVolume <= 0.01) {
      this.ambientTimer = null;
      return;
    }
    const delayMs = 1500 + Math.random() * 2300;
    this.ambientTimer = window.setTimeout(() => {
      this.ambientTimer = null;
      this.triggerAmbientOneShot();
      this.scheduleNextAmbientEvent();
    }, delayMs);
  }

  private triggerAmbientOneShot(): void {
    if (!this.ctx || this.ctx.state !== 'running' || this.muted || this.paused || this.ambientVolume <= 0.01) return;
    const p = this.getAmbientProfile();
    const v = this.ambientVolume;
    const now = this.ctx.currentTime;

    // 1. Songbirds (season-colored melodic chirps)
    if (p.birdsRate > 0 && Math.random() < p.birdsRate * 0.72) {
      this.playBirdChirp(now, v * 0.42);
    }

    // 2. Beach seagulls
    if (p.seagullsRate > 0 && Math.random() < p.seagullsRate * 0.55) {
      this.playSeagullCall(now, v * 0.36);
    }

    // 3. Farm animals (rooster early morning, chicken/cow/sheep/dog during day)
    if (p.animalsRate > 0 && Math.random() < p.animalsRate * 0.38) {
      if (this.sceneCtx.minutes < 450 && Math.random() < 0.45) {
        this.playRoosterCrow(now, v * 0.35);
      } else {
        const pick = Math.random();
        if (pick < 0.34) this.playAnimalSynth('chicken', now, v * 0.32);
        else if (pick < 0.62) this.playAnimalSynth('cow', now, v * 0.34);
        else if (pick < 0.84) this.playAnimalSynth('sheep', now, v * 0.3);
        else this.playAnimalSynth('dog', now, v * 0.3);
      }
    }

    // 4. Night crickets & gentle owl
    if (p.cricketsRate > 0 && Math.random() < p.cricketsRate * 0.75) {
      if (Math.random() < 0.22) {
        this.playOwlHoot(now, v * 0.34);
      } else {
        this.playCricketTrill(now, v * 0.3);
      }
    }

    // 5. Lake / rainy frogs
    if (p.frogsRate > 0 && Math.random() < p.frogsRate * 0.48) {
      this.playFrogCroak(now, v * 0.32);
    }

    // 6. Rain droplets plinking on leaves
    if (p.rainLevel > 0.3 && Math.random() < 0.55) {
      this.playWaterDrip(now, v * 0.25, 1100 + Math.random() * 700);
    }

    // 7. Mine cavern echoing water drip
    if (p.caveDripLevel > 0 && Math.random() < 0.65) {
      const f = 820 + Math.random() * 540;
      this.playWaterDrip(now, v * 0.36, f);
      this.playWaterDrip(now + 0.28, v * 0.14, f * 0.96);
    }
  }

  private playBirdChirp(now: number, vol: number): void {
    const base =
      this.sceneCtx.season === 'primavera'
        ? 2100 + Math.random() * 650
        : this.sceneCtx.season === 'verao'
          ? 2400 + Math.random() * 700
          : 1750 + Math.random() * 480;
    const notes = Math.random() < 0.5 ? 2 : 3;
    for (let i = 0; i < notes; i++) {
      const t = now + i * 0.11;
      this.playTone(base + i * 240, 0.075, 'sine', 0.055 * vol, t, base + 420 + i * 160);
    }
  }

  private playSeagullCall(now: number, vol: number): void {
    this.playTone(1750, 0.18, 'triangle', 0.05 * vol, now, 1180);
    this.playTone(1580, 0.14, 'sine', 0.04 * vol, now + 0.2, 1040);
  }

  private playRoosterCrow(now: number, vol: number): void {
    this.playTone(760, 0.08, 'sawtooth', 0.032 * vol, now, 980);
    this.playTone(940, 0.09, 'sawtooth', 0.032 * vol, now + 0.1, 1140);
    this.playTone(1180, 0.26, 'triangle', 0.05 * vol, now + 0.22, 820);
  }

  private playCricketTrill(now: number, vol: number): void {
    for (let i = 0; i < 4; i++) {
      const t = now + i * 0.06;
      this.playTone(4150 + (i % 2) * 180, 0.032, 'sine', 0.032 * vol, t);
    }
  }

  private playOwlHoot(now: number, vol: number): void {
    this.playTone(430, 0.16, 'sine', 0.055 * vol, now, 390);
    this.playTone(410, 0.28, 'sine', 0.055 * vol, now + 0.24, 345);
  }

  private playFrogCroak(now: number, vol: number): void {
    this.playTone(195, 0.09, 'triangle', 0.06 * vol, now, 280);
    this.playTone(215, 0.11, 'triangle', 0.055 * vol, now + 0.13, 165);
  }

  private playWaterDrip(now: number, vol: number, freq: number): void {
    this.playTone(freq, 0.065, 'sine', 0.05 * vol, now, freq * 1.45);
  }

  private playAnimalSynth(kind: 'chicken' | 'cow' | 'sheep' | 'dog' | 'horse', now: number, vol: number): void {
    if (kind === 'chicken') {
      this.playTone(740, 0.06, 'triangle', 0.08 * vol, now, 980);
      this.playTone(860, 0.06, 'triangle', 0.075 * vol, now + 0.08, 660);
      this.playTone(790, 0.07, 'triangle', 0.07 * vol, now + 0.16, 1020);
    } else if (kind === 'cow') {
      this.playTone(145, 0.34, 'sawtooth', 0.048 * vol, now, 118);
      this.playTone(148, 0.34, 'triangle', 0.07 * vol, now, 116);
    } else if (kind === 'sheep') {
      this.playTone(340, 0.08, 'triangle', 0.07 * vol, now, 395);
      this.playTone(385, 0.08, 'triangle', 0.068 * vol, now + 0.085, 325);
      this.playTone(365, 0.09, 'triangle', 0.065 * vol, now + 0.17, 300);
    } else if (kind === 'dog') {
      this.playTone(320, 0.075, 'sawtooth', 0.055 * vol, now, 190);
      this.playTone(360, 0.085, 'triangle', 0.085 * vol, now + 0.12, 210);
    } else if (kind === 'horse') {
      this.playTone(540, 0.1, 'triangle', 0.075 * vol, now, 780);
      this.playTone(760, 0.12, 'sawtooth', 0.036 * vol, now + 0.09, 440);
      this.playTone(460, 0.12, 'triangle', 0.06 * vol, now + 0.2, 320);
    }
  }

  private refreshTrack(resetStep: boolean): void {
    if (resetStep) {
      this.stopBgm();
      this.stepIndex = 0;
    }
    if (this.muted || this.paused || this.musicVolume <= 0.01) return;
    if (this.bgmTimer !== null) return;
    this.scheduleNextStep();
  }

  private scheduleNextStep(): void {
    if (this.muted || this.paused || this.musicVolume <= 0.01) {
      this.bgmTimer = null;
      return;
    }
    const song = this.getCurrentSong();
    const eighthMs = (60 / song.bpm / 2) * 1000;
    const isOffbeat = this.stepIndex % 2 === 1;
    const stepMs = eighthMs * (isOffbeat ? 1 - song.swing : 1 + song.swing);

    this.playSongStep(song, this.stepIndex);
    this.stepIndex = (this.stepIndex + 1) % song.lead.length;

    this.bgmTimer = window.setTimeout(() => {
      this.bgmTimer = null;
      this.scheduleNextStep();
    }, stepMs);
  }

  private playSongStep(song: SongDef, idx: number): void {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const vol = this.musicVolume;
    const stepSec = 60 / song.bpm / 2;

    const leadNote = song.lead[idx % song.lead.length];
    if (leadNote && leadNote !== '_' && NOTE_FREQ[leadNote]) {
      this.playTone(
        NOTE_FREQ[leadNote],
        stepSec * 0.88,
        song.leadWave,
        (song.leadWave === 'square' ? 0.032 : 0.062) * vol,
        now
      );
    }

    const harmNote = song.harmony[idx % song.harmony.length];
    if (harmNote && harmNote !== '_' && NOTE_FREQ[harmNote]) {
      this.playTone(
        NOTE_FREQ[harmNote],
        stepSec * 1.15,
        song.harmonyWave,
        (song.harmonyWave === 'square' ? 0.018 : 0.034) * vol,
        now
      );
    }

    const bassNote = song.bass[idx % song.bass.length];
    if (bassNote && bassNote !== '_' && NOTE_FREQ[bassNote]) {
      this.playTone(NOTE_FREQ[bassNote], stepSec * 0.92, 'triangle', 0.056 * vol, now);
    }

    if (song.hasDrums) {
      if (idx % 4 === 0) {
        this.playKick(now, 0.065 * vol);
      } else if (idx % 4 === 2) {
        this.playHiHat(now, 0.028 * vol, 0.055);
      } else if (idx % 2 === 1) {
        this.playHiHat(now, 0.014 * vol, 0.03);
      }
    }
  }

  private playKick(startTime: number, volume: number): void {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, startTime);
    osc.frequency.exponentialRampToValueAtTime(48, startTime + 0.09);
    gain.gain.setValueAtTime(volume, startTime);
    gain.gain.exponentialRampToValueAtTime(0.0008, startTime + 0.1);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + 0.11);
  }

  private playHiHat(startTime: number, volume: number, duration: number): void {
    if (!this.ctx || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(5200, startTime);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, startTime);
    gain.gain.exponentialRampToValueAtTime(0.0005, startTime + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(startTime);
    src.stop(startTime + duration + 0.01);
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    startTime?: number,
    endFreq?: number
  ): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const now = startTime ?? ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0008, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public play(kind: SoundEffectId): void {
    if (this.muted || this.sfxVolume <= 0.01) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const v = this.sfxVolume;

    switch (kind) {
      case 'hoe':
        this.playTone(170, 0.09, 'triangle', 0.14 * v, now, 85);
        break;
      case 'water':
        this.playTone(460, 0.07, 'sine', 0.08 * v, now, 720);
        this.playTone(620, 0.08, 'sine', 0.07 * v, now + 0.05, 860);
        break;
      case 'seed':
        this.playTone(520, 0.06, 'triangle', 0.09 * v, now, 680);
        break;
      case 'harvest':
        this.playTone(523, 0.08, 'triangle', 0.11 * v, now);
        this.playTone(659, 0.09, 'triangle', 0.11 * v, now + 0.06);
        this.playTone(784, 0.13, 'triangle', 0.11 * v, now + 0.12);
        break;
      case 'ship':
        this.playTone(340, 0.08, 'square', 0.06 * v, now, 520);
        this.playTone(660, 0.1, 'triangle', 0.09 * v, now + 0.07);
        break;
      case 'coin':
        this.playTone(987, 0.07, 'square', 0.055 * v, now);
        this.playTone(1318, 0.14, 'square', 0.055 * v, now + 0.065);
        break;
      case 'pet':
        this.playTone(660, 0.08, 'sine', 0.09 * v, now, 880);
        this.playTone(880, 0.11, 'sine', 0.09 * v, now + 0.08, 1046);
        break;
      case 'chicken_voice':
        this.playAnimalSynth('chicken', now, v * 1.15);
        break;
      case 'cow_voice':
        this.playAnimalSynth('cow', now, v * 1.15);
        break;
      case 'sheep_voice':
        this.playAnimalSynth('sheep', now, v * 1.15);
        break;
      case 'dog_bark':
        this.playAnimalSynth('dog', now, v * 1.2);
        break;
      case 'horse_neigh':
        this.playAnimalSynth('horse', now, v * 1.15);
        break;
      case 'secret_chime':
        this.playTone(587, 0.08, 'triangle', 0.12 * v, now);
        this.playTone(740, 0.08, 'triangle', 0.12 * v, now + 0.075);
        this.playTone(880, 0.09, 'triangle', 0.12 * v, now + 0.15);
        this.playTone(1174, 0.11, 'sine', 0.13 * v, now + 0.23);
        this.playTone(1480, 0.22, 'sine', 0.13 * v, now + 0.34);
        break;
      case 'talk':
        this.playTone(430 + Math.random() * 80, 0.055, 'triangle', 0.07 * v, now);
        break;
      case 'eat':
        this.playTone(320, 0.06, 'triangle', 0.09 * v, now, 420);
        this.playTone(420, 0.07, 'triangle', 0.09 * v, now + 0.07, 540);
        this.playTone(540, 0.09, 'triangle', 0.09 * v, now + 0.14, 680);
        break;
      case 'splash':
        this.playTone(300, 0.12, 'sine', 0.09 * v, now, 580);
        this.playTone(540, 0.15, 'triangle', 0.07 * v, now + 0.08, 220);
        break;
      case 'sleep':
        this.playTone(523, 0.16, 'sine', 0.08 * v, now);
        this.playTone(440, 0.18, 'sine', 0.08 * v, now + 0.14);
        this.playTone(349, 0.28, 'sine', 0.08 * v, now + 0.3);
        break;
      case 'mail':
        this.playTone(587, 0.08, 'triangle', 0.09 * v, now);
        this.playTone(880, 0.12, 'triangle', 0.09 * v, now + 0.08);
        break;
      case 'upgrade':
        this.playTone(523, 0.1, 'triangle', 0.11 * v, now);
        this.playTone(659, 0.1, 'triangle', 0.11 * v, now + 0.09);
        this.playTone(784, 0.12, 'triangle', 0.11 * v, now + 0.18);
        this.playTone(1046, 0.22, 'triangle', 0.12 * v, now + 0.28);
        break;
      case 'mine':
        this.playTone(760, 0.05, 'square', 0.07 * v, now, 320);
        this.playTone(420, 0.09, 'triangle', 0.11 * v, now + 0.04, 150);
        break;
      case 'quest':
        this.playTone(587, 0.09, 'triangle', 0.11 * v, now);
        this.playTone(740, 0.09, 'triangle', 0.11 * v, now + 0.08);
        this.playTone(880, 0.1, 'triangle', 0.11 * v, now + 0.16);
        this.playTone(1174, 0.22, 'triangle', 0.12 * v, now + 0.25);
        break;
      case 'cook':
        this.playTone(440, 0.07, 'sine', 0.09 * v, now, 587);
        this.playTone(659, 0.08, 'triangle', 0.09 * v, now + 0.08);
        this.playTone(880, 0.15, 'triangle', 0.1 * v, now + 0.16);
        break;
      case 'shear':
        this.playTone(900, 0.045, 'sawtooth', 0.04 * v, now, 480);
        this.playTone(840, 0.055, 'sawtooth', 0.04 * v, now + 0.055, 520);
        break;
      case 'whistle':
        this.playTone(920, 0.11, 'sine', 0.09 * v, now, 1340);
        this.playTone(1280, 0.14, 'sine', 0.09 * v, now + 0.12, 1080);
        break;
      case 'craft':
        this.playTone(380, 0.07, 'triangle', 0.1 * v, now, 520);
        this.playTone(540, 0.09, 'square', 0.05 * v, now + 0.07, 740);
        this.playTone(784, 0.14, 'triangle', 0.1 * v, now + 0.15);
        break;
      case 'fanfare':
        this.playTone(523, 0.1, 'triangle', 0.12 * v, now);
        this.playTone(659, 0.1, 'triangle', 0.12 * v, now + 0.09);
        this.playTone(784, 0.1, 'triangle', 0.12 * v, now + 0.18);
        this.playTone(1046, 0.16, 'triangle', 0.12 * v, now + 0.27);
        this.playTone(1318, 0.28, 'sine', 0.12 * v, now + 0.42);
        break;
      case 'firework':
        this.playTone(380, 0.18, 'sine', 0.07 * v, now, 1200);
        this.playHiHat(now + 0.18, 0.12 * v, 0.22);
        this.playTone(880, 0.16, 'triangle', 0.08 * v, now + 0.2, 440);
        break;
      case 'fish_bite':
        this.playTone(680, 0.06, 'square', 0.06 * v, now, 980);
        this.playTone(980, 0.08, 'square', 0.06 * v, now + 0.065, 1180);
        break;
      case 'error':
        this.playTone(210, 0.12, 'sawtooth', 0.055 * v, now, 145);
        break;
    }
  }
}

export const farmAudio = new FarmAudioEngine();
