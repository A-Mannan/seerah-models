// Supplement to inv11-capture.mjs: Ḥunayn (both views, after two main-run CDP
// screenshot timeouts), Masjid phone view (main run stalled on that page load),
// and -r recaptures of five close crops whose first cameras missed the subject.
// Fresh browser per view, one retry per view, screenshot retried once per shot.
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
const pageOf = (r) => r === 'badr' ? 'index' : r;

const META = {
  hunayn: { builder: 'app/js/hunayn.js STATION:43 wells:219,716 standards:542-543,564,718 Awtas:568 Jirānah:716-718; engine.js props',
    phases: [
      ['valley, two hosts, narrowing ground', 'valley floor; enemy ahead; slopes both sides'],
      ['column moves up by night', 'column on floor; pass behind; enemy beyond'],
      ['enemy slopes, spring, archers, arrows (ambush)', 'camera low in narrows facing slopes; station behind lens'],
      ['white mule, white standard, hundred answering', 'mule/standard at station; line behind; enemy beyond'],
      ['rout, Awtas, force at tents', 'field left; Awtas tents/cairn right; pursuit across'],
      ['walled Ṭāʾif height, siege camp', 'Ṭāʾif on crown; wall/rope; siege camp at foot'],
      ['Jirānah depot: herds, bales, leather tent, standard', 'depot ground south; pens/herds; camp behind'],
      ['column returns north', 'column on road; depot/camp behind; pass ahead']] },
  masjid: { builder: 'app/js/masjid.js ERAS:145-167 buildEra:896 SHOTS.present:1794-1803',
    phases: [
      ['mud-brick enclosure, north qibla bay, doors, palm columns, households', 'north qibla wall/roofed bays; courtyard; chamber/households east'],
      ['qibla turns; south wall becomes qibla, north door opens', 'two roofed bays around court; south door bricked; north door open'],
      ['7 AH westward/northward growth; courtyard arcade', 'enlarged court; arcade; earlier footprint traced'],
      ['60x70 plan, six doors, pebble floor (ʿUmar)', 'east chambers held; court enlarged; six doors'],
      ['dressed stone, teak roof, maqsura, figures (ʿUthmān)', 'stone walls; colonnade; maqsura; east chambers held'],
      ['four corner minarets, arcade, concave miḥrāb (Umayyad)', '90x100 plan; four towers; court arcade; chamber closed'],
      ['north wall +30m; minarets at new north corners (ʿAbbāsid)', 'long north extension; new corner towers; court south'],
      ['dome over chamber; Qaitbay minbar; figures', 'chamber dome east; roof field; minarets at corners'],
      ['170 lead domes, five minarets, green dome (Ottoman)', 'lead field over halls; green dome east; five minarets'],
      ['124x132 plan, four tall minarets, green dome (first Saudi)', 'enlarged white enclosure; four towers; green dome'],
      ['210x162 plan, ten minarets, plaza, umbrellas, sliding domes, city (present)', 'whole mosque first shot; green dome/chamber second']] }
};

