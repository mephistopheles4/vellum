#!/usr/bin/env node
// Two gates over the palettes, both read from the roles the stylesheets resolve to:
//   1. tokens.json and the theme stylesheets hold the same values.
//   2. Text, status colours and lines stay readable, and in dark every wash
//      shows and the lines stay in order: divider, frame, text.
//
//   node scripts/contrast.mjs [root]
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(process.argv[2] ?? resolve(import.meta.dirname, '..'));
const read = (rel) => readFileSync(resolve(root, rel), 'utf8');
const tokens = JSON.parse(read('tokens.json'));

// --- Stylesheet cascade ---------------------------------------------------

function parseRules(rel) {
  const css = read(rel).replace(/\/\*[\s\S]*?\*\//g, '');
  let screen = '';
  const rest = css.replace(/@media screen\s*\{((?:[^{}]*\{[^{}]*\})*)\s*\}/g, (_, inner) => {
    screen += inner;
    return '';
  });
  if (`${rest}${screen}`.includes('@')) throw new Error(`${rel}: only a plain @media screen block is allowed`);
  if (rest.includes('data-vl-scheme')) throw new Error(`${rel}: the dark scheme must sit inside @media screen`);

  const rules = [];
  for (const [, selector, body] of `${rest}${screen}`.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const vars = {};
    for (const [, name, value] of body.matchAll(/(--vl-[\w-]+)\s*:\s*([^;]+)/g)) vars[name] = value.trim();
    rules.push({ selectors: selector.split(',').map((s) => s.trim()), vars });
  }
  return rules;
}

const sheets = ['themes/sheet.css', 'themes/site.css', 'themes/dark.css'].flatMap(parseRules);

// The custom properties on an element with this theme and scheme.
function cascade(theme, dark) {
  const matched = [];
  for (const { selectors, vars } of sheets) {
    let weight = 0;
    for (const s of selectors) {
      if (s === ':root') {
        weight = Math.max(weight, 1);
        continue;
      }
      const attrs = [...s.matchAll(/\[data-vl-(theme|scheme)="(\w+)"\]/g)];
      if (!attrs.length || attrs.map((a) => a[0]).join('') !== s) throw new Error(`Unsupported selector: ${s}`);
      if (attrs.every(([, kind, v]) => (kind === 'theme' ? v === theme : dark && v === 'dark'))) {
        weight = Math.max(weight, attrs.length);
      }
    }
    if (weight) matched.push({ weight, vars });
  }
  matched.sort((a, b) => a.weight - b.weight);
  return Object.assign({}, ...matched.map((m) => m.vars));
}

function lookup(vars, name, seen) {
  const value = vars[name];
  if (value === undefined) throw new Error(`${name} is not defined`);
  seen?.add(name);
  const ref = /^var\((--vl-[\w-]+)\)$/.exec(value);
  return ref ? lookup(vars, ref[1], seen) : value;
}

// --- Colour ---------------------------------------------------------------

function parseColor(str) {
  const hex = /^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(str);
  if (hex) return [...hex.slice(1).map((h) => parseInt(h, 16)), 1];
  const m = /^rgba?\(([^)]+)\)$/.exec(str);
  if (!m) throw new Error(`Unsupported color: ${str}`);
  const parts = m[1].split(/[,\s/]+/).filter(Boolean).map(Number);
  return [parts[0], parts[1], parts[2], parts[3] ?? 1];
}

const over = (fg, bg) => [0, 1, 2].map((i) => fg[i] * fg[3] + bg[i] * (1 - fg[3])).concat(1);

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
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

// --- Gate 1: tokens.json against the theme files --------------------------

const mismatches = [];
const kebab = (s) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

