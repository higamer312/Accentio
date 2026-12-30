// A small Markdown-to-HTML converter for the Accentio documents.
// It covers what the repo uses: headings, paragraphs, bold and italic, code spans,
// fenced code, links, autolinks, tables, block quotes and nested lists.
// It has no dependencies, so the GitHub Pages build only needs Node.

const ESCAPABLE = '\\`*_{}[]()#+-.!|<>~';

const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escapeAttr = (s) => escapeHtml(s).replace(/"/g, '&quot;');

export function slug(text) {
  return text.toLowerCase().trim().replace(/[^\p{L}\p{N}_\- ]/gu, '').replace(/ /g, '-');
}

function plainInline(text) {
  return text
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<((?:https?:\/\/|mailto:)[^>]+)>/g, '$1')
    .replace(/[`*_~]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function findEmphasisClose(text, from, marker, strictWord) {
  let j = from;
  while (j < text.length) {
    const c = text[j];
    if (c === '\\') { j += 2; continue; }
    if (c === '`') {
      const end = text.indexOf('`', j + 1);
      if (end > -1) { j = end + 1; continue; }
    }
    if (text.startsWith(marker, j)) {
      if (marker.length === 1 && text[j + 1] === marker) { j += 2; continue; } // skip the other marker of a pair
      const before = text[j - 1];
      const after = text[j + marker.length];
      const badBefore = before === undefined || before === ' ' || before === '\n';
      const badAfter = strictWord && after !== undefined && /[\p{L}\p{N}]/u.test(after);
      if (!badBefore && !badAfter) return j;
    }
    j++;
  }
  return -1;
}

