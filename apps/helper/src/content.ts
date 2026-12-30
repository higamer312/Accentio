import { readFileSync } from 'node:fs';
import { catalogue, type CoachContent, parseContrasts } from '@accentio/core';

const read = (name: string) => JSON.parse(readFileSync(new URL(`../../../packages/content/data/${name}.json`, import.meta.url), 'utf8'));
const speaking = read('speaking');
export const content: CoachContent = {
  contrasts: parseContrasts(read('contrasts')), stressWords: speaking.stressWords, keyWordSentences: speaking.keyWordSentences,
};
export const exercises = catalogue(content);
