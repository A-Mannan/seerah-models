#!/usr/bin/env node
/* Lock the eight fields that are not being rebuilt yet.
   Each locked page is a small, honest notice instead of a half-working field:
   no scene scripts load at all, so nothing can throw in the console and the
   page opens in a fraction of a second. Badr stays untouched.
   Run: node scripts/lock-pages.mjs   (then node scripts/build-routes.mjs) */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const FIELDS = [
  { key: 'hijrah', file: 'hijrah', year: '1 AH', en: 'Hijrah', ur: 'ہجرت', ar: 'الهجرة', place: 'the migration' },
  { key: 'uhud', file: 'uhud', year: '3 AH', en: 'Uhud', ur: 'اُحد', ar: 'أُحد', place: 'the battle' },
  { key: 'khandaq', file: 'khandaq', year: '5 AH', en: 'Khandaq', ur: 'خندق', ar: 'الخندق', place: 'the battle' },
  { key: 'khaybar', file: 'khaybar', year: '7 AH', en: 'Khaybar', ur: 'خیبر', ar: 'خيبر', place: 'the battle' },
  { key: 'mutah', file: 'mutah', year: '8 AH', en: 'Muʿtah', ur: 'مؤتہ', ar: 'مؤتة', place: 'the battle' },
  { key: 'makkah', file: 'makkah', year: '8 AH', en: 'Makkah', ur: 'مکہ', ar: 'مكة', place: 'the opening' },
  { key: 'hunayn', file: 'hunayn', year: '8 AH', en: 'Ḥunayn', ur: 'حنین', ar: 'حنين', place: 'the battle' },
  { key: 'masjid', file: 'masjid', year: '1 AH – today', en: 'Masjid an-Nabawī', ur: 'مسجد نبوی', ar: 'المسجد النبوي', place: 'fourteen centuries' }
];

const page = (f) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
<meta name="theme-color" content="#d9d8d1">
<meta name="color-scheme" content="light">
<title>${f.en} · The Seerah Atlas</title>
<meta name="robots" content="noindex">
<meta name="description" content="${f.en} is not open yet. The field reopens after its rebuild is finished and verified.">
<link rel="icon" href="../assets/landing/favicon.svg" type="image/svg+xml">
<link rel="preload" href="../assets/landing/fonts/cormorant.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="../assets/landing/fonts/archivo.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="../assets/landing/fonts/fonts.css">
<link rel="stylesheet" href="css/style.css?v=20261222i">
<style>
  .lock-body { overflow: auto; background: var(--page); }
  .lock-body .bar { position: relative; }
  .lock-main {
    min-height: calc(100vh - var(--bar-h)); min-height: calc(100dvh - var(--bar-h));
    display: grid; place-content: center; justify-items: center;
    padding: 48px var(--edge) 72px; text-align: center;
  }
  .lock-year {
    font: 500 12px/1 var(--sans); letter-spacing: 0.18em; text-transform: uppercase;
    color: var(--brass-ink);
  }
  .lock-name {
    font: 500 clamp(56px, 11vw, 104px)/0.94 var(--serif); letter-spacing: -0.02em;
    margin: 10px 0 4px; color: var(--ink);
  }
  .lock-ar {
    font: 400 clamp(20px, 3vw, 26px)/1.4 var(--arabic); color: var(--ink-3);
  }
  .lock-rule { width: min(420px, 74vw); height: 1px; background: var(--rule); margin: 26px 0 22px; }
  .lock-icon { width: 34px; height: 40px; color: var(--ink-3); margin: 2px 0 6px; }
  .lock-cta {
    display: inline-flex; align-items: center; gap: 10px;
    margin-top: 26px; padding: 13px 22px;
    border: 1px solid var(--ink); color: var(--ink);
    font: 500 12px/1 var(--sans); letter-spacing: 0.14em; text-transform: uppercase;
    text-decoration: none; background: transparent;
    transition: background 160ms var(--ease), color 160ms var(--ease);
  }
  .lock-cta:hover, .lock-cta:focus-visible { background: var(--ink); color: var(--page); }
  .lock-cta svg { width: 22px; height: 12px; }
  @media (max-width: 520px) {
    .lock-main { padding-top: 34px; }
  }
</style>
</head>
<body class="lock-body" data-locked="${f.key}">

<header class="bar">
  <h1 class="brand">
    <a class="brand-link" href="../index.html" aria-label="The Seerah Atlas, all fields">
      <svg class="mark" viewBox="0 0 20 22" aria-hidden="true" focusable="false"><rect x="8.6" y="1" width="1.8" height="20" fill="currentColor"/><rect x="10.4" y="3" width="8.6" height="6" fill="currentColor"/></svg>
      <span class="brand-name">${f.en} <em>· ${f.place}</em></span>
    </a>
  </h1>
  <nav class="bar-tools" aria-label="Fields">
    <a class="tool" href="../badr/index.html">Badr · open</a>
    <a class="tool" href="../kaaba/index.html">Kaaba · open</a>
  </nav>
</header>

<main class="lock-main">
  <p class="lock-year">${f.year}</p>
  <h2 class="lock-name">${f.en}</h2>
  <p class="lock-ar" lang="ar" dir="rtl">${f.ar}</p>
  <div class="lock-rule" role="presentation"></div>
  <svg class="lock-icon" viewBox="0 0 24 28" aria-hidden="true" focusable="false"><path d="M7 12V8.5a5 5 0 0 1 10 0V12" fill="none" stroke="currentColor" stroke-width="2"/><rect x="4" y="12" width="16" height="13" rx="2" fill="currentColor"/></svg>
  <a class="lock-cta" href="../badr/index.html">
    <span>open Badr</span>
    <svg viewBox="0 0 26 14" aria-hidden="true" focusable="false"><path d="M0 7h23M17 1l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>
  </a>
</main>

</body>
</html>
`;

let n = 0;
for (const f of FIELDS) {
  const dest = path.join(root, 'app', f.file + '.html');
  fs.writeFileSync(dest, page(f));
  n++;
  console.log('locked', path.relative(root, dest));
}
console.log(n + ' locked pages written · run scripts/build-routes.mjs next');
