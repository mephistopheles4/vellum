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
   - `listen`: `["article"]` if the article can be listened to, `["podcast"]` if it has a podcast, both, or `[]` for neither. Any sound opens the third room, with its links to the article's page. With `[]`, the plan closes under the button. Name only sound that is already live.
2. Run `node scripts/email.mjs fill email/private/issue.json`. It writes an HTML file and a text file for each language into `private/`.
3. Open both HTML files in a browser, wide and narrow, before they go anywhere.

Don't add Cyberimpact's placeholders, such as the email address or the mailing ID. Nothing in the email may identify a reader.

## Put it in Cyberimpact

1. Create one template for each language, in HTML mode. Press **Source** and put in the HTML file. The editor doesn't save by itself.
2. Put the text file in the **Text version** tab.
3. **Compare the code.** Press **Source** again, save what it shows as `private/saved.en.html`, and run:

   ```sh
   node scripts/email.mjs compare email/private/field-notes.en.html email/private/saved.en.html
   ```

   It lists the tags, sizes, colours, links and words that changed. The order of attributes and the spacing don't count. It leaves out the head and the comments. The editor always changes a little, so look for changes that aren't in the list below.
4. Look at **Preview in browser**, in Desktop and in Mobile. Nothing should show above the logo. Then save.

The code is too long for an agent to type into the page reliably. Give the page the file, then check the text that arrived.

What the editor does to the code. The first three break the design, so `npm run check` and `fill` stop on code that would allow them:

- It turns `font-weight:bold` on a heading into a second bold inside it. A heading sets no weight.
- It centres a nested table that has no `align`.
- It wraps a link that sits right in a cell in a paragraph with its own margins. The button's link has its own `<p style="margin:0;…">`.
- It wraps the logo in two small tables, and drops `align`, `cellpadding` and `border` from the code it shows, then puts them back in the email. Neither changes the design.
- It keeps the head's style block and the hidden preview line.

## Look at what arrives

Open the email on a phone and a computer, in dark mode, and with images off. The inbox should show the preview line after the subject, and the email shouldn't show it.

- **Seen in a real inbox:** Gmail on a computer, in its dark theme, in both languages. The logo, the three rooms, the line and the button are in place, and the text reads well. Gmail turns the light background dark grey, and the line and the stop darker.
- **Not seen yet:** the preview line in an inbox's list, Gmail in its light theme, a phone, Outlook, and Apple Mail.

The mailing's own settings aren't here. The owner's steps for sending are in the website's README.
