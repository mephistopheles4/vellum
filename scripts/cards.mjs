#!/usr/bin/env node
// Renders Vellum's light-only drafting README plates and 1280x640 social card
// directly from tokens.json and bundled local WOFF2 fonts (zero external URLs).
//
//   node scripts/cards.mjs

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = resolve(root, 'docs', 'img');
mkdirSync(outDir, { recursive: true });

const tokens = JSON.parse(readFileSync(resolve(root, 'tokens.json'), 'utf8'));
const t = tokens.themes.sheet;

const PAPER = t.paper;         // #f7f8f5
const GROUND = t.ground;       // #f1f2ee
const SHEET = '#fdfdfb';       // fanned sheet surface
const TECH = t.paperTech;      // #eaf0f6
const INK = t.ink;             // #14171c
const INK_80 = 'rgba(20,23,28,0.80)';
const INK_70 = 'rgba(20,23,28,0.70)';
const INK_55 = 'rgba(20,23,28,0.55)';
const INK_30 = 'rgba(20,23,28,0.30)';
const INK_12 = 'rgba(20,23,28,0.12)';
const SHADOW = 'rgba(20,23,28,0.09)';
const STRUCTURE = t.structure; // #1b5788
const CAUTION = t.caution;     // #a1500c
const NORMAL = t.normal;       // #1a6d3d
const DEEP = t.deep;           // #0d2636
const DEEP_INK = t.deepInk;    // #d8e8ee
const DEEP_LINE = t.deepLine;  // #9fc0d6
const WASH_STR = t.washes.structure;
const WASH_CAU = t.washes.caution;
const WASH_NOR = t.washes.normal;

const fontFace = (family, weight, file) => {
  const b64 = readFileSync(resolve(root, 'fonts', file)).toString('base64');
  return `@font-face{font-family:'${family}';font-weight:${weight};font-style:normal;src:url(data:font/woff2;base64,${b64}) format('woff2')}`;
};

const FONT_STYLE = [
  fontFace('Archivo Black', '400', 'archivo-black-400-latin.woff2'),
  fontFace('Archivo', '400 700', 'archivo-latin.woff2'),
  fontFace('Public Sans', '400 600 700', 'public-sans-latin.woff2'),
  fontFace('Chivo Mono', '400 500 600', 'chivo-mono-latin.woff2'),
].join('');

const F_DISP = "'Archivo Black', 'Arial Black', sans-serif";
const F_HEAD = "'Archivo', 'Helvetica Neue', Arial, sans-serif";
const F_PROSE = "'Public Sans', system-ui, -apple-system, sans-serif";
const F_MONO = "'Chivo Mono', ui-monospace, Menlo, Consolas, monospace";

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function markInner(size) {
  const svg = readFileSync(resolve(root, 'docs', 'brand', 'vellum-mark.svg'), 'utf8');
  const inner = svg
    .replace(/^[\s\S]*?<svg[^>]*>/, '')
    .replace(/<\/svg>\s*$/, '')
    .trim();
  const s = size / 24;
  return `<g transform="scale(${s})">${inner}</g>`;
}

/** Draw zone border + inner field réseau crosses. Returns inner field rect F. */
function drawSheetBase(W, H, cols, rows, pitch = 72) {
  const RULE = 2;
  const BAND = 32;
  const F = { x: RULE + BAND, y: RULE + BAND, w: W - 2 * (RULE + BAND), h: H - 2 * (RULE + BAND) };
  const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWX';
  const cw = F.w / cols;
  const rh = F.h / rows;
  const parts = [
    `<rect width="${W}" height="${H}" fill="${PAPER}"/>`,
    `<rect x="${F.x}" y="${F.y}" width="${F.w}" height="${F.h}" fill="${GROUND}"/>`,
  ];

  // Réseau crosses strictly inside F
  const crosses = [];
  for (let x = F.x + pitch; x < F.x + F.w - 20; x += pitch) {
    for (let y = F.y + pitch; y < F.y + F.h - 20; y += pitch) {
      crosses.push(`M${x - 5} ${y}H${x + 5}M${x} ${y - 5}V${y + 5}`);
    }
  }
  parts.push(`<path d="${crosses.join('')}" stroke="${INK_30}" stroke-width="1" stroke-opacity="0.55" fill="none"/>`);

  // Zone dividers + labels
  const label = (x, y, text) =>
    `<text x="${x}" y="${y}" font-family="${F_MONO}" font-size="13" font-weight="500" letter-spacing="1.8" fill="${INK_70}" text-anchor="middle" dominant-baseline="central">${esc(text)}</text>`;
  for (let i = 0; i < cols; i++) {
    const cx = +(F.x + cw * (i + 0.5)).toFixed(2);
    parts.push(label(cx, RULE + BAND / 2, i + 1), label(cx, H - RULE - BAND / 2, i + 1));
    if (i > 0) {
      const gx = +(F.x + cw * i).toFixed(2);
      parts.push(`<path d="M${gx} ${RULE}V${F.y}M${gx} ${F.y + F.h}V${H - RULE}" stroke="${INK_30}" stroke-width="1"/>`);
    }
  }
  for (let i = 0; i < rows; i++) {
    const cy = +(F.y + rh * (i + 0.5)).toFixed(2);
    parts.push(label(RULE + BAND / 2, cy, LETTERS[i]), label(W - RULE - BAND / 2, cy, LETTERS[i]));
    if (i > 0) {
      const gy = +(F.y + rh * i).toFixed(2);
      parts.push(`<path d="M${RULE} ${gy}H${F.x}M${F.x + F.w} ${gy}H${W - RULE}" stroke="${INK_30}" stroke-width="1"/>`);
    }
  }

  // Outer 2px border + inner 1px field hairline
  parts.push(
    `<rect x="${RULE / 2}" y="${RULE / 2}" width="${W - RULE}" height="${H - RULE}" fill="none" stroke="${INK}" stroke-width="${RULE}"/>`,
    `<rect x="${F.x}" y="${F.y}" width="${F.w}" height="${F.h}" fill="none" stroke="${INK}" stroke-width="1.2"/>`,
  );

  return { F, parts };
}

