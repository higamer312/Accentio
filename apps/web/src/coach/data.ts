import type { CoachContent, CoachData } from '@accentio/core';
import { contrasts, speaking } from '../content.ts';
import type { Store } from '../store.ts';

export const content: CoachContent = { contrasts, stressWords: speaking.stressWords, keyWordSentences: speaking.keyWordSentences };

export async function gather(store: Store): Promise<CoachData> {
  return {
    profile: await store.profile(), sessions: await store.sessions(), talks: await store.talks(), checks: await store.checks(),
    listening: await Promise.all(contrasts.map(async (c) => (
      { contrastId: c.id, answers: await store.answers(c.id), probes: await store.probes(c.id) }))),
  };
}
