# AGENTS.md — Vellum Design System

Follow [`CLAUDE.md`](CLAUDE.md) for design system invariants and prefixes.

## Working rules

1. **Single upstream source:** Edit tokens in `tokens.json` and mirror exact values into `tokens/core.css`, `themes/sheet.css`, `themes/site.css`, and `themes/dark.css`. Keep `styles.css` modular.
2. **Staged theme tokens only:** Keep palette values staged under `--vl-sheet-*`, `--vl-site-*`, and `--vl-dark-*` before mapping semantic roles. Never add raw `:root` alpha ramps, `@media (prefers-color-scheme: dark)` overrides, external URLs, `data:image/svg+xml`, or inline style mutations in `behaviours.js`.
3. **Keep `dist/` up to date:** After any change to tokens, stylesheets, or `behaviours.js`, run `npm run check` (`node scripts/build.mjs && node scripts/contrast.mjs`) and verify `git diff --exit-code -- dist/` is clean only when `dist/` outputs are committed.
4. **Line endings & CI:** Keep text files LF-only (`.gitattributes`), work on branches from `main`, and open pull requests for changes to `main`.
