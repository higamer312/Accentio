import { mkdirSync, mkdtempSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { type AddressInfo } from 'node:net';
import { request } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import type { CoachData } from '@accentio/core';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { Files } from '../src/files.ts';
import { keepSiteOpen, site } from '../src/site.ts';
import { coachServer } from '../src/tools.ts';

const data: CoachData = {
  profile: { goal: 'Clear talks', about: '' }, sessions: [], talks: [], checks: [{ at: '', correct: 30, total: 36, ease: 7 }],
  listening: [{ contrastId: 'v-w', answers: [], probes: [] }],
};
let folder: string;
let files: Files;
let tools: Client;
const call = async (name: string, args = {}) => {
  const r = await tools.callTool({ name, arguments: args });
  return { error: r.isError === true, text: (r.content as { text: string }[])[0]!.text };
};
beforeEach(async () => {
  folder = mkdtempSync(join(tmpdir(), 'accentio-'));
  files = new Files(join(folder, 'data'));
  const [a, b] = InMemoryTransport.createLinkedPair();
  tools = new Client({ name: 'test', version: '1' });
  await Promise.all([coachServer(files, 'http://localhost:1/', async () => null).connect(a), tools.connect(b)]);
});
afterEach(() => tools.close());

test('before any practice, the tools say how to start', async () => {
  expect((await call('read_results')).text).toContain('No results yet. Ask the learner to open http://localhost:1/');
});
test('results and rules reach the coding tool', async () => {
  files.saveResults(data);
  const { text } = await call('read_results');
  expect(text).toContain('Clear talks');
  expect(text).toContain('understood 83% of the words');
  expect(text).toContain('You have not heard this person');
  expect(text).toContain('never promise a native accent');
  expect(tools.getInstructions()!.slice(0, 512)).toMatch(/never score.*native accent.*emergency/s);
});
test('only real exercises get a link', async () => {
  expect((await call('list_exercises')).text).toContain('session:v-w = Daily session on V and W');
  expect((await call('start_exercise', { id: 'session:v-w' })).text).toContain('http://localhost:1/#do=session%3Av-w');
  expect((await call('start_exercise', { id: 'tongue-twister' })).error).toBe(true);
});
test('a plan is saved only without made-up results', async () => {
  files.saveResults(data);
  expect((await call('save_plan', { plan: 'Mon to Fri: 12 minutes on V and W.\nSaturday: one 2 minute talk.' })).error).toBe(false);
  expect(files.plan()!.text).toContain('12 minutes');
  for (const plan of ['You are at 91% now.', 'You will lose your accent.', 'Listeners understood 90% of your words.']) {
    expect((await call('save_plan', { plan })).error).toBe(true);
  }
  expect(files.plan()!.text).toContain('12 minutes');
  expect((await call('read_results')).text).toContain('one 2 minute talk');
});
test('the data folder is private to this account', () => {
  files.saveResults(data);
  if (process.platform !== 'win32') expect(statSync(join(folder, 'data', 'results.json')).mode & 0o077).toBe(0);
});

test('the website takes results only from its own pages', async () => {
  const dist = join(folder, 'dist');
  mkdirSync(dist);
  writeFileSync(join(dist, 'index.html'), 'page');
  writeFileSync(join(folder, 'secret.txt'), 'secret');
  const server = site(files, dist);
  await new Promise<void>((done) => { server.listen(0, '127.0.0.1', done); });
  const { port } = server.address() as AddressInfo;
  const ask = (path: string, { method = 'GET', headers = {}, body = '' }: { method?: string; headers?: Record<string, string>; body?: string } = {}) =>
    new Promise<{ status: number; text: string }>((done, fail) => {
      request({ port, host: '127.0.0.1', path, method, headers: { Host: `localhost:${port}`, ...headers } }, (res) => {
        let text = '';
        res.on('data', (d) => { text += d; }).on('end', () => done({ status: res.statusCode!, text }));
      }).on('error', fail).end(body);
    });
  const Origin = `http://localhost:${port}`;
  const put = (headers: Record<string, string>, body = JSON.stringify(data)) => ask('/helper/results', { method: 'PUT', headers, body });

  expect((await ask('/')).text).toBe('page');
  expect((await ask('/', { headers: { Range: 'bytes=1-2' } }))).toEqual({ status: 206, text: 'ag' });
  for (const path of ['/../secret.txt', '/%2e%2e/secret.txt', '/..%2fsecret.txt', '/%ZZ']) expect((await ask(path)).text).not.toContain('secret');
  expect((await put({ Origin: 'https://evil.example' })).status).toBe(403);
  expect((await put({})).status).toBe(403);
  expect((await put({ Origin: 'http://evil.example', Host: 'evil.example' })).status).toBe(403);
  expect((await ask('/helper', { headers: { Host: 'evil.example' } })).status).toBe(403);
  expect((await put({ Origin }, '{"profile":1}')).status).toBe(400);
  expect(files.results()).toBeNull();
  expect((await put({ Origin }, JSON.stringify({ ...data, recordings: ['voice'] }))).status).toBe(200);
  expect(files.results()!.data).toEqual(data); // Nothing extra is kept.

  // A second tool finds the first one's website and shares it.
  expect(await keepSiteOpen(files, port, dist)()).toBeNull();
  expect(await keepSiteOpen(files, port, join(folder, 'none'))()).toContain('npm run build');
  await new Promise((done) => { server.close(done); server.closeAllConnections(); });
  const other = (await import('node:http')).createServer((_q, s) => s.end('x'));
  await new Promise<void>((done) => { other.listen(port, '127.0.0.1', done); });
  expect(await keepSiteOpen(files, port, dist)()).toContain('ACCENTIO_PORT');
  await new Promise((done) => { other.close(done); other.closeAllConnections(); });
});

test('the setup files of all four tools start the helper', async () => {
  const root = new URL('../../../', import.meta.url);
  const read = (path: string) => readFileSync(new URL(path, root), 'utf8');
  const command = ['node', 'apps/helper/src/main.ts'];
  for (const path of ['.mcp.json', '.agents/mcp_config.json']) {
    const { command: c, args } = JSON.parse(read(path)).mcpServers.accentio;
    expect([c, ...args]).toEqual(command);
  }
  expect(JSON.parse(read('opencode.json')).mcp.accentio.command).toEqual(command);
  expect(read('.codex/config.toml')).toContain('command = "node"\nargs = ["apps/helper/src/main.ts"]');
  expect(read('.claude/skills/accentio-coach/SKILL.md')).toBe(read('.agents/skills/accentio-coach/SKILL.md'));

  const client = new Client({ name: 'test', version: '1' });
  await client.connect(new StdioClientTransport({
    command: command[0]!, args: command.slice(1), cwd: new URL('.', root).pathname, stderr: 'ignore',
    env: { ...process.env as Record<string, string>, ACCENTIO_DIR: folder, ACCENTIO_PORT: '47851' },
  }));
  expect((await client.listTools()).tools.map((t) => t.name)).toEqual(['read_results', 'list_exercises', 'start_exercise', 'save_plan']);
  await client.close();
});