function wrapSvg(W, H, label, body) {
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">\n` +
    `<defs><style>${FONT_STYLE}</style></defs>\n` +
    `${body.join('\n')}\n` +
    `</svg>\n`
  );
}

// ---------------------------------------------------------------------------
// 1. HERO SPECIMEN SHEET (1280 x 720) — 4 Live Archetypes on Cotton Paper
// ---------------------------------------------------------------------------
function renderHero() {
  const W = 1280, H = 720;
  const { F, parts } = drawSheetBase(W, H, 5, 3, 72);

  // Title block header band inside top of F (height 84px)
  const TB_H = 84;
  parts.push(
    `<rect x="${F.x}" y="${F.y}" width="${F.w}" height="${TB_H}" fill="${PAPER}"/>`,
    `<line x1="${F.x}" y1="${F.y + TB_H}" x2="${F.x + F.w}" y2="${F.y + TB_H}" stroke="${INK}" stroke-width="1.5"/>`,
    `<g transform="translate(${F.x + 22}, ${F.y + 18})">${markInner(48)}</g>`,
    `<text x="${F.x + 84}" y="${F.y + 49}" font-family="${F_DISP}" font-size="36" letter-spacing="2" fill="${INK}">VELLUM</text>`,
    `<line x1="${F.x + 274}" y1="${F.y + 16}" x2="${F.x + 274}" y2="${F.y + TB_H - 16}" stroke="${INK}" stroke-width="1.5"/>`,
    `<text x="${F.x + 292}" y="${F.y + 37}" font-family="${F_HEAD}" font-size="15.5" font-weight="700" letter-spacing="1.4" fill="${INK}">SHEET 01 · ARCHITECTURAL DRAFTING SYSTEM</text>`,
    `<text x="${F.x + 292}" y="${F.y + 59}" font-family="${F_MONO}" font-size="11.5" letter-spacing="1.1" fill="${INK_70}">REV 1.0 // LIGHT COTTON VELLUM · 0PX RADIUS · STRICT CSP</text>`,
  );

  // Deep Slate instrument block on top-right of title bar
  const DB_W = 408;
  const DB_X = F.x + F.w - DB_W;
  parts.push(
    `<rect x="${DB_X}" y="${F.y}" width="${DB_W}" height="${TB_H}" fill="${DEEP}"/>`,
    `<line x1="${DB_X}" y1="${F.y}" x2="${DB_X}" y2="${F.y + TB_H}" stroke="${INK}" stroke-width="1.5"/>`,
    `<rect x="${DB_X + 20}" y="${F.y + 16}" width="118" height="24" fill="${DEEP_INK}" stroke="${DEEP_LINE}" stroke-width="1"/>`,
    `<text x="${DB_X + 79}" y="${F.y + 32}" font-family="${F_MONO}" font-size="11" font-weight="600" letter-spacing="1.2" fill="${DEEP}" text-anchor="middle">PAPER #F7F8F5</text>`,
    `<rect x="${DB_X + 148}" y="${F.y + 16}" width="114" height="24" fill="none" stroke="${DEEP_LINE}" stroke-width="1"/>`,
    `<text x="${DB_X + 205}" y="${F.y + 32}" font-family="${F_MONO}" font-size="11" font-weight="500" letter-spacing="1.2" fill="${DEEP_INK}" text-anchor="middle">INK #14171C</text>`,
    `<rect x="${DB_X + 272}" y="${F.y + 16}" width="116" height="24" fill="none" stroke="${DEEP_LINE}" stroke-width="1"/>`,
    `<text x="${DB_X + 330}" y="${F.y + 32}" font-family="${F_MONO}" font-size="11" font-weight="500" letter-spacing="1.2" fill="${DEEP_INK}" text-anchor="middle">AA · 51/51</text>`,
    `<text x="${DB_X + 20}" y="${F.y + 63}" font-family="${F_MONO}" font-size="10.2" letter-spacing="0.8" fill="${DEEP_LINE}">ARCHIVO BLACK · ARCHIVO · PUBLIC SANS · CHIVO MONO</text>`,
  );

  // 4 Archetype Specimen Cards cleanly spaced in the lower field
  const AREA_Y = F.y + TB_H + 34;
  const GAP = 24;
  const CARD_W = Math.floor((F.w - 48 - GAP * 3) / 4); // 276px each
  const CARD_H = 486;
  const CARDS_X = F.x + 24;

  const drawCardShell = (i, kicker, title) => {
    const x = CARDS_X + i * (CARD_W + GAP);
    const y = AREA_Y;
    parts.push(
      `<rect x="${x + 5}" y="${y + 5}" width="${CARD_W}" height="${CARD_H}" fill="${SHADOW}"/>`,
      `<rect x="${x}" y="${y}" width="${CARD_W}" height="${CARD_H}" fill="${PAPER}" stroke="${INK}" stroke-width="1.5"/>`,
      `<text x="${x + 18}" y="${y + 28}" font-family="${F_MONO}" font-size="11" font-weight="500" letter-spacing="1.6" fill="${INK_70}">${esc(kicker)}</text>`,
      `<text x="${x + 18}" y="${y + 54}" font-family="${F_HEAD}" font-size="22" font-weight="700" fill="${INK}">${esc(title)}</text>`,
      `<line x1="${x + 18}" y1="${y + 68}" x2="${x + CARD_W - 18}" y2="${y + 68}" stroke="${INK}" stroke-width="1.5"/>`,
    );
    return { x, y, w: CARD_W, h: CARD_H };
  };

  // --- Card 1: SCRIPTORIUM (Workflow Graph) ---
  {
    const c = drawCardShell(0, '01 · WORKBENCH', 'Scriptorium');
    const nodes = [
      { label: '01 · PLAN', sub: 'Sense work + tier', y: c.y + 92, active: false },
      { label: '02 · DESIGN', sub: 'Spec & trade-offs', y: c.y + 178, active: true },
      { label: '03 · BUILD', sub: 'Test-first slice', y: c.y + 264, active: false },
      { label: '04 · TEST', sub: 'Verify + CI evidence', y: c.y + 372, active: false },
    ];
    // Vertical cobalt flow spine + arrowheads cleanly broken around skill chip
    const sx = c.x + c.w / 2;
    [
      [nodes[0].y + 52, nodes[1].y],
      [nodes[1].y + 52, nodes[2].y],
      [nodes[2].y + 52, c.y + 324],
      [c.y + 358, nodes[3].y],
    ].forEach(([y1, y2]) => {
      parts.push(
        `<line x1="${sx}" y1="${y1}" x2="${sx}" y2="${y2 - 5}" stroke="${STRUCTURE}" stroke-width="1.5"/>`,
        `<path d="M${sx - 4} ${y2 - 6}L${sx + 4} ${y2 - 6}L${sx} ${y2}Z" fill="${STRUCTURE}"/>`,
      );
    });
    // Dotted Skill chip attached right of Build
    parts.push(
      `<rect x="${c.x + 28}" y="${c.y + 324}" width="${c.w - 56}" height="34" fill="${SHEET}" stroke="${INK}" stroke-width="1.5" stroke-dasharray="2 3"/>`,
      `<circle cx="${c.x + 42}" cy="${c.y + 341}" r="4" fill="${NORMAL}"/>`,
      `<text x="${c.x + 54}" y="${c.y + 345}" font-family="${F_MONO}" font-size="11" font-weight="600" fill="${INK}">tdd:strict</text>`,
      `<rect x="${c.x + c.w - 64}" y="${c.y + 333}" width="26" height="16" fill="${NORMAL}"/>`,
      `<rect x="${c.x + c.w - 50}" y="${c.y + 335}" width="10" height="12" fill="${PAPER}"/>`,
    );
    nodes.forEach((n) => {
      const bw = 200, bx = c.x + (c.w - bw) / 2, bh = 52;
      const fill = n.active ? WASH_STR : PAPER;
      const stroke = n.active ? STRUCTURE : INK;
      const sw = n.active ? 2 : 1.5;
      parts.push(
        `<rect x="${bx}" y="${n.y}" width="${bw}" height="${bh}" fill="${PAPER}"/>`,
        `<rect x="${bx}" y="${n.y}" width="${bw}" height="${bh}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`,
        `<text x="${bx + 12}" y="${n.y + 22}" font-family="${F_HEAD}" font-size="14" font-weight="700" fill="${n.active ? STRUCTURE : INK}">${esc(n.label)}</text>`,
        `<text x="${bx + 12}" y="${n.y + 40}" font-family="${F_PROSE}" font-size="12" fill="${INK_70}">${esc(n.sub)}</text>`,
      );
    });
    parts.push(
      `<line x1="${c.x + 18}" y1="${c.y + c.h - 40}" x2="${c.x + c.w - 18}" y2="${c.y + c.h - 40}" stroke="${INK_12}" stroke-width="1"/>`,
      `<text x="${c.x + 18}" y="${c.y + c.h - 18}" font-family="${F_MONO}" font-size="11" fill="${INK_70}">STAGE NODES · SKILLS · ZOOM</text>`,
    );
  }

  // --- Card 2: EAGLE EYE (Decision Matrix) ---
  {
    const c = drawCardShell(1, '02 · MATRIX', 'Eagle Eye');
    const mx = c.x + 18, mw = c.w - 36, my = c.y + 92;
    const rows = [
      { mod: 'RADIUS', a: { label: '0PX', tone: 'normal' }, b: { label: '6PX', tone: 'caution' } },
      { mod: 'CONTRAST', a: { label: 'AA 16.8', tone: 'normal' }, b: { label: 'AA 3.2', tone: 'caution' } },
      { mod: 'CSP URL', a: { label: 'NONE', tone: 'normal' }, b: { label: 'CDN', tone: 'caution' } },
      { mod: 'SURFACE', a: { label: 'VELLUM', tone: 'normal' }, b: { label: 'DARK', tone: 'normal' } },
      { mod: 'RULE WT', a: { label: '1.5PX', tone: 'normal' }, b: { label: 'SHADOW', tone: 'caution' } },
    ];
    const col1 = 84, col2 = 78, col3 = mw - col1 - col2;
    // Header row
    parts.push(
      `<rect x="${mx}" y="${my}" width="${mw}" height="34" fill="${TECH}" stroke="${INK}" stroke-width="1"/>`,
      `<text x="${mx + 8}" y="${my + 21}" font-family="${F_MONO}" font-size="11" font-weight="600" fill="${INK}">AXIS</text>`,
      `<text x="${mx + col1 + col2 / 2}" y="${my + 21}" font-family="${F_MONO}" font-size="11" font-weight="600" fill="${INK}" text-anchor="middle">OPT A</text>`,
      `<text x="${mx + col1 + col2 + col3 / 2}" y="${my + 21}" font-family="${F_MONO}" font-size="11" font-weight="600" fill="${INK}" text-anchor="middle">OPT B</text>`,
    );
    const tonePaint = (tone) =>
      tone === 'normal' ? { bg: NORMAL, wash: WASH_NOR, fg: PAPER } : { bg: CAUTION, wash: WASH_CAU, fg: PAPER };
    rows.forEach((r, idx) => {
      const ry = my + 34 + idx * 52;
      const pA = tonePaint(r.a.tone);
      const pB = tonePaint(r.b.tone);
      parts.push(
        `<rect x="${mx}" y="${ry}" width="${mw}" height="52" fill="${PAPER}" stroke="${INK_30}" stroke-width="1"/>`,
        `<line x1="${mx + col1}" y1="${ry}" x2="${mx + col1}" y2="${ry + 52}" stroke="${INK_12}" stroke-width="1"/>`,
        `<line x1="${mx + col1 + col2}" y1="${ry}" x2="${mx + col1 + col2}" y2="${ry + 52}" stroke="${INK_12}" stroke-width="1"/>`,
        `<text x="${mx + 8}" y="${ry + 30}" font-family="${F_MONO}" font-size="11" font-weight="600" fill="${INK}">${esc(r.mod)}</text>`,
        `<rect x="${mx + col1 + 8}" y="${ry + 12}" width="${col2 - 16}" height="28" fill="${pA.bg}"/>`,
        `<text x="${mx + col1 + col2 / 2}" y="${ry + 30}" font-family="${F_MONO}" font-size="10.5" font-weight="600" fill="${pA.fg}" text-anchor="middle">${esc(r.a.label)}</text>`,
        `<rect x="${mx + col1 + col2 + 8}" y="${ry + 12}" width="${col3 - 16}" height="28" fill="${pB.bg}"/>`,
        `<text x="${mx + col1 + col2 + col3 / 2}" y="${ry + 30}" font-family="${F_MONO}" font-size="10.5" font-weight="600" fill="${pB.fg}" text-anchor="middle">${esc(r.b.label)}</text>`,
      );
    });
    // Legend callout below table
    parts.push(
      `<rect x="${mx}" y="${my + 314}" width="${mw}" height="32" fill="${WASH_STR}" stroke="${STRUCTURE}" stroke-width="1"/>`,
      `<text x="${mx + mw / 2}" y="${my + 334}" font-family="${F_MONO}" font-size="10.5" font-weight="500" fill="${STRUCTURE}" text-anchor="middle">COUPLED AXES · 0 VIOLATIONS</text>`,
      `<line x1="${c.x + 18}" y1="${c.y + c.h - 40}" x2="${c.x + c.w - 18}" y2="${c.y + c.h - 40}" stroke="${INK_12}" stroke-width="1"/>`,
      `<text x="${c.x + 18}" y="${c.y + c.h - 18}" font-family="${F_MONO}" font-size="11" fill="${INK_70}">SEMANTIC CELLS · NON-COLOR LABELS</text>`,
    );
  }

  // --- Card 3: CONTRACT (Fanned Document Stack) ---
  {
    const c = drawCardShell(2, '03 · DOCUMENT', 'Contract');
    const sx = c.x + 28, sy = c.y + 102, sw = c.w - 56, sh = 310;
    const cx = sx + sw / 2, cy = sy + sh / 2;
    // Two rotated cotton backing sheets matching .vl-dialog
    parts.push(
      `<rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" fill="${SHEET}" stroke="${INK_30}" stroke-width="1" transform="rotate(-1.6 ${cx} ${cy})"/>`,
      `<rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" fill="${SHEET}" stroke="${INK_30}" stroke-width="1" transform="rotate(1.1 ${cx} ${cy})"/>`,
      `<rect x="${sx + 4}" y="${sy + 4}" width="${sw}" height="${sh}" fill="${SHADOW}"/>`,
      `<rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" fill="${PAPER}" stroke="${INK}" stroke-width="1.5"/>`,
      `<rect x="${sx + 1}" y="${sy + 1}" width="${sw - 2}" height="34" fill="${GROUND}"/>`,
      `<line x1="${sx}" y1="${sy + 35}" x2="${sx + sw}" y2="${sy + 35}" stroke="${INK_30}" stroke-width="1"/>`,
      `<text x="${sx + 14}" y="${sy + 22}" font-family="${F_MONO}" font-size="11" font-weight="600" letter-spacing="1.2" fill="${INK}">INSTRUMENT NO. 04-B</text>`,
      `<text x="${sx + 14}" y="${sy + 62}" font-family="${F_HEAD}" font-size="14" font-weight="700" fill="${INK}">1. Scope of Agreement</text>`,
      `<text x="${sx + 14}" y="${sy + 86}" font-family="${F_PROSE}" font-size="12" fill="${INK_80}">Every agent skill compiles from</text>`,
      `<text x="${sx + 14}" y="${sy + 104}" font-family="${F_PROSE}" font-size="12" fill="${INK_80}">signed intent, governed by:</text>`,
      `<line x1="${sx + 14}" y1="${sy + 132}" x2="${sx + sw - 14}" y2="${sy + 132}" stroke="${CAUTION}" stroke-width="1.5" stroke-dasharray="4 3"/>`,
      `<text x="${sx + 14}" y="${sy + 126}" font-family="${F_MONO}" font-size="11" font-weight="600" fill="${CAUTION}">acceptance-claims-v1</text>`,
      `<line x1="${sx + 14}" y1="${sy + 162}" x2="${sx + sw - 14}" y2="${sy + 162}" stroke="${INK_30}" stroke-width="1.2" stroke-dasharray="4 3"/>`,
      `<text x="${sx + 14}" y="${sy + 194}" font-family="${F_HEAD}" font-size="14" font-weight="700" fill="${INK}">2. Execution Sign-off</text>`,
      `<text x="${sx + 14}" y="${sy + 216}" font-family="${F_PROSE}" font-size="12" fill="${INK_80}">Human judgment stays above</text>`,
      `<text x="${sx + 14}" y="${sy + 233}" font-family="${F_PROSE}" font-size="12" fill="${INK_80}">tools and models.</text>`,
      `<line x1="${sx + 14}" y1="${sy + 270}" x2="${sx + 98}" y2="${sy + 270}" stroke="${INK}" stroke-width="1.2"/>`,
      `<text x="${sx + 14}" y="${sy + 286}" font-family="${F_MONO}" font-size="10.5" fill="${INK_70}">ARCHITECT</text>`,
      `<line x1="${sx + sw - 98}" y1="${sy + 270}" x2="${sx + sw - 14}" y2="${sy + 270}" stroke="${INK}" stroke-width="1.2"/>`,
      `<text x="${sx + sw - 98}" y="${sy + 286}" font-family="${F_MONO}" font-size="10.5" fill="${INK_70}">FAMILIAR</text>`,
      `<line x1="${c.x + 18}" y1="${c.y + c.h - 40}" x2="${c.x + c.w - 18}" y2="${c.y + c.h - 40}" stroke="${INK_12}" stroke-width="1"/>`,
      `<text x="${c.x + 18}" y="${c.y + c.h - 18}" font-family="${F_MONO}" font-size="11" fill="${INK_70}">FANNED SHEETS · OCHRE BLANKS</text>`,
    );
  }

  // --- Card 4: aymandiab.com (Editorial Site Archetype) ---
  {
    const c = drawCardShell(3, '04 · SITE', 'aymandiab.com');
    const px = c.x + 18, pw = c.w - 36;
    parts.push(
      `<text x="${px}" y="${c.y + 114}" font-family="${F_DISP}" font-size="30" letter-spacing="0.5" fill="${INK}">PRECISION</text>`,
      `<text x="${px}" y="${c.y + 146}" font-family="${F_DISP}" font-size="30" letter-spacing="0.5" fill="${INK}">SYSTEMS</text>`,
      `<text x="${px}" y="${c.y + 178}" font-family="${F_DISP}" font-size="30" letter-spacing="0.5" fill="${INK}">IN PRACTICE</text>`,
      `<rect x="${px}" y="${c.y + 196}" width="${pw}" height="28" fill="${STRUCTURE}"/>`,
      `<text x="${px + 10}" y="${c.y + 214}" font-family="${F_MONO}" font-size="10.5" font-weight="600" letter-spacing="1.2" fill="${PAPER}">FIELD REPORT 2026 · MONTRÉAL</text>`,
      `<text x="${px}" y="${c.y + 252}" font-family="${F_PROSE}" font-size="13" fill="${INK_80}">Architectural grid discipline turns</text>`,
      `<text x="${px}" y="${c.y + 271}" font-family="${F_PROSE}" font-size="13" fill="${INK_80}">dense engineering interfaces into</text>`,
      `<text x="${px}" y="${c.y + 290}" font-family="${F_PROSE}" font-size="13" fill="${INK_80}">calm, readable instruments.</text>`,
      `<line x1="${px}" y1="${c.y + 312}" x2="${px + pw}" y2="${c.y + 312}" stroke="${INK_30}" stroke-width="1"/>`,
      `<text x="${px}" y="${c.y + 334}" font-family="${F_MONO}" font-size="11" font-weight="600" fill="${INK}">SPECIFICATION</text>`,
      `<text x="${px}" y="${c.y + 356}" font-family="${F_MONO}" font-size="11" fill="${INK_70}">· Base cotton: #F2F5F7 / #F7F8F5</text>`,
      `<text x="${px}" y="${c.y + 376}" font-family="${F_MONO}" font-size="11" fill="${INK_70}">· Rule weights: 1px / 1.5px / 2px</text>`,
      `<text x="${px}" y="${c.y + 396}" font-family="${F_MONO}" font-size="11" fill="${INK_70}">· Zero runtime CDN dependencies</text>`,
      `<rect x="${px}" y="${c.y + 412}" width="${pw}" height="24" fill="${GROUND}" stroke="${INK_30}" stroke-width="1"/>`,
      `<text x="${px + 10}" y="${c.y + 428}" font-family="${F_MONO}" font-size="10.5" fill="${INK_70}">DATA-VL-THEME="SITE"</text>`,
      `<line x1="${c.x + 18}" y1="${c.y + c.h - 40}" x2="${c.x + c.w - 18}" y2="${c.y + c.h - 40}" stroke="${INK_12}" stroke-width="1"/>`,
      `<text x="${c.x + 18}" y="${c.y + c.h - 18}" font-family="${F_MONO}" font-size="11" fill="${INK_70}">SLATE PAPER · EDITORIAL TYPE</text>`,
    );
  }

  return wrapSvg(W, H, 'Vellum design system specimen sheet showing four archetypes on light cotton drafting paper: Scriptorium workflow graph, Eagle Eye decision matrix, Contract fanned document stack, and aymandiab.com editorial case study.', parts);
}

