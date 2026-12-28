#!/usr/bin/env node
// Builds the Accentio document library for GitHub Pages.
// Every Markdown file in the repo becomes a page in apps/web/dist/library.
// Relative links between pages keep working; links to other repo files open on GitHub.
// Run it through the root build: npm run build (web app first, then this script).

import { marked } from 'marked';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const WEB_DIST = path.join(ROOT, 'apps/web/dist');
const OUT = path.join(WEB_DIST, 'library');
const REPO = 'https://github.com/higamer312/Accentio';
const BLOB = `${REPO}/blob/main/`;
const TREE = `${REPO}/tree/main/`;

// Repo files that are copied into the library next to the pages.
const COPY_EXT = new Set(['.json', '.bib', '.txt']);
const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'build', 'out', 'test-results', 'playwright-report', '.venv', 'recordings', 'models', '.cache']);

const toPosix = (p) => p.split(path.sep).join('/');
const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function findMarkdown(dir, found = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) findMarkdown(full, found);
    else if (entry.name.endsWith('.md')) found.push(toPosix(path.relative(ROOT, full)));
  }
  return found;
}

// GitHub-style heading id. Keep this rule the same as the repo link checks.
function slug(text) {
  return text.toLowerCase().trim().replace(/[^\p{L}\p{N}_\- ]/gu, '').replace(/ /g, '-');
}

function decodeEntities(text) {
  return text
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, num) => String.fromCodePoint(Number(num)))
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'").replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
}

