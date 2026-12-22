// Quick check: world positions of Umm Ma'bad goats/vessels in the PUBLIC hijrah scene.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Browser, sleep } from '../../../../../.agents/skills/design-taste-frontend/scripts/lib/cdp.mjs';
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..', '..', '..', '..');
const MIME = { html: 'text/html', css: 'text/css', js: 'text/javascript', json: 'application/json', jpg: 'image/jpeg', glb: 'model/gltf-binary', mp3: 'audio/mpeg', woff2: 'font/woff2' };
const server = createServer(async (req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  const file = pathname.endsWith('/') ? pathname + 'index.html' : pathname;
  try { const body = await readFile(join(ROOT, file)); res.writeHead(200, { 'Content-Type': MIME[file.split('.').pop()] || 'application/octet-stream' }).end(body); }
  catch { res.writeHead(404).end('nf'); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await Browser.launch({ width: 1440, height: 900 });
try {
  const page = await browser.newPage({ width: 1440, height: 900, dsf: 1, mobile: false });
  await page.goto(`${base}/app/hijrah.html`, { timeoutMs: 120000, settleMs: 3000 });
  let boot = null;
  for (let i = 0; i < 60 && !boot; i++) { boot = await page.eval('window.BATTLE ? Object.keys(BATTLE) : null', undefined, 30000).catch(() => null); if (!boot) await sleep(1000); }
  console.log('BATTLE keys', boot);
  const out = await page.eval(`(()=>{
    BATTLE.pause(); BATTLE.seek(BATTLE.director.fracOf(4,0.25));
    // find scene via renderer dom parent traversal: THREE scene stored on canvas? Use BATTLE.scene if present, else search globals
    let scene = BATTLE.scene || (BATTLE.director && BATTLE.director.scene) || null;
    if(!scene){
      // canvas parent: renderer created in engine boot; try document canvas __webgl?
      scene = null;
    }
    const info={hasScene:!!scene, keys:Object.keys(BATTLE)};
    if(scene){
      const hits=[];
      scene.traverse(o=>{
        if(o.isMesh && o.material && o.material.color){
          const c=o.material.color.getHex();
          if(c===0x7d7059 || c===0xe6ddc6 || c===0xd9cfb6 || c===0x6b4f36){
            o.updateWorldMatrix(true,true);
            const p=new THREE.Vector3(); o.getWorldPosition(p);
            hits.push({color:c.toString(16),pos:p.toArray().map(v=>Math.round(v*100)/100),scale:o.scale.toArray().map(v=>Math.round(v*100)/100),parentPos:o.parent?o.parent.position.toArray():null});
          }
        }
      });
      info.hits=hits;
      info.groundAtTent = BATTLE.groundAt ? BATTLE.groundAt(-261.4,46.4) : null;
      info.groundAt19 = BATTLE.groundAt ? BATTLE.groundAt(1.9,1.6) : null;
    }
    return info;
  })()`, undefined, 90000);
  console.log(JSON.stringify(out, null, 1));
} finally { await browser.close(); server.close(); }