// ---------------------------------------------------------------------------
// 2. SOCIAL PREVIEW CARD (1280 x 640) — Grimoire Geometry + Vellum Palette
// ---------------------------------------------------------------------------
function renderSocialCard() {
  const W = 1280, H = 640;
  const { F, parts } = drawSheetBase(W, H, 5, 2, 96);

  const PAD = 36;
  const FOOT = 56;
  const IN = { x: F.x + PAD, y: F.y + PAD, r: F.x + F.w - PAD, b: F.y + F.h - PAD };
  const MARK = 200;
  const CARD_H = 310;
  const TOP = Math.round((IN.y + IN.b - FOOT - CARD_H) / 2);
  const MARK_Y = TOP + Math.round((CARD_H - MARK) / 2);
  const SHEET_X = IN.x + MARK + 28;
  const SHEET_W = IN.r - SHEET_X;
  const TEXT_X = SHEET_X + 36;

  // Fanned paper frame behind mark + primary mark
  parts.push(
    `<rect x="${IN.x}" y="${MARK_Y}" width="${MARK}" height="${MARK}" fill="${SHEET}" stroke="${INK_30}" stroke-width="1" transform="rotate(-1.8 ${IN.x + MARK / 2} ${MARK_Y + MARK / 2})"/>`,
    `<rect x="${IN.x + 6}" y="${MARK_Y + 6}" width="${MARK}" height="${MARK}" fill="${SHADOW}"/>`,
    `<g transform="translate(${IN.x}, ${MARK_Y})">${markInner(MARK)}</g>`,
  );

  // Elevated Vellum title sheet (fanned paper backing + sharp foreground)
  const scx = SHEET_X + SHEET_W / 2, scy = TOP + CARD_H / 2;
  parts.push(
    `<rect x="${SHEET_X}" y="${TOP}" width="${SHEET_W}" height="${CARD_H}" fill="${SHEET}" stroke="${INK_30}" stroke-width="1" transform="rotate(-0.9 ${scx} ${scy})"/>`,
    `<rect x="${SHEET_X + 6}" y="${TOP + 6}" width="${SHEET_W}" height="${CARD_H}" fill="${SHADOW}"/>`,
    `<rect x="${SHEET_X}" y="${TOP}" width="${SHEET_W}" height="${CARD_H}" fill="${PAPER}" stroke="${INK}" stroke-width="2"/>`,
    `<text x="${TEXT_X}" y="${TOP + 34}" font-family="${F_MONO}" font-size="13" font-weight="500" letter-spacing="2" fill="${INK_70}">UPSTREAM DESIGN SYSTEM // SHEET ARCHETYPE</text>`,
    `<text x="${TEXT_X}" y="${TOP + 106}" font-family="${F_DISP}" font-size="72" letter-spacing="2.5" fill="${INK}">VELLUM</text>`,
    `<line x1="${TEXT_X}" y1="${TOP + 128}" x2="${SHEET_X + SHEET_W - 36}" y2="${TOP + 128}" stroke="${INK}" stroke-width="2"/>`,
    `<text x="${TEXT_X}" y="${TOP + 166}" font-family="${F_HEAD}" font-size="24" font-weight="600" fill="${INK}">Engineering drawing and architectural drafting</text>`,
    `<text x="${TEXT_X}" y="${TOP + 198}" font-family="${F_HEAD}" font-size="24" font-weight="600" fill="${INK}">tokens for offline tools and editorial sites.</text>`,
  );

  // 5-chip token bar at bottom of the title card
  const chips = [
    { name: 'PAPER', hex: PAPER, fg: INK },
    { name: 'INK', hex: INK, fg: PAPER },
    { name: 'COBALT', hex: STRUCTURE, fg: PAPER },
    { name: 'OCHRE', hex: CAUTION, fg: PAPER },
    { name: 'PINE', hex: NORMAL, fg: PAPER },
  ];
  const cw = Math.floor((SHEET_W - 72 - 4 * 12) / 5);
  chips.forEach((ch, idx) => {
    const cx = TEXT_X + idx * (cw + 12);
    const cy = TOP + 236;
    parts.push(
      `<rect x="${cx}" y="${cy}" width="${cw}" height="44" fill="${ch.hex}" stroke="${INK}" stroke-width="1"/>`,
      `<text x="${cx + 10}" y="${cy + 19}" font-family="${F_MONO}" font-size="10.5" font-weight="600" letter-spacing="1.2" fill="${ch.fg}">${ch.name}</text>`,
      `<text x="${cx + 10}" y="${cy + 35}" font-family="${F_MONO}" font-size="11" fill="${ch.fg}">${ch.hex.toUpperCase()}</text>`,
    );
  });

  // Architectural title-block footer anchored across bottom of field F
  const FY = F.y + F.h - FOOT;
  parts.push(
    `<rect x="${F.x}" y="${FY}" width="${F.w}" height="${FOOT}" fill="${PAPER}"/>`,
    `<line x1="${F.x}" y1="${FY}" x2="${F.x + F.w}" y2="${FY}" stroke="${INK}" stroke-width="1.5"/>`,
    `<line x1="${F.x + 560}" y1="${FY}" x2="${F.x + 560}" y2="${F.y + F.h}" stroke="${INK}" stroke-width="1"/>`,
    `<line x1="${F.x + 920}" y1="${FY}" x2="${F.x + 920}" y2="${F.y + F.h}" stroke="${INK}" stroke-width="1"/>`,
    `<text x="${F.x + 24}" y="${FY + 34}" font-family="${F_MONO}" font-size="16" font-weight="500" letter-spacing="0.8" fill="${INK}">github.com/mephistopheles4/vellum</text>`,
    `<text x="${F.x + 584}" y="${FY + 34}" font-family="${F_MONO}" font-size="14" letter-spacing="1.4" fill="${INK_70}">LIGHT COTTON · 0PX · AA</text>`,
    `<text x="${F.x + F.w - 24}" y="${FY + 34}" font-family="${F_MONO}" font-size="14" letter-spacing="1.4" fill="${INK_70}" text-anchor="end">MIT · SIL OFL 1.1</text>`,
  );

  return wrapSvg(W, H, 'Vellum architectural social card on warm cotton drafting paper (#F7F8F5) with mark, wordmark, palette strip, and title-block footer.', parts);
}

