import { describe, expect, test } from 'vitest';
import { renderDocument, renderInline, slug } from '../markdown.mjs';

describe('document info', () => {
  test('title and description come from the first heading and paragraph', () => {
    const doc = renderDocument("# Map of `docs/`\n\nIntro **bold** and [link](x.md).\n");
    expect(doc.title).toBe('Map of docs/');
    expect(doc.description).toBe('Intro bold and link.');
  });

  test('a long description stops at a word near 160 characters', () => {
    const text = 'word '.repeat(60).trim();
    const { description } = renderDocument(`# T\n\n${text}\n`);
    expect(description.length).toBeLessThanOrEqual(160);
    expect(description.endsWith(' …')).toBe(true);
    expect(description).not.toContain('  ');
  });

  test('a document with no heading or paragraph gives empty info', () => {
    expect(renderDocument('- one\n- two\n')).toMatchObject({ title: '', description: '' });
  });
});

describe('headings', () => {
  test('heading ids are lowercase GitHub-style slugs', () => {
    expect(slug("What's new?")).toBe('whats-new');
    expect(slug('§4. Contradictions between sources (unresolved)')).toBe('4-contradictions-between-sources-unresolved');
  });

  test('repeated headings get numbered ids and inline markup stays in the text', () => {
    const { html } = renderDocument("## What's new?\n\n## What's new?\n\n### **Bold** and `code`\n");
    expect(html).toContain('<h2 id="whats-new">What\'s new?</h2>');
    expect(html).toContain('<h2 id="whats-new-1">What\'s new?</h2>');
    expect(html).toContain('<h3 id="bold-and-code"><strong>Bold</strong> and <code>code</code></h3>');
  });
});

describe('inline formatting', () => {
  test('bold, italic and bold italic', () => {
    expect(renderInline('**Strong** and *Early* and _Moderate_')).toBe('<strong>Strong</strong> and <em>Early</em> and <em>Moderate</em>');
    expect(renderInline('***both***')).toBe('<strong><em>both</em></strong>');
  });

  test('underscores inside words and lone stars stay literal', () => {
    expect(renderInline('snake_case_name')).toBe('snake_case_name');
    expect(renderInline('3 * 4 = 12')).toBe('3 * 4 = 12');
  });

  test('code spans keep text literal, and double backticks allow one backtick inside', () => {
    expect(renderInline('use `main` now')).toBe('use <code>main</code> now');
    expect(renderInline('``a ` b``')).toBe('<code>a ` b</code>');
    expect(renderInline('`**not bold** <b>`')).toBe('<code>**not bold** &lt;b&gt;</code>');
  });

  test('backslash escapes keep literal Markdown characters', () => {
    expect(renderInline('a \\* b \\| c')).toBe('a * b | c');
  });

  test('soft line breaks in a paragraph stay inside one paragraph', () => {
    expect(renderDocument('one\ntwo\n\nthree\r\nfour\r\n').html).toBe('<p>one\ntwo</p>\n<p>three\nfour</p>');
  });
});

