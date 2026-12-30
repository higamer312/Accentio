import { PitchDetector } from 'pitchy';

export interface Pause { start: number; seconds: number }
export interface Measures {
  /** From the first sound to the last. */
  seconds: number;
  /** Syllables per second, pauses included. An estimate from loudness peaks. */
  pace: number;
  pauses: Pause[];
  /** Middle of the voice, in Hz. */
  pitch: number;
  /** Distance between the 10th and 90th percentile of pitch, in semitones. */
  pitchRange: number;
}
/** One free talk: what was measured, and how many fillers the learner counted while listening back. */
export interface Talk { id: string; at: string; measures: Measures; fillers?: number }
export type MeasureResult = { ok: true; measures: Measures } | { ok: false; reason: 'too-short' | 'too-quiet' | 'too-noisy' };

const HOP = 0.01;
/** Silences shorter than this are part of normal speech sounds, such as the stop in "p". */
export const PAUSE_SECONDS = 0.25;
/** Pace settles after about 9 seconds and pitch after about 30 (docs/research/04). */
export const MIN_SECONDS = 20;
const SILENCE_DB = 25;
const DIP_DB = 1;

const quantile = (sorted: number[], q: number) => sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))]!;
const ascending = (list: Iterable<number>) => [...list].sort((a, b) => a - b);

/** Second-order filter (Butterworth), from the Audio EQ Cookbook. */
function filter(samples: Float32Array, rate: number, type: 'highpass' | 'lowpass', hz: number): Float32Array {
  const w = (2 * Math.PI * hz) / rate;
  const cos = Math.cos(w);
  const alpha = Math.sin(w) / Math.SQRT2;
  const edge = (type === 'highpass' ? 1 + cos : 1 - cos) / 2;
  const middle = type === 'highpass' ? -2 * edge : 2 * edge;
  const scale = 1 + alpha;
  const out = new Float32Array(samples.length);
  let [x1, x2, y1, y2] = [0, 0, 0, 0];
  for (let i = 0; i < samples.length; i++) {
    const x = samples[i]!;
    const y = (edge * x + middle * x1 + edge * x2 + 2 * cos * y1 - (1 - alpha) * y2) / scale;
    [x2, x1, y2, y1] = [x1, x, y1, y];
    out[i] = y;
  }
  return out;
}

/** Loudness in dB every 10 ms, smoothed so single pulses of a low voice do not show. */
function loudness(samples: Float32Array, rate: number): number[] {
  const hop = Math.round(rate * HOP);
  const power: number[] = [];
  for (let i = 0; i + hop <= samples.length; i += hop) {
    let sum = 0;
    for (let j = i; j < i + hop; j++) sum += samples[j]! ** 2;
    power.push(sum / hop);
  }
  const weights = [-3, -2, -1, 0, 1, 2, 3].map((d) => [d, 0.5 + 0.5 * Math.cos((Math.PI * d) / 4)] as const);
  return power.map((_, i) => {
    let total = 0;
    let weight = 0;
    for (const [d, w] of weights) {
      const p = power[i + d];
      if (p !== undefined) { total += w * p; weight += w; }
    }
    return 10 * Math.log10(total / weight + 1e-10);
  });
}

/** Pitch in Hz every 10 ms, or 0 where there is no clear pitch. */
function pitches(samples: Float32Array, rate: number, loud: boolean[]): number[] {
  const size = 2 ** Math.ceil(Math.log2(rate * 0.04));
  const detector = PitchDetector.forFloat32Array(size);
  const hop = Math.round(rate * HOP);
  const frame = new Float32Array(size);
  return loud.map((is, i) => {
    if (!is) return 0;
    const from = Math.round((i + 0.5) * hop - size / 2);
    if (from < 0 || from + size > samples.length) return 0;
    frame.set(samples.subarray(from, from + size));
    const [hz, clarity] = detector.findPitch(frame, rate);
    return clarity >= 0.85 && hz >= 60 && hz <= 600 ? hz : 0;
  });
}

/**
 * Counts loudness peaks in the band where vowels are strong.
 * The band and the dip were chosen on 20 LibriSpeech readers and checked on 20 others (docs/measurements.md).
 */
