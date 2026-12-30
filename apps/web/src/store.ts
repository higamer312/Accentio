import { type Answer, canResume, type CoachReply, type Probe, type Session, type Talk } from '@accentio/core';
import { type DBSchema, type IDBPDatabase, openDB } from 'idb';

export interface ProbeResult extends Probe { contrastId: string; at: string }
export interface Recording { id: string; kind: 'talk' | 'check'; label: string; blob: Blob; at: string }
export interface ListenerCheck { id: string; at: string; set: number; correct: number; total: number; ease: number }

/** One line of the coach chat. `reply` holds the checked answer behind an assistant line. */
export interface ChatLine { role: 'user' | 'assistant'; text: string; reply?: CoachReply }
export interface Profile { goal: string; about: string }

interface Schema extends DBSchema {
  sessions: { key: string; value: Session };
  answers: { key: number; value: Answer; indexes: { contrast: string } };
  probes: { key: string; value: ProbeResult };
  recordings: { key: string; value: Recording };
  checks: { key: string; value: ListenerCheck };
  talks: { key: string; value: Talk };
  coach: { key: string; value: ({ id: 'profile' } & Profile) | { id: 'chat'; lines: ChatLine[] } };
}
const TABLES = ['sessions', 'answers', 'probes', 'recordings', 'checks', 'talks', 'coach'] as const;
const byTime = <T>(key: (x: T) => string) => (a: T, b: T) => Date.parse(key(a)) - Date.parse(key(b));

const toBase64 = async (blob: Blob) => {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let text = '';
  for (let i = 0; i < bytes.length; i += 8192) text += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(text);
};
const fromBase64 = (text: string, type: string) =>
  new Blob([Uint8Array.from(atob(text), (c) => c.charCodeAt(0))], { type });

export class Store {
  private db: Promise<IDBPDatabase<Schema>>;

  constructor(name = 'accentio') {
    this.db = openDB<Schema>(name, 3, {
      upgrade(db, from) {
        if (from < 3) db.createObjectStore('coach', { keyPath: 'id' });
        if (from < 2) db.createObjectStore('talks', { keyPath: 'id' });
        if (from >= 1) return;
        db.createObjectStore('sessions', { keyPath: 'id' });
        db.createObjectStore('answers', { autoIncrement: true }).createIndex('contrast', 'trial.contrastId');
        db.createObjectStore('probes', { keyPath: 'at' });
        db.createObjectStore('recordings', { keyPath: 'id' });
        db.createObjectStore('checks', { keyPath: 'id' });
      },
    });
  }

  async saveSession(s: Session) { await (await this.db).put('sessions', s); }
  async sessions() { return (await (await this.db).getAll('sessions')).sort(byTime((s) => s.startedAt)); }
  async openSession(now = new Date()) { return (await this.sessions()).findLast((s) => canResume(s, now)) ?? null; }

  async addAnswer(a: Answer) { await (await this.db).add('answers', a); }
  async answers(contrastId: string) { return (await this.db).getAllFromIndex('answers', 'contrast', contrastId); }

  async addProbe(p: ProbeResult) { await (await this.db).put('probes', p); }
  async probes(contrastId: string) {
    return (await (await this.db).getAll('probes')).filter((p) => p.contrastId === contrastId).sort(byTime((p) => p.at));
  }

  async saveRecording(r: Recording) { await (await this.db).put('recordings', r); }
  async deleteRecording(id: string) { await (await this.db).delete('recordings', id); }
  async recordings() { return (await (await this.db).getAll('recordings')).sort(byTime((r) => r.at)); }

  async addCheck(c: ListenerCheck) { await (await this.db).put('checks', c); }
  async checks() { return (await (await this.db).getAll('checks')).sort(byTime((c) => c.at)); }

  async saveTalk(t: Talk) { await (await this.db).put('talks', t); }
  async talks() { return (await (await this.db).getAll('talks')).sort(byTime((t) => t.at)); }

  async profile(): Promise<Profile> {
    const row = await (await this.db).get('coach', 'profile');
    return row?.id === 'profile' ? { goal: row.goal, about: row.about } : { goal: '', about: '' };
  }
  async saveProfile(p: Profile) { await (await this.db).put('coach', { id: 'profile', ...p }); }
  async chat(): Promise<ChatLine[]> {
    const row = await (await this.db).get('coach', 'chat');
    return row?.id === 'chat' ? row.lines : [];
  }
  async saveChat(lines: ChatLine[]) { await (await this.db).put('coach', { id: 'chat', lines: lines.slice(-60) }); }

  async exportAll(): Promise<Blob> {
    const db = await this.db;
    const out: Record<string, unknown> = { app: 'accentio', version: 1 };
    for (const table of TABLES) out[table] = await db.getAll(table);
    out.recordings = await Promise.all((await db.getAll('recordings')).map(async ({ blob, ...rest }) =>
      ({ ...rest, type: blob.type, data: await toBase64(blob) })));
    return new Blob([JSON.stringify(out)], { type: 'application/json' });
  }

  /** Replaces everything. Nothing changes if the file is not a full Accentio backup. */
  async importAll(file: Blob): Promise<void> {
    let data: Record<string, any>;
    try {
      data = JSON.parse(await file.text());
      // Backups from before these existed.
      data.talks ??= [];
      data.coach ??= [];
      if (data.app !== 'accentio' || data.version !== 1 || TABLES.some((t) => !Array.isArray(data[t]))) throw 0;
      data.recordings = data.recordings.map(({ data: text, type, ...rest }: any) => ({ ...rest, blob: fromBase64(text, type) }));
    } catch {
      throw new Error('This is not an Accentio backup file.');
    }
    const tx = (await this.db).transaction(TABLES, 'readwrite');
    try {
      for (const table of TABLES) {
        await tx.objectStore(table).clear();
        for (const row of data[table]) await tx.objectStore(table).add(row);
      }
      await tx.done;
    } catch {
      tx.done.catch(() => undefined);
      try { tx.abort(); } catch { /* already aborted */ }
      throw new Error('This backup file is damaged. Nothing was changed.');
    }
  }
}
