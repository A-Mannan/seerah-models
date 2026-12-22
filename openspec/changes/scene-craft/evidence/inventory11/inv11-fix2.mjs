// inv11 targeted fixes (1.1 remaining items):
// 1) Umm Ma'bad goats + vessels/mat closes with the stations2 measured mat cameras
//    (original and -r cameras missed/occluded the subjects; see inventory11-review.md).
// 2) Dedicated Makkah house-variant close crops: the four instanced lane-house kinds
//    (Khandamah lane rows, makkah.js planTown) plus one great house, both viewports.
// Shot format follows inv11-supplement.mjs: p/l = [x, z, heightAboveGround].
// Originals are kept; new plates use the -r2 suffix and rows go to inv11-fix2.json.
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

// Stations2 measured mat cameras (evidence/hijrah-stations/stations2-capture.json):
// umm-mat      desk p[-256.2,5.5,54.4]  l[-261.6,3.54,46.4]  (eye 2.0)
// umm-mat-close     p[-257.6,4.8,53.8]  l[-261.4,3.74,47.5]  (eye 1.35)
// Converted to [x, z, heightAboveGround] per supplement convention.
const UMM_SHOTS = [
  { route: 'hijrah', id: 'goats-umm-close-r2', phase: 4, frac: 0.25, p: [-256.2, 54.4, 2.0], l: [-261.6, 46.4, 0.3],
    subject: 'RECAPTURE2 (-r2): live goats at Umm Maʿbad mat group, stations2 measured SE mat camera (HIJ-019)',
    spatialRelation: 'goats at mat-group east edge (TENT+1.9..2.6, +0.6..2.6); tent cloth west behind mat; camera SE of mat looking NW',
    builder: 'hijrah.js:1826-1828 goatAt in mat group; stations2 umm-mat camera' },
  { route: 'hijrah', id: 'umm-vessels-close-r2', phase: 4, frac: 0.25, p: [-257.6, 53.8, 1.35], l: [-261.4, 47.5, 0.48],
    subject: 'RECAPTURE2 (-r2): Umm Maʿbad mat, vessel, bowl, skin set, stations2 measured close camera (HIJ-019)',
    spatialRelation: 'mat/vessel set on ground SE of tent entrance; fire tripod NW of mat; goats at mat east edge; camera SE close looking NW',
    builder: 'hijrah.js:1800-1825 mat/vessels; stations2 umm-mat-close camera' }
];
// Khandamah lane houses (makkah.js planTown): laneZ rows z=-60 (i=0) and z=-73 (i=1).
// i=0 z=-60: (16.5,kind0,ry-90) (24.5,kind2) (0.5,kind1) (-8,kind3,ry+90)
// i=1 z=-73: (16.5,kind1) (24.5,kind3) (0.5->6.5 road-mouth shift,kind2) (-8,kind0)
const HOUSE_SHOTS = [
  { route: 'makkah', id: 'house-kind0-lane', phase: 0, frac: 0.5, p: [5.5, -60, 2.2], l: [16.5, -60, 1.6],
    subject: 'house variant kind 0 (lane house, Khandamah lane west row east side)',
    spatialRelation: 'kind0 house east side of Khandamah lane at (16.5,-60) facing west into lane; lane ribbon between rows; kind1/3 houses opposite across lane',
    builder: 'makkah.js:1033-1045 planTown laneZ; :957-1027 houseGeo(0)' },
  { route: 'makkah', id: 'house-kind1-lane', phase: 0, frac: 0.5, p: [5.5, -73, 2.2], l: [16.5, -73, 1.6],
    subject: 'house variant kind 1 (lane house, Khandamah lane)',
    spatialRelation: 'kind1 house east side of lane at (16.5,-73) facing west; neighbouring kind0/kind2 forms across and along lane',
    builder: 'makkah.js:1033-1045 planTown; :957-1027 houseGeo(1)' },
  { route: 'makkah', id: 'house-kind2-lane', phase: 0, frac: 0.5, p: [14.5, -73, 2.2], l: [6.5, -73, 1.6],
    subject: 'house variant kind 2 (lane house, road-mouth shifted to x=6.5)',
    spatialRelation: 'kind2 house west side of lane at (6.5,-73) facing east (road-mouth shift applied); camera in lane looking west',
    builder: 'makkah.js:1037-1042 planTown (kind2, x shift); :957-1027 houseGeo(2)' },
  { route: 'makkah', id: 'house-kind3-lane', phase: 0, frac: 0.5, p: [13.5, -60, 2.2], l: [24.5, -60, 1.6],
    subject: 'house variant kind 3 (lane house, largest plan)',
    spatialRelation: 'kind3 house east side of lane at (24.5,-60) facing west, behind kind0 row; lane and opposite row in foreground',
    builder: 'makkah.js:1033-1045 planTown; :957-1027 houseGeo(3)' },
  { route: 'makkah', id: 'house-great', phase: 0, frac: 0.5, p: [-64, 16, 2.6], l: [-78, 16, 2.8],
    subject: 'great house (head-taller town house) at (-78,16)',
    spatialRelation: 'great house west side of town ring; camera east of it looking west; lane houses and ring road around',
    builder: 'makkah.js:1109 greatHouse; :1987 greatHouse(-78,16,12,9,6.4,1)' }
];

