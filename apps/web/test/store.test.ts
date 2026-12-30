import 'fake-indexeddb/auto';
import { openDB } from 'idb';
import type { Answer, Session } from '@accentio/core';
import { beforeEach, expect, test } from 'vitest';
import { Store } from '../src/store.ts';

let store: Store;
let n = 0;
beforeEach(() => { store = new Store(`test-${n++}`); });

const session = (id: string, startedAt: string, extra: Partial<Session> = {}): Session =>
  ({ id, startedAt, contrastId: 'v-w', minutes: 12, step: 'stress', done: false, resting: false, ...extra });
const answer = (word: string): Answer =>
  ({ trial: { contrastId: 'v-w', word, foil: 'x', side: 'a', voice: 'v', level: 1 }, correct: true, at: '2027-01-01T08:00:00Z' });

test('offers an unfinished session again, but not an old or finished one', async () => {
  await store.saveSession(session('a', '2027-01-01T08:00:00Z'));
  expect((await store.openSession(new Date('2027-01-01T10:00:00Z')))?.step).toBe('stress');
  expect(await store.openSession(new Date('2027-01-02T10:00:00Z'))).toBeNull();
  await store.saveSession(session('a', '2027-01-01T08:00:00Z', { done: true }));
  expect(await store.openSession(new Date('2027-01-01T10:00:00Z'))).toBeNull();
});
test('sorts by real time, not by the text of the date', async () => {
  await store.saveSession(session('later', '2027-01-01T09:00:00+00:00'));
  await store.saveSession(session('earlier', '2027-01-01T12:00:00+05:30'));
  expect((await store.sessions()).map((s) => s.id)).toEqual(['earlier', 'later']);
});
test('keeps answers in the order given', async () => {
  for (const w of ['vest', 'vine', 'vet']) await store.addAnswer(answer(w));
  expect((await store.answers('v-w')).map((a) => a.trial.word)).toEqual(['vest', 'vine', 'vet']);
  expect(await store.answers('l-r')).toEqual([]);
});
test('a backup restores everything, recordings included', async () => {
  await store.saveSession(session('a', '2027-01-01T08:00:00Z'));
  await store.addAnswer(answer('vest'));
  await store.addProbe({ contrastId: 'v-w', correct: 22, total: 24, at: '2027-01-01T08:10:00Z' });
  await store.addCheck({ id: 'c', at: '2027-01-01T09:00:00Z', set: 1, correct: 30, total: 36, ease: 7 });
  const talk = { id: 't', at: '2027-01-01T08:11:00Z', fillers: 3, measures: { seconds: 40, pace: 3.5, pauses: [{ start: 2, seconds: 0.4 }], pitch: 120, pitchRange: 7 } };
  await store.saveTalk(talk);
  const bytes = Uint8Array.from({ length: 20000 }, (_, i) => i % 256);
  await store.saveRecording({ id: 'r', kind: 'talk', label: 'Test', at: '2027-01-01T08:12:00Z', blob: new Blob([bytes], { type: 'audio/mp4' }) });

  await store.saveProfile({ goal: 'Clear talks', about: '' });
  await store.saveChat([{ role: 'user', text: 'Hi' }]);

  const other = new Store(`test-${n++}`);
  await other.importAll(await store.exportAll());
  expect(await other.sessions()).toEqual(await store.sessions());
  expect(await other.answers('v-w')).toEqual(await store.answers('v-w'));
  expect(await other.probes('v-w')).toEqual(await store.probes('v-w'));
  expect(await other.checks()).toEqual(await store.checks());
  expect(await other.talks()).toEqual([talk]);
  expect(await other.profile()).toEqual({ goal: 'Clear talks', about: '' });
  expect(await other.chat()).toEqual([{ role: 'user', text: 'Hi' }]);
  const [r] = await other.recordings();
  expect(r!.blob.type).toBe('audio/mp4');
  expect(new Uint8Array(await r!.blob.arrayBuffer())).toEqual(bytes);
});
test('results saved by the first version of the site are kept', async () => {
  const name = `test-${n++}`;
  const old = await openDB(name, 1, {
    upgrade(db) {
      for (const t of ['sessions', 'recordings', 'checks']) db.createObjectStore(t, { keyPath: 'id' });
      db.createObjectStore('probes', { keyPath: 'at' });
      db.createObjectStore('answers', { autoIncrement: true }).createIndex('contrast', 'trial.contrastId');
    },
  });
  await old.put('sessions', session('a', '2027-01-01T08:00:00Z'));
  old.close();
  const now = new Store(name);
  expect(await now.sessions()).toHaveLength(1);
  expect(await now.talks()).toEqual([]);
  expect(await now.chat()).toEqual([]);
});
test('a backup from the first version still restores', async () => {
  await store.importAll(new Blob([JSON.stringify({
    app: 'accentio', version: 1, sessions: [session('a', '2027-01-01T08:00:00Z')], answers: [], probes: [], recordings: [], checks: [],
  })]));
  expect(await store.sessions()).toHaveLength(1);
});
test.each([
  ['not JSON', 'hello'],
  ['another app', '{"app":"other"}'],
  ['missing tables', '{"app":"accentio","version":1}'],
  ['a damaged row', '{"app":"accentio","version":1,"sessions":[{"noId":1}],"answers":[],"probes":[],"recordings":[],"checks":[]}'],
])('a bad backup (%s) changes nothing', async (_name, text) => {
  await store.saveSession(session('a', '2027-01-01T08:00:00Z'));
  await expect(store.importAll(new Blob([text]))).rejects.toThrow();
  expect(await store.sessions()).toHaveLength(1);
});
