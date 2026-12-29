---
name: Vellum
description: Engineering drawing and architectural drafting design system across workbenches, matrices, guided documents, and portfolio surfaces.
colors:
  structure-cobalt: "#1b5788"
  signal-ochre: "#a1500c"
  nominal-pine: "#1a6d3d"
  failure-redline: "#c42d14"
  cotton-paper: "#f7f8f5"
  drafting-ground: "#f1f2ee"
  sheet-surface: "rgba(253, 253, 251, 0.95)"
  technical-film: "#eaf0f6"
  charcoal-ink: "#14171c"
  prussian-deep: "#0d2636"
  blueprint-ice: "#d8e8ee"
  blueprint-line: "#9fc0d6"
  site-paper: "#f2f5f7"
  site-ground: "#e5ebef"
  site-ink: "#13202a"
  dark-paper: "#0c2a49"
  dark-ground: "#051326"
  dark-surface: "#14375a"
  dark-ink: "#dfecf4"
  dark-frame: "#7da7c9"
  dark-divider: "#3f6488"
  dark-structure: "#8cc9f2"
  dark-caution: "#ebbb74"
  dark-normal: "#8ad7b6"
  dark-failure: "#f9afa0"
typography:
  display:
    fontFamily: "Archivo Black, Archivo, system-ui, sans-serif"
    fontSize: "4.0625rem"
    fontWeight: 400
    lineHeight: 0.96
    letterSpacing: "0.02em"
  headline:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "2.75rem"
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: "0.01em"
  title:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "0em"
  body:
    fontFamily: "Public Sans, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
  label:
    fontFamily: "Chivo Mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0.14em"
rounded:
  none: "0px"
  dot: "50%"
spacing:
  item: "6px"
  row: "12px"
  section: "24px"
  control: "36px"
  band: "48px"
  macro: "72px"
  frame: "96px"
components:
  chip-default:
    backgroundColor: "{colors.cotton-paper}"
    textColor: "{colors.charcoal-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "6px 12px"
  chip-active:
    backgroundColor: "{colors.charcoal-ink}"
    textColor: "{colors.cotton-paper}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "6px 12px"
  sheet-card:
    backgroundColor: "{colors.sheet-surface}"
    textColor: "{colors.charcoal-ink}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "36px"
  input-field:
    backgroundColor: "{colors.cotton-paper}"
    textColor: "{colors.charcoal-ink}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    height: "36px"
    padding: "0 12px"
  tab-item:
    backgroundColor: "{colors.cotton-paper}"
    textColor: "{colors.charcoal-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "12px 24px"
  index-row:
    backgroundColor: "{colors.cotton-paper}"
    textColor: "{colors.charcoal-ink}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "12px 24px"
  matrix-nominal:
    backgroundColor: "{colors.nominal-pine}"
    textColor: "{colors.cotton-paper}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "6px 12px"
  matrix-caution:
    backgroundColor: "{colors.signal-ochre}"
    textColor: "{colors.cotton-paper}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "6px 12px"
---

# Design System: Vellum

## Overview

**Creative North Star: "Architectural Drafting Vellum"**

Vellum treats software workbenches, decision matrices, guided letters, and editorial pages as sheets on a single drafting table. Light cotton-rag vellum surfaces carry charcoal-steel ink and disciplined rule weights (`1px`, `1.5px`, `2px`), leaving zero ambiguity between structural flow, guarded telemetry, and failure states.

Rather than repeating generic boxed-card templates or imposing rigid dogmas against motion, iconography, or measured color washes, Vellum protects a quiet paper-dominant field (~90% paper and ink) with pure-CSS survey réseau crosses, bespoke 24px monoline drafting icons, and smooth mechanical transitions.

**Key Characteristics:**
- Tactile bright cotton paper surfaces (`#f7f8f5` sheet, `#f1f2ee` field) paired with deep Prussian-navy utility strips (`#0d2636`).
- Zero-network, CSP-safe primitives (`conic-gradient` réseau grids, self-hosted WOFF2 typography, zero inline JS style mutations).
- Dual delivery from one source: modular cascade stylesheets alongside concatenated offline bundles and `tokens.json` for programmatic SVGs.

