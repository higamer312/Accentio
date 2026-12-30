import { expect, test } from 'vitest';
import { compare, measure, type Measures, type Talk } from '../src/index.ts';
import { fakeSpeech } from './speech.ts';

const run = (options: Parameters<typeof fakeSpeech>[0]) => {
  const { samples, rate, syllables } = fakeSpeech(options);
  const result = measure(samples, rate);
  if (!result.ok) throw new Error(result.reason);
  return { ...result.measures, truth: syllables / result.measures.seconds };
};

test.each([3, 4, 5.5])('counts %s syllables a second', (perSecond) => {
  const m = run({ perSecond });
  expect(Math.abs(m.pace / m.truth - 1)).toBeLessThan(0.05);
});
test('finds each pause and its length, and not the gaps between syllables', () => {
  const m = run({ pause: 0.6 }); // 3 s of speech, 0.6 s of silence
  expect(m.pauses).toHaveLength(8);
  for (const p of m.pauses) expect(p.seconds).toBeCloseTo(0.6, 0);
  expect(run({ pause: 0.1 }).pauses).toHaveLength(0);
});
test.each([90, 150, 260])('finds a voice at %s Hz', (hz) => {
  expect(run({ hz }).pitch / hz).toBeCloseTo(1, 1);
});
test('a flat voice has almost no pitch range, a lively one has more', () => {
  expect(run({ swing: 0 }).pitchRange).toBeLessThan(0.5);
  const lively = run({ swing: 10 }).pitchRange;
  expect(lively).toBeGreaterThan(8);
  expect(lively).toBeLessThan(10.5);
});
test('gives the same numbers at another sample rate and volume', () => {
  const a = run({});
  const b = run({ rate: 48_000, level: 0.05 });
  expect(Math.abs(a.pace / b.pace - 1)).toBeLessThan(0.05);
  expect(b.pitch / a.pitch).toBeCloseTo(1, 1);
});
test('says why it cannot measure instead of guessing', () => {
  const reason = (o: Parameters<typeof fakeSpeech>[0]) => {
    const { samples, rate } = fakeSpeech(o);
    const r = measure(samples, rate);
    return r.ok ? 'ok' : r.reason;
  };
  expect(reason({ seconds: 8 })).toBe('too-short');
  expect(reason({ level: 0.001 })).toBe('too-quiet');
  expect(reason({ noise: 0.1 })).toBe('too-noisy');
  expect(measure(new Float32Array(30 * 16_000), 16_000)).toEqual({ ok: false, reason: 'too-quiet' });
});
test('compares with the usual only after three talks, and ignores small changes', () => {
  const m = (pace: number): Measures => ({ seconds: 60, pace, pauses: [], pitch: 120, pitchRange: 8 });
  const talks = [3.4, 3.6, 3.5].map((pace, i): Talk => ({ id: `${i}`, at: '', measures: m(pace) }));
  expect(compare('pace', m(4.5), talks.slice(0, 2))).toBeNull();
  expect(compare('pace', m(3.9), talks)).toBe('same');
  expect(compare('pace', m(4.2), talks)).toBe('more');
  expect(compare('pace', m(2.8), talks)).toBe('less');
});
