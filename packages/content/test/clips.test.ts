import { existsSync, statSync } from 'node:fs';
import { expect, test } from 'vitest';
import contrasts from '../data/contrasts.json';
import speaking from '../data/speaking.json';
import voices from '../voices.json';

const BYTES_PER_SECOND = 40_000 / 8; // The clips are 40 kbit/s throughout.
const all = [...voices.train, ...voices.heldBack];
const files = all.flatMap((v) => contrasts.flatMap((c) => [
  ...c.pairs.flatMap((p) => [`${v}/${c.id}/${p.a}`, `${v}/${c.id}/${p.b}`]),
  ...c.phrases.flatMap((_, i) => [`${v}/${c.id}/phrase-${i}-a`, `${v}/${c.id}/phrase-${i}-b`]),
])).concat(speaking.stressWords.map((w) => `af_heart/stress/${w.word}`));
const path = (f: string) => new URL(`../clips/${f}.mp3`, import.meta.url);

test('every word and phrase has a clip in every voice', () => {
  expect(files.filter((f) => !existsSync(path(f)))).toEqual([]);
});
test('no clip is cut short or runs on', () => {
  const odd = files.filter((f) => existsSync(path(f))).filter((f) => {
    const seconds = statSync(path(f)).size / BYTES_PER_SECOND;
    return seconds < 0.6 || seconds > 4;
  });
  expect(odd).toEqual([]);
});
test('voices kept for tests are never used in practice', () => {
  expect(voices.heldBack.filter((v) => voices.train.includes(v))).toEqual([]);
  expect(voices.heldBack.length).toBeGreaterThanOrEqual(3);
});
