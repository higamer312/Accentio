import type { Store } from '../store.ts';
import { gather } from './data.ts';

// The helper (apps/helper) serves this site on the person's own computer. The public site never looks for it.
export interface Helper { plan: { at: string; text: string } | null }
let found: Promise<Helper | null> | undefined;

async function look(): Promise<Helper | null> {
  if (!['localhost', '127.0.0.1'].includes(location.hostname)) return null;
  try {
    const answer = await (await fetch('./helper')).json();
    return answer.helper === 'accentio' ? answer : null;
  } catch {
    return null;
  }
}
export const helper = () => (found = look());

/** Gives the coding tools on this computer the latest results. Never recordings. */
export async function shareResults(store: Store): Promise<void> {
  if (!(await (found ??= look()))) return;
  await fetch('./helper/results', {
    method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(await gather(store)),
  }).catch(() => undefined);
}
