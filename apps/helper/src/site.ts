import { existsSync, readFileSync, statSync } from 'node:fs';
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { brief, type CoachData } from '@accentio/core';
import { content } from './content.ts';
import type { Files } from './files.ts';

export const DIST = fileURLToPath(new URL('../../web/dist', import.meta.url));
const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.mp3': 'audio/mpeg',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain; charset=utf-8',
};
const LIMIT = 20_000_000;

async function body(req: IncomingMessage): Promise<string> {
  const parts: Buffer[] = [];
  let size = 0;
  for await (const part of req) {
    size += (part as Buffer).length;
    if (size > LIMIT) throw new Error('too big');
    parts.push(part as Buffer);
  }
  return Buffer.concat(parts).toString('utf8');
}

/** Serves the practice website on this computer, and takes the results it shares. */
export function site(files: Files, dist = DIST): Server {
  const answer = async (req: IncomingMessage, res: ServerResponse) => {
    const send = (status: number, value: unknown) => {
      res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }).end(JSON.stringify(value));
    };
    // Other websites open in the browser must not read or change anything here.
    const { host = '', origin } = req.headers;
    if (!/^(localhost|127\.0\.0\.1):\d+$/.test(host) || (origin && origin !== `http://${host}`)) return send(403, { error: 'Not allowed' });
    const path = decodeURIComponent(new URL(req.url ?? '/', 'http://localhost').pathname);

    if (path === '/helper') return send(200, { helper: 'accentio', plan: files.plan() });
    if (path === '/helper/results' && req.method === 'PUT') {
      if (!origin) return send(403, { error: 'Not allowed' });
      try {
        const { profile, sessions, listening, talks, checks } = JSON.parse(await body(req)) as CoachData;
        const data = { profile, sessions, listening, talks, checks };
        brief(data, content); // Throws if something is missing.
        files.saveResults(data);
        return send(200, { saved: true });
      } catch {
        return send(400, { error: 'These are not Accentio results.' });
      }
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') return send(405, { error: 'Not allowed' });

    const file = join(dist, normalize(path.endsWith('/') ? `${path}index.html` : path));
    if (!file.startsWith(dist + sep) || !existsSync(file) || !statSync(file).isFile()) return send(404, { error: 'Not found' });
    const bytes = readFileSync(file);
    const type = { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream', 'Cache-Control': 'no-cache', 'Accept-Ranges': 'bytes' };
    // Safari plays sound only from servers that can send part of a file.
    const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? '');
    if (range && (range[1] || range[2])) {
      const start = range[1] ? Number(range[1]) : Math.max(0, bytes.length - Number(range[2]));
      const end = range[1] && range[2] ? Math.min(Number(range[2]), bytes.length - 1) : bytes.length - 1;
      if (start > end) return res.writeHead(416, { 'Content-Range': `bytes */${bytes.length}` }).end();
      return res.writeHead(206, { ...type, 'Content-Range': `bytes ${start}-${end}/${bytes.length}`, 'Content-Length': end - start + 1 })
        .end(bytes.subarray(start, end + 1));
    }
    return res.writeHead(200, { ...type, 'Content-Length': bytes.length }).end(req.method === 'HEAD' ? undefined : bytes);
  };
  return createServer((req, res) => void answer(req, res).catch(() => res.headersSent ? res.end() : res.writeHead(400).end()));
}

/**
 * Starts the website if nobody has. Several coding tools can run a helper at once:
 * one serves the website, and all share the same files.
 */
export function keepSiteOpen(files: Files, port: number, dist = DIST): () => Promise<string | null> {
  let server: Server | undefined;
  return async () => {
    if (!existsSync(join(dist, 'index.html'))) return 'The practice website is not built yet. In the Accentio folder, run: npm install && npm run build';
    if (server?.listening) return null;
    const next = site(files, dist);
    const problem = await new Promise<NodeJS.ErrnoException | null>((done) => {
      next.once('error', done);
      next.listen(port, '127.0.0.1', () => done(null));
    });
    if (!problem) { server = next; return null; }
    const ours = await fetch(`http://127.0.0.1:${port}/helper`, { signal: AbortSignal.timeout(2000) })
      .then((r) => r.json() as Promise<{ helper?: string }>).then((r) => r.helper === 'accentio').catch(() => false);
    return ours ? null : `Port ${port} is used by another program. Set ACCENTIO_PORT to a free port.`;
  };
}