## Colors

Roughly 90% of every view rests on matte cotton paper and high-contrast charcoal ink, holding saturated accents for semantic structure, guarded paths, and nominal pass states. `scripts/contrast.mjs` holds text and status inks at `>= 4.5:1` and strokes at `>= 3:1`: on paper in the light themes, and on every surface and wash in dark. It also fails when a theme file and `tokens.json` disagree.

### Primary
- **Structure Cobalt** (`#1b5788`): Orthogonal workflow wires, arrowheads, active trace selection borders, and body links on light cotton paper (`7.12:1` on paper). Shifts to ice blue (`#8cc9f2`) in dark scheme.

### Secondary
- **Prussian Deep** (`#0d2636`): Inverted utility header strips and deep blueprint narrative bands, paired with **Blueprint Ice** (`#d8e8ee`, `12.39:1`) text and **Blueprint Line** (`#9fc0d6`, `8.15:1`) borders.

### Tertiary
- **Nominal Pine** (`#1a6d3d`): Nominal status cells, pass stamps, and caught execution paths (`5.97:1` on cotton paper; `#8ad7b6` in dark scheme).
- **Signal Ochre** (`#a1500c`): Caution pills, inline editable contract blanks, active focus rings in `sheet` theme, and live walk-sheet paths (`5.37:1` on cotton paper; `#ebbb74` in dark scheme).
- **Failure Redline** (`#c42d14`): Error states and revision paths in `site` theme; in `sheet` theme failure escalates through bold `2px` **Charcoal Ink** strokes (`16.85:1`).

### Neutral
- **Cotton Paper** (`#f7f8f5`): Primary surface for sheets, tables, modals, and inputs (`sheet` theme default).
- **Drafting Ground** (`#f1f2ee`): Underlying drafting-board plane carrying pure-CSS réseau crosses beneath fanned sheets.
- **Sheet Surface** (`rgba(253, 253, 251, 0.95)`): Crisp elevated vellum sheet surface with soft ambient shadows.
- **Technical Film** (`#eaf0f6`): Cool blueprint paper tint reserved for annotated code listings and walk-sheet traces.
- **Charcoal Ink** (`#14171c`): Primary body copy, titles, and sharp `2px` architectural sheet borders (`16.85:1` on cotton paper).
- **Site & Dark Staged Polarities**: Cool slate-paper (`#f2f5f7` / `#e5ebef`, ink `#13202a`) under `data-vl-theme="site"`, and Blueprint (`#0c2a49` / `#051326`, ink `#dfecf4`) under `@media screen` dark scheme.

### Blueprint, the Dark Scheme
Blueprint-blue sheets on a near-black navy board, drawn in pale blue line. Depth comes from four solid steps, and each state wash is lighter than all of them, so a hovered or selected row shows on any sheet.

| Role | Value | Used for |
| --- | --- | --- |
| Ground | `#051326` | the board behind the sheets |
| Technical plane | `#091b33` | code listings, set into the sheet |
| Paper | `#0c2a49` | sheets, tables, inputs |
| Surface | `#14375a` | raised sheets, heads and docked panels |
| Frame | `#7da7c9` | the edge of a sheet, and control outlines |
| Divider | `#3f6488` | lines inside a sheet: panels, table rows, margin ticks |
| Washes | `#27486a` neutral, `#144a7f` structure, `#4b3f2c` caution, `#204c45` normal | row and cell states |
| Deep band | `#144174` | utility strips and narrative bands |

Lines come in three volumes: ink marks what is chosen, the frame marks where a sheet or control ends, and the divider only separates. Margin numbers drop to 70% ink and survey crosses to 20%, so they are found when looked for and not read first.

