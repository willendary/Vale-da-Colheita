import type { GamePhase, MusicTrackId, Season, SoundEffectId, Weather, ZoneId } from './types';

export const NOTE_FREQ: Record<string, number> = {
  E2: 82.41, F2: 87.31, Fs2: 92.5, G2: 98.0, Ab2: 103.83, A2: 110.0, Bb2: 116.54, B2: 123.47,
  C3: 130.81, Cs3: 138.59, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, Fs3: 185.0, G3: 196.0, Ab3: 207.65, A3: 220.0, Bb3: 233.08, B3: 246.94,
  C4: 261.63, Cs4: 277.18, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.0, Ab4: 415.3, A4: 440.0, Bb4: 466.16, B4: 493.88,
  C5: 523.25, Cs5: 554.37, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, Ab5: 830.61, A5: 880.0, Bb5: 932.33, B5: 987.77,
  C6: 1046.5, Cs6: 1108.73, D6: 1174.66, Eb6: 1244.51, E6: 1318.51, F6: 1396.91, Fs6: 1479.98, G6: 1567.98, A6: 1760.0,
};

/**
 * Late-1990s PS1 JRPG / General MIDI Acoustic Ensemble specification.
 * Strictly acoustic solo leads, acoustic string/plucked backing, acoustic upright bass,
 * and ONLY light acoustic percussion (marimba, glockenspiel, soft tambourine) or none.
 */
export type LeadInstrument = 'wood_flute' | 'clarinet' | 'oboe' | 'accordion' | 'celesta';
export type BackingInstrument = 'nylon_guitar' | 'pizzicato' | 'harp';
export type BassInstrument = 'upright_bass';
export type PercussionInstrument = 'none' | 'marimba' | 'glockenspiel' | 'tambourine';

export const ALLOWED_LEAD_INSTRUMENTS: readonly LeadInstrument[] = [
  'wood_flute',
  'clarinet',
  'oboe',
  'accordion',
  'celesta',
];

export const ALLOWED_BACKING_INSTRUMENTS: readonly BackingInstrument[] = [
  'nylon_guitar',
  'pizzicato',
  'harp',
];

export const ALLOWED_PERCUSSION_INSTRUMENTS: readonly PercussionInstrument[] = [
  'none',
  'marimba',
  'glockenspiel',
  'tambourine',
];

export const INSTRUMENT_LABELS: Record<
  LeadInstrument | BackingInstrument | BassInstrument | PercussionInstrument,
  string
> = {
  wood_flute: 'Flauta de Madeira',
  clarinet: 'Clarinete',
  oboe: 'Oboé',
  accordion: 'Acordeão',
  celesta: 'Celesta',
  nylon_guitar: 'Violão Dedilhado',
  pizzicato: 'Cordas Pizzicato',
  harp: 'Harpa',
  upright_bass: 'Contrabaixo Acústico',
  marimba: 'Marimba',
  glockenspiel: 'Glockenspiel',
  tambourine: 'Pandeiro Suave',
  none: 'Sem Percussão',
};