// ---------------------------------------------------------------------------
// 3. FIG. 01 — TOKENS, TYPE & RULES PLATE (960 x 480)
// ---------------------------------------------------------------------------
function renderTokensPlate() {
  const W = 960, H = 480;
  const { F, parts } = drawSheetBase(W, H, 4, 2, 72);

  // Header strip inside F
  const HH = 48;
  parts.push(
    `<rect x="${F.x}" y="${F.y}" width="${F.w}" height="${HH}" fill="${PAPER}"/>`,
    `<line x1="${F.x}" y1="${F.y + HH}" x2="${F.x + F.w}" y2="${F.y + HH}" stroke="${INK}" stroke-width="1.5"/>`,
    `<text x="${F.x + 20}" y="${F.y + 30}" font-family="${F_MONO}" font-size="13" font-weight="600" letter-spacing="1.8" fill="${INK}">FIG. 01 · TOKENS, FOUR VOICES &amp; RULE WEIGHTS (LIGHT COTTON SHEET)</text>`,
    `<text x="${F.x + F.w - 20}" y="${F.y + 30}" font-family="${F_MONO}" font-size="12" letter-spacing="1.4" fill="${INK_70}" text-anchor="end">TOKENS.JSON</text>`,
  );

  const CY = F.y + HH + 18;
  const CH = F.h - HH - 36; // 328px tall
  const GAP = 16;
  const CW = Math.floor((F.w - 40 - GAP * 2) / 3); // ~274px each
  const X0 = F.x + 20;

  const colPanel = (idx, title) => {
    const x = X0 + idx * (CW + GAP);
    parts.push(
      `<rect x="${x}" y="${CY}" width="${CW}" height="${CH}" fill="${PAPER}" stroke="${INK}" stroke-width="1.5"/>`,
      `<rect x="${x}" y="${CY}" width="${CW}" height="32" fill="${GROUND}"/>`,
      `<line x1="${x}" y1="${CY + 32}" x2="${x + CW}" y2="${CY + 32}" stroke="${INK_30}" stroke-width="1"/>`,
      `<text x="${x + 12}" y="${CY + 20}" font-family="${F_MONO}" font-size="11" font-weight="600" letter-spacing="1.4" fill="${INK}">${esc(title)}</text>`,
    );
    return x;
  };

  // Column 1: Palette & Contrast Ratios
  {
    const x = colPanel(0, 'A · PALETTE & WCAG AA');
    const swatches = [
      { name: 'PAPER', hex: PAPER, note: 'base', swatchBorder: INK },
      { name: 'GROUND', hex: GROUND, note: 'canvas', swatchBorder: INK_55 },
      { name: 'INK', hex: INK, note: '16.85:1', swatchBorder: INK },
      { name: 'STRUCTURE', hex: STRUCTURE, note: '7.12:1', swatchBorder: STRUCTURE },
      { name: 'CAUTION', hex: CAUTION, note: '5.37:1', swatchBorder: CAUTION },
      { name: 'NORMAL', hex: NORMAL, note: '5.97:1', swatchBorder: NORMAL },
      { name: 'DEEP', hex: DEEP, note: '12.39:1', swatchBorder: DEEP },
    ];
    swatches.forEach((s, i) => {
      const y = CY + 50 + i * 38;
      parts.push(
        `<rect x="${x + 14}" y="${y}" width="30" height="24" fill="${s.hex}" stroke="${s.swatchBorder}" stroke-width="1"/>`,
        `<text x="${x + 54}" y="${y + 16}" font-family="${F_MONO}" font-size="11" font-weight="600" fill="${INK}">${s.name}</text>`,
        `<text x="${x + 150}" y="${y + 16}" font-family="${F_MONO}" font-size="11" fill="${INK_70}">${s.hex.toUpperCase()}</text>`,
        `<text x="${x + CW - 14}" y="${y + 16}" font-family="${F_MONO}" font-size="10.5" fill="${INK_55}" text-anchor="end">${s.note}</text>`,
      );
    });
  }

  // Column 2: Four Typographic Voices
  {
    const x = colPanel(1, 'B · FOUR SELF-HOSTED VOICES');
    const voices = [
      { role: 'DISPLAY · 65PX', face: F_DISP, size: 22, weight: 400, sample: 'ARCHIVO BLACK', y: CY + 64 },
      { role: 'HEADING · 24PX', face: F_HEAD, size: 19, weight: 700, sample: 'Archivo Bold 700', y: CY + 134 },
      { role: 'PROSE · 16PX', face: F_PROSE, size: 15, weight: 400, sample: 'Public Sans for body & UI.', y: CY + 204 },
      { role: 'NOTATION · 12PX', face: F_MONO, size: 13.5, weight: 500, sample: 'Chivo Mono · --vl-s3', y: CY + 274 },
    ];
    voices.forEach((v, i) => {
      if (i > 0) parts.push(`<line x1="${x + 14}" y1="${v.y - 24}" x2="${x + CW - 14}" y2="${v.y - 24}" stroke="${INK_12}" stroke-width="1"/>`);
      parts.push(
        `<text x="${x + 14}" y="${v.y}" font-family="${F_MONO}" font-size="10" font-weight="600" letter-spacing="1.4" fill="${INK_70}">${esc(v.role)}</text>`,
        `<text x="${x + 14}" y="${v.y + 24}" font-family="${v.face}" font-size="${v.size}" font-weight="${v.weight}" fill="${INK}">${esc(v.sample)}</text>`,
      );
    });
  }

  // Column 3: Rule Weights, Grid & Washes
  {
    const x = colPanel(2, 'C · RULES, RADIUS & WASHES');
    const rules = [
      { label: '--vl-rule-hair', px: '1px', w: 1, y: CY + 64 },
      { label: '--vl-rule-thin', px: '1.5px', w: 1.5, y: CY + 98 },
      { label: '--vl-rule-bold', px: '2px', w: 2, y: CY + 132 },
    ];
    rules.forEach((r) => {
      parts.push(
        `<text x="${x + 14}" y="${r.y}" font-family="${F_MONO}" font-size="11" fill="${INK}">${r.label}</text>`,
        `<text x="${x + CW - 14}" y="${r.y}" font-family="${F_MONO}" font-size="11" fill="${INK_70}" text-anchor="end">${r.px}</text>`,
        `<line x1="${x + 14}" y1="${r.y + 10}" x2="${x + CW - 14}" y2="${r.y + 10}" stroke="${INK}" stroke-width="${r.w}"/>`,
      );
    });
    // 0px corner box + 24px grid pitch callout
    parts.push(
      `<line x1="${x + 14}" y1="${CY + 164}" x2="${x + CW - 14}" y2="${CY + 164}" stroke="${INK_12}" stroke-width="1"/>`,
      `<rect x="${x + 14}" y="${CY + 182}" width="48" height="48" fill="${GROUND}" stroke="${INK}" stroke-width="1.5"/>`,
      `<path d="M${x + 38} ${CY + 182}V${CY + 230}M${x + 14} ${CY + 206}H${x + 62}" stroke="${INK_30}" stroke-width="1"/>`,
      `<text x="${x + 76}" y="${CY + 200}" font-family="${F_MONO}" font-size="11" font-weight="600" fill="${INK}">CORNER RADIUS: 0PX</text>`,
      `<text x="${x + 76}" y="${CY + 220}" font-family="${F_MONO}" font-size="11" fill="${INK_70}">GRID PITCH: 24PX (6PX BASE)</text>`,
      `<line x1="${x + 14}" y1="${CY + 250}" x2="${x + CW - 14}" y2="${CY + 250}" stroke="${INK_12}" stroke-width="1"/>`,
      `<text x="${x + 14}" y="${CY + 272}" font-family="${F_MONO}" font-size="10.5" font-weight="600" letter-spacing="1.2" fill="${INK_70}">7% SURFACE WASHES</text>`,
      `<rect x="${x + 14}" y="${CY + 284}" width="76" height="24" fill="${WASH_STR}" stroke="${STRUCTURE}" stroke-width="1"/>`,
      `<text x="${x + 52}" y="${CY + 300}" font-family="${F_MONO}" font-size="10" font-weight="600" fill="${STRUCTURE}" text-anchor="middle">STRUCTURE</text>`,
      `<rect x="${x + 98}" y="${CY + 284}" width="76" height="24" fill="${WASH_CAU}" stroke="${CAUTION}" stroke-width="1"/>`,
      `<text x="${x + 136}" y="${CY + 300}" font-family="${F_MONO}" font-size="10" font-weight="600" fill="${CAUTION}" text-anchor="middle">CAUTION</text>`,
      `<rect x="${x + 182}" y="${CY + 284}" width="76" height="24" fill="${WASH_NOR}" stroke="${NORMAL}" stroke-width="1"/>`,
      `<text x="${x + 220}" y="${CY + 300}" font-family="${F_MONO}" font-size="10" font-weight="600" fill="${NORMAL}" text-anchor="middle">NORMAL</text>`,
    );
  }

  return wrapSvg(W, H, 'FIG. 01 showing Vellum design tokens: seven light cotton palette colors with WCAG AA ratios, four self-hosted type voices, rule weights, 0px corner radius, 24px grid pitch, and 7% semantic washes.', parts);
}

const outputs = [
  ['vellum-hero.svg', renderHero()],
  ['vellum-social-card.svg', renderSocialCard()],
  ['vellum-tokens-plate.svg', renderTokensPlate()],
];

for (const [name, content] of outputs) {
  const dest = resolve(outDir, name);
  const lf = content.replaceAll('\r\n', '\n');
  writeFileSync(dest, lf, 'utf8');
  console.log(`WROTE docs/img/${name} (${Buffer.byteLength(lf, 'utf8')} bytes)`);
}
