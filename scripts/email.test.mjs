import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { render } from './email.mjs';

const { site } = JSON.parse(readFileSync(new URL('../tokens.json', import.meta.url), 'utf8')).themes;
const email = {
  lang: 'en-CA', newsletter: 'A newsletter', colon: ':', author: 'A Writer', signature: 'Writer', button: 'Read it',
  title: 'A title', preview: 'A preview.', note: 'My note.', opening: 'The opening.',
  article_url: 'https://example.com/a', logo_url: 'https://example.com/logo.png',
};
const links = (html) => html.split('href="https://example.com/a"').length - 1;

test('the dark room comes with its line, and goes without it', () => {
  const without = render(email);
  assert.equal(links(without.html), 1, 'only the button links to the article');
  assert.ok(!without.html.includes(site.deepLine));

  const { html, text } = render({ ...email, aside: 'You can [hear it], or [see it].' });
  assert.equal(links(html), 3);
  assert.ok(html.includes(site.deepLine));
  assert.match(text, /You can hear it, or see it\.\n$/);
});

test('typed text shows as typed', () => {
  const { html, text } = render({ ...email, title: 'Q&A <b> {{note}} $&', note: 'One & 1.\n\nTwo.', opening: 'Three < 4.', author: 'A <i>' });
  assert.match(html, /Q&amp;A &lt;b&gt; \{\{note\}\} \$&amp;<\/h1>/);
  assert.match(html, />One &amp; 1\.<\/p>\s*<p [^>]*>Two\.<\/p>/);
  assert.match(html, />Three &lt; 4\.<\/p>/);
  assert.match(html, />A&nbsp;&lt;i&gt;<\/td>/);
  assert.match(text, /^A <i>\n[\s\S]*Q&A <b> \{\{note\}\} \$&[\s\S]*One & 1\.\n\nTwo\.[\s\S]*Three < 4\.[\s\S]*https:\/\/example\.com\/a/);
});

test('an empty blank stops the build', () => {
  for (const blank of Object.keys(email)) {
    for (const value of [' ', undefined]) {
      assert.throws(() => render({ ...email, [blank]: value }), new RegExp(`"${blank}" is empty`));
    }
  }
});