export interface SongDef {
  id: Exclude<MusicTrackId, 'auto'>;
  title: string;
  subtitle: string;
  bpm: number;
  swing: number;
  leadInstrument: LeadInstrument;
  backingInstrument: BackingInstrument;
  secondaryBackingInstrument?: BackingInstrument;
  bassInstrument: BassInstrument;
  percussion: PercussionInstrument;
  /** 64-step (16-bar A-A'-B-A'') whistleable melody. '~' sustains previous note, '_' rests. */
  lead: string[];
  /** 64-step acoustic accompaniment (fingerpicked guitar, pizzicato strings, or harp). */
  backing: string[];
  /** Optional 64-step second acoustic layer (e.g., harp arpeggios over nylon guitar). */
  secondaryBacking?: string[];
  /** 64-step acoustic upright double bass line. */
  bass: string[];
  /** Optional 64-step tuned percussion (marimba / glockenspiel) or 'x' / 'o' accents for tambourine. */
  percPattern?: string[];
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

/**
 * 17 Original Late-1990s PS1 JRPG / General MIDI Acoustic Soundtracks.
 * Every track features a 64-step (16-bar) lyrical, whistleable melody designed for
 * gentle, seamless, non-fatiguing continuous looping.
 */
export const SOUNDTRACK_LIST: SongDef[] = [
  // 1. TEMA PRINCIPAL — Recriado em estilo JRPG PS1 (Flauta de Madeira, Violão Dedilhado, Harpa & Contrabaixo)
  {
    id: 'title',
    title: 'Canção da Colina (Tema Principal)',
    subtitle: 'Tema Principal · Flauta de Madeira, Violão & Harpa',
    bpm: 104,
    swing: 0.02,
    leadInstrument: 'wood_flute',
    backingInstrument: 'nylon_guitar',
    secondaryBackingInstrument: 'harp',
    bassInstrument: 'upright_bass',
    percussion: 'none',
    lead: [
      // Frase A: motivo pastoral assoviável em Ré Maior (D-F#-A-B-A-F#-E-D)
      'D5', 'E5', 'Fs5', 'A5', 'B5', '~', 'A5', 'Fs5',
      'E5', '~', 'Fs5', 'E5', 'D5', '~', 'A4', '_',
      'B4', 'D5', 'G5', 'Fs5', 'E5', '~', 'D5', 'E5',
      'Fs5', '~', 'A5', '~', 'E5', '~', '_', '_',
      // Frase A': resposta ascendente luminosa até o D6
      'D5', 'E5', 'Fs5', 'A5', 'B5', 'Cs6', 'D6', '~',
      'B5', '~', 'A5', 'Fs5', 'E5', '~', 'D5', '_',
      // Frase B -> A'': ponte nostálgica em Sol e Si menor voltando suavemente para casa
      'G5', '~', 'A5', 'B5', 'A5', 'Fs5', 'D5', 'B4',
      'E5', 'Fs5', 'G5', 'E5', 'D5', '~', '~', '_',
    ],
    backing: [
      'D4', 'A4', 'Fs4', 'A4', 'B3', 'Fs4', 'D4', 'Fs4',
      'G3', 'D4', 'B4', 'D4', 'D4', 'A4', 'Fs4', 'A4',
      'G3', 'D4', 'G4', 'B4', 'A3', 'E4', 'A4', 'Cs5',
      'D4', 'A4', 'Fs4', 'A4', 'A3', 'E4', 'G4', 'E4',
      'D4', 'A4', 'Fs4', 'A4', 'B3', 'Fs4', 'D4', 'Fs4',
      'G3', 'D4', 'B4', 'D4', 'A3', 'E4', 'A4', 'E4',
      'G3', 'D4', 'B4', 'D4', 'Fs3', 'D4', 'B3', 'Fs4',
      'E3', 'B3', 'A3', 'G4', 'D4', 'A4', 'Fs4', 'D4',
    ],
    secondaryBacking: [
      'A5', '_', '_', '_', 'Fs5', '_', '_', '_',
      'D5', '_', '_', '_', 'A4', '_', 'D5', '_',
      'B4', '_', '_', '_', 'Cs5', '_', '_', '_',
      'D5', '_', 'Fs5', '_', 'E5', '_', '_', '_',
      'A5', '_', '_', '_', 'Fs5', '_', 'B5', '_',
      'G5', '_', '_', '_', 'E5', '_', 'A4', '_',
      'B4', '_', 'D5', '_', 'A4', '_', 'Fs4', '_',
      'G4', '_', 'A4', '_', 'Fs5', '_', 'A5', '_',
    ],
    bass: [
      'D3', '_', 'A2', '_', 'B2', '_', 'Fs2', '_',
      'G2', '_', 'D3', '_', 'D3', '_', 'A2', '_',
      'G2', '_', 'D3', '_', 'A2', '_', 'E3', '_',
      'D3', '_', 'A2', '_', 'A2', '_', 'E3', 'G2',
      'D3', '_', 'A2', '_', 'B2', '_', 'Fs2', '_',
      'G2', '_', 'D3', '_', 'A2', '_', 'E3', '_',
      'G2', '_', 'D3', '_', 'Fs2', '_', 'B2', '_',
      'E2', '_', 'A2', '_', 'D3', '_', 'A2', '_',
    ],
  },

  // 2. PRIMAVERA — Manhã no Vale (Flauta de Madeira, Violão Dedilhado, Contrabaixo & Pandeiro Suave)
  {
    id: 'primavera',
    title: 'Manhã no Vale',
    subtitle: 'Fazenda · Primavera (Flauta, Violão & Pandeiro)',
    bpm: 120,
    swing: 0.03,
    leadInstrument: 'wood_flute',
    backingInstrument: 'nylon_guitar',
    bassInstrument: 'upright_bass',
    percussion: 'tambourine',
    lead: [
      'G5', 'A5', 'B5', '~', 'D6', 'B5', 'A5', 'G5',
      'E5', '~', 'G5', 'E5', 'D5', '~', 'B4', '_',
      'C5', 'D5', 'E5', 'G5', 'Fs5', '~', 'E5', 'D5',
      'B4', 'D5', 'G5', 'A5', 'B5', '~', 'A5', '_',
      'G5', 'A5', 'B5', '~', 'D6', 'E6', 'D6', 'B5',
      'C6', '~', 'B5', 'A5', 'G5', '~', 'E5', '_',
      'D5', 'E5', 'G5', 'A5', 'B5', 'A5', 'G5', 'E5',
      'D5', 'Fs5', 'A5', 'Fs5', 'G5', '~', '~', '_',
    ],
    backing: [
      'G4', 'B4', 'D5', 'B4', 'E4', 'G4', 'B4', 'G4',
      'C4', 'E4', 'G4', 'E4', 'G4', 'B4', 'D5', 'B4',
      'C4', 'E4', 'G4', 'E4', 'D4', 'Fs4', 'A4', 'Fs4',
      'G4', 'B4', 'D5', 'B4', 'D4', 'Fs4', 'A4', 'Fs4',
      'G4', 'B4', 'D5', 'B4', 'E4', 'G4', 'B4', 'G4',
      'C4', 'E4', 'G4', 'E4', 'E4', 'G4', 'B4', 'G4',
      'C4', 'E4', 'G4', 'E4', 'G4', 'B4', 'D5', 'B4',
      'D4', 'Fs4', 'A4', 'Fs4', 'G4', 'B4', 'D5', 'G4',
    ],
    bass: [
      'G2', '_', 'D3', '_', 'E2', '_', 'B2', '_',
      'C3', '_', 'G2', '_', 'G2', '_', 'D3', '_',
      'C3', '_', 'G2', '_', 'D3', '_', 'A2', '_',
      'G2', '_', 'B2', '_', 'D3', '_', 'A2', '_',
      'G2', '_', 'D3', '_', 'E2', '_', 'B2', '_',
      'C3', '_', 'G2', '_', 'E2', '_', 'B2', '_',
      'C3', '_', 'G2', '_', 'G2', '_', 'D3', '_',
      'D3', '_', 'A2', '_', 'G2', '_', 'D3', '_',
    ],
    percPattern: [
      '_', '_', 'x', '_', '_', '_', 'x', 'o',
      '_', '_', 'x', '_', '_', '_', 'x', '_',
      '_', '_', 'x', '_', '_', '_', 'x', 'o',
      '_', '_', 'x', '_', 'o', '_', 'x', '_',
      '_', '_', 'x', '_', '_', '_', 'x', 'o',
      '_', '_', 'x', '_', '_', '_', 'x', '_',
      '_', '_', 'x', '_', '_', '_', 'x', 'o',
      '_', '_', 'x', '_', 'o', '_', '_', '_',
    ],
  },

  // 3. VERÃO — Brisa Dourada (Acordeão, Violão Dedilhado, Contrabaixo & Marimba)
  {
    id: 'verao',
    title: 'Brisa Dourada',
    subtitle: 'Fazenda · Verão (Acordeão, Violão & Marimba)',
    bpm: 126,
    swing: 0.05,
    leadInstrument: 'accordion',
    backingInstrument: 'nylon_guitar',
    bassInstrument: 'upright_bass',
    percussion: 'marimba',
    lead: [
      'E5', 'G5', 'A5', '~', 'C6', 'A5', 'G5', 'E5',
      'D5', 'E5', 'G5', '~', 'E5', '~', 'C5', '_',
      'F5', 'G5', 'A5', 'C6', 'B5', '~', 'A5', 'G5',
      'E5', 'G5', 'A5', 'B5', 'G5', '~', '_', '_',
      'E5', 'G5', 'A5', '~', 'C6', 'D6', 'C6', 'A5',
      'G5', '~', 'E5', 'D5', 'C5', '~', 'G4', '_',
      'A4', 'C5', 'F5', 'E5', 'D5', 'E5', 'G5', 'A5',
      'G5', 'E5', 'D5', 'B4', 'C5', '~', '~', '_',
    ],
    backing: [
      'C4', 'G4', 'E4', 'G4', 'A3', 'E4', 'C4', 'E4',
      'G3', 'D4', 'B4', 'D4', 'C4', 'G4', 'E4', 'G4',
      'F3', 'C4', 'A4', 'C4', 'G3', 'D4', 'B4', 'D4',
      'C4', 'G4', 'E4', 'G4', 'G3', 'D4', 'B4', 'D4',
      'C4', 'G4', 'E4', 'G4', 'A3', 'E4', 'C4', 'E4',
      'E3', 'B3', 'G4', 'B3', 'C4', 'G4', 'E4', 'G4',
      'F3', 'C4', 'A4', 'C4', 'G3', 'D4', 'B4', 'D4',
      'G3', 'D4', 'F4', 'D4', 'C4', 'G4', 'E4', 'C4',
    ],
    bass: [
      'C3', '_', 'G2', '_', 'A2', '_', 'E2', '_',
      'G2', '_', 'D3', '_', 'C3', '_', 'G2', '_',
      'F2', '_', 'C3', '_', 'G2', '_', 'D3', '_',
      'C3', '_', 'E2', '_', 'G2', '_', 'D3', '_',
      'C3', '_', 'G2', '_', 'A2', '_', 'E2', '_',
      'E2', '_', 'B2', '_', 'C3', '_', 'G2', '_',
      'F2', '_', 'C3', '_', 'G2', '_', 'D3', '_',
      'G2', '_', 'B2', '_', 'C3', '_', 'G2', '_',
    ],
    percPattern: [
      '_', 'E4', '_', 'G4', '_', 'C4', '_', 'E4',
      '_', 'D4', '_', 'G4', '_', 'E4', '_', 'G4',
      '_', 'F4', '_', 'A4', '_', 'G4', '_', 'B4',
      '_', 'E4', '_', 'G4', '_', 'D4', '_', '_',
      '_', 'E4', '_', 'G4', '_', 'C4', '_', 'E4',
      '_', 'B3', '_', 'E4', '_', 'E4', '_', 'G4',
      '_', 'F4', '_', 'A4', '_', 'G4', '_', 'B4',
      '_', 'D4', '_', 'G4', '_', 'C4', '_', '_',
    ],
  },

  // 4. OUTONO — Dança das Folhas (Oboé, Cordas Pizzicato, Contrabaixo & Pandeiro Suave)
  {
    id: 'outono',
    title: 'Dança das Folhas',
    subtitle: 'Fazenda · Outono (Oboé, Pizzicato & Pandeiro)',
    bpm: 114,
    swing: 0.03,
    leadInstrument: 'oboe',
    backingInstrument: 'pizzicato',
    bassInstrument: 'upright_bass',
    percussion: 'tambourine',
    lead: [
      'D5', 'E5', 'F5', 'A5', 'G5', '~', 'F5', 'E5',
      'D5', '~', 'C5', 'D5', 'E5', '~', 'A4', '_',
      'F5', 'G5', 'A5', 'Bb5', 'A5', '~', 'G5', 'F5',
      'E5', 'F5', 'G5', 'E5', 'A5', '~', '_', '_',
      'Bb5', '~', 'A5', 'G5', 'F5', 'G5', 'A5', '~',
      'G5', 'F5', 'E5', 'D5', 'C5', '~', 'A4', '_',
      'D5', 'E5', 'F5', 'G5', 'A5', 'G5', 'F5', 'E5',
      'D5', 'E5', 'F5', 'Cs5', 'D5', '~', '~', '_',
    ],
    backing: [
      'D4', 'F4', 'A4', 'F4', 'C4', 'E4', 'G4', 'E4',
      'Bb3', 'D4', 'F4', 'D4', 'A3', 'Cs4', 'E4', 'Cs4',
      'D4', 'F4', 'A4', 'F4', 'Bb3', 'D4', 'F4', 'D4',
      'C4', 'E4', 'G4', 'E4', 'A3', 'E4', 'A4', 'E4',
      'G3', 'Bb3', 'D4', 'Bb3', 'D4', 'F4', 'A4', 'F4',
      'C4', 'E4', 'G4', 'E4', 'F3', 'A3', 'C4', 'A3',
      'G3', 'Bb3', 'D4', 'Bb3', 'A3', 'D4', 'F4', 'D4',
      'A3', 'Cs4', 'E4', 'G4', 'D4', 'F4', 'A4', 'D4',
    ],
    bass: [
      'D3', '_', 'A2', '_', 'C3', '_', 'G2', '_',
      'Bb2', '_', 'F2', '_', 'A2', '_', 'E2', '_',
      'D3', '_', 'A2', '_', 'Bb2', '_', 'F2', '_',
      'C3', '_', 'G2', '_', 'A2', '_', 'E2', '_',
      'G2', '_', 'D3', '_', 'D3', '_', 'A2', '_',
      'C3', '_', 'G2', '_', 'F2', '_', 'C3', '_',
      'G2', '_', 'Bb2', '_', 'A2', '_', 'D3', '_',
      'A2', '_', 'E2', '_', 'D3', '_', 'A2', '_',
    ],
    percPattern: [
      '_', '_', 'x', '_', '_', '_', 'o', '_',
      '_', '_', 'x', '_', '_', '_', 'o', '_',
      '_', '_', 'x', '_', '_', '_', 'o', '_',
      '_', '_', 'x', '_', '_', '_', '_', '_',
      '_', '_', 'x', '_', '_', '_', 'o', '_',
      '_', '_', 'x', '_', '_', '_', 'o', '_',
      '_', '_', 'x', '_', '_', '_', 'o', '_',
      '_', '_', 'x', '_', '_', '_', '_', '_',
    ],
  },

  // 5. INVERNO — Cristais de Neve (Celesta, Harpa & Contrabaixo · Sem Percussão)
  {
    id: 'inverno',
    title: 'Cristais de Neve',
    subtitle: 'Fazenda · Inverno (Celesta, Harpa & Contrabaixo)',
    bpm: 98,
    swing: 0,
    leadInstrument: 'celesta',
    backingInstrument: 'harp',
    bassInstrument: 'upright_bass',
    percussion: 'none',
    lead: [
      'E5', '~', 'G5', 'C6', 'B5', '~', 'A5', 'G5',
      'E5', '~', 'D5', 'C5', 'D5', '~', '_', '_',
      'F5', '~', 'A5', 'G5', 'F5', 'E5', 'D5', 'C5',
      'B4', '~', 'D5', 'F5', 'E5', '~', '_', '_',
      'G5', '~', 'C6', 'D6', 'E6', '~', 'D6', 'C6',
      'A5', '~', 'G5', 'F5', 'E5', '~', 'G5', '_',
      'F5', 'A5', 'G5', 'E5', 'D5', 'F5', 'E5', 'D5',
      'C5', '~', 'G4', 'B4', 'C5', '~', '~', '_',
    ],
    backing: [
      'C4', 'E4', 'G4', 'C5', 'A3', 'E4', 'A4', 'C5',
      'F3', 'C4', 'F4', 'A4', 'G3', 'D4', 'G4', 'B4',
      'F3', 'A3', 'C4', 'F4', 'C4', 'E4', 'G4', 'C5',
      'G3', 'B3', 'D4', 'G4', 'C4', 'E4', 'G4', 'C5',
      'C4', 'E4', 'G4', 'C5', 'E4', 'G4', 'B4', 'E5',
      'F3', 'A3', 'C4', 'F4', 'C4', 'E4', 'G4', 'C5',
      'D4', 'F4', 'A4', 'D5', 'G3', 'B3', 'D4', 'G4',
      'C4', 'E4', 'G4', 'B4', 'C5', 'G4', 'E4', 'C4',
    ],
    bass: [
      'C3', '_', '_', '_', 'A2', '_', '_', '_',
      'F2', '_', '_', '_', 'G2', '_', '_', '_',
      'F2', '_', '_', '_', 'C3', '_', '_', '_',
      'G2', '_', '_', '_', 'C3', '_', '_', '_',
      'C3', '_', '_', '_', 'E2', '_', '_', '_',
      'F2', '_', '_', '_', 'C3', '_', '_', '_',
      'D3', '_', '_', '_', 'G2', '_', '_', '_',
      'C3', '_', 'G2', '_', 'C3', '_', '_', '_',
    ],
  },

  // 6. VILA MINERAL — Praça da Vila (Acordeão, Cordas Pizzicato, Contrabaixo & Pandeiro)
  {
    id: 'village',
    title: 'Praça da Vila do Rio Claro',
    subtitle: 'Vila · Acordeão, Pizzicato & Pandeiro',
    bpm: 124,
    swing: 0.04,
    leadInstrument: 'accordion',
    backingInstrument: 'pizzicato',
    bassInstrument: 'upright_bass',
    percussion: 'tambourine',
    lead: [
      'C5', 'E5', 'G5', 'A5', 'G5', '~', 'E5', 'C5',
      'D5', 'F5', 'A5', 'G5', 'E5', '~', 'C5', '_',
      'F5', 'A5', 'G5', 'E5', 'D5', 'F5', 'E5', 'C5',
      'D5', 'E5', 'F5', 'A5', 'G5', '~', '_', '_',
      'E5', 'G5', 'C6', 'B5', 'A5', '~', 'G5', 'E5',
      'F5', 'A5', 'G5', 'F5', 'E5', '~', 'D5', '_',
      'C5', 'E5', 'G5', 'C6', 'B5', 'A5', 'G5', 'F5',
      'E5', 'D5', 'C5', 'D5', 'C5', '~', '~', '_',
    ],
    backing: [
      '_', 'E4', '_', 'G4', '_', 'E4', '_', 'G4',
      '_', 'F4', '_', 'A4', '_', 'E4', '_', 'G4',
      '_', 'F4', '_', 'A4', '_', 'D4', '_', 'F4',
      '_', 'D4', '_', 'F4', '_', 'G4', '_', 'B4',
      '_', 'G4', '_', 'C5', '_', 'A4', '_', 'C5',
      '_', 'A4', '_', 'C5', '_', 'G4', '_', 'B4',
      '_', 'E4', '_', 'G4', '_', 'F4', '_', 'A4',
      '_', 'G4', '_', 'B4', '_', 'E4', '_', 'C4',
    ],
    bass: [
      'C3', '_', 'G2', '_', 'C3', '_', 'G2', '_',
      'D3', '_', 'G2', '_', 'C3', '_', 'G2', '_',
      'F2', '_', 'C3', '_', 'D3', '_', 'A2', '_',
      'G2', '_', 'D3', '_', 'G2', '_', 'B2', '_',
      'C3', '_', 'E2', '_', 'F2', '_', 'C3', '_',
      'D3', '_', 'G2', '_', 'C3', '_', 'G2', '_',
      'A2', '_', 'E2', '_', 'F2', '_', 'D3', '_',
      'G2', '_', 'B2', '_', 'C3', '_', 'G2', '_',
    ],
    percPattern: [
      '_', '_', 'x', '_', '_', '_', 'x', 'o',
      '_', '_', 'x', '_', '_', '_', 'x', '_',
      '_', '_', 'x', '_', '_', '_', 'x', 'o',
      '_', '_', 'x', '_', 'o', '_', 'x', '_',
      '_', '_', 'x', '_', '_', '_', 'x', 'o',
      '_', '_', 'x', '_', '_', '_', 'x', '_',
      '_', '_', 'x', '_', '_', '_', 'x', 'o',
      '_', '_', 'x', '_', 'o', '_', '_', '_',
    ],
  },

  // 7. BOSQUE & LAGO — Sussurro da Fonte (Flauta de Madeira, Harpa & Contrabaixo · Sem Percussão)
  {
    id: 'lake',
    title: 'Sussurro da Fonte',
    subtitle: 'Bosque & Lago · Flauta de Madeira & Harpa',
    bpm: 96,
    swing: 0,
    leadInstrument: 'wood_flute',
    backingInstrument: 'harp',
    bassInstrument: 'upright_bass',
    percussion: 'none',
    lead: [
      'E5', '~', 'A5', 'B5', 'C6', '~', 'B5', 'A5',
      'G5', '~', 'E5', 'D5', 'E5', '~', '_', '_',
      'A5', '~', 'G5', 'E5', 'D5', 'E5', 'G5', '~',
      'F5', '~', 'E5', 'D5', 'C5', '~', '_', '_',
      'E5', 'G5', 'A5', 'B5', 'C6', '~', 'D6', 'C6',
      'B5', '~', 'A5', 'G5', 'E5', '~', 'D5', '_',
      'C5', 'D5', 'E5', 'G5', 'A5', 'G5', 'E5', 'D5',
      'E5', '~', 'G5', 'E5', 'A4', '~', '~', '_',
    ],
    backing: [
      'A3', 'C4', 'E4', 'A4', 'F3', 'A3', 'C4', 'F4',
      'G3', 'B3', 'D4', 'G4', 'E3', 'G3', 'B3', 'E4',
      'F3', 'A3', 'C4', 'F4', 'G3', 'B3', 'D4', 'G4',
      'D3', 'F3', 'A3', 'D4', 'C3', 'E3', 'G3', 'C4',
      'A3', 'C4', 'E4', 'A4', 'F3', 'A3', 'C4', 'F4',
      'G3', 'B3', 'D4', 'G4', 'E3', 'G3', 'B3', 'E4',
      'F3', 'A3', 'C4', 'E4', 'G3', 'B3', 'D4', 'G4',
      'E3', 'B3', 'E4', 'G4', 'A3', 'C4', 'E4', 'A4',
    ],
    bass: [
      'A2', '_', '_', '_', 'F2', '_', '_', '_',
      'G2', '_', '_', '_', 'E2', '_', '_', '_',
      'F2', '_', '_', '_', 'G2', '_', '_', '_',
      'D3', '_', '_', '_', 'C3', '_', '_', '_',
      'A2', '_', '_', '_', 'F2', '_', '_', '_',
      'G2', '_', '_', '_', 'E2', '_', '_', '_',
      'F2', '_', '_', '_', 'G2', '_', '_', '_',
      'E2', '_', '_', '_', 'A2', '_', 'E2', '_',
    ],
  },

  // 8. POMAR DAS COLINAS — Oboé, Violão Dedilhado, Contrabaixo & Glockenspiel
  {
    id: 'orchard',
    title: 'Pomar das Colinas',
    subtitle: 'Pomar · Oboé, Violão & Glockenspiel',
    bpm: 114,
    swing: 0.03,
    leadInstrument: 'oboe',
    backingInstrument: 'nylon_guitar',
    bassInstrument: 'upright_bass',
    percussion: 'glockenspiel',
    lead: [
      'F5', 'G5', 'A5', '~', 'C6', 'A5', 'G5', 'F5',
      'D5', '~', 'F5', 'D5', 'C5', '~', 'A4', '_',
      'Bb4', 'C5', 'D5', 'F5', 'A5', '~', 'G5', 'F5',
      'G5', 'A5', 'Bb5', 'G5', 'A5', '~', '_', '_',
      'F5', 'G5', 'A5', '~', 'C6', 'D6', 'C6', 'A5',
      'Bb5', '~', 'A5', 'G5', 'F5', '~', 'D5', '_',
      'C5', 'D5', 'F5', 'A5', 'G5', 'F5', 'D5', 'C5',
      'D5', 'F5', 'G5', 'E5', 'F5', '~', '~', '_',
    ],
    backing: [
      'F4', 'A4', 'C5', 'A4', 'D4', 'F4', 'A4', 'F4',
      'Bb3', 'D4', 'F4', 'D4', 'F4', 'A4', 'C5', 'A4',
      'Bb3', 'D4', 'F4', 'D4', 'F4', 'A4', 'C5', 'A4',
      'G3', 'Bb3', 'D4', 'Bb3', 'C4', 'E4', 'G4', 'E4',
      'F4', 'A4', 'C5', 'A4', 'D4', 'F4', 'A4', 'F4',
      'Bb3', 'D4', 'F4', 'D4', 'G3', 'Bb3', 'D4', 'Bb3',
      'F4', 'A4', 'C5', 'A4', 'Bb3', 'D4', 'F4', 'D4',
      'C4', 'E4', 'G4', 'E4', 'F4', 'A4', 'C5', 'F4',
    ],
    bass: [
      'F2', '_', 'C3', '_', 'D3', '_', 'A2', '_',
      'Bb2', '_', 'F2', '_', 'F2', '_', 'C3', '_',
      'Bb2', '_', 'F2', '_', 'F2', '_', 'C3', '_',
      'G2', '_', 'D3', '_', 'C3', '_', 'G2', '_',
      'F2', '_', 'C3', '_', 'D3', '_', 'A2', '_',
      'Bb2', '_', 'F2', '_', 'G2', '_', 'D3', '_',
      'F2', '_', 'C3', '_', 'Bb2', '_', 'F2', '_',
      'C3', '_', 'G2', '_', 'F2', '_', 'C3', '_',
    ],
    percPattern: [
      'C6', '_', '_', '_', '_', '_', 'A5', '_',
      '_', '_', 'F5', '_', '_', '_', '_', '_',
      'D6', '_', '_', '_', '_', '_', 'C6', '_',
      '_', '_', 'G5', '_', 'A5', '_', '_', '_',
      'C6', '_', '_', '_', '_', '_', 'D6', '_',
      '_', '_', 'Bb5', '_', '_', '_', '_', '_',
      'A5', '_', '_', '_', 'G5', '_', '_', '_',
      '_', '_', 'E5', '_', 'F5', '_', 'C6', '_',
    ],
  },

  // 9. PRAIA MINERAL — Ondas da Praia (Clarinete, Violão Dedilhado, Contrabaixo & Marimba)
  {
    id: 'beach',
    title: 'Ondas da Praia do Rio Claro',
    subtitle: 'Praia · Clarinete, Violão & Marimba',
    bpm: 124,
    swing: 0.06,
    leadInstrument: 'clarinet',
    backingInstrument: 'nylon_guitar',
    bassInstrument: 'upright_bass',
    percussion: 'marimba',
    lead: [
      'G5', '~', 'E5', 'G5', 'A5', '~', 'G5', 'E5',
      'D5', 'E5', 'G5', 'A5', 'G5', '~', 'E5', '_',
      'C6', '~', 'A5', 'G5', 'E5', 'G5', 'A5', '~',
      'B5', 'A5', 'G5', 'E5', 'D5', '~', '_', '_',
      'E5', 'G5', 'A5', 'C6', 'B5', '~', 'A5', 'G5',
      'A5', '~', 'G5', 'E5', 'D5', '~', 'C5', '_',
      'F5', 'A5', 'G5', 'E5', 'D5', 'E5', 'G5', 'A5',
      'G5', 'E5', 'D5', 'B4', 'C5', '~', '~', '_',
    ],
    backing: [
      'C4', 'E4', 'G4', '_', 'F3', 'A3', 'C4', '_',
      'G3', 'B3', 'D4', '_', 'C4', 'E4', 'G4', '_',
      'F3', 'A3', 'C4', '_', 'C4', 'E4', 'G4', '_',
      'G3', 'B3', 'D4', '_', 'G3', 'B3', 'D4', '_',
      'C4', 'E4', 'G4', '_', 'E3', 'G3', 'B3', '_',
      'F3', 'A3', 'C4', '_', 'G3', 'B3', 'D4', '_',
      'F3', 'A3', 'C4', '_', 'C4', 'E4', 'G4', '_',
      'G3', 'B3', 'D4', '_', 'C4', 'E4', 'G4', 'C4',
    ],
    bass: [
      'C3', '_', 'G2', 'C3', 'F2', '_', 'C3', 'F2',
      'G2', '_', 'D3', 'G2', 'C3', '_', 'G2', '_',
      'F2', '_', 'C3', 'F2', 'C3', '_', 'G2', 'C3',
      'G2', '_', 'D3', 'G2', 'G2', '_', 'D3', '_',
      'C3', '_', 'G2', 'C3', 'E2', '_', 'B2', 'E2',
      'F2', '_', 'C3', 'F2', 'G2', '_', 'D3', '_',
      'F2', '_', 'C3', 'F2', 'C3', '_', 'G2', 'C3',
      'G2', '_', 'D3', 'G2', 'C3', '_', 'G2', '_',
    ],
    percPattern: [
      '_', 'G4', '_', 'E4', '_', 'A4', '_', 'F4',
      '_', 'B4', '_', 'G4', '_', 'G4', '_', 'E4',
      '_', 'A4', '_', 'F4', '_', 'G4', '_', 'E4',
      '_', 'D4', '_', 'G4', '_', 'B4', '_', '_',
      '_', 'G4', '_', 'E4', '_', 'B4', '_', 'G4',
      '_', 'A4', '_', 'F4', '_', 'G4', '_', 'D4',
      '_', 'A4', '_', 'F4', '_', 'G4', '_', 'E4',
      '_', 'D4', '_', 'G4', '_', 'C4', '_', '_',
    ],
  },

  // 10. MINA DE CRISTAL — Ecos da Mina (Clarinete, Cordas Pizzicato, Contrabaixo & Marimba)
  {
    id: 'mine',
    title: 'Ecos da Mina de Cristal',
    subtitle: 'Mina · Clarinete, Pizzicato & Marimba',
    bpm: 112,
    swing: 0,
    leadInstrument: 'clarinet',
    backingInstrument: 'pizzicato',
    bassInstrument: 'upright_bass',
    percussion: 'marimba',
    lead: [
      'E5', 'Fs5', 'G5', 'B5', 'A5', '~', 'G5', 'Fs5',
      'E5', '~', 'D5', 'B4', 'E5', '~', '_', '_',
      'G5', 'A5', 'B5', 'C6', 'B5', '~', 'A5', 'G5',
      'Fs5', 'G5', 'A5', 'Fs5', 'B5', '~', '_', '_',
      'C6', '~', 'B5', 'A5', 'G5', 'A5', 'B5', '~',
      'A5', 'G5', 'Fs5', 'E5', 'D5', '~', 'B4', '_',
      'E5', 'G5', 'A5', 'B5', 'G5', 'Fs5', 'E5', 'D5',
      'B4', 'D5', 'Fs5', 'D5', 'E5', '~', '~', '_',
    ],
    backing: [
      'E4', '_', 'G4', 'B4', 'D4', '_', 'Fs4', 'A4',
      'C4', '_', 'E4', 'G4', 'B3', '_', 'Fs4', 'B4',
      'E4', '_', 'G4', 'B4', 'C4', '_', 'E4', 'G4',
      'D4', '_', 'Fs4', 'A4', 'B3', '_', 'D4', 'Fs4',
      'A3', '_', 'C4', 'E4', 'E4', '_', 'G4', 'B4',
      'D4', '_', 'Fs4', 'A4', 'G3', '_', 'B3', 'D4',
      'C4', '_', 'E4', 'G4', 'D4', '_', 'Fs4', 'A4',
      'B3', '_', 'Fs4', 'A4', 'E4', 'G4', 'B4', 'E4',
    ],
    bass: [
      'E2', '_', 'B2', '_', 'D3', '_', 'A2', '_',
      'C3', '_', 'G2', '_', 'B2', '_', 'Fs2', '_',
      'E2', '_', 'B2', '_', 'C3', '_', 'G2', '_',
      'D3', '_', 'A2', '_', 'B2', '_', 'Fs2', '_',
      'A2', '_', 'E2', '_', 'E2', '_', 'B2', '_',
      'D3', '_', 'A2', '_', 'G2', '_', 'D3', '_',
      'C3', '_', 'G2', '_', 'D3', '_', 'A2', '_',
      'B2', '_', 'Fs2', '_', 'E2', '_', 'B2', '_',
    ],
    percPattern: [
      '_', 'B4', '_', '_', '_', 'A4', '_', '_',
      '_', 'G4', '_', '_', '_', 'Fs4', '_', '_',
      '_', 'B4', '_', '_', '_', 'G4', '_', '_',
      '_', 'A4', '_', '_', '_', 'Fs4', '_', '_',
      '_', 'E4', '_', '_', '_', 'B4', '_', '_',
      '_', 'A4', '_', '_', '_', 'G4', '_', '_',
      '_', 'G4', '_', '_', '_', 'Fs4', '_', '_',
      '_', 'D4', '_', '_', '_', 'E4', '_', '_',
    ],
  },

  // 11. CASA DA FAZENDA — Lareira Aconchegante (Clarinete, Violão Dedilhado & Contrabaixo · Sem Percussão)
  {
    id: 'house',
    title: 'Lareira Aconchegante',
    subtitle: 'Casa · Clarinete & Violão Dedilhado',
    bpm: 94,
    swing: 0.03,
    leadInstrument: 'clarinet',
    backingInstrument: 'nylon_guitar',
    bassInstrument: 'upright_bass',
    percussion: 'none',
    lead: [
      'C5', '~', 'E5', 'G5', 'A5', '~', 'G5', 'E5',
      'F5', '~', 'E5', 'D5', 'C5', '~', 'G4', '_',
      'A4', 'C5', 'F5', 'E5', 'D5', '~', 'C5', 'D5',
      'E5', '~', 'G5', '~', 'D5', '~', '_', '_',
      'C5', '~', 'E5', 'G5', 'A5', 'B5', 'C6', '~',
      'A5', '~', 'G5', 'E5', 'D5', '~', 'C5', '_',
      'F5', '~', 'E5', 'D5', 'C5', 'D5', 'E5', 'G5',
      'E5', 'D5', 'C5', 'B4', 'C5', '~', '~', '_',
    ],
    backing: [
      'C4', 'G4', 'E4', 'G4', 'A3', 'E4', 'C4', 'E4',
      'F3', 'C4', 'A4', 'C4', 'C4', 'G4', 'E4', 'G4',
      'F3', 'C4', 'A4', 'C4', 'G3', 'D4', 'B4', 'D4',
      'C4', 'G4', 'E4', 'G4', 'G3', 'D4', 'B4', 'D4',
      'C4', 'G4', 'E4', 'G4', 'A3', 'E4', 'C4', 'E4',
      'F3', 'C4', 'A4', 'C4', 'G3', 'D4', 'B4', 'D4',
      'F3', 'C4', 'A4', 'C4', 'C4', 'G4', 'E4', 'G4',
      'G3', 'D4', 'F4', 'D4', 'C4', 'G4', 'E4', 'C4',
    ],
    bass: [
      'C3', '_', 'G2', '_', 'A2', '_', 'E2', '_',
      'F2', '_', 'C3', '_', 'C3', '_', 'G2', '_',
      'F2', '_', 'C3', '_', 'G2', '_', 'D3', '_',
      'C3', '_', 'G2', '_', 'G2', '_', 'D3', '_',
      'C3', '_', 'G2', '_', 'A2', '_', 'E2', '_',
      'F2', '_', 'C3', '_', 'G2', '_', 'D3', '_',
      'F2', '_', 'C3', '_', 'C3', '_', 'G2', '_',
      'G2', '_', 'D3', '_', 'C3', '_', 'G2', '_',
    ],
  },

  // 12. ARMAZÉM & COMÉRCIO — Balcão do Armazém (Acordeão, Pizzicato, Contrabaixo & Marimba)
  {
    id: 'shop',
    title: 'Balcão do Armazém',
    subtitle: 'Comércio · Acordeão, Pizzicato & Marimba',
    bpm: 130,
    swing: 0.04,
    leadInstrument: 'accordion',
    backingInstrument: 'pizzicato',
    bassInstrument: 'upright_bass',
    percussion: 'marimba',
    lead: [
      'Bb4', 'D5', 'F5', 'G5', 'F5', '~', 'D5', 'Bb4',
      'C5', 'Eb5', 'G5', 'F5', 'D5', '~', 'Bb4', '_',
      'Eb5', 'G5', 'F5', 'D5', 'C5', 'Eb5', 'D5', 'Bb4',
      'C5', 'D5', 'Eb5', 'G5', 'F5', '~', '_', '_',
      'D5', 'F5', 'Bb5', 'A5', 'G5', '~', 'F5', 'D5',
      'Eb5', 'G5', 'F5', 'Eb5', 'D5', '~', 'C5', '_',
      'Bb4', 'D5', 'F5', 'Bb5', 'A5', 'G5', 'F5', 'Eb5',
      'D5', 'C5', 'Bb4', 'A4', 'Bb4', '~', '~', '_',
    ],
    backing: [
      '_', 'D4', '_', 'F4', '_', 'D4', '_', 'F4',
      '_', 'Eb4', '_', 'G4', '_', 'D4', '_', 'F4',
      '_', 'Eb4', '_', 'G4', '_', 'C4', '_', 'Eb4',
      '_', 'C4', '_', 'Eb4', '_', 'F4', '_', 'A4',
      '_', 'F4', '_', 'Bb4', '_', 'G4', '_', 'Bb4',
      '_', 'G4', '_', 'Bb4', '_', 'F4', '_', 'A4',
      '_', 'D4', '_', 'F4', '_', 'Eb4', '_', 'G4',
      '_', 'F4', '_', 'A4', '_', 'D4', '_', 'Bb3',
    ],
    bass: [
      'Bb2', '_', 'F2', '_', 'Bb2', '_', 'F2', '_',
      'C3', '_', 'F2', '_', 'Bb2', '_', 'F2', '_',
      'Eb3', '_', 'Bb2', '_', 'C3', '_', 'G2', '_',
      'F2', '_', 'C3', '_', 'F2', '_', 'A2', '_',
      'Bb2', '_', 'D3', '_', 'Eb3', '_', 'Bb2', '_',
      'C3', '_', 'F2', '_', 'Bb2', '_', 'F2', '_',
      'G2', '_', 'D3', '_', 'Eb3', '_', 'C3', '_',
      'F2', '_', 'A2', '_', 'Bb2', '_', 'F2', '_',
    ],
    percPattern: [
      '_', 'F4', '_', '_', '_', 'D4', '_', '_',
      '_', 'G4', '_', '_', '_', 'F4', '_', '_',
      '_', 'G4', '_', '_', '_', 'Eb4', '_', '_',
      '_', 'Eb4', '_', '_', '_', 'F4', '_', '_',
      '_', 'Bb4', '_', '_', '_', 'G4', '_', '_',
      '_', 'G4', '_', '_', '_', 'F4', '_', '_',
      '_', 'F4', '_', '_', '_', 'Eb4', '_', '_',
      '_', 'A4', '_', '_', '_', 'Bb4', '_', '_',
    ],
  },

  // 13. NOITE — Brisa Sob as Estrelas (Celesta, Harpa & Contrabaixo · Sem Percussão)
  {
    id: 'night',
    title: 'Brisa Sob as Estrelas',
    subtitle: 'Noite · Celesta & Harpa Noturna',
    bpm: 86,
    swing: 0,
    leadInstrument: 'celesta',
    backingInstrument: 'harp',
    bassInstrument: 'upright_bass',
    percussion: 'none',
    lead: [
      'B4', '~', 'E5', 'G5', 'Fs5', '~', 'E5', 'D5',
      'B4', '~', 'A4', 'G4', 'B4', '~', '_', '_',
      'C5', '~', 'E5', 'G5', 'Fs5', '~', 'E5', 'D5',
      'B4', '~', 'D5', 'Fs5', 'E5', '~', '_', '_',
      'G5', '~', 'A5', 'B5', 'A5', '~', 'G5', 'Fs5',
      'E5', '~', 'D5', 'B4', 'C5', '~', '_', '_',
      'D5', '~', 'E5', 'G5', 'Fs5', '~', 'E5', 'D5',
      'B4', '~', 'D5', 'B4', 'E5', '~', '~', '_',
    ],
    backing: [
      'E3', 'B3', 'E4', 'G4', 'D3', 'A3', 'D4', 'Fs4',
      'C3', 'G3', 'C4', 'E4', 'E3', 'B3', 'E4', 'G4',
      'C3', 'G3', 'C4', 'E4', 'D3', 'A3', 'D4', 'Fs4',
      'G3', 'B3', 'D4', 'Fs4', 'E3', 'G3', 'B3', 'E4',
      'C3', 'G3', 'C4', 'E4', 'D3', 'A3', 'D4', 'Fs4',
      'G3', 'B3', 'D4', 'G4', 'C3', 'G3', 'C4', 'E4',
      'D3', 'A3', 'D4', 'Fs4', 'B2', 'Fs3', 'B3', 'D4',
      'G3', 'B3', 'D4', 'Fs4', 'E3', 'B3', 'E4', 'G4',
    ],
    bass: [
      'E2', '_', '_', '_', 'D3', '_', '_', '_',
      'C3', '_', '_', '_', 'E2', '_', '_', '_',
      'C3', '_', '_', '_', 'D3', '_', '_', '_',
      'G2', '_', '_', '_', 'E2', '_', '_', '_',
      'C3', '_', '_', '_', 'D3', '_', '_', '_',
      'G2', '_', '_', '_', 'C3', '_', '_', '_',
      'D3', '_', '_', '_', 'B2', '_', '_', '_',
      'G2', '_', 'B2', '_', 'E2', '_', '_', '_',
    ],
  },

  // 14. FESTIVAL — Festa no Vale! (Acordeão, Violão Dedilhado, Contrabaixo & Pandeiro Suave)
  {
    id: 'festival',
    title: 'Festa no Vale!',
    subtitle: 'Festival · Acordeão, Violão & Pandeiro',
    bpm: 136,
    swing: 0.04,
    leadInstrument: 'accordion',
    backingInstrument: 'nylon_guitar',
    bassInstrument: 'upright_bass',
    percussion: 'tambourine',
    lead: [
      'G5', 'A5', 'B5', 'D6', 'B5', 'A5', 'G5', 'E5',
      'G5', 'A5', 'B5', 'G5', 'A5', '~', 'D5', '_',
      'C6', 'B5', 'A5', 'G5', 'Fs5', 'G5', 'A5', 'B5',
      'D6', 'B5', 'A5', 'Fs5', 'G5', '~', '_', '_',
      'D6', '~', 'B5', 'G5', 'E6', '~', 'C6', 'G5',
      'D6', 'C6', 'B5', 'A5', 'B5', '~', 'G5', '_',
      'A5', 'B5', 'C6', 'A5', 'B5', 'A5', 'G5', 'E5',
      'D5', 'Fs5', 'A5', 'B5', 'G5', '~', '~', '_',
    ],
    backing: [
      'G4', 'B4', 'D5', 'B4', 'C4', 'E4', 'G4', 'E4',
      'G4', 'B4', 'D5', 'B4', 'D4', 'Fs4', 'A4', 'Fs4',
      'C4', 'E4', 'G4', 'E4', 'D4', 'Fs4', 'A4', 'Fs4',
      'G4', 'B4', 'D5', 'B4', 'G4', 'B4', 'D5', 'B4',
      'G4', 'B4', 'D5', 'B4', 'C4', 'E4', 'G4', 'E4',
      'D4', 'Fs4', 'A4', 'Fs4', 'G4', 'B4', 'D5', 'B4',
      'C4', 'E4', 'G4', 'E4', 'G4', 'B4', 'D5', 'B4',
      'D4', 'Fs4', 'A4', 'Fs4', 'G4', 'B4', 'D5', 'G4',
    ],
    bass: [
      'G2', '_', 'D3', '_', 'C3', '_', 'G2', '_',
      'G2', '_', 'B2', '_', 'D3', '_', 'A2', '_',
      'C3', '_', 'E2', '_', 'D3', '_', 'Fs2', '_',
      'G2', '_', 'D3', '_', 'G2', '_', 'D3', '_',
      'G2', '_', 'B2', '_', 'C3', '_', 'G2', '_',
      'D3', '_', 'A2', '_', 'G2', '_', 'D3', '_',
      'C3', '_', 'G2', '_', 'G2', '_', 'B2', '_',
      'D3', '_', 'A2', '_', 'G2', '_', 'D3', '_',
    ],
    percPattern: [
      'o', '_', 'x', '_', 'o', '_', 'x', 'o',
      'o', '_', 'x', '_', 'o', '_', 'x', '_',
      'o', '_', 'x', '_', 'o', '_', 'x', 'o',
      'o', '_', 'x', '_', 'o', '_', 'x', '_',
      'o', '_', 'x', '_', 'o', '_', 'x', 'o',
      'o', '_', 'x', '_', 'o', '_', 'x', '_',
      'o', '_', 'x', '_', 'o', '_', 'x', 'o',
      'o', '_', 'x', '_', 'o', '_', '_', '_',
    ],
  },

  // 15. CASAMENTO — Promessa das Flores (Oboé, Harpa, Contrabaixo & Glockenspiel)
  {
    id: 'wedding',
    title: 'Promessa das Flores',
    subtitle: 'Romance · Oboé, Harpa & Glockenspiel',
    bpm: 104,
    swing: 0,
    leadInstrument: 'oboe',
    backingInstrument: 'harp',
    bassInstrument: 'upright_bass',
    percussion: 'glockenspiel',
    lead: [
      'C5', 'F5', '~', 'F5', 'G5', 'A5', 'G5', 'F5',
      'D5', '~', 'F5', 'G5', 'A5', '~', '_', '_',
      'Bb5', '~', 'A5', 'G5', 'F5', 'G5', 'A5', 'C6',
      'A5', '~', 'G5', 'F5', 'G5', '~', '_', '_',
      'C5', 'F5', '~', 'A5', 'Bb5', '~', 'A5', 'G5',
      'F5', '~', 'D5', 'C5', 'D5', '~', 'F5', '_',
      'G5', 'A5', 'Bb5', 'A5', 'G5', 'F5', 'E5', 'G5',
      'A5', '~', 'G5', 'E5', 'F5', '~', '~', '_',
    ],
    backing: [
      'F3', 'A3', 'C4', 'F4', 'C4', 'E4', 'G4', 'C5',
      'Bb3', 'D4', 'F4', 'Bb4', 'F3', 'A3', 'C4', 'F4',
      'G3', 'Bb3', 'D4', 'G4', 'F3', 'A3', 'C4', 'F4',
      'D3', 'F3', 'A3', 'D4', 'C3', 'E3', 'G3', 'C4',
      'F3', 'A3', 'C4', 'F4', 'Bb3', 'D4', 'F4', 'Bb4',
      'F3', 'A3', 'C4', 'F4', 'Bb3', 'D4', 'F4', 'Bb4',
      'G3', 'Bb3', 'D4', 'G4', 'C3', 'E3', 'G3', 'C4',
      'F3', 'A3', 'C4', 'E4', 'F4', 'C4', 'A3', 'F3',
    ],
    bass: [
      'F2', '_', 'C3', '_', 'C3', '_', 'G2', '_',
      'Bb2', '_', 'F2', '_', 'F2', '_', 'C3', '_',
      'G2', '_', 'D3', '_', 'F2', '_', 'C3', '_',
      'D3', '_', 'A2', '_', 'C3', '_', 'G2', '_',
      'F2', '_', 'C3', '_', 'Bb2', '_', 'F2', '_',
      'F2', '_', 'C3', '_', 'Bb2', '_', 'F2', '_',
      'G2', '_', 'D3', '_', 'C3', '_', 'G2', '_',
      'F2', '_', 'C3', '_', 'F2', '_', 'C3', '_',
    ],
    percPattern: [
      '_', '_', 'C6', '_', '_', '_', '_', '_',
      '_', '_', 'Bb5', '_', 'A5', '_', '_', '_',
      '_', '_', 'D6', '_', '_', '_', 'C6', '_',
      '_', '_', 'A5', '_', 'G5', '_', '_', '_',
      '_', '_', 'C6', '_', '_', '_', 'D6', '_',
      '_', '_', 'A5', '_', '_', '_', 'F5', '_',
      '_', '_', 'Bb5', '_', '_', '_', 'G5', '_',
      '_', '_', 'C6', '_', 'F6', '_', '_', '_',
    ],
  },

  // 16. CUTSCENE — Memórias do Avô (Celesta, Harpa & Contrabaixo · Sem Percussão)
  {
    id: 'cutscene',
    title: 'Memórias do Avô',
    subtitle: 'História · Celesta & Harpa Nostálgica',
    bpm: 82,
    swing: 0,
    leadInstrument: 'celesta',
    backingInstrument: 'harp',
    bassInstrument: 'upright_bass',
    percussion: 'none',
    lead: [
      'G4', 'B4', 'D5', '~', 'E5', 'D5', 'B4', '_',
      'A4', 'C5', 'E5', '~', 'D5', 'B4', 'G4', '_',
      'E4', 'G4', 'B4', 'C5', 'B4', '~', 'A4', 'G4',
      'A4', 'B4', 'D5', '~', 'A4', '~', '_', '_',
      'G4', 'B4', 'D5', '~', 'G5', 'Fs5', 'E5', 'D5',
      'C5', '~', 'E5', 'D5', 'B4', '~', 'G4', '_',
      'A4', 'B4', 'C5', 'E5', 'D5', 'B4', 'A4', 'G4',
      'A4', '~', 'B4', 'A4', 'G4', '~', '~', '_',
    ],
    backing: [
      'G3', 'B3', 'D4', 'G4', 'E3', 'G3', 'B3', 'E4',
      'C3', 'E3', 'G3', 'C4', 'G3', 'B3', 'D4', 'G4',
      'E3', 'G3', 'B3', 'E4', 'D3', 'Fs3', 'A3', 'D4',
      'C3', 'E3', 'G3', 'C4', 'D3', 'Fs3', 'A3', 'D4',
      'G3', 'B3', 'D4', 'G4', 'E3', 'G3', 'B3', 'E4',
      'C3', 'E3', 'G3', 'C4', 'G3', 'B3', 'D4', 'G4',
      'A3', 'C4', 'E4', 'A4', 'G3', 'B3', 'D4', 'G4',
      'D3', 'Fs3', 'A3', 'D4', 'G3', 'B3', 'D4', 'G4',
    ],
    bass: [
      'G2', '_', '_', '_', 'E2', '_', '_', '_',
      'C3', '_', '_', '_', 'G2', '_', '_', '_',
      'E2', '_', '_', '_', 'D3', '_', '_', '_',
      'C3', '_', '_', '_', 'D3', '_', '_', '_',
      'G2', '_', '_', '_', 'E2', '_', '_', '_',
      'C3', '_', '_', '_', 'G2', '_', '_', '_',
      'A2', '_', '_', '_', 'G2', '_', '_', '_',
      'D3', '_', '_', '_', 'G2', '_', '_', '_',
    ],
  },

  // 17. SEGREDO — Melodia da Lontra Dourada (Flauta de Madeira, Cordas Pizzicato, Contrabaixo & Glockenspiel)
  {
    id: 'secret_theme',
    title: 'Melodia da Lontra Dourada',
    subtitle: 'Segredo · Flauta, Pizzicato & Glockenspiel',
    bpm: 132,
    swing: 0.04,
    leadInstrument: 'wood_flute',
    backingInstrument: 'pizzicato',
    bassInstrument: 'upright_bass',
    percussion: 'glockenspiel',
    lead: [
      'C5', 'E5', 'G5', 'C6', 'B5', 'G5', 'E5', 'G5',
      'A5', 'C6', 'D6', 'C6', 'B5', '~', 'G5', '_',
      'F5', 'A5', 'C6', 'B5', 'A5', 'G5', 'E5', 'C5',
      'D5', 'F5', 'G5', 'B5', 'G5', '~', '_', '_',
      'E5', 'G5', 'C6', 'E6', 'D6', 'C6', 'B5', 'A5',
      'G5', 'A5', 'B5', 'G5', 'E5', '~', 'C5', '_',
      'F5', 'G5', 'A5', 'C6', 'B5', 'A5', 'G5', 'E5',
      'D5', 'G5', 'B5', 'D6', 'C6', '~', '~', '_',
    ],
    backing: [
      'C4', '_', 'E4', 'G4', 'E4', '_', 'G4', 'B4',
      'F4', '_', 'A4', 'C5', 'G4', '_', 'B4', 'D5',
      'F4', '_', 'A4', 'C5', 'C4', '_', 'E4', 'G4',
      'D4', '_', 'F4', 'A4', 'G4', '_', 'B4', 'D5',
      'C4', '_', 'E4', 'G4', 'A3', '_', 'C4', 'E4',
      'E4', '_', 'G4', 'B4', 'C4', '_', 'E4', 'G4',
      'F4', '_', 'A4', 'C5', 'C4', '_', 'E4', 'G4',
      'G4', '_', 'B4', 'D5', 'C4', 'E4', 'G4', 'C5',
    ],
    bass: [
      'C3', '_', 'G2', '_', 'E2', '_', 'B2', '_',
      'F2', '_', 'C3', '_', 'G2', '_', 'D3', '_',
      'F2', '_', 'C3', '_', 'C3', '_', 'G2', '_',
      'D3', '_', 'A2', '_', 'G2', '_', 'D3', '_',
      'C3', '_', 'G2', '_', 'A2', '_', 'E2', '_',
      'E2', '_', 'B2', '_', 'C3', '_', 'G2', '_',
      'F2', '_', 'C3', '_', 'C3', '_', 'G2', '_',
      'G2', '_', 'B2', '_', 'C3', '_', 'G2', '_',
    ],
    percPattern: [
      'C6', '_', '_', 'G5', '_', '_', 'E6', '_',
      'A5', '_', '_', 'C6', '_', '_', 'B5', '_',
      'F5', '_', '_', 'A5', '_', '_', 'G5', '_',
      '_', '_', 'D6', '_', 'B5', '_', '_', '_',
      'E6', '_', '_', 'C6', '_', '_', 'A5', '_',
      'G5', '_', '_', 'B5', '_', '_', 'E5', '_',
      'F5', '_', '_', 'C6', '_', '_', 'G5', '_',
      '_', '_', 'B5', '_', 'C6', '_', 'E6', '_',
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
  /** Retro PS1 SPU acoustic music bus (warm Gaussian-style lowpass + subtle hall reverb) */
  private musicBus: GainNode | null = null;
  private reverbBus: GainNode | null = null;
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

      // Short white noise buffer for breath chiff, soft tambourine, and SFX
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

      // Build Retro PS1 SPU Master Bus: gentle Gaussian-style lowpass + subtle pastoral hall reverb
      const musicBus = this.ctx.createGain();
      musicBus.gain.value = 1.0;

      const spuWarmFilter = this.ctx.createBiquadFilter();
      spuWarmFilter.type = 'lowpass';
      spuWarmFilter.frequency.value = 5400; // Iconic warm late-90s PS1 SPU acoustic roll-off
      spuWarmFilter.Q.value = 0.65;

      const dryGain = this.ctx.createGain();
      dryGain.gain.value = 0.86;

      musicBus.connect(spuWarmFilter);
      spuWarmFilter.connect(dryGain);
      dryGain.connect(this.ctx.destination);

      // Subtle procedural PS1 concert-hall stereo impulse response (~1.15s)
      const irLen = Math.floor(this.ctx.sampleRate * 1.15);
      const irBuf = this.ctx.createBuffer(2, irLen, this.ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const data = irBuf.getChannelData(ch);
        let lp = 0;
        for (let i = 0; i < irLen; i++) {
          const t = i / irLen;
          const decay = Math.pow(1 - t, 2.7);
          const raw = (Math.random() * 2 - 1) * decay;
          lp = lp * 0.62 + raw * 0.38; // Warm damped acoustic wood-hall tail
          data[i] = lp * 0.45;
        }
      }
      const convolver = this.ctx.createConvolver();
      convolver.buffer = irBuf;
      const reverbSend = this.ctx.createGain();
      reverbSend.gain.value = 0.24;
      spuWarmFilter.connect(reverbSend);
      reverbSend.connect(convolver);
      convolver.connect(this.ctx.destination);

      this.musicBus = musicBus;
      this.reverbBus = reverbSend;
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

    if (p.birdsRate > 0 && Math.random() < p.birdsRate * 0.72) {
      this.playBirdChirp(now, v * 0.42);
    }
    if (p.seagullsRate > 0 && Math.random() < p.seagullsRate * 0.55) {
      this.playSeagullCall(now, v * 0.36);
    }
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
    if (p.cricketsRate > 0 && Math.random() < p.cricketsRate * 0.75) {
      if (Math.random() < 0.22) {
        this.playOwlHoot(now, v * 0.34);
      } else {
        this.playCricketTrill(now, v * 0.3);
      }
    }
    if (p.frogsRate > 0 && Math.random() < p.frogsRate * 0.48) {
      this.playFrogCroak(now, v * 0.32);
    }
    if (p.rainLevel > 0.3 && Math.random() < 0.55) {
      this.playWaterDrip(now, v * 0.25, 1100 + Math.random() * 700);
    }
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

  private countHeldSteps(pattern: string[], startIdx: number): number {
    let steps = 1;
    const len = pattern.length;
    for (let k = 1; k < 8; k++) {
      if (pattern[(startIdx + k) % len] === '~') {
        steps += 1;
      } else {
        break;
      }
    }
    return steps;
  }

  private playSongStep(song: SongDef, idx: number): void {
    if (!this.ctx || this.ctx.state !== 'running' || !this.musicBus) return;
    const now = this.ctx.currentTime;
    const vol = this.musicVolume;
    const stepSec = 60 / song.bpm / 2;

    // 1. Solo Acoustic Lead Melody (wood_flute, clarinet, oboe, accordion, or celesta)
    const leadToken = song.lead[idx % song.lead.length];
    if (leadToken && leadToken !== '_' && leadToken !== '~' && NOTE_FREQ[leadToken]) {
      const heldSteps = this.countHeldSteps(song.lead, idx);
      const dur = stepSec * (heldSteps * 0.96);
      this.playLeadInstrument(song.leadInstrument, NOTE_FREQ[leadToken], dur, 0.105 * vol, now);
    }

    // 2. Acoustic Backing (nylon_guitar, pizzicato, or harp)
    const backToken = song.backing[idx % song.backing.length];
    if (backToken && backToken !== '_' && backToken !== '~' && NOTE_FREQ[backToken]) {
      this.playBackingInstrument(song.backingInstrument, NOTE_FREQ[backToken], stepSec * 1.55, 0.062 * vol, now);
    }

    // 3. Optional Secondary Acoustic Backing (e.g., harp sparkles over nylon guitar on Main Theme)
    if (song.secondaryBacking && song.secondaryBackingInstrument) {
      const secToken = song.secondaryBacking[idx % song.secondaryBacking.length];
      if (secToken && secToken !== '_' && secToken !== '~' && NOTE_FREQ[secToken]) {
        this.playBackingInstrument(
          song.secondaryBackingInstrument,
          NOTE_FREQ[secToken],
          stepSec * 2.2,
          0.044 * vol,
          now + 0.01
        );
      }
    }

    // 4. Acoustic Upright Double Bass
    const bassToken = song.bass[idx % song.bass.length];
    if (bassToken && bassToken !== '_' && bassToken !== '~' && NOTE_FREQ[bassToken]) {
      this.playUprightBass(NOTE_FREQ[bassToken], stepSec * 1.65, 0.115 * vol, now);
    }

    // 5. Light Acoustic Percussion ONLY (marimba, glockenspiel, soft tambourine — NEVER modern drums!)
    if (song.percussion !== 'none' && song.percPattern) {
      const pToken = song.percPattern[idx % song.percPattern.length];
      if (pToken && pToken !== '_') {
        if (song.percussion === 'tambourine') {
          this.playSoftTambourine(now, (pToken === 'x' ? 0.045 : 0.026) * vol, pToken === 'x');
        } else if (song.percussion === 'marimba' && NOTE_FREQ[pToken]) {
          this.playMarimba(NOTE_FREQ[pToken], stepSec * 0.72, 0.055 * vol, now);
        } else if (song.percussion === 'glockenspiel' && NOTE_FREQ[pToken]) {
          this.playGlockenspiel(NOTE_FREQ[pToken], stepSec * 1.85, 0.036 * vol, now);
        }
      }
    }
  }

  // =========================================================================
  // RETRO PS1 / GENERAL MIDI ACOUSTIC INSTRUMENT SYNTHESIZERS
  // =========================================================================

  private playLeadInstrument(
    inst: LeadInstrument,
    freq: number,
    duration: number,
    volume: number,
    now: number
  ): void {
    const ctx = this.ctx;
    const dest = this.musicBus;
    if (!ctx || !dest) return;

    const env = ctx.createGain();
    env.connect(dest);

    if (inst === 'wood_flute') {
      // Flauta de Madeira: warm pure fundamental + airy 2nd harmonic + breath chiff + gentle vibrato
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const g2 = ctx.createGain();
      const filt = ctx.createBiquadFilter();
      osc1.type = 'sine';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 2, now);
      g2.gain.setValueAtTime(0.14, now);
      filt.type = 'lowpass';
      filt.frequency.setValueAtTime(Math.min(4200, freq * 3.8), now);

      // Delayed gentle woodwind vibrato on sustained notes
      if (duration > 0.22) {
        const vib = ctx.createOscillator();
        const vibGain = ctx.createGain();
        vib.frequency.setValueAtTime(5.3, now);
        vibGain.gain.setValueAtTime(0.01, now);
        vibGain.gain.linearRampToValueAtTime(freq * 0.0065, now + 0.16);
        vib.connect(vibGain);
        vibGain.connect(osc1.frequency);
        vibGain.connect(osc2.frequency);
        vib.start(now);
        vib.stop(now + duration + 0.08);
      }

      osc1.connect(filt);
      osc2.connect(g2);
      g2.connect(filt);
      filt.connect(env);

      // Subtle wooden flute breath chiff transient
      if (this.noiseBuffer) {
        const chiff = ctx.createBufferSource();
        chiff.buffer = this.noiseBuffer;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(Math.min(3400, freq * 2.2), now);
        bp.Q.setValueAtTime(2.6, now);
        const cg = ctx.createGain();
        cg.gain.setValueAtTime(volume * 0.14, now);
        cg.gain.exponentialRampToValueAtTime(0.0005, now + 0.045);
        chiff.connect(bp);
        bp.connect(cg);
        cg.connect(dest);
        chiff.start(now);
        chiff.stop(now + 0.05);
      }

      env.gain.setValueAtTime(0.0008, now);
      env.gain.linearRampToValueAtTime(volume, now + 0.036);
      env.gain.setValueAtTime(volume * 0.88, now + Math.max(0.05, duration - 0.05));
      env.gain.exponentialRampToValueAtTime(0.0008, now + duration + 0.05);
      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + duration + 0.07);
      osc2.stop(now + duration + 0.07);
      return;
    }

    if (inst === 'clarinet') {
      // Clarinete: warm woody hollow odd harmonics (fundamental + 3rd harmonic) through smooth lowpass
      const osc1 = ctx.createOscillator();
      const osc3 = ctx.createOscillator();
      const g3 = ctx.createGain();
      const filt = ctx.createBiquadFilter();
      osc1.type = 'triangle';
      osc3.type = 'sine';
      osc1.frequency.setValueAtTime(freq, now);
      osc3.frequency.setValueAtTime(freq * 3, now);
      g3.gain.setValueAtTime(0.24, now);
      filt.type = 'lowpass';
      filt.frequency.setValueAtTime(1950, now);
      filt.Q.setValueAtTime(1.1, now);

      if (duration > 0.24) {
        const vib = ctx.createOscillator();
        const vg = ctx.createGain();
        vib.frequency.setValueAtTime(4.9, now);
        vg.gain.setValueAtTime(0.01, now);
        vg.gain.linearRampToValueAtTime(freq * 0.0045, now + 0.18);
        vib.connect(vg);
        vg.connect(osc1.frequency);
        vib.start(now);
        vib.stop(now + duration + 0.08);
      }

      osc1.connect(filt);
      osc3.connect(g3);
      g3.connect(filt);
      filt.connect(env);

      env.gain.setValueAtTime(0.0008, now);
      env.gain.linearRampToValueAtTime(volume * 0.95, now + 0.028);
      env.gain.setValueAtTime(volume * 0.84, now + Math.max(0.05, duration - 0.04));
      env.gain.exponentialRampToValueAtTime(0.0008, now + duration + 0.05);
      osc1.start(now);
      osc3.start(now);
      osc1.stop(now + duration + 0.07);
      osc3.stop(now + duration + 0.07);
      return;
    }

    if (inst === 'oboe') {
      // Oboé: expressive pastoral double-reed timbre with classic 1350 Hz formant peak + warm vibrato
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const g2 = ctx.createGain();
      const formant = ctx.createBiquadFilter();
      const lp = ctx.createBiquadFilter();
      osc1.type = 'sawtooth';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq, now);
      g2.gain.setValueAtTime(0.5, now);

      formant.type = 'peaking';
      formant.frequency.setValueAtTime(1380, now);
      formant.Q.setValueAtTime(2.4, now);
      formant.gain.setValueAtTime(7.5, now);

      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(2650, now);

      if (duration > 0.2) {
        const vib = ctx.createOscillator();
        const vg = ctx.createGain();
        vib.frequency.setValueAtTime(5.6, now);
        vg.gain.setValueAtTime(0.01, now);
        vg.gain.linearRampToValueAtTime(freq * 0.006, now + 0.14);
        vib.connect(vg);
        vg.connect(osc1.frequency);
        vg.connect(osc2.frequency);
        vib.start(now);
        vib.stop(now + duration + 0.08);
      }

      osc1.connect(formant);
      osc2.connect(g2);
      g2.connect(formant);
      formant.connect(lp);
      lp.connect(env);

      env.gain.setValueAtTime(0.0008, now);
      env.gain.linearRampToValueAtTime(volume * 0.68, now + 0.032);
      env.gain.setValueAtTime(volume * 0.6, now + Math.max(0.05, duration - 0.04));
      env.gain.exponentialRampToValueAtTime(0.0008, now + duration + 0.05);
      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + duration + 0.07);
      osc2.stop(now + duration + 0.07);
      return;
    }

