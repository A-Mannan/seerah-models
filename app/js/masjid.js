/* Masjid an-Nabawī · the building across fourteen centuries — the mosque scene.
   One place, growing: each phase renders only the fabric that stood in its
   year, composed from the feature register in data/ledger/masjid.json. The
   first mosque faces north (Bayt al-Maqdis); the turning changes which wall is
   the qibla, never the rectangle. The chambers of the household stand as
   exterior volumes until the Umayyad rebuilding absorbs them; the burial
   chamber is a closed volume the camera approaches, holds and withdraws from.
   Every era is built from named parts (walls by side, roof, arcade, chamber…)
   baked one mesh each, so an era change moves only the parts whose geometry
   actually changed, and a teardown control lifts the roof, walls and arcades
   to read the plan. The Prophet ﷺ is never depicted; no figure has a face;
   there is no imam. Claims: data/ledger/masjid.json (MAS-001 … MAS-044). */
(function () {
  'use strict';
  var U = ENGINE.util;
  var easeIO = U.easeIO, clamp01 = U.clamp01, smoothN = U.smoothN, fbm = ENGINE.fbm;
  var ctx = ENGINE.boot({
    failText: 'The 3D model needs WebGL. The graded ledger in data/ledger/masjid.json carries every fact.',
    exposure: 0.87, linearFog: true, fogColor: 0xbfa179, fogNear: 240, fogFar: 760
  });
  if (!ctx) return;
  var canvas = ctx.canvas, labelBox = ctx.labelBox, reduce = ctx.reduce, MOBILE = ctx.MOBILE;
  var renderer = ctx.renderer, scene = ctx.scene, camera = ctx.camera;
  var merge = ENGINE.merge;

  /* ------------------------------ one dawn, fourteen centuries.
     The light starts low and gold over a small mud-brick enclosure and ends
     as clean morning over a marble hall. Nothing else in the model changes
     the sky: the building is the subject, the light only keeps pace. */
  var sky = ENGINE.sky(ctx, {
    zenith: 0x1e354c, horizon: 0xcf9159, skyCurve: 0.34,
    stars: 0, moon: false,
    hemiSky: 0x9fb0c2, hemiGround: 0x32281c, hemi: 0.26,
    sunColor: 0xffc287, sun: 1.12, sunPos: [180, 46, 64],
    shadowBounds: 90, shadowFar: 420,
    fillColor: 0x70839a, fill: 0.11, fillPos: [-120, 52, 90],
    rimColor: 0xffd7a8, rim: 0.18, rimPos: [24, 26, 140]
  });

  /* ------------------------------ the Madinah plain.
     Axes: +x east, +z north. The Kaʿbah lies south of Madinah, so the qibla
     is the south wall from 2 AH; before that the north wall faced
     Bayt al-Maqdis. The mosque stands on level ground; the ḥarrah rises as a
     low dark ring far out, never near the building. */
  function heightAt(x, z) {
    /* the mosque's plain is flat and wide: an apron of level ground large
       enough to hold the present footprint (210 x 162) and the ground the eye
       needs around it, with the dunes held off beyond it. A dune that crowds
       the wall buries a minaret base and reads as a cliff on the maquette. */
    var inner = 1 - smoothN(Math.max(Math.abs(x) / 250, Math.abs(z - 44) / 205), 0.88, 1.02);
    var h = (fbm(x * 0.012 + 2.7, z * 0.012 + 6.1, 3) - 0.5) * 2.4;
    h += smoothN(Math.hypot(x, z - 62), 300, 470) * (6 + 9 * fbm(x * 0.008 + 1, z * 0.008 + 4, 3));
    h += smoothN(Math.hypot(x - 24, z - 356), 210, 420) * (14 + 16 * fbm(x * 0.01 + 5, z * 0.01 + 2, 3));
    return h * (1 - 0.985 * inner);
  }

  var PAVE = new THREE.Color(0xa38a66);
  var DUST = new THREE.Color(0x87714f);
  var GRIT = new THREE.Color(0x6d5d43);
  var BASALT = new THREE.Color(0x3f3d39);
  function mixHex(a, b, t) {
    return new THREE.Color(a).lerp(new THREE.Color(b), t).getHex();
  }
  function colorAt(x, z, y, base) {
    var c = base.clone();
    var near = 1 - smoothN(Math.max(Math.abs(x) / 250, Math.abs(z - 44) / 205), 0.88, 1.12);
    c.lerp(PAVE, 0.46 * near);
    c.lerp(GRIT, (fbm(x * 0.06 + 3.4, z * 0.06 + 8.1, 3) - 0.5) * 0.30);
    c.lerp(DUST, (fbm(x * 0.02 + 7.2, z * 0.02 + 1.3, 2) - 0.5) * 0.28);
    if (y > 3.4) c.lerp(BASALT, smoothN(y, 4.2, 22) * 0.86);
    return c;
  }

  /* the plain stays matte under a polished mosque: the environment is
     available scene-wide, so the ground's response is dimmed at the source */
  var plain = ENGINE.ground(ctx, heightAt, {
    base: '#9a815d', repeat: 46, bumpScale: 0.12,
    sand: 0x937d5b, crest: 0xa48c66, trough: 0x736246, grit: 0x7c6a4e,
    size: 940, seg: 235, colorAt: colorAt,
    light: '#e8dcc2', dark: '#463b2b', scoreAlpha: 0.05
  });
  if (plain.ground && plain.ground.material) plain.ground.material.envMapIntensity = 0.1;
  if (plain.lid && plain.lid.material) plain.lid.material.envMapIntensity = 0.1;

  /* The oasis is built after the palette, below: the grove belongs to this
     scene's own material cache and stays at true palm scale. */

  /* ------------------------------ the register.
     Carried from data/ledger/masjid.json. The repo has no build step and the
     app must open from disk, so the register travels with the scene; the probe
     in .taste-skill/probe-masjid.mjs asserts id, date, era and grade are
     identical to the ledger. An element is rendered only when its introduction
     is at or before the phase's year, and an element with no date is never
     rendered. */
  var REGISTER = {
    'EL-court': { ah: 1, era: 1, render: 'from-era', grade: 'CERTAIN', ref: 'MAS-003' },
    'EL-north-qibla': { ah: 1, era: 1, render: 'from-era', grade: 'CERTAIN', ref: 'MAS-003' },
    'EL-north-bays': { ah: 1, era: 1, render: 'from-era', grade: 'CERTAIN', ref: 'MAS-003' },
    'EL-three-doors': { ah: 1, era: 1, render: 'from-era', grade: 'CERTAIN', ref: 'MAS-003' },
    'EL-adobe': { ah: 1, era: 1, render: 'from-era', grade: 'REPORTED', ref: 'MAS-004' },
    'EL-palm-columns': { ah: 1, era: 1, render: 'from-era', grade: 'REPORTED', ref: 'MAS-004' },
    'EL-frond-roof': { ah: 1, era: 1, render: 'from-era', grade: 'REPORTED', ref: 'MAS-004' },
    'EL-hujurat': { ah: 1, era: 1, render: 'from-era', grade: 'CERTAIN', ref: 'MAS-014', removed: 6 },
    'EL-south-qibla': { ah: 2, era: 2, render: 'from-era', grade: 'CERTAIN', ref: 'MAS-006' },
    'EL-north-door': { ah: 2, era: 2, render: 'from-era', grade: 'CERTAIN', ref: 'MAS-006' },
    'EL-palm-trunk': { ah: 1, era: 1, render: 'from-era', grade: 'REPORTED', ref: 'MAS-028' },
    'EL-prophet-minbar': { ah: null, era: null, render: 'hidden', grade: 'UNKNOWN', ref: 'MAS-028' },
    'EL-six-doors': { ah: 17, era: 4, render: 'from-era', grade: 'REPORTED', ref: 'MAS-009' },
    'EL-pebble-floor': { ah: 17, era: 4, render: 'from-era', grade: 'REPORTED', ref: 'MAS-009' },
    'EL-suffah': { ah: null, era: 2, render: 'from-era', grade: 'REPORTED', ref: 'MAS-039' },
    'EL-dressed-stone': { ah: 29, era: 5, render: 'from-era', grade: 'REPORTED', ref: 'MAS-011' },
    'EL-teak-roof': { ah: 29, era: 5, render: 'from-era', grade: 'REPORTED', ref: 'MAS-011' },
    'EL-maqsura': { ah: 29, era: 5, render: 'from-era', grade: 'REPORTED', ref: 'MAS-011' },
    'EL-concave-mihrab': { ah: 88, era: 6, render: 'from-era', grade: 'CERTAIN', ref: 'MAS-015' },
    'EL-first-minarets': { ah: 88, era: 6, render: 'from-era', grade: 'CERTAIN', ref: 'MAS-016' },
    'EL-marble-facing': { ah: 88, era: 6, render: 'from-era', grade: 'REPORTED', ref: 'MAS-017' },
    'EL-gilded-ceiling': { ah: 88, era: 6, render: 'from-era', grade: 'REPORTED', ref: 'MAS-017' },
    'EL-porticoes': { ah: 88, era: 6, render: 'from-era', grade: 'REPORTED', ref: 'MAS-017' },
    'EL-trapezoid': { ah: 88, era: 6, render: 'from-era', grade: 'REPORTED', ref: 'MAS-017' },
    'EL-wooden-dome': { ah: 678, era: 8, render: 'from-era', grade: 'CERTAIN', ref: 'MAS-020' },
    'EL-masonry-dome': { ah: 887, era: 8, render: 'from-era', grade: 'REPORTED', ref: 'MAS-022' },
    'EL-qaitbay-minbar': { ah: 888, era: 8, render: 'from-era', grade: 'REPORTED', ref: 'MAS-022' },
    'EL-current-dome': { ah: 1230, era: 9, render: 'from-era', grade: 'CERTAIN', ref: 'MAS-024' },
    'EL-green-paint': { ah: 1252, era: 9, render: 'from-era', grade: 'CERTAIN', ref: 'MAS-025' },
    'EL-ottoman-roof': { ah: 1265, era: 9, render: 'from-era', grade: 'REPORTED', ref: 'MAS-027' },
    'EL-five-minarets': { ah: 1265, era: 9, render: 'from-era', grade: 'REPORTED', ref: 'MAS-027' },
    'EL-four-minarets': { ah: 1372, era: 10, render: 'from-era', grade: 'REPORTED', ref: 'MAS-029' },
    'EL-piazza': { ah: 1393, era: 11, render: 'from-era', grade: 'REPORTED', ref: 'MAS-031' },
    'EL-umbrellas': { ah: 1406, era: 11, render: 'from-era', grade: 'REPORTED', ref: 'MAS-045' },
    /* the skyline stands in the present, not in the expansion's anchor year:
       era-gated like the ṣuffah, with no year asserted on screen (MAS-046) */
    'EL-city': { ah: null, era: 11, render: 'from-era', grade: 'REPORTED', ref: 'MAS-046' },
    'EL-sliding-domes': { ah: 1406, era: 11, render: 'from-era', grade: 'REPORTED', ref: 'MAS-032' },
    'EL-ten-minarets': { ah: 1406, era: 11, render: 'from-era', grade: 'REPORTED', ref: 'MAS-032' },
    'EL-marble-columns': { ah: 1406, era: 11, render: 'from-era', grade: 'REPORTED', ref: 'MAS-032' },
    'EL-crenellations': { ah: null, era: null, render: 'hidden', grade: 'UNKNOWN', ref: 'MAS-040' },
    'EL-chamber-interior': { ah: null, era: null, render: 'hidden', grade: 'UNKNOWN', ref: 'MAS-036' },
    'EL-abbasid-north': { ah: 161, era: 7, render: 'from-era', grade: 'REPORTED', ref: 'MAS-044' }
  };

  /* The spine, from the ledger's entries. Extents are the model's own massing:
     the ledger records the growth and the reported dimensions, refuses to
     average the incompatible areas, and says the figures are approximate. */
  var ERAS = [
    { i: 1, id: 'first', year: 1, span: '1 AH / 622', en: 'the first build', ur: 'پہلی تعمیر',
      patron: 'the Prophet (PBUH)', x0: -15.25, x1: 15.25, z0: -17.5, z1: 17.5, h: 2.6, qibla: 'n', rows: 0 },
    { i: 2, id: 'turning', year: 2, span: '2 AH / 624', en: 'the turning', ur: 'قبلہ کی تبدیلی',
      patron: 'the Prophet (PBUH)', x0: -15.25, x1: 15.25, z0: -17.5, z1: 17.5, h: 2.6, qibla: 's', rows: 0 },
    { i: 3, id: 'enlargement', year: 7, span: '7 AH / 628', en: 'the enlargement', ur: 'توسیع',
      patron: 'the Prophet (PBUH)', x0: -34.75, x1: 15.25, z0: -17.5, z1: 32.5, h: 3.2, qibla: 's', rows: 0 },
    { i: 4, id: 'umar', year: 17, span: '17 AH / 638', en: 'ʿUmar’s expansion', ur: 'عمر کی توسیع',
      patron: 'ʿUmar b. al-Khaṭṭāb (RA)', x0: -44.75, x1: 15.25, z0: -22.5, z1: 47.5, h: 3.6, qibla: 's', rows: 0 },
    { i: 5, id: 'uthman', year: 29, span: '29–30 AH / 649–650', en: 'ʿUthmān’s stone', ur: 'عثمان کا پتھر',
      patron: 'ʿUthmān b. ʿAffān (RA)', x0: -49.75, x1: 15.25, z0: -27.5, z1: 52.5, h: 6.0, qibla: 's', rows: 96 },
    { i: 6, id: 'umayyad', year: 88, span: '88–91 AH / 707–710', en: 'the Umayyad mosque', ur: 'اموی مسجد',
      patron: 'al-Walīd b. ʿAbd al-Malik', x0: -59.75, x1: 30.25, z0: -27.5, z1: 72.5, h: 12.0, qibla: 's', rows: 0 },
    { i: 7, id: 'abbasid', year: 165, span: '161–165 AH / 779–782', en: 'the ʿAbbāsid enlargement', ur: 'عباسی توسیع',
      patron: 'al-Mahdī', x0: -59.75, x1: 30.25, z0: -27.5, z1: 102.5, h: 12.0, qibla: 's', rows: 0 },
    { i: 8, id: 'dome', year: 888, span: '654–888 AH / 1256–1483', en: 'the dome', ur: 'گنبد',
      patron: 'Qalāwūn · Qaitbay', x0: -59.75, x1: 31.45, z0: -27.5, z1: 102.5, h: 11.0, qibla: 's', rows: 180 },
    { i: 9, id: 'ottoman', year: 1265, span: '1265–1277 AH / 1849–1860', en: 'the Ottoman mosque', ur: 'عثمانی مسجد',
      patron: 'Maḥmūd II · ʿAbd al-Majīd I', x0: -59.75, x1: 31.45, z0: -27.5, z1: 102.5, h: 11.0, qibla: 's', rows: 0 },
    { i: 10, id: 'saudi', year: 1372, span: '1372–1375 AH / 1952–1955', en: 'the first Saudi', ur: 'پہلی سعودی',
      patron: 'Saʿūd b. ʿAbd al-ʿAzīz', x0: -62, x1: 62, z0: -27.5, z1: 104.5, h: 18.0, qibla: 's', rows: 260 },
    { i: 11, id: 'present', year: 1406, span: '1406–1414 AH / 1985–1994', en: 'the present', ur: 'آج',
      patron: 'Fahd b. ʿAbd al-ʿAzīz', x0: -105, x1: 105, z0: -27.5, z1: 134.5, h: 24.0, qibla: 's', rows: 380 }
  ];

  var USED = {};
  ERAS.forEach(function (E) { USED[E.id] = []; });

  function avail(E, id) {
    var r = REGISTER[id];
    if (!r || r.render === 'hidden') return false;
    if (r.ah !== null) return r.ah <= E.year;
    return r.era !== null && r.era <= E.i;
  }
  function use(E, id) {
    if (!avail(E, id)) return false;
    if (USED[E.id].indexOf(id) < 0) USED[E.id].push(id);
    return true;
  }

  /* ------------------------------ the parts.
     The unit of change is a named block of fabric, not a whole building: each
     era is assembled from these, each baked one mesh per era, so an era
     change can leave a block standing, raise a block that appears, and sink
     a block that goes. The order is also the assembly order: floor first,
     dome last. */
  var PART_ORDER = ['floor', 'plaza', 'court', 'halls', 'trace', 'wall-s', 'wall-n', 'wall-w', 'wall-e',
    'arcade', 'chamber', 'hujurat', 'suffah', 'maqsura', 'minbar', 'palmtrunk',
    'figures', 'roof', 'dome', 'domefield', 'slide', 'minarets', 'umbrellas', 'city', 'misc'];
  /* teardown lifts: the cover comes highest, the walls a storey, the
     arcades a low lift; the plan — floors, courtyard, chamber enclosure,
     Rawḍah, ṣuffah, maqṣūra, minbar, palm trunk, figures — never moves */
  var LIFT = {
    'roof': 34, 'dome': 34, 'domefield': 34, 'slide': 34,
    'wall-s': 16, 'wall-n': 16, 'wall-w': 16, 'wall-e': 16,
    'arcade': 8
  };
  /* "unchanged" is measured, not declared: vertex count plus a strided sum
     of positions, weighted so a mirrored rebuild cannot pass as steady */
  function geoSig(geo) {
    var p = geo.attributes.position, n = p.count, s = 0;
    for (var i = 0; i < n; i += 3) s += p.getX(i) * 3 + p.getY(i) * 5 + p.getZ(i) * 7;
    return n + '|' + s.toFixed(4);
  }

  /* ------------------------------ the umbrellas.
     One instanced canopy mesh carries all eight: geometry is authored around
     a pole top, each instance is placed at its pole, and one scalar — the
     phase's morning — folds them and spreads them together. */
  var UMB = { inst: null, at: [], open: -1 };
  var UMBOPEN = 0;
  function umbrellasBuild(xs, zs) {
    UMB.at = [];
    xs.forEach(function (x) { zs.forEach(function (z) { UMB.at.push([x, z]); }); });
    var cg = new THREE.Group();
    var top = new THREE.Mesh(new THREE.ConeGeometry(8.6, 3.1, 8), lam(0xf1eee5));
    top.position.y = 1.55; cg.add(top);
    var rim = new THREE.Mesh(new THREE.TorusGeometry(8.6, 0.22, 6, 24), lam(0xc8a24e));
    rim.rotation.x = Math.PI / 2; rim.position.y = 0.06; cg.add(rim);
    var spine = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 3.6, 6), lam(0xcfc9ba));
    spine.position.y = 1.3; cg.add(spine);
    var baked = merge.bakeToMesh(cg, 0.85);
    baked.geometry.computeBoundingBox();
    var mat = new THREE.MeshStandardMaterial({
      vertexColors: true, roughness: 0.72, metalness: 0,
      envMapIntensity: 0.3, flatShading: true, side: THREE.DoubleSide
    });
    UMB.inst = new THREE.InstancedMesh(baked.geometry, mat, UMB.at.length);
    UMB.inst.castShadow = true;
    UMB.inst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    umbrellasApply(0);
  }
  var _umbM = new THREE.Matrix4(), _umbQ = new THREE.Quaternion(), _umbP = new THREE.Vector3(), _umbS = new THREE.Vector3();
  function umbrellasApply(open01) {
    if (!UMB.inst || Math.abs(open01 - UMB.open) < 0.001) return;
    UMB.open = open01;
    var e = easeIO(clamp01(open01));
    var s = 0.14 + 0.86 * e, sy = 0.30 + 0.70 * e, y = 20.9 - 5.5 * e;
    for (var i = 0; i < UMB.at.length; i++) {
      _umbP.set(UMB.at[i][0], y, UMB.at[i][1]);
      _umbS.set(s, sy, s);
      _umbM.compose(_umbP, _umbQ, _umbS);
      UMB.inst.setMatrixAt(i, _umbM);
    }
    UMB.inst.instanceMatrix.needsUpdate = true;
  }

  /* ------------------------------ the carved maquette palette.
     One Lambert cache; bakeToMesh folds every part into one vertex-coloured
     mesh per era, so materials here are just colour carriers. */
  var MATS = {};
  function lam(hex) {
    if (!MATS[hex]) {
      /* the bake feeds a StandardMaterial vertex colour, which is linear: a
         raw hex would be read as linear and every brown would wash to cream */
      var c = new THREE.Color(hex);
      c.convertSRGBToLinear();
      MATS[hex] = new THREE.MeshLambertMaterial({ color: c });
    }
    return MATS[hex];
  }
  function addBox(g, w, h, d, x, y, z, col, ry) {
    var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), lam(col));
    m.position.set(x, y, z);
    if (ry) m.rotation.y = ry;
    g.add(m);
    return m;
  }
  function addCyl(g, rt, rb, h, x, y, z, col, seg, rx, rz) {
    var m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg || 10), lam(col));
    m.position.set(x, y, z);
    if (rx) m.rotation.x = rx;
    if (rz) m.rotation.z = rz;
    g.add(m);
    return m;
  }

  /* a run of wall with door openings: lintels over the gaps, no crenellation
     (crenellated parapets are UNKNOWN in the ledger and are never rendered) */
  function wallRun(g, axis, at, a, b, h, t, col, doors) {
    var cursor = a;
    function seg(p, q) {
      if (q - p < 0.02) return;
      var mid = (p + q) / 2, w = q - p;
      if (axis === 'x') addBox(g, w, h, t, mid, h / 2, at, col);
      else addBox(g, t, h, w, at, h / 2, mid, col);
    }
    (doors || []).slice().sort(function (p, q) { return p.at - q.at; }).forEach(function (d) {
      var d0 = d.at - d.w / 2, d1 = d.at + d.w / 2;
      /* a door that does not sit wholly inside its wall is a drafting error,
         not a door: drop it rather than hang a lintel past the corner. */
      if (d0 < a || d1 > b) return;
      if (d0 > cursor) seg(cursor, d0);
      var lintelH = h - d.h;
      if (lintelH > 0.05) {
        if (axis === 'x') addBox(g, d.w, lintelH, t, d.at, d.h + lintelH / 2, at, col);
        else addBox(g, t, lintelH, d.w, at, d.h + lintelH / 2, d.at, col);
      }
      cursor = Math.max(cursor, d1);
    });
    if (cursor < b) seg(cursor, b);
  }

  /* door surrounds: the opening alone is a slot in a slab; a projecting frame
     with jambs, lintel and sill gives the facade scale and a shadow line,
     without inventing a window or an arch the ledger does not carry */
  function portalRun(g, axis, at, doors, off, top, col) {
    var jw = 0.62, pd = 0.30, lh = 0.52;
    (doors || []).forEach(function (d) {
      if (d.h + 0.85 > top) return;
      var fh = d.h + 0.34;
      if (axis === 'x') {
        addBox(g, jw, fh, pd, d.at - d.w / 2 - jw / 2, fh / 2, at + off, col);
        addBox(g, jw, fh, pd, d.at + d.w / 2 + jw / 2, fh / 2, at + off, col);
        addBox(g, d.w + jw * 2, lh, pd, d.at, fh + lh / 2, at + off, col);
        addBox(g, d.w + jw * 2, 0.16, pd + 0.12, d.at, 0.08, at + off, col);
      } else {
        addBox(g, pd, fh, jw, at + off, fh / 2, d.at - d.w / 2 - jw / 2, col);
        addBox(g, pd, fh, jw, at + off, fh / 2, d.at + d.w / 2 + jw / 2, col);
        addBox(g, pd, lh, d.w + jw * 2, at + off, fh + lh / 2, d.at, col);
        addBox(g, pd + 0.12, 0.16, d.w + jw * 2, at + off, 0.08, d.at, col);
      }
    });
  }

  /* the arch spandrel: a panel with a pointed opening, closed at the sill so
     the extruded shape stays a valid polygon with a hole */
  var ARCHS = {};
  function archGeo(w, h, depth) {
    var key = [w.toFixed(2), h.toFixed(2), depth.toFixed(2)].join('|');
    if (ARCHS[key]) return ARCHS[key];
    var s = new THREE.Shape();
    s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); s.closePath();
    var ow = w * 0.72, sill = 0.07, spring = h * 0.46, apex = h * 0.86;
    var hole = new THREE.Path();
    hole.moveTo(-ow / 2, sill);
    hole.lineTo(-ow / 2, spring);
    hole.quadraticCurveTo(-ow / 2, apex * 0.95, 0, apex);
    hole.quadraticCurveTo(ow / 2, apex * 0.95, ow / 2, spring);
    hole.lineTo(ow / 2, sill);
    hole.closePath();
    s.holes.push(hole);
    var geo = new THREE.ExtrudeGeometry(s, { depth: depth, bevelEnabled: false, curveSegments: 6 });
    geo.translate(0, 0, -depth / 2);
    ARCHS[key] = geo;
    return geo;
  }
  function archRow(g, axis, at, from, to, y, h, col, spacing) {
    var cells = Math.max(1, Math.round((to - from) / spacing));
    var w = (to - from) / cells;
    for (var i = 0; i < cells; i++) {
      var c = from + (i + 0.5) * w;
      var m = new THREE.Mesh(archGeo(w, h, 0.34), lam(col));
      if (axis === 'x') m.position.set(c, y, at);
      else { m.position.set(at, y, c); m.rotation.y = Math.PI / 2; }
      g.add(m);
    }
  }

  function domeAt(g, x, y, z, r, drumH, col, capCol, squash, fin) {
    var sq = squash || 1;
    if (drumH > 0.05) addCyl(g, r * 0.99, r, drumH, x, y + drumH / 2, z, col, 20);
    if (drumH > 0.05) addCyl(g, r * 1.05, r * 1.06, 0.22, x, y + 0.11, z, capCol || col, 20);
    /* the gilded band at the drum's base — the dome reads as dressed, not
       poured, and the gold carries the eye up to the crescent */
    if (fin === 'crescent') addCyl(g, r * 1.04, r * 1.04, 0.5, x, y + 0.55, z, 0xc3a35b, 20);
    var hemi = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), lam(col));
    hemi.position.set(x, y + drumH, z);
    hemi.scale.y = sq;
    g.add(hemi);
    if (fin === 'crescent') {
      /* the slight point the real dome carries, then the crescent */
      addCyl(g, 0.05, r * 0.30, r * 0.42, x, y + drumH + r * sq + r * 0.10, z, col, 8);
      crescentAt(g, x, y + drumH + r * sq + r * 0.52, z, r * 0.22);
    } else {
      /* the finial: a small ball on a short stem, never a mast */
      addCyl(g, 0.06, 0.10, 0.55, x, y + drumH + r * sq + 0.27, z, capCol || 0xa98545, 5);
      addCyl(g, 0.15, 0.15, 0.16, x, y + drumH + r * sq + 0.60, z, capCol || 0xa98545, 6);
    }
  }

  /* the shaft thickens with the tower: a 104 m minaret is not a scaled 52 m
     one with the same waist. k is a proportion, not a measurement. */
  function minaret(g, x, z, h, style, col, capCol) {
    var k = 0.85 + h / 190;
    var baseH = h * 0.15;
    addBox(g, 3.8 * k, baseH, 3.8 * k, x, baseH / 2, z, col);
    if (style === 'square') {
      addBox(g, 2.7 * k, h * 0.50, 2.7 * k, x, baseH + h * 0.25, z, col);
      addBox(g, 3.6 * k, 0.55, 3.6 * k, x, baseH + h * 0.51, z, capCol || col);
      addBox(g, 1.9 * k, h * 0.28, 1.9 * k, x, baseH + h * 0.665, z, col);
      domeAt(g, x, baseH + h * 0.80, z, 1.55 * k, 1.0, col, capCol || col);
    } else if (style === 'modern') {
      /* the standing towers: square foot and lower drum, a tapered shaft,
         two balconies with the green glass band, a lantern crown, a pyramid
         cap and the gold crescent. This is the silhouette every photograph
         of the mosque carries. */
      addBox(g, 4.6 * k, baseH, 4.6 * k, x, baseH / 2, z, col);
      addBox(g, 3.4 * k, h * 0.085, 3.4 * k, x, baseH + h * 0.0425, z, col);
      addBox(g, 3.9 * k, 0.5, 3.9 * k, x, baseH + h * 0.085, z, capCol || col);
      addCyl(g, 0.82 * k, 1.30 * k, h * 0.45, x, baseH + h * 0.085 + h * 0.225, z, col, 14);
      addCyl(g, 1.08 * k, 1.08 * k, h * 0.042, x, h * 0.585, z, 0x2c6b52, 14);
      addCyl(g, 1.78 * k, 1.60 * k, h * 0.032, x, h * 0.62, z, capCol || col, 14);
      addCyl(g, 0.64 * k, 0.88 * k, h * 0.135, x, h * 0.705, z, col, 12);
      addCyl(g, 0.84 * k, 0.84 * k, h * 0.032, x, h * 0.785, z, 0x2c6b52, 12);
      addCyl(g, 1.34 * k, 1.22 * k, h * 0.026, x, h * 0.815, z, capCol || col, 12);
      addBox(g, 1.6 * k, h * 0.055, 1.6 * k, x, h * 0.862, z, col);
      addBox(g, 2.0 * k, 0.42, 2.0 * k, x, h * 0.895, z, capCol || col);
      addCyl(g, 0.05, 1.1 * k, h * 0.052, x, h * 0.925, z, capCol || col, 4);
      crescentAt(g, x, h * 0.968, z, 0.55 * k);
    } else {
      addCyl(g, 1.02 * k, 1.50 * k, h * 0.41, x, h * 0.345, z, col, 16);
      addCyl(g, 2.10 * k, 2.10 * k, 0.36, x, h * 0.55, z, capCol || col, 16);
      addCyl(g, 0.84 * k, 1.02 * k, h * 0.20, x, h * 0.66, z, col, 14);
      addCyl(g, 1.72 * k, 1.72 * k, 0.30, x, h * 0.76, z, capCol || col, 14);
      addCyl(g, 0.68 * k, 0.84 * k, h * 0.11, x, h * 0.815, z, col, 14);
      addCyl(g, 0.06, 1.68 * k, h * 0.11, x, h * 0.915, z, 0x4c6656, 14);
      var fin = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 6), lam(0xc8a24e));
      fin.position.set(x, h * 0.978, z); g.add(fin);
    }
  }

  /* the crescent: a partial ring with its horns up, gold, reading against
     the sky from any angle the mosque is seen from */
  function crescentAt(g, x, y, z, r, ry) {
    var m = new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.2, 6, 14, Math.PI * 1.35), lam(0xd8b054));
    m.position.set(x, y, z);
    m.rotation.z = Math.PI * 0.82;
    if (ry) m.rotation.y = ry;
    g.add(m);
  }

  /* the King Fahd gate crown: a framed portal surmounted by a square
     pavilion, a pyramidal cap and a crescent — the facade line the modern
     mosque is known by. The main gate takes a bigger crown. */
  function pavilionRun(g, axis, at, doors, top, col, big) {
    (doors || []).forEach(function (d, di) {
      var w = (big && di === Math.floor((doors.length - 1) / 2)) ? d.w * 1.5 : d.w * 0.8;
      var base = top + 0.55;
      if (d.h + 1.6 > top) return;
      if (axis === 'x') {
        addBox(g, w * 0.72, 1.5, w * 0.72, d.at, base + 0.75, at, col);
        addCyl(g, 0.04, w * 0.52, 1.05, d.at, base + 2.0, at, col, 4);
        crescentAt(g, d.at, base + 2.85, at, 0.42);
      } else {
        addBox(g, w * 0.72, 1.5, w * 0.72, at, base + 0.75, d.at, col);
        addCyl(g, 0.04, w * 0.52, 1.05, at, base + 2.0, d.at, col, 4);
        crescentAt(g, at, base + 2.85, d.at, 0.42);
      }
    });
  }

  /* the roofed extents of each era: the qibla hall, porticoes and the courtyards
     left open between them */
  function roofsFor(E) {
    var W = E.x0, X = E.x1, S = E.z0, N = E.z1;
    if (E.i === 1) return [[W, X, 6.5, N]];
    if (E.i === 2) return [[W, X, 9, N], [W, X, S, -9]];
    if (E.i === 3) return [[W, X, 22.5, N], [W, X, S, -3.5]];
    if (E.i === 4) return [[W, X, 37.5, N], [W, X, S, -2], [W, -34.75, S, N]];
    if (E.i === 5) return [[W, X, 42.5, N], [W, X, S, -3], [W, -39.75, S, N], [9.25, X, S, N]];
    if (E.i === 6) return [[W, X, S, 4.5], [W, X, 62.5, N], [W, -49.75, 4.5, 62.5], [20.25, X, 4.5, 62.5]];
    if (E.i === 7 || E.i === 8 || E.i === 9) {
      /* the ʿAbbāsid northward addition, 72.5 → 102.5, as its own roof bay;
         the Umayyad bays keep their own extents so nothing overlaps */
      return [[W, X, S, 4.5], [W, X, 62.5, 72.5], [W, -49.75, 4.5, 62.5], [20.25, X, 4.5, 62.5], [W, X, 72.5, N]];
    }
    if (E.i === 10) {
      return [[W, X, S, 4.5], [W, -40, S, N], [40, X, S, N], [W, X, 74.5, N], [-40, -34, 4.5, 74.5], [34, 40, 4.5, 74.5]];
    }
    return [[W, X, S, 10], [W, -58, S, N], [58, X, S, N], [W, X, 92, N], [-58, -50, 10, 92], [50, 58, 10, 92]];
  }

  function doorsFor(E) {
    var W = E.x0, X = E.x1, S = E.z0, N = E.z1;
    var h = E.i <= 2 ? 2.1 : E.i <= 4 ? 2.6 : E.i === 5 ? 4.2 : E.i <= 9 ? 5.4 : 7.4;
    var out = { s: [], n: [], e: [], w: [] };
    if (E.i === 1) {
      out.s.push({ at: 0, w: 2.4, h: h });
      out.e.push({ at: 0, w: 2.2, h: h });
      out.w.push({ at: 0, w: 2.2, h: h });
      return out;
    }
    if (E.i <= 3) {
      out.n.push({ at: 0, w: 2.6, h: h });
      out.e.push({ at: 0, w: 2.2, h: h });
      out.w.push({ at: 0, w: 2.2, h: h });
      return out;
    }
    if (E.i <= 5) {
      out.n.push({ at: -9, w: 2.6, h: h }, { at: 9, w: 2.6, h: h });
      out.e.push({ at: -6, w: 2.4, h: h }, { at: 8, w: 2.4, h: h });
      out.w.push({ at: -8, w: 2.4, h: h }, { at: 8, w: 2.4, h: h });
      return out;
    }
    /* the pattern is spaced from the wall's own midpoint, never from the
       scene origin: the rectangle is not centred on 0, and a door placed off
       the end of its wall leaves its lintel hanging in the air. */
    var mx = (W + X) / 2, mz = (S + N) / 2;
    var dw = E.i >= 10 ? 4.4 : 3.4;
    var f = [0.62, 0.30, 0, -0.30, -0.62];
    f.forEach(function (k) {
      out.n.push({ at: mx + k * (X - W) / 2, w: dw, h: h });
      out.e.push({ at: mz + k * (N - S) / 2, w: dw, h: h });
      out.w.push({ at: mz + k * (N - S) / 2, w: dw, h: h });
      if (k !== 0) out.s.push({ at: mx + k * (X - W) / 2, w: dw, h: h });
    });
    return out;
  }

  function eraColours(E) {
    if (E.i <= 4) return { wall: 0x96744b, dark: 0x6b5132, roof: 0x6b5433, col: 0x54402a, floor: 0xa38c69, hall: 0xb09a74 };
    if (E.i === 5) return { wall: 0xb3a17e, dark: 0x847252, roof: 0x5a4530, col: 0x958463, floor: 0xbaa883, hall: 0xc2ae88 };
    if (E.i === 6) return { wall: 0xc0ae8c, dark: 0x8a7857, roof: 0x63523a, col: 0xac9874, floor: 0xc4b28d, hall: 0xcfbd97 };
    if (E.i === 7) return { wall: 0xbba985, dark: 0x877452, roof: 0x6b5a3f, col: 0xa89470, floor: 0xc2b08c, hall: 0xcdbb95 };
    if (E.i === 8) return { wall: 0xb6a582, dark: 0x81704f, roof: 0x786f5e, col: 0xa89470, floor: 0xbfad8a, hall: 0xcab891 };
    if (E.i === 9) return { wall: 0xb2a17d, dark: 0x7d6b4c, roof: 0x68747a, col: 0xa18d6a, floor: 0xbba985, hall: 0xc6b48e };
    if (E.i === 10) return { wall: 0xcabfa8, dark: 0x94886f, roof: 0x847c6c, col: 0xbcb094, floor: 0xcfc6b4, hall: 0xd8d0c0 };
    return { wall: 0xdad0ba, dark: 0xa3967d, roof: 0x757e7a, col: 0xd0c4ab, floor: 0xd8d0c2, hall: 0xded7c9 };
  }

  /* the chamber the camera never enters. Closed volume, no opening, no
     modelled interior; the keep-out stops the eye at the wall. */
  var CHAMBER = { x0: 15.25, x1: 19.75, z0: -14, z1: -6 };
  var CHAMBER_C = { x: 17.5, z: -10 };
  function chamberBox() {
    return { x0: CHAMBER.x0 - 0.2, x1: CHAMBER.x1 + 0.2, z0: CHAMBER.z0 - 0.2, z1: CHAMBER.z1 + 0.2, y0: -1, y1: 4.6 };
  }
  function domeBox() {
    return { x0: 10.4, x1: 24.6, z0: -17.2, z1: -2.6, y0: 10.2, y1: 42 };
  }

  function wallKeepOuts(E) {
    var t = E.i <= 4 ? 0.9 : E.i <= 9 ? 1.3 : 1.8;
    var h = E.h + 0.6;
    var W = E.x0 - t, X = E.x1 + t, S = E.z0 - t, N = E.z1 + t;
    return [
      { x0: W, x1: X, z0: E.z0 - t, z1: E.z0 + t / 2, y0: -1, y1: h },
      { x0: W, x1: X, z0: E.z1 - t / 2, z1: N, y0: -1, y1: h },
      { x0: E.x0 - t, x1: E.x0 + t / 2, z0: S, z1: N, y0: -1, y1: h },
      { x0: E.x1 - t / 2, x1: X, z0: S, z1: N, y0: -1, y1: h }
    ];
  }

  /* the earlier footprint, traced as a line on the floor: the model's own
     survey device, so growth reads across a cut rather than being asserted */
  function traceRect(g, r, col) {
    var y = 0.115;
    addBox(g, r.x1 - r.x0, 0.05, 0.42, (r.x0 + r.x1) / 2, y, r.z0, col);
    addBox(g, r.x1 - r.x0, 0.05, 0.42, (r.x0 + r.x1) / 2, y, r.z1, col);
    addBox(g, 0.42, 0.05, r.z1 - r.z0, r.x0, y, (r.z0 + r.z1) / 2, col);
    addBox(g, 0.42, 0.05, r.z1 - r.z0, r.x1, y, (r.z0 + r.z1) / 2, col);
  }

  /* a faceless row, standing, in three parts, facing the qibla; no leader */
  function rowsInto(g, E, area, nRows, cols, spacing) {
    var made = 0;
    for (var r = 0; r < nRows && made < E.rows; r++) {
      for (var c = 0; c < cols && made < E.rows; c++, made++) {
        var x = area.x0 + (c + 0.5) * spacing;
        var z = area.z1 - 2.4 - r * (spacing * 1.15);
        addCyl(g, 0.16, 0.21, 1.02, x, 0.51, z, 0x6d6354, 6);
        var head = new THREE.Mesh(new THREE.SphereGeometry(0.115, 6, 5), lam(0xb9ad97));
        head.position.set(x, 1.23, z * 1);
        head.position.z = z;
        g.add(head);
        addCyl(g, 0.13, 0.135, 0.10, x, 1.33, z, 0xc9bfa8, 6);
      }
    }
    return made;
  }

  /* ------------------------------ the courtyard of each era: the space the
     first mosque was built around, shrinking as the building grows. */
  function courtFor(E) {
    var W = E.x0, X = E.x1, S = E.z0, N = E.z1;
    if (E.i === 1) return { x0: W, x1: X, z0: S, z1: 6.5 };
    if (E.i === 2) return { x0: W, x1: X, z0: -9, z1: 9 };
    if (E.i === 3) return { x0: W, x1: X, z0: -3.5, z1: 22.5 };
    if (E.i === 4) return { x0: -34.75, x1: X, z0: -2, z1: 37.5 };
    if (E.i === 5) return { x0: -39.75, x1: 9.25, z0: -3, z1: 42.5 };
    if (E.i <= 9) return { x0: -49.75, x1: 20.25, z0: 4.5, z1: 62.5 };
    if (E.i === 10) return { x0: -34, x1: 34, z0: 4.5, z1: 74.5 };
    return { x0: -50, x1: 50, z0: 10, z1: 92 };
  }

  /* the chambers of the household: a row of exterior volumes along the east
     wall, no modelled interior, no opening. The southernmost room — the one
     the burial chamber stands in — is built as its own part, because the
     Umayyad rebuilding absorbs the row while the chamber room becomes the
     mosque's own fabric. */
  function hujuratRowInto(g, C) {
    var xL = 15.25, xR = 19.55;
    for (var z0 = -6; z0 < 14; z0 += 4) {
      addBox(g, xR - xL, 2.9, 3.75, (xL + xR) / 2, 1.45, z0 + 1.95, C.wall);
      addBox(g, xR - xL + 0.24, 0.34, 4.0, (xL + xR) / 2, 0.17, z0 + 1.95, C.dark);
      addBox(g, 0.10, 1.85, 0.9, xL + 0.02, 0.98, z0 + 1.95, 0x241d15);
      addBox(g, 0.10, 0.55, 0.55, xL + 0.02, 2.25, z0 + 1.95, 0x241d15);
      addBox(g, xR - xL + 0.16, 0.16, 3.95, (xL + xR) / 2, 2.94, z0 + 1.95, C.roof);
    }
  }
  function hujuratSouthInto(g, C) {
    var xL = 15.25, xR = 19.55;
    addBox(g, xR - xL, 2.9, 7.6, (xL + xR) / 2, 1.45, -10.2, C.wall);
    addBox(g, xR - xL + 0.24, 0.34, 7.85, (xL + xR) / 2, 0.17, -10.2, C.dark);
    addBox(g, 0.10, 1.85, 0.9, xL + 0.02, 0.98, -7.6, 0x241d15);
    addBox(g, xR - xL + 0.16, 0.16, 7.8, (xL + xR) / 2, 2.94, -10.2, C.roof);
  }

  /* the burial chamber: closed, marble-faced, no door. Three are buried within
     it; nothing inside it is modelled (MAS-034, MAS-036). */
  function burialChamber(g, C, E) {
    var cx = (CHAMBER.x0 + CHAMBER.x1) / 2, cz = (CHAMBER.z0 + CHAMBER.z1) / 2;
    var w = CHAMBER.x1 - CHAMBER.x0, d = CHAMBER.z1 - CHAMBER.z0;
    var mud = E.i <= 5, marble = E.i >= 9;
    var h = mud ? 2.9 : 3.7;
    /* the volume keeps the era's own fabric: mud brick in the first mosque,
       dressed stone after the Umayyad rebuild, marble only in the modern hall */
    addBox(g, w, h, d, cx, h / 2, cz, marble ? 0xd9cfb8 : C.wall);
    addBox(g, w + 0.24, 0.26, d + 0.24, cx, h + 0.13, cz, mud ? C.roof : marble ? 0xbcae94 : C.dark);
    addBox(g, w + 0.30, 0.50, d + 0.30, cx, 0.25, cz, C.dark);
    if (marble) {
      /* the enclosure screen: vertical bars and a rail, west of the chamber.
         It marks the presence and keeps the eye out; nothing inside is modelled. */
      addBox(g, 0.14, 2.9, d - 0.2, CHAMBER.x0 - 0.02, 1.45, cz, 0xc7b899);
      addBox(g, 0.16, 0.5, d - 0.3, CHAMBER.x0 - 0.05, 2.6, cz, 0x38564a);
      for (var bz = CHAMBER.z0 + 0.5; bz < CHAMBER.z1 - 0.3; bz += 0.58) {
        addBox(g, 0.07, 2.15, 0.07, CHAMBER.x0 - 0.42, 1.08, bz, 0x2e4a3f);
      }
      addBox(g, 0.16, 0.20, d - 0.3, CHAMBER.x0 - 0.42, 2.20, cz, 0xb9a97f);
      addBox(g, 0.16, 0.16, d - 0.3, CHAMBER.x0 - 0.42, 0.12, cz, 0xb9a97f);
      addBox(g, 0.18, 2.3, 0.18, CHAMBER.x0 - 0.42, 1.15, CHAMBER.z0 + 0.15, 0xb9a97f);
      addBox(g, 0.18, 2.3, 0.18, CHAMBER.x0 - 0.42, 1.15, CHAMBER.z1 - 0.15, 0xb9a97f);
    }
  }

  /* a date palm at true scale: trunk, crown, dead skirt. No props.palm here —
     the shared builder seats whole groves inside one scene, and this field
     needs its palms at seven metres, not an order of magnitude more. */
  function palmInto(g, x, z, h, lean, seed) {
    var y0 = heightAt(x, z);
    var trunk = 0x6a5940, ring = 0x574732, frond = 0x6b7d49, dead = 0x6b5836;
    var segs = 6;
    for (var s = 0; s < segs; s++) {
      var t = s / segs, t2 = (s + 1) / segs;
      var rx = x + lean * (t + 0.06) * (t + 0.06);
      addCyl(g, 0.17 - 0.10 * t2, 0.17 - 0.10 * t, h / segs * 1.02, rx, y0 + h / segs * (s + 0.5), z, s % 2 ? trunk : ring, 7);
    }
    var cx = x + lean, cy = y0 + h, cz = z;
    var core = new THREE.Mesh(new THREE.SphereGeometry(0.26, 7, 5), lam(0x5b6a3e));
    core.position.set(cx, cy, cz); g.add(core);
    var n = 9;
    for (var f = 0; f < n; f++) {
      var a = f / n * Math.PI * 2 + seed;
      var len = 2.2 + ((f * 7 + seed * 13) % 5) * 0.16;
      var lift = 0.50 + (f % 3) * 0.16;
      var piv = new THREE.Group();
      piv.position.set(cx, cy, cz);
      piv.rotation.y = a;
      var blade = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.03, len), lam(frond));
      blade.position.set(0, Math.sin(lift) * len * 0.5, Math.cos(lift) * len * 0.5);
      blade.rotation.x = -lift;
      piv.add(blade);
      var tip = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.02, len * 0.58), lam(frond));
      tip.position.set(0, Math.sin(lift) * len * 0.86 - 0.30, Math.cos(lift) * len * 0.86);
      tip.rotation.x = -(lift - 0.42);
      piv.add(tip);
      g.add(piv);
    }
    for (var d = 0; d < 4; d++) {
      var da = d / 4 * Math.PI * 2 + 0.5;
      var dblade = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.02, 1.4), lam(dead));
      dblade.position.set(cx + Math.cos(da) * 0.95, cy - 0.52, cz + Math.sin(da) * 0.95);
      dblade.rotation.x = -1.85; dblade.rotation.y = -da;
      g.add(dblade);
    }
  }

  var OASIS = [
    [-128, -68, 7.2, 1.1], [-112, -96, 6.4, 0.7], [-150, -40, 8.0, 1.4],
    [-138, 108, 6.8, 0.9], [-124, 146, 7.6, 1.2], [-70, 162, 6.2, 0.6],
    [118, -96, 7.0, -0.9], [142, -66, 6.5, -1.2], [96, -140, 7.8, -0.7],
    [154, 118, 7.2, -1.0], [128, 158, 6.6, -0.8], [178, 84, 7.4, -1.3],
    [72, 176, 6.9, 0.5], [34, 192, 7.5, 0.8], [-24, 188, 6.3, 0.4],
    [-160, 74, 7.0, 1.2], [-176, 30, 6.6, 0.9], [166, 22, 6.8, -1.1],
    [188, -24, 7.3, -0.9], [-60, -168, 7.9, 0.6], [40, -176, 6.4, 0.5],
    [-186, -96, 7.1, 1.0], [196, 168, 6.7, -1.2], [-152, 196, 6.9, 0.8]
  ];
  var palmRoot = new THREE.Group();
  OASIS.forEach(function (p, pi) { palmInto(palmRoot, p[0], p[1], p[2], p[3], pi * 0.37); });
  var palmMesh = merge.bakeToMesh(palmRoot, 0.95, 0.08);
  palmMesh.castShadow = true; palmMesh.receiveShadow = true;
  scene.add(palmMesh);

  /* ------------------------------ the light's finish.
     Soft shadow edges, a sun that blooms at dawn, and a few drifting
     clouds: the difference between a lit scene and a photographed one. */
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  function tuneShadow() {
    if (!sky.sun.shadow) return;
    sky.sun.shadow.bias = -0.0004;
    sky.sun.shadow.normalBias = 0.9;
  }
  tuneShadow();

  var sunGlow = (function () {
    var c = document.createElement('canvas'); c.width = c.height = 128;
    var g = c.getContext('2d');
    var gr = g.createRadialGradient(64, 64, 4, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,238,206,0.9)');
    gr.addColorStop(0.32, 'rgba(255,216,164,0.30)');
    gr.addColorStop(1, 'rgba(255,216,164,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    var s = new THREE.Sprite(new THREE.SpriteMaterial({
      map: new THREE.CanvasTexture(c),
      blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false
    }));
    s.scale.set(340, 340, 1);
    scene.add(s);
    return s;
  })();

  var CLOUDS = { at: [] };
  (function cloudsBuild() {
    var c = document.createElement('canvas'); c.width = 256; c.height = 128;
    var g = c.getContext('2d');
    for (var i = 0; i < 7; i++) {
      var x = 40 + Math.random() * 176, y = 40 + Math.random() * 48, r = 22 + Math.random() * 30;
      var gr = g.createRadialGradient(x, y, 2, x, y, r);
      gr.addColorStop(0, 'rgba(255,247,236,0.75)');
      gr.addColorStop(0.6, 'rgba(250,240,228,0.34)');
      gr.addColorStop(1, 'rgba(250,240,228,0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, 256, 128);
    }
    var tex = new THREE.CanvasTexture(c);
    var N = MOBILE ? 4 : 6;
    for (var k = 0; k < N; k++) {
      var m = new THREE.Sprite(new THREE.SpriteMaterial({
        map: tex, transparent: true, depthWrite: false, fog: false,
        opacity: 0.62 + Math.random() * 0.28,
        rotation: Math.random() * 0.4 - 0.2
      }));
      var sc = 240 + Math.random() * 320;
      m.scale.set(sc, sc * 0.4, 1);
      var cl = {
        m: m,
        x: (Math.random() - 0.5) * 1300,
        y: 150 + Math.random() * 130,
        z: (Math.random() - 0.5) * 1300,
        sp: 2.4 + Math.random() * 2.6
      };
      m.position.set(cl.x, cl.y, cl.z);
      CLOUDS.at.push(cl);
      scene.add(m);
    }
  })();
  function cloudsStep(dt) {
    for (var i = 0; i < CLOUDS.at.length; i++) {
      var cl = CLOUDS.at[i];
      cl.x += cl.sp * dt;
      if (cl.x > 780) cl.x = -780;
      cl.m.position.x = cl.x;
    }
  }
  function sunGlowStep() {
    sunGlow.position.set(sky.sun.position.x, sky.sun.position.y, sky.sun.position.z)
      .normalize().multiplyScalar(640);
    /* the low dawn sun blooms; the high noon sun burns clean */
    sunGlow.material.opacity = Math.max(0.25, 0.8 - (sky.sun.position.y / 160) * 0.55);
  }

  /* the precinct pavement: one joint grid, so the plain reads as built ground
     and not as a bright empty sheet */
  (function paving() {
    var g = new THREE.Group();
    for (var x = -156; x <= 156; x += 12) addBox(g, 0.12, 0.02, 268, x, 0.02, 56, 0x968669);
    for (var z = -58; z <= 190; z += 12) addBox(g, 312, 0.02, 0.12, 0, 0.02, z, 0x968669);
    var m = merge.bakeToMesh(g, 1);
    m.receiveShadow = true;
    scene.add(m);
  })();

  /* ------------------------------ the morning air.
     A painted dawn sky, run through PMREM once at boot: with an environment
     set, polished stone and gold answer the light. Reflectance is opt-in per
     part (bakeToMesh's third argument), so mud brick stays matte. */
  var ENV = (function () {
    var c = document.createElement('canvas'); c.width = 128; c.height = 256;
    var g = c.getContext('2d');
    var gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, '#87a9c6'); gr.addColorStop(0.5, '#ecdcb8');
    gr.addColorStop(0.58, '#d0a878'); gr.addColorStop(1, '#6e5a40');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 256);
    var sun = g.createRadialGradient(96, 54, 3, 96, 54, 30);
    sun.addColorStop(0, 'rgba(255,242,214,1)'); sun.addColorStop(1, 'rgba(255,242,214,0)');
    g.fillStyle = sun; g.fillRect(0, 0, 128, 256);
    var tex = new THREE.CanvasTexture(c);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    var pm = new THREE.PMREMGenerator(renderer);
    var rt = pm.fromEquirectangular(tex);
    pm.dispose(); tex.dispose();
    return rt.texture;
  })();
  scene.environment = ENV;

  /* marble grain: a few percent of contrast, blotches and faint veins — at
     facade scale anything stronger tiles visibly and drags the model back to
     toy. The same canvas doubles as a faint bump so raking light finds tooth. */
  var MARBLE = (function () {
    var c = document.createElement('canvas'); c.width = c.height = 256;
    var g = c.getContext('2d');
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 256);
    for (var i = 0; i < 1500; i++) {
      var v = 234 + Math.random() * 21;
      g.fillStyle = 'rgba(' + (v | 0) + ',' + (v | 0) + ',' + ((v - 4) | 0) + ',0.5)';
      g.fillRect(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 3, 1 + Math.random() * 3);
    }
    g.strokeStyle = 'rgba(146,150,156,0.15)';
    g.lineWidth = 1.1;
    for (var k = 0; k < 9; k++) {
      g.beginPath();
      var x = Math.random() * 256, y = Math.random() * 256;
      g.moveTo(x, y);
      for (var s = 0; s < 5; s++) {
        x += (Math.random() - 0.5) * 150; y += (Math.random() - 0.5) * 150;
        g.lineTo(x, y);
      }
      g.stroke();
    }
    var t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(2, 2);
    return t;
  })();

  /* the plaza paving: 512 px of slab grid with a two-tone checker and grout,
     one texture on one slab */
  var PAVING = (function () {
    var c = document.createElement('canvas'); c.width = c.height = 512;
    var g = c.getContext('2d');
    for (var r = 0; r < 4; r++) for (var q = 0; q < 4; q++) {
      g.fillStyle = (r + q) % 2 ? '#e9e4d8' : '#f1ece1';
      g.fillRect(q * 128, r * 128, 128, 128);
    }
    g.strokeStyle = 'rgba(120,112,98,0.55)';
    g.lineWidth = 3;
    for (var i = 0; i <= 4; i++) {
      g.beginPath(); g.moveTo(i * 128 + 1.5, 0); g.lineTo(i * 128 + 1.5, 512); g.stroke();
      g.beginPath(); g.moveTo(0, i * 128 + 1.5); g.lineTo(512, i * 128 + 1.5); g.stroke();
    }
    g.strokeStyle = 'rgba(158,148,124,0.5)';
    g.lineWidth = 1.2;
    for (var rr = 0; rr < 4; rr++) for (var qq = 0; qq < 4; qq++) {
      g.strokeRect(qq * 128 + 26, rr * 128 + 26, 76, 76);
    }
    var t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.encoding = THREE.sRGBEncoding;
    return t;
  })();

  /* modern fabric carries the grain and answers the environment; tiled gives
     the big plaza slab its own repeat so the grid keeps its scale */
  function modernMat(mesh, envInt, tiled) {
    mesh.material.envMapIntensity = envInt;
    var map = tiled ? MARBLE.clone() : MARBLE;
    if (tiled) { map.repeat.set(tiled, tiled); map.needsUpdate = true; }
    mesh.material.map = map;
    mesh.material.bumpMap = map;
    mesh.material.bumpScale = 0.03;
    mesh.material.needsUpdate = true;
    return mesh;
  }

  /* a low parapet on every roof, and a laid earth surface on the early ones:
     without it a roof deck seen from above reads as an open frame */
  function parapet(g, r, y, C, E) {
    var w = r[1] - r[0], d = r[3] - r[2];
    if (E.i <= 4) addBox(g, w - 0.2, 0.12, d - 0.2, (r[0] + r[1]) / 2, y + 0.40, (r[2] + r[3]) / 2, 0x7d6544);
    var pw = E.i <= 5 ? 0.5 : 0.4, ph = E.i <= 5 ? 0.52 : 0.66;
    var cy = y + ph / 2;
    addBox(g, w, ph, pw, (r[0] + r[1]) / 2, cy, r[2] + pw / 2, C.wall);
    addBox(g, w, ph, pw, (r[0] + r[1]) / 2, cy, r[3] - pw / 2, C.wall);
    addBox(g, pw, ph, d - pw * 2, r[0] + pw / 2, cy, (r[2] + r[3]) / 2, C.wall);
    addBox(g, pw, ph, d - pw * 2, r[1] - pw / 2, cy, (r[2] + r[3]) / 2, C.wall);
    addBox(g, w + 0.14, 0.10, pw + 0.14, (r[0] + r[1]) / 2, y + ph + 0.05, r[2] + pw / 2, C.dark);
    addBox(g, w + 0.14, 0.10, pw + 0.14, (r[0] + r[1]) / 2, y + ph + 0.05, r[3] - pw / 2, C.dark);
    addBox(g, pw + 0.14, 0.10, d - pw * 2, r[0] + pw / 2, y + ph + 0.05, (r[2] + r[3]) / 2, C.dark);
    addBox(g, pw + 0.14, 0.10, d - pw * 2, r[1] - pw / 2, y + ph + 0.05, (r[2] + r[3]) / 2, C.dark);
  }

  function buildEra(E) {
    var C = eraColours(E);
    var W = E.x0, X = E.x1, S = E.z0, N = E.z1, H = E.h;
    var t = E.i <= 4 ? 0.9 : E.i <= 9 ? 1.3 : 1.8;
    var doors = doorsFor(E), roofs = roofsFor(E), court = courtFor(E);
    /* one group per named part; sections point g at the part they build */
    var partGroups = {};
    PART_ORDER.forEach(function (n) { partGroups[n] = new THREE.Group(); });
    function PG(n) { return partGroups[n]; }
    function sideOf(at) {
      return at === S ? 'wall-s' : at === N ? 'wall-n' : at === W ? 'wall-w' : 'wall-e';
    }
    var g;
    var absorbG = null;

    /* floor and the traced footprints of every earlier era */
    g = PG('floor');
    addBox(g, X - W + 3.2, 0.10, N - S + 3.2, (W + X) / 2, 0.05, (S + N) / 2, C.floor);
    g = PG('trace');
    for (var k = 0; k < E.i - 1; k++) traceRect(g, ERAS[k], 0x8a7c64);

    /* the courtyard stays its own part — it is the space the first mosque was
       built around, and it survives era boundaries that move everything else.
       The roofed floors are a second part: they belong to the bays, and the
       bays are what the enlargements change. */
    use(E, 'EL-court');
    g = PG('court');
    addBox(g, court.x1 - court.x0, 0.06, court.z1 - court.z0, (court.x0 + court.x1) / 2, 0.085, (court.z0 + court.z1) / 2, C.floor);
    g = PG('halls');
    roofs.forEach(function (r) {
      addBox(g, r[1] - r[0], 0.10, r[3] - r[2], (r[0] + r[1]) / 2, 0.09, (r[2] + r[3]) / 2, C.hall);
    });

    /* the perimeter. The rectangle never rotates: the turning changes which
       wall carries the qibla, not the plan. */
    g = PG('wall-s'); wallRun(g, 'x', S, W, X, H, t, C.wall, doors.s);
    g = PG('wall-n'); wallRun(g, 'x', N, W, X, H, t, C.wall, doors.n);
    g = PG('wall-w'); wallRun(g, 'z', W, S, N, H, t, C.wall, doors.w);
    g = PG('wall-e'); wallRun(g, 'z', X, S, N, H, t, C.wall, doors.e);
    if (E.i >= 3) {
      var po = t / 2 + 0.15, pc = mixHex(C.wall, C.dark, 0.14);
      g = PG('wall-s'); portalRun(g, 'x', S, doors.s, -po, H, pc);
      g = PG('wall-n'); portalRun(g, 'x', N, doors.n, po, H, pc);
      g = PG('wall-w'); portalRun(g, 'z', W, doors.w, -po, H, pc);
      g = PG('wall-e'); portalRun(g, 'z', X, doors.e, po, H, pc);
      /* the King Fahd crown line: every modern gate carries a pavilion with
         a pyramidal cap and a crescent; the north gate, the main one, is
         crowned larger than the rest */
      if (E.i >= 10) {
        g = PG('wall-s'); pavilionRun(g, 'x', S, doors.s, H, C.wall, false);
        g = PG('wall-n'); pavilionRun(g, 'x', N, doors.n, H, C.wall, true);
        g = PG('wall-w'); pavilionRun(g, 'z', W, doors.w, H, C.wall, false);
        g = PG('wall-e'); pavilionRun(g, 'z', X, doors.e, H, C.wall, false);
      }
    }
    /* piers: the stone walls are not one poured sheet. A rhythm of shallow
       vertical strips gives the elevation joints and scale without inventing a
       window the ledger does not carry. Skips the door bays. */
    if (E.i >= 5) {
      var piers = [];
      function pierRun(axis, at, from, to, dset, off) {
        var step = 8.6;
        for (var p = from + step * 0.5; p < to - 3; p += step) {
          if (p < from + 3) continue;
          var clash = (dset || []).some(function (d) { return Math.abs(d.at - p) < d.w / 2 + 1.6; });
          if (clash) continue;
          piers.push([axis, at, p, off]);
        }
      }
      pierRun('x', S, W, X, doors.s, -t / 2 - 0.10);
      pierRun('x', N, W, X, doors.n, t / 2 + 0.10);
      pierRun('z', W, S, N, doors.w, -t / 2 - 0.10);
      pierRun('z', X, S, N, doors.e, t / 2 + 0.10);
      piers.forEach(function (p) {
        var hh = H - 0.5;
        var pw = E.i >= 10 ? 0.60 : 0.86, pd = E.i >= 10 ? 0.16 : 0.30;
        var pc = mixHex(C.wall, C.dark, E.i >= 10 ? 0.26 : 0.50);
        g = PG(sideOf(p[1]));
        if (p[0] === 'x') addBox(g, pw, hh, pd, p[2], hh / 2 + 0.2, p[1] + p[3], pc);
        else addBox(g, pd, hh, pw, p[1] + p[3], hh / 2 + 0.2, p[2], pc);
      });
    }
    /* a dark plinth and a roof fascia: without them the walls are white slabs
       and the building has no scale in the frame */
    g = PG('wall-s'); addBox(g, X - W + 0.5, 0.55, t + 0.24, (W + X) / 2, 0.28, S, C.dark);
    g = PG('wall-n'); addBox(g, X - W + 0.5, 0.55, t + 0.24, (W + X) / 2, 0.28, N, C.dark);
    g = PG('wall-w'); addBox(g, t + 0.24, 0.55, N - S, W, 0.28, (S + N) / 2, C.dark);
    g = PG('wall-e'); addBox(g, t + 0.24, 0.55, N - S, X, 0.28, (S + N) / 2, C.dark);
    g = PG('wall-s'); addBox(g, X - W + 0.7, 0.30, t + 0.34, (W + X) / 2, H + 0.33, S, C.dark);
    g = PG('wall-n'); addBox(g, X - W + 0.7, 0.30, t + 0.34, (W + X) / 2, H + 0.33, N, C.dark);
    g = PG('wall-w'); addBox(g, t + 0.34, 0.30, N - S, W, H + 0.33, (S + N) / 2, C.dark);
    g = PG('wall-e'); addBox(g, t + 0.34, 0.30, N - S, X, H + 0.33, (S + N) / 2, C.dark);
    /* a light cornice under the fascia: the wall needs a cap, or the
       elevation reads as one poured slab and the building loses its head */
    g = PG('wall-s'); addBox(g, X - W + 0.9, 0.60, t + 0.5, (W + X) / 2, H - 0.30, S, C.wall);
    g = PG('wall-n'); addBox(g, X - W + 0.9, 0.60, t + 0.5, (W + X) / 2, H - 0.30, N, C.wall);
    g = PG('wall-w'); addBox(g, t + 0.5, 0.60, N - S, W, H - 0.30, (S + N) / 2, C.wall);
    g = PG('wall-e'); addBox(g, t + 0.5, 0.60, N - S, X, H - 0.30, (S + N) / 2, C.wall);
    if (E.i <= 4) use(E, 'EL-adobe');
    else use(E, 'EL-dressed-stone');
    if (E.i >= 6) { use(E, 'EL-porticoes'); use(E, 'EL-marble-facing'); use(E, 'EL-gilded-ceiling'); }
    if (E.i === 6) use(E, 'EL-trapezoid');
    if (E.i >= 7) use(E, 'EL-abbasid-north');
    if (E.i === 4 || E.i === 5) { use(E, 'EL-six-doors'); use(E, 'EL-pebble-floor'); }

    /* roof slabs over the declared extents */
    g = PG('roof');
    roofs.forEach(function (r) {
      addBox(g, r[1] - r[0], 0.34, r[3] - r[2], (r[0] + r[1]) / 2, H + 0.17, (r[2] + r[3]) / 2, C.roof);
      addBox(g, r[1] - r[0] + 0.5, 0.26, 0.22, (r[0] + r[1]) / 2, H + 0.42, r[2], C.dark);
      addBox(g, r[1] - r[0] + 0.5, 0.26, 0.22, (r[0] + r[1]) / 2, H + 0.42, r[3], C.dark);
      parapet(g, r, H + 0.34, C, E);
      if (E.i >= 6) {
        var jc = E.i >= 10 ? 0x8f8a80 : 0x6b6152;
        for (var jz = r[2] + 4; jz < r[3] - 2; jz += 6) addBox(g, r[1] - r[0] - 0.9, 0.03, 0.09, (r[0] + r[1]) / 2, H + 0.355, jz, jc);
        for (var jx = r[0] + 4; jx < r[1] - 2; jx += 6) addBox(g, 0.09, 0.03, r[3] - r[2] - 0.9, jx, H + 0.355, (r[2] + r[3]) / 2, jc);
      }
      var zz;
      if (E.i <= 4) {
        for (zz = r[2] + 0.9; zz < r[3] - 0.4; zz += 1.15) {
          addBox(g, r[1] - r[0] - 0.5, 0.09, 0.13, (r[0] + r[1]) / 2, H + 0.38, zz, 0x46351f);
        }
        for (var xx = r[0] + 1.4; xx < r[1] - 0.6; xx += 2.6) {
          addBox(g, 0.10, 0.06, r[3] - r[2] - 0.5, xx, H + 0.455, (r[2] + r[3]) / 2, 0x5d4a2c);
        }
      } else if (E.i <= 9) {
        for (zz = r[2] + 1.5; zz < r[3] - 0.5; zz += 2.6) {
          addBox(g, r[1] - r[0] - 0.4, 0.06, 0.10, (r[0] + r[1]) / 2, H + 0.37, zz, 0x655d50);
        }
      } else {
        for (zz = r[2] + 4; zz < r[3] - 2; zz += 8) {
          addBox(g, r[1] - r[0] - 0.3, 0.04, 0.10, (r[0] + r[1]) / 2, H + 0.37, zz, 0x8b8378);
        }
      }
    });
    if (E.i <= 4) use(E, 'EL-frond-roof');
    else if (E.i <= 8) use(E, 'EL-teak-roof');

    /* columns under each roof, palm trunks first, marble last */
    g = PG('arcade');
    var colR = E.i <= 4 ? 0.27 : E.i <= 9 ? 0.36 : 0.42;
    var step = E.i <= 2 ? 3.9 : E.i <= 9 ? 4.6 : 6.2;
    var arcade = E.i >= 6 ? Math.min(H - 1.2, E.i >= 10 ? 9.6 : 8.8) : 0;
    var colH = arcade || H;
    roofs.forEach(function (r) {
      var nx = Math.max(1, Math.floor((r[1] - r[0] - 2.4) / step));
      var nz = Math.max(1, Math.floor((r[3] - r[2] - 2.4) / step));
      for (var ix = 0; ix <= nx; ix++) {
        for (var iz = 0; iz <= nz; iz++) {
          var x = r[0] + 1.2 + ix * (r[1] - r[0] - 2.4) / nx;
          var z = r[2] + 1.2 + iz * (r[3] - r[2] - 2.4) / nz;
          if (x > CHAMBER.x0 - 1.2 && x < CHAMBER.x1 + 1.2 && z > CHAMBER.z0 - 1.2 && z < CHAMBER.z1 + 1.2) continue;
          if (E.i >= 6 && Math.abs(x) < 4.2 && z < S + 8) continue;
          addCyl(g, colR * 0.94, colR, colH, x, colH / 2, z, C.col, 10);
          addBox(g, colR * 2.7, 0.30, colR * 2.7, x, colH - 0.15, z, C.dark);
          addBox(g, colR * 2.5, 0.44, colR * 2.5, x, 0.32, z, C.dark);
          if (E.i <= 4) use(E, 'EL-palm-columns');
          else if (E.i >= 11) use(E, 'EL-marble-columns');
        }
      }
    });

    /* the hall from the Umayyad rebuild: a gilded ceiling closes it, and one
       row of arches carries the ceiling down each column line. Without them
       the hall is a warehouse of poles; with them it is a mosque. The ceiling
       is the roof's underside and lifts with it; the arches lift with the
       colonnade. */
    if (E.i >= 6) {
      var ceilY = colH + 0.72;
      roofs.slice(0, 2).forEach(function (r) {
        g = PG('roof');
        addBox(g, r[1] - r[0] - 0.4, 0.18, r[3] - r[2] - 0.4, (r[0] + r[1]) / 2, ceilY, (r[2] + r[3]) / 2, 0xb99a62);
        addBox(g, r[1] - r[0] - 0.2, 0.10, r[3] - r[2] - 0.2, (r[0] + r[1]) / 2, ceilY - 0.14, (r[2] + r[3]) / 2, 0x8a6f43);
        g = PG('arcade');
        var aSp = step * 2;
        for (var ax = r[0] + 1.2; ax < r[1] - 1; ax += aSp) {
          archRow(g, 'z', ax, r[2] + 1.2, r[3] - 1.2, 0.02, colH - 0.9, C.wall, aSp);
        }
        for (var az = r[2] + 1.2; az < r[3] - 1; az += aSp) {
          archRow(g, 'x', az, r[0] + 1.2, r[1] - 1.2, 0.02, colH - 0.9, C.wall, aSp);
        }
        addBox(g, r[1] - r[0] - 0.6, 0.42, 0.6, (r[0] + r[1]) / 2, colH - 0.62, r[2] + 0.6, C.wall);
        addBox(g, r[1] - r[0] - 0.6, 0.42, 0.6, (r[0] + r[1]) / 2, colH - 0.62, r[3] - 0.6, C.wall);
        addBox(g, 0.6, 0.42, r[3] - r[2] - 0.6, r[0] + 0.6, colH - 0.62, (r[2] + r[3]) / 2, C.wall);
        addBox(g, 0.6, 0.42, r[3] - r[2] - 0.6, r[1] - 0.6, colH - 0.62, (r[2] + r[3]) / 2, C.wall);
      });
    }

    /* the hall's lamps: small gold points in the dark under the roof */
    if (E.i >= 10) {
      g = PG('arcade');
      var lampZ = roofs[0][2] + 4;
      for (var lr = 0; lr < 3; lr++) {
        for (var lc = 0; lc < 9; lc++) {
          var lx = -40 + lc * 10, lzz = lampZ + lr * 12;
          addCyl(g, 0.015, 0.015, 3.0, lx, 7.55, lzz, 0x3d301e, 4);
          var lsp = new THREE.Mesh(new THREE.SphereGeometry(0.30, 8, 6), lam(0xe7c377));
          lsp.position.set(lx, 6.0, lzz);
          g.add(lsp);
        }
      }
    }

    /* the courtyard arcade: arches on the qibla hall from ʿUthmān's stone,
       and a closed façade around the courtyard from the Umayyad rebuild */
    if (E.i >= 3) {
      g = PG('arcade');
      var archH = E.i >= 10 ? 9.6 : E.i >= 6 ? 8.8 : 6.4;
      if (archH > H - 0.4) archH = H - 0.4;
      archRow(g, 'x', court.z0, court.x0, court.x1, 0, archH, C.dark, 4.6);
      if (E.i >= 6) {
        archRow(g, 'x', court.z1, court.x0, court.x1, 0, archH, C.dark, 4.6);
        archRow(g, 'z', court.x0, court.z0, court.z1, 0, archH, C.dark, 4.6);
        archRow(g, 'z', court.x1, court.z0, court.z1, 0, archH, C.dark, 4.6);
        addBox(g, court.x1 - court.x0, H - archH, 0.55, (court.x0 + court.x1) / 2, archH + (H - archH) / 2, court.z0, C.wall);
        addBox(g, court.x1 - court.x0, H - archH, 0.55, (court.x0 + court.x1) / 2, archH + (H - archH) / 2, court.z1, C.wall);
        addBox(g, 0.55, H - archH, court.z1 - court.z0, court.x0, archH + (H - archH) / 2, (court.z0 + court.z1) / 2, C.wall);
        addBox(g, 0.55, H - archH, court.z1 - court.z0, court.x1, archH + (H - archH) / 2, (court.z0 + court.z1) / 2, C.wall);
      }
    }

    /* the qibla and the miḥrāb. Era 1 faces north; from 2 AH the south wall
       carries the qibla. A recess appears only when the register allows it. */
    if (E.qibla === 'n') {
      g = PG('wall-n');
      addBox(g, 2.9, 2.2, 0.16, 0, 1.1, N - t / 2 - 0.10, C.dark);
      use(E, 'EL-north-qibla');
      use(E, 'EL-north-bays');
      use(E, 'EL-three-doors');
    } else {
      g = PG('wall-s');
      use(E, 'EL-south-qibla');
      use(E, 'EL-north-door');
      /* the turning's material mark: the old south door bricked shut. The
         north door is a real opening in this era's wall. */
      if (E.i === 2) addBox(g, 2.6, 2.2, 0.22, 0, 1.1, S + t / 2 + 0.12, 0x6f5c3e);
      if (use(E, 'EL-concave-mihrab')) {
        addBox(g, 3.6, 4.8, 0.30, 0, 2.4, S + t / 2 + 0.12, 0x9d7b3e);
        addBox(g, 2.4, 3.7, 1.0, 0, 1.85, S + t / 2 + 0.55, 0x241d16);
      } else {
        addBox(g, 2.9, 2.6, 0.16, 0, 1.3, S + t / 2 + 0.10, C.dark);
      }
    }

    /* Qaitbay's white marble minbar, 887-888: five steps beside the mihrab,
       the top nearest the qibla. It replaced the Prophet's (PBUH) own. */
    if (E.i >= 8 && use(E, 'EL-qaitbay-minbar')) {
      g = PG('minbar');
      for (var mb = 0; mb < 5; mb++) {
        addBox(g, 2.0, 0.34, 0.86, 4.2, 0.17 + mb * 0.34, S + 5.1 + (4 - mb) * 0.46, 0xd9d1c0);
      }
      addBox(g, 2.2, 0.16, 0.5, 4.2, 0.08, S + 7.0, 0xbcb3a0);
    }

    /* the palm trunk the Prophet (PBUH) addressed the people from. It stands
       where it stood; the qibla moved, not the trunk. */
    if (E.i <= 5 && use(E, 'EL-palm-trunk')) {
      g = PG('palmtrunk');
      var tz = E.i === 1 ? N - 5.4 : -6.2;
      for (var tr = 0; tr < 7; tr++) {
        addCyl(g, 0.20 - tr * 0.008, 0.22 - tr * 0.008, H / 7, 0, H / 7 * (tr + 0.5), tz, 0x6a573a, 8);
      }
    }

    /* the ṣuffah: a raised covered platform at the rear, no construction year
       asserted, so no year is rendered (MAS-039) */
    if (use(E, 'EL-suffah')) {
      g = PG('suffah');
      var sx = 0, sz = N - 7.5;
      addBox(g, 13, 0.55, 4.2, sx, 0.30, sz, C.dark);
      [[-5.6, -1.7], [5.6, -1.7], [-5.6, 1.7], [5.6, 1.7]].forEach(function (p) {
        addCyl(g, 0.14, 0.16, 2.5, sx + p[0], 1.8, sz + p[1], C.col, 6);
      });
      addBox(g, 13.4, 0.26, 4.6, sx, 3.05, sz, C.roof);
    }

    /* the chambers and the burial chamber */
    if (E.i <= 5 && use(E, 'EL-hujurat')) {
      g = PG('hujurat'); hujuratRowInto(g, C);
      g = PG('misc'); hujuratSouthInto(g, C);
    }
    g = PG('chamber');
    burialChamber(g, C, E);
    if (E.i === 6) {
      use(E, 'EL-hujurat');
      /* the row lives on as the era's own part: the phase sinks it where it
         stands when the absorption beat plays, and the transition sees it as
         the same chambers that stood in the previous era */
      absorbG = new THREE.Group();
      hujuratRowInto(absorbG, C);
    }

    /* the maqṣūra at the qibla: the first screen, ʿUthmān's work */
    if (E.i === 5 && use(E, 'EL-maqsura')) {
      g = PG('maqsura');
      var mz = S + 7;
      for (var mx = -7; mx <= 7; mx += 1.75) {
        addCyl(g, 0.06, 0.06, 2.6, mx, 1.3, mz, 0x5b4632, 4);
        addCyl(g, 0.06, 0.06, 2.6, mx, 1.3, mz + 9, 0x5b4632, 4);
      }
      addBox(g, 15, 0.18, 9, 0, 2.65, mz + 4.5, 0x5b4632);
    }

    /* the Rawḍah: a marked floor, administrative extent, no canonical measure */
    g = PG('floor');
    addBox(g, 21.25, 0.05, 15, 4.6, 0.13, -5.5, 0xe8dfc9);
    addBox(g, 21.25, 0.04, 0.30, 4.6, 0.155, -13.0, 0x9c8557);
    addBox(g, 21.25, 0.04, 0.30, 4.6, 0.155, 2.0, 0x9c8557);
    addBox(g, 0.30, 0.04, 15, -6.0, 0.155, -5.5, 0x9c8557);

    /* the marble apron of the present era (EL-piazza, MAS-031): the mosque
       no longer stands in sand but on a paved square, and the eye needs the
       square to read the building's scale */
    if (E.i >= 11 && use(E, 'EL-piazza')) {
      g = PG('plaza');
      addBox(g, 322, 0.12, 284, 0, 0.0, 52, 0xf2eee4);
      addBox(g, 322, 0.05, 1.6, 0, 0.085, -89.4, 0x8d8470);
      addBox(g, 322, 0.05, 1.6, 0, 0.085, 193.4, 0x8d8470);
      addBox(g, 1.6, 0.05, 284, -160.4, 0.085, 52, 0x8d8470);
      addBox(g, 1.6, 0.05, 284, 160.4, 0.085, 52, 0x8d8470);
    }

    /* the dome over the chamber. No dome exists before 678 AH; the green is
       1837-38 and appears in no earlier era. */
    if (E.i >= 8) {
      g = PG('dome');
      use(E, 'EL-wooden-dome');
      var green = false;
      if (E.i >= 9 && use(E, 'EL-green-paint')) green = true;
      if (E.i >= 9) use(E, 'EL-current-dome');
      if (E.i === 8) use(E, 'EL-masonry-dome');
      var dmR = E.i >= 9 ? 7.2 : 6.4;
      domeAt(g, CHAMBER_C.x, H + 0.3, CHAMBER_C.z, dmR, 3.4, green ? 0x2f6b4f : 0x8d9aa0, green ? 0xb08a45 : 0x8d9aa0, 1.02, E.i >= 9 ? 'crescent' : null);
      /* the drum's windows: the dome lights the chamber it covers */
      for (var dw = 0; dw < 14; dw++) {
        var an = dw / 14 * Math.PI * 2;
        addBox(g, 0.58, 1.25, 0.16, CHAMBER_C.x + Math.cos(an) * dmR * 0.995, H + 0.3 + 1.75, CHAMBER_C.z + Math.sin(an) * dmR * 0.995, green ? 0x274a3a : 0x66727a, -an);
      }
    }

    /* the Ottoman roof: about 170 lead domes over the roofed fabric. The
       retained southern hall keeps its domes in the first Saudi era. */
    if (E.i === 9 && use(E, 'EL-ottoman-roof')) {
      g = PG('domefield');
      var dn = 0;
      roofs.forEach(function (r) {
        for (var z = r[2] + 2.3; z < r[3] - 1 && dn < 170; z += 4.4) {
          for (var x = r[0] + 2.3; x < r[1] - 1 && dn < 170; x += 4.4) {
            if (Math.hypot(x - CHAMBER_C.x, z - CHAMBER_C.z) < 8.4) continue;
            domeAt(g, x, H + 0.40, z, 3.0, 0.30, 0x6f7c82, 0x5d686e, 0.55);
            dn++;
          }
        }
      });
    }
    if (E.i === 10 && use(E, 'EL-ottoman-roof')) {
      g = PG('domefield');
      var dn2 = 0;
      for (var z2 = S + 2.4; z2 < 4.5 - 1 && dn2 < 64; z2 += 4.6) {
        for (var x2 = W + 2.4; x2 < X - 1 && dn2 < 64; x2 += 4.6) {
          if (Math.hypot(x2 - CHAMBER_C.x, z2 - CHAMBER_C.z) < 8.4) continue;
          domeAt(g, x2, H + 0.40, z2, 3.0, 0.30, 0x76828a, 0x66727a, 0.55);
          dn2++;
        }
      }
    }

    /* the retractable domes of the second Saudi expansion: 27 shallow units
       over the courtyard, not a claim about their opening state. Three rows
       of nine, the grid the tracks make, inside the open sahn. */
    if (E.i >= 11 && use(E, 'EL-sliding-domes')) {
      g = PG('slide');
      var cp = courtFor(E);
      var n = 0;
      for (var r9 = 0; r9 < 3; r9++) {
        var zRow = cp.z0 + 14 + r9 * ((cp.z1 - cp.z0 - 28) / 2);
        for (var c9 = 0; c9 < 9; c9++) {
          var x9 = cp.x0 + 8 + c9 * ((cp.x1 - cp.x0 - 16) / 8);
          domeAt(g, x9, H + 0.30, zRow, 5.15, 0.4, 0xa9b2ac, 0x8f9994, 0.62);
          n++;
        }
        /* the track the row rides on, at roof level across the open sahn */
        addBox(g, cp.x1 - cp.x0 - 4, 0.22, 0.5, (cp.x0 + cp.x1) / 2, H + 0.11, zRow + 5.4, 0x4d5a57);
      }
      addBox(g, 0.55, 0.22, cp.z1 - cp.z0 - 8, cp.x0 + 8, H + 0.11, (cp.z0 + cp.z1) / 2, 0x4d5a57);
      addBox(g, 0.55, 0.22, cp.z1 - cp.z0 - 8, cp.x1 - 8, H + 0.11, (cp.z0 + cp.z1) / 2, 0x4d5a57);
    }

    /* the courtyard umbrellas of the second Saudi expansion (EL-umbrellas,
       MAS-045): white poles baked with the fabric, canopies as one instanced
       mesh that folds and opens with the phase's morning. A representative
       group — the model asserts no count. */
    if (E.i >= 11 && use(E, 'EL-umbrellas')) {
      g = PG('umbrellas');
      var ux = [-30, -10, 10, 30], uz = [37, 65];
      ux.forEach(function (px) { uz.forEach(function (pz) {
        addBox(g, 2.4, 0.55, 2.4, px, 0.32, pz, 0xd8d2c4);
        addCyl(g, 0.26, 0.38, 16.5, px, 8.6, pz, 0xe4dfd2, 10);
        addCyl(g, 0.5, 0.34, 0.7, px, 17.05, pz, 0xcfc9ba, 8);
      }); });
      if (!UMB.inst) umbrellasBuild(ux, uz);
    }

    /* the southern skyline (EL-city, MAS-046): the Abraj al-Bait complex as
       a compressed distant silhouette — a backdrop the eye reads instantly,
       never a surveyed model; heights and distances compress like every
       distance in this atlas */
    if (E.i >= 11 && use(E, 'EL-city')) {
      g = PG('city');
      var cityC = 0x9a9288, cityD = 0x837d72;
      addBox(g, 186, 46, 92, 30, 23, -468, cityC);
      addBox(g, 142, 22, 74, 30, 57, -468, cityD);
      [[-54, 128], [-26, 152], [32, 142], [60, 118], [88, 92]].forEach(function (tw) {
        addBox(g, 22, tw[1], 22, tw[0], tw[1] / 2 + 48, -470, cityC);
        addBox(g, 24, 4, 24, tw[0], tw[1] + 50, -470, cityD);
      });
      /* the clock tower: shaft, pale clock band, green crown, crescent */
      addBox(g, 30, 150, 30, 4, 123, -470, 0xa39c90);
      addBox(g, 34, 26, 34, 4, 210, -470, 0xd9d5c9);
      addBox(g, 7, 16, 7, 4, 231, -470, 0x2c6b52);
      crescentAt(g, 4, 242, -470, 2.4, 0.5);
    }

    /* minarets. Four corner towers at 88-91 AH; five in the Ottoman era; four
       at about 72 m after the first Saudi expansion; ten at about 104 m. */
    g = PG('minarets');
    var min = [];
    if (E.i >= 6 && (E.i <= 8) && use(E, 'EL-first-minarets')) {
      min = [[W + 2.4, S + 2.4], [X - 2.4, S + 2.4], [W + 2.4, N - 2.4], [X - 2.4, N - 2.4]];
      min.forEach(function (p) { minaret(g, p[0], p[1], 30, 'square', C.wall, 0x9d8e74); });
    } else if (E.i === 9 && use(E, 'EL-five-minarets')) {
      min = [[W + 3, S + 3], [X - 3, S + 3], [W + 3, N - 3], [X - 3, N - 3], [(W + X) / 2, N - 2]];
      min.forEach(function (p, mi) { minaret(g, p[0], p[1], 52 + mi * 2, 'round', C.wall, 0x7f8c93); });
    } else if (E.i === 10 && use(E, 'EL-four-minarets')) {
      min = [[W + 3, S + 3], [X - 3, S + 3], [W + 3, N - 3], [X - 3, N - 3]];
      min.forEach(function (p) { minaret(g, p[0], p[1], 72, 'modern', C.wall, 0xa9a08b); });
    } else if (E.i >= 11 && use(E, 'EL-ten-minarets')) {
      /* ten on the perimeter: four corners and three down each side. A tower
         never stands out in the open — every shaft rises from the wall it
         serves, which is what keeps the silhouette a building and not a row
         of posts in the sand. */
      min = [
        [W + 4, S + 4], [X - 4, S + 4], [W + 4, N - 4], [X - 4, N - 4],
        [W + 4, S + 44], [W + 4, (S + N) / 2], [W + 4, N - 44],
        [X - 4, S + 44], [X - 4, (S + N) / 2], [X - 4, N - 44]
      ];
      min.forEach(function (p) { minaret(g, p[0], p[1], 104, 'modern', C.wall, 0x6f8a78); });
    }

    /* the congregation: faceless rows, no leader, only where scale needs it */
    if (E.rows) {
      g = PG('figures');
      var hall = roofs[0];
      var cols = Math.max(1, Math.floor((hall[1] - hall[0] - 8) / 1.18));
      var nRows = Math.ceil(E.rows / cols);
      rowsInto(g, E, { x0: hall[0] + 4, x1: hall[1] - 4, z1: hall[3] }, nRows, cols, 1.18);
    }

    /* one mesh per part: the static fabric is folded into a handful of
       vertex-coloured draw calls, and each part can then stay, rise or sink
       on its own when the era turns */
    var grp = new THREE.Group();
    var parts = {}, sigs = {};
    /* reflectance follows the fabric: mud brick nearly matte, dressed stone
       a touch, the modern marble polished, lead and green domes sheened */
    var envI = E.i <= 4 ? 0.05 : E.i <= 9 ? 0.12 : 0.42;
    PART_ORDER.forEach(function (n) {
      var pg = partGroups[n];
      if (!pg.children.length) return;
      var ei = n === 'figures' ? 0.03
        : (n === 'chamber' && E.i >= 9) ? 0.35
        : n === 'dome' ? 0.3
        : n === 'city' ? 0.15
        : envI;
      /* roughness rides the same scale: polished stone holds a sheen
         gradient as the sun moves, mud brick swallows it */
      var rough = E.i >= 10 ? (n === 'dome' ? 0.5 : (n === 'plaza' || n === 'floor' || n === 'court' || n === 'halls') ? 0.55 : 0.66)
        : E.i >= 6 ? 0.85 : 1.0;
      var mesh = merge.bakeToMesh(pg, rough, ei);
      mesh.castShadow = true; mesh.receiveShadow = true;
      /* the ground-hugging slabs cast no shadow of their own: coplanar with
         the plain, they would only print acne into it */
      if (n === 'floor' || n === 'court' || n === 'halls' || n === 'trace' || n === 'plaza') mesh.castShadow = false;
      /* the modern fabric: marble grain and a polished response */
      if (E.i >= 10 && (n === 'wall-s' || n === 'wall-n' || n === 'wall-w' || n === 'wall-e' || n === 'arcade' || n === 'floor' || n === 'halls' || n === 'minarets')) {
        modernMat(mesh, ei);
      }
      if (n === 'plaza') {
        mesh.material.map = PAVING;
        mesh.material.bumpMap = PAVING;
        mesh.material.bumpScale = 0.04;
        mesh.material.needsUpdate = true;
      }
      mesh.geometry.computeBoundingBox();
      parts[n] = mesh; sigs[n] = geoSig(mesh.geometry);
      grp.add(mesh);
    });
    if (UMB.inst) grp.add(UMB.inst); /* the canopies hide with their era */
    if (absorbG) {
      /* the row that the Umayyad era absorbs: it is the era's 'hujurat'
         part, so the transition sees the same chambers standing across the
         boundary while the phase itself sinks them mid-era */
      var am = merge.bakeToMesh(absorbG, 0.96);
      am.castShadow = true; am.receiveShadow = true;
      am.geometry.computeBoundingBox();
      parts['hujurat'] = am; sigs['hujurat'] = geoSig(am.geometry);
      grp.add(am);
    }
    grp.visible = false;
    scene.add(grp);
    return { group: grp, parts: parts, sigs: sigs, absorb: parts['hujurat'] || null };
  }

  var BUILT = [];
  ERAS.forEach(function (E) { BUILT.push(buildEra(E)); });

  /* ------------------------------ the era change as an assembly.
     A part is steady between two eras only when its baked geometry measures
     identical — vertex count and weighted position sum, not a hand list. The
     steady parts are swapped in place in one frame; the rest rise out of the
     ground or sink into it, 0.9 s each, staggered 35 ms in assembly order,
     driven from the render frame so a scrub plays the same assembly. A new
     era change retargets immediately. */
  var PART_ORD = {};
  PART_ORDER.forEach(function (n, i) { PART_ORD[n] = i; });
  var TRANS = null;
  function sinkDist(mesh) { return mesh.geometry.boundingBox.max.y + 2; }

  function startTransition(from, to) {
    if (TRANS) finishTransition();
    var A = from >= 0 ? BUILT[from] : null, B = BUILT[to];
    var n;
    B.group.visible = true;
    for (n in B.parts) { B.parts[n].position.y = 0; B.parts[n].visible = true; }
    if (!A) return;
    A.group.visible = true;
    for (n in A.parts) { A.parts[n].position.y = 0; A.parts[n].visible = true; }
    var names = {}, name;
    for (name in A.parts) names[name] = 1;
    for (name in B.parts) names[name] = 1;
    var list = [];
    for (name in names) {
      var am = A.parts[name], bm = B.parts[name];
      if (am && bm && A.sigs[name] === B.sigs[name]) {
        /* the same fabric standing in both eras: swap which copy shows */
        am.visible = false; bm.visible = true; bm.position.y = 0;
        continue;
      }
      /* era 6's chambers leave with the phase that absorbs them — they are
         already sinking inside the era, so the boundary does not sink them
         a second time */
      if (am && !(name === 'hujurat' && from === 5)) list.push({ mesh: am, dir: -1, ord: PART_ORD[name], lift: 0 });
      if (bm) list.push({ mesh: bm, dir: 1, ord: PART_ORD[name], lift: LIFT[name] || 0 });
    }
    list.sort(function (a, b) { return a.ord - b.ord || a.dir - b.dir; });
    list.forEach(function (it, i) {
      it.idx = i; it.dist = sinkDist(it.mesh);
      it.mesh.position.y = (it.dir > 0 ? -it.dist : 0) + it.lift * TEAR.amt;
    });
    TRANS = { A: A, B: B, list: list, t: 0 };
  }
  function finishTransition() {
    if (!TRANS) return;
    /* the landing height carries the teardown lift, so closing the assembly
       over an open teardown cannot slam its lifted parts back down */
    TRANS.list.forEach(function (it) { it.mesh.visible = true; it.mesh.position.y = it.lift * TEAR.amt; });
    TRANS.A.group.visible = false;
    TRANS = null;
  }
  function stepTransition(dt) {
    if (!TRANS) return false;
    TRANS.t += dt;
    var done = true;
    TRANS.list.forEach(function (it) {
      var k = clamp01((TRANS.t - it.idx * 0.035) / 0.9);
      if (k < 1) done = false;
      var e = easeIO(k);
      it.mesh.position.y = (it.dir > 0 ? -it.dist * (1 - e) : -it.dist * e) + it.lift * TEAR.amt;
      if (it.dir < 0 && k >= 1) it.mesh.visible = false;
    });
    if (done) finishTransition();
    return true;
  }

  /* ------------------------------ teardown: the building opens to its plan.
     Transient by design — the cover (roof, dome, dome fields, sliding domes)
     lifts a storey and a half, the walls a storey, the arcades half, and the
     plan stays on the ground: courtyard, chamber enclosure, Rawḍah, ṣuffah,
     maqṣūra, minbar, palm trunk, figures. The chamber never opens: its lid
     belongs to the roof and rises with it, its volume stays closed. */
  var TEAR = { open: false, amt: 0, t: 0 };
  var tearBtn = document.getElementById('tearBtn');
  function tearCopy() {
    var pg = window.BATTLE_PAGE || {};
    var c = (pg.copy && (document.body.classList.contains('is-ur') ? pg.copy.ur : pg.copy.en)) || {};
    return (TEAR.open ? c.teardownOn : c.teardown) || (TEAR.open ? 'put back' : 'take apart');
  }
  function syncTearUi() {
    if (!tearBtn) return;
    tearBtn.textContent = tearCopy();
    tearBtn.setAttribute('aria-pressed', TEAR.open ? 'true' : 'false');
  }
  function tearOpen() { return TEAR.open; }
  function tearKeepOuts() {
    if (curEra < 0) return null;
    var ko = wallKeepOuts(ERAS[curEra]).concat([chamberBox()], curEra >= 7 ? [domeBox()] : []);
    if (TEAR.open) ko.forEach(function (b, bi) {
      if (bi < 4) b.y1 += 16;
      else { b.y0 += 34; b.y1 += 34; }
    });
    return ko;
  }
  function setTear(open) {
    if (TEAR.open === open) return;
    TEAR.open = open; TEAR.t = 0;
    var ko = tearKeepOuts(); if (ko) director.setKeepOut(ko);
    syncTearUi();
  }
  function closeTearNow() {
    if (!TEAR.open && TEAR.amt === 0) return;
    TEAR.open = false; TEAR.amt = 0; TEAR.t = 0;
    var ko = tearKeepOuts(); if (ko) director.setKeepOut(ko);
    syncTearUi();
  }
  function stepTear(dt) {
    var target = TEAR.open ? 1 : 0;
    if (TEAR.amt === target) return false;
    var before = TEAR.amt;
    TEAR.t += dt;
    var k = clamp01(TEAR.t / 1.1);
    TEAR.amt = TEAR.open ? easeIO(k) : 1 - easeIO(k);
    if (k >= 1) TEAR.amt = target;
    return TEAR.amt !== before;
  }
  function placeTear() {
    var b = BUILT[curEra]; if (!b) return;
    for (var n in b.parts) {
      if (curEra === 5 && n === 'hujurat') continue; /* the phase owns the row */
      b.parts[n].position.y = (LIFT[n] || 0) * TEAR.amt;
    }
  }
  if (tearBtn) tearBtn.addEventListener('click', function () { setTear(!TEAR.open); });
  document.addEventListener('keydown', function (e) {
    if (e.code !== 'KeyT' || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target && !/BODY/.test(e.target.tagName)) return;
    setTear(!TEAR.open);
  });
  if (window.MutationObserver) {
    new MutationObserver(syncTearUi).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }
  syncTearUi();

  /* ------------------------------ the plaza walks.
     Visitors, not soldiers: faceless, mixed dress, walking closed loops on
     the apron and through the courtyard. Two instanced meshes and a stride;
     alive while paused, like the turntable. No leader, no names. */
  var CROWD = { bodies: null, heads: null, men: [], n: 0 };
  (function crowdBuild() {
    var N = MOBILE ? 90 : 220;
    CROWD.bodies = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.17, 0.27, 1.42, 6),
      new THREE.MeshLambertMaterial({ color: 0xffffff }), N);
    CROWD.heads = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.13, 6, 5),
      new THREE.MeshLambertMaterial({ color: 0xb9ad97 }), N);
    CROWD.bodies.castShadow = true;
    CROWD.n = N;
    var whites = new THREE.Color(0xece7da), darks = new THREE.Color(0x3a424c), abaya = new THREE.Color(0x23262c);
    var loops = [
      { cx: 0, cz: 55, rx: 152, rz: 132 },
      { cx: 0, cz: 55, rx: 116, rz: 98 },
      { cx: 0, cz: 51, rx: 42, rz: 34 }
    ];
    for (var i = 0; i < N; i++) {
      var L = loops[i % loops.length];
      CROWD.men.push({
        cx: L.cx, cz: L.cz,
        rx: L.rx * (0.93 + Math.random() * 0.12),
        rz: L.rz * (0.93 + Math.random() * 0.12),
        u: Math.random() * Math.PI * 2,
        sp: (0.5 + Math.random() * 0.5) * (i % 7 === 0 ? -1 : 1),
        ph: Math.random() * Math.PI * 2,
        sc: 0.9 + (i % 5) * 0.035
      });
      CROWD.bodies.setColorAt(i, Math.random() < 0.62 ? whites : (Math.random() < 0.55 ? darks : abaya));
    }
    if (CROWD.bodies.instanceColor) CROWD.bodies.instanceColor.needsUpdate = true;
    CROWD.bodies.visible = false; CROWD.heads.visible = false;
    scene.add(CROWD.bodies); scene.add(CROWD.heads);
  })();
  var _cwM = new THREE.Matrix4(), _cwQ = new THREE.Quaternion(), _cwE = new THREE.Euler(),
    _cwP = new THREE.Vector3(), _cwS = new THREE.Vector3(1, 1, 1);
  function crowdStep(dt) {
    if (!CROWD.bodies.visible) return;
    for (var i = 0; i < CROWD.n; i++) {
      var m = CROWD.men[i];
      m.u += m.sp * dt * 0.06;
      var x = m.cx + Math.cos(m.u) * m.rx, z = m.cz + Math.sin(m.u) * m.rz;
      var tx = -Math.sin(m.u) * m.rx, tz = Math.cos(m.u) * m.rz;
      if (m.sp < 0) { tx = -tx; tz = -tz; }
      var yaw = Math.atan2(tx, tz);
      var bob = Math.abs(Math.sin(m.u * 21 + m.ph)) * 0.055;
      var wob = Math.sin(m.u * 21 + m.ph) * 0.05;
      _cwE.set(wob * 0.4, yaw, wob);
      _cwQ.setFromEuler(_cwE);
      _cwP.set(x, (0.71 + bob) * m.sc, z);
      _cwS.set(m.sc, m.sc, m.sc);
      _cwM.compose(_cwP, _cwQ, _cwS);
      CROWD.bodies.setMatrixAt(i, _cwM);
      _cwP.set(x, (1.58 + bob * 1.15) * m.sc, z);
      _cwM.compose(_cwP, _cwQ, _cwS);
      CROWD.heads.setMatrixAt(i, _cwM);
    }
    CROWD.bodies.instanceMatrix.needsUpdate = true;
    CROWD.heads.instanceMatrix.needsUpdate = true;
  }

  /* birds: one instanced chevron on lazy arcs over the plain */
  var BIRDS = { inst: null, at: [] };
  (function birdsBuild() {
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([
      -0.9, 0.18, 0, 0, 0, 0.3, 0, 0, -0.24,
      0, 0, 0.3, 0.9, 0.18, 0, 0, 0, -0.24
    ], 3));
    g.computeVertexNormals();
    BIRDS.inst = new THREE.InstancedMesh(g,
      new THREE.MeshBasicMaterial({ color: 0x35322c, side: THREE.DoubleSide }), 7);
    for (var i = 0; i < 7; i++) {
      BIRDS.at.push({
        r: 60 + Math.random() * 95, h: 52 + Math.random() * 34,
        u: Math.random() * 6.28, sp: (0.02 + Math.random() * 0.022) * (i % 2 ? 1 : -1),
        cx: (Math.random() - 0.5) * 90, cz: 44 + (Math.random() - 0.5) * 90
      });
    }
    scene.add(BIRDS.inst);
  })();
  function birdsStep(dt, now) {
    for (var i = 0; i < BIRDS.at.length; i++) {
      var b = BIRDS.at[i];
      b.u += b.sp * dt;
      var x = b.cx + Math.cos(b.u) * b.r, z = b.cz + Math.sin(b.u) * b.r * 0.7;
      var y = b.h + Math.sin(b.u * 3 + i) * 2.4;
      var tx = -Math.sin(b.u), tz = Math.cos(b.u) * 0.7;
      if (b.sp < 0) { tx = -tx; tz = -tz; }
      _cwE.set(0, Math.atan2(tx, tz), 0);
      _cwQ.setFromEuler(_cwE);
      _cwP.set(x, y, z);
      var flap = 0.7 + 0.5 * Math.sin(now * 0.012 + i * 2.1);
      _cwS.set(1, flap, 1);
      _cwM.compose(_cwP, _cwQ, _cwS);
      BIRDS.inst.setMatrixAt(i, _cwM);
    }
    BIRDS.inst.instanceMatrix.needsUpdate = true;
  }

  /* ------------------------------ labels.
     Every era names the span it represents; the chamber, the Rawdah, the
     chambers and the pivots carry their own names. English and Urdu together. */
  function mkLabel(txt, cls) { return ENGINE.labels.mkLabel(labelBox, txt, cls); }
  var LABELS = [
    { k: 'era0', at: [0, 8.6, 3], ph: [0], cls: 'is-land-name', tr: [0.03, 0.92], en: '1 AH / 622 · the first build', ur: '۱ ہجری / ۶۲۲ · پہلی تعمیر' },
    { k: 'era1', at: [0, 9.0, 2], ph: [1], cls: 'is-land-name', tr: [0.03, 0.92], en: '2 AH / 624 · the turning', ur: '۲ ہجری / ۶۲۴ · قبلہ کی تبدیلی' },
    { k: 'era2', at: [-10, 10.5, 9], ph: [2], cls: 'is-land-name', tr: [0.03, 0.92], en: '7 AH / 628 · the enlargement', ur: '۷ ہجری / ۶۲۸ · توسیع' },
    { k: 'era3', at: [-14, 12.5, 12], ph: [3], cls: 'is-land-name', tr: [0.03, 0.92], en: '17 AH / 638 · ʿUmar’s expansion', ur: '۱۷ ہجری / ۶۳۸ · عمر کی توسیع' },
    { k: 'era4', at: [-18, 14.5, 12], ph: [4], cls: 'is-land-name', tr: [0.03, 0.92], en: '29–30 AH / 649–650 · ʿUthmān’s stone', ur: '۲۹–۳۰ ہجری / ۶۴۹–۶۵۰ · عثمان کا پتھر' },
    { k: 'era5', at: [-14, 25, 22], ph: [5], cls: 'is-land-name', tr: [0.03, 0.93], en: '88–91 AH / 707–710 · the Umayyad mosque', ur: '۸۸–۹۱ ہجری / ۷۰۷–۷۱۰ · اموی مسجد' },
    { k: 'era6', at: [0, 16, 76], ph: [6], cls: 'is-land-name', tr: [0.04, 0.9], en: '161–165 AH / 779–782 · the ʿAbbāsid enlargement', ur: '۱۶۱–۱۶۵ ہجری / ۷۷۹–۷۸۲ · عباسی توسیع' },
    { k: 'era7', at: [-8, 27, 40], ph: [7], cls: 'is-land-name', tr: [0.03, 0.93], en: '654–888 AH / 1256–1483 · the dome', ur: '۶۵۴–۸۸۸ ہجری / ۱۲۵۶–۱۴۸۳ · گنبد' },
    { k: 'era8', at: [-6, 29, 40], ph: [8], cls: 'is-land-name', tr: [0.03, 0.93], en: '1265–1277 AH / 1849–1860 · the Ottoman mosque', ur: '۱۲۶۵–۱۲۷۷ ہجری / ۱۸۴۹–۱۸۶۰ · عثمانی مسجد' },
    { k: 'era9', at: [0, 32, 46], ph: [9], cls: 'is-land-name', tr: [0.03, 0.93], en: '1372–1375 AH / 1952–1955 · the first Saudi expansion', ur: '۱۳۷۲–۱۳۷۵ ہجری / ۱۹۵۲–۱۹۵۵ · پہلی سعودی توسیع' },
    { k: 'era10', at: [0, 40, 58], ph: [10], cls: 'is-land-name', tr: [0.02, 0.55], en: '1406–1414 AH / 1985–1994 · the present', ur: '۱۴۰۶–۱۴۱۶ ہجری / ۱۹۸۵–۱۹۹۴ · آج' },

    { k: 'qibla1', at: [0, 4.6, 14.2], ph: [0], cls: 'is-land-name', tr: [0.02, 0.62], en: 'the qibla · facing Bayt al-Maqdis', ur: 'قبلہ · بیت المقدس کی طرف' },
    { k: 'bays1', at: [-6, 4.4, 12], ph: [0], cls: 'is-land-name', tr: [0.30, 0.9], en: 'the roofed bays · the north side', ur: 'چھت والے حصے · شمالی جانب' },
    { k: 'court1', at: [0, 3.6, -4], ph: [0, 1], cls: 'is-land-name', tr: [0.2, 0.9], en: 'the open courtyard (ṣaḥn)', ur: 'کھلا صحن' },
    { k: 'doors1', at: [0, 3.2, -17.8], ph: [0], cls: 'is-land-name', tr: [0.35, 0.9], en: 'three doors', ur: 'تین دروازے' },
    { k: 'hujurat', at: [17.5, 5.2, 8], ph: [0, 1, 2, 3, 4, 5], cls: 'is-land-name', tr: [0.1, 0.5], en: 'the chambers (ḥujurāt)', ur: 'حجرے (حُجُرات)' },
    /* the absorption beat, era 6's interior walk: three facts in sequence.
       They sit ahead of the household's own labels in the claim order, so on
       a phone's narrow frame the event keeps the centre and the names yield. */
    { k: 'absorb', at: [17.5, 5.6, 6], ph: [5], cls: 'is-land-name is-event', tr: [0.50, 0.72], en: 'the chambers are bought and absorbed · 88–91 AH', ur: 'حجرے خرید کر مسجد میں شامل کیے گئے · ۸۸–۹۱ ہجری' },
    { k: 'stoodEast', at: [17.4, 4.9, 12], ph: [5], cls: 'is-land-name', tr: [0.72, 0.86], en: 'they stood on the east side until 88–91 AH', ur: 'حجرے مشرق کی جانب ۸۸–۹۱ ہجری تک کھڑے رہے' },
    { k: 'not1950', at: [17.5, 7.4, 4], ph: [5], cls: 'is-land-name is-event', tr: [0.86, 0.98], en: 'no standing chambers were removed in the 1950s', ur: '۱۹۵۰ کی دہائی میں کوئی حجرہ موجود نہ تھا' },
    { k: 'aisha', at: [17.4, 5.0, -13.6], ph: [0, 1, 2, 3, 4, 5], cls: 'is-land-name', tr: [0.54, 0.94], en: 'ʿĀ’ishah’s (RA) ḥūjra', ur: 'حجرۂ عائشہ رضی اللہ عنہا' },
    { k: 'chamber', at: [17.5, 4.2, -10], ph: [0, 1, 2, 3, 4, 5], cls: 'is-land-name', tr: [0.02, 0.46], en: 'the burial chamber', ur: 'قبرِ مبارک کا حجرہ' },
    { k: 'rawdah', at: [4, 2.6, -5.5], ph: [4, 5, 6, 7, 8, 9, 10], cls: 'is-land-name', tr: null, en: 'the Rawḍah · marked floor, conventional extent', ur: 'روضہ · فرش پر نشان، حد روایتی' },
    { k: 'turn', at: [0, 5.2, -4], ph: [1], cls: 'is-land-name is-event', tr: [0.22, 0.78], en: 'Q 2:144 · the qiblah turns to the Kaʿbah', ur: '۲:۱۴۴ · قبلہ کعبہ کی طرف بدلا' },
    { k: 'noRot', at: [0, 4.8, 10], ph: [1], cls: 'is-land-name', tr: [0.30, 0.9], en: 'the rectangle is unchanged · the south wall becomes the qibla', ur: 'مستطیل وہی رہی · جنوبی دیوار قبلہ بنی' },
    { k: 'trace', at: [-26, 1.5, 2], ph: [2, 3, 4, 5], cls: 'is-land-name', tr: [0.1, 0.72], en: 'the earlier footprint, traced on the floor', ur: 'پرانہ نقش · فرش پر لکیر' },
    { k: 'eastHeld', at: [17.5, 5.4, 8], ph: [3], cls: 'is-land-name is-event', tr: [0.05, 0.55], en: 'the chambers are left standing · the east side does not grow', ur: 'حجرے باقی رہے · مشرقی جانب نہ بڑھی' },
    { k: 'uthmanStone', at: [-20, 8.2, -29], ph: [4], cls: 'is-land-name', tr: [0.08, 0.6], en: 'dressed stone, gypsum and teak · 29–30 AH', ur: 'تراشیدہ پتھر، گچ اور ساگوان · ۲۹–۳۰ ہجری' },
    { k: 'mihrab', at: [0, 4.4, -29], ph: [5], cls: 'is-land-name is-event', tr: [0.04, 0.42], en: 'the first concave miḥrāb · 88–91 AH', ur: 'پہلا گڑھا محراب · ۸۸–۹۱ ہجری' },
    { k: 'minarets6', at: [31, 31, -27], ph: [5], cls: 'is-land-name', tr: [0.04, 0.46], en: 'the first minarets · four corner towers, about 30 m', ur: 'پہلی میناریں · چار کونوں کے برج، تقریباً ۳۰ میٹر' },
    { k: 'dome7', at: [17.5, 22, -10], ph: [7], cls: 'is-land-name is-event', tr: [0.08, 0.5], en: 'the first dome over the chamber · 678 AH', ur: 'قبر پر پہلا گنبد · ۶۷۸ ہجری' },
    { k: 'lead', at: [17.5, 24.5, -10], ph: [7], cls: 'is-land-name', tr: [0.45, 0.9], en: 'wood, then brick, under lead · unpainted', ur: 'لکڑی، پھر اینٹ، سیسے کے نیچے · بے رنگ' },
    { k: 'abbasid', at: [0, 13, 94], ph: [6, 7], cls: 'is-land-name', tr: [0.2, 0.85], en: 'the ʿAbbāsid northward extension · 161–165 AH', ur: 'عباسی شمالی توسیع · ۱۶۱–۱۶۵ ہجری' },
    { k: 'qaitbay', at: [0, 14, -31], ph: [7], cls: 'is-land-name', tr: [0.5, 0.9], en: 'Qaitbay rebuilds after the 1481 fire · 887–888 AH', ur: 'قایتبائی نے ۱۴۸۱ کی آگ کے بعد تعمیر نو کی · ۸۸۷–۸۸۸ ہجری' },
    { k: 'ottomanRoof', at: [-30, 17, 20], ph: [8], cls: 'is-land-name', tr: [0.06, 0.5], en: 'about 170 lead domes · the Majīdī roof', ur: 'تقریباً ۱۷۰ سیسے کے گنبد · مجیدی چھت' },
    { k: 'green', at: [17.5, 26, -10], ph: [8], cls: 'is-land-name is-event', tr: [0.42, 0.9], en: 'the green · 1837–38', ur: 'سبز رنگ · ۱۸۳۷–۳۸' },
    { k: 'threeDates', at: [17.5, 30, -10], ph: [8], cls: 'is-land-name', tr: [0.58, 0.95], en: 'dome 1279 · structure 1817–18 · green 1837–38', ur: 'گنبد ۱۲۷۹ · ڈھانچہ ۱۸۱۷–۱۸ · سبز ۱۸۳۷–۳۸' },
    { k: 'five', at: [-63, 54, 20], ph: [8], cls: 'is-land-name', tr: [0.15, 0.75], en: 'five minarets · 47.5–60 m', ur: 'پانچ میناریں · ۴۷٫۵–۶۰ میٹر' },
    { k: 'saudi1', at: [-52, 20, 34], ph: [9], cls: 'is-land-name', tr: [0.08, 0.55], en: 'east and west wings · 1952–55', ur: 'مشرقی و مغربی حصے · ۱۹۵۲–۵۵' },
    { k: 'ottomanHall', at: [0, 14, -14], ph: [9, 10], cls: 'is-land-name', tr: [0.2, 0.9], en: 'the Ottoman prayer hall, kept', ur: 'عثمانی نماز ہال، باقی' },
    { k: 'ten', at: [63, 108, -27], ph: [10], cls: 'is-land-name', tr: [0.03, 0.42], en: 'ten minarets · about 104 m', ur: 'دس میناریں · تقریباً ۱۰۴ میٹر' },
    { k: 'sliding', at: [0, 30, 90], ph: [10], cls: 'is-land-name', tr: [0.30, 0.62], en: '27 retractable domes · 1985–94', ur: '۲۷ کھلنے والے گنبد · ۱۹۸۵–۹۴' },
    { k: 'umbrellas', at: [0, 13.5, 50], ph: [10], cls: 'is-land-name', tr: [0.34, 0.64], en: 'the courtyard umbrellas · open by day, folded at night', ur: 'صحن کے سائے بان · دن کو کھلتی ہیں، رات کو جمع' },
    { k: 'court10', at: [0, 3.8, 52], ph: [10], cls: 'is-land-name', tr: [0.48, 0.78], en: 'the courtyard the first mosque was built around', ur: 'وہ صحن جس کے گرد پہلی مسجد بنی' },
    { k: 'hold', at: [12, 4.6, -13], ph: [10], cls: 'is-land-name is-event', tr: [0.60, 0.99], en: 'the burial chamber · no interior is shown', ur: 'قبرِ مبارک · اندر نہیں دکھایا گیا' },
    { k: 'three', at: [17.5, 5.4, -10], ph: [10], cls: 'is-land-name', tr: [0.68, 0.97], en: 'the Prophet (PBUH), Abū Bakr and ʿUmar (RA) are buried here', ur: 'نبی ﷺ، ابوبکر اور عمر رضی اللہ عنہما یہاں مدفون ہیں' },

    /* the plan set: names on the floor of the taken-apart building. Gated on
       teardown; the elements an era does not have are simply not in that
       era's build, so the anchors move with the era in enterEra. */
    { k: 'plan-court', at: [0, 3.4, 30], ph: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], when: tearOpen, cls: 'is-land-name', tr: null, en: 'the courtyard (ṣaḥn)', ur: 'کھلا صحن' },
    { k: 'plan-chamber', at: [18.6, 5.4, -10.5], ph: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], when: tearOpen, cls: 'is-land-name', tr: null, en: 'the burial chamber · closed', ur: 'قبرِ مبارک کا حجرہ · بند' },
    { k: 'plan-suffah', at: [0, 4.8, 40], ph: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], when: tearOpen, cls: 'is-land-name', tr: null, en: 'the ṣuffah · raised platform at the rear', ur: 'صفّہ · پشت پر اونچا سائبان' },
    { k: 'plan-maqsura', at: [0, 3.6, -20.5], ph: [4], when: tearOpen, cls: 'is-land-name', tr: null, en: 'the maqṣūra · ʿUthmān’s screen', ur: 'مقصورہ · عثمان کی جالی' },
    { k: 'plan-rawdah', at: [4.6, 2.8, -5.5], ph: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], when: tearOpen, cls: 'is-land-name', tr: null, en: 'the Rawḍah · the marked floor', ur: 'روضہ · نشان زدہ فرش' }
  ];
  var LANDL = LABELS.map(function (l) {
    var node = mkLabel(l.en, l.cls);
    return { el: node, v: new THREE.Vector3(l.at[0], l.at[1], l.at[2]), k: l.k, ph: l.ph, tRange: l.tr, def: l, when: l.when };
  });
  var LB = {};
  LANDL.forEach(function (it) { LB[it.k] = it; });
  function setLang(lang) {
    LANDL.forEach(function (it) {
      it.el.textContent = (lang === 'ur' ? it.def.ur : it.def.en);
    });
  }

  /* ------------------------------ phases and shots.
     Eleven eras, one continuous world. Every phase names its span; every shot
     carries its own portrait endpoint because a phone sees a narrow slice. */
  var DURS = [14, 13, 14, 14, 15, 18, 14, 16, 17, 15, 20];
  var PHASES = ERAS.map(function (E, i) {
    return { id: E.id, name: E.en, ur: E.ur, span: E.span, patron: E.patron, dur: DURS[i] };
  });
  var TOTAL = 0;
  PHASES.forEach(function (p) { TOTAL += p.dur; });

  var SHOTS = {
    first: [
      { t0: 0, t1: 1.001, p0: [58, 22, -43], p1: [38, 12, -27], l0: [0, 2.6, 0], l1: [0, 2.4, 2],
        portrait: { p0: [72, 32, -52], p1: [46, 18, -34], l0: [0, 2.6, 0], l1: [0, 2.4, 2] } }
    ],
    turning: [
      { t0: 0, t1: 0.46, p0: [44, 18, 39], p1: [36, 14, 30], l0: [0, 2.6, 5], l1: [0, 2.6, 3],
        portrait: { p0: [54, 26, 46], p1: [44, 21, 37], l0: [0, 2.6, 5], l1: [0, 2.6, 3] } },
      { t0: 0.46, t1: 1.001, p0: [-40, 17, -39], p1: [-31, 12, -29], l0: [0, 2.6, 0], l1: [0, 2.6, 1],
        portrait: { p0: [-52, 26, -47], p1: [-40, 19, -36], l0: [0, 2.6, 0], l1: [0, 2.6, 1] } }
    ],
    enlargement: [
      { t0: 0, t1: 1.001, p0: [76, 26, -56], p1: [98, 36, -70], l0: [-6, 2.6, 4], l1: [-10, 2.8, 6],
        portrait: { p0: [92, 38, -70], p1: [112, 50, -82], l0: [-6, 2.6, 4], l1: [-10, 2.8, 6] } }
    ],
    umar: [
      { t0: 0, t1: 1.001, p0: [-106, 31, -45], p1: [-132, 45, -22], l0: [-16, 3.2, 8], l1: [-18, 3.6, 10],
        portrait: { p0: [-132, 42, -58], p1: [-156, 56, -28], l0: [-16, 3.2, 8], l1: [-18, 3.6, 10] } }
    ],
    uthman: [
      { t0: 0, t1: 1.001, p0: [104, 46, -86], p1: [78, 54, -64], l0: [-14, 4, -6], l1: [-12, 5, 4],
        portrait: { p0: [132, 62, -104], p1: [102, 72, -82], l0: [-14, 4, -6], l1: [-12, 5, 4] } }
    ],
    umayyad: [
      { t0: 0, t1: 0.5, p0: [152, 64, -118], p1: [118, 70, -138], l0: [-14, 10, 20], l1: [-14, 12, 22],
        /* portrait: a steep three-quarter so the courtyard's depth runs up the
           tall frame and the whole footprint fits — the plan is the story */
        portrait: { p0: [88, 99, -70], p1: [76, 88, -60], l0: [0, 2, 0], l1: [0, 2, 2] } },
      { t0: 0.5, t1: 1.001, p0: [6, 10, 34], p1: [8, 8.5, 26], l0: [17.6, 4.2, 6], l1: [17.6, 3.8, 2],
        portrait: { p0: [4, 12, 38], p1: [7, 10, 30], l0: [17.6, 4.2, 6], l1: [17.6, 3.8, 2] } }
    ],
    abbasid: [
      { t0: 0, t1: 0.52, p0: [154, 66, 178], p1: [122, 54, 150], l0: [-6, 10, 52], l1: [-2, 12, 44],
        portrait: { p0: [186, 94, 212], p1: [148, 78, 180], l0: [-6, 10, 52], l1: [-2, 12, 44] } },
      { t0: 0.52, t1: 1.001, p0: [94, 40, 146], p1: [68, 34, 122], l0: [-4, 10, 74], l1: [-2, 9, 66],
        portrait: { p0: [116, 58, 172], p1: [86, 46, 144], l0: [-4, 10, 74], l1: [-2, 9, 66] } }
    ],
    dome: [
      /* the whole mosque at 888, then a held look at the chamber dome */
      { t0: 0, t1: 0.46, p0: [168, 84, -152], p1: [142, 74, -130], l0: [0, 14, 30], l1: [2, 15, 34],
        portrait: { p0: [214, 110, -192], p1: [180, 96, -164], l0: [0, 14, 30], l1: [2, 15, 34] } },
      { t0: 0.46, t1: 1.001, p0: [-14, 23, -50], p1: [-5, 21, -41], l0: [17.5, 14, -10], l1: [17.5, 15, -10],
        portrait: { p0: [-18, 26, -58], p1: [-7, 23, -47], l0: [17.5, 14, -10], l1: [17.5, 15, -10] } }
    ],
    ottoman: [
      { t0: 0, t1: 0.56, p0: [130, 52, -118], p1: [154, 78, -96], l0: [-6, 14, 26], l1: [0, 16, 30],
        portrait: { p0: [178, 82, -160], p1: [206, 112, -130], l0: [-6, 14, 26], l1: [0, 16, 30] } },
      { t0: 0.56, t1: 1.001, p0: [58, 34, 6], p1: [46, 38, 2], l0: [17.5, 20, -10], l1: [17.5, 21, -10],
        portrait: { p0: [78, 46, 16], p1: [64, 50, 10], l0: [17.5, 20, -10], l1: [17.5, 21, -10] } }
    ],
    saudi: [
      { t0: 0, t1: 0.54, p0: [242, 136, -222], p1: [218, 144, -198], l0: [0, 28, 40], l1: [0, 30, 42],
        portrait: { p0: [290, 178, -268], p1: [262, 188, -240], l0: [0, 28, 40], l1: [0, 30, 42] } },
      { t0: 0.54, t1: 1.001, p0: [-232, 120, 172], p1: [-206, 132, 150], l0: [0, 26, 30], l1: [0, 28, 32],
        portrait: { p0: [-280, 158, 212], p1: [-250, 174, 184], l0: [0, 26, 30], l1: [0, 28, 32] } }
    ],
    present: [
      { t0: 0, t1: 0.46, p0: [212, 92, -186], p1: [176, 80, -154], l0: [0, 24, 42], l1: [0, 27, 46],
        portrait: { p0: [260, 128, -230], p1: [216, 106, -192], l0: [0, 24, 42], l1: [0, 27, 46] } },
      { t0: 0.46, t1: 0.62, p0: [8.5, 3.8, -24.5], p1: [4.6, 3.4, -22.4], l0: [17.5, 3.0, -10], l1: [17.5, 2.7, -10],
        portrait: { p0: [10.6, 5.0, -27.0], p1: [5.6, 4.2, -24.2], l0: [17.5, 3.0, -10], l1: [17.5, 2.7, -10] } },
      { t0: 0.62, t1: 0.82, p0: [4.6, 3.4, -22.4], p1: [3.8, 3.25, -21.4], l0: [17.5, 2.7, -10], l1: [17.5, 2.6, -10],
        portrait: { p0: [5.6, 4.2, -24.2], p1: [4.6, 3.9, -22.8], l0: [17.5, 2.7, -10], l1: [17.5, 2.6, -10] } },
      { t0: 0.82, t1: 1.001, p0: [3.8, 3.25, -21.4], p1: [-13.0, 4.6, -14.5], l0: [17.5, 2.6, -10], l1: [10.0, 4.6, -10],
        portrait: { p0: [4.6, 3.9, -22.8], p1: [-10.0, 5.4, -15.6], l0: [17.5, 2.6, -10], l1: [10.0, 4.6, -10] } }
    ]
  };

  var LIMITS = ERAS.map(function (E) {
    var span = Math.max(E.x1 - E.x0, E.z1 - E.z0);
    return { rMin: 4, rMax: Math.max(90, span * 1.7 + 40), pan: Math.max(160, span * 1.6), yClear: 0.9 };
  });
  var SHADOW = ERAS.map(function (E) {
    var span = Math.max(E.x1 - E.x0, E.z1 - E.z0);
    return { b: Math.round(span * 0.62 + 18), cz: (E.z0 + E.z1) / 2, far: 440 + E.i * 46 };
  });

  var director = ENGINE.director(ctx);
  var clock = director.clock;
  var interior = ENGINE.interior(ctx, {
    ambient: 0.30, key: 0.55, color: 0xffd7a4, keyColor: 0xffc98c, from: [0, 30, -60]
  });
  var curEra = -1;

  var SUNBASE = { x: 150, y: 48, h: 0.30 };
  var C_DAWN = new THREE.Color(0xffd9a8), C_NOON = new THREE.Color(0xfff3de);
  function applyLight(era) {
    var k = (era - 1) / (ERAS.length - 1);
    var sh = SHADOW[era - 1];
    sky.sun.target.position.set(0, 0, sh.cz);
    sky.sun.position.set(150 + 46 * k, 48 + 74 * k, sh.cz + 74);
    sky.sun.intensity = 1.22 + 0.24 * k;
    sky.sun.color.setHex(k > 0.55 ? 0xffe9c2 : 0xffcb8e);
    sky.hemi.intensity = 0.30 + 0.10 * k;
    sky.fill.intensity = 0.14 + 0.04 * k;
    sky.rim.intensity = 0.26 - 0.10 * k;
    scene.fog.color.setHex(k > 0.5 ? 0xc9b79a : 0xbfa179);
    scene.fog.near = 240 + era * 26;
    scene.fog.far = 740 + era * 48;
    renderer.toneMappingExposure = 0.87 + 0.05 * k;
    SUNBASE.x = sky.sun.position.x; SUNBASE.y = sky.sun.position.y; SUNBASE.h = sky.hemi.intensity;
  }

  function enterEra(prev, i) {
    closeTearNow();
    startTransition(prev, i);
    director.setKeepOut(wallKeepOuts(ERAS[i]).concat([chamberBox()], i >= 7 ? [domeBox()] : []));
    director.setLimits(LIMITS[i]);
    var sh = SHADOW[i];
    ENGINE.shadowFor(sky, sh.b, { target: [0, 0, sh.cz], far: sh.far, map: MOBILE ? 1024 : 2048 });
    applyLight(i + 1);
    /* the crowds walk the plaza eras only */
    CROWD.bodies.visible = CROWD.heads.visible = i >= 9;
    /* the plan-set anchors ride the era: the courtyard and the ṣuffah stand
       where this era's plan puts them */
    var court = courtFor(ERAS[i]);
    if (LB['plan-court']) LB['plan-court'].v.set((court.x0 + court.x1) / 2, 3.4, (court.z0 + court.z1) / 2);
    if (LB['plan-suffah']) LB['plan-suffah'].v.set(0, 4.8, ERAS[i].z1 - 7.5);
  }

  function insideRoof(i, t) {
    if (i === 5) return t > 0.50 && t < 0.98;
    if (i === 10) return t > 0.55;
    return false;
  }



  function applyFrac(frac) {
    var info = director.phaseInfo(frac);
    var i = info.i, t = info.t;
    if (i !== curEra) { var prev = curEra; curEra = i; enterEra(prev, i); }
    if (i === 5) {
      var ab = BUILT[5].absorb;
      if (ab) {
        var k = easeIO(clamp01((t - 0.54) / 0.20));
        ab.scale.y = Math.max(0.012, 1 - 0.988 * k);
        ab.position.y = -0.02 * k;
        ab.visible = t < 0.94;
      }
    }
    interior.set(insideRoof(i, t) ? 1 : 0, 1);
    /* the present era's morning: the sun climbs and warms while the
       courtyard umbrellas unfold — fully open before the camera leaves the
       aerial for the hall; a scrub plays the whole morning */
    UMBOPEN = i === 10 ? smoothN(t, 0.16, 0.42) : 0;
    if (i === 10) {
      var mk = smoothN(t, 0.06, 0.9);
      sky.sun.position.y = SUNBASE.y + 56 * mk;
      sky.sun.position.x = SUNBASE.x + 26 * mk;
      sky.sun.color.copy(C_DAWN).lerp(C_NOON, mk);
      sky.hemi.intensity = SUNBASE.h + 0.06 * mk;
    }
    director.applyCamera(i, t);
  }

  ENGINE.runner(ctx, {
    phases: PHASES, shots: SHOTS, impacts: [], presets: {},
    director: director,
    portrait: { cap: 1.6 },
    labels: { landmarks: LANDL },
    applyFrac: applyFrac,
    setLang: setLang,
    frame: function (f) {
      interior.step(f.dt);
      /* play closes the teardown; the era change already did */
      if (f.playing && TEAR.open) setTear(false);
      var moving = stepTear(f.dt);
      if (moving) placeTear();
      stepTransition(f.dt);
      umbrellasApply(UMBOPEN);
      crowdStep(f.dt);
      birdsStep(f.dt, f.now);
      cloudsStep(f.dt);
      sunGlowStep();
      /* paused frames skip the shadow pass; parts moving need it live */
      if (moving || TRANS) renderer.shadowMap.needsUpdate = true;
    },
    api: {
      eras: function () {
        return ERAS.map(function (E) {
          return { id: E.id, span: E.span, patron: E.patron, extents: [E.x0, E.x1, E.z0, E.z1], qibla: E.qibla, features: USED[E.id].slice() };
        });
      },
      features: function (i) { return (USED[ERAS[i || 0].id] || []).slice(); },
      anachronism: function () {
        var bad = [];
        ERAS.forEach(function (E) {
          USED[E.id].forEach(function (id) {
            var r = REGISTER[id];
            if (!r) { bad.push({ era: E.id, el: id, missing: true }); return; }
            if (r.render === 'hidden') bad.push({ era: E.id, el: id, hidden: true });
            if (r.ah !== null && r.ah > E.year) bad.push({ era: E.id, el: id, introduced: r.ah, year: E.year });
          });
        });
        return bad;
      },
      chamber: function () {
        var p = camera.position;
        var c = director.camInfo();
        return {
          inside: p.x > CHAMBER.x0 && p.x < CHAMBER.x1 && p.z > CHAMBER.z0 && p.z < CHAMBER.z1 && p.y < 4.6,
          at: [+p.x.toFixed(2), +p.y.toFixed(2), +p.z.toFixed(2)],
          centre: [CHAMBER_C.x, 2, CHAMBER_C.z],
          look: c.l, mode: c.mode, keepOut: director.keepOut().length
        };
      },
      register: function () { return REGISTER; },
      extents: function () { return ERAS.map(function (E) { return [E.x0, E.x1, E.z0, E.z1]; }); },
      turntableOffChamber: function () {
        var c = director.camInfo();
        var d = Math.hypot(c.tgt[0] - CHAMBER_C.x, c.tgt[2] - CHAMBER_C.z);
        return { dist: +d.toFixed(2), off: d > 4.6 };
      },
      teardown: function (v) {
        if (v === undefined) setTear(!TEAR.open);
        else setTear(!!v);
        return TEAR.open;
      },
      tear: function () { return { open: TEAR.open, amt: +TEAR.amt.toFixed(3) }; },
      parts: function (i) {
        var b = BUILT[i === undefined ? curEra : i];
        if (!b) return null;
        var out = {};
        for (var n in b.parts) {
          out[n] = { vis: b.parts[n].visible, y: +b.parts[n].position.y.toFixed(2), sig: b.sigs[n] };
        }
        return out;
      },
      steady: function (i) {
        var A = BUILT[i], B = BUILT[i + 1];
        if (!A || !B) return null;
        var names = {}, n, out = { from: i, to: i + 1, steady: [], change: [] };
        for (n in A.parts) names[n] = 1;
        for (n in B.parts) names[n] = 1;
        for (n in names) (A.parts[n] && B.parts[n] && A.sigs[n] === B.sigs[n] ? out.steady : out.change).push(n);
        out.steady.sort(); out.change.sort();
        return out;
      }
    }
  });
})();