function plain(text) {
  return text
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[`*_~]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

// 1. Read every Markdown file and collect its title and first line.
const files = findMarkdown(ROOT).sort();
const pages = files.map((rel) => {
  const md = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  const tokens = marked.lexer(md);
  const h1 = tokens.find((t) => t.type === 'heading' && t.depth === 1);
  const para = tokens.find((t) => t.type === 'paragraph');
  const title = h1 ? plain(h1.text) : path.posix.basename(rel, '.md');
  let description = para ? plain(para.text) : '';
  if (description.length > 160) description = `${description.slice(0, 155).replace(/\s+\S*$/, '')} …`;
  return { rel, outRel: rel.replace(/\.md$/, '.html'), md, tokens, title, description };
});
const pageByRel = new Map(pages.map((p) => [p.rel, p]));

// 2. Navigation groups. Files not listed here are added to "More documents".
const EXTRA_FILES = {
  'llms.txt': 'llms.txt — short index for AI assistants',
  'docs/research/key-facts.json': 'key-facts.json — headline numbers',
  'docs/research/references.bib': 'references.bib — BibTeX',
};

const GROUPS = [
  { title: 'Start here', items: [
    'README.md', 'docs/README.md', 'docs/research/00-executive-summary.md', 'docs/synthesis.md',
  ] },
  { title: 'Plans and profiles', items: [
    'docs/training-plan.md', 'docs/voice-sample-plans.md',
    'docs/profiles/telugu-influenced-indian-english.md', 'docs/profiles/spanish-influenced-english.md',
    'docs/decisions.md', 'ROADMAP.md',
  ] },
  { title: 'Research files', items: [
    'docs/research/README.md',
    'docs/research/01-accent-intelligibility.md',
    'docs/research/02-voice-and-speech-therapy.md',
    'docs/research/03-presentation-and-habits.md',
    'docs/research/04-speech-technology.md',
    'docs/research/05-ai-providers-and-landscape.md',
    'docs/research/06-evidence-pronunciation-training.md',
    'docs/research/07-hvpt-and-motor-learning.md',
    'docs/research/08-comprehensibility-and-l1-features.md',
    'docs/research/09-voice-pitch-and-presence.md',
    'docs/research/10-practice-science-and-habits.md',
    'docs/research/11-assessment-ai-feasibility.md',
    'docs/research/12-ai-backends-byok.md',
    'docs/research/13-synthesis-accentio-blueprint.md',
    'docs/research/14-glossary.md',
    'docs/research/15-resources.md',
    'docs/research/16-dead-ends-and-gaps.md',
    'docs/research/17-indian-english-and-diaspora.md',
    'docs/research/citation-checks.md',
  ] },
  { title: 'For AI assistants', items: [
    'AGENTS.md', 'CLAUDE.md', 'docs/AI_GUIDE.md',
    { file: 'llms.txt' }, { file: 'docs/research/key-facts.json' }, { file: 'docs/research/references.bib' },
  ] },
  { title: 'Project and extras', items: [
    'CONTRIBUTING.md', 'DATA_LICENSES.md',
    'docs/superpowers/specs/2026-12-28-accentio-app-design.md',
    'docs/superpowers/plans/2026-12-28-practice-website.md',
    'tools/voices/README.md',
  ] },
];

const listed = new Set(GROUPS.flatMap((g) => g.items.map((i) => (typeof i === 'string' ? i : i.file))));
const extra = pages.filter((p) => !listed.has(p.rel)).map((p) => p.rel);
if (extra.length) GROUPS.push({ title: 'More documents', items: extra });

const copied = new Set(Object.keys(EXTRA_FILES));
const problems = [];

// 3. Turn a Markdown link into a link that works inside the library.
function rewriteLink(href, page, isImage = false) {
  if (!href || /^[a-z][a-z0-9+.-]*:/i.test(href) || href.startsWith('//')) return href;
  const hashAt = href.indexOf('#');
  const raw = hashAt >= 0 ? href.slice(0, hashAt) : href;
  const hash = hashAt >= 0 ? href.slice(hashAt) : '';
  if (!raw) return href;
  let decoded = raw;
  try { decoded = decodeURIComponent(raw); } catch { /* keep the raw text */ }
  const base = raw.startsWith('/') ? '' : path.posix.dirname(page.rel);
  const target = path.posix.normalize(decoded.startsWith('/') ? decoded.slice(1) : path.posix.join(base, decoded));
  const pageDir = path.posix.dirname(page.outRel);

  if (isImage) {
    return target.startsWith('..') ? href : `${REPO}/raw/main/${target}`;
  }
  if (pageByRel.has(target)) {
    return path.posix.relative(pageDir, pageByRel.get(target).outRel) + hash;
  }
  const abs = path.join(ROOT, target);
  if (target.startsWith('..') || !fs.existsSync(abs)) {
    problems.push(`${page.rel}: link not found: ${href}`);
    return hash || '#';
  }
  if (fs.statSync(abs).isDirectory()) {
    return (target === '.' ? TREE : `${TREE}${target}`) + hash;
  }
  if (COPY_EXT.has(path.posix.extname(target).toLowerCase())) {
    copied.add(target);
    return path.posix.relative(pageDir, target) + hash;
  }
  return `${BLOB}${target}`;
}

// 4. Render one Markdown page to HTML with heading ids and table wrappers.
function renderMarkdown(page) {
  marked.walkTokens(page.tokens, (t) => {
    if (t.type === 'link') t.href = rewriteLink(t.href, page);
    else if (t.type === 'image') t.href = rewriteLink(t.href, page, true);
  });
  let html = marked.parser(page.tokens);
  html = html.replace(/<table([^>]*)>/g, '<div class="table-wrap"><table$1>').replace(/<\/table>/g, '</table></div>');
  const seen = new Map();
  html = html.replace(/<h([1-6])>([\s\S]*?)<\/h\1>/g, (_m, level, inner) => {
    const text = decodeEntities(inner.replace(/<[^>]+>/g, ''));
    const base = slug(text) || 'section';
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    return `<h${level} id="${count ? `${base}-${count}` : base}">${inner}</h${level}>`;
  });
  return html;
}

// 5. Shared page frame.
function sidebarHtml(page, pageDir) {
  return GROUPS.map((group) => {
    const items = group.items.map((item) => {
      const rel = typeof item === 'string' ? item : item.file;
      const target = pageByRel.get(rel);
      const label = target ? target.title : EXTRA_FILES[rel] ?? rel;
      const href = target ? path.posix.relative(pageDir, target.outRel) : path.posix.relative(pageDir, rel);
      const current = page && page.rel === rel ? ' aria-current="page"' : '';
      return `<li><a href="${escapeHtml(href)}"${current}>${escapeHtml(label)}</a></li>`;
    }).join('');
    return `<h2>${escapeHtml(group.title)}</h2><ul>${items}</ul>`;
  }).join('');
}

function shell({ page = null, pageDir, title, description, body }) {
  const up = path.posix.relative(pageDir, '.') || '.';
  const home = path.posix.normalize(`${up}/index.html`);
  const app = path.posix.normalize(`${up}/../index.html`);
  const style = path.posix.normalize(`${up}/style.css`);
  const icon = path.posix.normalize(`${up}/../icon.svg`);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}">
<meta name="color-scheme" content="light dark">
<link rel="icon" href="${escapeHtml(icon)}" type="image/svg+xml">
<link rel="stylesheet" href="${escapeHtml(style)}">
</head>
<body>
<a class="skip" href="#content">Skip to content</a>
<header class="top">
<a class="brand" href="${escapeHtml(home)}"><span class="mark" aria-hidden="true"><i></i><i></i><i></i></span>Accentio <small>Library</small></a>
<nav aria-label="Site"><a href="${escapeHtml(home)}">Library home</a><a href="${escapeHtml(app)}">Practice app</a><a href="${REPO}">GitHub</a></nav>
</header>
<div class="layout">
<nav class="side" aria-label="Documents">${sidebarHtml(page, pageDir)}</nav>
<main id="content" class="prose">${body}</main>
</div>
<footer class="foot">Accentio is open source (MIT licence). This library is built from the Markdown files on <a href="${REPO}">GitHub</a>.</footer>
</body>
</html>
`;
}

// 6. Write everything.
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

let rendered = 0;
for (const page of pages) {
  const pageDir = path.posix.dirname(page.outRel);
  const html = renderMarkdown(page);
  const source = `${BLOB}${page.rel}`;
  const body = `${html}
<p class="docmeta">Source file: <a href="${source}">${escapeHtml(page.rel)}</a> on GitHub. Part of the Accentio Library.</p>`;
  const out = shell({
    page, pageDir,
    title: `${page.title} — Accentio Library`,
    description: page.description || 'Accentio document library.',
    body,
  });
  const file = path.join(OUT, page.outRel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, out);
  rendered += 1;
}

// Landing page for the library.
function docList(group) {
  return group.items.map((item) => {
    const rel = typeof item === 'string' ? item : item.file;
    const target = pageByRel.get(rel);
    const title = target ? target.title : EXTRA_FILES[rel] ?? rel;
    const href = target ? target.outRel : rel;
    return `<li><a href="${escapeHtml(href)}">${escapeHtml(title)}</a><code>${escapeHtml(rel)}</code></li>`;
  }).join('');
}

const landingBody = `<h1>Accentio Library</h1>
<p class="lead">The research, plans and profiles behind Accentio, on one site. Every document in the knowledge base is here as a web page.</p>
<div class="cards">
<a class="card" href="../index.html"><strong>Practice app</strong><span>Try the daily session: listen, say it, stress it, use it. 12 or 16 minutes.</span></a>
<a class="card" href="docs/research/00-executive-summary.html"><strong>Executive summary</strong><span>The takeaway in one page.</span></a>
<a class="card" href="docs/research/17-indian-english-and-diaspora.html"><strong>Indian English and the diaspora</strong><span>Features, diaspora studies, training results and the multi-part menu.</span></a>
<a class="card" href="docs/training-plan.html"><strong>Daily training plan</strong><span>12 minutes a day for 8 weeks. Works without an app.</span></a>
<a class="card" href="docs/profiles/telugu-influenced-indian-english.html"><strong>Telugu-influenced Indian English</strong><span>Accent profile: what to check first, exercises, an 8-week plan.</span></a>
<a class="card" href="docs/profiles/spanish-influenced-english.html"><strong>Spanish-influenced English</strong><span>Accent profile: what to check first, exercises, an 8-week plan.</span></a>
</div>
<h2>Reading paths</h2>
<ul>
<li><strong>Get the answer in one page:</strong> <a href="docs/research/00-executive-summary.html">Executive summary</a>, then the <a href="README.html">project overview</a>.</li>
<li><strong>Understand the graded conclusions:</strong> <a href="docs/synthesis.html">Evidence synthesis</a>.</li>
<li><strong>Start practising today:</strong> <a href="docs/training-plan.html">Draft training plan</a>.</li>
<li><strong>Understand Indian English and the Indian diaspora:</strong> <a href="docs/research/17-indian-english-and-diaspora.html">Review 17</a>, then the <a href="docs/profiles/telugu-influenced-indian-english.html">Telugu profile</a>.</li>
<li><strong>Check a fact or a myth:</strong> <a href="docs/research/16-dead-ends-and-gaps.html">Dead ends and gaps</a>, <a href="docs/research/citation-checks.html">citation checks</a>, <a href="docs/research/14-glossary.html">glossary</a>.</li>
<li><strong>Work with an AI agent (Claude, Codex, OpenCode, Antigravity):</strong> <a href="AGENTS.html">AGENTS.md</a>, <a href="docs/AI_GUIDE.html">AI guide</a>, <a href="docs/research/key-facts.json">key facts</a>.</li>
</ul>
<h2>All documents</h2>
${GROUPS.map((g) => `<h3 class="section-title">${escapeHtml(g.title)}</h3><ul class="doclist">${docList(g)}</ul>`).join('\n')}`;

fs.writeFileSync(path.join(OUT, 'index.html'), shell({
  pageDir: '.',
  title: 'Accentio Library — research, plans and profiles',
  description: 'The research, plans and profiles behind Accentio, on one site.',
  body: landingBody,
}));

fs.copyFileSync(path.join(HERE, 'library.css'), path.join(OUT, 'style.css'));

for (const rel of copied) {
  const from = path.join(ROOT, rel);
  if (!fs.existsSync(from)) { problems.push(`missing file to copy: ${rel}`); continue; }
  const to = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(from, to);
}

if (problems.length) {
  console.error('Library build problems:');
  for (const p of problems) console.error(`  ${p}`);
  process.exit(1);
}
console.log(`Library: ${rendered} pages and ${copied.size} files written to ${toPosix(path.relative(ROOT, OUT))}`);