function countSyllables(samples: Float32Array, rate: number): number {
  const db = loudness(filter(filter(samples, rate, 'highpass', 200), rate, 'lowpass', 1000), rate);
  const threshold = quantile(ascending(db), 0.95) - SILENCE_DB;
  let count = 0;
  let rising = false;
  let turn = Infinity; // the last low point while falling, the last high point while rising
  for (const v of db) {
    if (rising) {
      if (v > turn) turn = v;
      if (v < turn - DIP_DB) {
        if (turn > threshold) count++;
        rising = false;
        turn = v;
      }
    } else {
      if (v < turn) turn = v;
      if (v > turn + DIP_DB) { rising = true; turn = v; }
    }
  }
  return count;
}

export function measure(samples: Float32Array, rate: number): MeasureResult {
  const db = loudness(filter(samples, rate, 'highpass', 70), rate); // without rumble
  if (db.length * HOP < MIN_SECONDS) return { ok: false, reason: 'too-short' };
  const sorted = ascending(db);
  const level = quantile(sorted, 0.95);
  if (level < -50) return { ok: false, reason: 'too-quiet' };
  const threshold = level - SILENCE_DB;
  // Everyone stops to breathe. If nothing is ever quiet, the room is loud.
  if (quantile(sorted, 0.02) > threshold) return { ok: false, reason: 'too-noisy' };

  const loud = db.map((v) => v > threshold);
  const first = loud.indexOf(true);
  const last = loud.lastIndexOf(true);
  const seconds = (last - first + 1) * HOP;
  if (seconds < MIN_SECONDS) return { ok: false, reason: 'too-short' };

  const pauses: Pause[] = [];
  let quietFrom = -1;
  for (let i = first; i <= last; i++) {
    if (!loud[i]) { if (quietFrom < 0) quietFrom = i; continue; }
    if (quietFrom >= 0 && (i - quietFrom) * HOP >= PAUSE_SECONDS - 1e-9) {
      pauses.push({ start: (quietFrom - first) * HOP, seconds: (i - quietFrom) * HOP });
    }
    quietFrom = -1;
  }

  const pitch = pitches(samples, rate, loud);
  const heard = ascending(pitch.filter((hz) => hz > 0));
  if (heard.length * HOP < 3) return { ok: false, reason: 'too-noisy' };
  // Pitch trackers sometimes jump an octave. Limits around this voice remove those (De Looze and Hirst, 2008).
  const from = quantile(heard, 0.25) * 0.75;
  const to = quantile(heard, 0.75) * 1.5;
  const own = heard.filter((hz) => hz >= from && hz <= to);
  return {
    ok: true,
    measures: {
      seconds,
      pace: countSyllables(samples, rate) / seconds,
      pauses,
      pitch: quantile(own, 0.5),
      pitchRange: 12 * Math.log2(quantile(own, 0.9) / quantile(own, 0.1)),
    },
  };
}

export const pausesPerMinute = (m: Measures) => (m.pauses.length * 60) / m.seconds;
export const fillersPerMinute = (t: Talk) => (t.fillers === undefined ? undefined : (t.fillers * 60) / t.measures.seconds);

/**
 * Two readings by the same person differed by less than this nine times out of ten (docs/measurements.md).
 * A smaller change says nothing, so the app does not mention it.
 */
export const NORMAL_CHANGE = { pace: 0.5, pauses: 8, pitchRange: 3.5 };
export type Measure = keyof typeof NORMAL_CHANGE;
const read: Record<Measure, (m: Measures) => number> = {
  pace: (m) => m.pace, pauses: pausesPerMinute, pitchRange: (m) => m.pitchRange,
};
export const valueOf = (measure: Measure, m: Measures) => read[measure](m);

/** Compares a talk with the middle of up to ten earlier ones. Needs three to compare with. */
export function compare(measure: Measure, now: Measures, earlier: Talk[]): 'same' | 'more' | 'less' | null {
  if (earlier.length < 3) return null;
  const past = ascending(earlier.slice(-10).map((t) => valueOf(measure, t.measures)));
  const usual = (past[Math.floor((past.length - 1) / 2)]! + past[Math.ceil((past.length - 1) / 2)]!) / 2;
  const change = valueOf(measure, now) - usual;
  return Math.abs(change) <= NORMAL_CHANGE[measure] ? 'same' : change > 0 ? 'more' : 'less';
}