describe('links and images', () => {
  test('links keep inline markup in the label and call the rewrite function', () => {
    const seen: [string, boolean][] = [];
    const html = renderInline('See [the **guide**](docs/AI_GUIDE.md#rules) and [web](https://example.com).', (href, isImage) => {
      seen.push([href, Boolean(isImage)]);
      return `go:${href}`;
    });
    expect(html).toBe('See <a href="go:docs/AI_GUIDE.md#rules">the <strong>guide</strong></a> and <a href="go:https://example.com">web</a>.');
    expect(seen).toEqual([['docs/AI_GUIDE.md#rules', false], ['https://example.com', false]]);
  });

  test('angle-bracket autolinks and bare URLs become links', () => {
    expect(renderInline('Online: <https://higamer312.github.io/Accentio/>.')).toBe(
      'Online: <a href="https://higamer312.github.io/Accentio/">https://higamer312.github.io/Accentio/</a>.',
    );
    expect(renderInline('See https://example.com/a?b=1).')).toBe(
      'See <a href="https://example.com/a?b=1">https://example.com/a?b=1</a>).',
    );
    expect(renderInline('(https://example.com/x)')).toBe('(<a href="https://example.com/x">https://example.com/x</a>)');
  });

  test('images pass isImage and use plain alt text', () => {
    expect(renderInline('![A **map**](img/map.png)', (href, isImage) => `${isImage ? 'img' : 'link'}:${href}`)).toBe(
      '<img src="img:img/map.png" alt="A map">',
    );
  });

  test('link labels may hold code spans and links may have a title', () => {
    expect(renderInline('[the `main` branch](docs/decisions.md "Decision log")')).toBe(
      '<a href="docs/decisions.md">the <code>main</code> branch</a>',
    );
  });

  test('URLs with parentheses or percent-encoding stay whole', () => {
    const doi = 'https://doi.org/10.1044/1092-4388(2010/10-0036)';
    expect(renderInline(`[Stathopoulos et al. 2011](${doi})`)).toBe(`<a href="${doi}">Stathopoulos et al. 2011</a>`);
    const bare = 'https://doi.org/10.1044/1058-0360(2008/025)';
    expect(renderInline(`See ${bare}.`)).toBe(`See <a href="${bare}">${bare}</a>.`);
    expect(renderInline('[PDF](https://example.com/a%20b.pdf)')).toBe('<a href="https://example.com/a%20b.pdf">PDF</a>');
  });
});

describe('blocks', () => {
  test('fenced code blocks stay literal', () => {
    const { html } = renderDocument('Before.\n\n```json\n{"message": "**not bold**", "x": "<tag>"}\n```\n\nAfter.\n');
    expect(html).toContain('<pre><code>{"message": "**not bold**", "x": "&lt;tag&gt;"}\n</code></pre>');
    expect(html).not.toContain('<strong>');
  });

  test('tables support alignment, inline markup, and pipes inside code spans or escaped', () => {
    const md = [
      '| Name | Value | Note |',
      '|:-|:-:|-:|',
      '| **Bold** | `a|b` | x \\| y |',
      '| *It* | 2 |',
    ].join('\n');
    const { html } = renderDocument(md);
    expect(html).toContain('<div class="table-wrap"><table>');
    expect(html).toContain('<th align="left">Name</th><th align="center">Value</th><th align="right">Note</th>');
    expect(html).toContain('<td align="left"><strong>Bold</strong></td><td align="center"><code>a|b</code></td><td align="right">x | y</td>');
    expect(html).toContain('<tr><td align="left"><em>It</em></td><td align="center">2</td><td align="right"></td></tr>');
  });

  test('a link in a table cell is rendered as a link', () => {
    const { html } = renderDocument('| Doc | Note |\n|---|---|\n| [Guide](docs/AI_GUIDE.md#rules) | see **below** |\n');
    expect(html).toContain('<td><a href="docs/AI_GUIDE.md#rules">Guide</a></td><td>see <strong>below</strong></td>');
  });

  test('lists: nested items, ordered start numbers and loose items', () => {
    const nested = renderDocument('1. First\n2. Second\n   - nested a\n   - nested b\n3. Third\n').html;
    expect(nested).toContain(
      '<ol>\n<li>First</li>\n<li>Second\n<ul>\n<li>nested a</li>\n<li>nested b</li>\n</ul></li>\n<li>Third</li>\n</ol>',
    );
    expect(renderDocument('3. Three\n4. Four\n').html).toContain('<ol start="3">');
    expect(renderDocument('- one\n\n- two\n').html).toContain('<li><p>one</p></li>');
  });

  test('task lists become disabled checkboxes', () => {
    const { html } = renderDocument('- [x] Done\n- [ ] Open\n');
    expect(html).toContain('<li><input type="checkbox" disabled checked> Done</li>');
    expect(html).toContain('<li><input type="checkbox" disabled> Open</li>');
  });

  test('block quotes and horizontal rules', () => {
    const { html } = renderDocument('> **Note:** keep this.\n\n---\n\nAfter.\n');
    expect(html).toContain('<blockquote><p><strong>Note:</strong> keep this.</p></blockquote>');
    expect(html).toContain('<hr>');
    expect(html).toContain('<p>After.</p>');
  });
});