// "0 2px 10px rgb(20 23 28 / 0.09)" and "0 2px 10px rgba(20, 23, 28, 0.09)" are the same value.
function normal(value) {
  const [, lengths, color] = /^(.*?)((?:#|rgb).*)$/.exec(value) ?? [];
  return color ? lengths + parseColor(color).join() : value;
}

const compared = new Set();
function agree(theme, vars, name, json) {
  const css = lookup(vars, name, compared);
  if (json === undefined || normal(css) !== normal(json)) {
    mismatches.push(`${theme}: ${name} is ${css} in the stylesheet, ${json} in tokens.json`);
  }
}

for (const theme of ['sheet', 'site', 'dark']) {
  const t = tokens.themes[theme];
  const vars = cascade(theme === 'dark' ? 'sheet' : theme, theme === 'dark');
  const ink = parseColor(t.ink).slice(0, 3).join(', ');
  for (const [key, value] of Object.entries(t)) {
    // Failure is ink under sheet, so dark's failure colour shows only under site.
    const from = theme === 'dark' && key === 'failure' ? cascade('site', true) : vars;
    if (typeof value === 'string') agree(theme, from, `--vl-${kebab(key)}`, value);
  }
  for (const [key, value] of Object.entries(t.washes)) agree(theme, vars, `--vl-wash-${key}`, value);
  for (const [step, alpha] of Object.entries(t.inkAlphas)) {
    agree(theme, vars, step === 'grid' ? '--vl-grid' : `--vl-ink-${step}`, `rgba(${ink}, ${alpha})`);
  }
}
const sheetVars = cascade('sheet', false);
for (const [key, value] of Object.entries(tokens.elevation)) agree('sheet', sheetVars, `--vl-shadow-${key}`, value);

// Every staged colour must have been compared, except those tokens.json does not carry.
const STYLESHEET_ONLY = /^--vl-(sheet|site|dark)-(grid-(minor|major)|scrim)$|^--vl-(site|dark)-shadow-/;
const staged = new Set(sheets.flatMap(({ vars }) => Object.keys(vars)).filter((n) => /^--vl-(sheet|site|dark)-/.test(n)));
for (const name of staged) {
  if (!compared.has(name) && !STYLESHEET_ONLY.test(name)) mismatches.push(`${name} has no value in tokens.json`);
}

// --- Gate 2: contrast -----------------------------------------------------

const checks = [];
function check(label, fg, bg, min) {
  const ratio = contrast(over(fg, bg), bg);
  checks.push({ label, ratio, min, pass: ratio >= min });
}

const TEXT = ['ink', 'ink-80', 'ink-70', 'structure', 'caution', 'normal', 'failure', 'path', 'path-caught'];
const LINES = ['frame', 'ink-55', 'state-rule', 'focus'];
const WASHES = ['wash-neutral', 'wash-structure', 'wash-caution', 'wash-normal'];

for (const [name, theme, dark] of [
  ['sheet', 'sheet', false],
  ['site', 'site', false],
  ['dark sheet', 'sheet', true],
  ['dark site', 'site', true],
]) {
  const vars = cascade(theme, dark);
  const color = (role) => parseColor(lookup(vars, `--vl-${role}`));
  const paper = color('paper');
  const bg = (role) => over(color(role), paper);
  const on = (fg, surface, min) => check(`${name}: ${fg} on ${surface}`, color(fg), bg(surface), min);

  if (dark) {
    // One solid colour per surface, so each pair below holds wherever it is used.
    for (const surface of ['ground', 'paper', 'surface', 'paper-tech', ...WASHES]) {
      if (color(surface)[3] !== 1) mismatches.push(`${name}: --vl-${surface} must be a solid colour`);
      for (const fg of TEXT) on(fg, surface, 4.5);
      for (const line of LINES) on(line, surface, 3);
    }
    for (const wash of WASHES) {
      for (const surface of ['paper', 'surface']) on(wash, surface, 1.15);
    }
    if (contrast(color('frame'), paper) >= contrast(over(color('ink-70'), paper), paper)) {
      mismatches.push(`${name}: --vl-frame must be quieter than --vl-ink-70`);
    }
    for (const surface of ['paper', 'surface']) on('divider', surface, 1.5);
    if (contrast(color('divider'), paper) >= contrast(color('frame'), paper)) {
      mismatches.push(`${name}: --vl-divider must be quieter than --vl-frame`);
    }
  } else {
    for (const fg of TEXT) on(fg, 'paper', 4.5);
    for (const line of LINES) on(line, 'paper', 3);
    on('ink', 'wash-neutral', 4.5);
    on('ink-70', 'wash-neutral', 4.5);
  }

  for (const fg of ['syntax', 'tech-caution', 'tech-normal', 'tech-path', 'tech-path-caught']) on(fg, 'paper-tech', 4.5);
  on('deep-ink', 'deep', 4.5);
  on('deep-line', 'deep', 3);
  on('on-structure', 'structure', 4.5);
  on('paper', 'normal', 4.5);
  on('paper', 'caution', 4.5);
}

for (const c of checks) {
  console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.ratio.toFixed(2)}:1  (min ${c.min}:1)  ${c.label}`);
}
for (const m of mismatches) console.error(`MISMATCH  ${m}`);

const failed = checks.filter((c) => !c.pass).length;
if (failed || mismatches.length) {
  console.error(`\n${failed} contrast check(s) failed, ${mismatches.length} theme rule(s) broken.`);
  process.exit(1);
}
console.log(`\nAll ${checks.length} contrast checks passed; ${staged.size} staged values checked against tokens.json.`);
