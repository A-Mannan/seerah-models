Promise.all([window.SCENE_CRAFT_TREES ? SCENE_CRAFT_TREES.ready : Promise.resolve(true), window.VEG2C_PLANTS ? VEG2C_PLANTS.ready : Promise.resolve(true), window.__mountsReady ? __mountsReady : Promise.resolve(true)]).then(function(){
Promise.all([window.SCENE_CRAFT_TREES ? SCENE_CRAFT_TREES.ready : Promise.resolve(true), window.VEG2C_PLANTS ? VEG2C_PLANTS.ready : Promise.resolve(true)]).then(function(){
/* Makkah · Fatḥ Makkah in 3D — the Makkah scene module.
   The valley city in Ramadan 8 AH: the Ka'bah in the open Ḥaram, the houses
   crowding its edge, the two passes, the camp at Marr al-Ẓahrān with its
   fires, the columns at dawn, the skirmish at al-Khandamah, and the House
   cleared. Eight phases on the shared ENGINE; this file carries only
   Makkah's ground, city, layout, standards, shots and copy.
   The Prophet ﷺ is never depicted; no figure shows a face; the station is
   the white banner, the she-camel and the empty ground. Named acts ride on
   standards, stones and labels.
   Claims: data/ledger/makkah.json (MAK-001 … MAK-032). */
(function () {
  'use strict';
  var __vegRandomState=123456789; window.SCENE_CRAFT_RANDOM=function(){__vegRandomState=(Math.imul(1664525,__vegRandomState)+1013904223)>>>0;return __vegRandomState/4294967296;};
  var __vegRandomState=123456789; window.SCENE_CRAFT_RANDOM=function(){__vegRandomState=(Math.imul(1664525,__vegRandomState)+1013904223)>>>0;return __vegRandomState/4294967296;};
  var U = ENGINE.util;
  var easeIO = U.easeIO, clamp01 = U.clamp01, smoothN = U.smoothN, fbm = ENGINE.fbm;
  var ctx = ENGINE.boot({
    failText: 'The 3D city needs WebGL. The graded ledger in data/ledger/makkah.json carries every fact.',
    grade: false, linearFog: true, fogColor: 0xc7b397, fogNear: 265, fogFar: 780
  });
  if (!ctx) return;
  var canvas = ctx.canvas, labelBox = ctx.labelBox, reduce = ctx.reduce, MOBILE = ctx.MOBILE;
  var renderer = ctx.renderer, scene = ctx.scene, camera = ctx.camera;
  function sceneCraftEnginePalm(x,z,h,lean,simple) {
    var g = window.SCENE_CRAFT_TREES && SCENE_CRAFT_TREES.enginePalm(ctx,heightAt,x,z,h,lean,simple);
    return g || props['palm'](x,z,h,lean,simple);
  }
  function sceneCraftPalmGrove(x,z,w,d,n,opts) {
    var g = window.SCENE_CRAFT_TREES && SCENE_CRAFT_TREES.palmGrove(ctx,heightAt,x,z,w,d,n,opts);
    return g || props['palmGrove'](x,z,w,d,n,opts);
  }
  function sceneCraftEnginePalm(x,z,h,lean,simple) {
    var g = window.SCENE_CRAFT_TREES && SCENE_CRAFT_TREES.enginePalm(ctx,heightAt,x,z,h,lean,simple);
    return g || props['palm'](x,z,h,lean,simple);
  }
  function sceneCraftPalmGrove(x,z,w,d,n,opts) {
    var g = window.SCENE_CRAFT_TREES && SCENE_CRAFT_TREES.palmGrove(ctx,heightAt,x,z,w,d,n,opts);
    return g || props['palmGrove'](x,z,w,d,n,opts);
  }

  /* ------------------------------ a pre-dawn valley, warming to morning.
     The town sits in a bowl of dark granite; the key is low and east. The camp
     phase takes the sky down to night and lifts it again at the entry. */
  var sky = ENGINE.sky(ctx, {
    zenith: 0x35516f, horizon: 0xdcb995, skyCurve: 0.48,
    stars: 340, starOpacity: 0.0,
    moon: true, moonPos: [-210, 96, -300], moonOpacity: 0.10,
    hemiSky: 0xafb6bc, hemiGround: 0x4b4336, hemi: 0.50,
    sunColor: 0xffd7a6, sun: 1.14, sunPos: [190, 58, 44], shadowBounds: 250, shadowFar: 600,
    fillColor: 0x8fa4b8, fill: 0.24, fillPos: [-110, 46, 80],
    rimColor: 0xffe2bc, rim: 0.26, rimPos: [20, 22, 120]
  });

  /* ------------------------------ the ground of Makkah.
     Axes: +x east, +z north. The Ka'bah is the origin; the Ḥaram is the flat
     open square around it; the town fills the bowl to its edge; the two passes
     are the only level ways out (upper north-west, lower south). Marr al-Ẓahrān
     lies on its shelf beyond the north-west wall; the road to Ḥunayn climbs the
     eastern saddle. (MAK-001 … MAK-013) */
  var HARAM = { x0: -60, x1: 60, z0: -48, z1: 48 };
  var SAFA = { x: 40, z: -30 };
  var MARWAH = { x: 46, z: 30 };
  var HAJUN = { x: -28, z: 80 };
  var CAMP = { x: -160, z: 176 };
  var WATEER = { x: -112, z: -152 };
  var UPPER = { x: -34, z: 168 };
  var LOWER = { x: 8, z: -168 };
  var MARKET = { x: 24, z: -50 };

  function cityMask(x, z) {
    return 1 - smoothN(Math.max(Math.abs(x) / 154, Math.abs(z - 2) / 188), 0.82, 1.04);
  }
  function passMask(x, z) {
    var n = (1 - smoothN(Math.abs(x + 34), 12, 40)) * (1 - smoothN(Math.abs(z - 178), 20, 84));
    var s = (1 - smoothN(Math.abs(x - 8), 12, 40)) * (1 - smoothN(Math.abs(z + 184), 20, 80));
    return Math.max(n, s);
  }
  function campMask(x, z) {
    return 1 - smoothN(Math.hypot(x - CAMP.x, z - CAMP.z), 38, 76);
  }
  function heightAt(x, z) {
    var flat = Math.max(cityMask(x, z), passMask(x, z), campMask(x, z));
    /* the town shelf: almost level, with a low grit ripple outside it */
    var h = (fbm(x * 0.012 + 4.1, z * 0.012 + 2.7, 3) - 0.5) * 5.2 * (1 - 0.92 * flat);
    /* the granite walls of the valley, east and west */
    var wall = Math.max(smoothN(-x, 148, 272), smoothN(x, 158, 288));
    h += wall * (44 + 58 * fbm(x * 0.016 + 1.7, z * 0.016 + 5.3, 3));
    /* Abū Qubays in the east and Quʿayqiʿān in the west */
    h += 38 * Math.exp(-((x - 208) * (x - 208) + (z + 44) * (z + 44)) / 5200);
    h += 27 * Math.exp(-((x + 208) * (x + 208) + (z - 60) * (z - 60)) / 6600);
    /* the north and south walls; the two passes are the gaps */
    var north = smoothN(z, 184, 322);
    h += north * (38 + 44 * fbm(x * 0.018 + 3.1, z * 0.018 + 0.7, 3));
    var south = smoothN(-z, 186, 332);
    h += south * (36 + 44 * fbm(x * 0.018 + 5.1, z * 0.018 + 1.7, 3));
    /* level the town, the camp shelf and the two approach corridors */
    h *= (1 - 0.95 * flat);
    /* the eastern saddle the Ḥunayn road climbs */
    var east = smoothN(x, 160, 285);
    var roadE = 1 - smoothN(Math.abs(z - (x - 50) * 0.42), 18, 56);
    h -= east * 28 * roadE * (1 - flat);
    h += (fbm(x * 0.05, z * 0.05, 2) - 0.5) * 0.5 * (1 - flat);
    /* the Ḥaram is dead level */
    if (x > HARAM.x0 && x < HARAM.x1 && z > HARAM.z0 && z < HARAM.z1) h = 0;
    return h;
  }

  /* ------------------------------ roads.
     A north road from the upper pass, a south road from the lower, a west lane
     the side-valley column takes, and the east road to Ḥunayn. */
  var ROAD_N = [[-40, 212], [-36, 178], [-28, 142], [-18, 104], [-8, 70], [-6, 46]];
  var ROAD_S = [[8, -208], [8, -176], [10, -132], [9, -90], [8, -52]];
  var ROAD_W = [[-72, -206], [-62, -162], [-58, -118], [-56, -72], [-54, -28]];
  var ROAD_E = [[52, 2], [86, 12], [124, 28], [164, 48], [210, 70]];
  var ROAD_NW = [[-40, 212], [-86, 226], [-132, 214], [-162, 190], [-166, 160]];

  function polyDist(x, z, pts) {
    var best = 1e9;
    for (var i = 0; i < pts.length - 1; i++) {
      var ax = pts[i][0], az = pts[i][1], bx = pts[i + 1][0], bz = pts[i + 1][1];
      var dx = bx - ax, dz = bz - az;
      var L = dx * dx + dz * dz;
      var t = L ? clamp01(((x - ax) * dx + (z - az) * dz) / L) : 0;
      var px = ax + dx * t, pz = az + dz * t;
      var d = Math.hypot(x - px, z - pz);
      if (d < best) best = d;
    }
    return best;
  }
  function nearRoad(x, z) {
    return polyDist(x, z, ROAD_N) < 16 || polyDist(x, z, ROAD_S) < 17 ||
      polyDist(x, z, ROAD_W) < 13 || polyDist(x, z, ROAD_E) < 18;
  }
  function inHaram(x, z) {
    return x > HARAM.x0 && x < HARAM.x1 && z > HARAM.z0 && z < HARAM.z1;
  }

  var ROCK_LO = new THREE.Color(0x575248);
  var ROCK_HI = new THREE.Color(0xa89d86);
  var PAVE_COL = new THREE.Color(0xcfc2a5);
  var DUST_COL = new THREE.Color(0xb5a58a);
  var ROAD_COL = new THREE.Color(0xc3b393);
  var CAMP_COL = new THREE.Color(0xbaa98d);
  var ROCK = new THREE.Color();
  function colorAt(x, z, y, base) {
    var c = base.clone();
    var pave = fbm(x * 0.036 + 7.2, z * 0.036 + 1.4, 3);
    if (pave > 0.58) c.lerp(PAVE_COL, (pave - 0.58) * 0.9);
    if (inHaram(x, z)) c.lerp(PAVE_COL, 0.52);
    if (polyDist(x, z, ROAD_S) < 12 || polyDist(x, z, ROAD_N) < 11 || polyDist(x, z, ROAD_E) < 13) {
      c.lerp(ROAD_COL, 0.45);
    }
    if (cityMask(x, z) > 0.5) c.lerp(DUST_COL, 0.20);
    if (campMask(x, z) > 0.4) c.lerp(CAMP_COL, 0.28);
    /* granite above the shelf; bedding planes read as weather, not strata cake */
    var t = smoothN(y, 2.2, 12.0);
    if (t > 0.02) {
      var strata = 0.5 + 0.5 * Math.sin(y * 0.9 + fbm(x * 0.05, z * 0.05, 2) * 4.0);
      ROCK.copy(ROCK_LO).lerp(ROCK_HI, 0.20 + 0.44 * strata);
      /* the walls darken with height; the peaks read as bare granite */
      ROCK.lerp(ROCK_LO, smoothN(y, 20, 70) * 0.35);
      c.lerp(ROCK, t * 0.88);
    }
    return c;
  }

  ENGINE.ground(ctx, heightAt, {
    base: '#b8a990', repeat: 40, bumpScale: 0.12,
    sand: 0xb3a48a, crest: 0xc6b79c, trough: 0x837966, grit: 0x9c8f78,
    size: 780, seg: 300, colorAt: colorAt,
    light: '#f6f0e2', dark: '#5f594c', scoreAlpha: 0.06
  });

  var props = ENGINE.props(ctx, heightAt);
  var cast = ENGINE.cast(ctx);
  var merge = ENGINE.merge;
  var WAVERS = cast.wavers;

  props.scrubField(MOBILE ? 60 : 100, 29);
  props.pebbleField(MOBILE ? 160 : 280, -120, -28, 240, 62);
  /* granite breasts at the foot of the walls and the two passes */
  props.rock(-144, 64, 3.0); props.rock(-152, -6, 2.4); props.rock(-146, -116, 2.6);
  props.rock(150, 34, 2.8); props.rock(158, -74, 2.4); props.rock(142, 96, 2.2);
  props.rock(-44, 194, 2.0); props.rock(26, 196, 1.8);
  props.rock(18, -198, 2.2); props.rock(-30, -202, 1.7);
  props.rock(-104, 172, 1.6); props.rock(-196, 144, 2.2);
  props.rock(96, 150, 2.0); props.rock(196, 46, 2.6);

  /* the palm country of the wadi floor, outside the town core */
  sceneCraftPalmGrove(-118, -118, 38, 30, 22);
  sceneCraftPalmGrove(102, -116, 36, 28, 20);
  sceneCraftPalmGrove(122, 84, 34, 26, 18);
  sceneCraftPalmGrove(-132, 88, 30, 26, 16);
  sceneCraftPalmGrove(-96, 214, 26, 20, 12);

  /* scrub on the slopes that close the valley */
  (function slopeScrub(n, seed) {
    var geo = new THREE.ConeGeometry(0.15, 0.55, 4, 1);
    var mesh = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ color: 0x6f6749 }), n);
    var d = new THREE.Object3D();
    for (var i = 0; i < n; i++) {
      var hx = Math.abs(Math.sin((i + seed) * 12.9898) * 43758.5453) % 1;
      var hz = Math.abs(Math.sin((i + seed) * 78.233) * 19341.17) % 1;
      var side = i % 2 ? 1 : -1;
      var px = side * (128 + hx * 62), pz = -170 + hz * 330;
      var gy = heightAt(px, pz);
      if (gy < 3) { px *= 1.12; gy = heightAt(px, pz); }
      var sc = 0.6 + (Math.abs(Math.sin((i + 3) * 3.7) * 811) % 1) * 1.3;
      d.position.set(px, gy + 0.12 * sc, pz);
      d.rotation.set((hz - 0.5) * 0.4, hx * 6.28, (hx - 0.5) * 0.4);
      d.scale.set(sc, sc, sc);
      d.updateMatrix();
      mesh.setMatrixAt(i, d.matrix);
    }
    mesh.receiveShadow = true;
    scene.add(mesh);
  })(MOBILE ? 80 : 150, 47);

  /* ------------------------------ roads as ribbons */
  function roadRibbon(pts, width, color) {
    var pos = [], nor = [], idx = [];
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i];
      var q = pts[Math.min(pts.length - 1, i + 1)];
      var o = pts[Math.max(0, i - 1)];
      var tx = q[0] - o[0], tz = q[1] - o[1];
      var l = Math.hypot(tx, tz) || 1;
      var nx = -tz / l, nz = tx / l;
      var y = heightAt(p[0], p[1]) + 0.05;
      pos.push(p[0] + nx * width / 2, y, p[1] + nz * width / 2);
      pos.push(p[0] - nx * width / 2, y, p[1] - nz * width / 2);
      nor.push(0, 1, 0, 0, 1, 0);
    }
    for (var k = 0; k < pts.length - 1; k++) {
      var a = k * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    geo.setIndex(idx);
    var m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: color || 0xc4b494 }));
    m.receiveShadow = true;
    scene.add(m);
    return m;
  }
  roadRibbon(ROAD_N, 7.0);
  roadRibbon(ROAD_S, 8.0);
  roadRibbon(ROAD_W, 4.4, 0xbaaa8a);
  roadRibbon(ROAD_E, 5.4, 0xbfae8e);
  roadRibbon(ROAD_NW, 4.2, 0xb6a686);

  /* ------------------------------ textures for the House and the Ḥaram */
  function canvasTex(w, h, draw, rx, ry) {
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'));
    var t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx || 1, ry || 1);
    if (renderer.capabilities.getMaxAnisotropy) t.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    return t;
  }
  var pavingTex = canvasTex(256, 256, function (g) {
    g.fillStyle = '#d7c9ad'; g.fillRect(0, 0, 256, 256);
    for (var i = 0; i < 5200; i++) {
      var v = 160 + SCENE_CRAFT_RANDOM() * 70;
      g.fillStyle = 'rgba(' + (v + 16) + ',' + (v + 10) + ',' + (v - 8) + ',' + (0.14 + SCENE_CRAFT_RANDOM() * 0.22) + ')';
      g.fillRect(SCENE_CRAFT_RANDOM() * 256, SCENE_CRAFT_RANDOM() * 256, 1 + SCENE_CRAFT_RANDOM() * 2.2, 1 + SCENE_CRAFT_RANDOM() * 2.2);
    }
    g.strokeStyle = 'rgba(92,84,68,0.20)';
    for (var x = 0; x < 256; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
    for (var y = 0; y < 256; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); }
    g.strokeStyle = 'rgba(255,248,230,0.16)';
    for (var x2 = 2; x2 < 256; x2 += 32) { g.beginPath(); g.moveTo(x2, 0); g.lineTo(x2, 256); g.stroke(); }
  }, 12, 9);

  var kiswaTex = canvasTex(128, 128, function (g) {
    /* the covering hangs in panels: a seam at the tile edge and a soft sheen
       down each panel, no inscription and no motif invented */
    g.fillStyle = '#171512'; g.fillRect(0, 0, 128, 128);
    for (var i = 0; i < 1400; i++) {
      var a = 0.025 + SCENE_CRAFT_RANDOM() * 0.05;
      g.strokeStyle = 'rgba(170,150,110,' + a + ')';
      var x = SCENE_CRAFT_RANDOM() * 128, y = SCENE_CRAFT_RANDOM() * 128;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + 4 + SCENE_CRAFT_RANDOM() * 6, y); g.stroke();
    }
    /* the panel seam and its lit fold */
    g.strokeStyle = 'rgba(0,0,0,0.9)'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(1, 0); g.lineTo(1, 128); g.stroke();
    g.strokeStyle = 'rgba(206,182,132,0.20)'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(6, 0); g.lineTo(6, 128); g.stroke();
    g.strokeStyle = 'rgba(206,182,132,0.14)'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(122, 0); g.lineTo(122, 128); g.stroke();
  }, 8, 2);

  var hizamTex = canvasTex(512, 96, function (g) {
    /* the belt of the covering: black cloth with gold embroidery. The marks
       are an interlace, not an inscription — no name or verse is invented. */
    g.fillStyle = '#15130f'; g.fillRect(0, 0, 512, 96);
    g.fillStyle = '#c9a24a';
    g.fillRect(0, 5, 512, 4); g.fillRect(0, 87, 512, 4);
    g.strokeStyle = 'rgba(233,201,130,0.5)'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(0, 12.5); g.lineTo(512, 12.5); g.stroke();
    g.beginPath(); g.moveTo(0, 83.5); g.lineTo(512, 83.5); g.stroke();
    g.strokeStyle = '#c9a24a'; g.lineWidth = 2.4;
    for (var x = 12; x < 512; x += 24) {
      g.beginPath(); g.arc(x, 48, 11, 0, Math.PI * 2); g.stroke();
      g.beginPath(); g.arc(x + 12, 48, 5, 0.3, Math.PI * 1.7); g.stroke();
    }
    g.fillStyle = '#dcb75f';
    for (var d = 24; d < 512; d += 48) {
      g.beginPath(); g.arc(d, 30, 2.0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(d, 66, 2.0, 0, Math.PI * 2); g.fill();
    }
  }, 3, 1);

  var sitaraTex = canvasTex(128, 256, function (g) {
    /* a plain hanging with an embroidered border: no inscription invented */
    g.fillStyle = '#14110d'; g.fillRect(0, 0, 128, 256);
    g.strokeStyle = '#b8933f'; g.lineWidth = 2; g.strokeRect(6, 6, 116, 244);
    g.strokeStyle = 'rgba(216,184,119,0.35)'; g.lineWidth = 1;
    g.strokeRect(11, 11, 106, 234);
    g.strokeStyle = '#b8933f'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(64, 26); g.lineTo(76, 46); g.lineTo(64, 66); g.lineTo(52, 46); g.closePath(); g.stroke();
    g.beginPath(); g.moveTo(64, 190); g.lineTo(76, 210); g.lineTo(64, 230); g.lineTo(52, 210); g.closePath(); g.stroke();
    g.strokeStyle = 'rgba(184,147,63,0.55)'; g.lineWidth = 1;
    for (var sy = 78; sy < 186; sy += 12) { g.beginPath(); g.moveTo(34, sy); g.lineTo(94, sy); g.stroke(); }
  }, 1, 1);

  /* ------------------------------ the Ḥaram floor */
  var paving = new THREE.Mesh(
    new THREE.BoxGeometry(HARAM.x1 - HARAM.x0 - 2, 0.16, HARAM.z1 - HARAM.z0 - 2),
    new THREE.MeshLambertMaterial({ map: pavingTex, color: 0xf0e3c7 })
  );
  paving.position.set(0, 0.02, 0);
  paving.receiveShadow = true;
  scene.add(paving);
  /* the darker stone band inside the lip keeps the square from floating */
  (function haramBand() {
    var g = new THREE.Group();
    var m = new THREE.MeshLambertMaterial({ color: 0xa8997f });
    var W = HARAM.x1 - HARAM.x0 - 5, D = HARAM.z1 - HARAM.z0 - 5;
    [[0, HARAM.z0 + 2.6, W, 1.9], [0, HARAM.z1 - 2.6, W, 1.9],
      [HARAM.x0 + 2.6, 0, 1.9, D], [HARAM.x1 - 2.6, 0, 1.9, D]].forEach(function (e) {
      var b = new THREE.Mesh(new THREE.BoxGeometry(e[2], 0.08, e[3]), m);
      b.position.set(e[0], 0.12, e[1]); b.receiveShadow = true; g.add(b);
    });
    merge.mergeMeshList(merge.collectMergeable(g), g, true);
    scene.add(g);
  })();
  /* the low stone lip of the open square */
  (function haramLip() {
    var m = new THREE.MeshLambertMaterial({ color: 0x9e927c });
    var W = HARAM.x1 - HARAM.x0, D = HARAM.z1 - HARAM.z0;
    [[0, HARAM.z0, W, 0.7], [0, HARAM.z1, W, 0.7], [HARAM.x0, 0, D, 0.7], [HARAM.x1, 0, D, 0.7]].forEach(function (e) {
      var seg = new THREE.Mesh(new THREE.BoxGeometry(e[2], 0.34, e[3]), m);
      seg.position.set(e[0], heightAt(e[0], e[1]) + 0.17, e[1]);
      if (e[3] === 0.7) seg.rotation.y = 0; else seg.rotation.y = Math.PI / 2;
      seg.castShadow = true; seg.receiveShadow = true;
      scene.add(seg);
    });
  })();

  /* ------------------------------ the Ka'bah.
     One cube under its black covering, the gold ḥizām, the door on the
     north-east face, the Black Stone corner, the mīzāb over the Ḥijr side.
     Never opened on screen beyond a dark doorway; no image is recreated. */
  var kaaba = new THREE.Group();
  kaaba.position.set(0, 0.08, 0);
  kaaba.userData.keep = true;
  var KW = 11.4, KD = 12.4, KH = 10.8;
  var KB = 0.34;   /* the shadharwān: the marble base the covering hangs over */
  /* the covering is cloth over a volume, not a black void: a soft sheen and
     a barely-there emissive keep the shaded faces readable */
  var kiswaM = new THREE.MeshStandardMaterial({ map: kiswaTex, color: 0x2a2620, roughness: 0.62, metalness: 0.02, emissive: 0x070605 });
  var goldM = new THREE.MeshStandardMaterial({ color: 0xd0a94f, roughness: 0.42, metalness: 0.16, emissive: 0x241804 });
  var goldTexM = new THREE.MeshStandardMaterial({ map: hizamTex, color: 0xffffff, roughness: 0.46, metalness: 0.14, emissive: 0x140e03 });
  var marble = new THREE.MeshLambertMaterial({ color: 0xb0a58f });

  var body = new THREE.Mesh(new THREE.BoxGeometry(KW, KH, KD), kiswaM);
  body.position.y = KB + KH / 2;
  body.castShadow = true; body.receiveShadow = true;
  kaaba.add(body);
  /* the shadharwān: two shallow marble steps, so the House stands and does not sit */
  var shad1 = new THREE.Mesh(new THREE.BoxGeometry(KW + 1.7, 0.16, KD + 1.7), new THREE.MeshLambertMaterial({ color: 0xb8ad96 }));
  shad1.position.y = 0.08; shad1.castShadow = true; shad1.receiveShadow = true; kaaba.add(shad1);
  var shad2 = new THREE.Mesh(new THREE.BoxGeometry(KW + 0.95, 0.16, KD + 0.95), marble);
  shad2.position.y = 0.24; shad2.castShadow = true; shad2.receiveShadow = true; kaaba.add(shad2);
  /* the hem: the covering flares over the base instead of ending in a line */
  var hem = new THREE.Mesh(new THREE.BoxGeometry(KW + 0.34, 0.60, KD + 0.34),
    new THREE.MeshStandardMaterial({ color: 0x17140f, roughness: 0.82, metalness: 0.02 }));
  hem.position.y = KB + 0.30; hem.castShadow = true; hem.receiveShadow = true; kaaba.add(hem);
  /* the ḥizām: a wide embroidered belt, and the gold selvedge at the top */
  var band = new THREE.Mesh(new THREE.BoxGeometry(KW + 0.12, 0.92, KD + 0.12), goldTexM);
  band.position.y = KB + 6.95; band.castShadow = true; kaaba.add(band);
  var capBand = new THREE.Mesh(new THREE.BoxGeometry(KW + 0.14, 0.22, KD + 0.14), goldM);
  capBand.position.y = KB + KH - 0.13; capBand.castShadow = true; kaaba.add(capBand);
  /* the mīzāb on the west wall, over the Ḥijr side */
  var mizab = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.16, 0.3), goldM);
  mizab.position.set(-KW / 2 - 0.62, KB + KH + 0.03, -1.7);
  mizab.rotation.z = -0.13; mizab.castShadow = true; kaaba.add(mizab);
  var mizabLip = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.22, 0.34), new THREE.MeshLambertMaterial({ color: 0xa07f3a }));
  mizabLip.position.set(-KW / 2 - 1.36, KB + KH - 0.10, -1.7); kaaba.add(mizabLip);
  /* the door, raised, on the north-east face (+z) */
  var door = new THREE.Group();
  var doorGold = new THREE.MeshStandardMaterial({ color: 0xa8843a, roughness: 0.46, metalness: 0.20, emissive: 0x1a1204 });
  var doorPanel = new THREE.Mesh(new THREE.BoxGeometry(2.2, 4.3, 0.16), doorGold);
  doorPanel.position.set(0, 0, 0.02); door.add(doorPanel);
  /* the dark chasing: a border and two bands cut into the gold face */
  var chase = new THREE.MeshLambertMaterial({ color: 0x241a0c });
  [[0, 2.0, 1.92, 0.07], [0, -2.0, 1.92, 0.07], [-0.93, 0, 0.07, 3.94], [0.93, 0, 0.07, 3.94]].forEach(function (f) {
    var bar = new THREE.Mesh(new THREE.BoxGeometry(f[2], f[3], 0.05), chase);
    bar.position.set(f[0], f[1], 0.11); door.add(bar);
  });
  [-0.62, 0.62].forEach(function (yy) {
    var b = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.09, 0.05), chase);
    b.position.set(0, yy, 0.11); door.add(b);
  });
  /* the leaf's centre joint and the shadow under the lintel */
  var joint = new THREE.Mesh(new THREE.BoxGeometry(0.07, 3.94, 0.05), chase);
  joint.position.set(0, 0, 0.12); door.add(joint);
  var lintelShade = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.16, 0.05), new THREE.MeshLambertMaterial({ color: 0x0f0b06 }));
  lintelShade.position.set(0, 2.02, 0.12); door.add(lintelShade);
  /* a gold boss in the middle of the leaf */
  var boss = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.06, 10), goldM);
  boss.rotation.x = Math.PI / 2; boss.position.set(0, 1.32, 0.13); door.add(boss);
  /* the raised gold frame around the leaf */
  [[0, 2.2, 2.55, 0.16], [0, -2.2, 2.55, 0.16], [-1.22, 0, 0.16, 4.55], [1.22, 0, 0.16, 4.55]].forEach(function (f) {
    var bar = new THREE.Mesh(new THREE.BoxGeometry(f[2], f[3], 0.08), goldM);
    bar.position.set(f[0], f[1], 0.13); door.add(bar);
  });
  door.position.set(3.0, KB + 2.45, KD / 2 + 0.06);
  kaaba.add(door);
  /* the sitara beside the door */
  var sitara = new THREE.Mesh(new THREE.BoxGeometry(2.5, 5.2, 0.09), new THREE.MeshLambertMaterial({ map: sitaraTex, color: 0xd8b877 }));
  sitara.position.set(-0.35, KB + 3.55, KD / 2 + 0.04);
  sitara.rotation.x = 0.012;
  kaaba.add(sitara);
  /* two fold shadows, so the hanging reads as cloth */
  [-0.62, 0.55].forEach(function (xx) {
    var f = new THREE.Mesh(new THREE.BoxGeometry(0.14, 5.2, 0.02), new THREE.MeshLambertMaterial({ color: 0x0d0b08 }));
    f.position.set(-0.35 + xx, KB + 3.55, KD / 2 + 0.10); f.rotation.x = 0.012; kaaba.add(f);
  });
  var fringe = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.07, 0.12), goldM);
  fringe.position.set(-0.35, KB + 0.95, KD / 2 + 0.09); kaaba.add(fringe);
  /* the Black Stone corner: the eastern corner, nearest the door */
  var stoneFrame = new THREE.Group();
  /* the corner band: a gold strip on each face, the stone set in the angle */
  var sfZ = new THREE.Mesh(new THREE.BoxGeometry(0.34, 1.52, 0.07), goldM);
  sfZ.position.set(0, 1.55, 0.03); stoneFrame.add(sfZ);
  var sfX = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.52, 0.34), goldM);
  sfX.position.set(0.03, 1.55, 0); stoneFrame.add(sfX);
  /* the stone is set in a gold plate so it reads against the black cloth */
  var plate = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.96, 0.10), goldM);
  plate.position.set(-0.06, 1.55, 0.17); stoneFrame.add(plate);
  var sStone = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.62, 0.08), new THREE.MeshLambertMaterial({ color: 0x0d0b08 }));
  sStone.position.set(-0.06, 1.55, 0.23); stoneFrame.add(sStone);
  var sShine = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.20, 0.05), new THREE.MeshLambertMaterial({ color: 0x2e2921 }));
  sShine.position.set(-0.12, 1.66, 0.27); sShine.rotation.z = 0.4; stoneFrame.add(sShine);
  stoneFrame.position.set(KW / 2 - 0.02, KB, KD / 2 - 0.02);
  kaaba.add(stoneFrame);
  /* roof furniture: the low parapet and the covering's edge */
  /* the roof is pale stone, open to the sky, with a low parapet */
  var roofStone = new THREE.MeshLambertMaterial({ color: 0x877c68 });
  var roof = new THREE.Mesh(new THREE.BoxGeometry(KW - 0.16, 0.12, KD - 0.16), roofStone);
  roof.position.y = KB + KH + 0.02; roof.receiveShadow = true; kaaba.add(roof);
  [[0, (KD - 0.3) / 2, KW - 0.3, 0.18], [0, -(KD - 0.3) / 2, KW - 0.3, 0.18]].forEach(function (r) {
    var b = new THREE.Mesh(new THREE.BoxGeometry(r[2], 0.34, r[3]), roofStone);
    b.position.set(r[0], KB + KH + 0.19, r[1]); b.castShadow = true; kaaba.add(b);
  });
  [[(KW - 0.3) / 2, 0, KD - 0.3], [-(KW - 0.3) / 2, 0, KD - 0.3]].forEach(function (r) {
    var b = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.34, r[2]), roofStone);
    b.position.set(r[0], KB + KH + 0.19, r[1]); b.castShadow = true; kaaba.add(b);
  });
  kaaba.traverse(function (o) { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  scene.add(kaaba);

  /* the worn ring of the tawāf: the ground the circuit has polished, not a
     decorative inlay */
  (function mataf() {
    var ring = new THREE.Mesh(new THREE.RingGeometry(15.4, 17.4, 72, 1),
      new THREE.MeshLambertMaterial({ color: 0xd3c5a8, transparent: true, opacity: 0.55, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(0, 0.108, 0);
    ring.receiveShadow = true;
    scene.add(ring);
    var ring2 = new THREE.Mesh(new THREE.RingGeometry(21.4, 22.2, 72, 1),
      new THREE.MeshLambertMaterial({ color: 0xbcae92, transparent: true, opacity: 0.5, depthWrite: false }));
    ring2.rotation.x = -Math.PI / 2;
    ring2.position.set(0, 0.108, 0);
    ring2.receiveShadow = true;
    scene.add(ring2);
  })();

  /* the Ḥijr: the low semicircular wall on the west side, open to the House */
  (function hijr() {
    var g = new THREE.Group();
    g.userData.dynamicRoot = true;
    var mat = new THREE.MeshLambertMaterial({ color: 0xcdc3ab });
    var capM = new THREE.MeshLambertMaterial({ color: 0xb8ad95 });
    var R = 7.4, cx = -3.2, cz = 0;
    /* the floor of the Ḥijr: pale stone inside the arc */
    var floor = new THREE.Mesh(new THREE.RingGeometry(5.1, 7.15, 26, 1, Math.PI * 0.62, Math.PI * 0.76),
      new THREE.MeshLambertMaterial({ color: 0xd8cdb4 }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(cx, 0.105, cz);
    floor.receiveShadow = true;
    g.add(floor);
    for (var i = 0; i < 15; i++) {
      var a = Math.PI * 0.62 + (i / 14) * Math.PI * 0.76;
      var px = cx + Math.cos(a) * R, pz = cz + Math.sin(a) * R;
      var seg = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.35, 0.55), mat);
      seg.position.set(px, 0.75, pz);
      seg.rotation.y = -a + Math.PI / 2;
      seg.castShadow = true; seg.receiveShadow = true;
      g.add(seg);
      if (i % 3 === 0) {
        var cap = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.10, 0.7), capM);
        cap.position.set(px, 1.47, pz); cap.rotation.y = -a + Math.PI / 2; g.add(cap);
      }
    }
    merge.mergeMeshList(merge.collectMergeable(g), g, true);
    scene.add(g);
  })();

  /* the Maqām: a low stone platform with a brass rail — the stone, no dome */
  (function maqam() {
    var g = new THREE.Group();
    var base = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.3, 3.0), new THREE.MeshLambertMaterial({ color: 0xb1a58d }));
    base.position.set(14, 0.18, 11); base.receiveShadow = true; g.add(base);
    var rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55, 0), new THREE.MeshLambertMaterial({ color: 0x8e8470, flatShading: true }));
    rock.position.set(14, 0.72, 11); rock.scale.set(1.1, 0.7, 0.9); g.add(rock);
    var railM = new THREE.MeshLambertMaterial({ color: 0xc09a4a });
    [[-1.5, -1.2], [1.5, -1.2], [-1.5, 1.2], [1.5, 1.2]].forEach(function (p) {
      var post = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.0, 5), railM);
      post.position.set(14 + p[0], 0.8, 11 + p[1]); g.add(post);
    });
    [[-1.5, 0], [1.5, 0], [0, -1.2], [0, 1.2]].forEach(function (p, i) {
      var bar = new THREE.Mesh(new THREE.BoxGeometry(i < 2 ? 0.05 : 3.0, 0.05, i < 2 ? 2.4 : 0.05), railM);
      bar.position.set(14 + p[0], 1.24, 11 + p[1]); g.add(bar);
    });
    merge.mergeMeshList(merge.collectMergeable(g), g, true);
    scene.add(g);
  })();

  /* Zamzam and the wellhead, east of the door */
  var zam = props.well(16, -5, true);
  zam.position.set(16, heightAt(16, -5), -5);
  scene.add(zam);

  /* ------------------------------ the idols around the House.
     A ring of carved stelae; they fall outward in the House phase. No figure
     strikes them and no individual idol is named. MAK-018. */
  var idolGeo = merge.mergeParts([
    { geo: new THREE.BoxGeometry(1.15, 0.34, 0.9), p: [0, 0.17, 0], c: new THREE.Color(0x574f42) },
    { geo: new THREE.BoxGeometry(0.78, 2.9, 0.5), p: [0, 1.62, 0], c: new THREE.Color(0x6d6352) },
    /* the carved shoulders: the slab tapers and breaks at the top */
    { geo: new THREE.BoxGeometry(0.92, 0.34, 0.58), p: [0, 2.34, 0], c: new THREE.Color(0x7c715d) },
    { geo: new THREE.ConeGeometry(0.40, 0.62, 4), p: [0, 2.86, 0], r: [0, Math.PI / 4, 0], c: new THREE.Color(0x877b65) },
    /* a niche cut in the face, and a brass stud */
    { geo: new THREE.BoxGeometry(0.30, 0.92, 0.10), p: [0, 1.66, 0.27], c: new THREE.Color(0x453e32) },
    { geo: new THREE.BoxGeometry(0.22, 0.22, 0.14), p: [0, 2.46, 0.28], c: new THREE.Color(0x9a8352) }
  ]);
  var IDOL_N = 24;
  var idols = new THREE.InstancedMesh(idolGeo, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), IDOL_N);
  idols.castShadow = true; idols.receiveShadow = true;
  var idolHome = [], idolYm = [], idolYaw = [];
  for (var ii = 0; ii < IDOL_N; ii++) {
    var ia = (ii / IDOL_N) * Math.PI * 2 + 0.14;
    if (ia > 0.75 && ia < 2.1) ia += 0.42; /* keep the door approach open */
    var ir = 22.5 + (Math.abs(Math.sin(ii * 3.7) * 811) % 1) * 6.5;
    var ix = Math.cos(ia) * ir, iz = Math.sin(ia) * ir;
    var iy = Math.atan2(ix, iz);
    idolHome.push([ix, iz]); idolYm.push(1 + (Math.abs(Math.sin(ii * 2.3) * 719) % 1) * 0.5); idolYaw.push(iy);
  }
  var idolFall = new Array(IDOL_N).fill(0);
  var idolDummy = new THREE.Object3D();
  idolDummy.rotation.order = 'YXZ';
  function writeIdols() {
    for (var n = 0; n < IDOL_N; n++) {
      var f = idolFall[n];
      idolDummy.position.set(idolHome[n][0], 0.16, idolHome[n][1]);
      idolDummy.rotation.set(-1.48 * f, idolYaw[n], 0);
      idolDummy.scale.set(idolYm[n], idolYm[n], idolYm[n]);
      idolDummy.updateMatrix();
      idols.setMatrixAt(n, idolDummy.matrix);
    }
    idols.instanceMatrix.needsUpdate = true;
  }
  writeIdols();
  scene.add(idols);

  /* the brass key on its plinth at the door — the trust returned (MAK-020) */
  var keyGroup = new THREE.Group();
  keyGroup.position.set(7.4, 0.08, 8.4);
  keyGroup.visible = false;
  keyGroup.userData.dynamicRoot = true;
  (function buildKey() {
    var stone = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.7, 1.1), new THREE.MeshLambertMaterial({ color: 0xa99d86 }));
    stone.position.y = 0.35; stone.castShadow = true; stone.receiveShadow = true; keyGroup.add(stone);
    var key = new THREE.Group();
    var ring = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.055, 6, 14), goldM);
    ring.position.y = 1.55; key.add(ring);
    var shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.85, 6), goldM);
    shaft.position.y = 0.98; key.add(shaft);
    var t1 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.13, 0.1), goldM);
    t1.position.set(0.16, 0.66, 0); key.add(t1);
    var t2 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.1), goldM);
    t2.position.set(0.12, 0.85, 0); key.add(t2);
    key.rotation.y = 0.5;
    key.traverse(function (o) { if (o.isMesh) o.castShadow = true; });
    keyGroup.add(key);
    merge.mergeMeshList(merge.collectMergeable(keyGroup), keyGroup, true);
  })();
  scene.add(keyGroup);

  /* the call on the roof: a slim white pennant, no figure (MAK-022) */
  var callMarker = new THREE.Group();
  callMarker.position.set(KW * 0.28, KB + KH + 0.1, KD * 0.06);
  callMarker.visible = false;
  callMarker.userData.dynamicRoot = true;
  (function buildCall() {
    var poleH = 3.1;
    var pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, poleH, 5), cast.mats.poleM);
    pole.position.y = poleH / 2; pole.castShadow = true; callMarker.add(pole);
    var fin = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), cast.mats.brassM);
    fin.position.y = poleH + 0.04; callMarker.add(fin);
    var geo = new THREE.PlaneGeometry(1.3, 0.7, 8, 4);
    var cloth = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: 0xf7f2e4, side: THREE.DoubleSide, emissive: 0x35322a }));
    cloth.position.set(0.68, poleH - 0.5, 0); cloth.castShadow = true; cloth.userData.keep = true;
    callMarker.add(cloth);
    WAVERS.push({ mesh: cloth, base: geo.attributes.position.array.slice(0), w: 1.3, phase: 1.7 });
    merge.mergeMeshList(merge.collectMergeable(callMarker), callMarker, true);
  })();
  scene.add(callMarker);

  /* Ṣafā and Marwah: the two rock hills at the Ḥaram's edge, not boulder piles.
     A carved massif with a broken granite apron, a short stair on the saʿī side
     and a cairn at the stair head; the path between them is the saʿī. MAK-025. */
  function ridgePeak(m) {
    m.updateMatrixWorld(true);
    var pos = m.geometry.attributes.position;
    var v = new THREE.Vector3(), best = -1e9, out = { x: m.position.x, y: 0, z: m.position.z };
    for (var i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      m.localToWorld(v);
      if (v.y > best) { best = v.y; out.x = v.x; out.y = v.y; out.z = v.z; }
    }
    return out;
  }
  var HOLY_GEO = {};
  function holyGeo(seed) {
    if (HOLY_GEO[seed]) return HOLY_GEO[seed];
    /* an icosahedron, but its radius is replaced by a flared hill profile:
       wide at the foot, broken at the crest. A sphere's own profile reads as
       a boulder however it is displaced. */
    var geo = new THREE.IcosahedronGeometry(1, 3);
    var pos = geo.attributes.position;
    var col = new Float32Array(pos.count * 3);
    var lo = new THREE.Color(0x7a6e59), mid = new THREE.Color(0xa3947a), hi = new THREE.Color(0xc0b092);
    var v = new THREE.Vector3(), c = new THREE.Color();
    for (var i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      var hn = clamp01((v.y + 1) * 0.5);
      var ang = Math.atan2(v.z, v.x);
      var ca = Math.cos(ang), sa = Math.sin(ang);
      var n1 = fbm(ca * 1.7 + seed, sa * 1.7 + seed * 0.6, 3);
      var n2 = fbm(ca * 4.4 + seed * 2, sa * 4.4 + seed, 2);
      var plan = 0.94 + (n1 - 0.5) * 0.46 + (n2 - 0.5) * 0.22;
      /* a spur swells one flank */
      var da = Math.atan2(Math.sin(ang - seed * 1.35), Math.cos(ang - seed * 1.35));
      plan += Math.exp(-da * da / 0.5) * 0.16;
      /* the flared profile, and a blunt, leaning crest */
      var prof = 0.13 + 1.02 * Math.pow(1 - hn, 1.25);
      var r = prof * plan;
      /* strata: the flank steps out in shelves */
      var q = Math.round(r / 0.085) * 0.085;
      r = q * 0.34 + r * 0.66;
      var y = (hn - 0.5) * 2;
      if (hn > 0.84) y -= (hn - 0.84) * 0.55;
      y += 0.10 * Math.cos(ang - 0.6 + seed) * hn * hn;
      /* the foot is cut flat: the mass sits into the paving, not on a point */
      if (hn < 0.15) y = -1;
      v.set(r * ca, y, r * sa);
      pos.setXYZ(i, v.x, v.y, v.z);
      /* granite: dark at the foot, bare and pale at the crest, grit between */
      var t = clamp01((v.y + 0.18) / 0.92);
      c.copy(lo).lerp(mid, smoothN(t, 0.02, 0.55)).lerp(hi, smoothN(t, 0.55, 0.97));
      var grit = fbm(v.x * 7.7 + seed, v.z * 7.7 + seed, 2);
      c.lerp(grit > 0.54 ? hi : lo, 0.14);
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geo.computeBoundingBox();
    var bb = geo.boundingBox;
    var s = 1 / (bb.max.y - Math.min(0, bb.min.y));
    geo.translate(0, -Math.min(0, bb.min.y) * s, 0);
    geo.scale(1, s, 1);
    geo.computeVertexNormals();
    HOLY_GEO[seed] = geo;
    return geo;
  }
  function holyHill(cx, cz, sx, sy, rot, seed) {
    var mat = new THREE.MeshStandardMaterial({
      vertexColors: true, flatShading: true, roughness: 1, metalness: 0
    });
    /* two summits along the ridge, with a low spur at the south foot: the
       skyline steps twice, it does not dome */
    var peak = null;
    [[0, 0, 0.80, 1.0, 0], [0.06, 0.60, 0.56, 0.74, 0.4], [-0.50, -0.34, 0.40, 0.30, 1.1]].forEach(function (L, li) {
      var m = new THREE.Mesh(holyGeo(seed + li * 0.73), mat);
      var lx = cx + L[0] * sx, lz = cz + L[1] * sx * 0.66;
      m.scale.set(sx * L[2], sy * L[3], sx * L[2] * 0.66);
      m.rotation.y = rot + L[4];
      m.position.set(lx, heightAt(lx, lz) - 0.18, lz);
      m.castShadow = true; m.receiveShadow = true;
      scene.add(m);
      var pk = ridgePeak(m);
      if (!peak || pk.y > peak.y) peak = pk;
    });
    /* talus: a broken skirt of fallen boulders round the foot */
    for (var ti = 0; ti < 9; ti++) {
      var ta = ti / 9 * Math.PI * 2 + seed * 0.7;
      var tr = sx * (1.04 + U.hash2(ti + seed * 13, 29) * 0.20);
      props.rock(cx + Math.cos(ta) * tr, cz + Math.sin(ta) * tr * 0.66,
        0.5 + U.hash2(ti + seed * 7, 31) * 0.9);
    }
    var g = new THREE.Group();
    g.userData.dynamicRoot = true;
    var stepM = new THREE.MeshLambertMaterial({ color: 0xa89b82 });
    for (var s = 0; s < 5; s++) {
      var step = new THREE.Mesh(new THREE.BoxGeometry(4.6 - s * 0.34, 0.3, 1.5), stepM);
      step.position.set(cx - 0.8, 0.15 + s * 0.27, cz + sx * 0.60 - s * 0.52);
      step.castShadow = true; step.receiveShadow = true;
      g.add(step);
    }
    /* summit outcrops: broken teeth along the crest, not a crown of pebbles */
    var sumM = new THREE.MeshLambertMaterial({ color: 0x877962, flatShading: true });
    [[2.2, 0.6, 2.0, -1.5], [-1.8, 1.6, 1.6, -2.0], [1.0, -2.0, 1.8, -1.2], [-0.8, -2.6, 1.2, -2.8]].forEach(function (q, qi) {
      var b = new THREE.Mesh(new THREE.DodecahedronGeometry(q[2], 0), sumM);
      b.position.set(peak.x + q[0], peak.y + q[3], peak.z + q[1]);
      b.rotation.set(qi * 0.9, qi * 1.6, qi * 0.5);
      b.scale.set(1.15, 0.85, 1.0);
      b.castShadow = true; b.receiveShadow = true;
      g.add(b);
    });
    /* the cairn at the stair head: three worn stones, no structure */
    var cairnM = new THREE.MeshLambertMaterial({ color: 0x8a7f6a, flatShading: true });
    for (var c = 0; c < 3; c++) {
      var st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42 - c * 0.09, 0), cairnM);
      st.position.set(cx - 0.8, 1.62 + c * 0.24, cz + sx * 0.40);
      st.rotation.set(c * 1.1, c * 0.7, 0);
      st.scale.set(1.2, 0.7, 1.0);
      st.castShadow = true; st.receiveShadow = true;
      g.add(st);
    }
    merge.mergeMeshList(merge.collectMergeable(g), g, true);
    scene.add(g);
    return peak;
  }
  var SAFA_PEAK = holyHill(SAFA.x, SAFA.z, 14, 11.4, 0.18, 1.7);
  var MARWAH_PEAK = holyHill(MARWAH.x, MARWAH.z, 12.5, 10.2, -0.14, 3.9);

  /* the saʿī: the worn path between the two hills, laid on the paving */
  (function saiPath() {
    var pts = [[31, -26], [39, -10], [40, 6], [38, 26]];
    var pos = [], nor = [], idx = [];
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i];
      var q = pts[Math.min(pts.length - 1, i + 1)];
      var o = pts[Math.max(0, i - 1)];
      var tx = q[0] - o[0], tz = q[1] - o[1];
      var l = Math.hypot(tx, tz) || 1;
      var nx = -tz / l, nz = tx / l;
      pos.push(p[0] + nx * 2.6, 0.14, p[1] + nz * 2.6);
      pos.push(p[0] - nx * 2.6, 0.14, p[1] - nz * 2.6);
      nor.push(0, 1, 0, 0, 1, 0);
    }
    for (var k = 0; k < pts.length - 1; k++) {
      var a = k * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    geo.setIndex(idx);
    var m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: 0xd8c9ac }));
    m.receiveShadow = true;
    scene.add(m);
  })();

  /* ------------------------------ standards.
     A standard is a pole, a cloth and a weapon-mass base: a named act may ride
     on it, never on a person. The white station banner carries no weapon heap. */
  var clothM = new THREE.MeshLambertMaterial({ color: 0xf3ecda, side: THREE.DoubleSide, emissive: 0x2e2a20 });
  function standard(x, z, tint, opts) {
    opts = opts || {};
    var g = new THREE.Group();
    var poleH = opts.tall ? 5.0 : 4.35;
    var pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.095, poleH, 6), cast.mats.poleM);
    pole.position.y = poleH / 2; pole.castShadow = true; g.add(pole);
    var shoe = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.21, 0.13, 8), cast.mats.brassM);
    shoe.position.y = 0.065; shoe.castShadow = true; g.add(shoe);
    var fin = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), cast.mats.brassM);
    fin.position.y = poleH + 0.06; g.add(fin);
    var tip = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.22, 5), cast.mats.brassM);
    tip.position.y = poleH + 0.24; g.add(tip);
    var cw = opts.width || 1.9, chh = opts.height || 1.15;
    var bar = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, cw * 0.82, 5), cast.mats.poleM);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0.2 + cw * 0.41, poleH - 0.12, 0); g.add(bar);
    var geo = new THREE.PlaneGeometry(cw, chh, 12, 7);
    var cloth = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({
      color: tint, side: THREE.DoubleSide, emissive: opts.emissive === undefined ? 0x2b271f : opts.emissive
    }));
    cloth.position.set(0.19 + cw / 2, poleH - 0.22 - chh / 2, 0);
    cloth.castShadow = true;
    cloth.userData.keep = true;
    g.add(cloth);
    WAVERS.push({ mesh: cloth, base: geo.attributes.position.array.slice(0), w: cw, phase: SCENE_CRAFT_RANDOM() * 6.28 });
    if (opts.fringe) {
      var fringeM = new THREE.MeshLambertMaterial({ color: 0xc9a24a });
      for (var f = 0; f < 7; f++) {
        var fr = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.2, 0.02), fringeM);
        fr.position.set(0.24 + f * cw / 7, poleH - 0.22 - chh + 0.04, 0); g.add(fr);
      }
    }
    if (opts.weapons !== false) {
      [[-0.55, 0.1, 0.28], [0.55, -0.12, -0.22], [0.1, 0.5, 0.34]].forEach(function (p, i) {
        var sp = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.03, 1.9, 5), cast.mats.ironM);
        sp.position.set(p[0], 0.95, p[1]);
        sp.rotation.z = 0.18 + i * 0.08;
        sp.rotation.x = (i - 1) * 0.1;
        sp.castShadow = true; g.add(sp);
      });
      var shield = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 12), cast.mats.shieldM);
      shield.position.set(0.62, 0.42, 0.7);
      shield.rotation.x = Math.PI / 2 - 0.08;
      shield.castShadow = true; g.add(shield);
    } else {
      /* a clean stone foot for the station banner */
      var foot = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.8, 0.22, 10), new THREE.MeshLambertMaterial({ color: 0x9d927d }));
      foot.position.y = 0.11; foot.receiveShadow = true; g.add(foot);
    }
    g.position.set(x, heightAt(x, z), z);
    if (opts.scale) g.scale.setScalar(opts.scale);
    g.traverse(function (o) { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    merge.mergeMeshList(merge.collectMergeable(g), g, true);
    g.userData.dynamicRoot = true;
    scene.add(g);
    return { group: g, x: x, z: z, baseY: heightAt(x, z), k: null, label: null, labelY: 5.4 };
  }

  /* the station at al-Ḥajūn: white banner, she-camel, a shallow tent (MAK-013) */
  var stationStd = standard(HAJUN.x, HAJUN.z, 0xf7f2e4, { tall: true, fringe: true, weapons: false, width: 2.2, height: 1.3 });
  stationStd.k = 'station';
  stationStd.label = 'the white banner · al-Zubayr (RA)';
  stationStd.labelY = 6.1;
  /* the white standard at Ṣafā (MAK-025): a clean foot, no weapon heap */
  var safaStd = standard(SAFA.x - 12, SAFA.z + 14, 0xf7f2e4, { weapons: false, width: 1.6, height: 1.0 });
  safaStd.k = 'safaStd';
  safaStd.labelY = 4.6;
  var camGroup = props.camel(HAJUN.x + 10, HAJUN.z - 5, 1.4);
  camGroup.position.y = heightAt(HAJUN.x + 10, HAJUN.z - 5);
  camGroup.userData.dynamicRoot = true;
  var saddle = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.12, 0.8), new THREE.MeshLambertMaterial({ color: 0xe8dfcb }));
  saddle.position.set(-0.05, 2.02, 0); camGroup.add(saddle);
  var blanket = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.06, 0.95), new THREE.MeshLambertMaterial({ color: 0xa3422e }));
  blanket.position.set(-0.05, 1.94, 0); camGroup.add(blanket);
  var lead = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 2.8, 4), new THREE.MeshLambertMaterial({ color: 0x6a5a40 }));
  lead.position.set(1.82, 1.27, 0.1); lead.rotation.z = 0.43; camGroup.add(lead);
  var stationTent = props.ridgeTent(HAJUN.x - 13, HAJUN.z + 4, true, 5.8, 6.8, 1.8);
  stationTent.position.y = heightAt(HAJUN.x - 13, HAJUN.z + 4);
  stationTent.userData.dynamicRoot = true;
  /* an empty stone ring keeps the station a place, not a person */
  (function stationRing() {
    var g = new THREE.Group();
    g.userData.dynamicRoot = true;
    var m = new THREE.MeshLambertMaterial({ color: 0x938872 });
    for (var i = 0; i < 9; i++) {
      var a = i / 9 * Math.PI * 2;
      var s = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.42, 0.5), m);
      s.position.set(HAJUN.x + Math.cos(a) * 4.4, 0.21, HAJUN.z + Math.sin(a) * 4.4);
      s.rotation.y = -a;
      s.castShadow = true; s.receiveShadow = true;
      g.add(s);
    }
    merge.mergeMeshList(merge.collectMergeable(g), g, true);
    scene.add(g);
  })();

  /* the columns' own standards are their cast bands; a named act rides there. */

  /* ------------------------------ the two martyrs of Khalid's horse (MAK-014) */
  (function martyrs() {
    var g = new THREE.Group();
    g.userData.dynamicRoot = true;
    var stoneM = new THREE.MeshLambertMaterial({ color: 0x8b8069 });
    [[4, -76], [19, -79]].forEach(function (p, i) {
      var st = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.68, 0.3), stoneM);
      st.position.set(p[0], 0.34, p[1]);
      st.rotation.y = i ? -0.12 : 0.1;
      st.castShadow = true; st.receiveShadow = true; g.add(st);
      var sp = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 2.2, 4), cast.mats.poleM);
      sp.position.set(p[0] + 0.5, 1.1, p[1]);
      sp.rotation.z = 0.16; g.add(sp);
      var fl = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.28), new THREE.MeshLambertMaterial({ color: 0xf0ead9, side: THREE.DoubleSide }));
      fl.position.set(p[0] + 0.72, 2.0, p[1]); fl.rotation.y = 0.3; g.add(fl);
    });
    merge.mergeMeshList(merge.collectMergeable(g), g, true);
    scene.add(g);
  })();

  /* ------------------------------ the town.
     A dense, low town of stone compounds crowds the Ḥaram's ring road: flat
     roofs with parapets and a stair head, a courtyard wall at the lane, a
     side kitchen, a second storey set back. Four carved house types are
     instanced and tinted per house; the lanes between them are worn ribbons.
     Nothing here is a bare cube: the massing and the roof furniture carry the
     maquette read. */
  var TOWN_CLEAR = { hajun: 26, wateer: 33, safa: 13, camp: 54 };
  var HOUSES = [];
  var OCC = {};
  var OCC_CELL = 3.4;
  function occKey(x, z) { return Math.round(x / OCC_CELL) + ':' + Math.round(z / OCC_CELL); }
  function townFree(x, z, w, d, ry) {
    var ca = Math.abs(Math.cos(ry)), sa = Math.abs(Math.sin(ry));
    var bx = ca * w / 2 + sa * d / 2 + 0.7;
    var bz = sa * w / 2 + ca * d / 2 + 0.7;
    var rx = Math.ceil(bx / OCC_CELL), rz = Math.ceil(bz / OCC_CELL);
    for (var ax = -rx; ax <= rx; ax++) {
      for (var az = -rz; az <= rz; az++) {
        if (OCC[occKey(x + ax * OCC_CELL, z + az * OCC_CELL)]) return false;
      }
    }
    return true;
  }
  function townMark(x, z, w, d, ry) {
    var ca = Math.abs(Math.cos(ry)), sa = Math.abs(Math.sin(ry));
    var bx = ca * w / 2 + sa * d / 2 + 0.5;
    var bz = sa * w / 2 + ca * d / 2 + 0.5;
    var rx = Math.ceil(bx / OCC_CELL), rz = Math.ceil(bz / OCC_CELL);
    for (var ax = -rx; ax <= rx; ax++) {
      for (var az = -rz; az <= rz; az++) OCC[occKey(x + ax * OCC_CELL, z + az * OCC_CELL)] = 1;
    }
  }
  function laneDist(x, z) {
    return Math.min(polyDist(x, z, ROAD_N), polyDist(x, z, ROAD_S), polyDist(x, z, ROAD_W), polyDist(x, z, ROAD_E));
  }
  /* the ring road and the lanes that break the town into quarters */
  var RING = [];
  for (var ringI = 0; ringI < 56; ringI++) {
    var ra = ringI / 56 * Math.PI * 2;
    RING.push([Math.cos(ra) * 67, Math.sin(ra) * 55 + 2]);
  }
  RING.push(RING[0]);
  var TOWN_LANES = [];
  [0.62, 1.38, 2.12, 2.8, 3.55, 4.32, 5.05, 5.78].forEach(function (a) {
    var pts = [];
    for (var rr = 68; rr <= 162; rr += 14) {
      pts.push([Math.cos(a + rr * 0.0009) * rr, Math.sin(a + rr * 0.0009) * rr * 1.24 + 2]);
    }
    TOWN_LANES.push(pts);
  });

  /* four carved house types, all baked to vertex colours */
  var H_WALL = new THREE.Color(0xc3b097);
  var H_UPPER = new THREE.Color(0xcdbb9f);
  var H_PARA = new THREE.Color(0xb09d82);
  var H_ROOF = new THREE.Color(0x7d6f58);
  var H_DOOR = new THREE.Color(0x35291d);
  var H_WIN = new THREE.Color(0x211a12);
  var H_WOOD = new THREE.Color(0x5b4630);
  var H_COURT = new THREE.Color(0xab987e);
  function houseGeo(kind) {
    var W = [7.2, 8.0, 9.6, 8.4][kind];
    var D = [6.2, 6.4, 6.8, 7.4][kind];
    var H = [4.5, 5.0, 4.7, 4.2][kind];
    var p = [];
    function box(w, h, d, x, y, z, c, rotY) {
      p.push({ geo: new THREE.BoxGeometry(w, h, d), p: [x, y, z], r: [0, rotY || 0, 0], c: c });
    }
    /* the main mass, with a battered base course */
    box(W, H, D, 0, H / 2, 0, H_WALL);
    box(W + 0.16, 0.65, D + 0.16, 0, 0.33, 0, H_PARA);
    box(W + 0.46, 0.16, D + 0.46, 0, H + 0.08, 0, H_ROOF);
    /* the low parapet: four thin walls, the skyline's step */
    box(W + 0.46, 0.52, 0.17, 0, H + 0.42, D / 2 + 0.15, H_PARA);
    box(W + 0.46, 0.52, 0.17, 0, H + 0.42, -D / 2 - 0.15, H_PARA);
    box(0.17, 0.52, D + 0.46, W / 2 + 0.15, H + 0.42, 0, H_PARA);
    box(0.17, 0.52, D + 0.46, -W / 2 - 0.15, H + 0.42, 0, H_PARA);
    /* a second storey set back from the lane */
    if (kind === 1 || kind === 3) {
      var hu = kind === 1 ? 3.0 : 2.5;
      box(W * 0.62, hu, D * 0.58, W * 0.12, H + hu / 2 + 0.12, -D * 0.14, H_UPPER);
      box(W * 0.62 + 0.4, 0.14, D * 0.58 + 0.4, W * 0.12, H + hu + 0.15, -D * 0.14, H_ROOF);
      box(W * 0.62 + 0.4, 0.4, 0.14, W * 0.12, H + hu + 0.36, -D * 0.14 + D * 0.29 + 0.2, H_PARA);
      box(W * 0.62 + 0.4, 0.4, 0.14, W * 0.12, H + hu + 0.36, -D * 0.14 - D * 0.29 - 0.2, H_PARA);
    }
    /* the stair head on the roof */
    box(1.45, 1.25, 1.55, -W / 2 + 1.15, H + 0.62, -D / 2 + 1.15, H_UPPER);
    box(1.62, 0.13, 1.72, -W / 2 + 1.15, H + 1.3, -D / 2 + 1.15, H_ROOF);
    /* roof life: a grain bin, a water jar, a drying rack, a lean-to */
    if (kind === 0 || kind === 2) {
      p.push({ geo: new THREE.CylinderGeometry(0.52, 0.58, 0.85, 8), p: [W * 0.24, H + 0.55, -D * 0.16], c: H_UPPER });
      p.push({ geo: new THREE.ConeGeometry(0.6, 0.3, 8), p: [W * 0.24, H + 1.12, -D * 0.16], c: H_ROOF });
      p.push({ geo: new THREE.SphereGeometry(0.24, 7, 5), p: [W * 0.05, H + 0.34, -D * 0.3], c: H_COURT });
    }
    if (kind === 1) {
      box(2.0, 0.07, 1.6, W * 0.24, H + 1.45, D * 0.08, H_WOOD);
      box(0.08, 1.45, 0.08, W * 0.24 - 0.9, H + 0.78, D * 0.08 - 0.72, H_WOOD);
      box(0.08, 1.45, 0.08, W * 0.24 + 0.9, H + 0.78, D * 0.08 - 0.72, H_WOOD);
      box(0.08, 1.45, 0.08, W * 0.24 - 0.9, H + 0.78, D * 0.08 + 0.72, H_WOOD);
      box(0.08, 1.45, 0.08, W * 0.24 + 0.9, H + 0.78, D * 0.08 + 0.72, H_WOOD);
    }
    if (kind === 3) {
      /* a short ladder at the parapet */
      box(0.5, 1.7, 0.07, W * 0.34, H + 0.85, D / 2 + 0.32, H_WOOD);
      p.push({ geo: new THREE.BoxGeometry(0.44, 0.06, 0.08), p: [W * 0.34, H + 0.35, D / 2 + 0.37], c: H_PARA });
      p.push({ geo: new THREE.BoxGeometry(0.44, 0.06, 0.08), p: [W * 0.34, H + 0.75, D / 2 + 0.37], c: H_PARA });
      p.push({ geo: new THREE.BoxGeometry(0.44, 0.06, 0.08), p: [W * 0.34, H + 1.15, D / 2 + 0.37], c: H_PARA });
    }
    /* the door, its lintel and step, on the lane face (+z) */
    box(1.0, 1.95, 0.12, 0, 0.98, D / 2 + 0.03, H_DOOR);
    box(1.55, 0.26, 0.18, 0, 2.06, D / 2 + 0.06, H_WOOD);
    box(1.3, 0.12, 0.55, 0, 0.06, D / 2 + 0.3, H_PARA);
    /* two window slits, one high on the side */
    box(0.42, 0.62, 0.1, -W * 0.26, 2.5, D / 2 + 0.03, H_WIN);
    box(0.42, 0.62, 0.1, W * 0.11, 3.15, D / 2 + 0.03, H_WIN);
    if (kind >= 2) box(0.1, 0.55, 0.4, W / 2 + 0.03, 2.6, -D * 0.16, H_WIN);
    /* a kitchen lean-to on one flank */
    if (kind !== 1) {
      box(2.0, 2.05, 2.4, -(W / 2 + 0.95), 1.03, -D * 0.18, H_UPPER);
      box(2.3, 0.14, 2.7, -(W / 2 + 0.95), 2.15, -D * 0.18, H_ROOF);
    }
    /* the courtyard wall at the lane, open at a gate */
    var cw = W * 0.34;
    box(cw, 1.45, 0.28, -(W / 2 - cw / 2), 0.72, D / 2 + 2.55, H_COURT);
    box(cw, 1.45, 0.28, (W / 2 - cw / 2), 0.72, D / 2 + 2.55, H_COURT);
    box(0.26, 1.7, 0.34, -W * 0.16, 0.85, D / 2 + 2.55, H_PARA);
    box(0.26, 1.7, 0.34, W * 0.16, 0.85, D / 2 + 2.55, H_PARA);
    box(W, 0.12, 0.36, 0, 1.5, D / 2 + 2.55, H_ROOF);
    return merge.mergeParts(p);
  }
  var HOUSE_GEOS = [houseGeo(0), houseGeo(1), houseGeo(2), houseGeo(3)];
  var HOUSE_DIMS = [[7.2, 6.2], [8.0, 6.4], [9.6, 6.8], [8.4, 7.4]];
  /* the palest tints are pulled back two steps: under the dawn key the first
     pass blew out to white and a few houses read as floodlit against the rest */
  var houseTint = [0xd6c4a5, 0xcbb794, 0xd8c6a6, 0xc4ad8b, 0xcfbb99];

  (function planTown() {
    var laneZ = [-60, -73, -86, -99, -112];
    /* the Khandamah lane first: two rows of houses make the skirmish a street */
    laneZ.forEach(function (z, i) {
      [[16.5, -Math.PI / 2, i % 4], [24.5, -Math.PI / 2, (i + 2) % 4], [0.5, Math.PI / 2, (i + 1) % 4], [-8.0, Math.PI / 2, (i + 3) % 4]].forEach(function (q) {
        var kind = q[2];
        var w = HOUSE_DIMS[kind][0], d = HOUSE_DIMS[kind][1];
        var x = q[0];
        if (Math.abs(x) < 4 && Math.abs(z + 86) < 26) x += 6; /* keep the road mouth */
        if (Math.hypot(x - MARKET.x, z - MARKET.z) < 26) return; /* the south-gate market */
        if (!townFree(x, z, w, d, q[1])) return;
        if (heightAt(x, z) > 6) return;
        HOUSES.push({ x: x, z: z, ry: q[1], kind: kind, s: 0.9 + U.hash2(i + 40, x + 7) * 0.16, tint: houseTint[(i + kind) % houseTint.length] });
        townMark(x, z, w, d, q[1]);
      });
    });
    /* the rest of the town: a dense ring, packed against the ring road */
    var MAX = MOBILE ? 300 : 470;
    for (var i = 0; i < 6200 && HOUSES.length < MAX; i++) {
      var a = U.hash2(i, 5) * Math.PI * 2;
      var rad = 66 + Math.pow(U.hash2(i, 9), 0.72) * 96;
      var x = Math.cos(a) * rad + (U.hash2(i, 13) - 0.5) * 4.5;
      var z = Math.sin(a) * rad * 1.26 + 2 + (U.hash2(i, 17) - 0.5) * 4.5;
      if (Math.abs(x) > 153 || z < -181 || z > 187) continue;
      if (Math.abs(x) < 72 && Math.abs(z - 2) < 60) continue;
      if (laneDist(x, z) < 13) continue;
      if (Math.abs(Math.hypot(x / 67, (z - 2) / 55) - 1) < 0.085) continue;
      var laneHit = false;
      for (var tl = 0; tl < TOWN_LANES.length; tl++) {
        if (polyDist(x, z, TOWN_LANES[tl]) < 4.2) { laneHit = true; break; }
      }
      if (laneHit) continue;
      if (Math.hypot(x - HAJUN.x, z - HAJUN.z) < TOWN_CLEAR.hajun) continue;
      if (Math.hypot(x - WATEER.x, z - WATEER.z) < TOWN_CLEAR.wateer) continue;
      if (Math.hypot(x - CAMP.x, z - CAMP.z) < TOWN_CLEAR.camp) continue;
      if (Math.hypot(x - SAFA.x, z - SAFA.z) < TOWN_CLEAR.safa) continue;
      if (Math.hypot(x - MARKET.x, z - MARKET.z) < 26) continue;
      if (heightAt(x, z) > 4.6) continue;
      var kind = Math.floor(U.hash2(i, 21) * 4);
      var w = HOUSE_DIMS[kind][0], d = HOUSE_DIMS[kind][1];
      var ry = Math.atan2(-x, -(z - 2)) + (U.hash2(i, 25) - 0.5) * 0.24;
      if (!townFree(x, z, w, d, ry)) continue;
      HOUSES.push({ x: x, z: z, ry: ry, kind: kind, s: 0.82 + U.hash2(i, 29) * 0.36, tint: houseTint[Math.floor(U.hash2(i, 33) * houseTint.length)] });
      townMark(x, z, w, d, ry);
    }
  })();

  var houseMeshes = HOUSE_GEOS.map(function (g) {
    var m = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ vertexColors: true }), Math.max(1, HOUSES.length));
    m.castShadow = true; m.receiveShadow = true;
    scene.add(m);
    return m;
  });
  (function buildTown() {
    var dm = new THREE.Object3D();
    var counts = [0, 0, 0, 0];
    var col = new THREE.Color();
    HOUSES.forEach(function (h) {
      var m = houseMeshes[h.kind];
      var gy = heightAt(h.x, h.z);
      dm.position.set(h.x, gy, h.z);
      dm.rotation.set(0, h.ry, 0);
      dm.scale.set(h.s, h.s, h.s);
      dm.updateMatrix();
      m.setMatrixAt(counts[h.kind], dm.matrix);
      if (m.setColorAt) m.setColorAt(counts[h.kind], col.setHex(h.tint));
      counts[h.kind]++;
    });
    houseMeshes.forEach(function (m, i) {
      m.count = counts[i];
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    });
  })();

  /* the town's great houses, a head taller than the lanes */
  function greatHouse(x, z, w, d, h, seed) {
    var C_STONE = new THREE.Color(seed % 2 ? 0x8a7a63 : 0x80715b);
    var C_TRIM = new THREE.Color(0x6b5c49);
    var C_WOOD = new THREE.Color(0x4e3c29);
    var C_HOLE = new THREE.Color(0x1b1610);
    var p = [];
    function box(bw, bh, bd, px, py, pz, c) {
      p.push({ geo: new THREE.BoxGeometry(bw, bh, bd), p: [px, py, pz], c: c });
    }
    /* the mass, its base course and the roof slab */
    box(w, h, d, 0, h / 2, 0, C_STONE);
    box(w + 0.2, 0.6, d + 0.2, 0, 0.3, 0, C_TRIM);
    box(w + 0.8, 0.22, d + 0.8, 0, h + 0.11, 0, C_TRIM);
    box(w + 0.8, 0.5, 0.16, 0, h + 0.42, d / 2 + 0.2, C_TRIM);
    box(w + 0.8, 0.5, 0.16, 0, h + 0.42, -d / 2 - 0.2, C_TRIM);
    /* the upper storey, set back */
    box(w * 0.66, h * 0.52, d * 0.6, w * 0.1, h + h * 0.26, -d * 0.12, C_STONE);
    box(w * 0.66 + 0.4, 0.14, d * 0.6 + 0.4, w * 0.1, h + h * 0.52 + 0.15, -d * 0.12, C_TRIM);
    box(w * 0.66 + 0.4, 0.4, 0.14, w * 0.1, h + h * 0.52 + 0.36, -d * 0.12 + d * 0.3 + 0.2, C_TRIM);
    box(w * 0.66 + 0.4, 0.4, 0.14, w * 0.1, h + h * 0.52 + 0.36, -d * 0.12 - d * 0.3 - 0.2, C_TRIM);
    /* the door, its lintel and the awning over it */
    box(1.35, 2.2, 0.14, 0, 1.1, d / 2 + 0.05, C_HOLE);
    box(1.8, 0.2, 0.26, 0, 2.3, d / 2 + 0.1, C_WOOD);
    p.push({ geo: new THREE.BoxGeometry(2.5, 0.08, 1.1), p: [0, 2.7, d / 2 + 0.55], r: [-0.12, 0, 0], c: C_WOOD });
    /* two high windows */
    box(0.42, 0.6, 0.1, -w * 0.22, h * 0.62, d / 2 + 0.02, C_HOLE);
    box(0.42, 0.6, 0.1, w * 0.28, h * 0.62, d / 2 + 0.02, C_HOLE);
    /* a timber balcony on the upper floor */
    box(w * 0.42, 0.1, 0.9, w * 0.04, h * 0.82, d / 2 + 0.45, C_WOOD);
    for (var bi = -2; bi <= 2; bi++) {
      box(0.07, 0.75, 0.07, w * 0.04 + bi * w * 0.075, h * 0.82 + 0.42, d / 2 + 0.85, C_WOOD);
    }
    box(w * 0.42, 0.08, 0.08, w * 0.04, h * 0.82 + 0.8, d / 2 + 0.85, C_WOOD);
    /* jars on the roof */
    [[-w * 0.28, -d * 0.2], [-w * 0.18, -d * 0.3], [w * 0.24, -d * 0.26]].forEach(function (q) {
      p.push({ geo: new THREE.SphereGeometry(0.29, 7, 5), p: [q[0], h + 0.42, q[1]], r: [0, 0, 0], c: C_TRIM });
    });
    /* the courtyard wall at the lane */
    box(w + 4.2, 1.3, 0.4, 0, 0.65, d / 2 + 2.4, C_TRIM);
    box(0.3, 1.9, 0.44, -1.4, 0.95, d / 2 + 2.4, C_TRIM);
    box(0.3, 1.9, 0.44, 1.4, 0.95, d / 2 + 2.4, C_TRIM);
    var mesh = new THREE.Mesh(merge.mergeParts(p), new THREE.MeshLambertMaterial({ vertexColors: true }));
    mesh.position.set(x, heightAt(x, z), z);
    mesh.castShadow = true; mesh.receiveShadow = true;
    scene.add(mesh);
  }

  /* the ring road and the quarter lanes, worn pale between the houses */
  roadRibbon(RING, 5.4, 0xcbbc9f);
  TOWN_LANES.forEach(function (pts, i) { roadRibbon(pts, i % 2 ? 2.6 : 3.1, 0xc6b699); });

  /* the market at the south gate of the Ḥaram: awnings, crates, sacks, palms */
  (function awnings() {
    var g = new THREE.Group();
    var cloths = [0x9c5a3c, 0xd7c4a0, 0x6d7250, 0xb08350, 0x8a4a36, 0xc2a678];
    var crateM = new THREE.MeshLambertMaterial({ color: 0x6b5438 });
    var sackM = new THREE.MeshLambertMaterial({ color: 0xb9a179 });
    [[20, -52], [-6, -53], [30, -44], [34, -56], [12, -47], [40, -49], [2, -58]].forEach(function (p, i) {
      var poleM = new THREE.MeshLambertMaterial({ color: 0x5c4f3a });
      [[-1.4, -1.4], [1.4, -1.4], [-1.4, 1.4], [1.4, 1.4]].forEach(function (q) {
        var pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 2.3, 5), poleM);
        pole.position.set(p[0] + q[0], heightAt(p[0] + q[0], p[1] + q[1]) + 1.15, p[1] + q[1]);
        pole.castShadow = true; g.add(pole);
      });
      var canopy = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.09, 3.5), new THREE.MeshLambertMaterial({ color: cloths[i % cloths.length] }));
      canopy.position.set(p[0], heightAt(p[0], p[1]) + 2.3, p[1]);
      canopy.rotation.z = 0.05; canopy.castShadow = true; canopy.receiveShadow = true;
      g.add(canopy);
      /* goods under the shade: two crates and a sack */
      var c1 = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.5, 0.62), crateM);
      c1.position.set(p[0] - 0.7, heightAt(p[0] - 0.7, p[1] + 0.5) + 0.25, p[1] + 0.5);
      c1.rotation.y = i * 0.4; c1.castShadow = true; c1.receiveShadow = true; g.add(c1);
      var c2 = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.4, 0.5), crateM);
      c2.position.set(p[0] + 0.6, heightAt(p[0] + 0.6, p[1] + 0.6) + 0.2, p[1] + 0.6);
      c2.rotation.y = -i * 0.3; c2.castShadow = true; c2.receiveShadow = true; g.add(c2);
      var sack = new THREE.Mesh(new THREE.SphereGeometry(0.34, 7, 5), sackM);
      sack.scale.set(1.0, 0.78, 0.9);
      sack.position.set(p[0] + 0.15, heightAt(p[0] + 0.15, p[1] - 0.7) + 0.27, p[1] - 0.7);
      sack.castShadow = true; sack.receiveShadow = true; g.add(sack);
    });
    merge.mergeMeshList(merge.collectMergeable(g), g, true);
    scene.add(g);
    /* a few date palms at the gate, the green note against the stone */
    sceneCraftEnginePalm(46, -62, 6.4, 0.08);
    sceneCraftEnginePalm(8, -62, 5.8, -0.06);
    sceneCraftEnginePalm(34, -62, 6.8, 0.05);
  })();

  /* ------------------------------ al-Wateer: the breach of the truce (MAK-002).
     Two standards outside the town, a torn cloth and spears in the dust. The
     killing is not staged; the broken oath is the mark. */
  var breachStdK = standard(-117, -148, 0xefe8d4, { width: 1.6, height: 1.0 });
  breachStdK.k = 'khuzaa';
  breachStdK.label = 'Khuzaʿah · the aggrieved ally';
  breachStdK.labelY = 4.8;
  var breachStdB = standard(-105, -156, 0x3a3128, { emissive: 0x120f0b, width: 1.5, height: 0.95 });
  breachStdB.k = 'banubakr';
  breachStdB.label = 'Banū Bakr · the raid';
  breachStdB.labelY = 4.8;
  breachStdB.group.rotation.z = 0.18;
  (function breachMarks() {
    var g = new THREE.Group();
    g.userData.dynamicRoot = true;
    var woodM = new THREE.MeshLambertMaterial({ color: 0x5c4f3a });
    [[-114, -151], [-110, -146], [-101, -151], [-108, -157], [-118, -142]].forEach(function (p, i) {
      var sp = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 2.0, 4), woodM);
      sp.position.set(p[0], heightAt(p[0], p[1]) + 0.95, p[1]);
      sp.rotation.z = 0.35 + i * 0.05; sp.rotation.x = 0.1 * (i % 2 ? 1 : -1);
      sp.castShadow = true; g.add(sp);
    });
    var torn = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.9), new THREE.MeshLambertMaterial({ color: 0xd9ceb6, side: THREE.DoubleSide }));
    torn.position.set(-111, heightAt(-111, -150) + 0.06, -150);
    torn.rotation.set(0.12, 0.8, 0.05); g.add(torn);
    merge.mergeMeshList(merge.collectMergeable(g), g, true);
    scene.add(g);
  })();
  /* two small tents where the Khuzaʿah camp was */
  [[-124, -160], [-128, -150]].forEach(function (p, i) {
    var t = props.ridgeTent(p[0], p[1], true, 4.2 + i * 0.4, 5.0, 1.5);
    t.position.y = heightAt(p[0], p[1]);
  });

  /* ------------------------------ Marr al-Ẓahrān: the camp (MAK-007, MAK-008) */
  var campTents = [];
  (function camp() {
    /* clan clusters around the fires, with a lane left clear for the host */
    for (var i = 0; i < 34; i++) {
      var a = (i / 34) * Math.PI * 2 + 0.2;
      var rad = 34 + (Math.abs(Math.sin(i * 4.1) * 917) % 1) * 32;
      var x = CAMP.x + Math.cos(a) * rad;
      var z = CAMP.z + Math.sin(a) * rad * 0.74;
      if (Math.abs(x - CAMP.x) < 18 && z < CAMP.z + 8) continue;
      var dark = i % 5 === 0;
      var t = props.ridgeTent(x, z, dark, 4.6 + (i % 3) * 0.55, 5.4 + (i % 2) * 0.6, 1.6);
      t.position.y = heightAt(x, z);
      campTents.push(t);
    }
    [[-30, 22], [32, 16], [-46, -14], [48, -2], [6, 38]].forEach(function (p) {
      var cl = props.campClutter(CAMP.x + p[0], CAMP.z + p[1]);
      cl.position.y = heightAt(CAMP.x + p[0], CAMP.z + p[1]);
    });
    var ca = props.camel(CAMP.x + 54, CAMP.z - 12, 0.7); ca.position.y = heightAt(CAMP.x + 54, CAMP.z - 12);
    var ca2 = props.camel(CAMP.x - 58, CAMP.z + 6, 2.4); ca2.position.y = heightAt(CAMP.x - 58, CAMP.z + 6);
    var ho = props.horse(CAMP.x - 48, CAMP.z - 18, 2.1, false); ho.position.y = heightAt(CAMP.x - 48, CAMP.z - 18);
    var ho2 = props.horse(CAMP.x + 36, CAMP.z - 34, 1.2, true); ho2.position.y = heightAt(CAMP.x + 36, CAMP.z - 34);
    /* the meeting tent, centred in the lane: Abu Sufyan comes in (MAK-008) */
    var meeting = props.ridgeTent(CAMP.x + 2, CAMP.z - 30, false, 7.4, 8.2, 2.0);
    meeting.position.y = heightAt(CAMP.x + 2, CAMP.z - 30);
    meeting.userData.dynamicRoot = true;
    var mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 3.4, 5), cast.mats.poleM);
    mast.position.set(CAMP.x + 6.6, heightAt(CAMP.x + 6.6, CAMP.z - 31) + 1.7, CAMP.z - 31);
    mast.castShadow = true; scene.add(mast);
    var marker = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.5), new THREE.MeshLambertMaterial({ color: 0xe8dfca, side: THREE.DoubleSide }));
    marker.position.set(CAMP.x + 7.1, heightAt(CAMP.x + 6.6, CAMP.z - 31) + 3.05, CAMP.z - 31);
    marker.rotation.y = 0.5; scene.add(marker);
  })();

  /* the fires: a broad field of low flames, their glow on the haze */
  var FIRE_N = MOBILE ? 64 : 112;
  var flameGeo = merge.mergeParts([
    { geo: new THREE.ConeGeometry(0.4, 1.35, 5), p: [0, 0.68, 0], c: new THREE.Color(0xff8a2e) },
    { geo: new THREE.ConeGeometry(0.27, 1.02, 5), p: [-0.38, 0.5, 0.12], r: [0.12, 0, 0.22], c: new THREE.Color(0xffa844) },
    { geo: new THREE.ConeGeometry(0.25, 0.92, 5), p: [0.36, 0.45, -0.1], r: [-0.1, 0, -0.24], c: new THREE.Color(0xff7a22) }
  ]);
  var fireMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.85, depthWrite: false });
  var fires = new THREE.InstancedMesh(flameGeo, fireMat, FIRE_N);
  var fireGeoIn = new THREE.ConeGeometry(0.16, 0.66, 5);
  var fireMatIn = new THREE.MeshBasicMaterial({ color: 0xffe6a8, transparent: true, opacity: 0.9, depthWrite: false });
  var firesIn = new THREE.InstancedMesh(fireGeoIn, fireMatIn, FIRE_N);
  var firePts = [];
  (function fireField() {
    var dm = new THREE.Object3D();
    for (var i = 0; i < FIRE_N; i++) {
      var a = i * 2.39996;
      var rad = 5 + Math.pow(U.hash2(i, 31), 0.62) * 56;
      var x = CAMP.x + Math.cos(a) * rad;
      var z = CAMP.z + Math.sin(a) * rad * 0.76;
      /* keep the lane to the meeting tent and the tent itself clear of fires */
      if (Math.abs(x - CAMP.x) < 11 && z > CAMP.z - 38 && z < CAMP.z + 14) x += 22;
      if (Math.hypot(x - (CAMP.x + 2), z - (CAMP.z - 30)) < 9) x -= 20;
      var y = heightAt(x, z);
      firePts.push([x, y, z]);
      var s = 0.7 + U.hash2(i, 37) * 0.75;
      dm.position.set(x, y + 0.02, z);
      dm.rotation.set(0, U.hash2(i, 41) * 6.28, 0);
      dm.scale.set(s, s * (0.85 + U.hash2(i, 43) * 0.4), s);
      dm.updateMatrix();
      fires.setMatrixAt(i, dm.matrix);
      dm.position.y = y + 0.28 * s;
      dm.scale.set(s, s, s);
      dm.updateMatrix();
      firesIn.setMatrixAt(i, dm.matrix);
    }
    fires.instanceMatrix.needsUpdate = true;
    firesIn.instanceMatrix.needsUpdate = true;
    scene.add(fires); scene.add(firesIn);

    /* one soft additive glow over the whole fire field (a single draw call) */
    var c = document.createElement('canvas'); c.width = c.height = 64;
    var g = c.getContext('2d');
    var gr = g.createRadialGradient(32, 32, 1, 32, 32, 31);
    gr.addColorStop(0, 'rgba(255,196,118,0.85)');
    gr.addColorStop(0.35, 'rgba(255,138,54,0.3)');
    gr.addColorStop(1, 'rgba(255,110,30,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    var glowTex = new THREE.CanvasTexture(c);
    var gp = new Float32Array(FIRE_N * 3);
    for (var k = 0; k < FIRE_N; k++) {
      gp[k * 3] = firePts[k][0]; gp[k * 3 + 1] = firePts[k][1] + 1.15; gp[k * 3 + 2] = firePts[k][2];
    }
    var glowGeo = new THREE.BufferGeometry();
    glowGeo.setAttribute('position', new THREE.BufferAttribute(gp, 3));
    var fireGlow = new THREE.Points(glowGeo, new THREE.PointsMaterial({
      map: glowTex, color: 0xffb066, size: 11, transparent: true, opacity: 0.55,
      depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true
    }));
    scene.add(fireGlow);
    fires.userData.glow = fireGlow;

    /* the heat on the tents and the host: three lights, no shadows */
    [[-196, 168], [-130, 166], [-160, 132]].forEach(function (p) {
      var pl = new THREE.PointLight(0xff9a50, 0, 74, 2);
      pl.position.set(p[0], heightAt(p[0], p[1]) + 4.0, p[1]);
      scene.add(pl);
      if (!fires.userData.lights) fires.userData.lights = [];
      fires.userData.lights.push(pl);
    });
  })();

  /* ------------------------------ particles: cooking smoke and field dust */
  var particles = ENGINE.particles(ctx, heightAt, {
    dustBounds: { x0: -120, xs: 240, z0: -120, zs: 250 },
    dustColor: 0xd0bd9e, dustSize: 2.4, dustGain: 0.10
  });
  [CAMP, { x: CAMP.x - 44, z: CAMP.z + 26 }, { x: CAMP.x + 38, z: CAMP.z + 12 },
    { x: CAMP.x + 4, z: CAMP.z - 28 }, { x: WATEER.x - 8, z: WATEER.z + 4 }].forEach(function (p) {
    particles.smoke.add(p.x, p.z);
  });

  /* ------------------------------ the armies and the town.
     Camp mass (phases 2 only), four entry blocks (phases 3-7), the Khandamah
     die-hards (phase 4) and a small town gathering at the Ḥaram (phase 6+). */
  /* A crowd is built around a zero-centred grid: the block is built at the
     origin, then placed in its phase; the men follow the block's delta. */
  function bannerBand(x, z, label, entry, side) {
    var b = cast.band(side === undefined ? 0 : side, x, z, label, entry);
    b.group.userData.dynamicRoot = true;
    return b;
  }
  var campL = bannerBand(CAMP.x - 38, CAMP.z + 4, null, null, 0);
  var campC = bannerBand(CAMP.x, CAMP.z + 8, 'the Muslims · about 10,000', 'MAK-006', 0);
  var campR = bannerBand(CAMP.x + 38, CAMP.z + 4, null, null, 0);
  campC.k = 'campStd';
  campC.labelY = 6.2;
  var CAMP_BLOCKS = [campL, campC, campR];
  /* three clan masses round the fires, not one white carpet */
  function campCrowd() {
    var g = new THREE.Group();
    /* built at the origin: the crowd's local grid is anchored there, then the
       block is carried to the camp each frame */
    g.position.set(0, 0, 0);
    g.userData.dynamicRoot = true;
    scene.add(g);
    return g;
  }
  var campCrowdC = campCrowd();
  var campCrowdL = campCrowd();
  var campCrowdR = campCrowd();
  var campMass = ENGINE.crowd.build({
    side: 0, count: MOBILE ? 340 : 520, cols: 20, dxS: 2.0, dzS: 1.95, z0: 0, h: 1.9,
    blocks: [{ group: campCrowdC }], scene: scene, flipFront: true
  });
  var campMassL = ENGINE.crowd.build({
    side: 0, count: MOBILE ? 190 : 280, cols: 13, dxS: 2.05, dzS: 2.0, z0: 0, h: 1.9,
    blocks: [{ group: campCrowdL }], scene: scene, flipFront: true
  });
  var campMassR = ENGINE.crowd.build({
    side: 0, count: MOBILE ? 110 : 160, cols: 11, dxS: 2.05, dzS: 2.0, z0: 0, h: 1.9,
    blocks: [{ group: campCrowdR }], scene: scene, flipFront: true
  });
  var CAMP_CROWDS = [campCrowdC, campCrowdL, campCrowdR];
  var CAMP_MASSES = [campMass, campMassL, campMassR];
  CAMP_MASSES.forEach(function (M) { M._noSpear = true; });
  /* the camp host is seen by firelight, not the white noon of the entry */
  CAMP_MASSES.forEach(function (M) {
    ['men', 'legsL', 'legsR', 'spears', 'shields', 'rims', 'swords', 'arms', 'helms'].forEach(function (k) {
      if (M[k] && M[k].material) M[k].material.color.setHex(0xb3a891);
    });
  });

  function column(side, z0) {
    var b = bannerBand(0, 0, null, null, side === undefined ? 0 : side);
    b._z0 = z0 || 0;
    return b;
  }
  var colSouth = column(0, -51);
  colSouth.k = 'khalidCol';
  colSouth.label = 'Khālid (RA) · the lower column';
  colSouth.labelY = 5.3;
  var colUpper = column(0, 0);
  colUpper.k = 'upperCol';
  colUpper.label = 'the main body · the Prophet’s (PBUH) banner';
  colUpper.labelY = 5.3;
  var colWest = column(0, -36);
  colWest.k = 'westCol';
  colWest.label = 'Abū ʿUbaydah (RA) · the side valley';
  colWest.labelY = 5.1;
  var colAnsar = column(0, 0);
  colAnsar.k = 'ansarCol';
  colAnsar.label = 'Saʿd ibn ʿUbādah (RA) · the Anṣār banner';
  colAnsar.labelY = 5.3;
  /* one crowd per column: each column owns its men, behind its head */
  function colMass(b, count) {
    return ENGINE.crowd.build({
      side: 0, count: count, cols: 6, dxS: 2.1, dzS: 3.2, z0: b._z0, h: 1.9,
      blocks: [b], scene: scene, flipFront: true
    });
  }
  var colSouthMass = colMass(colSouth, MOBILE ? 440 : 760);
  var colUpperMass = colMass(colUpper, MOBILE ? 380 : 680);
  var colWestMass = colMass(colWest, MOBILE ? 300 : 520);
  var colAnsarMass = colMass(colAnsar, MOBILE ? 240 : 420);
  var COLS = [colSouth, colUpper, colWest, colAnsar];
  var COL_MASSES = [colSouthMass, colUpperMass, colWestMass, colAnsarMass];

  var diehards = column(1, 0);
  diehards.k = 'diehard';
  diehards.label = 'the die-hards at al-Khandamah · reported';
  diehards.labelY = 5.0;
  var dieMass = ENGINE.crowd.build({
    side: 1, count: 80, cols: 8, dxS: 1.7, dzS: 1.5, z0: 0, h: 1.9,
    blocks: [diehards], scene: scene, flipFront: true
  });

  var cityBlock = new THREE.Group();
  cityBlock.position.set(0, 0, 0);
  cityBlock.userData.dynamicRoot = true;
  scene.add(cityBlock);
  var cityMass = ENGINE.crowd.build({
    /* the city's own people: dark robes, not the Muslims' white */
    side: 1, count: MOBILE ? 180 : 300, cols: 15, dxS: 2.0, dzS: 1.8, z0: 0, h: 1.9,
    blocks: [{ group: cityBlock }], scene: scene, flipFront: true
  });

  /* the road east: a standard and a supply train leave for Ḥunayn */
  var roadStd = bannerBand(150, 48, null, null, 0);
  roadStd._z0 = 0;
  var roadTrain = new THREE.Group();
  roadTrain.userData.dynamicRoot = true;
  roadTrain.visible = false;
  scene.add(roadTrain);
  (function roadTrainBuild() {
    [[132, 36, 0.5], [140, 39, 2.0], [145, 42, 4.0]].forEach(function (p, i) {
      var c = props.camel(p[0], p[1], p[2], roadTrain);
      c.position.y = heightAt(p[0], p[1]);
      c.userData.baseXZ = [p[0], p[1]];
      var load = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.55, 0.9), new THREE.MeshLambertMaterial({ color: i % 2 ? 0x8d7a5c : 0xb59d78 }));
      load.position.set(0, 1.95, 0); load.castShadow = true; c.add(load);
    });
    var h = props.horse(124, 33, 0.9, false, roadTrain);
    h.position.y = heightAt(124, 33);
    h.userData.baseXZ = [124, 33];
    roadTrain.updateMatrixWorld(true);
    /* animals stay unmerged so the train reseats on the slope each frame */
  })();

  function setMassVisible(M, on) {
    M.men.visible = on; M.legsL.visible = on; M.legsR.visible = on;
    /* a camp at rest stacks its spears: the host reads as men at the fires,
       not a hedge of upright shafts in rows */
    M.spears.visible = on && !M._noSpear;
    M.shields.visible = on; M.rims.visible = on; M.swords.visible = on;
    M.arms.visible = on; M.helms.visible = on;
  }
  CAMP_MASSES.forEach(function (M) { setMassVisible(M, false); });
  COL_MASSES.forEach(function (M) { setMassVisible(M, false); });
  setMassVisible(dieMass, false);
  setMassVisible(cityMass, false);
  roadStd.group.visible = false;
  CAMP_BLOCKS.forEach(function (b) { b.group.visible = false; });
  COLS.forEach(function (b) { b.group.visible = false; });
  diehards.group.visible = false;

  /* ------------------------------ labels */
  function mkLabel(txt, cls) { return ENGINE.labels.mkLabel(labelBox, txt, cls); }
  var LAND = [
    { w: [0, 46, 32], t: 'Makkah · the valley', e: 'MAK-001', k: 'title', cls: 'is-land-name', ph: [0] },
    { w: [0, 13.6, 0], t: 'the Kaʿbah', e: 'MAK-032', k: 'kaaba', cls: 'is-land-name', ph: [0, 7] },
    { w: [-40, 6.4, 34], t: 'al-Masjid al-Ḥarām · the open square', e: 'MAK-017', k: 'haram', cls: 'is-land', ph: [0, 5, 6] },
    { w: [214, 62, -38], t: 'Abū Qubays', e: 'MAK-001', k: 'abuqubays', cls: 'is-land-name is-far', ph: [0] },
    { w: [-206, 56, 54], t: 'Quʿayqiʿān', e: 'MAK-001', k: 'quayqian', cls: 'is-land-name is-far', ph: [0] },
    { w: [UPPER.x, 16, UPPER.z], t: 'the upper pass', e: 'MAK-011', k: 'upper', cls: 'is-land-name', ph: [0, 3] },
    { w: [LOWER.x, 16, LOWER.z], t: 'the lower pass', e: 'MAK-011', k: 'lower', cls: 'is-land-name', ph: [0, 3, 4] },
    { w: [CAMP.x, 14, CAMP.z], t: 'Marr al-Ẓahrān · the camp', e: 'MAK-007', k: 'camp', cls: 'is-land-name', ph: [2] },
    { w: [-96, 16, 222], t: 'the road to Madīnah', e: 'MAK-006', k: 'madinah', cls: 'is-land-name is-far', ph: [0] },
    { w: [166, 18, 44], t: 'the road to Ḥunayn', e: 'MAK-031', k: 'hunayn', cls: 'is-land-name', ph: [0, 7] },
    { w: [WATEER.x, 8.4, WATEER.z], t: 'al-Wateer · the truce broken', e: 'MAK-002', k: 'wateer', cls: 'is-land-name', ph: [1] },
    { w: [SAFA_PEAK.x, SAFA_PEAK.y + 1.4, SAFA_PEAK.z], t: 'Ṣafā', e: 'MAK-025', k: 'safa', cls: 'is-land-name', ph: [0, 6] },
    { w: [MARWAH_PEAK.x, MARWAH_PEAK.y + 1.3, MARWAH_PEAK.z], t: 'al-Marwah', e: 'MAK-025', k: 'marwah', cls: 'is-land-name', ph: [0, 6] },
    { w: [HAJUN.x, 12, HAJUN.z], t: 'al-Ḥajūn · the station', e: 'MAK-013', k: 'hajun', cls: 'is-land-name', ph: [3] },
    { w: [12, 12, -68], t: 'al-Khandamah', e: 'MAK-014', k: 'khandama', cls: 'is-land-name', ph: [4] },
    { w: [20, 6.0, -34], t: 'the people of Makkah', e: 'MAK-026', k: 'people', cls: 'is-land', ph: [0, 6] }
  ];
  var LANDL = LAND.map(function (l) {
    var node = mkLabel(l.t, l.cls);
    return { el: node, v: new THREE.Vector3(l.w[0], l.w[1], l.w[2]), k: l.k, ph: l.ph, tRange: l.tRange };
  });

  var UNIT_DEFS = [
    { u: campC, side: 0, labelY: 6.6, priority: 6, ph: [2], labelAlways: true },
    { u: colSouth, side: 0, labelY: 5.3, priority: 5, ph: [4], labelAlways: true },
    /* the column names clear out before the quoted exchange and the entry,
       so each event label gets the frame in its own window */
    { u: colUpper, side: 0, labelY: 5.3, priority: 5, ph: [3], tRange: [0.02, 0.50], labelAlways: true },
    { u: colWest, side: 0, labelY: 5.1, priority: 4, ph: [3], tRange: [0.02, 0.30], labelAlways: true },
    { u: colAnsar, side: 0, labelY: 5.3, priority: 4, ph: [3], tRange: [0.02, 0.38], labelAlways: true },
    { u: stationStd, side: 0, labelY: 6.2, priority: 5, ph: [3], labelAlways: true },
    { u: breachStdK, side: 0, labelY: 4.9, priority: 4, ph: [1], labelAlways: true },
    { u: breachStdB, side: 1, labelY: 4.9, priority: 4, ph: [1], labelAlways: true }
  ];
  var ULABS = UNIT_DEFS.map(function (d) {
    d.u.k = d.u.k || ('std' + Math.round((d.u.x || 0) * 10) + Math.round((d.u.z || 0) * 10));
    d.u.labelY = d.labelY;
    d.u.priority = d.priority;
    d.u.event = true;
    if (d.ph) d.u.ph = d.ph;
    if (d.tRange) d.u.tRange = d.tRange;
    if (d.labelAlways) d.u.labelAlways = true;
    var node = mkLabel(d.u.label || '', (d.side ? '' : 'is-side') + ' is-event');
    return { el: node, u: d.u, k: d.u.k };
  });

  var EVENT_MARKS = [
    { key: 'evTitle', label: 'Ramadan 8 AH · Makkah', e: 'MAK-030', x: 0, y: 26, z: 30, ph: [0], tRange: [0.02, 0.30], priority: 5 },
    { key: 'evTreaty', label: 'the truce of al-Ḥudaybiyyah · 6 AH', e: 'MAK-001', x: 0, y: 18, z: 40, ph: [0], tRange: [0.36, 0.58], priority: 4 },
    { key: 'evVision', label: 'the vision of the safe entry · 48:27', e: 'MAK-001', x: 0, y: 22, z: 22, ph: [0], tRange: [0.62, 0.90], priority: 4 },
    { key: 'evBreach', label: 'Shaʿbān 8 AH · Banū Bakr strike Khuzaʿah', e: 'MAK-002', x: WATEER.x, y: 9, z: WATEER.z, ph: [1], tRange: [0.04, 0.34], priority: 5 },
    { key: 'evQurayshArm', label: 'the Quraysh arm them · the truce is broken', e: 'MAK-002', x: WATEER.x, y: 12, z: WATEER.z, ph: [1], tRange: [0.33, 0.54], priority: 4 },
    { key: 'evDemands', label: 'three demands · the Quraysh refuse', e: 'MAK-003', x: -84, y: 13, z: -112, ph: [1], tRange: [0.55, 0.76], priority: 4 },
    { key: 'evLetter', label: 'the letter is taken at Rawḍat Khākh · he is pardoned', e: 'MAK-005', x: -58, y: 15, z: -96, ph: [1], tRange: [0.72, 0.88], priority: 4 },
    { key: 'evAbuBack', label: 'Abū Sufyān returns from Madīnah with nothing', e: 'MAK-004', x: -82, y: 12, z: -126, ph: [1], tRange: [0.86, 0.98], priority: 4 },
    { key: 'evFires', label: 'fires on every side · the Quraysh see them', e: 'MAK-007', x: CAMP.x + 30, y: 12, z: CAMP.z + 2, ph: [2], tRange: [0.03, 0.30], priority: 5 },
    { key: 'evAbuSufyan', label: 'Abū Sufyān comes to the camp · he accepts Islam', e: 'MAK-008', x: CAMP.x + 2, y: 4.4, z: CAMP.z - 30, ph: [2], tRange: [0.32, 0.54], priority: 5 },
    { key: 'evSafeHouse', label: 'whoever enters his house is safe · whoever shuts his door', e: 'MAK-008', x: CAMP.x + 2, y: 4.9, z: CAMP.z - 28, ph: [2], tRange: [0.54, 0.76], priority: 5 },
    { key: 'evSafeHaram', label: 'whoever enters the Sacred Mosque is safe', e: 'MAK-008', x: CAMP.x + 2, y: 5.4, z: CAMP.z - 26, ph: [2], tRange: [0.76, 0.94], priority: 5 },
    { key: 'evColumns', label: 'the columns take their roads at dawn', e: 'MAK-010', x: UPPER.x, y: 14, z: UPPER.z + 10, ph: [3], tRange: [0.02, 0.22], priority: 4 },
    { key: 'evHajun', label: 'the white banner is fixed at al-Ḥajūn', e: 'MAK-013', x: HAJUN.x, y: 13, z: HAJUN.z, ph: [3], tRange: [0.22, 0.40], priority: 5 },
    { key: 'evSad', label: 'Saʿd ibn ʿUbādah (RA) · “today the Kaʿbah is made lawful”', e: 'MAK-009', x: -2, y: 11, z: 96, ph: [3], tRange: [0.40, 0.56], priority: 5 },
    { key: 'evHonour', label: 'the Prophet (PBUH) · “today the Kaʿbah is honoured”', e: 'MAK-009', x: -28, y: 15, z: 92, ph: [3], tRange: [0.55, 0.72], priority: 5 },
    { key: 'evEntry', label: 'the upper pass · the Prophet (PBUH) enters on al-Qaṣwāʾ', e: 'MAK-012', x: UPPER.x, y: 15, z: UPPER.z - 8, ph: [3], tRange: [0.70, 0.87], priority: 5 },
    { key: 'evNoIhram', label: 'not in iḥrām · a black turban', e: 'MAK-012', x: UPPER.x, y: 12, z: 92, ph: [3], tRange: [0.85, 0.97], priority: 4 },
    { key: 'evDiehards', label: 'the die-hards stand at al-Khandamah', e: 'MAK-014', x: 12, y: 11, z: -70, ph: [4], tRange: [0.02, 0.24], priority: 5 },
    { key: 'evMartyrs', label: 'two of Khālid’s horse are martyred', e: 'MAK-014', x: 11, y: 6.2, z: -78, ph: [4], tRange: [0.24, 0.48], priority: 5 },
    { key: 'evDeadDiff', label: 'reports differ on the dead', e: 'MAK-015', x: 10, y: 8.4, z: -82, ph: [4], tRange: [0.46, 0.64], priority: 4 },
    { key: 'evNoFight', label: 'no one fights except in self-defence', e: 'MAK-016', x: 10, y: 10.4, z: -92, ph: [4], tRange: [0.62, 0.82], priority: 4 },
    { key: 'evQuiet', label: 'the city is quiet', e: 'MAK-016', x: 8, y: 8.0, z: -104, ph: [4], tRange: [0.80, 0.97], priority: 4 },
    /* the House beat holds every label over the courtyard: the portrait crop
       cuts anything hung off the corners */
    { key: 'evIdols', label: 'the House · the idols are brought down', e: 'MAK-018', x: 0, y: 15.2, z: 12, ph: [5], tRange: [0.04, 0.28], priority: 5 },
    { key: 'evCount', label: 'the sirah counts 360', e: 'MAK-018', x: 6, y: 10.5, z: 14, ph: [5], tRange: [0.26, 0.44], priority: 4 },
    { key: 'evVerse', label: '17:81 · “truth has come”', e: 'MAK-018', x: -6, y: 13.0, z: 14, ph: [5], tRange: [0.42, 0.62], priority: 5 },
    { key: 'evTawaf', label: 'the tawāf · the corner is pointed to', e: 'MAK-019', x: 0, y: 16.0, z: 2, ph: [5], tRange: [0.60, 0.78], priority: 5 },
    { key: 'evImages', label: 'the images are carried out', e: 'MAK-017', x: 0, y: 12.0, z: 10, ph: [5], tRange: [0.76, 0.94], priority: 4 },
    { key: 'evAdhan', label: 'the adhān from the roof · reported', e: 'MAK-022', x: 0, y: 15.0, z: 0, ph: [6], tRange: [0.02, 0.18], priority: 5 },
    { key: 'evKey', label: 'the key returns to ʿUthmān ibn Ṭalḥa (RA)', e: 'MAK-020', x: 7.4, y: 3.8, z: 8.4, ph: [6], tRange: [0.18, 0.36], priority: 5 },
    { key: 'evPledge', label: 'the pledge at Ṣafā · the men, then the women', e: 'MAK-026', x: SAFA_PEAK.x, y: SAFA_PEAK.y + 2.0, z: SAFA_PEAK.z, ph: [6], tRange: [0.70, 0.94], priority: 5 },
    { key: 'evNoBlame', label: 'no blame upon you this day · 12:92', e: 'MAK-021', x: 4.5, y: 5.2, z: 9.5, ph: [6], tRange: [0.38, 0.55], priority: 5 },
    { key: 'evFree', label: 'go, you are free · reported', e: 'MAK-021', x: 5.5, y: 4.6, z: 10.5, ph: [6], tRange: [0.56, 0.66], priority: 5 },
    { key: 'evAfter', label: 'the city after · the idols are gone', e: 'MAK-028', x: 0, y: 13.0, z: 24, ph: [7], tRange: [0.03, 0.26], priority: 4 },
    { key: 'evSanctuary', label: 'the sanctuary returns · no blood in Makkah', e: 'MAK-023', x: 0, y: 15.0, z: 6, ph: [7], tRange: [0.26, 0.40], priority: 5 },
    { key: 'evHunayn', label: 'the road to Ḥunayn · Shawwāl 8 AH', e: 'MAK-031', x: 150, y: 16, z: 42, ph: [7], tRange: [0.36, 0.58], priority: 5 },
    { key: 'evOpened', label: 'the city is opened', e: 'MAK-001', x: 0, y: 12, z: 30, ph: [7], tRange: [0.74, 0.94], priority: 4 }
  ];
  EVENT_MARKS.forEach(function (m) {
    var g = new THREE.Group();
    g.position.set(m.x, 0, m.z);
    g.userData.dynamicRoot = true;
    scene.add(g);
    m.group = g;
    m.labelNode = mkLabel(m.label, m.side ? 'is-event' : 'is-event is-side');
  });
  EVENT_MARKS.forEach(function (m) {
    ULABS.push({ el: m.labelNode, u: { k: m.key, label: m.label, group: m.group, labelY: m.y, event: true, priority: m.priority, labelAlways: true, ph: m.ph, tRange: m.tRange }, k: m.key });
  });

  var LABELS = {
    en: {
      title: 'Makkah · the valley', kaaba: 'the Kaʿbah',
      haram: 'al-Masjid al-Ḥarām · the open square',
      abuqubays: 'Abū Qubays', quayqian: 'Quʿayqiʿān',
      upper: 'the upper pass', lower: 'the lower pass',
      camp: 'Marr al-Ẓahrān · the camp', madinah: 'the road to Madīnah',
      hunayn: 'the road to Ḥunayn', wateer: 'al-Wateer · the truce broken',
      safa: 'Ṣafā', marwah: 'al-Marwah', hajun: 'al-Ḥajūn · the station', khandama: 'al-Khandamah',
      people: 'the people of Makkah',
      campStd: 'the Muslims · about 10,000',
      station: 'the white banner · al-Zubayr (RA)',
      khalidCol: 'Khālid (RA) · the lower column',
      upperCol: 'the main body · the Prophet’s (PBUH) banner',
      westCol: 'Abū ʿUbaydah (RA) · the side valley',
      ansarCol: 'Saʿd ibn ʿUbādah (RA) · the Anṣār banner',
      diehard: 'the die-hards at al-Khandamah · reported',
      khuzaa: 'Khuzaʿah · the aggrieved ally',
      banubakr: 'Banū Bakr · the raid',
      evTitle: 'Ramadan 8 AH · Makkah',
      evTreaty: 'the truce of al-Ḥudaybiyyah · 6 AH',
      evVision: 'the vision of the safe entry · 48:27',
      evBreach: 'Shaʿbān 8 AH · Banū Bakr strike Khuzaʿah',
      evQurayshArm: 'the Quraysh arm them · the truce is broken',
      evDemands: 'three demands · the Quraysh refuse',
      evLetter: 'the letter is taken at Rawḍat Khākh · he is pardoned',
      evAbuBack: 'Abū Sufyān returns from Madīnah with nothing',
      evFires: 'fires on every side · the Quraysh see them',
      evAbuSufyan: 'Abū Sufyān comes to the camp · he accepts Islam',
      evSafeHouse: 'whoever enters his house is safe · whoever shuts his door',
      evSafeHaram: 'whoever enters the Sacred Mosque is safe',
      evColumns: 'the columns take their roads at dawn',
      evHajun: 'the white banner is fixed at al-Ḥajūn',
      evSad: 'Saʿd ibn ʿUbādah (RA) · “today the Kaʿbah is made lawful”',
      evHonour: 'the Prophet (PBUH) · “today the Kaʿbah is honoured”',
      evEntry: 'the upper pass · the Prophet (PBUH) enters on al-Qaṣwāʾ',
      evNoIhram: 'not in iḥrām · a black turban',
      evDiehards: 'the die-hards stand at al-Khandamah',
      evMartyrs: 'two of Khālid’s horse are martyred',
      evDeadDiff: 'reports differ on the dead',
      evNoFight: 'no one fights except in self-defence',
      evQuiet: 'the city is quiet',
      evIdols: 'the House · the idols are brought down',
      evCount: 'the sirah counts 360',
      evVerse: '17:81 · “truth has come”',
      evTawaf: 'the tawāf · the corner is pointed to',
      evImages: 'the images are carried out',
      evAdhan: 'the adhān from the roof · reported',
      evKey: 'the key returns to ʿUthmān ibn Ṭalḥa (RA)',
      evPledge: 'the pledge at Ṣafā · the men, then the women',
      evNoBlame: 'no blame upon you this day · 12:92',
      evFree: 'go, you are free · reported',
      evAfter: 'the city after · the idols are gone',
      evSanctuary: 'the sanctuary returns · no blood in Makkah',
      evHunayn: 'the road to Ḥunayn · Shawwāl 8 AH',
      evOpened: 'the city is opened'
    },
    ur: {
      title: 'مکہ · وادی', kaaba: 'کعبہ',
      haram: 'مسجد حرام · کھلا صحن',
      abuqubays: 'ابو قبیس', quayqian: 'قعیقعان',
      upper: 'بالائی درہ', lower: 'زیریں درہ',
      camp: 'مر الظہران · کیمپ', madinah: 'مدینہ کا راستہ',
      hunayn: 'حنین کا راستہ', wateer: 'الوطیر · عہد ٹوٹا',
      safa: 'صفا', marwah: 'مروہ', hajun: 'الحجون · مقام', khandama: 'خندمہ',
      people: 'اہل مکہ',
      campStd: 'مسلمان · تقریباً ۱۰٬۰۰۰',
      station: 'سفید پرچم · زبیر رضی اللہ عنہ',
      khalidCol: 'خالد رضی اللہ عنہ · زیریں کالم',
      upperCol: 'مرکزی لشکر · نبی ﷺ کا پرچم',
      westCol: 'ابو عبیدہ رضی اللہ عنہ · پہلو کی وادی',
      ansarCol: 'سعد بن عبادہ رضی اللہ عنہ · انصار کا پرچم',
      diehard: 'خندمہ کے سخت گیر · روایت میں ہے',
      khuzaa: 'خزاعہ · مظلوم حلیف',
      banubakr: 'بنو بکر · حملہ',
      evTitle: 'رمضان ۸ ہجری · مکہ',
      evTreaty: 'صلح حدیبیہ · ۶ ہجری',
      evVision: 'امن سے داخلے کا خواب · ۴۸:۲۷',
      evBreach: 'شعبان ۸ ہجری · بنو بکر نے خزاعہ پر حملہ کیا',
      evQurayshArm: 'قریش نے ان کی مدد کی · عہد ٹوٹ گیا',
      evDemands: 'تین مطالبات · قریش نے انکار کیا',
      evLetter: 'خط روضۂ خاخ پر پکڑا گیا · بدر کی وجہ سے معافی',
      evAbuBack: 'ابو سفیان مدینہ سے خالی ہاتھ لوٹے',
      evFires: 'ہر طرف آگ · قریش نے دیکھا',
      evAbuSufyan: 'ابو سفیان کیمپ میں آئے · اسلام قبول کیا',
      evSafeHouse: 'جو اس کے گھر میں آئے وہ محفوظ · جو دروازہ بند کرے',
      evSafeHaram: 'جو مسجد حرام میں آئے وہ محفوظ',
      evColumns: 'صبح کو کالم اپنے راستوں پر',
      evHajun: 'سفید پرچم الحجون میں گاڑا گیا',
      evSad: 'سعد بن عبادہ رضی اللہ عنہ · ”آج کعبہ حلال“',
      evHonour: 'نبی ﷺ · ”آج کعبہ کی تعظیم ہوگی“',
      evEntry: 'بالائی درہ · نبی ﷺ قصواء پر داخل',
      evNoIhram: 'احرام میں نہیں · سیاہ عمامہ',
      evDiehards: 'خندمہ میں سخت گیر کھڑے',
      evMartyrs: 'خالد رضی اللہ عنہ کے دو سوار شہید',
      evDeadDiff: 'ہلاکتوں کی تعداد میں اختلاف',
      evNoFight: 'لڑائی صرف دفاع میں',
      evQuiet: 'شہر خاموش',
      evIdols: 'کعبہ · بت گرا دیے گئے',
      evCount: 'سیرت میں ۳۶۰ کا ذکر',
      evVerse: '۱۷:۸۱ · ”حق آ گیا“',
      evTawaf: 'طواف · رکن کی طرف اشارہ',
      evImages: 'تصویریں باہر نکالی گئیں',
      evAdhan: 'چھت سے اذان · روایت میں ہے',
      evKey: 'چابی عثمان بن طلحہ رضی اللہ عنہ کو لوٹائی',
      evPledge: 'صفا پر بیعت · پہلے مرد، پھر عورتیں',
      evNoBlame: 'آج تم پر کوئی ملامت نہیں · ۱۲:۹۲',
      evFree: 'جاؤ، تم آزاد ہو · روایت میں ہے',
      evAfter: 'بعد کا شہر · بت ختم',
      evSanctuary: 'حرم کی حرمت لوٹ آئی · مکہ میں خون نہیں',
      evHunayn: 'حنین کا راستہ · شوال ۸ ہجری',
      evOpened: 'شہر فتح ہوا'
    }
  };
  function setLang(lang) {
    var d = LABELS[lang] || LABELS.en;
    LANDL.forEach(function (it) { it.el.textContent = d[it.k] || it.el.textContent; });
    ULABS.forEach(function (it) { it.el.textContent = d[it.u.k] || it.el.textContent; });
  }

  /* ------------------------------ the static merge */
  function mergeStaticScene() {
    scene.updateMatrixWorld(true);
    WAVERS.forEach(function (w) { w.mesh.userData.keep = true; });
    CAMP_BLOCKS.concat(COLS).concat([diehards]).forEach(function (b) {
      b.group.updateMatrixWorld(true);
      merge.mergeMeshList(merge.collectMergeable(b.group), b.group, true);
      b.group.userData.dynamicRoot = true;
    });
    var statics = [];
    scene.traverse(function (o) {
      if (!o.isMesh || o.isInstancedMesh) return;
      var p = o;
      while (p) { if (p.userData && (p.userData.keep || p.userData.dynamicRoot)) return; p = p.parent; }
      if (merge.isMergeable(o)) statics.push(o);
    });
    merge.mergeMeshList(statics, scene, false);
  }
  mergeStaticScene();

  /* ------------------------------ phases and shots.
     Eight phases; the call cuts once, from the House to Ṣafā, so both the
     roof and the pledge hold the frame. Every other phase is one move. */
  var PHASES = [
    { id: 'city', name: 'the city', dur: 12 },
    { id: 'truce', name: 'the broken truce', dur: 12 },
    { id: 'camp', name: 'the camp', dur: 15 },
    { id: 'entry', name: 'the entry', dur: 16 },
    { id: 'khandama', name: 'al-Khandamah', dur: 12 },
    { id: 'house', name: 'the House', dur: 17 },
    { id: 'call', name: 'the call', dur: 15 },
    { id: 'road', name: 'the road', dur: 13 }
  ];
  var TOTAL = 0; PHASES.forEach(function (p) { TOTAL += p.dur; });

  var SHOTS = {
    city: [
      { t0: 0, t1: 1.001, p0: [210, 92, -228], p1: [128, 52, -166], l0: [0, 28, 16], l1: [0, 12, 16],
        portrait: { p0: [238, 156, -258], p1: [158, 92, -188], l0: [0, 32, 16], l1: [0, 14, 16] } }
    ],
    truce: [
      /* low inside the al-Wateer clearing on the two standards, then a rise
         that clears the roofs and holds the town for the demands and the letter */
      { t0: 0, t1: 1.001, p0: [-127, 4.4, -166], p1: [-122, 6.6, -169], l0: [-116, 3.6, -151], l1: [-108, 4.6, -153],
        portrait: { p0: [-129, 8, -170], p1: [-123, 10.5, -173], l0: [-116, 4.2, -151], l1: [-108, 5, -153] } }
    ],
    camp: [
      /* high over the fire field: the camp reads as a place, not a white carpet */
      { t0: 0, t1: 0.46, p0: [-56, 28, 108], p1: [-96, 24, 134], l0: [-156, 8, 176], l1: [-154, 7, 168],
        portrait: { p0: [-46, 38, 92], p1: [-86, 32, 120], l0: [-156, 9, 176], l1: [-154, 8, 168] } },
      /* down the clear lane to the meeting tent where Abu Sufyan comes in */
      { t0: 0.46, t1: 1.001, p0: [-152, 5.6, 171], p1: [-155, 4.0, 164], l0: [-154, 3.4, 154], l1: [-158, 2.7, 147],
        portrait: { p0: [-150, 8.4, 176], p1: [-154, 5.6, 168], l0: [-154, 4.0, 154], l1: [-158, 3.2, 147] } }
    ],
    entry: [
      /* low beside the upper column at the pass, then a rise and pull-back that
         holds the pass, the station and the House in one stack */
      { t0: 0, t1: 0.55, p0: [-58, 7, 196], p1: [-70, 22, 216], l0: [-34, 5, 178], l1: [-30, 6, 140],
        portrait: { p0: [-38, 11, 210], p1: [-39, 34, 232], l0: [-34, 5, 174], l1: [-32, 6, 150] } },
      /* the white banner at al-Hajun, then the pan to the House below */
      { t0: 0.55, t1: 1.001, p0: [-14, 8, 116], p1: [-22, 9, 104], l0: [-28, 4, 80], l1: [-8, 5, 20],
        portrait: { p0: [-12, 10, 122], p1: [-19, 11, 112], l0: [-28, 4.4, 80], l1: [-8, 5, 24] } }
    ],
    khandama: [
      /* above the lane roofs, so the band stands clear with the House behind */
      { t0: 0, t1: 1.001, p0: [-6, 6, -104], p1: [-2, 7, -96], l0: [13, 2, -74], l1: [16, 2.5, -66],
        portrait: { p0: [-4, 10, -118], p1: [2, 8, -108], l0: [13, 2, -74], l1: [16, 2.5, -66] } }
    ],
    house: [
      { t0: 0, t1: 1.001, p0: [42, 14, 46], p1: [-34, 24, 42], l0: [0, 6, 0], l1: [0, 7, 0],
        portrait: { p0: [56, 26, 70], p1: [-44, 36, 62], l0: [0, 7, 0], l1: [0, 7, 0] } }
    ],
    call: [
      /* the roof pennant at the adhan, then the camera drops to the key at the
         door for the amnesty — one move, the House holding both beats */
      { t0: 0, t1: 0.66, p0: [16, 19.5, 21], p1: [10.5, 3.4, 14.5], l0: [3.2, 12.4, 0.7], l1: [7.4, 1.7, 8.4],
        portrait: { p0: [17, 30, 34], p1: [11.5, 5, 19], l0: [3.2, 13, 0.7], l1: [7.4, 2.2, 8.4] } },
      /* the pledge at Ṣafā: the hill, the standard and the people at its foot */
      { t0: 0.66, t1: 1.001, p0: [10, 15, 2], p1: [-2, 21, 17], l0: [38, 7, -28], l1: [40, 7.5, -30],
        portrait: { p0: [8, 22, 6], p1: [-4, 28, 20], l0: [38, 8, -28], l1: [40, 8.5, -30] } }
    ],
    road: [
      /* the empty House after the idols... */
      { t0: 0, t1: 0.34, p0: [34, 13, 44], p1: [56, 22, 52], l0: [0, 7, 4], l1: [0, 7, 2],
        portrait: { p0: [42, 24, 58], p1: [64, 36, 70], l0: [0, 7, 4], l1: [0, 7, 2] } },
      /* ...then the train on the Ḥunayn road, moving east... */
      { t0: 0.34, t1: 0.62, p0: [120, 8, 20], p1: [132, 12, 30], l0: [146, 5, 38], l1: [154, 5, 42],
        portrait: { p0: [118, 16, 12], p1: [130, 20, 24], l0: [146, 6, 38], l1: [154, 6, 42] } },
      /* ...and a pull-back over the town: the train ahead, the opened city behind */
      { t0: 0.62, t1: 1.001, p0: [150, 9, 26], p1: [196, 26, 66], l0: [162, 5, 46], l1: [90, 8, 26],
        portrait: { p0: [176, 20, 54], p1: [200, 38, 70], l0: [160, 6, 45], l1: [105, 8, 30] } }
    ]
  };
  var IMPACTS = [];
  var PRESETS = {
    city: { p: [112, 66, -148], l: [0, 8, 12] },
    aerial: { p: [120, 210, 120], l: [0, 8, 10] },
    haram: { p: [30, 10, 30], l: [0, 6.2, 0] },
    kaaba: { p: [20, 12, 24], l: [0, 6, 0] },
    camp: { p: [-64, 46, 108], l: [-158, 6, 176] },
    wateer: { p: [-118, 22, -184], l: [-72, 8, -116] },
    safa: { p: [16, 14, -6], l: [SAFA_PEAK.x, 9.5, SAFA_PEAK.z] },
    hajun: { p: [-8, 16, 106], l: [-26, 4, 82] },
    khandama: { p: [11, 10, -108], l: [14, 4, -66] }
  };
  var director = ENGINE.director(ctx);
  var clock = director.clock;

  /* ------------------------------ time of day: pre-dawn city, night camp,
     dawn entry, morning House, full morning at the call. */
  var FOG_DAY = new THREE.Color(0xbfae93);
  var FOG_NIGHT = new THREE.Color(0x33363d);
  function nightK(i, t) {
    if (i === 0) return 0.34 * (1 - 0.25 * t);
    if (i === 1) return 0.26 * (1 - 0.55 * t);
    if (i === 2) return 0.96;
    if (i === 3) return 0.52 * (1 - easeIO(t));
    if (i === 4) return 0.16 * (1 - t);
    return 0;
  }
  function applySky(n) {
    sky.dome.material.color.setRGB(1 - 0.54 * n, 1 - 0.51 * n, 1 - 0.43 * n);
    if (sky.stars) sky.stars.material.opacity = 0.58 * n;
    if (sky.moonDisk) sky.moonDisk.material.opacity = 0.34 * n;
    if (sky.moonGlow) sky.moonGlow.material.opacity = 0.30 * n;
    sky.hemi.intensity = 0.50 * (1 - 0.58 * n);
    sky.sun.intensity = 1.14 * (1 - 0.90 * n);
    /* a cool moon fill at night separates the tents from the firelight */
    sky.fill.intensity = 0.24 * (1 + 0.55 * n);
    sky.rim.intensity = 0.26 * (1 - 0.42 * n);
    scene.fog.color.copy(FOG_DAY).lerp(FOG_NIGHT, n);
    scene.fog.near = 265 - 110 * n;
    scene.fog.far = 780 - 300 * n;
    fireMat.opacity = 0.45 + 0.5 * n;
    fireMatIn.opacity = 0.5 + 0.48 * n;
    if (fires.userData.glow) fires.userData.glow.material.opacity = 0.15 + 0.58 * n;
    if (fires.userData.lights) fires.userData.lights.forEach(function (l) { l.intensity = 1.9 * n; });
    particles.smoke.list.forEach(function (s) { s.pts.material.opacity = 0.12 * (0.4 + 0.6 * n); });
  }

  var curPhaseIdx = 0, curPhaseT = 0;
  var COL_PLANS = {
    south: [[14, -196], [14, -196], [14, -196], [14, -132], [10, -86], [20, -54], [20, -54], [20, -54]],
    upper: [[-34, 188], [-34, 188], [-34, 188], [-30, 128], [-30, 100], [-30, 96], [-30, 96], [-30, 96]],
    west: [[-60, -158], [-60, -158], [-60, -158], [-58, -96], [-56, -44], [-50, -18], [-50, -18], [-50, -18]],
    ansar: [[-2, 188], [-2, 188], [-2, 188], [-2, 128], [-2, 104], [-2, 100], [-2, 100], [-2, 100]]
  };
  function placeColumn(b, plan, i, t, hidden, k) {
    var start = i === 0 ? plan[0] : plan[i - 1];
    var end = plan[i];
    var w0 = i === 3 ? 0.05 : 0.06;
    var w1 = i === 3 ? 0.92 : 0.86;
    var kk = easeIO(clamp01((t - w0) / (w1 - w0)));
    var wk = ENGINE.crowd.walkK(start, end, t, PHASES[i].dur, w0);
    b.group.position.x = start[0] + (end[0] - start[0]) * kk;
    b.group.position.z = start[1] + (end[1] - start[1]) * kk;
    b.group.position.y = Math.abs(Math.sin(clock.frac * TOTAL * 7 + k * 1.13)) * 0.045 * wk;
    b.group.rotation.z = 0;
    b.group.visible = !hidden;
  }
  function placeCamp(b, x, z, on) {
    b.group.position.set(x, 0, z);
    b.group.visible = on;
  }

  function applyFrac(frac) {
    var info = director.phaseInfo(frac);
    var i = info.i, t = info.t;
    curPhaseIdx = i; curPhaseT = t;

    var n = nightK(i, t);
    applySky(n);

    /* the camp mass and its standards exist only for the camp phase */
    var campOn = i === 2;
    var fireOn = i === 2;
    fires.visible = fireOn; firesIn.visible = fireOn;
    if (fires.userData.glow) fires.userData.glow.visible = fireOn;
    CAMP_MASSES.forEach(function (M) { setMassVisible(M, campOn); });
    CAMP_BLOCKS.forEach(function (b) { b.group.visible = campOn; });
    placeCamp(campL, CAMP.x - 38, CAMP.z + 4, campOn);
    placeCamp(campC, CAMP.x, CAMP.z + 8, campOn);
    placeCamp(campR, CAMP.x + 38, CAMP.z + 4, campOn);
    /* three clan masses, with the lane to the meeting tent left open */
    campCrowdC.position.set(CAMP.x - 34, 0, CAMP.z - 36);
    campCrowdL.position.set(CAMP.x + 34, 0, CAMP.z - 26);
    campCrowdR.position.set(CAMP.x, 0, CAMP.z - 50);

    /* the four entry blocks; they march from their staging outside the pass */
    var colOn = i >= 3;
    placeColumn(colSouth, COL_PLANS.south, i, t, !colOn, 0);
    placeColumn(colUpper, COL_PLANS.upper, i, t, !colOn, 1);
    placeColumn(colWest, COL_PLANS.west, i, t, !colOn, 2);
    placeColumn(colAnsar, COL_PLANS.ansar, i, t, !colOn, 3);
    COL_MASSES.forEach(function (M) { setMassVisible(M, colOn); });

    stationStd.group.visible = i >= 3;
    camGroup.visible = i >= 3;
    stationTent.visible = i >= 3;
    kaaba.visible = true;
    diehards.group.position.set(12, 0, -78);
    diehards.group.visible = i === 4;
    setMassVisible(dieMass, i === 4 && t < 0.82);
    cityBlock.position.set(8, 0, -32);
    setMassVisible(cityMass, i === 0 || i >= 6);
    keyGroup.visible = i >= 6;
    callMarker.visible = i === 6;
    roadStd.group.visible = i === 7;
    roadTrain.visible = i === 7;
    if (i === 7) {
      /* the train pulls out east while the camera holds it, then recedes */
      var rk = easeIO(t);
      roadTrain.position.x = 22 * rk;
      roadTrain.position.z = 6 * rk;
      roadTrain.children.forEach(function (c) {
        if (c.userData && c.userData.baseXZ) c.position.y = heightAt(c.userData.baseXZ[0] + roadTrain.position.x, c.userData.baseXZ[1] + roadTrain.position.z);
      });
    } else {
      roadTrain.position.x = 0;
      roadTrain.position.z = 0;
    }

    /* the idols fall outward in a wave through the House phase (MAK-018) */
    var wave = 0;
    if (i > 5) wave = 1;
    else if (i === 5) wave = clamp01((t - 0.16) / 0.48);
    for (var d = 0; d < IDOL_N; d++) {
      var local = clamp01((wave * 1.5 - (d / IDOL_N) * 0.55) / 0.86);
      idolFall[d] = local;
    }
    writeIdols();

    var dustK = i === 1 ? 0.12 : i === 2 ? 0.06 : i === 3 ? 0.22 : i === 4 ? 0.38 : i === 5 ? 0.10 : 0.05;
    particles.dust.update(dustK);
    particles.angels.update(0);

    director.applyCamera(i, t);
  }

  function crowdEnv() {
    var ph = curPhaseIdx;
    var marching = ph === 3 || ph === 4;
    var marchK = 0;
    for (var key in COL_PLANS) {
      var plan = COL_PLANS[key];
      var wk = ENGINE.crowd.walkK(plan[ph === 0 ? 0 : ph - 1], plan[ph], curPhaseT, PHASES[ph].dur, ph === 3 ? 0.05 : 0.06);
      if (wk > marchK) marchK = wk;
    }
    return {
      ph: ph,
      frac: clock.frac,
      total: TOTAL,
      fight: ph === 4 ? (curPhaseT > 0.14 && curPhaseT < 0.64 ? 0.66 : 0.10) : ph === 3 ? 0.04 : 0.02,
      disp: ph === 0 ? 0.05 : ph === 2 ? 0.18 : ph === 3 ? 0.30 : ph === 4 ? 0.56 : 0.26,
      marching: marching,
      marchK: marchK,
      gaitHz: 1.0,
      gaitAmp: marching ? 0.42 : 0.06,
      leanRun: 0,
      lod: MOBILE
    };
  }
  function updateMass() { ENGINE.crowd.update(crowdEnv()); }

  function updateCloth(time) {
    for (var w = 0; w < WAVERS.length; w++) {
      var it = WAVERS[w];
      var attr = it.mesh.geometry.attributes.position;
      var base = it.base, cw = it.w;
      for (var v = 0; v < attr.count; v++) {
        var bx = base[v * 3], by = base[v * 3 + 1];
        var edge = (bx + cw / 2) / cw;
        attr.setZ(v, Math.sin(bx * 1.4 + time * 2.0 + it.phase + by * 0.6) * (0.03 + edge * edge * 0.16));
      }
      attr.needsUpdate = true;
    }
  }

  greatHouse(-78, 16, 12, 9, 6.4, 1);
  greatHouse(76, 28, 11, 9, 6.0, 2);
  greatHouse(-72, -38, 10, 8, 5.6, 3);
  greatHouse(92, -78, 12, 9, 6.2, 4);
  greatHouse(-30, -128, 11, 8, 5.8, 5);

  updateMass();

  ENGINE.runner(ctx, {
    phases: PHASES, shots: SHOTS, impacts: IMPACTS, presets: PRESETS,
    director: director,
    portrait: { cap: 1.5 },
    labels: { units: ULABS, landmarks: LANDL },
    applyFrac: applyFrac,
    updateMass: updateMass,
    crowdEnv: crowdEnv,
    setLang: setLang,
    frame: function (f) {
      var now = f.now;
      /* ambient cloth/leaf/smoke motion removed */
      var flick = 0.92 + Math.sin(now / 240) * 0.05 + Math.sin(now / 90) * 0.03;
      fireMat.opacity = (0.42 + 0.54 * nightK(curPhaseIdx, curPhaseT)) * flick;
      fireMatIn.opacity = (0.46 + 0.5 * nightK(curPhaseIdx, curPhaseT)) * flick;
    },
    api: {
      army: function () {
        return {
          muslims: 'about 10,000',
          staged: 2100 + 2600,
          columns: ['Khalid (RA) · the lower city', 'al-Zubayr (RA) · the upper pass', 'Abu Ubaydah (RA) · the side valley', "Sa'd ibn Ubadah (RA) · the Ansar"]
        };
      },
      columns: function () {
        return [colSouth, colUpper, colWest, colAnsar].map(function (b, i) {
          return { name: ['south', 'upper', 'west', 'ansar'][i], pos: [+b.group.position.x.toFixed(1), +b.group.position.z.toFixed(1)], visible: b.group.visible };
        });
      },
      kaaba: function () {
        return {
          idols: idolFall.map(function (f) { return +f.toFixed(2); }),
          idolsDown: idolFall.filter(function (f) { return f > 0.9; }).length,
          key: keyGroup.visible,
          doorOpen: false
        };
      },
      amnesty: function () {
        return { declared: 'reported', phase: 'the call', exceptions: 'MAK-029', general: true };
      },
      station: function () {
        return { banner: stationStd.group.visible, camel: camGroup.visible, hajun: [HAJUN.x, HAJUN.z] };
      }
    }
  });
})();

});

});
