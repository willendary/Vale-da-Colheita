import type { ActionFeedback, Season } from './types';

// Pastoral pentatonic melodies inspired by nostalgic 32-bit farming RPGs
const SEASON_MELODIES: Record<Season, number[]> = {
  primavera: [523.25, 659.25, 783.99, 659.25, 587.33, 659.25, 523.25, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33],
  verao: [587.33, 739.99, 880.0, 739.99, 659.25, 739.99, 880.0, 987.77, 880.0, 739.99, 659.25, 587.33, 493.88, 587.33, 659.25, 739.99],
  outono: [440.0, 523.25, 659.25, 587.33, 523.25, 493.88, 440.0, 392.0, 440.0, 523.25, 587.33, 659.25, 523.25, 493.88, 440.0, 329.63],
  inverno: [659.25, 783.99, 987.77, 783.99, 659.25, 587.33, 523.25, 587.33, 659.25, 783.99, 880.0, 783.99, 659.25, 523.25, 493.88, 440.0],
};

class FarmAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private bgmTimer: number | null = null;
  private noteIndex = 0;
  private currentSeason: Season = 'primavera';
  private paused = false;

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock(): void {
    this.ensureContext();
    this.startBgm(this.currentSeason);
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (mute) {
      this.stopBgm();
    } else if (!this.paused) {
      this.ensureContext();
      this.startBgm(this.currentSeason);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
    if (paused) {
      this.stopBgm();
    } else if (!this.muted && this.ctx) {
      this.startBgm(this.currentSeason);
    }
  }

  public setSeason(season: Season): void {
    if (this.currentSeason !== season) {
      this.currentSeason = season;
      this.noteIndex = 0;
    }
  }

  public startBgm(season: Season): void {
    this.currentSeason = season;
    if (this.muted || this.paused) return;
    if (this.bgmTimer !== null) return;
    if (typeof window === 'undefined') return;

    this.bgmTimer = window.setInterval(() => {
      if (this.muted || this.paused) return;
      const ctx = this.ctx;
      if (!ctx || ctx.state !== 'running') return;

      const notes = SEASON_MELODIES[this.currentSeason];
      const freq = notes[this.noteIndex % notes.length];
      this.noteIndex += 1;

      const now = ctx.currentTime;
      // Soft music-box triangle melody
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = this.currentSeason === 'inverno' ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.032, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.42);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.45);

      // Warm bass root every 4 beats
      if (this.noteIndex % 4 === 1) {
        const bass = ctx.createOscillator();
        const bGain = ctx.createGain();
        bass.type = 'sine';
        bass.frequency.setValueAtTime(freq * 0.25, now);
        bGain.gain.setValueAtTime(0.0001, now);
        bGain.gain.linearRampToValueAtTime(0.03, now + 0.06);
        bGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.8);
        bass.connect(bGain);
        bGain.connect(ctx.destination);
        bass.start(now);
        bass.stop(now + 0.85);
      }
    }, 520);
  }

  public stopBgm(): void {
    if (this.bgmTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  public play(sound?: ActionFeedback['sound']): void {
    if (!sound || this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const jitter = 0.94 + Math.random() * 0.12;

    const tone = (
      type: OscillatorType,
      f1: number,
      f2: number,
      dur: number,
      vol = 0.08,
      delay = 0
    ) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(f1 * jitter, now + delay);
      if (f2 !== f1) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, f2 * jitter), now + delay + dur);
      }
      gain.gain.setValueAtTime(0.001, now + delay);
      gain.gain.linearRampToValueAtTime(vol, now + delay + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + delay + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + dur + 0.02);
    };

    switch (sound) {
      case 'hoe':
        tone('triangle', 170, 75, 0.12, 0.12);
        break;
      case 'water':
      case 'splash':
        tone('sine', 420, 660, 0.11, 0.07);
        tone('sine', 540, 820, 0.12, 0.06, 0.06);
        break;
      case 'seed':
        tone('triangle', 520, 700, 0.09, 0.07);
        break;
      case 'harvest':
        tone('triangle', 523, 659, 0.09, 0.09, 0);
        tone('triangle', 784, 1046, 0.14, 0.09, 0.08);
        break;
      case 'ship':
      case 'coin':
        tone('square', 988, 988, 0.07, 0.05, 0);
        tone('square', 1318, 1318, 0.16, 0.05, 0.07);
        break;
      case 'pet':
        tone('sine', 660, 880, 0.11, 0.08, 0);
        tone('sine', 880, 1175, 0.14, 0.08, 0.09);
        break;
      case 'fish':
        tone('triangle', 440, 660, 0.1, 0.08, 0);
        tone('triangle', 660, 990, 0.16, 0.09, 0.09);
        break;
      case 'talk':
        tone('triangle', 460, 520, 0.07, 0.06);
        break;
      case 'eat':
        tone('sine', 340, 480, 0.08, 0.08, 0);
        tone('sine', 480, 620, 0.1, 0.08, 0.09);
        break;
      case 'sleep':
        tone('sine', 523, 440, 0.22, 0.07, 0);
        tone('sine', 392, 330, 0.35, 0.07, 0.18);
        break;
      case 'error':
        tone('sawtooth', 200, 150, 0.12, 0.045);
        break;
    }
  }
}

export const farmAudio = new FarmAudioEngine();
