import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import type { CoachData } from '@accentio/core';

export interface Results { at: string; data: CoachData }
export interface Plan { at: string; text: string }

/** Results and the plan live in one private folder, so every coding tool sees the same ones. */
export class Files {
  private folder: string;
  constructor(folder = process.env.ACCENTIO_DIR ?? join(homedir(), '.accentio')) { this.folder = folder; }

  private read<T>(name: string): T | null {
    try {
      return JSON.parse(readFileSync(join(this.folder, name), 'utf8')) as T;
    } catch {
      return null;
    }
  }
  private write(name: string, value: unknown) {
    mkdirSync(this.folder, { recursive: true, mode: 0o700 });
    const draft = join(this.folder, `${name}.${process.pid}.tmp`);
    writeFileSync(draft, JSON.stringify(value), { mode: 0o600 });
    renameSync(draft, join(this.folder, name)); // Never leaves a half-written file.
  }
  results = () => this.read<Results>('results.json');
  saveResults = (data: CoachData) => this.write('results.json', { at: new Date().toISOString(), data });
  plan = () => this.read<Plan>('plan.json');
  savePlan = (text: string) => this.write('plan.json', { at: new Date().toISOString(), text });
}