const HUNAYN_CLOSE = [
  { id: 'std-white-ansar', phase: 3, frac: 0.5, p: [21, -23, 2.4], l: [12.5, -31.5, 1.9], subject: 'white standard + Anṣār standard at station', builder: 'hunayn.js:542-543 standard(8.5,-33.5)/(16.5,-29.5)' },
  { id: 'std-malik', phase: 2, frac: 0.5, p: [15, 33, 2.4], l: [6, 42, 2.1], subject: 'banner of Mālik ibn ʿAwf (reported)', builder: 'hunayn.js:564 standard(6,42)' },
  { id: 'std-jiranah', phase: 6, frac: 0.5, p: [-7, -147, 2.4], l: [-16, -156, 1.9], subject: 'standard at Jirānah depot', builder: 'hunayn.js:718 standard(-16,-156)' },
  { id: 'tents-awtas', phase: 4, frac: 0.5, p: [102, -7, 2.6], l: [112, 2, 1.0], subject: 'Awtas camp ridge tents', builder: 'hunayn.js:576 awtas tents ridgeTent' },
  { id: 'well-jiranah', phase: 6, frac: 0.5, p: [21, -169, 2.4], l: [12, -178, 0.9], subject: 'Jirānah depot well', builder: 'hunayn.js:716 props.well(12,-178,true)' },
  { id: 'well-taif', phase: 5, frac: 0.5, p: [143, 149, 2.6], l: [152, 158, 1.0], subject: 'Ṭāʾif well', builder: 'hunayn.js:219 props.well(152,158,true)' },
  { id: 'palms', phase: 0, frac: 0.3, p: [-62, -188, 2.4], l: [-76, -200, 3.2], subject: 'Ḥunayn palm grove south', builder: 'hunayn.js:152 palmGrove(-76,-200,30,24,20)' },
  { id: 'depot-clutter', phase: 6, frac: 0.5, p: [3, -141, 2.2], l: [-6, -150, 0.5], subject: 'Jirānah depot clutter/stores (jar proxy)', builder: 'hunayn.js:717 campClutter(-6,-150); engine.js:1211' }
];
const MASJID_CLOSE = [
  { id: 'present-wide-authored', phase: 10, frac: 0.23, authored: true, subject: 'present era authored wide shot (whole mosque, plaza, umbrellas, city)', builder: 'masjid.js:1794-1799 SHOTS.present[0]' },
  { id: 'present-dome-authored', phase: 10, frac: 0.73, authored: true, subject: 'present era authored green-dome shot from outside wall', builder: 'masjid.js:1800-1803 SHOTS.present[1]' }
];
// Revised cameras for shots whose first framing missed the subject (originals kept).
const RECAPTURES = [
  { route: 'hijrah', id: 'goats-thawr-close-r', phase: 1, frac: 0.35, p: [108, 357, 1.3], l: [115, 352, 0.5], subject: 'RECAPTURE (-r): live goatAt flock below Thawr, lower/closer than first attempt', builder: 'hijrah.js:1383 goatAt, :1414' },
  { route: 'hijrah', id: 'goats-umm-close-r', phase: 4, frac: 0.5, p: [-254, 42, 1.7], l: [-259.2, 48.2, 0.5], subject: 'RECAPTURE (-r): live goats at Umm Maʿbad mat group from SE (first angle hid goats behind tent cloth)', builder: 'hijrah.js:1826-1828' },
  { route: 'hijrah', id: 'umm-vessels-close-r', phase: 4, frac: 0.5, p: [-255, 40, 1.8], l: [-261.4, 46.8, 0.3], subject: 'RECAPTURE (-r): Umm Maʿbad mat/vessel/bowl/skin from SE low', builder: 'hijrah.js:1800-1825' },
  { route: 'mutah', id: 'well-village-r', phase: 0, frac: 0.3, p: [92, -4, 5.5], l: [100, 13, 1.0], subject: 'RECAPTURE (-r): village well from higher SW (first camera was inside tell slope, blank frame)', builder: 'mutah.js:296 props.well(100,13,true)' },
  { route: 'khaybar', id: 'std-fortflags-r', phase: 3, frac: 0.6, p: [82, 48, 10.0], l: [94, 66, 8.0], subject: 'RECAPTURE (-r): al-Qamūṣ keep top from above SSW (first framing did not legibly show gate/keep flags)', builder: 'khaybar.js:393-418 gateFlag/whiteFlag' }
];

const JOBS = [
  { route: 'hijrah', view: { id: 'desk', width: 1440, height: 900, mobile: false }, phases: false, close: RECAPTURES.filter(s => s.route === 'hijrah') },
  { route: 'hijrah', view: { id: 'phone', width: 390, height: 844, mobile: true }, phases: false, close: RECAPTURES.filter(s => s.route === 'hijrah') },
  { route: 'mutah', view: { id: 'desk', width: 1440, height: 900, mobile: false }, phases: false, close: RECAPTURES.filter(s => s.route === 'mutah') },
  { route: 'mutah', view: { id: 'phone', width: 390, height: 844, mobile: true }, phases: false, close: RECAPTURES.filter(s => s.route === 'mutah') },
  { route: 'khaybar', view: { id: 'desk', width: 1440, height: 900, mobile: false }, phases: false, close: RECAPTURES.filter(s => s.route === 'khaybar') },
  { route: 'khaybar', view: { id: 'phone', width: 390, height: 844, mobile: true }, phases: false, close: RECAPTURES.filter(s => s.route === 'khaybar') },
  { route: 'masjid', view: { id: 'phone', width: 390, height: 844, mobile: true }, phases: true, close: MASJID_CLOSE },
  { route: 'hunayn', view: { id: 'desk', width: 1440, height: 900, mobile: false }, phases: true, close: HUNAYN_CLOSE },
  { route: 'hunayn', view: { id: 'phone', width: 390, height: 844, mobile: true }, phases: true, close: HUNAYN_CLOSE }
];

const report = { generatedAt: new Date().toISOString(), note: 'Supplement: Ḥunayn both views + Masjid phone + five -r recaptures. Rows here supplement inv11-phases.json.', jobs: [] };
async function flush() { await writeFile(join(OUT, 'inv11-supplement.json'), JSON.stringify(report, null, 2) + '\n'); }

async function shoot(page, file, quality) {
  try { await page.screenshot({ path: join(OUT, file), format: 'jpeg', quality }); }
  catch (e) { console.log('screenshot retry', file, String(e.message || e).slice(0, 120)); await sleep(3000); await page.screenshot({ path: join(OUT, file), format: 'jpeg', quality }); }
}

