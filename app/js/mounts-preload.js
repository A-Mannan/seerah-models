/* Preload the decided mounts. The asset base resolves from this script's own
   URL (…/app/js/mounts-preload.js → …/app/assets/models/) so the generated
   routes (/badr/ etc.) fetch the same files as the /app pages. */
var __mountBase = (document.currentScript && document.currentScript.src)
  ? document.currentScript.src.replace(/\/js\/mounts-preload\.js(?:\?.*)?$/, '/assets/models/')
  : 'assets/models/';
window.__mountsReady = (window.MOUNTS && MOUNTS.preload) ? MOUNTS.preload({ horse: { url: __mountBase + 'horse.glb', sha256: 'bb335c5e0a0c56808fd56934c3e73e71414bfda2d48dc29cff1a9182e0db2473' }, camel: { url: __mountBase + 'camel.glb', sha256: '3aab2b44c86a228b2d8ad7fe75170735e133fd828cb3e6615b2e0a9949d4282b' } }) : Promise.resolve({ ok: false });
