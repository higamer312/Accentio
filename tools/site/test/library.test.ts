import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { ROOT, buildLibrary } from '../build-library.mjs';

const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'accentio-library-'));
const out = path.join(temp, 'library');
let built: ReturnType<typeof buildLibrary>;

beforeAll(() => {
  // The library links to the practice app and its icon, which sit next to it in the real build.
  fs.writeFileSync(path.join(temp, 'index.html'), '<!doctype html>');
  fs.writeFileSync(path.join(temp, 'icon.svg'), '<svg xmlns="http://www.w3.org/2000/svg"/>');
  built = buildLibrary({ out });
});

afterAll(() => {
  fs.rmSync(temp, { recursive: true, force: true });
});

function allHtml(dir: string, found: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) allHtml(full, found);
    else if (entry.name.endsWith('.html')) found.push(full);
  }
  return found.sort();
}

const decode = (s: string) => s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

function linksIn(html: string): string[] {
  return [...html.matchAll(/<(?:a|link|img)\b[^>]*?\s(?:href|src)="([^"]*)"/g)].map((m) => decode(m[1]!));
}

function idsIn(html: string): Set<string> {
  return new Set([...html.matchAll(/<[a-z][a-z0-9-]*\b[^>]*\sid="([^"]*)"/gi)].map((m) => decode(m[1]!)));
}

function safeDecode(s: string): string {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

test('every Markdown file in the repository gets a page', () => {
  // Tracked files plus new files in the working tree, so a new doc passes before `git add`.
  const tracked = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard', '--', '*.md'], {
    cwd: ROOT,
    encoding: 'utf8',
  })
    .split('\0')
    .filter((rel) => rel && !rel.startsWith('.')) // .agents and .claude hold instructions for tools.
    .sort();
  expect(tracked.length).toBeGreaterThan(30);
  expect(built.pages.map((p) => p.rel).sort()).toEqual(tracked);
  expect(built.problems).toEqual([]);

  const expected = tracked.map((rel) => rel.replace(/\.md$/, '.html')).sort();
  const written = allHtml(out)
    .map((file) => path.relative(out, file).split(path.sep).join('/'))
    .filter((rel) => rel !== 'index.html')
    .sort();
  expect(written).toEqual(expected);

  for (const page of built.pages) {
    const html = fs.readFileSync(path.join(out, page.outRel), 'utf8');
    expect(html, page.rel).toContain('— Accentio Library</title>');
    expect(html, page.rel).toContain('<main id="content" class="prose">');
  }
});

test('the library home page lists every document', () => {
  const landing = fs.readFileSync(path.join(out, 'index.html'), 'utf8');
  const allDocs = landing.slice(landing.indexOf('<h2>All documents</h2>'));
  expect(allDocs.length).toBeGreaterThan(0);
  const hrefs = new Set(linksIn(allDocs));
  for (const page of built.pages) expect(hrefs.has(page.outRel), page.outRel).toBe(true);
  for (const file of built.copied) expect(fs.existsSync(path.join(out, file)), file).toBe(true);
});

test('every local link and anchor resolves in the built site', () => {
  const files = allHtml(out);
  expect(files.length).toBe(built.pages.length + 1);
  const ids = new Map(files.map((file) => [file, idsIn(fs.readFileSync(file, 'utf8'))]));
  const broken: string[] = [];
  let localLinks = 0;
  let anchorLinks = 0;

  for (const file of files) {
    const html = fs.readFileSync(file, 'utf8');
    for (const ref of linksIn(html)) {
      if (/^[a-z][a-z0-9+.-]*:/i.test(ref) || ref.startsWith('//')) continue;
      localLinks += 1;
      const hashAt = ref.indexOf('#');
      const rawPath = hashAt >= 0 ? ref.slice(0, hashAt) : ref;
      const hash = hashAt >= 0 ? safeDecode(ref.slice(hashAt + 1)) : '';
      let target = file;
      if (rawPath) {
        let targetPath = safeDecode(rawPath);
        if (targetPath.endsWith('/')) targetPath += 'index.html';
        target = path.resolve(path.dirname(file), targetPath);
        if (fs.existsSync(target) && fs.statSync(target).isDirectory()) target = path.join(target, 'index.html');
      }
      const where = `${path.relative(out, file)}: ${ref}`;
      if (!fs.existsSync(target) || !fs.statSync(target).isFile()) {
        broken.push(`${where} (file not found)`);
        continue;
      }
      if (hash) {
        anchorLinks += 1;
        let targetIds = ids.get(target);
        if (!targetIds) {
          targetIds = idsIn(fs.readFileSync(target, 'utf8'));
          ids.set(target, targetIds);
        }
        if (!targetIds.has(hash)) broken.push(`${where} (anchor not found)`);
      }
    }
  }

  expect(broken).toEqual([]);
  expect(localLinks).toBeGreaterThan(1000);
  expect(anchorLinks).toBeGreaterThan(20);
});

test('the builder reports a broken local link instead of hiding it', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'accentio-library-fixture-'));
  try {
    fs.writeFileSync(path.join(root, 'README.md'), '# Fixture\n\n[missing](missing.md), [anchor](missing.md#part) and [fine](other.md#part).\n');
    fs.writeFileSync(path.join(root, 'other.md'), '# Other\n\n## Part\n');

    const fixture = buildLibrary({ root, out: path.join(root, 'out') });

    // The fixture has none of the extra files the real repo copies; check only the link problems.
    expect(fixture.problems.filter((p) => !p.startsWith('missing file to copy:'))).toEqual([
      'README.md: link not found: missing.md',
      'README.md: link not found: missing.md#part',
    ]);
    const html = fs.readFileSync(path.join(root, 'out/README.html'), 'utf8');
    expect(html).toContain('<a href="#">missing</a>');
    expect(html).toContain('<a href="#part">anchor</a>');
    expect(html).toContain('<a href="other.html#part">fine</a>');
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
