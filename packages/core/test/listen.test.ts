import { describe, expect, test } from 'vitest';
import contrasts from '../../content/data/contrasts.json';
import { type Answer, isLearned, type Level, levelFrom, nextLevel, nextTrial, parseContrasts, probeDue } from '../src/index.ts';

const contrast = parseContrasts(contrasts)[0]!;
const voices = ['v1', 'v2', 'v3', 'v4'];

function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const answers = (level: Level, right: number, wrong: number, probe = false): Answer[] =>
  Array.from({ length: right + wrong }, (_, i) => ({
    trial: { contrastId: 'v-w', word: 'vest', foil: 'west', side: 'a', voice: 'v1', level },
    correct: i < right, at: '2027-01-01T00:00:00Z', probe,
  }));

describe('nextLevel', () => {
  test.each([[17, 3], [16, 2], [14, 2], [13, 1]])('%i of 20 right at level 2 gives level %i', (right, level) => {
    expect(nextLevel(2, answers(2, right, 20 - right))).toBe(level);
  });
  test('19 answers never move', () => {
    expect(nextLevel(2, answers(2, 19, 0))).toBe(2);
    expect(nextLevel(2, answers(2, 0, 19))).toBe(2);
  });
  test('stops at both ends', () => {
    expect(nextLevel(4, answers(4, 20, 0))).toBe(4);
    expect(nextLevel(1, answers(1, 0, 20))).toBe(1);
  });
  test('an earlier visit to the same level does not count', () => {
    expect(nextLevel(2, [...answers(2, 20, 0), ...answers(3, 0, 20), ...answers(2, 5, 0)])).toBe(2);
  });
  test('test answers do not count', () => {
    expect(nextLevel(2, [...answers(2, 10, 0), ...answers(2, 24, 0, true)])).toBe(2);
  });
});

describe('nextTrial', () => {
  const run = (level: Level) => {
    const random = seeded(7);
    const done: Answer[] = [];
    for (let i = 0; i < 200; i++) {
      done.push({ trial: nextTrial(contrast, level, done, voices, random), correct: true, at: '' });
    }
    return done.map((a) => a.trial);
  };
  test.each([1, 2, 3, 4] as Level[])('level %i does not repeat a clip within 20 and stays balanced', (level) => {
    const trials = run(level);
    trials.forEach((t, i) => {
      const key = (x: typeof t) => `${x.voice} ${x.word} ${x.phrase}`;
      expect(trials.slice(Math.max(0, i - 20), i).map(key)).not.toContain(key(t));
    });
    const share = trials.filter((t) => t.side === 'a').length / 200;
    expect(share).toBeGreaterThanOrEqual(0.4);
    expect(share).toBeLessThanOrEqual(0.6);
  });
  test('level 1 keeps one voice for ten trials, then changes', () => {
    const trials = run(1);
    for (let block = 0; block < 20; block++) {
      expect(new Set(trials.slice(block * 10, block * 10 + 10).map((t) => t.voice)).size).toBe(1);
    }
    expect(trials[9]!.voice).not.toBe(trials[10]!.voice);
  });
  test('the answer cannot be guessed from the wrong side', () => {
    for (const t of run(2)) {
      expect(contrast.pairs).toContainEqual(t.side === 'a' ? { a: t.word, b: t.foil } : { a: t.foil, b: t.word });
    }
  });
});

describe('isLearned', () => {
  const p = (correct: number, total = 24) => ({ correct, total });
  test('needs two good tests in a row', () => {
    expect(isLearned([p(22), p(22)])).toBe(true);
    expect(isLearned([p(23), p(21)])).toBe(false);
    expect(isLearned([p(24)])).toBe(false);
    expect(isLearned([p(10), p(24), p(22)])).toBe(true);
    expect(isLearned([p(10, 10), p(10, 10)])).toBe(false);
  });
});

test('the level carries over from earlier sessions', () => {
  expect(levelFrom([])).toBe(1);
  expect(levelFrom(answers(1, 18, 0))).toBe(1);
  expect(levelFrom(answers(1, 20, 0))).toBe(2);
  expect(levelFrom([...answers(3, 5, 0), ...answers(2, 24, 0, true)])).toBe(3);
});
test('new voices are tested from level 3, once a day', () => {
  const now = new Date('2027-01-02T08:00:00Z');
  expect(probeDue(2, undefined, now)).toBe(false);
  expect(probeDue(3, undefined, now)).toBe(true);
  expect(probeDue(3, '2027-01-02T07:00:00Z', now)).toBe(false);
  expect(probeDue(4, '2027-01-01T08:00:00Z', now)).toBe(true);
});