async function runJob(job) {
  const { route, view } = job;
  const meta = META[route] || {};
  let browser = null;
  const jobReport = { route, view: view.id, attempts: 0, phaseRows: [], closeRows: [], failed: false };
  report.jobs.push(jobReport);
  for (let attempt = 1; attempt <= 2; attempt++) {
    jobReport.attempts = attempt;
    try {
      browser = await Browser.launch({ width: 1440, height: 900 });
      const page = await browser.newPage({ width: view.width, height: view.height, dsf: 1, mobile: view.mobile });
      const ev = (expr, ms) => page.eval(expr, undefined, ms || 60000);
      try {
        await page.goto(`${base}/app/${pageOf(route)}.html`, { timeoutMs: 120000, settleMs: route === 'hunayn' ? 5000 : 2500 });
        let boot = null;
        for (let i = 0; i < 60 && !boot; i++) {
          try { boot = await ev(`window.BATTLE ? { phases: BATTLE.phases, total: BATTLE.total } : null`, 30000); } catch { boot = null; }
          if (!boot) await sleep(1000);
        }
        if (!boot) throw new Error(`BATTLE did not boot: ${route}/${view.id}`);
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
        if (job.phases) {
          for (let i = 0; i < boot.phases.length; i++) {
            const ph = boot.phases[i];
            const before = (page.consoleErrors || []).length;
            await ev(`BATTLE.pause(); BATTLE.seek(BATTLE.director.fracOf(${i}, 0.5)); BATTLE.snapCam(null);`);
            await sleep(route === 'masjid' ? 5800 : 700);
            const data = await ev(dataExpr, 90000);
            const filename = `inv11-${route}-${String(i + 1).padStart(2, '0')}-${ph.id}-t50-${view.id}.jpg`;
            await shoot(page, filename, 88);
            const fm = ((meta.phases || [])[i] || []);
            jobReport.phaseRows.push({
              kind: 'phase-midpoint (supplement)', route, phaseIndex: i, phaseId: ph.id, phaseName: ph.name, phaseDuration: ph.dur, phaseT: 0.5,
              focalSubject: fm[0] || null, spatialRelation: fm[1] || null,
              actionTiming: `paused seek at local t=0.5 of ${ph.dur}s phase '${ph.name}'`,
              builder: meta.builder || null, cameraKind: 'authored (snapCam)',
              viewport: { id: view.id, width: view.width, height: view.height, dsf: 1, mobile: view.mobile },
              plate: `inventory11/${filename}`, sha256: sha(await readFile(join(OUT, filename))),
              ...data, consoleErrorsNew: (page.consoleErrors || []).slice(before), consoleErrorsCumulative: [...(page.consoleErrors || [])]
            });
            await flush();
            console.log('supp phase', route, view.id, i + 1, ph.id);
          }
        }
        for (const shot of job.close) {
          const before = (page.consoleErrors || []).length;
          const cam = await ev(`(() => {
            const s = ${JSON.stringify(shot)};
            BATTLE.pause(); BATTLE.seek(BATTLE.director.fracOf(s.phase, s.frac));
            if (s.authored) { BATTLE.snapCam(null); return { authored: true }; }
            const p = [s.p[0], BATTLE.groundAt(s.p[0], s.p[1]) + s.p[2], s.p[1]];
            const l = [s.l[0], BATTLE.groundAt(s.l[0], s.l[1]) + s.l[2], s.l[1]];
            BATTLE.setCam(p, l); return { p: p, l: l };
          })()`, 90000);
          await sleep(route === 'masjid' ? 3000 : 650);
          const data = await ev(dataExpr, 90000);
          const filename = `inv11-close-${route}-${shot.id}-${view.id}.jpg`;
          await shoot(page, filename, 90);
          jobReport.closeRows.push({
            kind: 'close-crop (supplement)', route, shotId: shot.id, focalSubject: shot.subject,
            actionTiming: `paused seek at phase index ${shot.phase} local t=${shot.frac}`,
            builder: shot.builder, cameraKind: shot.authored ? 'authored (snapCam)' : 'setCam ground-relative',
            requestedCam: shot.authored ? null : { pSpec: shot.p, lSpec: shot.l }, appliedCam: cam,
            viewport: { id: view.id, width: view.width, height: view.height, dsf: 1, mobile: view.mobile },
            plate: `inventory11/${filename}`, sha256: sha(await readFile(join(OUT, filename))),
            ...data, consoleErrorsNew: (page.consoleErrors || []).slice(before), consoleErrorsCumulative: [...(page.consoleErrors || [])]
          });
          await flush();
          console.log('supp close', route, view.id, shot.id);
        }
      } finally {
        await page.close().catch(() => {});
      }
      return; // success
    } catch (e) {
      jobReport.error = String(e && e.message || e).slice(0, 400);
      console.log('job failed', route, view.id, 'attempt', attempt, jobReport.error);
      await sleep(2000);
    } finally {
      if (browser) await browser.close().catch(() => {});
      browser = null;
    }
    jobReport.failed = attempt === 2;
  }
  await flush();
}

try {
  for (const job of JOBS) {
    await runJob(job);
    const jr = report.jobs.at(-1);
    console.log('JOB DONE', jr.route, jr.view, 'phases', jr.phaseRows.length, 'close', jr.closeRows.length, 'failed', jr.failed);
  }
} finally {
  server.close();
}
await flush();
console.log('SUPPLEMENT DONE');
