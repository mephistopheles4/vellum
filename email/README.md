# The newsletter's email

One email for Field Notes (English) and Notes de terrain (French), in the colours of Vellum's `site` theme. Each has a plain text version. Cyberimpact sends it and adds its own footer, with the postal address and the unsubscribe link.

| File | What it holds |
| --- | --- |
| `template.html`, `template.txt` | The layout, with named blanks such as `{{title}}` |
| `words.json` | The words that stay the same in every newsletter |
| `sample.json` | A made-up newsletter. `npm run check` builds it into `dist/email/` |
| `private/` | Real newsletters. Git ignores this folder, because this repository is public |

Vellum holds no outside addresses, so the logo's and the article's stay blank here.

## Make a newsletter

1. Copy `sample.json` to `private/issue.json` and fill it in, for both languages:
   - `logo_url`: the logo's address. Upload the picture to Cyberimpact and copy the address its editor gives it. If you can't get one, use the icon already public on the website. The website's host would then see readers' IP addresses when they open the email.
   - `title`, `opening` and `article_url`: from the article.
   - `preview`: one short sentence, up to about 100 characters. The inbox shows it after the subject, and the email hides it. Cyberimpact has no field for it with an HTML template.
   - `note`: your own two or three lines. The template signs them.
   - In any text, type `\n\n` between two paragraphs and `\"` for a straight quotation mark: `"One.\n\nTwo, \"quoted\"."`
   - `listen`: `["article"]` if the article can be listened to, `["podcast"]` if it has a podcast, both, or `[]` for neither. With `[]`, the listening line is left out.
2. Run `node scripts/email.mjs fill email/private/issue.json`. It writes an HTML file and a text file for each language into `private/`.

Don't add Cyberimpact's placeholders, such as the email address or the mailing ID. Nothing in the email may identify a reader.

## Put it in Cyberimpact

1. Create a template in HTML mode, press **Source**, and paste the HTML file. The editor doesn't save by itself.
2. Paste the text file into the **Text version** tab.
3. **Compare the code.** The editor may rewrite what you paste. Press **Source** again, save what it shows as `private/saved.en.html`, and run:

   ```sh
   node scripts/email.mjs compare email/private/field-notes.en.html email/private/saved.en.html
   ```

   It lists the tags, sizes, colours, links and words that changed. The order of attributes and the spacing don't count. It leaves out the head and the comments, because the email works without them.
4. Look at **Preview in browser** too, on a wide and a narrow window.
5. Do the same for French.

What the editor does to the code. The first three break the design, so `npm run check` and `fill` stop on code that would allow them:

- It turns `font-weight:bold` on a heading into a second bold inside it. A heading sets no weight.
- It centres a nested table that has no `align`.
- It wraps a link that sits right in a cell in a paragraph with its own margins. The button's link has its own `<p style="margin:0;…">`.
- It wraps the logo in two small tables, and keeps the head's style block. Neither changes the design.

## Before you send

- [ ] **Choose "Anonymized statistics"** (step 6 of the mailing). Cyberimpact starts on detailed statistics, which tie opens and clicks to a reader's address. The website's privacy page says they aren't tied.
- [ ] **Leave Google Analytics off** (step 12). It adds tracking tags to every link.
- [ ] The mailing's language matches the email's, because the footer follows it.
- [ ] The preview text shows in the inbox, and not in the email.
- [ ] A test mailing looks right on a phone and a computer, in dark mode, and with images off.
