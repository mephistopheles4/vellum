<p align="center">
  <img src="docs/brand/vellum-mark.svg" width="112" alt="Vellum drafting mark">
</p>

<h1 align="center">V E L L U M</h1>

<p align="center"><strong>Engineering drawing and architectural drafting design system.</strong></p>

<p align="center">
  <img src="docs/img/vellum-hero.svg" width="888" alt="Vellum Sheet 01 specimen showing four drafting archetypes on warm cotton paper: Scriptorium workflow graph, Eagle Eye decision matrix, Contract fanned document stack, and aymandiab.com editorial case study.">
</p>

---

Vellum is the single upstream design system behind interactive tools like [Scriptorium](https://github.com/mephistopheles4/the-pact), skill renderers in [grimoire](https://github.com/mephistopheles4/grimoire), and [`aymandiab.com`](https://aymandiab.com). It replaces copied CSS across separate repositories with one pinned set of tokens, self-hosted typefaces, architectural rules, and zero-dependency UI behaviours.

Every token lives once in [`tokens.json`](tokens.json) and compiles into modular CSS for Astro/web builds as well as a single self-contained bundle for offline HTML tools running under `default-src 'none'`.

## Tokens and grammar

Drafting surfaces stay on warm cotton vellum (`#f7f8f5` paper over `#f1f2ee` field) paired with deep graphite ink (`#14171c`), crisp `0px` corners, and three architectural rule weights (`1px`, `1.5px`, `2px`). Semantic color — cobalt structure, ochre caution, pine normal — always travels beside a geometric, typographic, or text cue.

<p align="center">
  <img src="docs/img/vellum-tokens-plate.svg" width="888" alt="FIG. 01 showing Vellum design tokens: seven light cotton palette colors with WCAG AA ratios, four self-hosted type voices, rule weights, 0px corner radius, 24px grid pitch, and 7% semantic washes.">
</p>

<details>
<summary>Text of FIG. 01</summary>

| Group | Tokens & values |
| --- | --- |
| **Cotton paper & ink (`sheet`)** | `paper` `#f7f8f5`, `ground` `#f1f2ee`, `ink` `#14171c` (`16.85:1`), `deep` `#0d2636` / `deepInk` `#d8e8ee` (`12.39:1`) |
| **Semantic channels** | `structure` `#1b5788` (`7.12:1`), `caution` `#a1500c` (`5.37:1`), `normal` `#1a6d3d` (`5.97:1`), paired with `7%` surface washes |
| **Four self-hosted voices** | `Archivo Black` (display), `Archivo` (headings), `Public Sans` (prose & UI), `Chivo Mono` (notation & codes) under `fonts/` |
| **Geometry & grid** | `0px` corner radius (`50%` dots/ports only), `1px` hair / `1.5px` thin / `2px` bold rules, `24px` survey grid on `6px` base |

</details>

All palettes, strokes, and washes are contrast-verified by [`scripts/contrast.mjs`](scripts/contrast.mjs) on every theme, dark surface and dark wash.

## Two ways to use it

**1. Offline single-file HTML tools (`dist/vellum.bundle.css` + `dist/vellum.behaviours.js`)**

Generators embed `dist/vellum.bundle.css` and `dist/vellum.behaviours.js` verbatim, verified against Vellum's commit SHA (`--check` fails if embedded bytes drift). Zero runtime network calls, zero CDN fonts, zero inline style mutations, and zero `data:image/svg+xml` URLs: survey-plate `.vl-grid` crosses draw in pure CSS `conic-gradient`, and dialogs fan rotated backing sheets without scripts.

**2. Modular CSS & web sites (`styles.css` or `dist/tokens.css`)**

Import [`styles.css`](styles.css) for the full component kit (`vellum.css`, `tools.css`, `tokens/`, `themes/`, and self-hosted WOFF2 fonts), or import `dist/tokens.css` cleanly into Tailwind CSS v4 `@theme inline` setups.

## What's here

| Path | What it is |
| --- | --- |
| [`tokens.json`](tokens.json) | Canonical machine-readable token contract for CSS and SVG generators |
| [`tokens/core.css`](tokens/core.css) | Spacing (`6px` scale), type ramp, rule weights, radii, and motion curves |
| [`themes/`](themes/) | Staged `sheet.css`, `site.css`, and screen-scoped `dark.css` tokens |
| [`vellum.css`](vellum.css) | Core surface, paper stack, titleblock, typography, zone border, and réseau rules |
| [`tools.css`](tools.css) | Workbench primitives: inputs, accordions, fanned dialogs, draft checkboxes, tool chips |
| [`behaviours.js`](behaviours.js) | Delegated `data-vl-*` interactions with zero external dependencies |
| [`fonts/`](fonts/) | Self-hosted `Archivo Black`, `Archivo`, `Public Sans`, and `Chivo Mono` WOFF2 subsets + SIL OFL 1.1 texts |
| [`dist/`](dist/) | Generated CSP-clean bundles (`tokens.css`, `vellum.bundle.css`, `vellum.behaviours.js`) |
| [`email/`](email/) | The newsletter's email in English and French, and how to fill it, check it and put it in Cyberimpact |
| [`bench/index.html`](bench/index.html) | Four-archetype specimen bench testing Workbench, Matrix, Document, and Site side by side |
| [`scripts/`](scripts/) | `build.mjs` (bundle & CSP gate), `contrast.mjs` (WCAG AA ratios, and theme files against `tokens.json`), `cards.mjs` (README/social SVGs), and `email.mjs` (the newsletter's email) |

## Used by

| Project | Archetype | Role |
| --- | --- | --- |
| [**the-pact**](https://github.com/mephistopheles4/the-pact) | Workbench (`sheet`) | Powers Scriptorium's offline workflow graph, inspector, and preset dialogs |
| [**grimoire**](https://github.com/mephistopheles4/grimoire) | Workbench · Matrix · Document | Unified target for Eagle Eye, Groundtrack, and Contract renderers |
| [**`aymandiab.com`**](https://aymandiab.com) | Editorial (`site`) | Shares `dist/tokens.css` and `Archivo` / `Public Sans` / `Chivo Mono` typography |

## Verify

```sh
npm run check
```

Rebuilds [`dist/`](dist/) (`build.mjs`), verifies the WCAG AA contrast ratios and that the theme files match `tokens.json` (`contrast.mjs`), regenerates the light cotton README/social plates (`cards.mjs`), and builds the sample newsletter email (`email.mjs`). Requires Node 24+ with zero third-party npm dependencies.

## License

MIT except the third-party font binaries under [`fonts/`](fonts/), which remain under SIL OFL 1.1. See [`LICENSE`](LICENSE).