Status cells are tinted, not filled, because a solid pastel would be the loudest thing on the sheet. Caution also takes an outline, as the one to act on. Under `site`, a normal cell goes plain, so the two differ without colour.

Status hues lift to `#ebbb74` caution, `#8ad7b6` normal and `#f9afa0` failure. `site` still shows only failure in colour, and `sheet` still shows failure as ink and weight.

### Named Rules
**The Paper-First Dominance Rule.** Keep paper and ink at roughly 90% of viewport area, reserving semantic hues strictly for workflow structure, matrix states, inline blanks, and measured surface washes (`7%` film in light, solid tints in dark).

**The Solid Dark Surface Rule.** In dark, every surface and wash is one opaque colour. A see-through wash changes with whatever sits behind it, so its contrast cannot be known.

**The Frame Rule.** Outlines that hold content use `--vl-frame`, and lines inside a sheet use `--vl-divider`. Both are ink in the light themes. In dark the frame is softer than the text, and the divider softer than the frame. Marks that say hovered, selected or filled stay `--vl-ink`.

**The Semantic Walk-Sheet Rule.** Components always consume semantic role tokens (`--vl-frame`, `--vl-structure`, `--vl-path`, `--vl-path-caught`, `--vl-state-rule`, `--vl-deep-ink`) mapped from staged per-theme prefixes, never hardcoded hex values.

**The Explicit Screen-Only Dark Rule.** Dark polarity applies only inside `@media screen` via `data-vl-scheme="dark"`, never via OS preference queries, so print and presentation slides always resolve cleanly on light paper.

## Typography

**Display Font:** `Archivo Black` (400, uppercase, tight leading) with `Archivo` fallback.
**Headline Font:** `Archivo` (700 bold and 600 semibold) for clear sheet headings, ledger titles, and editorial headlines.
**Body Font:** `Public Sans` (400–700) for high-legibility UI controls, matrix keys, clauses, and long-form prose.
**Label/Mono Font:** `Chivo Mono` (400–600, tabular figures) for zone indices, revision stamps, filter chips, and code planes.

**Character:** Heavy geometric display wordmarks and crisp neo-grotesque technical prose anchor tabular monospace telemetry into a cohesive engineering-sheet hierarchy.

### Hierarchy
- **Display** (`400`, `4.0625rem` / `65px`, `0.96` line-height, `0.02em` tracking): Reserved for primary sheet masthead titles (`VELLUM`).
- **Headline** (`700`, `2.75rem` / `44px` h1 and `2rem` / `32px` h2, `1.05–1.08` line-height): Major editorial headlines and sheet titles (`SHEET 01`, `Sheet 02 — Ground Track + Scriptorium`).
- **Title** (`700`, `1.5rem` / `24px` h3, `1.15` line-height): Panel headings, modal titles, and balanced sub-sections.
- **Body** (`400`, `1rem` / `16px` body and `1.1875rem` / `19px` lead, `1.45–1.5` line-height, max `68ch`): Desktop reading prose, clauses, and form controls.
- **Label** (`500`, `0.75rem` / `12px` micro and `0.875rem` / `14px` annotation, `0.14em` tracking, uppercase): Zone indices, column headers, state badges, and table keys.

### Named Rules
**The Raised Reading Floor Rule.** Body prose never drops below `16px` (`1rem`), annotations hold at `14px`, and monospace micro labels floor at `12px` with self-hosted WOFF2 files and zero external font CDNs.

## Layout

Vellum organizes interfaces around a `24px` base pitch subdivided into three semantic spacing tiers: `--vl-space-item` (`6px`), `--vl-space-row` (`12px`), and `--vl-space-section` (`24px`), rising to `36px`, `48px`, `72px`, and `96px` for band framing and margins. Desktop containers span up to `1600px` and scale proportional hero regions cleanly across `1280px–1600px` using CSS container query units (`cqw`).

