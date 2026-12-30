import type { Turn } from '@accentio/core';

export type Service = 'openrouter' | 'openai' | 'anthropic' | 'local' | 'other';
export interface Connection { service: Service; address: string; key: string; model: string }

export const SERVICES: Record<Service, { name: string; address: string; model: string; pays: string; keyPage?: string }> = {
  openrouter: { name: 'OpenRouter', address: 'https://openrouter.ai/api/v1', model: 'openrouter/free', pays: 'Uses your OpenRouter account' },
  anthropic: { name: 'Claude (API key)', address: 'https://api.anthropic.com', model: 'claude-opus-5-6', pays: 'Billed to your Claude API key', keyPage: 'https://platform.claude.com/settings/keys' },
  openai: { name: 'OpenAI (API key)', address: 'https://api.openai.com/v1', model: '', pays: 'Billed to your OpenAI API key', keyPage: 'https://platform.openai.com/api-keys' },
  local: { name: 'A model on this computer', address: 'http://localhost:11434/v1', model: '', pays: 'Runs on your computer. Free' },
  other: { name: 'Another service', address: '', model: '', pays: 'Billed by the service you chose' },
};

// The key stays in this tab unless the person asks to keep it. It is never part of a backup.
const SLOT = 'accentio-ai';
export function savedConnection(): Connection | null {
  try {
    return JSON.parse(sessionStorage.getItem(SLOT) ?? localStorage.getItem(SLOT) ?? 'null');
  } catch {
    return null;
  }
}
export const isRemembered = () => localStorage.getItem(SLOT) !== null;
export function saveConnection(c: Connection, remember: boolean): void {
  forgetConnection();
  (remember ? localStorage : sessionStorage).setItem(SLOT, JSON.stringify(c));
}
export function forgetConnection(): void {
  sessionStorage.removeItem(SLOT);
  localStorage.removeItem(SLOT);
}

/** A problem the person can act on. */
export class ConnectionError extends Error {}
function explain(status: number): ConnectionError {
  if (status === 401 || status === 403) return new ConnectionError('The service did not accept the key. Check it in the connection settings.');
  if (status === 402) return new ConnectionError('Your account with this service has no credit left.');
  if (status === 404) return new ConnectionError('The service does not know this model or address. Check both in the connection settings.');
  if (status === 429) return new ConnectionError('You have reached the limit of this service for now. Wait a little, or choose another model.');
  return new ConnectionError(`The service had a problem (${status}). Try again in a moment.`);
}
const unreachable = (c: Connection) => new ConnectionError(c.service === 'local'
  ? 'No answer from the model on this computer. Check that it is running and lets this site connect.'
  : 'Could not reach the service. Check your connection and the address.');

const WAIT = 120_000;
async function call(c: Connection, path: string, body?: unknown): Promise<any> {
  let response: Response;
  try {
    response = await fetch(`${c.address.replace(/\/+$/, '')}${path}`, {
      method: body ? 'POST' : 'GET',
      headers: { ...(c.key ? { Authorization: `Bearer ${c.key}` } : {}), ...(body ? { 'Content-Type': 'application/json' } : {}) },
      ...(body ? { body: JSON.stringify(body) } : {}),
      signal: AbortSignal.timeout(WAIT),
    });
  } catch (error) {
    if ((error as Error).name === 'TimeoutError') throw new ConnectionError('The AI took too long to answer. Try again, or choose a faster model.');
    throw unreachable(c);
  }
  if (!response.ok) throw explain(response.status);
  return response.json().catch(() => { throw new ConnectionError('The service sent an answer this app cannot read.'); });
}

async function claude(c: Connection) {
  const { default: Anthropic } = await import('@anthropic-ai/sdk');
  // The person's own key, typed into their own browser, sent only to Anthropic.
  const client = new Anthropic({ apiKey: c.key, dangerouslyAllowBrowser: true, timeout: WAIT, maxRetries: 1 });
  const readable = (error: unknown) => {
    if (error instanceof Anthropic.APIConnectionError) return unreachable(c);
    if (error instanceof Anthropic.APIError && error.status) return explain(error.status);
    return error;
  };
  return { client, readable };
}

export async function listModels(c: Connection): Promise<string[]> {
  if (c.service === 'anthropic') {
    const { client, readable } = await claude(c);
    try {
      return (await client.models.list({ limit: 100 })).data.map((m) => m.id);
    } catch (error) { throw readable(error); }
  }
  const { data } = await call(c, '/models');
  return Array.isArray(data) ? data.map((m) => String(m.id)).sort() : [];
}

export async function send(c: Connection, system: string, turns: Turn[]): Promise<string> {
  const messages = turns.map((t) => ({ role: t.role, content: t.text }));
  if (c.service === 'anthropic') {
    const { client, readable } = await claude(c);
    try {
      const response = await client.beta.messages.create({
        model: c.model,
        max_tokens: 16_000,
        system,
        messages,
        output_config: { effort: 'low' },
        // If a safety filter declines, Anthropic answers with another of its models in the same call.
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
      });
      if (response.stop_reason === 'refusal') throw new ConnectionError('The AI declined to answer that. Try asking in another way.');
      return response.content.map((block) => (block.type === 'text' ? block.text : '')).join('');
    } catch (error) { throw readable(error); }
  }
  const data = await call(c, '/chat/completions', {
    model: c.model, messages: [{ role: 'system', content: system }, ...messages],
    ...(c.service === 'local' ? { max_tokens: 2000 } : {}), // Small models can go on without end.
  });
  return String(data.choices?.[0]?.message?.content ?? '');
}

// OpenRouter lets a person connect without copying a key:
// https://openrouter.ai/docs/guides/overview/auth/oauth
const PENDING = 'accentio-openrouter';
const base64url = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const randomText = () => base64url(crypto.getRandomValues(new Uint8Array(32)));

export async function openRouterAddress(): Promise<string> {
  const pending = { verifier: randomText(), state: randomText() };
  sessionStorage.setItem(PENDING, JSON.stringify(pending));
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(pending.verifier));
  return `https://openrouter.ai/auth?${new URLSearchParams({
    callback_url: location.origin + location.pathname,
    code_challenge: base64url(new Uint8Array(hash)),
    code_challenge_method: 'S256',
    state: pending.state,
    key_label: 'Accentio',
    limit: '5',
  })}`;
}
export const returningFromOpenRouter = () =>
  sessionStorage.getItem(PENDING) !== null && new URLSearchParams(location.search).has('code');

/** Trades the code in the address for a key. Null if the person did not just come back from OpenRouter. */
export async function finishOpenRouter(): Promise<Connection | null> {
  if (!returningFromOpenRouter()) return null;
  const query = new URLSearchParams(location.search);
  const pending = JSON.parse(sessionStorage.getItem(PENDING)!) as { verifier: string; state: string };
  sessionStorage.removeItem(PENDING);
  history.replaceState(null, '', location.pathname);
  if (query.get('state') !== pending.state) throw new ConnectionError('That OpenRouter link did not come from this page. Connect again.');
  const { address, model } = SERVICES.openrouter;
  const empty: Connection = { service: 'openrouter', address, key: '', model };
  const { key } = await call(empty, '/auth/keys', {
    code: query.get('code'), code_verifier: pending.verifier, code_challenge_method: 'S256',
  });
  if (typeof key !== 'string') throw new ConnectionError('OpenRouter did not send a key. Connect again.');
  return { ...empty, key };
}
