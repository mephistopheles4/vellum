# The newsletter email

A template for a newsletter that sends one article, in the light colours of the `site` theme, with a plain text version. `npm run check` fills it with a made-up sample and writes the result to `dist/email/`. Open those files in a browser to see the design.

| File | What it holds |
| --- | --- |
| `template.html`, `template.txt` | The design, with named blanks such as `{{title}}` |
| `sample.json` | A made-up newsletter in English and French, with every blank filled |

`render()` in [`scripts/email.mjs`](../scripts/email.mjs) fills the blanks and returns the HTML and the text.

| Blank | What goes in |
| --- | --- |
| `lang` | The language, such as `en-CA` |
| `newsletter`, `author` | The two names at the top |
| `colon` | The colon, with the space French puts before it |
| `title`, `opening` | From the article. Leave an empty line between two paragraphs |
| `preview` | One short line. The inbox shows it after the subject, and the email hides it |
| `note`, `signature` | A personal note and the name under it |
| `button` | The words on the button |
| `article_url`, `logo_url` | The addresses of the article and of a square logo |
| `aside` | Optional. One line in a dark last room. Words in `[brackets]` link to the article. Without it, the plan closes under the button |

**The template has no footer.** Whoever sends it adds the postal address and the unsubscribe link.

Three details in the HTML look spare, but some email editors rewrite code that lacks them, and that changes the design:

- The heading sets no `font-weight`. An added weight can become a second bold.
- Every nested table has an `align`. Without one, it can end up centred.
- The button's link sits in its own paragraph with no margin. A link right in a cell can get a paragraph with margins.