At viewports `<= 900px` (verified down to `390px`), multi-column architectural spreads and `.vl-tool-split` panels collapse to a single vertical column with full-width stacked touch controls (`>= 36px` / `44px` height), hidden non-essential decorative frame wires, and horizontally scrollable tables so zero horizontal overflow occurs.

## Elevation & Depth

Sheets and panels establish spatial order primarily through crisp drafting rules (`1px` internal hairlines, `1.5px` panel seams, `2px` primary frames) combined with restrained cotton-paper elevation tiers for lifted and overlapping sheets rather than decorative glow effects.

### Shadow Vocabulary
- **Docked Panel** (`box-shadow: 0 2px 10px rgb(20 23 28 / 0.09)`): Subtle lift for stacked back-sheets and auxiliary cards.
- **Fanned Sheet** (`box-shadow: 0 5px 18px rgb(20 23 28 / 0.11)`): Elevated drafting sheets tilted over the réseau grid.
- **Modal & Overlay Sheet** (`box-shadow: 0 10px 26px rgb(20 23 28 / 0.15)`): Foreground overlapping documents (`CONTRACT`) and native `<dialog>` schedules over a `36%` charcoal scrim.

### Named Rules
**The Fanned-Sheet Layering Rule.** Reserve sheet shadows strictly for overlapping drafting sheets and foreground dialogs; docked panels inside split layouts communicate hierarchy with crisp `1px–2px` ink rules and measured tonal contrast.

## Shapes

Architectural floor-plan discipline governs every frame: `0px` sharp square corners are the norm across sheets, inputs, matrix cells, tabs, and modal dialogs, while circular `50%` geometry is permitted strictly for subtle status indicator dots and callout anchor nodes. Icons stay on a uniform `24px` monoline grid (`1.5px` stroke, square caps, miter joins, inheriting `currentColor`).

## Components

Every interactive primitive is keyboard-accessible, avoids inline JS style mutation (toggling ARIA and `data-vl-*` attributes only), and animates crisply along `--vl-ease` (`cubic-bezier(0.2, 0.8, 0.2, 1)`) at `150ms`–`240ms`, collapsing to `0.01ms` under `prefers-reduced-motion`.

### Buttons & Switches
- **Shape:** Sharp `0px` frame (`1.5px–2px` border).
- **Primary / Active:** Solid Charcoal Ink (`#14171c`) fill with Cotton Paper (`#f7f8f5`) uppercase mono label; inverted utility switches use Blueprint Ice (`#d8e8ee`) on Prussian Deep (`#0d2636`) with a centered hairline switch separator.
- **Two-Step Reset & Mechanical Toggle:** Reset buttons escalate from bordered chip -> caution `CONFIRM RESET?` state -> `UNDO RESET`; boolean tracks pair an uppercase label with a rectangular `24x14px` sliding track and `8x8px` square knob.

### Chips
- **Style:** Unified `30px` height (`0 12px` padding; `30x30px` square with `16px` stroke icon for the header scheme toggle) with `1px` solid `--vl-frame` border over transparent cotton paper, shifting on hover to Signal Ochre ink/border with 7% caution wash (in dark, to ink on the neutral wash, so a safe control never looks like a warning), and solid Charcoal Ink fill when active (`ALL FRAMES` / `CAUGHT`).

### Cards / Containers & Dialogs
- **Style:** Square `0px` corners with bold `2px` outer `--vl-frame` borders (`.vl-sheet`, `.plate-band`), `36px` internal padding on full sheets, or fanned rotated backing layers over the drafting field.
- **Dialogs:** Native `<dialog>` elements fade in cleanly (`150ms` via `@starting-style`), pairing subtle `1px` (`--vl-ink-30`) sheet framing and fanned backing layers with titleblock metadata grids and backdrop click-to-close.

