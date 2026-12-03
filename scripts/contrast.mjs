#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const tokens = JSON.parse(readFileSync(resolve(import.meta.dirname, '..', 'tokens.json'), 'utf8'));

function parseColor(str) {
  if (str.startsWith('#')) {
    const h = str.slice(1);
    return [
      parseInt(h.slice(0, 2), 16),
      parseInt(h.slice(2, 4), 16),
      parseInt(h.slice(4, 6), 16),
      1,
    ];
  }
  const m = /^rgba?\(([^)]+)\)$/.exec(str);
  if (!m) throw new Error(`Unsupported color: ${str}`);
  const parts = m[1].split(/[,\s/]+/).filter(Boolean).map(Number);
  return [parts[0], parts[1], parts[2], parts[3] ?? 1];
}

function composite(fgStr, bgStr) {
  const fg = parseColor(fgStr);
  const bg = parseColor(bgStr);
  const a = fg[3];
  return [
    fg[0] * a + bg[0] * (1 - a),
    fg[1] * a + bg[1] * (1 - a),
    fg[2] * a + bg[2] * (1 - a),
    1,
  ];
}

function relLum([r, g, b]) {
  const lin = [r, g, b].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

function contrast(c1, c2) {
  const l1 = relLum(c1);
  const l2 = relLum(c2);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
}

function rgbStr([r, g, b]) {
  return `rgba(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)}, 1)`;
}

const checks = [];
function check(label, fgStr, bgStr, min) {
  const fg = fgStr.includes('rgba') ? composite(fgStr, bgStr) : parseColor(fgStr);
  const bg = parseColor(bgStr);
  const ratio = contrast(fg, bg);
  const pass = ratio >= min;
  checks.push({ label, ratio: Number(ratio.toFixed(2)), min, pass });
}

for (const [name, t] of Object.entries(tokens.themes)) {
  const inkRgba = (a) => {
    const [r, g, b] = parseColor(t.ink);
    return `rgba(${r}, ${g}, ${b}, ${a})`;
  };
  check(`${name}: ink on paper`, t.ink, t.paper, 4.5);
  check(`${name}: ink-80 on paper`, inkRgba(t.inkAlphas['80']), t.paper, 4.5);
  check(`${name}: ink-70 on paper`, inkRgba(t.inkAlphas['70']), t.paper, 4.5);
  check(`${name}: ink-55 stroke on paper`, inkRgba(t.inkAlphas['55']), t.paper, 3.0);
  check(`${name}: structure on paper`, t.structure, t.paper, 4.5);
  check(`${name}: caution on paper`, t.caution, t.paper, 4.5);
  check(`${name}: normal on paper`, t.normal, t.paper, 4.5);
  check(`${name}: failure on paper`, t.failure, t.paper, 4.5);
  check(`${name}: syntax on paper-tech`, t.syntax, t.paperTech, 4.5);
  check(`${name}: tech-caution on paper-tech`, t.techCaution, t.paperTech, 4.5);
  check(`${name}: tech-normal on paper-tech`, t.techNormal, t.paperTech, 4.5);
  check(`${name}: deep-ink on deep`, t.deepInk, t.deep, 4.5);
  check(`${name}: deep-line on deep`, t.deepLine, t.deep, 3.0);
  check(`${name}: paper text on normal cell`, t.paper, t.normal, 4.5);
  check(`${name}: paper text on caution cell`, t.paper, t.caution, 4.5);

  const washBg = rgbStr(composite(t.washes.neutral, t.paper));
  check(`${name}: ink on neutral wash`, t.ink, washBg, 4.5);
  check(`${name}: ink-70 on neutral wash`, inkRgba(t.inkAlphas['70']), washBg, 4.5);
}

let failed = 0;
for (const c of checks) {
  const tag = c.pass ? 'PASS' : 'FAIL';
  if (!c.pass) failed++;
  console.log(`${tag}  ${c.ratio.toFixed(2)}:1  (min ${c.min}:1)  ${c.label}`);
}

if (failed > 0) {
  console.error(`\n${failed} contrast check(s) failed.`);
  process.exit(1);
}
console.log(`\nAll ${checks.length} contrast checks passed.`);
