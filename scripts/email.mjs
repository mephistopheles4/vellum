#!/usr/bin/env node
// The newsletter email: render() fills the template, and running this file builds the made-up sample into dist/email/.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = resolve(import.meta.dirname, '..');
const read = (rel) => readFileSync(resolve(root, rel), 'utf8').replaceAll('\r\n', '\n');

const { site } = JSON.parse(read('tokens.json')).themes;
const font = "'Helvetica Neue',Helvetica,Arial,sans-serif";

// Email apps handle transparency unevenly, so an ink alpha becomes the solid colour it makes on paper.
const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const inkOnPaper = (alpha) => {
  const paper = channels(site.paper);
  return '#' + channels(site.ink).map((v, i) => Math.round(v * alpha + paper[i] * (1 - alpha)).toString(16).padStart(2, '0')).join('');
};
// Full ink walls disappear in the apps that darken only the light areas of an email.
const wall = inkOnPaper(site.inkAlphas['80']);

const escape = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll('\u00a0', '&nbsp;');
const paragraphs = (s) => s.trim().split(/\n\s*\n/);
const p = (html, size, height, margin, colour = site.ink) =>
  `<p style="margin:${margin};font-family:${font};font-size:${size}px;line-height:${height}px;color:${colour};">${html}</p>`;

// An empty cell that draws a piece of wall, floor or line. Height 0 follows the row. No width takes what is left.
function cell({ width, height, colour, span }) {
  const has = (n, text) => (Number(n) ? text : '');
  return `<td aria-hidden="true"${has(width, ` width="${width}"`)}${has(height, ` height="${height}"`)}${has(span, ` colspan="${span}"`)} bgcolor="${colour}" style="${has(width, `width:${width}px;`)}${has(height, `height:${height}px;`)}background-color:${colour};font-size:0;line-height:0;">&nbsp;</td>`;
}

const needed = ['lang', 'newsletter', 'colon', 'author', 'signature', 'title', 'preview', 'note', 'opening', 'button', 'article_url', 'logo_url'];

export function render(email) {
  for (const blank of needed) {
    if (!email[blank]?.trim()) throw new Error(`"${blank}" is empty`);
  }
  const aside = email.aside?.trim() ?? '';

  // {{#aside}} to {{/aside}} is kept only with an aside, and {{^aside}} to {{/aside}} only without.
  const fill = (template, values) => {
    const value = (name) => {
      if (!(name in values)) throw new Error(`Unknown blank: ${name}`);
      return values[name];
    };
    return template
      .replace(/\{\{([#^])aside\}\}\n([\s\S]*?)\{\{\/aside\}\}\n/g, (_, when, part) => ((when === '#') === Boolean(aside) ? part : ''))
      .replace(/\{\{([^}]+)\}\}/g, (_, name) => {
        const [kind, ...args] = name.split(' ');
        if (kind === 'cell') return cell({ width: args[0], height: args[1], colour: value(args[2]) });
        if (kind === 'rest') return cell({ height: args[0], colour: value(args[1]), span: args[2] });
        return value(name);
      });
  };
  const named = (prefix, from) => Object.fromEntries(Object.entries(from).map(([k, v]) => [`${prefix}.${k}`, v]));
  const url = escape(email.article_url);
  const link = (_, text) => `<a href="${url}" style="color:${site.deepInk};text-decoration:underline;">${text}</a>`;

  return {
    html: fill(read('email/template.html'), {
      ...named('site', site), wall, font,
      ...Object.fromEntries(needed.map((blank) => [blank, escape(email[blank])])),
      author: escape(email.author.replaceAll(' ', '\u00a0')),
      note: paragraphs(email.note).map((s) => p(escape(s), 18, 28, '0 0 10px')).join('\n'),
      opening: paragraphs(email.opening).map((s) => p(escape(s), 18, 29, '0 0 14px')).join('\n'),
      aside: aside && p(escape(aside).replace(/\[([^\]]+)\]/g, link), 16, 25, '0', site.deepInk),
    }),
    text: fill(read('email/template.txt'), {
      ...email, note: paragraphs(email.note).join('\n\n'), opening: paragraphs(email.opening).join('\n\n'),
      aside: aside.replace(/[[\]]/g, ''),
    }).trimEnd() + '\n',
  };
}

function main() {
  mkdirSync(resolve(root, 'dist/email'), { recursive: true });
  for (const [name, email] of Object.entries(JSON.parse(read('email/sample.json')))) {
    const { html, text } = render(email);
    if (/https?:\/\//i.test(html + text)) throw new Error('The sample must keep its addresses blank');
    for (const [ext, content] of [['html', html], ['txt', text]]) {
      writeFileSync(resolve(root, `dist/email/sample.${name}.${ext}`), content, 'utf8');
      console.log(`WROTE dist/email/sample.${name}.${ext} (${Buffer.byteLength(content, 'utf8')} bytes)`);
    }
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