function parseLinkLike(text, start) {
  // text[start] is "[". Returns { label, url, end } or null.
  let depth = 0;
  let j = start;
  for (; j < text.length; j++) {
    const c = text[j];
    if (c === '\\') { j++; continue; }
    if (c === '`') {
      const end = text.indexOf('`', j + 1);
      if (end > -1) { j = end; continue; }
    }
    if (c === '[') depth++;
    else if (c === ']') { depth--; if (depth === 0) break; }
  }
  if (depth !== 0 || text[j + 1] !== '(') return null;
  let k = j + 2;
  let parens = 1;
  for (; k < text.length; k++) {
    const c = text[k];
    if (c === '\\') { k++; continue; }
    if (c === '(') parens++;
    else if (c === ')') { parens--; if (parens === 0) break; }
  }
  if (parens !== 0) return null;
  let url = text.slice(j + 2, k).trim();
  if (/\s/.test(url)) {
    const withoutTitle = /^(\S+)\s+["'(].*["')]$/.exec(url);
    if (withoutTitle) url = withoutTitle[1];
  }
  return { label: text.slice(start + 1, j), url, end: k + 1 };
}

/**
 * Renders inline Markdown (emphasis, code spans, links, images, autolinks).
 * @param {string} text
 * @param {(href: string, isImage?: boolean) => string} [rewrite]
 */
export function renderInline(text, rewrite = (href) => href) {
  let out = '';
  let i = 0;
  const n = text.length;
  while (i < n) {
    const ch = text[i];
    if (ch === '\\' && i + 1 < n && ESCAPABLE.includes(text[i + 1])) {
      out += escapeHtml(text[i + 1]); i += 2; continue;
    }
    if (ch === '`') {
      let ticks = 1;
      while (text[i + ticks] === '`') ticks++;
      const fence = '`'.repeat(ticks);
      const close = text.indexOf(fence, i + ticks);
      if (close > i + ticks) {
        let code = text.slice(i + ticks, close);
        if (code.length > 1 && code.startsWith(' ') && code.endsWith(' ') && code.trim()) code = code.slice(1, -1);
        out += `<code>${escapeHtml(code)}</code>`;
        i = close + ticks; continue;
      }
      out += fence; i += ticks; continue;
    }
    if (ch === '<') {
      const m = /^<((?:https?:\/\/|mailto:)[^\s<>]+)>/.exec(text.slice(i));
      if (m) { out += `<a href="${escapeAttr(m[1])}">${escapeHtml(m[1])}</a>`; i += m[0].length; continue; }
      out += '&lt;'; i++; continue;
    }
    // bare URL, as in GitHub-flavored Markdown
    if (ch === 'h' && (i === 0 || /[\s(*_~[]/.test(text[i - 1]))) {
      const m = /^https?:\/\/[^\s<]+/.exec(text.slice(i));
      if (m) {
        let url = m[0];
        while (/[?!.,:*_~]$/.test(url)) url = url.slice(0, -1);
        while (url.endsWith(')') && (url.match(/\)/g) || []).length > (url.match(/\(/g) || []).length) url = url.slice(0, -1);
        if (url.length > 'https://'.length) {
          out += `<a href="${escapeAttr(url)}">${escapeHtml(url)}</a>`;
          i += url.length; continue;
        }
      }
    }
    if (ch === '!' && text[i + 1] === '[') {
      const img = parseLinkLike(text, i + 1);
      if (img) {
        out += `<img src="${escapeAttr(rewrite(img.url, true))}" alt="${escapeAttr(plainInline(img.label))}">`;
        i = img.end; continue;
      }
      out += '!'; i++; continue;
    }
    if (ch === '[') {
      const link = parseLinkLike(text, i);
      if (link) {
        out += `<a href="${escapeAttr(rewrite(link.url, false))}">${renderInline(link.label, rewrite)}</a>`;
        i = link.end; continue;
      }
      out += '['; i++; continue;
    }
    if ((ch === '*' || ch === '_') && text[i + 1] === ch) {
      const marker = ch + ch;
      if (text[i + 2] === ch) {
        const close3 = findEmphasisClose(text, i + 3, marker + ch, false);
        if (close3 > i + 3) {
          out += `<strong><em>${renderInline(text.slice(i + 3, close3), rewrite)}</em></strong>`;
          i = close3 + 3; continue;
        }
      }
      const close = findEmphasisClose(text, i + 2, marker, false);
      if (close > i + 2) {
        out += `<strong>${renderInline(text.slice(i + 2, close), rewrite)}</strong>`;
        i = close + 2; continue;
      }
      out += marker; i += 2; continue;
    }
    if (ch === '*' || ch === '_') {
      const next = text[i + 1];
      const prev = i > 0 ? text[i - 1] : ' ';
      const canOpen = Boolean(next) && next !== ' ' && (ch === '*' || !/[\p{L}\p{N}]/u.test(prev));
      if (canOpen) {
        const close = findEmphasisClose(text, i + 1, ch, ch === '_');
        if (close > i + 1) {
          out += `<em>${renderInline(text.slice(i + 1, close), rewrite)}</em>`;
          i = close + 1; continue;
        }
      }
      out += ch; i++; continue;
    }
    out += escapeHtml(ch); i++;
  }
  return out;
}

function isTableSeparator(line) {
  if (!line.includes('-')) return false;
  const cells = splitRow(line);
  return cells.length > 0 && cells.every((c) => /^:?-+:?$/.test(c));
}

function splitRow(line) {
  let s = line.trim();
  if (s.startsWith('|')) s = s.slice(1);
  if (s.endsWith('|') && !s.endsWith('\\|')) s = s.slice(0, -1);
  const cells = [];
  let cur = '';
  let inCode = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '\\' && s[i + 1] === '|') { cur += '|'; i++; continue; }
    if (c === '`') inCode = !inCode;
    if (c === '|' && !inCode) { cells.push(cur.trim()); cur = ''; continue; }
    cur += c;
  }
  cells.push(cur.trim());
  return cells;
}

const leadingSpaces = (line) => line.length - line.trimStart().length;

function stripIndent(line, max) {
  let n = 0;
  while (n < max && line[n] === ' ') n++;
  return line.slice(n);
}

const HR = /^\s{0,3}([-*_])(\s*\1){2,}\s*$/;
const LIST_ITEM = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/;

function startsBlock(lines, i) {
  const line = lines[i];
  if (!line.trim()) return true;
  if (/^\s{0,3}(#{1,6})\s+/.test(line)) return true;
  if (/^(\s*)(```+|~~~+)\s*/.test(line)) return true;
  if (/^\s{0,3}>/.test(line)) return true;
  if (LIST_ITEM.test(line)) return true;
  if (HR.test(line) && !line.includes('|')) return true;
  if (line.includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1])) return true;
  return false;
}

function parseList(lines, start, ctx) {
  const first = LIST_ITEM.exec(lines[start]);
  const baseIndent = first[1].length;
  const ordered = /\d/.test(first[2]);
  const items = [];
  let loose = false;
  let i = start;
  while (i < lines.length) {
    const m = LIST_ITEM.exec(lines[i]);
    if (!m || m[1].length !== baseIndent || /\d/.test(m[2]) !== ordered) break;
    const contentIndent = baseIndent + m[2].length + 1;
    const itemLines = [m[3]];
    i++;
    while (i < lines.length) {
      const l = lines[i];
      if (!l.trim()) {
        let k = i + 1;
        while (k < lines.length && !lines[k].trim()) k++;
        if (k < lines.length && leadingSpaces(lines[k]) >= contentIndent && !(LIST_ITEM.exec(lines[k]) && LIST_ITEM.exec(lines[k])[1].length === baseIndent)) {
          itemLines.push('');
          i++;
          continue;
        }
        break;
      }
      if (leadingSpaces(l) >= contentIndent) {
        itemLines.push(stripIndent(l, contentIndent));
        i++;
        continue;
      }
      const nested = LIST_ITEM.exec(l);
      if (nested && nested[1].length > baseIndent) {
        itemLines.push(stripIndent(l, nested[1].length));
        i++;
        continue;
      }
      if (nested) break;
      if (/^\s{0,3}(#{1,6})\s+/.test(l) || /^\s{0,3}>/.test(l) || /^(\s*)(```+|~~~+)/.test(l)) break;
      itemLines.push(l.trim());
      i++;
    }
    items.push(itemLines);
    if (i < lines.length && !lines[i].trim()) {
      let k = i;
      while (k < lines.length && !lines[k].trim()) k++;
      const next = k < lines.length ? LIST_ITEM.exec(lines[k]) : null;
      if (next && next[1].length === baseIndent && /\d/.test(next[2]) === ordered) {
        loose = true;
        i = k;
      }
    }
  }

  const tag = ordered ? 'ol' : 'ul';
  const startNumber = ordered ? parseInt(first[2], 10) : 1;
  const startAttr = ordered && startNumber !== 1 ? ` start="${startNumber}"` : '';
  const html = items.map((rawLines) => {
    let itemLines = rawLines;
    let task = '';
    const tm = /^\[([ xX])\]\s+(.*)$/.exec(itemLines[0]);
    if (tm) {
      task = `<input type="checkbox" disabled${tm[1] === ' ' ? '' : ' checked'}> `;
      itemLines = [tm[2], ...itemLines.slice(1)];
    }
    let inner = parseBlocks(itemLines, ctx);
    const tight = !loose && !itemLines.includes('');
    if (tight && inner.startsWith('<p>')) inner = inner.replace(/^<p>([\s\S]*?)<\/p>/, '$1');
    return `<li>${task}${inner}</li>`;
  }).join('\n');
  return { html: `<${tag}${startAttr}>\n${html}\n</${tag}>`, next: i };
}

function parseBlocks(lines, ctx) {
  const out = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }

    const fence = /^(\s*)(```+|~~~+)\s*([\w-]*)\s*$/.exec(line);
    if (fence) {
      const mark = fence[2];
      const body = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith(mark)) { body.push(lines[i]); i++; }
      i++;
      out.push(`<pre><code>${escapeHtml(body.join('\n'))}${body.length ? '\n' : ''}</code></pre>`);
      continue;
    }

    const heading = /^\s{0,3}(#{1,6})\s+(.*?)\s*#*\s*$/.exec(line);
    if (heading) {
      const level = heading[1].length;
      const raw = heading[2];
      const base = slug(plainInline(raw)) || 'section';
      const count = ctx.used.get(base) ?? 0;
      ctx.used.set(base, count + 1);
      out.push(`<h${level} id="${count ? `${base}-${count}` : base}">${renderInline(raw, ctx.rewrite)}</h${level}>`);
      i++;
      continue;
    }

    if (HR.test(line) && !line.includes('|')) { out.push('<hr>'); i++; continue; }

    if (line.includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      const header = splitRow(line);
      const aligns = splitRow(lines[i + 1]).map((c) => {
        const left = c.startsWith(':');
        const right = c.endsWith(':');
        return left && right ? 'center' : right ? 'right' : left ? 'left' : '';
      });
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim() && lines[i].includes('|')) { rows.push(splitRow(lines[i])); i++; }
      const cell = (tag, text, idx) => `<${tag}${aligns[idx] ? ` align="${aligns[idx]}"` : ''}>${renderInline(text, ctx.rewrite)}</${tag}>`;
      const thead = `<thead><tr>${header.map((c, idx) => cell('th', c, idx)).join('')}</tr></thead>`;
      const tbody = rows.length ? `<tbody>${rows.map((r) => `<tr>${header.map((_, idx) => cell('td', r[idx] ?? '', idx)).join('')}</tr>`).join('')}</tbody>` : '';
      out.push(`<div class="table-wrap"><table>${thead}${tbody}</table></div>`);
      continue;
    }

    if (/^\s{0,3}>/.test(line)) {
      const body = [];
      while (i < lines.length && /^\s{0,3}>/.test(lines[i])) {
        body.push(lines[i].replace(/^\s{0,3}> ?/, ''));
        i++;
      }
      out.push(`<blockquote>${parseBlocks(body, ctx)}</blockquote>`);
      continue;
    }

    if (LIST_ITEM.test(line)) {
      const list = parseList(lines, i, ctx);
      out.push(list.html);
      i = list.next;
      continue;
    }

    const para = [];
    while (i < lines.length && !startsBlock(lines, i)) {
      para.push(lines[i].trim());
      i++;
    }
    out.push(`<p>${renderInline(para.join('\n'), ctx.rewrite)}</p>`);
  }
  return out.join('\n');
}

function describe(md) {
  const lines = md.replace(/\r\n?/g, '\n').split('\n');
  let title = '';
  for (const line of lines) {
    const m = /^#\s+(.*?)\s*#*\s*$/.exec(line);
    if (m) { title = plainInline(m[1]); break; }
  }
  let description = '';
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim() || /^\s{0,3}#{1,6}\s/.test(line) || HR.test(line)) continue;
    if (/^(\s*)(```+|~~~+)/.test(line) || LIST_ITEM.test(line) || /^\s{0,3}>/.test(line)) break;
    if (line.includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1])) break;
    const para = [];
    while (i < lines.length && !startsBlock(lines, i)) { para.push(lines[i].trim()); i++; }
    description = plainInline(para.join(' '));
    break;
  }
  if (description.length > 160) description = `${description.slice(0, 155).replace(/\s+\S*$/, '')} …`;
  return { title, description };
}

/**
 * Renders one Markdown document. rewrite(href, isImage) can change each link target.
 * @param {string} md
 * @param {(href: string, isImage?: boolean) => string} [rewrite]
 */
export function renderDocument(md, rewrite = (href) => href) {
  const context = { used: new Map(), rewrite };
  const html = parseBlocks(md.replace(/\r\n?/g, '\n').split('\n'), context);
  return { ...describe(md), html };
}
