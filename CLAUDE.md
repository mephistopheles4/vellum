# CLAUDE.md — Vellum Design System

## Core Rules

1. **One upstream source:** Edit tokens in `tokens.json` and mirror exact values into `tokens/core.css`, `themes/sheet.css`, `themes/site.css`, and `themes/dark.css`, then regenerate `dist/` with `node scripts/build.mjs`.
2. **Staged theme tokens only:** Keep palette values staged under `--vl-sheet-*`, `--vl-site-*`, and `--vl-dark-*` before mapping to semantic roles (`--vl-paper`, `--vl-frame`, `--vl-divider`, `--vl-structure`, `--vl-path`, `--vl-path-caught`, `--vl-state-rule`, `--vl-deep-ink`). Never add raw `:root` alpha ramps.
3. **Screen-only explicit dark mode:** Keep dark overrides inside `@media screen`. Never query `@media (prefers-color-scheme: dark)`.
4. **CSP & offline safety:** Never introduce external font CDNs, `http://`/`https://` imports, `data:image/svg+xml` URLs, or inline style injection inside `behaviours.js`.
5. **Dual delivery:** Keep `styles.css` modular and run `npm run check` (`node scripts/build.mjs && node scripts/contrast.mjs`) after any token, stylesheet, or behaviour change.

## Layout & Prefix Conventions

- CSS custom properties and component classes use `--vl-*` and `.vl-*`.
- Attributes: `data-vl-theme="sheet|site"`, `data-vl-scheme="dark"`, `data-vl-washes="off"`.
- Persistence key: `localStorage` key `vellum-scheme`.
- Icons stay on the 24px monoline drafting grid (`class="vl-icon"`, `1.5px` stroke, square caps, miter joins, `currentColor`).
