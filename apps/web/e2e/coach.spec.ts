import { expect, type Page, test } from '@playwright/test';
import { record } from './helpers.ts';

const json = (body: unknown, status = 200) => ({ status, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(body) });
const answer = (reply: unknown) => json({ choices: [{ message: { content: JSON.stringify(reply) } }] });

/** Stands in for an AI service. Each request gets the next reply. */
async function fakeAI(page: Page, address: string, replies: unknown[]) {
  const asked: { headers: Record<string, string>; body: { model: string; messages: { role: string; content: string }[] } }[] = [];
  await page.route(`${address}/chat/completions`, async (route) => {
    if (route.request().method() === 'OPTIONS') {
      return route.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' } });
    }
    asked.push({ headers: route.request().headers(), body: route.request().postDataJSON() });
    return route.fulfill(answer(replies[asked.length - 1]));
  });
  return asked;
}
async function connectLocal(page: Page) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Coach' }).click();
  await page.getByLabel('Which AI?').selectOption('local');
  await page.getByLabel('Model', { exact: true }).fill('test-model');
  await page.getByRole('button', { name: 'Use this AI' }).click();
  await expect(page.getByText('Runs on your computer. Free, with test-model.')).toBeVisible();
}
const say = async (page: Page, text: string) => {
  await page.getByLabel('Ask your coach').fill(text);
  await page.getByRole('button', { name: 'Send' }).click();
};

test('coach: a checked answer, a line to repeat, and an exercise that opens a session', async ({ page }) => {
  const asked = await fakeAI(page, 'http://localhost:11434/v1', [
    { message: 'Start with one clear pause.', repeat: 'Good morning. My name is Sam.', exercises: ['session:v-w'] },
  ]);
  await connectLocal(page);
  await page.getByLabel('What do you want to get better at?').fill('Clear class talks');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Saved' })).toBeVisible();
  await say(page, 'What should I do today?');
  await expect(page.getByText('Start with one clear pause.')).toBeVisible();
  expect(asked[0]!.body.model).toBe('test-model');
  expect(asked[0]!.body.messages[0]!.content).toContain('Clear class talks');
  expect(asked[0]!.body.messages.at(-1)!.content).toBe('What should I do today?');

  await record(page);
  await expect(page.getByRole('button', { name: 'Play mine' })).toBeVisible();

  await page.reload();
  await page.getByRole('button', { name: 'Coach' }).click();
  await expect(page.getByText('Start with one clear pause.')).toBeVisible();
  await page.getByRole('button', { name: /^Start: Daily session/ }).click();
  await expect(page.getByRole('heading', { name: 'Coach' })).toHaveCount(0);
});

test('coach: an invented number never reaches the screen', async ({ page }) => {
  const asked = await fakeAI(page, 'http://localhost:11434/v1', [
    { message: 'Your clarity is 87% today!', repeat: null, exercises: [] },
    { message: 'You scored 91 on clarity.', repeat: null, exercises: [] },
  ]);
  await connectLocal(page);
  await say(page, 'How clear am I?');
  await expect(page.getByText(/neither answer passed the app's checks/)).toBeVisible();
  await expect(page.getByText(/87|91/)).toHaveCount(0);
  expect(asked).toHaveLength(2);
});

test('coach: warning signs go to a doctor and nothing is sent', async ({ page }) => {
  const asked = await fakeAI(page, 'http://localhost:11434/v1', []);
  await connectLocal(page);
  await say(page, 'My speech is suddenly slurred');
  await expect(page.getByText('Stop here and get help now.')).toBeVisible();
  expect(asked).toHaveLength(0);
});

test('coach: OpenRouter connects without a pasted key, and the key stays out of storage and backups', async ({ page }) => {
  let challenge = '';
  await page.route('https://openrouter.ai/auth?**', (route) => {
    const q = new URL(route.request().url()).searchParams;
    challenge = q.get('code_challenge')!;
    return route.fulfill({ status: 302, headers: { location: `${q.get('callback_url')}?code=abc&state=${q.get('state')}` } });
  });
  let exchange: Record<string, string> = {};
  await page.route('https://openrouter.ai/api/v1/auth/keys', (route) => {
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' } });
    exchange = route.request().postDataJSON();
    return route.fulfill(json({ key: 'test-secret-key' }));
  });
  const asked = await fakeAI(page, 'https://openrouter.ai/api/v1', [{ message: 'Hello.', repeat: null, exercises: [] }]);

  await page.goto('/');
  await page.getByRole('button', { name: 'Coach' }).click();
  await page.getByRole('button', { name: 'Connect with OpenRouter' }).click();
  await expect(page.getByText(/Uses your OpenRouter account, with openrouter\/free/)).toBeVisible();
  expect(new URL(page.url()).search).toBe('');
  expect(exchange.code).toBe('abc');
  const hash = await page.evaluate(async (v) => btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v))))), exchange.code_verifier!);
  expect(hash.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')).toBe(challenge);

  await say(page, 'Hi');
  await expect(page.getByText('Hello.')).toBeVisible();
  expect(asked[0]!.headers.authorization).toBe('Bearer test-secret-key');
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain('test-secret-key');

  await page.getByRole('button', { name: 'Progress' }).click();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: /Save.*(copy|backup)|Export|Download/i }).first().click();
  const stream = await (await download).createReadStream();
  let backup = '';
  for await (const part of stream) backup += part;
  expect(backup).toContain('"coach"');
  expect(backup).not.toContain('test-secret-key');
});

test('coach: Claude key goes only to Anthropic, and a bad key is explained', async ({ page }) => {
  let key: string | undefined;
  let calls = 0;
  await page.route('https://api.anthropic.com/**', (route) => {
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' } });
    key = route.request().headers().authorization;
    calls += 1;
    if (calls === 1) return route.fulfill(json({ type: 'error', error: { type: 'authentication_error', message: 'invalid x-api-key' } }, 401));
    return route.fulfill(json({
      id: 'm', type: 'message', role: 'assistant', model: 'claude-opus-5-6', stop_reason: 'end_turn', stop_sequence: null,
      usage: { input_tokens: 1, output_tokens: 1 }, content: [{ type: 'text', text: '{"message":"Slow down a little.","repeat":null,"exercises":[]}' }],
    }));
  });
  await page.goto('/');
  await page.getByRole('button', { name: 'Coach' }).click();
  await page.getByLabel('Which AI?').selectOption('anthropic');
  await page.getByLabel('Key', { exact: true }).fill('test-claude-key');
  await page.getByRole('button', { name: 'Use this AI' }).click();
  await say(page, 'Any tips?');
  await expect(page.getByText('The service did not accept the key.')).toBeVisible();
  await page.getByRole('button', { name: 'Send' }).click(); // The question is still in the box.
  await expect(page.getByText('Slow down a little.')).toBeVisible();
  expect(key).toBe('Bearer test-claude-key');
});
