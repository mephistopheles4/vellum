# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Plain zero-dependency CSS (modular layered files plus a concatenated single-file bundle), vanilla zero-dependency JavaScript behaviours (`data-vl-*`), Node.js build and contrast-verification scripts, and a static HTML 4-archetype specimen bench. Must integrate cleanly with Astro + Tailwind v4 (`@theme inline`, `layer(components)`) and offline single-file HTML generators operating under strict hashed CSPs.

## Users

- Primary maintainers: the author (Ayman Diab) and AI coding agents building and maintaining tools, skills, and sites across the ecosystem.
- End users: engineers and engineering leaders reading or operating generated tools, interactive documents, and the author's website.

## Product Purpose

Vellum is a clean-slate unified design system replacing fragmented copies of `aviation-design-system` across all interactive tools and the website. Success means every tool and site consumes one coherent upstream source—eliminating local CSS overrides, bundle version drift, and duplicated chrome—while preserving the tactile drafting-sheet identity across both dense workbenches and long-form reading surfaces.

## Positioning

Grounded in architectural drafting vellum and engineering drawings—bridging technical blueprint planning with manuscript and scriptorium craft. Dual-delivered from one zero-dependency source: modular layered CSS for modern web applications and self-contained offline bundles with strict CSP compatibility, paired with a machine-readable token source for programmatic SVG generators.

## Operating Context

Five primary surfaces across three repositories, plus presentation decks and generated brand assets:

1. **Scriptorium** (`the-pact`, `builder/scriptorium.html`) — dense workflow and configuration workbench (single-file HTML, hashed CSP, `img-src 'none'`).
2. **Ground Track** (`grimoire/skills/groundtrack`) — call-graph and execution-trace inspector with code listings and walk-sheet semantic roles (single-file HTML, offline embedded fonts).
3. **Eagle Eye** (`grimoire/skills/eagle-eye`) — coupled-decision morphological matrix and comparison sheet (single-file HTML).
4. **Contract** (`grimoire/skills/contract`) — guided interactive terms document with stacked sheets, inline blanks, and modal schedules (single-file HTML, hashed CSP, supports site theme).
5. **`aymandiab.com`** (Astro 5 + Tailwind v4 + Preact island) — portfolio, case studies, drawing set, and `/pre-flight` diagnostic checklist (pinned git submodule, `img-src 'self'`, Fontsource fonts).

Additional consumers include programmatic SVG generators (`grimoire/docs/brand/cards.mjs`, `scripts/lib/drafting.mjs`, `scripts/build-pages.mjs`, favicons, OG social cards, and presentation decks).

## Capabilities and Constraints

- **Dual delivery:** Modular layered CSS alongside built `dist/vellum.bundle.css` and `dist/vellum.behaviours.js`, plus a machine-readable `tokens.json` source for programmatic SVG generators (no legacy `site.css` or `--site-*` duplication).
- **CSP-first and zero network dependency:** No CDN `@import`s, no required `data:image/svg+xml` ground URLs, and `data-vl-*` behaviours that wire interactions without injecting inline styles.
- **Staged palettes mapped to semantic roles:** Per-theme staged tokens map to semantic roles (`path`, `path-caught`, `state-rule`, `deep-ink`), never a hoisted `:root` neutral ramp; consumers request semantic roles rather than raw hues.
- **Explicit screen-only dark layer:** Light is the default, OS `prefers-color-scheme` is ignored, dark rules are scoped to `@media screen` (print and slides always render on paper), and theme and scheme attributes sit on the same element.
- **Desktop readability and spacing ergonomics:** Raised desktop tool reading floor and semantic spacing roles (`section`, `row`, `item`) so tools stop overriding `:root`.
- **Open visual decisions (deferred to `new-work` visual-world exploration):** Revamped typography pairing (within an offline woff2 subset budget), refined palette tones and contrast-measured surface washes, formal elevation tiers (docked panel plus fanned-sheet/overlay), custom drafting SVG icon kit, and smooth mechanical motion grammar.

## Brand Commitments

- **Name and namespace:** `Vellum` (`h:\src\vellum`); CSS prefix `--vl-*` / `.vl-*`; attributes `data-vl-theme` / `data-vl-scheme`.
- **Visual world:** Engineering drawing, blueprint planning, and drafting paper feel—sharp plan-like corners are favored without dogmatically forbidding round corners, and signature survey-plate réseau crosses and engineering zone borders stand apart from generic AI graph-paper grids.
- **Paper dominance over rigid bans:** Protect the paper-first feel (~90% paper and ink dominance) while allowing deliberate structural and brand accents, contrast-measured surface washes, custom drafting SVG icons, and smooth mechanical motion.
- **Asset continuity:** Harmonize with existing SVG brand marks across Grimoire, Pact/Scriptorium, Athanor, and `aymandiab.com` (paper, dark ink, and amber/blueprint compatibility) while allowing refined tones and revamped typography.
- **Editorial voice:** First person, precise, unhedged; literal drafting metaphors where they map; no emoji.

## Evidence on Hand

Vellum ships from this repository: tokens, themes, components and behaviours, with built bundles in `dist/`. Scriptorium (`the-pact`), the grimoire skill pages and `aymandiab.com` already run on it. The proving surface is the **4-Archetype Specimen Bench** (Workbench, Matrix, Document, Site) in `bench/index.html`. The system it replaced, `aviation-design-system`, is archived.

## Product Principles

1. **One upstream truth:** Every stylesheet, bundle, and SVG generator derives from one canonical source so consumers never fork local overrides or drift across copies.
2. **Drafting intent over rigid dogma:** Protect the paper-first engineering-plan feel through proportion, line weight, and clarity rather than blanket bans on color, motion, or icons.
3. **Roles over raw values:** Surfaces ask for semantic roles and spacing intents, letting themes, dark mode, and print resolve each value safely.
4. **Offline and CSP-clean by default:** Every asset, grid, icon, and interaction works in self-contained single-file HTML and strict `img-src` / `style-src` CSP environments.

## Accessibility & Inclusion

- WCAG AA contrast measured programmatically on every actual surface and wash (`>= 4.5:1` for text, `>= 3:1` for strokes and focus indicators).
- Deuteranopia-safe status separation paired with a mandatory non-colour channel (glyph, line weight, or label).
- Full keyboard navigation, semantic ARIA states, and `prefers-reduced-motion` support across all interactive primitives.
