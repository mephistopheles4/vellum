import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { changes, outline, render } from './email.mjs';

const { site } = JSON.parse(readFileSync(new URL('../tokens.json', import.meta.url), 'utf8')).themes;
const issue = {
  title: 'A title', note: 'My note.', opening: 'The opening.', listen: [],
  article_url: 'https://example.com/a', logo_url: 'https://example.com/logo.png',
};
const links = (html) => html.split('href="https://example.com/a"').length - 1;

test('the listening line follows the sound the article has', () => {
  for (const [lang, reading, podcast] of [['en', 'this article', 'podcast'], ['fr', 'cet article', 'balado']]) {
    const says = (listen) => render(lang, { ...issue, listen });
    const none = says([]);
    assert.equal(links(none.html), 1, `${lang}: only the button links to the article`);
    assert.doesNotMatch(none.html + none.text, /\bAI\b|\bIA\b/);
    assert.ok(!none.html.includes(site.deepLine), `${lang}: the listening room goes with its line`);
    assert.ok(says(['article']).html.includes(site.deepLine));

    assert.equal(links(says(['article']).html), 2);
    assert.match(says(['article']).text, new RegExp(reading));
    assert.doesNotMatch(says(['article']).text, new RegExp(podcast));
    assert.match(says(['podcast']).text, new RegExp(podcast));

    const both = says(['podcast', 'article']);
    assert.equal(links(both.html), 3);
    assert.match(both.text, new RegExp(`${reading}.*${podcast}`));
  }
  assert.throws(() => render('en', { ...issue, listen: ['video'] }), /"listen" can hold/);
});

test('typed text shows as typed', () => {
  const { html, text } = render('en', { ...issue, title: 'Q&A <b> {{note}} $&', note: 'One.\n\nTwo.' });
  assert.match(html, /Q&amp;A &lt;b&gt; \{\{note\}\} \$&amp;<\/h1>/);
  assert.match(html, />One\.<\/p>\s*<p [^>]*>Two\.<\/p>/);
  assert.match(text, /Q&A <b> \{\{note\}\} \$&/);
});

test('an empty blank stops the build', () => {
  for (const field of ['title', 'note', 'opening', 'article_url', 'logo_url']) {
    assert.throws(() => render('fr', { ...issue, [field]: ' ' }), new RegExp(`fr: "${field}" is empty`));
  }
});

test('the comparison sees lost styles and ignores spacing and order', () => {
  const sent = '<body><table><tr><td width="8" style="color:#111;width:8px;">Hi&nbsp;you</td></tr></table></body>';
  const tidied = '<table>\n  <tbody><tr><td style="width: 8px; color: #111" width="8">Hi\u00a0you</td></tr></tbody>\n</table>';
  const compare = (saved) => changes(outline(sent), outline(saved));
  assert.deepEqual(compare(tidied), []);
  assert.deepEqual(compare(`<figure>${tidied}</figure>`), ['+ figure']);
  assert.deepEqual(compare(tidied.replace('width: 8px; ', '')), ['- td | color: #111 | width: 8px | width=8', '+ td | color: #111 | width=8']);
  assert.deepEqual(compare(tidied.replace('Hi', 'Ho')), ['- "Hi&nbsp;you"', '+ "Ho&nbsp;you"']);
});
