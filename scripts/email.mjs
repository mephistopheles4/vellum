#!/usr/bin/env node
// The newsletter's email, in English and French, with its plain text version.
//
//   node scripts/email.mjs                          the made-up sample, into dist/email/
//   node scripts/email.mjs fill <issue.json>        one real newsletter, into email/private/
//   node scripts/email.mjs compare <sent> <saved>   what an editor changed in the code
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = resolve(import.meta.dirname, '..');
const read = (rel) => readFileSync(resolve(root, rel), 'utf8').replaceAll('\r\n', '\n');

const { site } = JSON.parse(read('tokens.json')).themes;
const words = JSON.parse(read('email/words.json'));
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

// What Cyberimpact's editor rewrites when a template is pasted, so render() refuses to build it.
function refuseWhatTheEditorBreaks(html) {
  const nested = html.match(/<table\b[^>]*>/g).slice(1);
  if (/<h\d[^>]*font-weight/.test(html)) throw new Error('A heading sets font-weight: the editor adds a second bold');
  if (nested.some((table) => !/ align="/.test(table))) throw new Error('A nested table has no align: the editor centres it');
  if (/<td[^>]*>\s*<a\b/.test(html)) throw new Error('A link sits right in a cell: the editor adds a paragraph with its own margins');
}

export function render(lang, issue) {
  const word = words[lang];
  for (const field of ['title', 'preview', 'note', 'opening', 'article_url', 'logo_url']) {
    if (!issue[field]?.trim()) throw new Error(`${lang}: "${field}" is empty`);
  }
  if (!Array.isArray(issue.listen)) throw new Error(`${lang}: "listen" must be a list: [], ["article"], ["podcast"] or both`);
  const sound = [...issue.listen].sort().join('+');
  if (sound && !word.listen[sound]) throw new Error(`${lang}: "listen" can hold "article" and "podcast", not "${sound}"`);
  const listen = sound ? word.listen[sound] : '';

  // {{#listen}} to {{/listen}} is kept only with sound, and {{^listen}} to {{/listen}} only without.
  const fill = (template, values) => {
    const value = (name) => {
      if (!(name in values)) throw new Error(`Unknown blank: ${name}`);
      return values[name];
    };
    return template
      .replace(/\{\{([#^])listen\}\}\n([\s\S]*?)\{\{\/listen\}\}\n/g, (_, when, part) => ((when === '#') === Boolean(listen) ? part : ''))
      .replace(/\{\{([^}]+)\}\}/g, (_, name) => {
        const [kind, ...args] = name.split(' ');
        if (kind === 'cell') return cell({ width: args[0], height: args[1], colour: value(args[2]) });
        if (kind === 'rest') return cell({ height: args[0], colour: value(args[1]), span: args[2] });
        return value(name);
      });
  };
  const named = (prefix, from) => Object.fromEntries(Object.entries(from).map(([k, v]) => [`${prefix}.${k}`, v]));
  const url = escape(issue.article_url);
  const link = (_, text) => `<a href="${url}" style="color:${site.deepInk};text-decoration:underline;">${text}</a>`;

  const html = fill(read('email/template.html'), {
    ...named('site', site), ...named('word', word), wall, font,
    title: escape(issue.title), preview: escape(issue.preview), article_url: url, logo_url: escape(issue.logo_url),
    note: paragraphs(issue.note).map((s) => p(escape(s), 18, 28, '0 0 10px')).join('\n'),
    opening: paragraphs(issue.opening).map((s) => p(escape(s), 18, 29, '0 0 14px')).join('\n'),
    listen: listen && p(escape(listen).replace(/\[([^\]]+)\]/g, link), 16, 25, '0', site.deepInk),
  });
  refuseWhatTheEditorBreaks(html);

  return {
    html,
    text: fill(read('email/template.txt'), {
      ...named('word', word), title: issue.title, article_url: issue.article_url,
      note: paragraphs(issue.note).join('\n\n'), opening: paragraphs(issue.opening).join('\n\n'),
      listen: listen.replace(/[[\]]/g, ''),
    }).trimEnd() + '\n',
  };
}

// Tags, attributes, styles and words, one a line and in a fixed order, so only real changes differ.
// Of the closing tags only </a> counts: it says which words are the link.
export function outline(html) {
  const lines = [];
  const body = html.replace(/<!--[\s\S]*?-->/g, '').replace(/^[\s\S]*?<body[^>]*>|<\/body>[\s\S]*$/gi, '').replace(/<\/(?!a\s*>)[^>]*>/gi, '');
  for (const [, tag, attrs, text] of body.matchAll(/<(\/?[a-z][\w-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>|([^<]+)/gi)) {
    if (tag) {
      if (/^tbody$/i.test(tag)) continue;
      const found = [];
      for (const [, name, a, b, c] of attrs.matchAll(/([\w-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)) {
        const value = a ?? b ?? c ?? '';
        if (name.toLowerCase() !== 'style') found.push(`${name.toLowerCase()}=${value}`);
        else for (const rule of value.replaceAll('&quot;', "'").split(';')) {
          const at = rule.indexOf(':');
          if (at > 0) found.push(`${rule.slice(0, at).trim().toLowerCase()}: ${rule.slice(at + 1).trim().replace(/\s*,\s*/g, ',')}`);
        }
      }
      lines.push([tag.toLowerCase(), ...found.sort()].join(' | '));
    } else {
      const said = text.replaceAll('\u00a0', '&nbsp;').replace(/\s+/g, ' ').trim();
      if (said) lines.push(`"${said}"`);
    }
  }
  return lines;
}

// The lines only one side has, in order, so one added tag doesn't mark everything after it.
export function changes(sent, saved) {
  const common = Array.from({ length: sent.length + 1 }, () => new Array(saved.length + 1).fill(0));
  for (let i = sent.length - 1; i >= 0; i--) {
    for (let j = saved.length - 1; j >= 0; j--) {
      common[i][j] = sent[i] === saved[j] ? common[i + 1][j + 1] + 1 : Math.max(common[i + 1][j], common[i][j + 1]);
    }
  }
  const out = [];
  let i = 0;
  let j = 0;
  while (i < sent.length || j < saved.length) {
    if (i < sent.length && j < saved.length && sent[i] === saved[j]) { i++; j++; }
    else if (j === saved.length || (i < sent.length && common[i + 1][j] >= common[i][j + 1])) out.push(`- ${sent[i++]}`);
    else out.push(`+ ${saved[j++]}`);
  }
  return out;
}

function save(dir, name, { html, text }) {
  mkdirSync(resolve(root, dir), { recursive: true });
  for (const [ext, content] of [['html', html], ['txt', text]]) {
    writeFileSync(resolve(root, dir, `${name}.${ext}`), content, 'utf8');
    console.log(`WROTE ${dir}/${name}.${ext} (${Buffer.byteLength(content, 'utf8')} bytes)`);
  }
}

function main([command, ...args]) {
  if (!command || command === 'fill') {
    const issue = command ? JSON.parse(readFileSync(resolve(args[0]), 'utf8')) : JSON.parse(read('email/sample.json'));
    const done = ['en', 'fr'].filter((lang) => issue[lang]).map((lang) => [lang, render(lang, { logo_url: issue.logo_url, ...issue[lang] })]);
    for (const lang of command ? Object.keys(words) : []) {
      for (const field of ['article_url', 'logo_url']) {
        if (issue[lang] && (issue[lang][field] ?? issue[field])?.includes('{{')) throw new Error(`${lang}: "${field}" still holds the sample's blank`);
      }
    }
    for (const [lang, out] of done) {
      if (!command && /https?:\/\//i.test(out.html + out.text)) throw new Error('The sample must keep its addresses blank');
      save(command ? 'email/private' : 'dist/email', `field-notes.${lang}`, out);
    }
  } else if (command === 'compare' && args.length === 2) {
    const [sent, saved] = args.map((f) => outline(readFileSync(resolve(f), 'utf8')));
    const changed = changes(sent, saved);
    console.log(changed.length ? `${changed.length} changes, - as sent, + as saved:\n${changed.join('\n')}` : 'The same code.');
    if (changed.length) process.exitCode = 1;
  } else {
    throw new Error('Use: email.mjs | email.mjs fill <issue.json> | email.mjs compare <sent.html> <saved.html>');
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main(process.argv.slice(2));