### Inputs, Checkboxes & Fields
- **Style:** `36px` height, calm `1px` `--vl-ink-55` border over opaque cotton paper (`0px` corners), darkening crisp border ink on hover (`--vl-ink`) without muddy gray fills, and shifting to `--vl-ground` when disabled.
- **Checkboxes:** Crisp `16x16px` square drafting checkboxes (`appearance: none`, `1.5px` `--vl-ink-55` border, `--vl-caution` border on hover, solid `--vl-ink` fill with `--vl-paper` stroke check when ticked).
- **Focus & Invalid:** Keyboard focus activates a `1.5px` `--vl-structure` outline; invalid inputs thicken the stroke to `2px` bold failure weight (`--vl-failure`) paired with explicit label text.

### Tabs & Split Panes
- **Style:** Horizontal tabs with `1px` baseline and `2px` solid Charcoal Ink active indicator (`12px 24px` padding), supporting `ArrowLeft`/`ArrowRight`/`Home`/`End` keyboard focus movement and neutral wash hover.
- **Index Rows:** `1px` bottom divider grid rows displaying pass/Caution/violation state stamps, shifting to cobalt 7% structure wash with inset outline (`1.5px solid #1b5788`) on selection. Hover takes the neutral wash; at rest a violation row takes no wash, only a bold `2px` rule along its top and bottom in the failure colour. The two differ by shape even where failure is ink, and a full box always means focus or selection.
- **Matrix Cells:** Filled cells show keyboard focus as a paper ring inside the fill, because the focus hue is also a fill hue. In dark the cells are tinted and the ring is ink.

### Signature Components
- **Architectural Zone Border:** Continuous full-span `1.5px` `--vl-divider` lines and `1–5` / `A–C` numbered/lettered perimeter tick margins uniting the top, bottom, left, and right edges of full sheets.
- **Survey-Plate Réseau Field:** Pure-CSS `conic-gradient` crosshairs on `24px`/`16px` pitch (`--vl-grid` / `--vl-grid--deep`) compatible with `img-src 'none'` policies.
- **Technical Code Plane & Morphological Matrix:** Cool blueprint tint (`#eaf0f6`) code listings paired with full-fill Pine/Ochre (`NOMINAL`/`REVIEW`) coupled-decision matrix tables.

### Newsletter Email
- **Plan:** `email/template.html` draws the newsletter as three rooms, one above the other on every screen: the title with a signed note, the article's opening with its button, and a dark listening room. A Structure Blue line starts at a circle, runs through both open doors, and stops at a square. Each door is a gap in the wall with a `4px` leaf beside it. With nothing to listen to, the third room goes and the plan closes under the button.
- **Colours:** The `site` theme's light values, written as solid hex because email apps handle custom properties and transparency unevenly. Walls are ink at 80%, since full ink disappears in the apps that darken only an email's light areas.
- **Build:** Tables, inline styles and Helvetica or Arial. The one style block only enlarges the title and the padding on wide screens, and the email works without it.

## Do's and Don'ts

### Do:
- **Do** route all colors through semantic theme variables (`--vl-paper`, `--vl-structure`, `--vl-path`, `--vl-path-caught`) and keep ink contrast `>= 4.5:1` (`3:1` strokes).
- **Do** use sharp `0px` corners for containers, controls, buttons, and cells, reserving `50%` circles only for small status dots and callout nodes.
- **Do** draw bespoke icons on the `24px` square grid with `1.5px` strokes, square caps, miter joins, and `currentColor`.
- **Do** keep dark scheme styles strictly inside `@media screen` so printed sheets and embedded exports stay high-contrast on light paper.

### Don't:
- **Don't** place eyebrows or small uppercase kickers above headings (embed sheet or section numbers directly into headings, header meta cells, or cutaways).
- **Don't** introduce external font CDN links, inline SVG `data:image/svg+xml` grid URLs, or inline style mutations inside JS behaviour scripts.
- **Don't** rely on color alone to convey caution, nominal, or failure status; pair every hue with a structural stroke change, dot glyph, or explicit text stamp.
- **Don't** draw rounded side-tab left stripes (`border-left` / inset shadow bars) on rows; use full cell outlines and background washes.
