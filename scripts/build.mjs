#!/usr/bin/env node
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const distDir = resolve(root, 'dist');
mkdirSync(distDir, { recursive: true });

const banner = [
  '/* ============================================================================',
  '   VELLUM DESIGN SYSTEM — GENERATED BUNDLE (DO NOT EDIT BY HAND)',
  '   Built from upstream modular sources by scripts/build.mjs.',
  '   ============================================================================ */',
  '',
].join('\n');

function concatFiles(relPaths) {
  return (
    banner +
    relPaths
      .map((rel) => `/* --- source: ${rel} --- */\n${readFileSync(resolve(root, rel), 'utf8').trim()}`)
      .join('\n\n') +
    '\n'
  );
}

const tokenFiles = [
  'tokens/core.css',
  'themes/sheet.css',
  'themes/site.css',
  'themes/dark.css',
];

const bundleFiles = [
  ...tokenFiles,
  'vellum.css',
  'tools.css',
];

const normalize = (s) => s.replaceAll('\r\n', '\n');

const tokensCss = normalize(concatFiles(tokenFiles));
const bundleCss = normalize(concatFiles(bundleFiles));
const behavioursJs = normalize(readFileSync(resolve(root, 'behaviours.js'), 'utf8'));

const outputs = [
  { name: 'dist/tokens.css', path: resolve(distDir, 'tokens.css'), content: tokensCss },
  { name: 'dist/vellum.bundle.css', path: resolve(distDir, 'vellum.bundle.css'), content: bundleCss },
  { name: 'dist/vellum.behaviours.js', path: resolve(distDir, 'vellum.behaviours.js'), content: behavioursJs },
];

const forbidden = [
  { label: 'http:// URL', pattern: /http:\/\//i },
  { label: 'https:// URL', pattern: /https:\/\//i },
  { label: 'file:// URL', pattern: /file:\/\//i },
  { label: 'data:image/svg+xml URI', pattern: /data:image\/svg\+xml/i },
  { label: 'CR byte', pattern: /\r/ },
];

for (const out of outputs) {
  for (const rule of forbidden) {
    if (rule.pattern.test(out.content)) {
      console.error(`CSP check failed: ${out.name} contains forbidden ${rule.label}`);
      process.exit(1);
    }
  }
  writeFileSync(out.path, out.content, 'utf8');
  console.log(`WROTE ${out.name} (${Buffer.byteLength(out.content, 'utf8')} bytes)`);
}