const JOBS = [
  { route: 'hijrah', view: { id: 'desk', width: 1440, height: 900, mobile: false }, close: UMM_SHOTS },
  { route: 'hijrah', view: { id: 'phone', width: 390, height: 844, mobile: true }, close: UMM_SHOTS },
  { route: 'makkah', view: { id: 'desk', width: 1440, height: 900, mobile: false }, close: HOUSE_SHOTS },
  { route: 'makkah', view: { id: 'phone', width: 390, height: 844, mobile: true }, close: HOUSE_SHOTS }
];

const report = { generatedAt: new Date().toISOString(), note: 'inv11 targeted fixes: umm -r2 recaptures (stations2 cameras) + makkah house-variant closes. Supplements inv11-phases.json/inv11-supplement.json; originals kept.', jobs: [] };
async function flush() { await writeFile(join(OUT, 'inv11-fix2.json'), JSON.stringify(report, null, 2) + '\n'); }
async function shoot(page, file, quality) {
  try { await page.screenshot({ path: join(OUT, file), format: 'jpeg', quality }); }
  catch (e) { console.log('screenshot retry', file, String(e.message || e).slice(0, 120)); await sleep(3000); await page.screenshot({ path: join(OUT, file), format: 'jpeg', quality }); }
}
async function runJob(job) {
  const { route, view } = job;
  let browser = null;
  const jobReport = { route, view: view.id, attempts: 0, closeRows: [], failed: false };
  report.jobs.push(jobReport);
  for (let attempt = 1; attempt <= 2; attempt++) {
    jobReport.attempts = attempt;
    try {
      browser = await Browser.launch({ width: 1440, height: 900 });
      const page = await browser.newPage({ width: view.width, height: view.height, dsf: 1, mobile: view.mobile });
      const ev = (expr, ms) => page.eval(expr, undefined, ms || 60000);
      try {
        await page.goto(`${base}/app/${pageOf(route)}.html`, { timeoutMs: 120000, settleMs: 3000 });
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
          return {
            phaseInfo: BATTLE.phaseInfo(BATTLE.frac()), globalFraction: BATTLE.frac(), camera: BATTLE.camInfo(),
            render: BATTLE.info(), sceneStats: BATTLE.sceneStats(),
            errorBanner: banner ? { hidden: banner.hidden, display: getComputedStyle(banner).display, text: banner.textContent.trim() } : null,
            horizontalOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1
          };
        })()`;
        for (const shot of job.close) {
          const before = (page.consoleErrors || []).length;
          const cam = await ev(`(() => {
            const s = ${JSON.stringify(shot)};
            BATTLE.pause(); BATTLE.seek(BATTLE.director.fracOf(s.phase, s.frac));
            const p = [s.p[0], BATTLE.groundAt(s.p[0], s.p[1]) + s.p[2], s.p[1]];
            const l = [s.l[0], BATTLE.groundAt(s.l[0], s.l[1]) + s.l[2], s.l[1]];
            BATTLE.setCam(p, l); return { p: p, l: l };
          })()`, 90000);
          await sleep(800);
          const data = await ev(dataExpr, 90000);
          const filename = `inv11-close-${route}-${shot.id}-${view.id}.jpg`;
          await shoot(page, filename, 90);
          jobReport.closeRows.push({
            kind: 'close-crop (fix2)', route, shotId: shot.id, focalSubject: shot.subject, spatialRelation: shot.spatialRelation,
            actionTiming: `paused seek at phase index ${shot.phase} local t=${shot.frac}`,
            builder: shot.builder, cameraKind: 'setCam ground-relative',
            requestedCam: { pSpec: shot.p, lSpec: shot.l }, appliedCam: cam,
            viewport: { id: view.id, width: view.width, height: view.height, dsf: 1, mobile: view.mobile },
            plate: `inventory11/${filename}`, sha256: sha(await readFile(join(OUT, filename))),
            ...data, consoleErrorsNew: (page.consoleErrors || []).slice(before), consoleErrorsCumulative: [...(page.consoleErrors || [])]
          });
          await flush();
          console.log('fix2 close', route, view.id, shot.id);
        }
      } finally { await page.close().catch(() => {}); }
      return;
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
  for (const job of JOBS) { await runJob(job); const jr = report.jobs.at(-1); console.log('JOB DONE', jr.route, jr.view, 'close', jr.closeRows.length, 'failed', jr.failed); }
} finally { server.close(); }
await flush();
console.log('FIX2 DONE');
