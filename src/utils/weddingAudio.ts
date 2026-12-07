/**
 * Gentle, zero-dependency Web Audio API instrumental melody synthesizer.
 * Plays a different soft pentatonic / raga-inspired motif each day,
 * and automatically stays silent during Preview mode.
 */

export interface DailyMelody {
  nameBn: string;
  notesHz: number[];
  tempoMs: number;
}

// 7 gentle scales/motifs inspired by South Asian classical ragas
const DAILY_MELODIES: DailyMelody[] = [
  {
    nameBn: 'রাগ ভূপালী',
    notesHz: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 440.0, 392.0],
    tempoMs: 780,
  },
  {
    nameBn: 'রাগ ইমন',
    notesHz: [261.63, 293.66, 329.63, 369.99, 392.0, 440.0, 493.88, 392.0],
    tempoMs: 820,
  },
  {
    nameBn: 'রাগ দেশ',
    notesHz: [293.66, 329.63, 392.0, 440.0, 493.88, 440.0, 392.0, 349.23],
    tempoMs: 760,
  },
  {
    nameBn: 'রাগ শিবরঞ্জনী',
    notesHz: [261.63, 293.66, 311.13, 392.0, 440.0, 392.0, 311.13, 293.66],
    tempoMs: 840,
  },
  {
    nameBn: 'রাগ খাম্বাজ',
    notesHz: [261.63, 329.63, 349.23, 392.0, 440.0, 466.16, 440.0, 392.0],
    tempoMs: 790,
  },
  {
    nameBn: 'রাগ কাফি',
    notesHz: [261.63, 293.66, 311.13, 349.23, 392.0, 440.0, 466.16, 392.0],
    tempoMs: 800,
  },
  {
    nameBn: 'রাগ বাগেশ্রী',
    notesHz: [261.63, 311.13, 349.23, 440.0, 466.16, 440.0, 349.23, 311.13],
    tempoMs: 850,
  },
];

export function getMelodyForDay(daysRemaining: number): DailyMelody {
  const idx = Math.abs(Math.floor(daysRemaining)) % DAILY_MELODIES.length;
  return DAILY_MELODIES[idx];
}

class WeddingMelodyPlayer {
  private ctx: AudioContext | null = null;
  private timerId: number | null = null;
  private step = 0;
  private active = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playSoftNote(freq: number, durationSec: number) {
    const ctx = this.ctx;
    if (!ctx) return;

    const now = ctx.currentTime;

    // Warm sine + gentle triangle harmonic for a soft santoor/flute timbre
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1100, now);

    // Gentle fade-in & long warm decay
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.055, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    const osc2Gain = ctx.createGain();
    osc2Gain.gain.setValueAtTime(0.18, now);

    osc1.connect(filter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + durationSec + 0.05);
    osc2.stop(now + durationSec + 0.05);
  }

  public start(daysRemaining: number) {
    this.stop();
    const ctx = this.ensureContext();
    if (!ctx) return;

    const melody = getMelodyForDay(daysRemaining);
    this.active = true;
    this.step = 0;

    const triggerNext = () => {
      if (!this.active) return;
      const freq = melody.notesHz[this.step % melody.notesHz.length];
      this.playSoftNote(freq, (melody.tempoMs / 1000) * 1.45);
      this.step++;
      this.timerId = window.setTimeout(triggerNext, melody.tempoMs);
    };

    triggerNext();
  }

  public stop() {
    this.active = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
  }
}

export const weddingMelodyPlayer = new WeddingMelodyPlayer();
