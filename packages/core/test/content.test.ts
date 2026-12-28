import { expect, test } from 'vitest';
import contrasts from '../../content/data/contrasts.json';
import sentences from '../../content/data/sentences.json';
import speaking from '../../content/data/speaking.json';
import voices from '../../content/voices.json';
import { parseContrasts, parseSentences } from '../src/index.ts';

const good = contrasts[0]!;

test.each([
  ['no source', { ...good, source: undefined }, 'source'],
  ['too few pairs', { ...good, pairs: good.pairs.slice(0, 14) }, 'pairs'],
  ['equal words', { ...good, pairs: [...good.pairs, { a: 'vet', b: 'vet' }] }, 'vet'],
  ['a phrase without a gap', { ...good, phrases: [...good.phrases.slice(1), { a: 'x', b: 'y', frame: 'No gap.' }] }, 'gap'],
])('rejects a contrast with %s and names it', (_name, bad, problem) => {
  expect(() => parseContrasts([bad])).toThrow(/"v-w"/);
  expect(() => parseContrasts([bad])).toThrow(problem);
});

test('the real contrasts load', () => {
  expect(parseContrasts(contrasts).map((c) => c.id)).toEqual(['v-w', 'l-r']);
});

test('there are five sets of six different sentences', () => {
  const all = parseSentences(sentences);
  for (const set of [1, 2, 3, 4, 5]) expect(all.filter((s) => s.set === set)).toHaveLength(6);
  expect(() => parseSentences([...all, all[0]])).toThrow('repeated');
});

test('stress words point at a real syllable and spell the word', () => {
  for (const w of speaking.stressWords) {
    expect(w.syllables.join('')).toBe(w.word);
    expect(w.syllables[w.strong]).toBeDefined();
  }
});

test('practice and test voices never overlap', () => {
  expect(voices.train).toHaveLength(12);
  expect(voices.heldBack).toHaveLength(3);
  expect(voices.train.filter((v) => voices.heldBack.includes(v))).toEqual([]);
});
