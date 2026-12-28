import contrastData from '@accentio/content/data/contrasts.json';
import sentenceData from '@accentio/content/data/sentences.json';
import speaking from '@accentio/content/data/speaking.json';
import voices from '@accentio/content/voices.json';
import { type Contrast, parseContrasts, parseSentences, type Trial } from '@accentio/core';

export const contrasts = parseContrasts(contrastData);
export const sentences = parseSentences(sentenceData);
export { speaking, voices };
/** The clearest voices, used as models to copy. */
export const MODEL_VOICE = 'af_heart';

const clip = (path: string) => new URL(`clips/${path}`, document.baseURI).href;
export const wordClip = (voice: string, contrastId: string, word: string) => clip(`${voice}/${contrastId}/${word}.mp3`);
export const phraseClip = (voice: string, contrastId: string, phrase: number, side: 'a' | 'b') =>
  clip(`${voice}/${contrastId}/phrase-${phrase}-${side}.mp3`);
export const stressClip = (word: string) => clip(`${MODEL_VOICE}/stress/${word}.mp3`);
export const trialClip = (t: Trial) =>
  t.phrase === undefined ? wordClip(t.voice, t.contrastId, t.word) : phraseClip(t.voice, t.contrastId, t.phrase, t.side);

export function contrastClips(c: Contrast): string[] {
  return [...voices.train, ...voices.heldBack].flatMap((v) => [
    ...c.pairs.flatMap((p) => [wordClip(v, c.id, p.a), wordClip(v, c.id, p.b)]),
    ...c.phrases.flatMap((_, i) => [phraseClip(v, c.id, i, 'a'), phraseClip(v, c.id, i, 'b')]),
  ]).concat(speaking.stressWords.map((w) => stressClip(w.word)));
}
export const contrastById = (id: string) => contrasts.find((c) => c.id === id) ?? contrasts[0]!;