    if (inst === 'accordion') {
      // Acordeão Musette: warm dual slightly detuned acoustic reeds (±6 cents) through gentle wood-box lowpass
      const reedA = ctx.createOscillator();
      const reedB = ctx.createOscillator();
      const filt = ctx.createBiquadFilter();
      reedA.type = 'sawtooth';
      reedB.type = 'triangle';
      reedA.frequency.setValueAtTime(freq * 0.9968, now);
      reedB.frequency.setValueAtTime(freq * 1.0032, now);
      filt.type = 'lowpass';
      filt.frequency.setValueAtTime(2200, now);
      filt.Q.setValueAtTime(0.9, now);

      reedA.connect(filt);
      reedB.connect(filt);
      filt.connect(env);

      env.gain.setValueAtTime(0.0008, now);
      env.gain.linearRampToValueAtTime(volume * 0.54, now + 0.022);
      env.gain.setValueAtTime(volume * 0.48, now + Math.max(0.04, duration - 0.03));
      env.gain.exponentialRampToValueAtTime(0.0008, now + duration + 0.04);
      reedA.start(now);
      reedB.start(now);
      reedA.stop(now + duration + 0.06);
      reedB.stop(now + duration + 0.06);
      return;
    }

    // Celesta: crystalline orchestral music-box bar (pure sine + delicate 2nd & 4th partials with quick shimmer decay)
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const osc4 = ctx.createOscillator();
    const g2 = ctx.createGain();
    const g4 = ctx.createGain();
    osc1.type = 'sine';
    osc2.type = 'sine';
    osc4.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq * 2, now);
    osc4.frequency.setValueAtTime(freq * 4, now);

    g2.gain.setValueAtTime(0.22, now);
    g2.gain.exponentialRampToValueAtTime(0.01, now + Math.min(0.45, duration));
    g4.gain.setValueAtTime(0.09, now);
    g4.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    osc1.connect(env);
    osc2.connect(g2);
    g2.connect(env);
    osc4.connect(g4);
    g4.connect(env);

    const celDur = Math.max(0.48, duration * 1.35);
    env.gain.setValueAtTime(0.0008, now);
    env.gain.linearRampToValueAtTime(volume * 0.92, now + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0008, now + celDur);
    osc1.start(now);
    osc2.start(now);
    osc4.start(now);
    osc1.stop(now + celDur + 0.04);
    osc2.stop(now + celDur + 0.04);
    osc4.stop(now + celDur + 0.04);
  }

  private playBackingInstrument(
    inst: BackingInstrument,
    freq: number,
    duration: number,
    volume: number,
    now: number
  ): void {
    const ctx = this.ctx;
    const dest = this.musicBus;
    if (!ctx || !dest) return;

    const env = ctx.createGain();
    env.connect(dest);

    if (inst === 'nylon_guitar') {
      // Violão Dedilhado: warm fingerpicked nylon string (triangle + subtle 2nd harmonic + resonant lowpass sweep)
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const g2 = ctx.createGain();
      const filt = ctx.createBiquadFilter();
      osc1.type = 'triangle';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 2, now);
      g2.gain.setValueAtTime(0.26, now);

      filt.type = 'lowpass';
      filt.frequency.setValueAtTime(Math.min(2800, freq * 5.2), now);
      filt.frequency.exponentialRampToValueAtTime(Math.max(580, freq * 1.9), now + 0.24);

      osc1.connect(filt);
      osc2.connect(g2);
      g2.connect(filt);
      filt.connect(env);

      const gDur = Math.max(0.32, duration);
      env.gain.setValueAtTime(0.0008, now);
      env.gain.linearRampToValueAtTime(volume, now + 0.007);
      env.gain.exponentialRampToValueAtTime(0.0008, now + gDur);
      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + gDur + 0.03);
      osc2.stop(now + gDur + 0.03);
      return;
    }

    if (inst === 'pizzicato') {
      // Cordas em Pizzicato: crisp plucked acoustic violin/viola body resonance & tight organic decay
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const g2 = ctx.createGain();
      const body = ctx.createBiquadFilter();
      osc1.type = 'triangle';
      osc2.type = 'sawtooth';
      osc1.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq, now);
      g2.gain.setValueAtTime(0.18, now);

      body.type = 'lowpass';
      body.frequency.setValueAtTime(Math.min(2200, freq * 3.8), now);
      body.frequency.exponentialRampToValueAtTime(Math.max(420, freq * 1.4), now + 0.14);

      osc1.connect(body);
      osc2.connect(g2);
      g2.connect(body);
      body.connect(env);

      const pDur = Math.min(0.24, Math.max(0.14, duration * 0.55));
      env.gain.setValueAtTime(0.0008, now);
      env.gain.linearRampToValueAtTime(volume * 1.05, now + 0.005);
      env.gain.exponentialRampToValueAtTime(0.0008, now + pDur);
      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + pDur + 0.02);
      osc2.stop(now + pDur + 0.02);
      return;
    }

    // Harpa: shimmering acoustic concert harp pluck with lyrical singing decay
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const g2 = ctx.createGain();
    const filt = ctx.createBiquadFilter();
    osc1.type = 'triangle';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq * 2, now);
    g2.gain.setValueAtTime(0.32, now);
    g2.gain.exponentialRampToValueAtTime(0.02, now + 0.35);

    filt.type = 'lowpass';
    filt.frequency.setValueAtTime(Math.min(3600, freq * 6), now);
    filt.frequency.exponentialRampToValueAtTime(Math.max(850, freq * 2.2), now + 0.42);

    osc1.connect(filt);
    osc2.connect(g2);
    g2.connect(filt);
    filt.connect(env);

    const hDur = Math.max(0.55, duration * 1.2);
    env.gain.setValueAtTime(0.0008, now);
    env.gain.linearRampToValueAtTime(volume * 0.95, now + 0.006);
    env.gain.exponentialRampToValueAtTime(0.0008, now + hDur);
    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + hDur + 0.04);
    osc2.stop(now + hDur + 0.04);
  }

  private playUprightBass(freq: number, duration: number, volume: number, now: number): void {
    const ctx = this.ctx;
    const dest = this.musicBus;
    if (!ctx || !dest) return;

    // Contrabaixo Acústico: warm plucked wooden acoustic double bass
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const g2 = ctx.createGain();
    const lp = ctx.createBiquadFilter();
    const env = ctx.createGain();

    osc1.type = 'sine';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq * 2, now);
    g2.gain.setValueAtTime(0.28, now);
    g2.gain.exponentialRampToValueAtTime(0.02, now + 0.16);

    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(520, now);
    lp.frequency.exponentialRampToValueAtTime(220, now + 0.25);

    osc1.connect(lp);
    osc2.connect(g2);
    g2.connect(lp);
    lp.connect(env);
    env.connect(dest);

    const bDur = Math.max(0.32, duration);
    env.gain.setValueAtTime(0.0008, now);
    env.gain.linearRampToValueAtTime(volume, now + 0.011);
    env.gain.exponentialRampToValueAtTime(0.0008, now + bDur);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + bDur + 0.03);
    osc2.stop(now + bDur + 0.03);
  }

  private playMarimba(freq: number, duration: number, volume: number, now: number): void {
    const ctx = this.ctx;
    const dest = this.musicBus;
    if (!ctx || !dest) return;

    // Marimba de Jacarandá: warm wooden fundamental + quick 4th-harmonic mallet tap
    const osc1 = ctx.createOscillator();
    const osc4 = ctx.createOscillator();
    const g4 = ctx.createGain();
    const env = ctx.createGain();

    osc1.type = 'sine';
    osc4.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);
    osc4.frequency.setValueAtTime(freq * 4, now);
    g4.gain.setValueAtTime(0.24, now);
    g4.gain.exponentialRampToValueAtTime(0.001, now + 0.032);

    osc1.connect(env);
    osc4.connect(g4);
    g4.connect(env);
    env.connect(dest);

    const mDur = Math.min(0.22, Math.max(0.12, duration));
    env.gain.setValueAtTime(0.0008, now);
    env.gain.linearRampToValueAtTime(volume, now + 0.004);
    env.gain.exponentialRampToValueAtTime(0.0008, now + mDur);

    osc1.start(now);
    osc4.start(now);
    osc1.stop(now + mDur + 0.02);
    osc4.stop(now + mDur + 0.02);
  }

  private playGlockenspiel(freq: number, duration: number, volume: number, now: number): void {
    const ctx = this.ctx;
    const dest = this.musicBus;
    if (!ctx || !dest) return;

    // Glockenspiel Orquestral: bright delicate acoustic bell bar
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const g2 = ctx.createGain();
    const env = ctx.createGain();

    osc1.type = 'sine';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(freq * 2, now);
    osc2.frequency.setValueAtTime(freq * 5.4, now);
    g2.gain.setValueAtTime(0.14, now);
    g2.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    osc1.connect(env);
    osc2.connect(g2);
    g2.connect(env);
    env.connect(dest);

    const glDur = Math.max(0.38, Math.min(0.75, duration));
    env.gain.setValueAtTime(0.0008, now);
    env.gain.linearRampToValueAtTime(volume, now + 0.003);
    env.gain.exponentialRampToValueAtTime(0.0008, now + glDur);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + glDur + 0.03);
    osc2.stop(now + glDur + 0.03);
  }

  private playSoftTambourine(now: number, volume: number, accent: boolean): void {
    const ctx = this.ctx;
    const dest = this.musicBus;
    if (!ctx || !dest || !this.noiseBuffer) return;

    // Pandeiro Suave: gentle high metallic jingle shake (NO drumkit / NO snare!)
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(accent ? 7600 : 6800, now);
    bp.Q.setValueAtTime(2.8, now);

    const env = ctx.createGain();
    const dur = accent ? 0.075 : 0.048;
    env.gain.setValueAtTime(0.0006, now);
    env.gain.linearRampToValueAtTime(volume, now + 0.005);
    env.gain.exponentialRampToValueAtTime(0.0005, now + dur);

    src.connect(bp);
    bp.connect(env);
    env.connect(dest);
    src.start(now);
    src.stop(now + dur + 0.015);
  }

  private playFilteredNoiseBurst(startTime: number, volume: number, duration: number, highpassFreq: number): void {
    if (!this.ctx || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(highpassFreq, startTime);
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
        this.playTone(340, 0.08, 'triangle', 0.08 * v, now, 520);
        this.playTone(660, 0.1, 'triangle', 0.09 * v, now + 0.07);
        break;
      case 'coin':
        this.playTone(987, 0.07, 'sine', 0.08 * v, now);
        this.playTone(1318, 0.14, 'sine', 0.08 * v, now + 0.065);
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
        this.playTone(587, 0.08, 'sine', 0.12 * v, now);
        this.playTone(740, 0.08, 'sine', 0.12 * v, now + 0.075);
        this.playTone(880, 0.09, 'sine', 0.12 * v, now + 0.15);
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
        this.playTone(760, 0.05, 'triangle', 0.09 * v, now, 320);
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
        this.playTone(900, 0.045, 'triangle', 0.06 * v, now, 480);
        this.playTone(840, 0.055, 'triangle', 0.06 * v, now + 0.055, 520);
        break;
      case 'whistle':
        this.playTone(920, 0.11, 'sine', 0.09 * v, now, 1340);
        this.playTone(1280, 0.14, 'sine', 0.09 * v, now + 0.12, 1080);
        break;
      case 'craft':
        this.playTone(380, 0.07, 'triangle', 0.1 * v, now, 520);
        this.playTone(540, 0.09, 'triangle', 0.08 * v, now + 0.07, 740);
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
        this.playFilteredNoiseBurst(now + 0.18, 0.11 * v, 0.22, 2600);
        this.playTone(880, 0.16, 'triangle', 0.08 * v, now + 0.2, 440);
        break;
      case 'fish_bite':
        this.playTone(680, 0.06, 'triangle', 0.08 * v, now, 980);
        this.playTone(980, 0.08, 'triangle', 0.08 * v, now + 0.065, 1180);
        break;
      case 'error':
        this.playTone(210, 0.12, 'triangle', 0.075 * v, now, 145);
        break;
    }
  }
}

export const farmAudio = new FarmAudioEngine();
