// Targeted fix (inventory11 review): ONLY the 11 missing Ḥunayn desktop rows
// (phases taif/spoils/return + 8 close crops). Per-shot fresh browser so one
// CDP timeout cannot abort the remaining shots. Same naming/viewport/dataExpr
// as inv11-supplement.mjs; close rows gain spatialRelation from phase META.
import { createServer } from 'node:http';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { Browser, sleep } from '../../../../../.agents/skills/design-taste-frontend/scripts/lib/cdp.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..', '..', '..', '..');
const OUT = HERE;
await mkdir(OUT, { recursive: true });
const sha = (buf) => createHash('sha256').update(buf).digest('hex');
const MIME = { html: 'text/html', css: 'text/css', js: 'text/javascript', json: 'application/json', png: 'image/png', webp: 'image/webp', jpg: 'image/jpeg', jpeg: 'image/jpeg', svg: 'image/svg+xml', woff2: 'font/woff2', mp3: 'audio/mpeg', ogg: 'audio/ogg', glb: 'model/gltf-binary', stl: 'model/stl' };
const server = createServer(async (req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  const file = pathname.endsWith('/') ? pathname + 'index.html' : pathname;
  try {
    const body = await readFile(join(ROOT, file));
    res.writeHead(200, { 'Content-Type': MIME[file.split('.').pop()] || 'application/octet-stream', 'Cache-Control': 'no-store' }).end(body);
  } catch { res.writeHead(404).end('not found'); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;

const META_PHASES = [
  ['valley, two hosts, narrowing ground', 'valley floor; enemy ahead; slopes both sides'],
  ['column moves up by night', 'column on floor; pass behind; enemy beyond'],
  ['enemy slopes, spring, archers, arrows (ambush)', 'camera low in narrows facing slopes; station behind lens'],
  ['white mule, white standard, hundred answering', 'mule/standard at station; line behind; enemy beyond'],
  ['rout, Awtas, force at tents', 'field left; Awtas tents/cairn right; pursuit across'],
  ['walled Ṭāʾif height, siege camp', 'Ṭāʾif on crown; wall/rope; siege camp at foot'],
  ['Jirānah depot: herds, bales, leather tent, standard', 'depot ground south; pens/herds; camp behind'],
  ['column returns north', 'column on road; depot/camp behind; pass ahead']];
const BUILDER = 'app/js/hunayn.js STATION:43 wells:219,716 standards:542-543,564,718 Awtas:568 Jirānah:716-718; engine.js props';

const SHOTS = [
  { kind: 'phase', phaseIndex: 5, phaseId: 'taif' },
  { kind: 'phase', phaseIndex: 6, phaseId: 'spoils' },
  { kind: 'phase', phaseIndex: 7, phaseId: 'return' },
  { kind: 'close', id: 'std-white-ansar', phase: 3, frac: 0.5, p: [21, -23, 2.4], l: [12.5, -31.5, 1.9], subject: 'white standard + Anṣār standard at station', builder: 'hunayn.js:542-543 standard(8.5,-33.5)/(16.5,-29.5)' },
  { kind: 'close', id: 'std-malik', phase: 2, frac: 0.5, p: [15, 33, 2.4], l: [6, 42, 2.1], subject: 'banner of Mālik ibn ʿAwf (reported)', builder: 'hunayn.js:564 standard(6,42)' },
  { kind: 'close', id: 'std-jiranah', phase: 6, frac: 0.5, p: [-7, -147, 2.4], l: [-16, -156, 1.9], subject: 'standard at Jirānah depot', builder: 'hunayn.js:718 standard(-16,-156)' },
  { kind: 'close', id: 'tents-awtas', phase: 4, frac: 0.5, p: [102, -7, 2.6], l: [112, 2, 1.0], subject: 'Awtas camp ridge tents', builder: 'hunayn.js:576 awtas tents ridgeTent' },
  { kind: 'close', id: 'well-jiranah', phase: 6, frac: 0.5, p: [21, -169, 2.4], l: [12, -178, 0.9], subject: 'Jirānah depot well', builder: 'hunayn.js:716 props.well(12,-178,true)' },
  { kind: 'close', id: 'well-taif', phase: 5, frac: 0.5, p: [143, 149, 2.6], l: [152, 158, 1.0], subject: 'Ṭāʾif well', builder: 'hunayn.js:219 props.well(152,158,true)' },
  { kind: 'close', id: 'palms', phase: 0, frac: 0.3, p: [-62, -188, 2.4], l: [-76, -200, 3.2], subject: 'Ḥunayn palm grove south', builder: 'hunayn.js:152 palmGrove(-76,-200,30,24,20)' },
  { kind: 'close', id: 'depot-clutter', phase: 6, frac: 0.5, p: [3, -141, 2.2], l: [-6, -150, 0.5], subject: 'Jirānah depot clutter/stores (jar proxy)', builder: 'hunayn.js:717 campClutter(-6,-150); engine.js:1211' }
];

const report = { generatedAt: new Date().toISOString(), note: 'Targeted deskfix: only missing Ḥunayn desk rows (3 phases + 8 closes), per-shot fresh browser. Supplements inv11-supplement.json hunayn desk failed job.', rows: [], failures: [] };
async function flush() { await writeFile(join(OUT, 'inv11-hunayn-deskfix.json'), JSON.stringify(report, null, 2) + '\n'); }
await flush();

async function shootOnce(shot) {
  let browser = null;
  try {
    browser = await Browser.launch({ width: 1440, height: 900 });
    const page = await browser.newPage({ width: 1440, height: 900, dsf: 1, mobile: false });
    const ev = (expr, ms) => page.eval(expr, undefined, ms || 120000);
    await page.goto(`${base}/app/hunayn.html`, { timeoutMs: 120000, settleMs: 5000 });
    let boot = null;
    for (let i = 0; i < 60 && !boot; i++) {
      try { boot = await ev(`window.BATTLE ? { phases: BATTLE.phases, total: BATTLE.total } : null`, 30000); } catch { boot = null; }
      if (!boot) await sleep(1000);
    }
    if (!boot) throw new Error('BATTLE did not boot: hunayn/desk');
    await ev(`BATTLE.pause(); if (BATTLE.director && BATTLE.director.setDrift) BATTLE.director.setDrift(false);
      var st = document.createElement('style'); st.id = 'inv11-hide-chrome';
      st.textContent = '.bar,.deck,.legend{display:none!important}'; document.head.appendChild(st); true;`);
    const dataExpr = `(() => {
      const banner = document.getElementById('errBanner');
      const labels = [...document.querySelectorAll('#labels .hud-label')].filter(el => {
        const s = getComputedStyle(el), r = el.getBoundingClientRect();
        return s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity || 1) > .01 && r.width && r.height;
      }).map(el => { const r = el.getBoundingClientRect(); return { text: el.textContent, rect: [r.x, r.y, r.width, r.height].map(v => +v.toFixed(1)) }; });
      return {
        phaseInfo: BATTLE.phaseInfo(BATTLE.frac()), globalFraction: BATTLE.frac(), camera: BATTLE.camInfo(),
        render: BATTLE.info(), sceneStats: BATTLE.sceneStats(),
        benchMassMs: BATTLE.benchMass ? BATTLE.benchMass(6) : null,
        labels,
        errorBanner: banner ? { hidden: banner.hidden, display: getComputedStyle(banner).display, text: banner.textContent.trim() } : null,
        horizontalOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
        chromeHidden: !![...document.querySelectorAll('.bar,.deck,.legend')].every(el => getComputedStyle(el).display === 'none')
      };
    })()`;
    const before = (page.consoleErrors || []).length;
    let filename, row;
    if (shot.kind === 'phase') {
      const ph = boot.phases[shot.phaseIndex];
      if (!ph || ph.id !== shot.phaseId) throw new Error(`phase mismatch index ${shot.phaseIndex}: ${ph && ph.id}`);
      await ev(`BATTLE.pause(); BATTLE.seek(BATTLE.director.fracOf(${shot.phaseIndex}, 0.5)); BATTLE.snapCam(null);`);
      await sleep(2000);
      const data = await ev(dataExpr);
      filename = `inv11-hunayn-${String(shot.phaseIndex + 1).padStart(2, '0')}-${ph.id}-t50-desk.jpg`;
      await page.screenshot({ path: join(OUT, filename), format: 'jpeg', quality: 88 });
      row = {
        kind: 'phase-midpoint (deskfix)', route: 'hunayn', phaseIndex: shot.phaseIndex, phaseId: ph.id, phaseName: ph.name, phaseDuration: ph.dur, phaseT: 0.5,
        focalSubject: META_PHASES[shot.phaseIndex][0], spatialRelation: META_PHASES[shot.phaseIndex][1],
        actionTiming: `paused seek at local t=0.5 of ${ph.dur}s phase '${ph.name}'`,
        builder: BUILDER, cameraKind: 'authored (snapCam)',
        viewport: { id: 'desk', width: 1440, height: 900, dsf: 1, mobile: false },
        plate: `inventory11/${filename}`, sha256: sha(await readFile(join(OUT, filename))),
        ...data, consoleErrorsNew: (page.consoleErrors || []).slice(before), consoleErrorsCumulative: [...(page.consoleErrors || [])]
      };
    } else {
      const cam = await ev(`(() => {
        const s = ${JSON.stringify(shot)};
        BATTLE.pause(); BATTLE.seek(BATTLE.director.fracOf(s.phase, s.frac));
        const p = [s.p[0], BATTLE.groundAt(s.p[0], s.p[1]) + s.p[2], s.p[1]];
        const l = [s.l[0], BATTLE.groundAt(s.l[0], s.l[1]) + s.l[2], s.l[1]];
        BATTLE.setCam(p, l); return { p: p, l: l };
      })()`);
      await sleep(2000);
      const data = await ev(dataExpr);
      filename = `inv11-close-hunayn-${shot.id}-desk.jpg`;
      await page.screenshot({ path: join(OUT, filename), format: 'jpeg', quality: 90 });
      row = {
        kind: 'close-crop (deskfix)', route: 'hunayn', shotId: shot.id, focalSubject: shot.subject,
        actionTiming: `paused seek at phase index ${shot.phase} local t=${shot.frac}`,
        spatialRelation: META_PHASES[shot.phase][1],
        builder: shot.builder, cameraKind: 'setCam ground-relative',
        requestedCam: { pSpec: shot.p, lSpec: shot.l }, appliedCam: cam,
        viewport: { id: 'desk', width: 1440, height: 900, dsf: 1, mobile: false },
        plate: `inventory11/${filename}`, sha256: sha(await readFile(join(OUT, filename))),
        ...data, consoleErrorsNew: (page.consoleErrors || []).slice(before), consoleErrorsCumulative: [...(page.consoleErrors || [])]
      };
    }
    await page.close().catch(() => {});
    return row;
  } finally {
    if (browser) await browser.close().catch(() => {});
  }
}

for (const shot of SHOTS) {
  const label = shot.kind === 'phase' ? `phase-${shot.phaseId}` : `close-${shot.id}`;
  let done = false, lastErr = null;
  for (let attempt = 1; attempt <= 2 && !done; attempt++) {
    try {
      const row = await shootOnce(shot);
      report.rows.push(row);
      await flush();
      console.log('DESKFIX DONE', label, 'attempt', attempt);
      done = true;
    } catch (e) {
      lastErr = String(e && e.message || e).slice(0, 400);
      console.log('DESKFIX FAIL', label, 'attempt', attempt, lastErr);
      await sleep(2000);
    }
  }
  if (!done) { report.failures.push({ shot: label, error: lastErr }); await flush(); }
}
server.close();
await flush();
console.log('DESKFIX COMPLETE rows', report.rows.length, 'failures', report.failures.length);
