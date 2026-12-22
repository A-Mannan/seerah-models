Promise.all([window.SCENE_CRAFT_TREES ? SCENE_CRAFT_TREES.ready : Promise.resolve(true), window.VEG2C_PLANTS ? VEG2C_PLANTS.ready : Promise.resolve(true), window.__mountsReady ? __mountsReady : Promise.resolve(true)]).then(function(){
/* Hijrah · the migration in 3D — the Hijrah scene module.
   Eight phases on the shared ENGINE: the lane at Makkah by night; the cave of
   Thawr and the search below; the road and the noon halt; Suraqah at the crest;
   Umm Ma'bad's tent with the caravan and the turbaned lance; Quba'; the entry
   past al-Harrah to the gate of Abu Ayyub; and Madinah.
   The Prophet ﷺ is never depicted; no figure shows a face. The travellers are
   carried by two laden, unridden she-camels, by the road, and by labels. The
   cave stays empty; the spider and the dove are UNKNOWN in the ledger and are
   absent from the model.
   Claims: data/ledger/hijrah.json (HIJ-001 … HIJ-032). */
(function () {
  'use strict';
  var __vegRandomState=123456789; window.SCENE_CRAFT_RANDOM=function(){__vegRandomState=(Math.imul(1664525,__vegRandomState)+1013904223)>>>0;return __vegRandomState/4294967296;};
  var U = ENGINE.util;
  var easeIO = U.easeIO, clamp01 = U.clamp01, smoothN = U.smoothN, fbm = ENGINE.fbm;
  var ctx = ENGINE.boot({
    failText: 'The 3D journey needs WebGL. The graded ledger in data/ledger/hijrah.json carries every fact.',
    grade: false, linearFog: true, fogColor: 0x202834, fogNear: 200, fogFar: 600
  });
  if (!ctx) return;
  var canvas = ctx.canvas, labelBox = ctx.labelBox, reduce = ctx.reduce, MOBILE = ctx.MOBILE;
  var renderer = ctx.renderer, scene = ctx.scene, camera = ctx.camera;

  /* ------------------------------ the places.
     Axes: +x east, +z south. Makkah sits in its granite bowl in the south-east;
     Thawr is a broken massif due south of it; the road turns west across the
     coastal plain, north past the sea-shore, then inland north-east to Quba'
     and Madinah. */
  var MAKKAH = { x: 215, z: 300 };
  var ABU = { x: 213.5, z: 329.3 };
  var CAMEL0 = { x: 216.6, z: 322.2 };
  var CAMEL1 = { x: 218.4, z: 325.0 };
  var WATCH = { x: 216.8, z: 316.0 };
  var THAWR = { x: 172, z: 418 };
  var CAVE = { x: 148, z: 380, y: 30 };
  var NOON = { x: -188, z: 150 };
  var CREST = { x: -204, z: 132 };
  var TENT = { x: -264, z: 46 };
  var CARAVAN = { x: -226, z: 67 };
  var LANCE = { x: -242, z: 47 }; /* roadside, clear of the caravan track */
  var QUBA = { x: 68, z: -262 };
  var HOUSEQ = { x: 80, z: -276 };
  var HARRA = { x: -30, z: -296 };
  var GATE = { x: 33, z: -318 };
  var MADINAH = { x: 16, z: -336 };

  /* the road, Makkah to Madinah: south past Thawr, west to the sea-shore,
     north along the coast, then inland to Quba' and the city */
  var ROUTE = [
    [226, 330], [222, 344], [212, 356], [196, 364], [178, 368],
    [158, 364], [136, 354], [112, 344], [90, 330], [66, 316],
    [40, 300], [12, 282], [-18, 264], [-48, 246], [-80, 228],
    [-110, 208], [-136, 188], [-158, 170], [-176, 148], [-190, 126],
    [-202, 104], [-214, 84], [-228, 66], [-240, 46], [-246, 24],
    [-248, 2], [-244, -22], [-236, -46], [-224, -72], [-208, -96],
    [-188, -120], [-166, -144], [-142, -164], [-116, -184], [-92, -204],
    [-68, -222], [-46, -232], [-24, -240], [4, -248], [30, -258],
    [52, -266], [60, -274], [56, -290], [48, -304], [38, -314],
    [28, -322], [20, -330]
  ];
  var RSEG = [], RTOTAL = 0;
  (function buildRoute() {
    for (var i = 0; i < ROUTE.length - 1; i++) {
      var ax = ROUTE[i][0], az = ROUTE[i][1];
      var bx = ROUTE[i + 1][0], bz = ROUTE[i + 1][1];
      var dx = bx - ax, dz = bz - az;
      var len = Math.sqrt(dx * dx + dz * dz);
      RSEG.push({ x0: ax, z0: az, dx: dx, dz: dz, len: len, len2: Math.max(0.0001, len * len), s0: RTOTAL });
      RTOTAL += len;
    }
  })();
  function routeAt(v) {
    var s = clamp01(v) * RTOTAL;
    for (var i = 0; i < RSEG.length; i++) {
      var g = RSEG[i];
      if (s <= g.s0 + g.len || i === RSEG.length - 1) {
        var t = clamp01((s - g.s0) / g.len);
        return { x: g.x0 + g.dx * t, z: g.z0 + g.dz * t, tx: g.dx / g.len, tz: g.dz / g.len, s: s };
      }
    }
    return { x: ROUTE[0][0], z: ROUTE[0][1], tx: 1, tz: 0, s: 0 };
  }
  /* where each beat sits on the road, as a fraction of its length. Every
     station, camera and label uses these, so the caravan is never staged
     eighty metres from the shot that is meant to hold it. */
  var STATION = {
    makkah: 0.006, thawr: 0.071, noon: 0.424, suraqah: 0.446,
    tent: 0.529, quba: 0.936, entry: 0.975, madinah: 0.995
  };
  /* the road distance — memoised on the last query, because the heightfield and
     the colour ramp ask for the same vertex twice in a row */
  var NR = { x: 1e9, z: 1e9, d: 0, s: 0 };
  function nearRoad(x, z) {
    if (x === NR.x && z === NR.z) return NR;
    var bi = 0, bd = 1e18, i, dx, dz, d2;
    for (i = 0; i < ROUTE.length; i++) {
      dx = x - ROUTE[i][0]; dz = z - ROUTE[i][1];
      d2 = dx * dx + dz * dz;
      if (d2 < bd) { bd = d2; bi = i; }
    }
    var best = 1e18, bs = 0;
    var k0 = Math.max(0, bi - 1), k1 = Math.min(RSEG.length - 1, bi);
    for (var k = k0; k <= k1; k++) {
      var g = RSEG[k];
      var t = clamp01(((x - g.x0) * g.dx + (z - g.z0) * g.dz) / g.len2);
      var px = g.x0 + g.dx * t, pz = g.z0 + g.dz * t;
      var d = Math.sqrt((x - px) * (x - px) + (z - pz) * (z - pz));
      if (d < best) { best = d; bs = g.s0 + g.len * t; }
    }
    NR.x = x; NR.z = z; NR.d = best; NR.s = bs;
    return NR;
  }

  /* ------------------------------ the land.
     A maquette of the Ḥijāz, not a survey. Relief is a pure function; the
     road is then given its own graded profile and the land is cut and filled
     to meet it, so the caravan always rides a real surface rather than a
     flattened trench. The city bowl, the massif, the escarpment and its two
     passes, the coastal plain, the ḥarrah and the oasis are all one field. */
  var SEA_X = -344;
  function shoreX(z) {
    return SEA_X + Math.sin(z * 0.0065 + 0.6) * 18 + (fbm(z * 0.013, 3.1, 2) - 0.5) * 14;
  }
  function makkahMask(x, z) { return 1 - smoothN(Math.hypot(x - MAKKAH.x, z - MAKKAH.z), 56, 84); }
  function qubaMask(x, z) { return 1 - smoothN(Math.hypot(x - QUBA.x, z - QUBA.z), 26, 50); }
  function madinahMask(x, z) { return 1 - smoothN(Math.hypot(x - MADINAH.x, z - MADINAH.z), 52, 94); }
  function tentMask(x, z) { return 1 - smoothN(Math.hypot(x - TENT.x, z - TENT.z), 15, 36); }
  /* ridged multifractal: sharp crests and gullies instead of a smooth dune */
  function cragN(x, z, seed) {
    var s = 0, a = 0.55, f = 0.017;
    for (var o = 0; o < 3; o++) {
      var n = 1 - Math.abs(2 * fbm(x * f + seed, z * f - seed * 0.7, 1) - 1);
      s += n * a; a *= 0.52; f *= 2.13;
    }
    return s;
  }
  function harraW(x, z) { return 1 - smoothN(Math.hypot((x + 34) / 82, (z + 292) / 56), 0.50, 1.04); }
  function harraE(x, z) { return 1 - smoothN(Math.hypot((x - 132) / 66, (z + 304) / 50), 0.52, 1.04); }
  function harraK(x, z) { return Math.max(harraW(x, z), harraE(x, z)); }

  function landHeight(x, z) {
    var sh = shoreX(z), east = x - sh;
    var dune = (fbm(x * 0.0045 + 11.3, z * 0.0028 + 2.1, 3) - 0.5) * 9.0;
    var micro = (fbm(x * 0.034 + 4.7, z * 0.028 + 9.2, 2) - 0.5) * 1.1;
    var h = 2.3 + dune * smoothN(east, 12, 96) + micro;

    /* the high interior: a plateau east of the escarpment */
    var wallX = -116 + Math.sin(z * 0.0082 + 1.35) * 13 + (fbm(z * 0.006, 8.4, 2) - 0.5) * 9;
    var interior = smoothN(x - wallX, -12, 48);

    /* the granite ring of Makkah; the south-west gap is the road out */
    var mr = Math.hypot(x - MAKKAH.x, z - MAKKAH.z);
    var ang = Math.atan2(z - MAKKAH.z, x - MAKKAH.x);
    var gap = Math.exp(-Math.pow((ang - 2.10) / 0.50, 2));
    /* the plateau dips toward the city, so the road out is a climb, not a wall */
    var cityDip = 1 - smoothN(mr, 50, 150);
    h += interior * (12.5 + 7.5 * fbm(x * 0.0105 + 2.6, z * 0.0105 + 7.1, 3)) * (1 - 0.60 * cityDip);

    /* the escarpment and its two passes — the road goes through both */
    var passS = 1 - smoothN(Math.abs(z - 176), 18, 54);
    var passN = 1 - smoothN(Math.abs(z + 176), 22, 60);
    var pass = Math.max(passS, passN);
    var ew = 25 + 9 * fbm(z * 0.017 + 1.7, 5.2, 2);
    var wall = (1 - smoothN(Math.abs(x - wallX), ew * 0.28, ew)) * (1 - 0.87 * pass);
    h += wall * (30 + 25 * fbm(x * 0.013 + 5.1, z * 0.013 + 2.3, 3));
    h += wall * (cragN(x, z, 2.7) - 0.48) * 24;

    /* a second ridge behind the wall, lower and hazier */
    var wall2X = wallX - 78 + Math.sin(z * 0.011 + 4.1) * 18;
    var wall2 = (1 - smoothN(Math.abs(x - wall2X), 20, 46)) * (1 - 0.90 * pass);
    h += wall2 * (14 + 17 * fbm(x * 0.017 + 9.3, z * 0.017 + 3.7, 3));

    var ring = smoothN(mr, 66, 96) * (1 - smoothN(mr, 128, 200)) * (1 - 0.93 * gap);
    h += ring * (17 + 28 * fbm(x * 0.019 + 3.3, z * 0.019 + 5.7, 3));
    /* crags: ridged noise breaks the silhouette into granite shoulders */
    var crag = cragN(x, z, 9.1);
    h += ring * (crag - 0.48) * 30;
    /* two silhouettes that hold the city: Abū Qubays and al-Nūr */
    h += (1 - smoothN(Math.hypot((x - 270) / 34, (z - 290) / 30), 0.18, 1.0)) * 40;
    h += (1 - smoothN(Math.hypot((x - 262) / 40, (z - 236) / 36), 0.14, 1.0)) * 56;

    /* Jabal Thawr, south of the city */
    var td = Math.hypot((x - THAWR.x) / 68, (z - THAWR.z) / 48);
    var thawr = 1 - smoothN(td, 0.10, 1.06);
    h += thawr * (68 + 26 * fbm(x * 0.030 + 1.9, z * 0.030 + 6.2, 2));
    h += thawr * (crag - 0.48) * 26;

    /* the ḥarrah: low black cones west and east of Madinah */
    h += harraK(x, z) * (7 + 6 * fbm(x * 0.021, z * 0.021, 3));

    /* the shelves: the town, the gardens, the city, the camp */
    var f = makkahMask(x, z);
    h = h * (1 - f) + 0.0 * f;
    f = qubaMask(x, z);
    h = h * (1 - f) + 12.0 * f;
    f = madinahMask(x, z);
    h = h * (1 - f) + 13.0 * f;
    f = tentMask(x, z);
    h = h * (1 - f) + 3.2 * f;

    /* the sea: beach, then a shelf that falls away under the water */
    var sea = smoothN(sh - x, 2, 40);
    h = h * (1 - sea) + (-4.0) * sea;
    return h;
  }

  /* the road's own grade: sample the raw land, blur it, clamp the grade so the
     caravan never climbs a wall, then let heightAt cut and fill the land to it */
  var ROAD_N = 420, ROAD_DS = RTOTAL / ROAD_N, ROAD_Y = new Float32Array(ROAD_N + 1);
  (function buildRoadProfile() {
    var i, j, k, n, s, q;
    var raw = new Float32Array(ROAD_N + 1);
    for (i = 0; i <= ROAD_N; i++) { var p = routeAt(i / ROAD_N); raw[i] = landHeight(p.x, p.z); }
    function blur(src, rad) {
      var out = new Float32Array(src.length);
      for (j = 0; j < src.length; j++) {
        s = 0; n = 0;
        for (k = -rad; k <= rad; k++) { q = j + k; if (q < 0 || q > src.length - 1) continue; s += src[q]; n++; }
        out[j] = s / n;
      }
      return out;
    }
    var y = blur(blur(raw, 9), 5);
    /* 12% is a hard mountain road; the cut is then rounded back out */
    for (i = 1; i <= ROAD_N; i++) y[i] = Math.min(y[i], y[i - 1] + 0.12 * ROAD_DS);
    for (i = ROAD_N - 1; i >= 0; i--) y[i] = Math.min(y[i], y[i + 1] + 0.12 * ROAD_DS);
    y = blur(y, 3);
    /* inside a town the road sits on the town's own shelf: the blur must not
       lift the lane off the Ḥaram court or sink it below the gate */
    for (i = 0; i <= ROAD_N; i++) {
      var q2 = routeAt(i / ROAD_N);
      var lock = Math.max(makkahMask(q2.x, q2.z), qubaMask(q2.x, q2.z), madinahMask(q2.x, q2.z), tentMask(q2.x, q2.z));
      if (lock > 0.001) y[i] = y[i] * (1 - lock) + landHeight(q2.x, q2.z) * lock;
    }
    ROAD_Y.set(y);
  })();
  function roadYAt(s) {
    var f = clamp01(s / RTOTAL) * ROAD_N;
    var i = Math.floor(f), k = Math.min(ROAD_N, i + 1);
    return ROAD_Y[i] + (ROAD_Y[k] - ROAD_Y[i]) * (f - i);
  }
  function heightAt(x, z) {
    var h = landHeight(x, z);
    var rt = nearRoad(x, z);
    var k = 1 - smoothN(rt.d, 5.0, 27);
    if (k > 0.001) h = h * (1 - k) + roadYAt(rt.s) * k;
    /* the cave bench is cut after the road: a ledge on the flank, held clear
       of the corridor so the shelf keeps its height above the road */
    var bench = 1 - smoothN(Math.hypot((x - CAVE.x) / 17, (z - CAVE.z) / 13), 0.55, 1.06);
    if (bench > 0.001) h = h * (1 - bench) + CAVE.y * bench;
    return h;
  }

  /* ------------------------------ the palette.
     Sand on the flats, warm granite on the high faces, basalt on the ḥarrah,
     wet sand at the waterline: the colour answers both height and slope. */
  var SAND_L = new THREE.Color(0xcdbb98);
  var SAND_D = new THREE.Color(0x9d8b6d);
  var ROCK_LO = new THREE.Color(0x48443c);
  var ROCK_HI = new THREE.Color(0x9d8f76);
  var ROCK_WARM = new THREE.Color(0x9b8062);
  var ROAD_COL = new THREE.Color(0xcdbb9a);
  var PAVE = new THREE.Color(0xdfd1b5);
  var TOWN_COL = new THREE.Color(0xbfae91);
  var LOAM = new THREE.Color(0x8f7f5e);
  var GREEN = new THREE.Color(0x5f6b40);
  var BASALT = new THREE.Color(0x3a352f);
  var WET = new THREE.Color(0xa89a7f);
  var ROCK = new THREE.Color();
  function colorAt(x, z, y, base, slope) {
    var c = base.clone();
    var g = fbm(x * 0.028 + 7.2, z * 0.028 + 1.4, 3);
    /* the flats are pale mineral sand, not the battle ramp's dark trough */
    c.lerp(SAND_L, 0.34 + 0.30 * g);
    c.lerp(SAND_D, Math.max(0, 0.42 - g) * 0.40);
    var rd = nearRoad(x, z).d;
    if (rd < 10) c.lerp(ROAD_COL, 0.55 * (1 - smoothN(rd, 3.4, 10)));
    var mk = makkahMask(x, z);
    if (mk > 0.2) c.lerp(TOWN_COL, mk * 0.35);
    /* the packed court of the Ḥaram, painted rather than laid as a slab */
    var court = 1 - smoothN(Math.max(Math.abs(x - MAKKAH.x), Math.abs(z - MAKKAH.z)), 24, 29);
    if (court > 0.01) c.lerp(PAVE, court * 0.86);
    var oasis = Math.max(qubaMask(x, z), madinahMask(x, z));
    if (oasis > 0.15) {
      c.lerp(LOAM, oasis * 0.28);
      var gr = Math.max(0, Math.min(1, (fbm(x * 0.05 + 2, z * 0.05 + 6, 2) - 0.55) * 3)) * oasis;
      if (gr > 0.02) c.lerp(GREEN, gr * 0.35);
    }
    var hk = harraK(x, z);
    if (hk > 0.12) c.lerp(BASALT, Math.min(0.92, hk * 0.95));
    if (y < 1.4) c.lerp(WET, smoothN(1.4 - y, 0, 2.2) * 0.75);
    /* rock by elevation and slope: strata on the high faces, dark in the
       gullies; the flats keep their sand */
    var elev = smoothN(y, 6, 20);
    var steep = smoothN(slope || 0, 0.35, 1.25);
    var rock = Math.max(elev * 0.85, steep);
    if (rock > 0.02) {
      var strata = 0.5 + 0.5 * Math.sin(y * 0.55 + fbm(x * 0.045, z * 0.045, 2) * 5.0);
      ROCK.copy(ROCK_LO).lerp(ROCK_HI, 0.12 + 0.55 * strata);
      ROCK.lerp(ROCK_WARM, 0.18);
      ROCK.lerp(ROCK_LO, smoothN(y, 30, 95) * 0.34 + steep * 0.22);
      c.lerp(ROCK, Math.min(0.96, rock));
    }
    return c;
  }

  /* the sand map: broad soft mottling, fine grain and a few long wind streaks.
     The engine's default scoring is too dense for a field this wide — at this
     scale it reads as a woven mat — so this scene carries its own. */
  var sandMat = (function () {
    var S = 1024, c = document.createElement('canvas'); c.width = c.height = S;
    var g = c.getContext('2d');
    g.fillStyle = '#f3e9d6'; g.fillRect(0, 0, S, S);
    /* mottling: each blot drawn at its eight wrapped positions, so no edge shows */
    for (var i = 0; i < 300; i++) {
      var x = SCENE_CRAFT_RANDOM() * S, y = SCENE_CRAFT_RANDOM() * S, r = 26 + SCENE_CRAFT_RANDOM() * 120;
      var tone = SCENE_CRAFT_RANDOM() < 0.5 ? 'rgba(150,132,104,0.05)' : 'rgba(255,251,238,0.07)';
      for (var ox = -1; ox <= 1; ox++) {
        for (var oy = -1; oy <= 1; oy++) {
          var cx = x + ox * S, cy = y + oy * S;
          if (cx + r < 0 || cx - r > S || cy + r < 0 || cy - r > S) continue;
          var gr = g.createRadialGradient(cx, cy, 0, cx, cy, r);
          gr.addColorStop(0, tone);
          gr.addColorStop(1, 'rgba(0,0,0,0)');
          g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r, 0, 6.2832); g.fill();
        }
      }
    }
    var img = g.getImageData(0, 0, S, S), d = img.data;
    for (var k = 0; k < d.length; k += 4) {
      var n = (SCENE_CRAFT_RANDOM() - 0.5) * 13;
      d[k] += n; d[k + 1] += n; d[k + 2] += n;
    }
    g.putImageData(img, 0, 0);
    g.lineCap = 'round';
    /* wind scoring: a whole number of sine periods across the tile, repeated
       above and below, so the streak leaves one edge and re-enters the other */
    for (var s = 0; s < 30; s++) {
      var yy = SCENE_CRAFT_RANDOM() * S;
      var a1 = 9 + SCENE_CRAFT_RANDOM() * 9, a2 = 18 + SCENE_CRAFT_RANDOM() * 16;
      var k1 = 2 + Math.floor(SCENE_CRAFT_RANDOM() * 3), k2 = 5 + Math.floor(SCENE_CRAFT_RANDOM() * 3);
      var ph = SCENE_CRAFT_RANDOM() * 6.283;
      g.strokeStyle = s % 2 ? 'rgba(255,248,232,0.10)' : 'rgba(122,106,82,0.06)';
      g.lineWidth = 2 + SCENE_CRAFT_RANDOM() * 5;
      for (var oy2 = -1; oy2 <= 1; oy2++) {
        g.beginPath();
        for (var xx = 0; xx <= S; xx += 24) {
          var aa = xx / S * 6.283;
          var yv = yy + oy2 * S + Math.sin(aa * k1 + ph) * a1 + Math.sin(aa * k2 + ph * 2.3) * a2;
          if (xx === 0) g.moveTo(0, yv); else g.lineTo(xx, yv);
        }
        g.stroke();
      }
    }
    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(24, 24);
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return new THREE.MeshPhongMaterial({
      vertexColors: true, map: tex, bumpMap: tex, bumpScale: 0.05, shininess: 0
    });
  })();
  var groundField = ENGINE.ground(ctx, heightAt, {
    material: sandMat,
    sand: 0xbfa987, crest: 0xd6c19d, trough: 0x8f8068, grit: 0xa5937a,
    size: 1160, seg: MOBILE ? 240 : 320, colorAt: colorAt, slopeColor: true,
    lidColor: 0x171614, lidY: -14
  });
  /* the block's cut edge: in the survey the field is an object, a relief on a
     table, not a sheet of ground floating over the sea. Strata down to the lid. */
  (function skirt() {
    var half = 580, base = -26, steps = MOBILE ? 240 : 320;
    var pos = [], col = [], idx = [], n = 0;
    var top = new THREE.Color(0x8a7354), mid = new THREE.Color(0x55452f), bot = new THREE.Color(0x1e1812);
    var corners = [[-half, -half], [half, -half], [half, half], [-half, half]];
    for (var s = 0; s < 4; s++) {
      var a = corners[s], b = corners[(s + 1) % 4];
      for (var i = 0; i < steps; i++) {
        var t0 = i / steps, t1 = (i + 1) / steps;
        var x0 = a[0] + (b[0] - a[0]) * t0, z0 = a[1] + (b[1] - a[1]) * t0;
        var x1 = a[0] + (b[0] - a[0]) * t1, z1 = a[1] + (b[1] - a[1]) * t1;
        var y0 = heightAt(x0, z0), y1 = heightAt(x1, z1);
        var m0 = y0 * 0.45 + base * 0.55, m1 = y1 * 0.45 + base * 0.55;
        /* three bands: soil, weathered rock, shadowed base */
        pos.push(x0, y0, z0, x1, y1, z1, x1, m1, z1, x0, m0, z0);
        pos.push(x0, m0, z0, x1, m1, z1, x1, base, z1, x0, base, z0);
        col.push(top.r, top.g, top.b, top.r, top.g, top.b, mid.r, mid.g, mid.b, mid.r, mid.g, mid.b);
        col.push(mid.r, mid.g, mid.b, mid.r, mid.g, mid.b, bot.r, bot.g, bot.b, bot.r, bot.g, bot.b);
        var o = n * 4;
        idx.push(o, o + 1, o + 2, o, o + 2, o + 3);
        idx.push(o + 4, o + 5, o + 6, o + 4, o + 6, o + 7);
        n += 2;
      }
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    var m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
    m.receiveShadow = true;
    m.userData.keep = true;
    scene.add(m);
  })();

  var props = ENGINE.props(ctx, heightAt);
  var cast = ENGINE.cast(ctx);
  var merge = ENGINE.merge;
  var WAVERS = cast.wavers;

  /* ============================== the sky.
     One dome, repainted from the phase's key stops: the night of the exodus,
     the dawn on Thawr, the hard noon of the road, the dust of the afternoon,
     the dusk at Quba', the dawn of the entry. */
  var SKY_KEYS = {
    night: { zen: 0x0e1a2e, hor: 0x33455e, hemiS: 0x6b83a8, hemiG: 0x2b2630, hemi: 0.74, sunC: 0xbcd4f2, sun: 0.54, fill: 0.24, rim: 0.14, fog: 0x243349, fn: 260, ff: 780, stars: 0.62, moon: 0.72, dir: [-0.55, 0.40, -0.72] },
    predawn: { zen: 0x1d2a40, hor: 0x8f6f5c, hemiS: 0x3b4354, hemiG: 0x241f1a, hemi: 0.34, sunC: 0xd8a274, sun: 0.32, fill: 0.13, rim: 0.16, fog: 0x6a5a50, fn: 205, ff: 600, stars: 0.18, moon: 0.14, dir: [0.62, 0.30, 0.70] },
    dawn: { zen: 0x36506c, hor: 0xdcae86, hemiS: 0x6e7f92, hemiG: 0x3a3128, hemi: 0.44, sunC: 0xffcf9a, sun: 0.72, fill: 0.17, rim: 0.26, fog: 0xa8907a, fn: 230, ff: 640, stars: 0.03, moon: 0.03, dir: [0.86, 0.20, 0.46] },
    morning: { zen: 0x476a8c, hor: 0xe9cea6, hemiS: 0x8ea2b4, hemiG: 0x4a4032, hemi: 0.52, sunC: 0xffd6a2, sun: 1.02, fill: 0.22, rim: 0.28, fog: 0xc9b295, fn: 250, ff: 680, stars: 0, moon: 0, dir: [0.72, 0.46, 0.24] },
    noon: { zen: 0x5a7f9e, hor: 0xf1ddba, hemiS: 0xa3b6c6, hemiG: 0x564a38, hemi: 0.58, sunC: 0xffe0b4, sun: 1.18, fill: 0.24, rim: 0.22, fog: 0xd8c4a4, fn: 270, ff: 720, stars: 0, moon: 0, dir: [0.28, 0.90, 0.30] },
    afternoon: { zen: 0x51718e, hor: 0xedd0a2, hemiS: 0x97a9ba, hemiG: 0x504432, hemi: 0.54, sunC: 0xffcf96, sun: 1.04, fill: 0.21, rim: 0.30, fog: 0xd2b995, fn: 260, ff: 700, stars: 0, moon: 0, dir: [-0.42, 0.62, 0.30] },
    late: { zen: 0x3f5874, hor: 0xe2b184, hemiS: 0x7d8ea2, hemiG: 0x463a2c, hemi: 0.46, sunC: 0xffbd7e, sun: 0.78, fill: 0.18, rim: 0.34, fog: 0xbfa184, fn: 240, ff: 660, stars: 0, moon: 0, dir: [-0.72, 0.34, 0.34] },
    dusk: { zen: 0x2c3c56, hor: 0xd29567, hemiS: 0x55647a, hemiG: 0x342c22, hemi: 0.46, sunC: 0xffa76c, sun: 0.6, fill: 0.17, rim: 0.34, fog: 0x9a7f6a, fn: 225, ff: 630, stars: 0.1, moon: 0.06, dir: [-0.92, 0.16, 0.30] },
    day: { zen: 0x4e7292, hor: 0xecd3ab, hemiS: 0x94a8ba, hemiG: 0x4e4234, hemi: 0.56, sunC: 0xffdcae, sun: 1.10, fill: 0.22, rim: 0.26, fog: 0xcdb697, fn: 255, ff: 690, stars: 0, moon: 0, dir: [0.62, 0.58, 0.20] }
  };
  /* the survey is lit as a document, not as an hour of the day: one pale key,
     long shadows, and fog far enough to hold a thousand cubits of country */
  var SURVEY = { zen: 0x7e94a5, hor: 0xe6d8bf, hemiS: 0xaab7c1, hemiG: 0x6d6150, hemi: 0.72, sunC: 0xffe7c6, sun: 0.98, fill: 0.22, rim: 0.16, fog: 0xc6b9a2, fn: 1000, ff: 3600, stars: 0, moon: 0, dir: [0.34, 0.78, 0.26] };
  /* the survey mode owns the camera and the light; the film keeps its own */
  var MAP = { on: false, group: null, token: null, stops: [], labels: [], trail: [] };
  /* the eight stations of the survey, filled once the scene is merged */
  var MAP_STOPS = [];
  /* when each phase sits in the day; a stop is a hard light change, and the
     last phase runs morning → day → the dusk of the household's arrival */
  var SKY_PLAN = [
    [{ t: 0, k: 'night' }, { t: 0.86, k: 'predawn' }, { t: 1, k: 'predawn' }],
    [{ t: 0, k: 'predawn' }, { t: 0.50, k: 'dawn' }, { t: 1, k: 'morning' }],
    [{ t: 0, k: 'morning' }, { t: 0.55, k: 'noon' }, { t: 1, k: 'noon' }],
    [{ t: 0, k: 'noon' }, { t: 0.50, k: 'afternoon' }, { t: 1, k: 'afternoon' }],
    [{ t: 0, k: 'afternoon' }, { t: 0.70, k: 'late' }, { t: 1, k: 'late' }],
    [{ t: 0, k: 'late' }, { t: 0.62, k: 'dusk' }, { t: 1, k: 'dusk' }],
    [{ t: 0, k: 'dawn' }, { t: 0.50, k: 'morning' }, { t: 1, k: 'morning' }],
    [{ t: 0, k: 'morning' }, { t: 0.42, k: 'day' }, { t: 0.70, k: 'day' }, { t: 0.78, k: 'dusk' }, { t: 1, k: 'dusk' }]
  ];
  var sky = ENGINE.sky(ctx, {
    zenith: 0x0e1a2e, horizon: 0x33455e, skyCurve: 0.52,
    stars: 520, starOpacity: 0.62,
    moon: true, moonPos: [-120, 78, -150], moonOpacity: 0.72,
    hemiSky: 0x6b83a8, hemiGround: 0x2b2630, hemi: 0.74,
    sunColor: 0xbcd4f2, sun: 0.54, sunPos: [230, 180, 60], shadowBounds: 100, shadowFar: 420,
    fillColor: 0x8ba0c0, fill: 0.24, fillPos: [-110, 46, 80],
    rimColor: 0xffd9b0, rim: 0.14, rimPos: [20, 22, 120]
  });
  var DOME_Y = [];
  /* the field is far wider than the default shadow frustum, so the texel
     footprint is coarse: the normal bias kills the acne it leaves on flat walls */
  sky.sun.shadow.normalBias = 0.13;
  if ('radius' in sky.sun.shadow) sky.sun.shadow.radius = 1.6;
  (function () {
    var p = sky.dome.geometry.attributes.position;
    for (var i = 0; i < p.count; i++) DOME_Y.push(Math.max(0, p.getY(i)) / 620);
  })();
  var domeCol = sky.dome.geometry.attributes.color;
  var _zen = new THREE.Color(), _hor = new THREE.Color(), _fog = new THREE.Color();
  var _sunC = new THREE.Color(), _hemiS = new THREE.Color(), _hemiG = new THREE.Color();
  var _tmpC = new THREE.Color();
  var _sunDir = new THREE.Vector3();
  var MOON_OFF = [-120, 78, -150];

  function blendKey(a, b, k) {
    _zen.setHex(a.zen).lerp(_tmpC.setHex(b.zen), k);
    _hor.setHex(a.hor).lerp(_tmpC.setHex(b.hor), k);
    _fog.setHex(a.fog).lerp(_tmpC.setHex(b.fog), k);
    _sunC.setHex(a.sunC).lerp(_tmpC.setHex(b.sunC), k);
    _hemiS.setHex(a.hemiS).lerp(_tmpC.setHex(b.hemiS), k);
    _hemiG.setHex(a.hemiG).lerp(_tmpC.setHex(b.hemiG), k);
    _sunDir.set(
      a.dir[0] + (b.dir[0] - a.dir[0]) * k,
      a.dir[1] + (b.dir[1] - a.dir[1]) * k,
      a.dir[2] + (b.dir[2] - a.dir[2]) * k
    ).normalize();
    return {
      hemi: a.hemi + (b.hemi - a.hemi) * k,
      sun: a.sun + (b.sun - a.sun) * k,
      fill: a.fill + (b.fill - a.fill) * k,
      rim: a.rim + (b.rim - a.rim) * k,
      fn: a.fn + (b.fn - a.fn) * k,
      ff: a.ff + (b.ff - a.ff) * k,
      stars: a.stars + (b.stars - a.stars) * k,
      moon: a.moon + (b.moon - a.moon) * k
    };
  }
  function applySky(i, t) {
    var a, b, k;
    if (MAP.on) {
      a = SURVEY; b = SURVEY; k = 0;
    } else {
      var stops = SKY_PLAN[i];
      var j = 0;
      while (j < stops.length - 2 && t > stops[j + 1].t) j++;
      a = SKY_KEYS[stops[j].k]; b = SKY_KEYS[stops[j + 1].k];
      var span = Math.max(0.0001, stops[j + 1].t - stops[j].t);
      k = clamp01((t - stops[j].t) / span);
    }
    var B = blendKey(a, b, k);
    /* the outcrop turns its face from the dawn, so the cave sits in its own
       shade: the ambient is lifted there or the stone goes to silhouette */
    if (!MAP.on && i === 1) { B.hemi *= 1.5; B.fill *= 1.8; B.rim *= 1.2; }
    for (var v = 0; v < DOME_Y.length; v++) {
      var yy = Math.pow(DOME_Y[v], 0.62);
      _tmpC.copy(_hor).lerp(_zen, yy);
      domeCol.array[v * 3] = _tmpC.r;
      domeCol.array[v * 3 + 1] = _tmpC.g;
      domeCol.array[v * 3 + 2] = _tmpC.b;
    }
    domeCol.needsUpdate = true;
    sky.hemi.color.copy(_hemiS);
    sky.hemi.groundColor.copy(_hemiG);
    sky.hemi.intensity = B.hemi;
    sky.sun.color.copy(_sunC);
    sky.sun.intensity = B.sun;
    sky.fill.intensity = B.fill;
    sky.rim.intensity = B.rim;
    scene.fog.color.copy(_fog);
    scene.fog.near = B.fn;
    scene.fog.far = B.ff;
    renderer.setClearColor(_fog, 1);
    if (sky.stars) sky.stars.material.opacity = B.stars;
    if (sky.moonDisk) {
      sky.moonDisk.material.opacity = B.moon;
      sky.moonGlow.material.opacity = B.moon * 0.9;
    }
    /* the page's warm grade is a daylight grade; at night it turns the blues
       to sepia, so the page dims it under the stars */
    var nightOn = !MAP.on && B.stars > 0.24;
    if (nightOn !== lastNight) {
      lastNight = nightOn;
      if (document.body) document.body.className = nightOn
        ? document.body.className.replace(/\s*is-night/g, '') + ' is-night'
        : document.body.className.replace(/\s*is-night/g, '');
    }
  }
  var lastNight = false;

  /* ============================== the sea */
  var sea = new THREE.Mesh(
    new THREE.PlaneGeometry(6000, 7000),
    new THREE.MeshPhongMaterial({ color: 0x40606a, emissive: 0x14262a, shininess: 30, specular: 0x8fb0bd })
  );
  sea.rotation.x = -Math.PI / 2;
  /* the east edge stays under the land: the sea lies west, as it should */
  sea.position.set(-3200, -1.05, 0);
  sea.receiveShadow = false;
  scene.add(sea);

  /* the surf: a thin pale band on the waterline, sampled from the terrain */
  (function surf() {
    var pos = [], idx = [], n = 0, z;
    for (z = -620; z <= 620; z += 8) {
      var sh = shoreX(z), xs = sh;
      for (var s = 0; s < 60; s++) {
        var px = sh - s * 2;
        if (heightAt(px, z) < -1.0) { xs = px; break; }
        xs = px;
      }
      pos.push(xs - 1.2, -0.9, z, xs - 7.0, -0.95, z);
      n += 2;
    }
    for (var k = 0; k < n / 2 - 1; k++) {
      var a = k * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    var m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: 0xe6ebe6, transparent: true, opacity: 0.34, side: THREE.DoubleSide }));
    scene.add(m);
  })();

  /* ============================== the built world */
  var LAMS = {};
  function lam(c) {
    return LAMS[c] || (LAMS[c] = new THREE.MeshLambertMaterial({ color: c }));
  }
  function boxAt(parent, w, h, d, c, x, y, z, ry) {
    var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), c.isMaterial ? c : lam(c));
    m.position.set(x, y, z);
    if (ry) m.rotation.y = ry;
    m.castShadow = true; m.receiveShadow = true;
    parent.add(m);
    return m;
  }
  function segDist(px, pz, ax, az, bx, bz) {
    var dx = bx - ax, dz = bz - az;
    var L = dx * dx + dz * dz;
    var t = L ? clamp01(((px - ax) * dx + (pz - az) * dz) / L) : 0;
    return Math.hypot(px - (ax + dx * t), pz - (az + dz * t));
  }
  var LANE_A = [206, 304], LANE_B = [230, 350];
  function laneDist(x, z) { return segDist(x, z, LANE_A[0], LANE_A[1], LANE_B[0], LANE_B[1]); }

  function roadRibbon(pts, width, color, y0, lift) {
    var pos = [], nor = [], idx = [];
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i];
      var q = pts[Math.min(pts.length - 1, i + 1)];
      var o = pts[Math.max(0, i - 1)];
      var tx = q[0] - o[0], tz = q[1] - o[1];
      var l = Math.hypot(tx, tz) || 1;
      var nx = -tz / l, nz = tx / l;
      var y = (y0 === undefined ? heightAt(p[0], p[1]) : y0) + (lift === undefined ? 0.055 : lift);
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

  /* ============================== the carved assets.
     The engine props are square-cut; these are the hero forms for this field:
     swept tubes for organic limbs, smooth boulders, a date palm with pinnae,
     acacias, and the camel. */
  function tubeGeo(points, radii, radial, segs, caps) {
    var curve = new THREE.CatmullRomCurve3(points);
    radial = radial || 7;
    segs = segs || 10;
    var P = [], RD = [], AX = [], BX = [], i, a;
    var up = new THREE.Vector3(0, 1, 0), refZ = new THREE.Vector3(0, 0, 1);
    for (i = 0; i <= segs; i++) {
      var t = i / segs;
      var p = curve.getPoint(t);
      var tan = curve.getTangent(t).normalize();
      var fr = t * (radii.length - 1), i0 = Math.floor(fr), i1 = Math.min(radii.length - 1, i0 + 1);
      var rr = radii[i0] + (radii[i1] - radii[i0]) * (fr - i0);
      var ref = Math.abs(tan.y) > 0.93 ? refZ : up;
      var A = new THREE.Vector3().crossVectors(tan, ref).normalize();
      var B = new THREE.Vector3().crossVectors(A, tan).normalize();
      P.push(p); RD.push(rr); AX.push(A); BX.push(B);
    }
    var pos = [], idx = [];
    for (i = 0; i <= segs; i++) {
      for (a = 0; a < radial; a++) {
        var ang = (a / radial) * Math.PI * 2;
        var ca = Math.cos(ang), sa = Math.sin(ang);
        pos.push(
          P[i].x + (AX[i].x * ca + BX[i].x * sa) * RD[i],
          P[i].y + (AX[i].y * ca + BX[i].y * sa) * RD[i],
          P[i].z + (AX[i].z * ca + BX[i].z * sa) * RD[i]
        );
      }
    }
    for (i = 0; i < segs; i++) {
      for (a = 0; a < radial; a++) {
        var a2 = (a + 1) % radial;
        var r0 = i * radial, r1 = (i + 1) * radial;
        idx.push(r0 + a, r1 + a, r0 + a2, r0 + a2, r1 + a, r1 + a2);
      }
    }
    if (caps !== false) {
      var c0 = pos.length / 3;
      pos.push(P[0].x, P[0].y, P[0].z);
      var c1 = pos.length / 3;
      pos.push(P[segs].x, P[segs].y, P[segs].z);
      for (a = 0; a < radial; a++) {
        var an = (a + 1) % radial;
        idx.push(c0, a, an);
        idx.push(c1, segs * radial + an, segs * radial + a);
      }
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return geo;
  }

  /* one displacement field, a continuous function of the vertex's direction
     on the unit sphere. The icosahedra are non-indexed — every face corner is
     its own vertex — so a per-index hash pulls the corners apart and the hull
     tears into floating sheets. A field of the position keeps them together. */
  function rockField(v, seed, amp) {
    var a = fbm(v.x * 1.9 + seed * 2.7, v.z * 1.9 + v.y * 1.3 - seed * 1.9, 3);
    var b = fbm(v.y * 2.7 - seed * 1.1, v.x * 2.1 + v.z * 0.6 + seed * 3.3, 2);
    return 1 + (a - 0.5) * amp + (b - 0.5) * amp * 0.5;
  }
  function rockGeo(detail, seed, amp, sx, sy, sz) {
    var geo = new THREE.IcosahedronGeometry(1, detail);
    var p = geo.attributes.position, v = new THREE.Vector3();
    for (var i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      var f = rockField(v, seed, amp);
      p.setXYZ(i, v.x * f * sx, v.y * f * sy, v.z * f * sz);
    }
    geo.computeVertexNormals();
    return geo;
  }
  /* a block, warped by the same field and split to flat facets: the chisel
     marks of a quarried face rather than a melted pillow */
  function warpGeo(geo, seed, amp, freq) {
    if (geo.index) geo = geo.toNonIndexed();
    var p = geo.attributes.position;
    for (var i = 0; i < p.count; i++) {
      var x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      var n = fbm(x * freq + seed * 2.3, z * freq + y * freq * 0.7 - seed * 1.7, 3) - 0.5;
      var m = fbm(y * freq * 1.3 - seed, x * freq * 0.8 + z * freq * 1.1 + seed * 3.1, 2) - 0.5;
      p.setXYZ(i, x + n * amp, y + m * amp * 0.7, z + n * amp * 0.8);
    }
    geo.computeVertexNormals();
    return geo;
  }

  function boulderAt(x, z, s, col, seed, detail) {
    var geo = rockGeo(detail === 0 ? 1 : 2, seed, 0.34, s * 1.16, s * 0.72, s);
    var m = new THREE.Mesh(geo, lam(col));
    m.position.set(x, heightAt(x, z) - s * 0.26, z);
    m.rotation.y = U.hash2(seed, 3.7) * 6.28;
    m.castShadow = true; m.receiveShadow = true;
    scene.add(m);
    return m;
  }

  function proceduralAcaciaAt(x, z, s, seed) {
    var g = new THREE.Group();
    g.position.set(x, heightAt(x, z), z);
    var lx = (U.hash2(seed, 1.3) - 0.5) * 0.5;
    var fork = new THREE.Vector3(lx * s, 1.85 * s, 0.1 * s);
    var trunk = new THREE.Mesh(tubeGeo([
      new THREE.Vector3(0, -0.3, 0), new THREE.Vector3(lx * 0.2 * s, 0.95 * s, 0.03 * s), fork
    ], [0.2 * s, 0.13 * s, 0.1 * s], 6, 4), lam(0x5b4e38));
    trunk.castShadow = true; g.add(trunk);
    var ends = [[1.55, 2.6, 0.6], [-1.35, 2.45, -0.55], [0.25, 2.95, -1.15], [-0.7, 2.35, 0.95], [1.05, 2.4, -0.9]];
    for (var k = 0; k < ends.length; k++) {
      var ex = new THREE.Vector3(ends[k][0] * s + lx * s, ends[k][1] * s, ends[k][2] * s);
      var br = new THREE.Mesh(tubeGeo([fork, fork.clone().lerp(ex, 0.55).add(new THREE.Vector3(0, 0.18 * s, 0)),
        ex], [0.075 * s, 0.055 * s, 0.035 * s], 5, 3), lam(0x5b4e38));
      br.castShadow = true; g.add(br);
      var blob = new THREE.Mesh(new THREE.IcosahedronGeometry(s * (0.9 + U.hash2(k, seed) * 0.5), 1), lam(k % 2 ? 0x4f5834 : 0x586139));
      blob.position.copy(ex);
      blob.scale.set(1.5, 0.34, 1.5);
      blob.rotation.y = U.hash2(k, seed + 2) * 3;
      blob.castShadow = true;
      g.add(blob);
    }
    scene.add(g);
    return g;
  }

  var PALM_GREENS = [0x5b6738, 0x65703d, 0x556031, 0x6c7744];
  function frondInto(pos, cols, cA, cB, base, az, lift, len, droop, nLeaf) {
    var N = 5, i, j;
    var px = base.x, py = base.y, pz = base.z;
    var ds = len / N;
    var sp = [[px, py, pz]];
    for (i = 1; i <= N; i++) {
      var e = lift - droop * Math.pow(i / N, 1.55);
      px += Math.cos(az) * Math.cos(e) * ds;
      pz += Math.sin(az) * Math.cos(e) * ds;
      py += Math.sin(e) * ds;
      sp.push([px, py, pz]);
    }
    var sx = -Math.sin(az), sz = Math.cos(az);
    var fx = Math.cos(az), fz = Math.sin(az);
    for (i = 0; i < N; i++) {
      var a = sp[i], b = sp[i + 1];
      /* the rib: two triangles along the spine */
      var aL = [a[0] - sx * 0.035, a[1], a[2] - sz * 0.035];
      var aR = [a[0] + sx * 0.035, a[1], a[2] + sz * 0.035];
      var bL = [b[0] - sx * 0.025, b[1], b[2] - sz * 0.025];
      var bR = [b[0] + sx * 0.025, b[1], b[2] + sz * 0.025];
      pos.push(aL[0], aL[1], aL[2], aR[0], aR[1], aR[2], bL[0], bL[1], bL[2]);
      pos.push(aR[0], aR[1], aR[2], bR[0], bR[1], bR[2], bL[0], bL[1], bL[2]);
      for (j = 0; j < 6; j++) {
        for (var sgn = -1; sgn <= 1; sgn += 2) {
          var u = (i + (j + 0.5) / 6) / N;
          var cx = a[0] + (b[0] - a[0]) * ((j + 0.5) / 6);
          var cy = a[1] + (b[1] - a[1]) * ((j + 0.5) / 6);
          var cz = a[2] + (b[2] - a[2]) * ((j + 0.5) / 6);
          var ll = len * 0.34 * Math.sin(Math.PI * Math.min(1, u * 0.86 + 0.16));
          var vx = (sx * 0.62 + fx * 0.78) * sgn, vz = (sz * 0.62 + fz * 0.78) * sgn;
          pos.push(cx - fx * 0.03, cy, cz - fz * 0.03, cx + fx * 0.03, cy, cz + fz * 0.03,
            cx + vx * ll, cy - ll * 0.30, cz + vz * ll);
        }
      }
    }
  }

  function proceduralDatePalm(x, z, h, lean, seed, lod) {
    lod = lod || 0;
    var g = new THREE.Group();
    g.position.set(x, heightAt(x, z), z);
    var lk = lean === undefined ? 0.5 : lean;
    var top = new THREE.Vector3(lk * 1.5, h, Math.sin(seed * 3.1) * 0.5);
    var trunk = new THREE.Mesh(tubeGeo([
      new THREE.Vector3(0, -0.5, 0),
      new THREE.Vector3(lk * 0.15, h * 0.32, top.z * 0.16),
      new THREE.Vector3(lk * 0.48, h * 0.64, top.z * 0.42),
      new THREE.Vector3(top.x * 0.88, h * 0.86, top.z * 0.8),
      top
    ], [0.35, 0.3, 0.26, 0.22, 0.2], 7, 7), lam(0x7e6a4a));
    trunk.castShadow = true; trunk.receiveShadow = true;
    g.add(trunk);
    var boot = new THREE.Mesh(new THREE.ConeGeometry(0.48, 1.05, 7), lam(0x6a563b));
    boot.position.set(top.x, top.y - 0.36, top.z);
    boot.rotation.x = Math.PI;
    boot.castShadow = true;
    g.add(boot);
    var bud = new THREE.Mesh(new THREE.SphereGeometry(0.26, 9, 7), lam(0x6f5b3e));
    bud.position.copy(top);
    g.add(bud);
    var nF = (lod === 0 ? 14 : 11) + Math.floor(U.hash2(seed, 5.1) * 3);
    var nL = lod === 0 ? (MOBILE ? 5 : 6) : 5;
    var posG = [], posD = [];
    var cA = new THREE.Color(PALM_GREENS[Math.floor(U.hash2(seed, 2.2) * 4) % 4]);
    var cDry = new THREE.Color(0x7d6b47);
    for (var k = 0; k < nF; k++) {
      var az = k / nF * Math.PI * 2 + seed * 2.7;
      var lift = 0.66 - (k % 3) * 0.14 + U.hash2(k, seed) * 0.14;
      var len = h * (0.33 + U.hash2(k + 9, seed) * 0.13);
      var droop = 1.05 + U.hash2(k + 4, seed) * 0.5;
      frondInto(posG, cA, cA, cA, top, az, lift, len, droop, nL);
    }
    for (var d2 = 0; d2 < 3; d2++) {
      var az2 = d2 / 3 * Math.PI * 2 + seed * 2.7 + 0.8;
      frondInto(posD, cDry, cDry, cDry, top, az2, -0.95, h * 0.22, 0.3, 3);
    }
    function crownMesh(pos, col) {
      var geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.computeVertexNormals();
      var m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: col, side: THREE.DoubleSide }));
      m.castShadow = true;
      g.add(m);
    }
    if (posG.length) crownMesh(posG, PALM_GREENS[Math.floor(U.hash2(seed, 2.2) * 4) % 4]);
    if (posD.length) crownMesh(posD, 0x7d6b47);
    scene.add(g);
    return g;
  }

  function datePalm(x, z, h, lean, seed, lod) {
    return (window.SCENE_CRAFT_TREES && SCENE_CRAFT_TREES.datePalm(ctx, heightAt, x, z, h, lean, seed, lod)) || proceduralDatePalm(x, z, h, lean, seed, lod);
  }
  function acaciaAt(x, z, s, seed) {
    return (window.VEG2C_PLANTS && VEG2C_PLANTS.acacia(ctx, heightAt, x, z, s, seed)) || proceduralAcaciaAt(x, z, s, seed);
  }
  function palmGroveAt(cx, cz, w, d, n, lod) {
    for (var i = 0; i < n; i++) {
      var px = cx + (U.hash2(i, cz * 0.01 + 3.1) - 0.5) * w;
      var pz = cz + (U.hash2(i, cx * 0.01 + 7.7) - 0.5) * d;
      datePalm(px, pz, 5.4 + U.hash2(i, 9.3) * 3.8, (U.hash2(i, 5.7) - 0.5) * 1.4, i * 0.41 + cx * 0.013, lod);
    }
  }

  /* the camel: swept neck, hump, packs, two-segment legs. The pair is rigged
     (neck and legs on pivots); every other camel is baked to one mesh. */
  function heroCamel(opts) {
    opts = opts || {};
    if (window.MOUNTS && MOUNTS.ready && MOUNTS.ready('camel')) {
      var mHolder = new THREE.Group();
      var mRig = new THREE.Group();
      mHolder.add(mRig);
      var mInst = MOUNTS.make('camel', { source: 'imported', rider: false });
      mRig.add(mInst.root);
      if (opts.laden && MOUNTS.pack) {
        /* the decided soft panniers and bedroll; they ride the packed hump
           anchor and are updated with every gait pose */
        MOUNTS.pack(mInst, {});
      } else if (opts.laden) {
        var packM = lam(0x6f5439), packM2 = lam(0x8a7355);
        var blanket = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.1, 1.15), packM2);
        blanket.position.set(0, 1.93, -0.1); blanket.castShadow = true; mRig.add(blanket);
        [-0.44, 0.44].forEach(function (px) {
          var pan = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.58, 0.72), packM);
          pan.position.set(px, 1.58, -0.1); pan.castShadow = true; mRig.add(pan);
        });
        var roll = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 1.0, 8), packM2);
        roll.rotation.x = Math.PI / 2; roll.position.set(0, 2.04, -0.1); roll.castShadow = true; mRig.add(roll);
      }
      var mRec = { holder: mHolder, rig: mRig, neck: mRig, legs: [], bob: 0, animated: !!opts.animated && !opts.kneel, mount: mInst };
      if (opts.kneel) {
        /* The source rest clip rolls the camel on its side (Take 001_3 is
           rejected); seat the imported camel low with its legs below the
           sand and keep the loaded pack. */
        mRig.position.y = -0.92;
      }
      MOUNTS.pose(mInst, {
        x: 0, z: 0, heading: 0, time: 0, distance: 0, speed: 0,
        heightAt: function () { return 0; }, clip: 'idle'
      });
      return mRec;
    }
    var holder = new THREE.Group();
    var rig = new THREE.Group();
    holder.add(rig);
    var hide = 0x6b563a, hideD = 0x584730, hideL = 0x7a6446;
    function cm(geo, c, parent) {
      var m = new THREE.Mesh(geo, lam(c));
      m.castShadow = true; m.receiveShadow = true;
      (parent || rig).add(m);
      return m;
    }
    function blob(x, y, z, sx, sy, sz, c, seg) {
      var m = cm(new THREE.SphereGeometry(1, seg || 16, Math.max(6, Math.round((seg || 16) * 0.66))), c || hide);
      m.position.set(x, y, z);
      m.scale.set(sx, sy, sz);
      return m;
    }
    /* one swept barrel, not a cluster of spheres: the silhouette has to carry
       at forty paces, where separate blobs read as sacks */
    cm(tubeGeo([
      new THREE.Vector3(0, 1.42, 1.12),
      new THREE.Vector3(0, 1.51, 0.86),
      new THREE.Vector3(0, 1.55, 0.3),
      new THREE.Vector3(0, 1.54, -0.3),
      new THREE.Vector3(0, 1.49, -0.86),
      new THREE.Vector3(0, 1.38, -1.12)
    ], [0.2, 0.35, 0.43, 0.43, 0.35, 0.19], 14, 9), hide);
    /* shoulder and haunch swell, then the hump rises clear of the barrel */
    blob(0, 1.55, 0.72, 0.36, 0.38, 0.36, hide, 14);
    blob(0, 1.53, -0.74, 0.38, 0.4, 0.4, hide, 14);
    blob(0, 1.8, -0.18, 0.3, 0.32, 0.44, hide, 18);
    blob(0, 1.99, -0.2, 0.2, 0.22, 0.3, hide, 14);
    blob(0, 1.19, 0.56, 0.32, 0.16, 0.24, hideL, 12);   /* chest callus */
    var neck = new THREE.Group();
    neck.position.set(0, 1.78, 0.52);
    rig.add(neck);
    cm(tubeGeo([
      new THREE.Vector3(0, -0.12, -0.08),
      new THREE.Vector3(0, 0.16, 0.17),
      new THREE.Vector3(0, 0.5, 0.35),
      new THREE.Vector3(0, 0.82, 0.4),
      new THREE.Vector3(0, 1.0, 0.3)
    ], [0.32, 0.28, 0.23, 0.19, 0.17], 9, 6), hide, neck);
    var head = cm(new THREE.SphereGeometry(1, 12, 9), hide, neck);
    head.position.set(0, 1.06, 0.4);
    head.scale.set(0.165, 0.175, 0.27);
    cm(tubeGeo([
      new THREE.Vector3(0, 1.03, 0.52), new THREE.Vector3(0, 0.985, 0.72),
      new THREE.Vector3(0, 0.95, 0.82)
    ], [0.12, 0.1, 0.075], 8, 3), hideD, neck);
    /* the pendulous upper lip is what says camel at any distance */
    var lip = cm(new THREE.SphereGeometry(1, 8, 6), hideD, neck);
    lip.position.set(0, 0.935, 0.8);
    lip.scale.set(0.075, 0.05, 0.09);
    for (var e = -1; e <= 1; e += 2) {
      var ear = cm(new THREE.ConeGeometry(0.05, 0.17, 5), hideD, neck);
      ear.position.set(e * 0.1, 1.24, 0.3);
      ear.rotation.x = -0.55; ear.rotation.z = e * 0.24;
    }
    cm(tubeGeo([
      new THREE.Vector3(0, 1.66, -1.04), new THREE.Vector3(0, 1.3, -1.18), new THREE.Vector3(0, 1.02, -1.12)
    ], [0.06, 0.045, 0.032], 6, 3), hideD);
    var tuft = cm(new THREE.SphereGeometry(1, 7, 5), hideD);
    tuft.position.set(0, 0.96, -1.12);
    tuft.scale.set(0.055, 0.12, 0.055);
    if (opts.laden) {
      var rollA = cm(new THREE.CylinderGeometry(0.15, 0.15, 1.08, 10), 0x6f4c33);
      rollA.rotation.z = Math.PI / 2;
      rollA.position.set(0, 2.0, -0.72);
      var rollB = cm(new THREE.CylinderGeometry(0.12, 0.12, 0.98, 10), 0xc4b193);
      rollB.rotation.z = Math.PI / 2;
      rollB.position.set(0, 1.93, -1.0);
      var bagL = blob(-0.5, 1.48, -0.28, 0.14, 0.29, 0.36, 0x5f432c, 10);
      var bagR = blob(0.5, 1.48, -0.28, 0.14, 0.29, 0.36, 0x5f432c, 10);
      bagL.rotation.z = 0.15; bagR.rotation.z = -0.15;
      var rope = cm(new THREE.TorusGeometry(0.57, 0.026, 5, 18), 0x57432c);
      rope.rotation.x = Math.PI / 2;
      rope.scale.set(1, 1, 1.78);
      rope.position.set(0, 1.7, -0.34);
    }
    var legs = [];
    var L1 = 0.68, L2 = 0.70;
    /* two bones on real pivots: the shoulder/hip swings, the knee/hock folds.
       The gait solver below aims the foot, so the leg is never a rigid stick. */
    function legAt(hx, hy, hz, front) {
      var hip = new THREE.Group();
      hip.position.set(hx, hy, hz);
      rig.add(hip);
      cm(tubeGeo([
        new THREE.Vector3(0, 0.14, 0),
        new THREE.Vector3(0, -0.26, front ? 0.02 : -0.03),
        new THREE.Vector3(0, -L1, 0)
      ], [0.17, 0.135, 0.10], 8, 4), hide, hip);
      var knee = new THREE.Group();
      knee.position.set(0, -L1, 0);
      hip.add(knee);
      var knob = cm(new THREE.SphereGeometry(0.105, 9, 7), hideD, knee);
      knob.scale.set(1, 0.92, 1.12);
      cm(tubeGeo([
        new THREE.Vector3(0, -0.02, 0),
        new THREE.Vector3(0, -0.34, front ? -0.02 : 0.02),
        new THREE.Vector3(0, -L2, 0)
      ], [0.085, 0.062, 0.05], 7, 4), hide, knee);
      var foot = cm(new THREE.SphereGeometry(1, 10, 7), hideD, knee);
      foot.position.set(0, -L2 + 0.02, 0.035);
      foot.scale.set(0.165, 0.065, 0.235);
      return { hip: hip, knee: knee, front: front, hx: hx, hy: hy, hz: hz, L1: L1, L2: L2 };
    }
    /* resting: the body settles until the belly nearly touches, the forelegs
       fold flat forward under the chest and the hocks lie down behind. The
       legs ride the same rig as the body, so nothing is left standing. */
    function restLeg(hx, hy, hz, front) {
      var p = new THREE.Group();
      p.position.set(hx, hy, hz);
      rig.add(p);
      var kneeY = 0.99 - hy;
      var kneeZ = front ? 0.38 : -0.4;
      var footY = kneeY - 0.02;
      var footZ = front ? -0.12 : 0.52;
      cm(tubeGeo([
        new THREE.Vector3(0, 0.12, 0),
        new THREE.Vector3(0, (0.12 + kneeY) * 0.5, kneeZ * 0.42),
        new THREE.Vector3(0, kneeY, kneeZ)
      ], [0.16, 0.12, 0.09], 7, 3), hide, p);
      var knee = cm(new THREE.SphereGeometry(0.1, 8, 6), hideD, p);
      knee.position.set(0, kneeY, kneeZ);
      cm(tubeGeo([
        new THREE.Vector3(0, kneeY, kneeZ),
        new THREE.Vector3(0, (kneeY + footY) * 0.5 - 0.01, (kneeZ + footZ) * 0.5),
        new THREE.Vector3(0, footY, footZ)
      ], [0.072, 0.06, 0.05], 6, 3), hide, p);
      var foot = cm(new THREE.SphereGeometry(1, 10, 7), hideD, p);
      foot.position.set(0, footY - 0.02, footZ + (front ? 0.05 : -0.03));
      foot.scale.set(0.16, 0.07, 0.22);
      return p;
    }
    if (opts.kneel) {
      rig.position.y = -0.92;
      restLeg(-0.36, 1.2, 0.5, true);
      restLeg(0.36, 1.2, 0.5, true);
      restLeg(-0.38, 1.22, -0.56, false);
      restLeg(0.38, 1.22, -0.56, false);
    } else {
      legs.push(legAt(-0.37, 1.36, 0.58, true));
      legs.push(legAt(0.37, 1.36, 0.58, true));
      legs.push(legAt(-0.39, 1.38, -0.70, false));
      legs.push(legAt(0.39, 1.38, -0.70, false));
    }
    var rec = {
      holder: holder, rig: rig, neck: neck, legs: legs, bob: 0,
      animated: !!opts.animated && !MOBILE && !opts.kneel
    };
    if (rec.animated) {
      neck.userData.keep = true;
      merge.mergeMeshList(merge.collectMergeable(holder), holder, true);
      merge.mergeMeshList(merge.collectMergeable(neck), neck, true);
      for (var l2 = 0; l2 < legs.length; l2++) {
        var LL = legs[l2];
        LL.hip.userData.keep = true;
        LL.knee.userData.keep = true;
        merge.mergeMeshList(merge.collectMergeable(LL.hip), LL.hip, true);
        merge.mergeMeshList(merge.collectMergeable(LL.knee), LL.knee, true);
      }
    } else {
      merge.mergeMeshList(merge.collectMergeable(holder), holder, true);
    }
    return rec;
  }

  var TAU = Math.PI * 2;
  /* two-link solve: the hip aims at the foot, the knee folds to close the gap */
  function solveLeg(L, dz, dy) {
    var d = Math.hypot(dz, dy), reach = L.L1 + L.L2 - 0.004;
    if (d > reach) { var s = reach / d; dz *= s; dy *= s; d = reach; }
    if (d < 0.25) d = 0.25;
    var ck = (d * d - L.L1 * L.L1 - L.L2 * L.L2) / (2 * L.L1 * L.L2);
    ck = Math.max(-1, Math.min(1, ck));
    var bend = Math.acos(ck);
    var kk = L.front ? -bend : bend;
    var a1 = Math.atan2(dz, -dy) - Math.atan2(L.L2 * Math.sin(kk), L.L1 + L.L2 * Math.cos(kk));
    L.hip.rotation.x = -a1;
    L.knee.rotation.x = -kk;
  }
  /* the pace: the two legs of one side swing together, the body rolls, and the
     stride is matched to the ground speed so the planted foot never slides */
  function camelAnimate(rec, t, walkK, speed) {
    if (!rec) return;
    if (rec.mount && window.MOUNTS) {
      var mw = Math.max(0, Math.min(1, walkK === undefined ? 0 : walkK));
      MOUNTS.pose(rec.mount, { x: 0, z: 0, heading: 0, time: t, distance: t * speed * mw, speed: speed * mw, heightAt: function () { return 0; } });
      return;
    }
    if (!rec.animated) return;
    var ph = rec.bob || 0;
    var idle = Math.sin(t * 1.3 + ph) * 0.5 + Math.sin(t * 0.47 + ph * 1.7) * 0.5;
    var w = Math.max(0, Math.min(1, walkK === undefined ? 0 : walkK));
    var stride = 1.78;
    var hz = speed > 0.08 ? speed / stride : 0.95;
    var phase = t * hz * TAU + ph;
    var bob = w * (0.016 + 0.030 * (0.5 + 0.5 * Math.sin(phase * 2 + 0.6)));
    rec.rig.position.y = bob;
    rec.rig.rotation.z = Math.sin(phase) * 0.028 * w;
    rec.rig.rotation.x = -0.012 * w;
    var stance = 0.62;
    for (var i = 0; i < rec.legs.length; i++) {
      var L = rec.legs[i];
      var p = (phase + (i % 2) * Math.PI) % TAU;
      if (p < 0) p += TAU;
      var dz = 0, lift = 0;
      if (p < stance * TAU) {
        var u = p / (stance * TAU);
        dz = stride * (0.5 - u);
      } else {
        var u2 = (p - stance * TAU) / ((1 - stance) * TAU);
        dz = stride * (-0.5 + u2);
        lift = Math.sin(Math.PI * u2) * 0.26;
      }
      solveLeg(L, dz * w, lift * w - L.hy - bob);
    }
    rec.neck.rotation.x = idle * 0.03 - 0.02 + Math.sin(phase * 2 + 1.2) * 0.022 * w;
    rec.neck.rotation.z = Math.sin(t * 0.82 + ph) * 0.025 + Math.sin(phase) * 0.03 * w;
  }

  /* the long road, resampled every few units so it follows the level corridor */
  var ROAD_PTS = [];
  (function () {
    var step = 5;
    var n = Math.max(2, Math.round(RTOTAL / step));
    for (var i = 0; i <= n; i++) {
      var p = routeAt(i / n);
      ROAD_PTS.push([p.x, p.z]);
    }
  })();
  roadRibbon(ROAD_PTS, 5.8, 0xcebc9a);
  (function ruts() {
    function offset(pts, d) {
      var out = [];
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        var q = pts[Math.min(pts.length - 1, i + 1)];
        var o = pts[Math.max(0, i - 1)];
        var tx = q[0] - o[0], tz = q[1] - o[1];
        var l = Math.hypot(tx, tz) || 1;
        out.push([p[0] - tz / l * d, p[1] + tx / l * d]);
      }
      return out;
    }
    roadRibbon(offset(ROAD_PTS, 0.95), 0.5, 0xa6957a, undefined, 0.075);
    roadRibbon(offset(ROAD_PTS, -0.95), 0.5, 0xa6957a, undefined, 0.075);
  })();

  /* the lane at Makkah */
  roadRibbon([[206, 304], [212, 314], [219, 327], [226, 341], [230, 350]], 6.4, 0xd0bf9f);

  /* --- the Ka'bah and the Ḥaram square */
  (function kaaba() {
    var g = new THREE.Group();
    g.position.set(MAKKAH.x, 0, MAKKAH.z);
    boxAt(g, 7.6, 0.5, 8.6, 0x8d8371, 0, 0.25, 0);
    boxAt(g, 6.6, 8.2, 7.6, 0x15120f, 0, 4.6, 0);
    boxAt(g, 6.7, 0.6, 7.7, 0xa8853a, 0, 6.2, 0);
    boxAt(g, 0.16, 2.6, 1.6, 0xa8853a, 3.36, 4.4, 1.4);
    boxAt(g, 0.5, 0.5, 0.5, 0x2a2622, 3.4, 0.9, -2.6);
    scene.add(g);
  })();

  /* --- the braziers of the Ḥaram: the one warmth in the night shot (HIJ-006) */
  var BRAZIERS = [];
  var brazierLamp = null;
  (function braziers() {
    var spots = [[209.5, 312.5], [221.5, 309.5]];
    for (var b = 0; b < 2; b++) {
      var g = new THREE.Group();
      BRAZIERS.push(g);
      g.position.set(spots[b][0], heightAt(spots[b][0], spots[b][1]), spots[b][1]);
      var bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.22, 0.3, 9), lam(0x5a5148));
      bowl.position.y = 0.95;
      bowl.castShadow = true;
      g.add(bowl);
      for (var l = 0; l < 3; l++) {
        var a = l / 3 * Math.PI * 2;
        var leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.95, 5), lam(0x4a423a));
        leg.position.set(Math.cos(a) * 0.2, 0.47, Math.sin(a) * 0.2);
        leg.rotation.z = -Math.cos(a) * 0.16;
        leg.rotation.x = Math.sin(a) * 0.16;
        g.add(leg);
      }
      var fl = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.72, 7), new THREE.MeshBasicMaterial({ color: 0xff9f45, transparent: true, opacity: 0.85 }));
      fl.position.y = 1.4;
      g.add(fl);
      var fl2 = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.4, 6), new THREE.MeshBasicMaterial({ color: 0xffe0a0, transparent: true, opacity: 0.9 }));
      fl2.position.y = 1.3;
      g.add(fl2);
      scene.add(g);
    }
    brazierLamp = new THREE.PointLight(0xffa050, 1.5, 40, 1.4);
    brazierLamp.position.set(215.5, 2.6, 310.5);
    scene.add(brazierLamp);
  })();

  /* --- the houses of Makkah, ringed round the Ḥaram and clear of the lane */
  function houseAt(x, z, w, d, h, ry, wallC, roofC) {
    var g = new THREE.Group();
    g.position.set(x, heightAt(x, z), z);
    g.rotation.y = ry;
    var wall = lam(wallC), band = lam(roofC);
    var seed = U.hash2(x, z);
    /* a buried plinth: on the city's edge the house never floats over a slope */
    boxAt(g, w + 0.5, 1.6, d + 0.5, 0x6e6454, 0, -0.7, 0);
    /* a stone footing course, then the mud wall */
    boxAt(g, w + 0.34, 0.48, d + 0.34, 0x7f7260, 0, 0.24, 0);
    boxAt(g, w, h, d, wall, 0, h / 2, 0);
    /* the roof is its own plane, darker than the wall, with an eave shadow */
    boxAt(g, w + 0.24, 0.13, d + 0.24, 0x6d5f4b, 0, h - 0.065, 0);
    boxAt(g, w + 0.14, 0.14, d + 0.14, band, 0, h + 0.07, 0);
    /* the parapet: four raised rims, so the roofline is not a bare slab */
    boxAt(g, w + 0.3, 0.44, 0.2, band, 0, h + 0.24, d / 2 + 0.06);
    boxAt(g, w + 0.3, 0.44, 0.2, band, 0, h + 0.24, -d / 2 - 0.06);
    boxAt(g, 0.2, 0.44, d + 0.3, band, w / 2 + 0.06, h + 0.24, 0);
    boxAt(g, 0.2, 0.44, d + 0.3, band, -w / 2 - 0.06, h + 0.24, 0);
    /* the door, dark and lintelled; two slit windows */
    boxAt(g, 1.15, 2.0, 0.22, 0x201a12, 0, 1.0, d / 2 + 0.02);
    boxAt(g, 1.5, 0.16, 0.3, 0x55432c, 0, 2.05, d / 2 + 0.04);
    boxAt(g, 0.5, 0.62, 0.16, 0x2a231a, -w * 0.3, h * 0.62, d / 2 + 0.02);
    boxAt(g, 0.5, 0.62, 0.16, 0x2a231a, w * 0.3, h * 0.62, d / 2 + 0.02);
    /* a window on the back face too, so a turned house is never blind */
    boxAt(g, 0.44, 0.56, 0.14, 0x2a231a, w * 0.22, h * 0.6, -d / 2 - 0.02);
    /* a rain spout over the door, and a jar on the roof */
    boxAt(g, 0.16, 0.3, 0.5, band, w * 0.24, h + 0.3, d / 2 + 0.2);
    if (seed > 0.45) {
      var jar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.4, 7), lam(0x8a6b48));
      jar.position.set(-w * 0.26, h + 0.32, d * 0.16);
      jar.castShadow = true;
      g.add(jar);
    }
    /* a bench of mud beside the door, a mat under the eave */
    if (seed > 0.28) {
      boxAt(g, 1.7, 0.4, 0.56, 0x93866f, -w * 0.28, 0.2, d / 2 + 0.4);
    }
    /* a roof stair enclosure: the massing breaks, and the terrace reads used */
    if (seed > 0.58) {
      boxAt(g, 1.5, 1.5, 1.5, wall, w * 0.22, h + 0.82, -d * 0.2);
      boxAt(g, 1.62, 0.16, 1.62, band, w * 0.22, h + 1.62, -d * 0.2);
      boxAt(g, 0.5, 0.9, 0.1, 0x241d14, w * 0.22, h + 0.55, -d * 0.2 + 0.78);
    } else if (seed > 0.34) {
      /* a palm-frond shade over the door, two posts and a mat */
      boxAt(g, 2.1, 0.07, 1.2, 0x8b7a50, 0, 2.45, d / 2 + 0.6);
      boxAt(g, 0.09, 2.3, 0.09, 0x6b5a3e, -0.95, 1.15, d / 2 + 1.1);
      boxAt(g, 0.09, 2.3, 0.09, 0x6b5a3e, 0.95, 1.15, d / 2 + 1.1);
    }
    /* a walled yard behind some houses: the settlement reads as households */
    if (seed > 0.5) {
      var yd = d / 2 + 2.3;
      boxAt(g, w * 0.86, 1.05, 0.18, band, 0, 0.52, -yd);
      boxAt(g, 0.18, 1.05, 2.4, band, -w * 0.42, 0.52, -d / 2 - 1.15);
      boxAt(g, 0.18, 1.05, 2.4, band, w * 0.42, 0.52, -d / 2 - 1.15);
      boxAt(g, 0.86, 1.2, 0.22, 0x342819, 0, 0.6, -yd);
      var yj = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.52, 8), lam(0x8a6b48));
      yj.position.set(w * 0.3, 0.26, -d / 2 - 0.7);
      yj.castShadow = true;
      g.add(yj);
    }
    scene.add(g);
    return g;
  }
  (function makkahHouses() {
    var WALLS = [0xa89170, 0x9c8564, 0xb09a76, 0x8d7a5e, 0xa18a6a];
    var ROOFS = [0x866f50, 0x7d6749, 0x8f7857];
    /* the lane is a street, not an avenue: two facing walls of houses, their
       doors and awnings on the paving, the rings packed in behind them */
    var lx = LANE_B[0] - LANE_A[0], lz = LANE_B[1] - LANE_A[1];
    var ll = Math.hypot(lx, lz); lx /= ll; lz /= ll;
    var nx = -lz, nz = lx;
    for (var side = -1; side <= 1; side += 2) {
      for (var k = 0; k < 8; k++) {
        var tt = 0.06 + k * 0.125;
        var cx = LANE_A[0] + (LANE_B[0] - LANE_A[0]) * tt + nx * side * 7.4;
        var cz = LANE_A[1] + (LANE_B[1] - LANE_A[1]) * tt + nz * side * 7.4;
        if (Math.hypot(cx - ABU.x, cz - ABU.z) < 7.2) continue;
        if (Math.hypot(cx - WATCH.x, cz - WATCH.z) < 5.5) continue;
        var w = 5.6 + U.hash2(k, side + 5) * 2.2;
        var d = 5.0 + U.hash2(k, side + 9) * 1.8;
        var h = 3.4 + U.hash2(k, side + 13) * 2.6 + (U.hash2(k, side + 17) > 0.74 ? 1.9 : 0);
        var face = Math.atan2(-nx * side, -nz * side);
        houseAt(cx, cz, w, d, h, face, WALLS[(k + side + 5) % WALLS.length], ROOFS[(k + 5) % ROOFS.length]);
      }
    }
    /* four packed rings, the inner faces turned to the court */
    for (var ring = 0; ring < 4; ring++) {
      var r = 30 + ring * 11;
      var count = 21 + ring * 5;
      for (var i = 0; i < count; i++) {
        var a = (i / count) * Math.PI * 2 + ring * 0.37 + (U.hash2(ring, i) - 0.5) * 0.09;
        var rr = r + (U.hash2(i, ring + 2) - 0.5) * 3.6;
        var x = MAKKAH.x + Math.cos(a) * rr;
        var z = MAKKAH.z + Math.sin(a) * rr;
        if (laneDist(x, z) < 6.2) continue;
        if (Math.hypot(x - ABU.x, z - ABU.z) < 9.5) continue;
        if (Math.hypot(x - WATCH.x, z - WATCH.z) < 7) continue;
        var w = 4.6 + U.hash2(i, 5 + ring) * 3.4;
        var d = 4.2 + U.hash2(i, 7 + ring) * 3.0;
        var h = 2.9 + U.hash2(i, 9 + ring) * 2.6 + (ring === 0 ? 0.5 : 0);
        houseAt(x, z, w, d, h, Math.atan2(MAKKAH.x - x, MAKKAH.z - z),
          WALLS[(i + ring) % WALLS.length], ROOFS[(i + ring) % ROOFS.length]);
      }
    }
    /* the house of Abu Bakr (RA), its door on the lane */
    houseAt(ABU.x, ABU.z, 8.4, 7.2, 4.2, Math.atan2(0.853, -0.521), 0x9a8d76, 0x7b7162);
    /* the market at the court edge: awnings, bales, jars, a stack of firewood */
    var court = [[0, 0, 1.1], [3.4, 1.2, -0.4], [-3.2, 2.0, 2.4], [5.0, -1.6, 0.6]];
    for (var m = 0; m < court.length; m++) {
      var ma = 0.5 + m * 1.4;
      var mx = MAKKAH.x + Math.cos(ma) * 25.5, mz = MAKKAH.z + Math.sin(ma) * 25.5;
      var mg = new THREE.Group();
      mg.position.set(mx, heightAt(mx, mz), mz);
      mg.rotation.y = ma + 0.4;
      var cloth = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.2), new THREE.MeshLambertMaterial({ color: 0x8a7a58, side: THREE.DoubleSide }));
      cloth.position.set(0, 2.1, 0);
      cloth.rotation.x = -0.5;
      cloth.castShadow = true;
      mg.add(cloth);
      for (var pp = -1; pp <= 1; pp += 2) {
        var post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.0, 5), lam(0x6b5a3e));
        post.position.set(pp * 1.4, 1.0, 0.5);
        mg.add(post);
      }
      boxAt(mg, 0.9, 0.6, 0.7, 0x7d6a4a, -0.9, 0.3, -0.6);
      boxAt(mg, 0.7, 0.5, 0.6, 0x8a7551, 0.2, 0.25, -0.7, 0.3);
      var mjar = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.23, 0.5, 8), lam(0x8a6b48));
      mjar.position.set(1.1, 0.25, -0.5);
      mg.add(mjar);
      scene.add(mg);
    }
  })();

  /* a scatter of flat-roofed houses, turned to the middle of the settlement:
     the difference between a village and a lone building is thirty roofs */
  function villageAt(cx, cz, rad, n, seed, avoid) {
    var WALLS = [0xa89170, 0x9c8564, 0xb09a76, 0x8d7a5e, 0xa18a6a];
    var ROOFS = [0x866f50, 0x7d6749, 0x8f7857];
    for (var i = 0; i < n; i++) {
      var a = U.hash2(i + seed, seed) * 6.283;
      var rr = rad * (0.22 + 0.78 * Math.sqrt(U.hash2(i + seed, seed + 3)));
      var x = cx + Math.cos(a) * rr, z = cz + Math.sin(a) * rr;
      if (nearRoad(x, z).d < 8) continue;
      if (heightAt(x, z) < 1) continue;
      if (avoid && avoid(x, z)) continue;
      var w = 4.8 + U.hash2(i, seed + 5) * 3.6;
      var d = 4.4 + U.hash2(i, seed + 7) * 3.2;
      var h = 2.8 + U.hash2(i, seed + 9) * 2.4 + (U.hash2(i, seed + 11) > 0.8 ? 1.8 : 0);
      houseAt(x, z, w, d, h, Math.atan2(cx - x, cz - z), WALLS[i % WALLS.length], ROOFS[i % ROOFS.length]);
    }
  }

  /* --- the baggage at the door: the bag and the split strap (HIJ-008) */
  (function baggage() {
    var g = new THREE.Group();
    g.position.set(216.1, heightAt(216.1, 328.4), 328.4);
    g.rotation.y = 2.12;
    boxAt(g, 0.86, 0.5, 0.44, 0x5a4127, 0, 0.26, 0);
    boxAt(g, 0.9, 0.09, 0.48, 0x3b2a18, 0, 0.52, 0);
    boxAt(g, 0.06, 0.04, 0.62, 0x6a4f2e, 0.3, 0.02, 0.1);
    boxAt(g, 0.06, 0.04, 0.5, 0x6a4f2e, 0.42, 0.02, -0.04);
    scene.add(g);
  })();

  /* --- Jabal Thawr and the empty cave */
  props.ridge(150, 424, 62, 50, 0x8d8271);
  props.ridge(190, 428, 56, 56, 0x837867);
  props.ridge(198, 404, 42, 34, 0x968b78);
  props.ridge(132, 398, 36, 26, 0x8a7f6d);
  props.rock(136, 388, 3.4);
  props.rock(160, 392, 2.6);
  props.rock(126, 368, 2.2);
  props.rock(176, 386, 2.0);
  function rockMass(parent, x, y, z, sx, sy, sz, col, seed, detail) {
    var geo = rockGeo(detail === undefined ? 1 : detail, seed, 0.42, 1, 1, 1);
    var m = new THREE.Mesh(geo, lam(col));
    m.position.set(x, y, z);
    m.scale.set(sx, sy, sz);
    m.castShadow = true; m.receiveShadow = true;
    parent.add(m);
    return m;
  }
  (function cave() {
    var g = new THREE.Group();
    g.position.set(CAVE.x, heightAt(CAVE.x, CAVE.z), CAVE.z);
    /* the mouth faces out of the notch, west-north-west, where the gully opens:
       turned east it would stare into its own massif and read as a black slab */
    g.rotation.y = -1.92;
    function cliff(x, y, z, sx, sy, sz, col, seed, detail, rx, rz) {
      var m = rockMass(g, x, y, z, sx, sy, sz, col, seed, detail === undefined ? 2 : detail);
      if (rx) m.rotation.x = rx;
      if (rz) m.rotation.z = rz;
      return m;
    }
    cliff(-5.6, 4.9, 0.1, 4.6, 7.8, 3.5, 0x8b806d, 3.1, 3, 0.05, 0.05);
    cliff(5.1, 4.3, 0.25, 4.4, 6.9, 3.4, 0x948975, 6.7, 3, -0.05, -0.06);
    /* the brow, stood proud of the lip so it shades the mouth */
    cliff(-0.1, 4.5, 0.75, 3.5, 1.6, 2.5, 0x968b78, 9.3, 3, 0.16, 0.02);
    cliff(-4.4, 10.4, 0.0, 5.2, 4.6, 3.4, 0x9a8e7a, 12.4, 2, 0.03, 0.08);
    cliff(4.5, 11.4, 0.1, 4.8, 4.0, 3.2, 0x8f8472, 15.8, 2, -0.02, -0.05);
    cliff(0.0, 14.8, 0.5, 4.6, 3.0, 3.0, 0x9d9180, 18.2, 2);
    cliff(-11.6, 2.6, -1.0, 4.6, 3.9, 3.2, 0x7f7462, 21.5, 2, 0, 0.06);
    cliff(11.8, 3.0, -0.7, 4.8, 4.2, 3.4, 0x867b69, 24.1, 2, 0, -0.05);
    /* the cavity set back behind the shoulders: only the gap shows, and the
       gap is a person's height, so the mountain keeps its scale */
    boxAt(g, 3.2, 3.4, 0.4, 0x0a0806, 0, 1.7, -3.4);
    boxAt(g, 0.35, 3.4, 3.4, 0x14100b, -1.55, 1.7, -1.8, 0, -0.18);
    boxAt(g, 0.35, 3.4, 3.4, 0x14100b, 1.55, 1.7, -1.8, 0, 0.18);
    boxAt(g, 4.0, 0.18, 5.0, 0x2b251d, 0, 0.05, -1.4);
    /* lintel stone over the mouth, jambs at its sides, fallen rocks at the base */
    cliff(0, 3.35, 0.9, 4.4, 0.8, 1.2, 0x968b78, 49, 2, 0.02, 0);
    cliff(-1.85, 1.5, 0.9, 0.85, 3.0, 1.1, 0x8a7f68, 51, 2, 0, 0.05);
    cliff(1.85, 1.5, 0.9, 0.85, 3.0, 1.1, 0x8d826c, 53, 2, 0, -0.05);
    cliff(-2.3, 0.3, 1.7, 0.9, 0.6, 0.8, 0x847962, 41, 1, 0, 0.2);
    cliff(2.4, 0.28, 1.8, 0.8, 0.55, 0.75, 0x8d826c, 43, 1, 0, -0.15);
    /* the shelf, and the spill of stones below it */
    var shelf = new THREE.Mesh(warpGeo(new THREE.BoxGeometry(9.6, 0.5, 3.8, 6, 2, 2), 18.8, 0.55, 0.62), lam(0x9d917c));
    shelf.position.set(-0.9, 0.14, 2.9);
    shelf.rotation.x = -0.03;
    shelf.receiveShadow = true; shelf.castShadow = true;
    g.add(shelf);
    cliff(-5.6, 0.36, 3.7, 1.5, 0.7, 1.1, 0x7f7462, 31, 1);
    cliff(4.4, 0.3, 3.9, 1.15, 0.55, 0.95, 0x8a7f6d, 33, 1);
    cliff(7.6, 0.45, 4.2, 1.7, 0.8, 1.2, 0x746a59, 35, 1);
    cliff(-8.4, 0.32, 3.6, 1.1, 0.5, 0.85, 0x6f6554, 37, 1);
    scene.add(g);
  })();
  /* the goats below the peak — a faint echo of the milch sheep (HIJ-011) */
  function goatAt(parent, x, z, ry) {
    var g = new THREE.Group();
    g.position.set(x, heightAt(x, z), z);
    g.rotation.y = ry;
    g.userData.sceneCraftSpecies = 'goat';
    var body = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), lam(0x7d7059));
    body.position.set(0, 0.52, 0); body.scale.set(0.34, 0.23, 0.2);
    body.castShadow = true; g.add(body);
    var head = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), lam(0x6d6149));
    head.position.set(0.38, 0.64, 0); head.scale.set(0.12, 0.11, 0.1);
    head.castShadow = true; g.add(head);
    var neck = new THREE.Mesh(tubeGeo([
      new THREE.Vector3(0.22, 0.56, 0), new THREE.Vector3(0.32, 0.6, 0), new THREE.Vector3(0.38, 0.64, 0)
    ], [0.07, 0.06, 0.05], 5, 2), lam(0x7d7059));
    g.add(neck);
    for (var e = -1; e <= 1; e += 2) {
      var ear = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.09, 4), lam(0x5b5039));
      ear.position.set(0.42, 0.71, e * 0.06);
      ear.rotation.x = e * 0.7;
      g.add(ear);
    }
    for (var l = 0; l < 4; l++) {
      var lx = (l < 2 ? 0.2 : -0.2), lz = (l % 2 ? 0.1 : -0.1);
      var leg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.018, 0.34, 4), lam(0x5b5039));
      leg.position.set(lx, 0.17, lz);
      g.add(leg);
    }
    parent.add(g);
    return g;
  }
  (function goats() {
    var g = new THREE.Group();
    for (var i = 0; i < 7; i++) goatAt(g, 114 + i * 3.1, 352 + Math.sin(i * 0.9) * 2.4, 0.4 + i * 0.08);
    scene.add(g);
  })();

  /* --- the noon rock, the cloak, the milk (HIJ-016) */
  boulderAt(NOON.x, NOON.z, 2.5, 0x4b4438, 3.3);
  boulderAt(NOON.x - 3.0, NOON.z + 2.2, 1.9, 0x565046, 5.1);
  boulderAt(NOON.x + 3.9, NOON.z - 6.2, 1.3, 0x413b30, 8.9, 1);
  (function noon() {
    var g = new THREE.Group();
    g.position.set(NOON.x + 2.7, heightAt(NOON.x + 2.7, NOON.z - 1.9), NOON.z - 1.9);
    /* a Yemeni burd, striped: the cloth has to read as cloth on the sand, not
       as a sheet of paper */
    var cloakGeo = new THREE.PlaneGeometry(2.7, 3.7, 10, 18);
    var cp = cloakGeo.attributes.position;
    var stripes = [0x5a4630, 0x493726, 0x66503a, 0x54402c, 0x6f563c];
    var cc = new Float32Array(cp.count * 3);
    var sTmp = new THREE.Color();
    for (var i = 0; i < cp.count; i++) {
      var cx = cp.getX(i) / 1.35, cy = cp.getY(i) / 1.85;
      cp.setZ(i, 0.05 * (1 - cx * cx) * (1 - cy * cy * 0.4)
        + 0.018 * (1 - cx * cx) * Math.sin(cy * 5.2)
        + 0.012 * Math.sin(cx * 7));
      var band = Math.floor((cy + 1) * 5.2);
      sTmp.setHex(stripes[band % stripes.length]);
      if (Math.abs(cy) > 0.93 || Math.abs(cx) > 0.94) sTmp.setHex(0x2e2418);
      cc[i * 3] = sTmp.r; cc[i * 3 + 1] = sTmp.g; cc[i * 3 + 2] = sTmp.b;
    }
    cloakGeo.setAttribute('color', new THREE.BufferAttribute(cc, 3));
    cloakGeo.computeVertexNormals();
    var cloak = new THREE.Mesh(cloakGeo, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
    cloak.rotation.x = -Math.PI / 2;
    cloak.rotation.z = 0.32;
    cloak.position.y = 0.06;
    cloak.receiveShadow = true;
    g.add(cloak);
    var bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.2, 0.14, 14), lam(0x4a3927));
    bowl.position.set(0.95, 0.08, 0.85);
    bowl.castShadow = true;
    g.add(bowl);
    var milk = new THREE.Mesh(new THREE.CircleGeometry(0.25, 14), new THREE.MeshLambertMaterial({ color: 0xd6c6a2 }));
    milk.rotation.x = -Math.PI / 2;
    milk.position.set(0.95, 0.154, 0.85);
    g.add(milk);
    var jar = new THREE.Mesh(tubeGeo([
      new THREE.Vector3(0, -0.3, 0), new THREE.Vector3(0, -0.12, 0),
      new THREE.Vector3(0, 0.14, 0), new THREE.Vector3(0, 0.3, 0)
    ], [0.2, 0.27, 0.22, 0.11], 9, 4), 0x6b5038);
    jar.position.set(1.7, 0.3, 1.5);
    jar.castShadow = true;
    g.add(jar);
    /* the striped cloth carries its colour per vertex, which the static merge
       cannot bake — keep the little noon set intact */
    g.userData.keep = true;
    scene.add(g);
  })();
  (function sheep() {
    var g = new THREE.Group();
    var spots = [[-2.5, -6.0, 0.5], [-1.0, -7.0, 1.3], [0.5, -5.5, 2.4], [-0.5, -8.0, 0.9], [-3.5, -7.5, 3.6]];
    for (var i = 0; i < spots.length; i++) {
      var x = NOON.x + spots[i][0], z = NOON.z + spots[i][1];
      var s = new THREE.Group();
      s.position.set(x, heightAt(x, z), z);
      s.rotation.y = spots[i][2];
      s.userData.sceneCraftSpecies = 'sheep';
      var body = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), lam(0xb3a381));
      body.position.set(0, 0.55, 0); body.scale.set(0.42, 0.3, 0.28);
      body.castShadow = true; s.add(body);
      var head = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), lam(0x584c38));
      head.position.set(0.4, 0.62, 0); head.scale.set(0.14, 0.13, 0.12);
      head.castShadow = true; s.add(head);
      for (var e = -1; e <= 1; e += 2) {
        var ear = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.1, 4), lam(0x4c4130));
        ear.position.set(0.42, 0.72, e * 0.07);
        ear.rotation.x = e * 0.8;
        s.add(ear);
      }
      for (var l = 0; l < 4; l++) {
        var lx = (l < 2 ? 0.22 : -0.22), lz = (l % 2 ? 0.11 : -0.11);
        var leg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.026, 0.4, 4), lam(0x4c4130));
        leg.position.set(lx, 0.2, lz);
        s.add(leg);
      }
      g.add(s);
    }
    scene.add(g);
  })();
  acaciaAt(NOON.x - 13, NOON.z + 7, 1.15, 4.2);

  /* --- Suraqah: the horse down to the chest, faceless rider (HIJ-018).
     The decided assets: the finalized imported horse (MOUNTS, cloned with
     SkeletonUtils) and the crafted seated rider (FIGURE.poseSeated) attached
     by MOUNTS.rider(). The old merged maquette horse is gone; the drift and
     the fallen lance keep the staged sinking. */
  var suraqah = null;
  (function () {
    var holder = new THREE.Group();
    holder.position.set(CREST.x, heightAt(CREST.x, CREST.z), CREST.z);
    holder.rotation.y = 2.36;
    holder.userData.dynamicRoot = true;
    scene.add(holder);
    var rig = new THREE.Group();
    holder.add(rig);
    var mount = null;
    if (window.MOUNTS && MOUNTS.ready && MOUNTS.ready('horse')) {
      mount = MOUNTS.make('horse', { source: 'imported' });
      if (MOUNTS.rider) MOUNTS.rider(mount, {});
      rig.add(mount.root);
    } else if (window.MOUNTS) {
      /* fallback only: the generated mount with its own faceless rider */
      mount = MOUNTS.make('horse', { rider: true });
      rig.add(mount.root);
    } else {
      props.horse(0, 0, 0, false, rig, {});
    }
    for (var cl = 0; cl < 7; cl++) {
      var ca = U.hash2(cl, 71) * 6.283, cr = 2.3 + U.hash2(cl, 73) * 1.5;
      var clod = new THREE.Mesh(new THREE.SphereGeometry(1, 7, 5), lam(cl % 2 ? 0x7d6749 : 0x877150));
      clod.position.set(0.55 + Math.cos(ca) * cr, 0.02, Math.sin(ca) * cr * 0.8);
      clod.scale.set(0.1 + U.hash2(cl, 77) * 0.14, 0.04, 0.09 + U.hash2(cl, 79) * 0.12);
      clod.castShadow = true;
      holder.add(clod);
    }
    /* the lance he let fall, lying on the sand beside the drift */
    var lanceG = new THREE.Group();
    var shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, 2.4, 6), lam(0x6b5a3e));
    shaft.position.y = 1.2;
    lanceG.add(shaft);
    var tip = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.3, 5), lam(0x9a9382));
    tip.position.y = 2.5;
    lanceG.add(tip);
    lanceG.position.set(1.45, 0.06, 2.15);
    lanceG.rotation.z = 1.52;
    lanceG.rotation.x = 0.1;
    holder.add(lanceG);
    holder.updateMatrixWorld(true);
    /* the drift the horse ploughed into — a real low swell riding the ground
       material, so it is coloured, grained and lit as the same sand */
    var driftGeo = new THREE.PlaneGeometry(6.0, 4.6, 40, 32);
    driftGeo.rotateX(-Math.PI / 2);
    driftGeo.translate(0.7, 0, 0.1);
    var dp = driftGeo.attributes.position;
    var duv = driftGeo.attributes.uv;
    var dc = new Float32Array(dp.count * 3);
    var dRot = holder.rotation.y, dCos = Math.cos(dRot), dSin = Math.sin(dRot);
    var dSand = new THREE.Color(0xb7a184), dCrest = new THREE.Color(0xcbb694),
        dTrough = new THREE.Color(0x8a7d64), dGrit = new THREE.Color(0xa08f76);
    var dTmp = new THREE.Color();
    for (var di = 0; di < dp.count; di++) {
      var lx = dp.getX(di), lz = dp.getZ(di);
      var rr = Math.hypot(lx / 3.0, (lz - 0.2) / 2.3);
      var kk = Math.max(0, 1 - rr);
      var swell = fbm(lx * 0.9 + 11, lz * 0.9 + 4, 2);
      var bare = fbm(lx * 2.0 + 2, lz * 2.0 + 9, 2);
      var hh = 0.75 * kk * kk * (0.62 + 0.58 * swell) + (kk > 0.02 ? (bare - 0.5) * 0.07 : 0);
      /* it heaps against the chest and dies away under the belly, so the
         horse is not lifted on a mound — the sand is what holds it */
      hh *= smoothN(lx, -1.65, -0.1);
      var spill = Math.max(0, 1 - Math.hypot((lx - 1.5) / 1.4, (lz + 1.15) / 1.05));
      hh += 0.18 * spill * spill;
      if (rr > 0.8) hh -= (rr - 0.8) * 2.5; /* sink the rectangular border under the sand */
      var wx = holder.position.x + lx * dCos + lz * dSin;
      var wz = holder.position.z - lx * dSin + lz * dCos;
      /* drape the drift on the real ground instead of letting the slope cut
         a straight seam through a flat patch: each vertex carries the local
         terrain height plus its own swell. */
      dp.setY(di, heightAt(wx, wz) - holder.position.y + hh * 0.9 - 0.02);
      duv.setXY(di, wx / 1040 + 0.5, wz / 1040 + 0.5);
      var vv = fbm(wx * 0.07 + 3, wz * 0.07 + 5, 3);
      var tt = Math.max(0, Math.min(1, Math.max(0, hh) * 0.3 + 0.32 + (vv - 0.5) * 0.4));
      dTmp.copy(dTrough).lerp(dSand, Math.min(1, tt * 1.6)).lerp(dCrest, Math.max(0, tt - 0.52) * 1.5);
      dTmp.lerp(dGrit, fbm(wx * 0.38, wz * 0.38, 2) * 0.34);
      var over = colorAt(wx, wz, Math.max(0, hh), dTmp);
      if (over) dTmp.copy(over);
      dc[di * 3] = dTmp.r; dc[di * 3 + 1] = dTmp.g; dc[di * 3 + 2] = dTmp.b;
    }
    driftGeo.setAttribute('color', new THREE.BufferAttribute(dc, 3));
    driftGeo.computeVertexNormals();
    var driftMat = groundField.material.clone();
    driftMat.bumpScale = 0.05;
    driftMat.normalScale = new THREE.Vector2(0.1, 0.1);
    var drift = new THREE.Mesh(driftGeo, driftMat);
    drift.receiveShadow = true;
    holder.add(drift);
    /* the horse is down to the chest: the sand itself cuts it and the rig
       lowers through the sink beat in applyFrac. A full gallop approach or a
       180° turn of the sunk rig stays rejected (HIJ-018). */
    rig.position.y = -0.72;
    rig.rotation.z = -0.05;
    if (mount) {
      MOUNTS.pose(mount, {
        x: 0, z: 0, heading: mount.imported ? Math.PI / 2 : 0,
        time: 0, distance: 0, speed: 0, heightAt: function () { return 0; },
        clip: 'idle', standFrame: false
      });
    }
    holder.userData.drift = drift;
    holder.userData.rig = rig;
    holder.userData.mount = mount;
    suraqah = holder;
  })();

  /* --- Umm Ma'bad's tent, the mat, the goat, the full vessel (HIJ-019) */
  var tentFire = null;
  (function tent() {
    props.ridgeTent(TENT.x, TENT.z, true, 7.6, 5.8, 3.4);
    /* the windbreak of stones behind the tent, and a second shade */
    for (var w = 0; w < 9; w++) {
      var wa = 0.4 + w * 0.32;
      boulderAt(TENT.x + Math.cos(wa) * 8.5, TENT.z - Math.sin(wa) * 6.5, 0.7 + U.hash2(w, 3) * 0.5, 0x746751, w + 21, 1);
    }
    props.ridgeTent(TENT.x - 10.5, TENT.z + 4.0, true, 4.2, 3.4, 2.0);
    var g = new THREE.Group();
    /* the mat group sat straddling the tent's east slope (the vessel under
       the cloth, the skin poking through it): shifted 3 m east so the mat
       lies beside the tent, as its contents were staged to be seen */
    g.position.set(TENT.x + 5.6, heightAt(TENT.x + 5.6, TENT.z + 0.4), TENT.z + 0.4);
    var mat = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 2.8), new THREE.MeshLambertMaterial({ color: 0x8f7350, side: THREE.DoubleSide }));
    mat.rotation.x = -Math.PI / 2;
    mat.position.y = 0.07;
    mat.receiveShadow = true;
    g.add(mat);
    var vessel = new THREE.Mesh(tubeGeo([
      new THREE.Vector3(0, -0.34, 0), new THREE.Vector3(0, -0.16, 0),
      new THREE.Vector3(0, 0.14, 0), new THREE.Vector3(0, 0.3, 0)
    ], [0.3, 0.42, 0.34, 0.2], 11, 4), 0xe6ddc6);
    vessel.position.set(0.9, 0.34, 1.5);
    vessel.castShadow = true;
    g.add(vessel);
    var bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.24, 0.2, 10), lam(0xd9cfb6));
    bowl.position.set(1.5, 0.1, 1.8);
    g.add(bowl);
    var skin = new THREE.Mesh(tubeGeo([
      new THREE.Vector3(0, -0.3, 0), new THREE.Vector3(0, -0.05, 0),
      new THREE.Vector3(0, 0.22, 0), new THREE.Vector3(0, 0.34, 0)
    ], [0.3, 0.38, 0.3, 0.13], 11, 4), lam(0x6b4f36));
    skin.position.set(0.4, 0.34, 0.9);
    var skinKnot = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.035, 5, 10), lam(0x4a3826));
    skinKnot.position.set(0.4, 0.72, 0.9); skinKnot.rotation.x = Math.PI / 2; g.add(skinKnot);
    skin.castShadow = true;
    g.add(skin);
    var saddle = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.16, 0.7), lam(0x6f5439));
    saddle.position.set(-2.2, 0.2, -0.4);
    saddle.rotation.z = 0.12;
    g.add(saddle);
    /* goatAt seats with WORLD heightAt(x,z), which is correct only for the
       Thawr flock (parent at the scene origin, world coords). Called with
       mat-local coords it put these three goats at heightAt(1.9,1.6)=17.36
       inside a group already at y=3.24 — ~17 m in the air, invisible in
       every mat close-up (measured public defect, main-session inventory).
       Reseat locally on the mat group at each goat's own world XZ,
       preserving authored local XZ/ry and the count of three. */
    var ummGoats = [[1.9, 1.6, 2.1], [2.6, 0.6, 2.6], [2.2, 2.6, 1.2]];
    for (var ug = 0; ug < ummGoats.length; ug++) {
      var ugoat = goatAt(g, ummGoats[ug][0], ummGoats[ug][1], ummGoats[ug][2]);
      ugoat.position.y = heightAt(g.position.x + ummGoats[ug][0], g.position.z + ummGoats[ug][1]) - g.position.y;
    }
    scene.add(g);
    /* the fire, and a tripod over it */
    var f = new THREE.Group();
    f.position.set(TENT.x + 3.4, heightAt(TENT.x + 3.4, TENT.z - 2.4), TENT.z - 2.4);
    for (var i = 0; i < 7; i++) {
      var a = i / 7 * Math.PI * 2;
      var st = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.22, 0.26), lam(0x6b6357));
      st.position.set(Math.cos(a) * 0.72, 0.1, Math.sin(a) * 0.72);
      st.rotation.y = a;
      f.add(st);
    }
    for (var l = 0; l < 3; l++) {
      var log = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 1.1, 6), lam(0x3a2a1c));
      log.rotation.z = Math.PI / 2 - 0.22;
      log.rotation.y = l * 1.05;
      log.position.y = 0.18;
      f.add(log);
    }
    for (var tp = 0; tp < 3; tp++) {
      var ta = tp / 3 * Math.PI * 2 + 0.4;
      var pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 2.2, 5), lam(0x5c4a30));
      pole.position.set(Math.cos(ta) * 0.55, 1.05, Math.sin(ta) * 0.55);
      pole.rotation.z = Math.cos(ta) * 0.24;
      pole.rotation.x = -Math.sin(ta) * 0.24;
      pole.castShadow = true;
      f.add(pole);
    }
    var pot = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), lam(0x3d3a34));
    pot.position.set(0, 1.05, 0);
    pot.scale.set(1, 0.82, 1);
    pot.castShadow = true;
    f.add(pot);
    var flame = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.9, 7), new THREE.MeshBasicMaterial({ color: 0xffa44e, transparent: true, opacity: 0.88 }));
    flame.position.y = 0.62;
    f.add(flame);
    var flame2 = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.5, 6), new THREE.MeshBasicMaterial({ color: 0xffe2a8, transparent: true, opacity: 0.9 }));
    flame2.position.y = 0.44;
    f.add(flame2);
    scene.add(f);
    tentFire = { group: f, flames: [flame, flame2] };
    datePalm(TENT.x - 8.5, TENT.z + 7.5, 7.2, 0.9, 4.1, 0);
    datePalm(TENT.x + 9.4, TENT.z - 6.2, 6.4, -0.5, 8.7, 0);
    acaciaAt(TENT.x - 14, TENT.z + 14, 1.2, 11.3);
  })();

  /* --- the caravan of az-Zubayr (RA): three camels northbound (HIJ-021) */
  var caravanHolder = null;
  var CARAVAN_CAMELS = [];
  (function caravan() {
    var g = new THREE.Group();
    g.userData.dynamicRoot = true;
    scene.add(g);
    var spots = [[0, 0, 0.02], [-4.2, -3.2, -0.08], [3.4, -5.0, 0.1]];
    for (var i = 0; i < spots.length; i++) {
      /* animated rigs on the desktop builder path; MOBILE keeps the baked
         legs inside heroCamel (recorded tradeoff, not hidden) */
      var c = heroCamel({ laden: true, animated: true });
      c.holder.userData.dynamicRoot = true;
      /* local seating only: the holder carries no world height of its own.
         The per-frame pass seats each camel on its own XZ. The old builder
         baked heightAt(spot) into the holder and the group then added the
         anchor height again, so the caravan floated and slid. */
      c.holder.position.set(spots[i][0], 0, spots[i][1]);
      c.holder.rotation.y = Math.PI / 2 + spots[i][2];
      c.bob = i * 1.93;
      g.add(c.holder);
      CARAVAN_CAMELS.push({ rec: c, x: spots[i][0], z: spots[i][1] });
      if (i === 1) {
        /* the two white garments ride camel 2's rig: one folded on the pack,
           one laid over it (HIJ-021) */
        boxAt(c.rig, 1.3, 0.2, 0.74, 0xd9cfb4, 0, 1.97, -0.35, 0.06);
        boxAt(c.rig, 1.06, 0.16, 0.62, 0xe2d9bf, 0.04, 2.13, -0.42, -0.05);
      }
    }
    /* no group merge: the holders stay unmerged so each camel can be seated
       and paced on its own ground every frame */
    caravanHolder = g;
  })();

  /* --- Abu Buraydah's turbaned lance at the roadside (HIJ-020) */
  var lanceGroup = null;
  (function () {
    var g = new THREE.Group();
    g.position.set(LANCE.x, heightAt(LANCE.x, LANCE.z), LANCE.z);
    var pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 3.9, 6), lam(0x6b5f4a));
    pole.position.y = 1.95;
    pole.rotation.z = 0.08;
    pole.castShadow = true;
    g.add(pole);
    var turban = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.09, 5, 10), lam(0xe8e0cc));
    turban.position.set(0.12, 3.5, 0);
    turban.rotation.x = Math.PI / 2;
    g.add(turban);
    var knot = new THREE.Mesh(new THREE.SphereGeometry(0.2, 7, 5), lam(0xf2ead8));
    knot.position.set(0.14, 3.78, 0);
    knot.scale.set(1, 0.7, 1);
    g.add(knot);
    var tail = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 1.5), new THREE.MeshLambertMaterial({ color: 0xe8e0cc, side: THREE.DoubleSide }));
    tail.position.set(0.3, 2.9, 0.04);
    tail.rotation.y = 0.2;
    g.add(tail);
    var tip = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.24, 5), lam(0x9a9382));
    tip.position.set(-0.16, 3.98, 0);
    g.add(tip);
    g.traverse(function (o) { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    scene.add(g);
    lanceGroup = g;
  })();

  /* --- Quba': the grove, the mosque's first courses, the frond knot (HIJ-022/023/025) */
  palmGroveAt(98, -268, 30, 30, MOBILE ? 14 : 22, 1);
  palmGroveAt(84, -298, 28, 24, MOBILE ? 12 : 18, 1);
  palmGroveAt(12, -282, 20, 18, MOBILE ? 8 : 12, 1);
  datePalm(48, -268, 7.6, 0.4, 12.3, 0);
  datePalm(78, -246, 6.8, -0.6, 15.9, 0);
  datePalm(92, -266, 8.2, 0.8, 18.4, 0);
  datePalm(89, -284, 8.0, 0.5, 19.7, 0);
  datePalm(10, -312, 7.4, -0.3, 22.6, 0);
  (function quba() {
    var g = new THREE.Group();
    g.position.set(QUBA.x, heightAt(QUBA.x, QUBA.z), QUBA.z);
    /* the levelled plot, packed earth, staked out (HIJ-022) */
    boxAt(g, 16.0, 0.06, 13.0, 0xa8947a, 0, 0.05, 0);
    var stakeM = lam(0x6b5a3e);
    var stakes = [[8.2, 6.6], [8.2, -6.6], [-8.2, 6.6], [-8.2, -6.6], [0, 6.6]];
    for (var st = 0; st < stakes.length; st++) {
      var sk = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 1.0, 5), stakeM);
      sk.position.set(stakes[st][0], 0.5, stakes[st][1]);
      sk.castShadow = true;
      g.add(sk);
    }
    /* a line pegged low along the open side: the next course to be laid */
    boxAt(g, 13.0, 0.025, 0.025, 0xd8cdb2, 0, 0.34, 6.6);
    for (var lp = 0; lp < 5; lp++) {
      var peg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.36, 4), stakeM);
      peg.position.set(-6.0 + lp * 3.0, 0.18, 6.6);
      g.add(peg);
    }
    var mud = 0xa4977e, mudD = 0x8f8371, mudL = 0xac9f86, timber = 0x63523a;
    /* the enclosure: a low mud wall round the plot, the gate on the open side.
       Without it the first mosque reads as one roof among the houses. */
    var enc = 0x9f927a;
    boxAt(g, 0.55, 1.25, 13.0, enc, -8.0, 0.62, 0);
    boxAt(g, 0.55, 1.25, 13.0, enc, 8.0, 0.62, 0);
    /* the north side is a threshold, not a screen: a low curb and two gate posts */
    boxAt(g, 5.6, 0.7, 0.55, enc, -5.2, 0.35, 6.5);
    boxAt(g, 5.6, 0.7, 0.55, enc, 5.2, 0.35, 6.5);
    boxAt(g, 0.7, 1.7, 0.7, enc, -8.0, 0.85, 6.5);
    boxAt(g, 0.7, 1.7, 0.7, enc, 8.0, 0.85, 6.5);
    /* the qibla wall, its mihrab recess, the two side returns (HIJ-023) */
    boxAt(g, 12.8, 3.05, 0.8, mud, 0, 1.52, -6.2);
    boxAt(g, 13.2, 0.28, 1.0, mudD, 0, 3.18, -6.2);
    boxAt(g, 3.6, 0.66, 0.95, mudL, 0, 3.6, -6.2);
    boxAt(g, 3.7, 0.15, 1.05, mudD, 0, 3.96, -6.2);
    boxAt(g, 1.35, 2.0, 0.24, 0x2a231a, 0, 1.0, -5.79);
    boxAt(g, 1.75, 0.2, 0.4, timber, 0, 2.1, -5.77);
    boxAt(g, 0.6, 2.0, 5.4, mudL, -6.2, 1.0, -3.5);
    boxAt(g, 0.6, 2.0, 5.4, mudL, 6.2, 1.0, -3.5);
    /* the palm-trunk columns at the open front, so the arcade reads from the
       north; a second row carries the roof's back edge */
    for (var qc = 0; qc < 4; qc++) {
      var qx = -4.8 + qc * 3.2;
      var qcol = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 3.0, 7), lam(qc % 2 ? 0x8a7455 : 0x7d684a));
      qcol.position.set(qx, 1.5, -0.62);
      qcol.castShadow = true; qcol.receiveShadow = true;
      g.add(qcol);
      boxAt(g, 1.2, 0.16, 0.34, timber, qx, 3.06, -0.62);
    }
    for (var qb = 0; qb < 9; qb++) {
      var qbeam = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 13.4, 6), lam(qb % 2 ? 0x8a7455 : 0x7d684a));
      qbeam.rotation.z = Math.PI / 2;
      qbeam.position.set(0, 3.18, -5.9 + qb * 0.62);
      qbeam.castShadow = true;
      g.add(qbeam);
    }
    /* the roof is frond thatch laid in courses over the beams — from above it
       has to read as palm matting, not a slab */
    for (var qf = 0; qf < 11; qf++) {
      var mat = new THREE.Mesh(new THREE.BoxGeometry(12.9 - (qf % 3) * 0.12, 0.11, 0.72), lam(qf % 3 ? 0x8a7448 : 0x746039));
      mat.position.set((U.hash2(qf, 91) - 0.5) * 0.16, 3.24 + (qf % 2) * 0.035, -5.95 + qf * 0.56);
      mat.rotation.y = (U.hash2(qf, 93) - 0.5) * 0.02;
      mat.castShadow = true; mat.receiveShadow = true;
      g.add(mat);
    }
    /* the palm ribs over the matting: five dark lines so the roof reads woven */
    for (var qr = 0; qr < 5; qr++) {
      boxAt(g, 0.1, 0.07, 5.6, 0x5b4a2e, -5.6 + qr * 2.8, 3.32, -3.1);
    }
    boxAt(g, 13.2, 0.14, 0.22, 0x5b4a2e, 0, 3.33, -0.32);
    /* the eaves: a dark shadow line and a fringe of loose fronds */
    boxAt(g, 12.9, 0.08, 0.22, 0x6f6140, 0, 3.2, -0.3);
    for (var qe = 0; qe < 14; qe++) {
      var loose = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.035, 0.26), lam(qe % 2 ? 0x7f7448 : 0x8d804f));
      loose.position.set(-6.0 + qe * 0.93, 3.17, -0.18);
      loose.rotation.z = (qe % 2 ? -0.06 : 0.05);
      loose.castShadow = true;
      g.add(loose);
    }
    /* one return still rising: two courses and a mason's heap beside it */
    boxAt(g, 0.62, 0.55, 2.2, mudD, 6.2, 0.28, 0.4);
    boxAt(g, 0.62, 0.5, 1.8, mud, 6.2, 0.78, 0.6);
    var pile = [[0, 0.18, 0], [0.95, 0.18, 0.1], [-0.9, 0.18, -0.05], [0.2, 0.55, 0.05], [-0.5, 0.5, 0.1]];
    for (var p2 = 0; p2 < pile.length; p2++) {
      boxAt(g, 0.8, 0.32, 0.62, p2 % 2 ? 0xa89b84 : 0x9c8f78,
        6.4 + pile[p2][0], pile[p2][1], 3.4 + pile[p2][2], p2 * 0.4);
    }
    var pit = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 0.9, 0.3, 12), lam(0xc4b9a1));
    pit.position.set(-6.2, 0.14, 4.0);
    pit.receiveShadow = true;
    g.add(pit);
    for (var pr = 0; pr < 7; pr++) {
      var pa = pr / 7 * Math.PI * 2;
      boxAt(g, 0.34, 0.22, 0.3, 0x8f8371, -6.2 + Math.cos(pa) * 1.18, 0.1, 4.0 + Math.sin(pa) * 1.18, pa);
    }
    var stir = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 1.5, 5), lam(0x6b5a3e));
    stir.position.set(-5.8, 0.85, 3.7);
    stir.rotation.z = 0.4;
    g.add(stir);
    /* palm trunks laid ready, stacked crosswise */
    for (var i = 0; i < 5; i++) {
      var tr = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.26, 4.2, 7), lam(i % 2 ? 0x8a7455 : 0x7d684a));
      tr.rotation.z = Math.PI / 2;
      tr.rotation.y = 0.06 + i * 0.04;
      tr.position.set(-3.2 + (i % 3) * 1.5, 0.24 + Math.floor(i / 3) * 0.42, 5.2 + (i % 2) * 0.5);
      tr.castShadow = true;
      g.add(tr);
    }
    scene.add(g);
    /* the house of Kulthum ibn al-Hidm: the frond knot at the door (HIJ-025) */
    var hx = HOUSEQ.x, hz = HOUSEQ.z;
    var hg = new THREE.Group();
    hg.position.set(hx, heightAt(hx, hz), hz);
    hg.rotation.y = -0.7;
    boxAt(hg, 8.2, 3.4, 7.0, 0x9d9078, 0, 1.7, 0);
    boxAt(hg, 8.6, 0.26, 7.4, 0x7d7263, 0, 3.53, 0);
    for (var cw = 0; cw < 5; cw++) {
      boxAt(hg, 0.5, 0.36, 0.5, 0x8f8371, -3.4 + cw * 1.7, 3.84, 3.35);
    }
    boxAt(hg, 1.2, 2.1, 0.26, 0x1d1710, 0, 1.05, 3.55);
    boxAt(hg, 1.7, 0.2, 0.42, 0x63523a, 0, 2.25, 3.5);
    /* the mud bench beside the door, the jars, the shade over it */
    boxAt(hg, 2.0, 0.42, 0.62, 0x93866f, 2.2, 0.21, 3.7);
    for (var jar = 0; jar < 2; jar++) {
      var jm = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.56, 9), lam(0x8a6b48));
      jm.position.set(-1.5 - jar * 0.62, 0.28, 3.86);
      jm.castShadow = true;
      hg.add(jm);
    }
    var shade = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.08, 2.2), lam(0x8b7a50));
    shade.position.set(2.3, 2.66, 4.7);
    shade.rotation.x = 0.12;
    shade.rotation.z = -0.05;
    shade.castShadow = true;
    hg.add(shade);
    for (var sp2 = -1; sp2 <= 1; sp2 += 2) {
      var spost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 2.3, 5), lam(0x6b5a3e));
      spost.position.set(2.3 + sp2 * 1.4, 1.15, 5.4);
      spost.castShadow = true;
      hg.add(spost);
    }
    /* the bundle of palm fronds tied at the door (HIJ-025) */
    var frondM = lam(0x6f7442);
    for (var f = 0; f < 7; f++) {
      var fr = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.025, 1.05), frondM);
      fr.position.set(0.82 + (f - 3) * 0.07, 1.42 + (f % 2) * 0.14, 3.92);
      fr.rotation.x = -0.42 + f * 0.12;
      fr.rotation.z = (f - 3) * 0.09;
      hg.add(fr);
    }
    boxAt(hg, 0.09, 0.09, 0.36, 0x8a7455, 0.82, 1.36, 3.84);
    scene.add(hg);
    /* the village round the mosque: roofs among the palms, lanes between */
    houseAt(36, -241, 6.4, 6.0, 3.2, 2.9, 0xa89170, 0x866f50);
    houseAt(88, -258, 6.8, 6.2, 3.4, 1.3, 0x9c8564, 0x7d6749);
    houseAt(46, -282, 6.0, 5.6, 3.0, 0.4, 0xb09a76, 0x8f7857);
    houseAt(94, -284, 6.2, 5.8, 3.2, 2.1, 0xa18a6a, 0x866f50);
    villageAt(QUBA.x, QUBA.z, 46, MOBILE ? 16 : 26, 71, function (x, z) {
      if (Math.hypot(x - QUBA.x, z - QUBA.z) < 15) return true;
      if (Math.hypot(x - HOUSEQ.x, z - HOUSEQ.z) < 11) return true;
      return false;
    });
  })();

  /* --- al-Harrah: the black field, broken basalt blocks */
  function basaltRock(x, z, s) {
    var geo = rockGeo(0, U.hash2(x, z) * 9 + 1, 0.5, 1.3, 0.46, 1);
    var m = new THREE.Mesh(geo, lam(U.hash2(x, z) > 0.5 ? 0x4a443c : 0x3f3931));
    m.position.set(x, heightAt(x, z) + s * 0.02, z);
    m.rotation.set((U.hash2(z, x) - 0.5) * 0.3, U.hash2(z, x) * 6.28, (U.hash2(x, z + 1) - 0.5) * 0.3);
    m.scale.set(s, s, s);
    m.castShadow = true; m.receiveShadow = true;
    scene.add(m);
  }
  (function harra() {
    var n = MOBILE ? 130 : 260;
    for (var i = 0; i < n; i++) {
      var a = U.hash2(i, 11) * 6.283;
      var r = Math.sqrt(U.hash2(i, 13));
      var x, z;
      if (i % 2) { x = HARRA.x + Math.cos(a) * 70 * r; z = HARRA.z + Math.sin(a) * 52 * r; }
      else { x = 128 + Math.cos(a) * 64 * r; z = -300 + Math.sin(a) * 48 * r; }
      if (Math.abs(x - 33) < 14 && Math.abs(z + 318) < 20) continue;
      if (nearRoad(x, z).d < 6) continue;
      if (Math.hypot(x - MADINAH.x, z - MADINAH.z) < 44) continue;
      if (Math.hypot(x - QUBA.x, z - QUBA.z) < 32) continue;
      if (harraK(x, z) < 0.28) continue;
      basaltRock(x, z, 0.42 + Math.pow(U.hash2(i, 17), 2.2) * 1.9);
    }
  })();

  /* --- the entry: the gate of Abu Ayyub (RA) in the palms (HIJ-027) */
  (function gate() {
    var g = new THREE.Group();
    g.position.set(GATE.x, heightAt(GATE.x, GATE.z), GATE.z);
    var mud = 0xa2957d, mudD = 0x8f8371, mudL = 0xac9f86, timber = 0x63523a;
    function pylon(sx) {
      /* a battered mudbrick mass: three set-backs, a cap, a timber band */
      boxAt(g, 3.2, 2.2, 2.8, mud, sx * 4.3, 1.1, 0);
      boxAt(g, 2.8, 1.5, 2.45, mudL, sx * 4.25, 2.95, 0);
      boxAt(g, 2.4, 0.9, 2.15, mud, sx * 4.2, 4.15, 0);
      boxAt(g, 3.35, 0.26, 2.95, mudD, sx * 4.3, 2.6, 0);
      boxAt(g, 2.55, 0.24, 2.3, mudD, sx * 4.2, 4.72, 0);
      boxAt(g, 3.4, 0.16, 3.0, timber, sx * 4.3, 2.2, 0);
      for (var c = 0; c < 3; c++) {
        boxAt(g, 0.55, 0.42, 0.55, mudD, sx * 4.2, 5.06, -0.8 + c * 0.8);
      }
    }
    pylon(-1); pylon(1);
    /* the lintel and the palm-beam roof over the passage */
    boxAt(g, 5.9, 0.55, 0.62, timber, 0, 4.35, 1.05);
    boxAt(g, 5.9, 0.55, 0.62, timber, 0, 4.35, -1.05);
    boxAt(g, 5.4, 0.18, 2.6, 0x7d684a, 0, 4.72, 0);
    for (var b = 0; b < 5; b++) {
      boxAt(g, 5.4, 0.09, 0.16, b % 2 ? 0x8a7455 : 0x74603f, 0, 4.82, -1.0 + b * 0.5);
    }
    /* the doors: one leaf shut, one ajar, on the hinge of each pylon */
    boxAt(g, 0.22, 3.1, 2.6, 0x3a2c1c, -2.55, 1.55, 0.05);
    var leaf = boxAt(g, 0.2, 3.0, 2.4, 0x46341f, 2.5, 1.5, 0.9, 0);
    leaf.rotation.y = -0.55;
    /* the frond awning off the front, on two forked posts */
    var mat = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.1, 2.4), lam(0x6f6242));
    mat.position.set(0, 3.42, 2.6);
    mat.rotation.x = 0.14;
    mat.castShadow = true;
    mat.receiveShadow = true;
    g.add(mat);
    for (var fr = 0; fr < 7; fr++) {
      boxAt(g, 5.4, 0.06, 0.18, fr % 2 ? 0x62553a : 0x746344, 0, 3.5 - (fr - 1) * 0.055, 1.6 + fr * 0.35);
    }
    for (var fk = -1; fk <= 1; fk += 2) {
      var post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 3.15, 6), lam(0x6b5a3e));
      post.position.set(fk * 2.55, 1.58, 3.65);
      post.castShadow = true;
      g.add(post);
      boxAt(g, 0.5, 0.12, 0.14, 0x6b5a3e, fk * 2.55, 3.1, 3.65, 0);
      boxAt(g, 0.54, 0.42, 0.3, 0x5a4a32, fk * 2.55, 3.34, 3.65, 0);
    }
    /* the house of Abu Ayyub behind: a door, a parapet, a lean-to of fronds */
    boxAt(g, 12.0, 3.1, 8.0, 0xa2957d, 0, 1.55, -7.4);
    boxAt(g, 12.4, 0.36, 0.24, mudD, 0, 3.28, -3.35);
    boxAt(g, 12.4, 0.36, 0.24, mudD, 0, 3.28, -11.45);
    boxAt(g, 0.24, 0.36, 8.2, mudD, 6.1, 3.28, -7.4);
    boxAt(g, 0.24, 0.36, 8.2, mudD, -6.1, 3.28, -7.4);
    boxAt(g, 1.7, 2.4, 0.32, 0x1a140e, 0, 1.2, -3.34);
    boxAt(g, 2.1, 0.2, 0.44, timber, 0, 2.5, -3.32);
    boxAt(g, 0.6, 0.7, 0.2, 0x2a231a, -3.9, 1.9, -3.36);
    boxAt(g, 0.6, 0.7, 0.2, 0x2a231a, 3.9, 1.9, -3.36);
    /* a frond lean-to at the house door, and jars beside it */
    var shade = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.08, 2.0), lam(0x8b7a50));
    shade.position.set(1.6, 2.62, -4.6);
    shade.rotation.x = 0.1;
    shade.rotation.z = -0.08;
    shade.castShadow = true;
    g.add(shade);
    for (var jar = 0; jar < 2; jar++) {
      var jm = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.55, 9), lam(0x8a6b48));
      jm.position.set(-1.6 + jar * 0.7, 0.28, -3.9);
      jm.castShadow = true;
      g.add(jm);
    }
    /* the long mud wall either side, broken by crenellations */
    for (var side = -1; side <= 1; side += 2) {
      boxAt(g, 7.0, 2.3, 0.7, mudD, side * 9.6, 1.15, 0.4);
      for (var cr = 0; cr < 4; cr++) {
        boxAt(g, 0.62, 0.5, 0.8, mud, side * (6.6 + cr * 1.9), 2.55, 0.4);
      }
    }
    /* the threshold stone */
    boxAt(g, 5.6, 0.14, 1.4, 0x8d8371, 0, 0.07, 1.4);
    scene.add(g);
    datePalm(GATE.x - 9, GATE.z + 5, 7.4, 0.7, 21.5, 0);
    datePalm(GATE.x + 12, GATE.z + 3, 6.6, -0.4, 24.8, 0);
    datePalm(GATE.x + 9, GATE.z - 6, 7.8, 0.3, 27.1, 0);
    boulderAt(GATE.x - 14, GATE.z - 2, 1.5, 0x36312b, 7.7, 1);
    boulderAt(GATE.x + 15, GATE.z - 9, 1.9, 0x322d27, 9.2, 1);
  })();

  /* --- Madinah: the mosque of adobe and palm trunks, the rooms (HIJ-029) */
  (function masjid() {
    var g = new THREE.Group();
    g.position.set(MADINAH.x, heightAt(MADINAH.x, MADINAH.z), MADINAH.z);
    var wall = lam(0xa89b84), wallD = lam(0x968974), plinth = lam(0x8a7d6a),
        roof = lam(0x8a7455), matC = lam(0x9c8a5e), colm = lam(0x7f6a4c), timber = lam(0x63523a);
    /* the court */
    var court = new THREE.Mesh(new THREE.PlaneGeometry(27, 27), lam(0xcfc0a2));
    court.rotation.x = -Math.PI / 2;
    court.position.y = 0.06;
    court.receiveShadow = true;
    g.add(court);
    /* the enclosing wall, three gates (south, east, west) */
    function wallSeg(w, d, x, z) {
      var m = new THREE.Mesh(new THREE.BoxGeometry(w, 2.9, d), wall);
      m.position.set(x, 1.45, z);
      m.castShadow = true; m.receiveShadow = true;
      g.add(m);
      var p = new THREE.Mesh(new THREE.BoxGeometry(w + 0.24, 0.4, d + 0.24), plinth);
      p.position.set(x, 0.2, z);
      p.castShadow = true; p.receiveShadow = true;
      g.add(p);
      for (var c = 0; c < Math.max(1, Math.round(w / 2.1)); c++) {
        var cw = Math.max(0.1, (w / Math.max(1, Math.round(w / 2.1))) - 0.6);
        var cxp = x - w / 2 + (c + 0.5) * (w / Math.max(1, Math.round(w / 2.1)));
        var cren = new THREE.Mesh(new THREE.BoxGeometry(cw, 0.5, Math.max(0.1, d)), wallD);
        cren.position.set(cxp, 3.14, z);
        cren.castShadow = true;
        g.add(cren);
      }
    }
    wallSeg(9.6, 0.7, -9.4, 13.5); wallSeg(9.6, 0.7, 9.4, 13.5);
    wallSeg(26.5, 0.7, 0, -13.5);
    wallSeg(0.7, 10.0, -13.2, 8.5); wallSeg(0.7, 10.0, -13.2, -8.5);
    wallSeg(0.7, 10.0, 13.2, 8.5); wallSeg(0.7, 10.0, 13.2, -8.5);
    /* the gate frames: timber lintels on the three openings */
    boxAt(g, 6.2, 0.5, 0.9, 0x63523a, 0, 2.95, 13.5);
    boxAt(g, 0.9, 0.5, 7.6, 0x63523a, 13.2, 2.95, 0);
    boxAt(g, 0.9, 0.5, 7.6, 0x63523a, -13.2, 2.95, 0);
    /* the prayer ground: two rows of palm-trunk columns, capitals, a flat roof */
    for (var r = 0; r < 2; r++) {
      for (var c2 = 0; c2 < 6; c2++) {
        var cx = -9.5 + c2 * 3.8, cz = -11.4 + r * 4.6;
        var col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 3.1, 8), colm);
        col.position.set(cx, 1.55, cz);
        col.castShadow = true;
        g.add(col);
        boxAt(g, 1.5, 0.16, 0.34, 0x63523a, cx, 3.02, cz);
        boxAt(g, 0.34, 0.16, 1.5, 0x63523a, cx, 2.86, cz);
      }
    }
    var r1 = new THREE.Mesh(new THREE.BoxGeometry(23.5, 0.26, 10.0), roof);
    r1.position.set(0, 3.24, -9.1);
    r1.castShadow = true; r1.receiveShadow = true;
    g.add(r1);
    var r2 = new THREE.Mesh(new THREE.BoxGeometry(23.9, 0.1, 10.4), matC);
    r2.position.set(0, 3.42, -9.1);
    r2.castShadow = true;
    g.add(r2);
    for (var rb = 0; rb < 8; rb++) {
      boxAt(g, 23.7, 0.06, 0.2, rb % 2 ? 0x8b7a50 : 0x7d6b47, 0, 3.49, -13.85 + rb * 1.34);
    }
    /* the palm beams run out past the eave, and a fringe of fronds hangs */
    for (var b2 = 0; b2 < 9; b2++) {
      var beam = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 24.6, 6), colm);
      beam.rotation.z = Math.PI / 2;
      beam.position.set(0, 3.06, -13.4 + b2 * 1.12);
      beam.castShadow = true;
      g.add(beam);
    }
    for (var fr2 = 0; fr2 < 13; fr2++) {
      var leaf = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.05, 0.5), matC);
      leaf.position.set(-11.4 + fr2 * 1.9, 3.16, -3.7);
      leaf.rotation.x = 0.5;
      leaf.castShadow = true;
      g.add(leaf);
    }
    /* the suffah, the palm minbar, the water jars */
    boxAt(g, 7.6, 0.46, 2.8, 0x9c8a6a, 2.4, 0.23, -12.4);
    boxAt(g, 2.2, 0.5, 1.4, 0x7d684a, -2.8, 0.25, -6.2);
    boxAt(g, 1.7, 0.5, 1.2, 0x8a7455, -2.6, 0.78, -6.5);
    boxAt(g, 1.2, 0.5, 1.0, 0x7d684a, -2.4, 1.3, -6.8);
    boxAt(g, 0.9, 0.16, 0.9, 0x8a7455, -2.3, 1.63, -7.0);
    var well = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 0.9, 0.7, 12), plinth);
    well.position.set(5.4, 0.28, 8.2);
    well.receiveShadow = true;
    g.add(well);
    var wellIn = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.72, 0.1, 12), lam(0x2a2620));
    wellIn.position.set(5.4, 0.62, 8.2);
    g.add(wellIn);
    /* the rooms along the east side */
    for (var i = 0; i < 5; i++) {
      var rz = -10.5 + i * 4.4;
      var cell = new THREE.Mesh(new THREE.BoxGeometry(4.6, 2.6, 4.0), wallD);
      cell.position.set(9.4, 1.3, rz);
      cell.castShadow = true; cell.receiveShadow = true;
      g.add(cell);
      var dr = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.8, 1.0), lam(0x1a140e));
      dr.position.set(7.1, 0.9, rz);
      g.add(dr);
      boxAt(g, 0.3, 0.2, 1.4, 0x63523a, 7.1, 1.85, rz);
      var rf = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.24, 4.4), roof);
      rf.position.set(9.4, 2.72, rz);
      rf.castShadow = true;
      g.add(rf);
      boxAt(g, 5.0, 0.3, 0.18, wall, 9.4, 2.95, rz + 2.15);
      boxAt(g, 5.0, 0.3, 0.18, wall, 9.4, 2.95, rz - 2.15);
      boxAt(g, 0.18, 0.3, 4.0, wall, 11.85, 2.95, rz);
    }
    scene.add(g);
    /* the palms and houses round the city */
    palmGroveAt(-24, -360, 46, 40, MOBILE ? 22 : 34, 1);
    palmGroveAt(44, -368, 40, 34, MOBILE ? 18 : 28, 1);
    palmGroveAt(-6, -300, 26, 26, MOBILE ? 10 : 16, 1);
    datePalm(-2, -322, 8.0, 0.5, 31.2, 0);
    datePalm(32, -330, 7.2, -0.7, 34.6, 0);
    datePalm(-22, -338, 8.4, 0.2, 37.9, 0);
    datePalm(30, -352, 6.8, 0.6, 41.4, 1);
    houseAt(-10, -352, 7.0, 6.4, 3.4, 1.1, 0x9a8d76, 0x7b7162);
    houseAt(42, -344, 7.4, 6.6, 3.6, 2.3, 0x8e8270, 0x736a5b);
    houseAt(-22, -320, 6.2, 5.8, 3.2, 0.5, 0x9b8f79, 0x82786a);
    houseAt(46, -318, 6.6, 6.0, 3.3, 1.8, 0x9d9078, 0x7d7263);
    /* the city beyond the mosque: packed quarters in the palms, not a field
       with one building in it */
    villageAt(MADINAH.x - 6, MADINAH.z - 10, 66, MOBILE ? 30 : 52, 37, function (x, z) {
      if (Math.hypot(x - MADINAH.x, z - MADINAH.z) < 24) return true;
      if (Math.hypot(x - 33, z + 318) < 12) return true;
      return false;
    });
  })();

  /* ============================== the plain, dressed.
     The road crosses a real desert: scrub, dry tufts, pebbles, waymark cairns
     and the odd boulder, so no shot frames an empty sheet. */
  (function dressing() {
    var d = new THREE.Object3D(), i, px, pz, gy;
    var nS = MOBILE ? 340 : 820;
    var bush = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0),
      new THREE.MeshLambertMaterial({ color: 0x6a6247 }), nS);
    var placed = 0;
    for (i = 0; i < nS * 3 && placed < nS; i++) {
      px = -480 + U.hash2(i, 21) * 960;
      pz = -480 + U.hash2(i, 23) * 960;
      if (nearRoad(px, pz).d < 7) continue;
      if (makkahMask(px, pz) > 0.22 || madinahMask(px, pz) > 0.22 || qubaMask(px, pz) > 0.22) continue;
      gy = heightAt(px, pz);
      if (gy < -0.6) continue;
      var sc = 0.24 + U.hash2(i, 27) * 0.55;
      d.position.set(px, gy + sc * 0.28, pz);
      d.rotation.set(0, U.hash2(i, 31) * 6.28, 0);
      d.scale.set(sc * (0.8 + U.hash2(i, 33) * 0.7), sc * 0.55, sc * (0.8 + U.hash2(i, 35) * 0.7));
      d.updateMatrix();
      bush.setMatrixAt(placed++, d.matrix);
    }
    bush.count = placed;
    bush.receiveShadow = true;
    bush.castShadow = true;
    scene.add(bush);

    var nT = MOBILE ? 240 : 560;
    var tuft = new THREE.InstancedMesh(new THREE.ConeGeometry(0.3, 0.24, 5),
      new THREE.MeshLambertMaterial({ color: 0x7d7350 }), nT);
    placed = 0;
    for (i = 0; i < nT * 3 && placed < nT; i++) {
      var s0 = U.hash2(i, 51) * RTOTAL;
      var rp0 = routeAt(s0 / RTOTAL);
      var off0 = (U.hash2(i, 53) - 0.5) * 70;
      px = rp0.x - rp0.tz * off0 + (U.hash2(i, 55) - 0.5) * 8;
      pz = rp0.z + rp0.tx * off0 + (U.hash2(i, 57) - 0.5) * 8;
      if (Math.abs(off0) < 3.4) continue;
      gy = heightAt(px, pz);
      if (gy < -0.4) continue;
      var ts = 0.45 + U.hash2(i, 59) * 0.7;
      d.position.set(px, gy + 0.06 * ts, pz);
      d.rotation.set((U.hash2(i, 61) - 0.5) * 0.16, U.hash2(i, 63) * 6.28, (U.hash2(i, 65) - 0.5) * 0.16);
      d.scale.set(ts, ts, ts);
      d.updateMatrix();
      tuft.setMatrixAt(placed++, d.matrix);
    }
    tuft.count = placed;
    tuft.receiveShadow = true;
    scene.add(tuft);

    var nP = MOBILE ? 320 : 680;
    var peb = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0),
      new THREE.MeshLambertMaterial({ color: 0x9c8a6c }), nP);
    placed = 0;
    for (i = 0; i < nP * 2 && placed < nP; i++) {
      var s1 = U.hash2(i, 41) * RTOTAL;
      var rp1 = routeAt(s1 / RTOTAL);
      var off1 = (U.hash2(i, 43) - 0.5) * 30;
      px = rp1.x - rp1.tz * off1 + (U.hash2(i, 47) - 0.5) * 5;
      pz = rp1.z + rp1.tx * off1 + (U.hash2(i, 49) - 0.5) * 5;
      if (Math.abs(off1) < 3.0) continue;
      var ps = 0.07 + U.hash2(i, 67) * 0.2;
      d.position.set(px, heightAt(px, pz) + ps * 0.3, pz);
      d.rotation.set(U.hash2(i, 69) * 3, U.hash2(i, 71) * 3, U.hash2(i, 73) * 3);
      d.scale.set(ps, ps * 0.55, ps);
      d.updateMatrix();
      peb.setMatrixAt(placed++, d.matrix);
    }
    peb.count = placed;
    peb.castShadow = true;
    peb.receiveShadow = true;
    scene.add(peb);

    /* the waymark cairns: a stone heap and a leaning slab either side of the road */
    var nC = Math.max(8, Math.round(RTOTAL / 56));
    for (var c = 0; c < nC; c++) {
      var s2 = (c + 0.5) * (RTOTAL / nC);
      var rp2 = routeAt(s2 / RTOTAL);
      var side = c % 2 ? 1 : -1;
      var cx2 = rp2.x - rp2.tz * 5.6 * side, cz2 = rp2.z + rp2.tx * 5.6 * side;
      var g2 = new THREE.Group();
      g2.position.set(cx2, heightAt(cx2, cz2), cz2);
      var nSt = 2 + (c % 3);
      for (var st2 = 0; st2 < nSt; st2++) {
        var ss = 0.44 - st2 * 0.1;
        var stn = new THREE.Mesh(new THREE.IcosahedronGeometry(ss, 0), lam(st2 % 2 ? 0x6f6554 : 0x7e7361));
        stn.position.set((U.hash2(c, st2) - 0.5) * 0.14, 0.1 + st2 * 0.25, (U.hash2(st2, c) - 0.5) * 0.14);
        stn.rotation.y = U.hash2(c, st2 + 5) * 3;
        stn.castShadow = true;
        g2.add(stn);
      }
      var slab = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.95, 0.13), lam(0x776c59));
      slab.position.set(0.44 * side, 0.46, 0);
      slab.rotation.z = 0.2 * side;
      slab.rotation.y = U.hash2(c, 9) * 3;
      slab.castShadow = true;
      g2.add(slab);
      scene.add(g2);
    }

    /* boulders and thorn trees spread over the plain, clear of the sets */
    var spotsB = [[-96, 196, 1.5], [-40, 236, 1.1], [10, 168, 1.7], [-118, 96, 1.3],
      [-150, -40, 1.6], [-60, -120, 1.2], [40, -190, 1.4], [-210, 200, 1.9],
      [96, 260, 1.3], [-300, 120, 1.5], [-320, -140, 1.2], [120, -330, 1.4]];
    for (var b = 0; b < spotsB.length; b++) {
      if (MOBILE && b % 2) continue;
      boulderAt(spotsB[b][0], spotsB[b][1], spotsB[b][2], b % 3 ? 0x746751 : 0x685c48, b * 3.7 + 1, 1);
    }
    acaciaAt(-30, 210, 1.15, 2.2);
    acaciaAt(-140, 60, 1.35, 5.5);
    acaciaAt(-236, -80, 1.2, 8.1);
    acaciaAt(24, -216, 1.05, 11.4);
    acaciaAt(120, -286, 1.25, 14.9);
    acaciaAt(-250, 8, 1.1, 17.2);
  })();

  /* ============================== the camels (unridden, laden) */
  var CAMELS = [];
  function camelUnit(x, z, ry, opts) {
    opts = opts || {};
    var c = heroCamel({ laden: !opts.plain, kneel: !!opts.kneel, animated: !!opts.animated });
    c.holder.userData.dynamicRoot = true;
    c.baseY = heightAt(x, z);
    c.holder.position.set(x, c.baseY, z);
    c.holder.rotation.y = ry;
    c.x = x; c.z = z; c.ry = ry;
    c.bob = U.hash2(x * 0.31, z * 0.17) * 6.28;
    scene.add(c.holder);
    CAMELS.push(c);
    return c;
  }
  var PAIR_A = camelUnit(CAMEL0.x, CAMEL0.z, 0.55, { animated: true });
  var PAIR_B = camelUnit(CAMEL1.x, CAMEL1.z, 0.58, { animated: true });
  var TRUST_C = camelUnit(50, -255, Math.PI / 2 + 0.2, { animated: true });
  var GATE_C = camelUnit(GATE.x, GATE.z + 2.2, 0.02, { kneel: true });
  var HOUSE_A = camelUnit(6, -306, Math.PI / 2 + 0.1, { animated: true });
  var HOUSE_B = camelUnit(11, -309, Math.PI / 2 - 0.06, { animated: true });
  /* the pair is re-homed each phase; the trust camel, the gate camel and the
     household's pair have fixed roles */
  var PAIR = [PAIR_A, PAIR_B];

  /* ============================== the crowds */
  function block(x, z) {
    var g = new THREE.Group();
    /* every crowd stands on the shelf it belongs to, Qubāʾ and Madīnah included */
    g.position.set(x, heightAt(x, z), z);
    g.userData.dynamicRoot = true;
    scene.add(g);
    return g;
  }
  /* static-block crowds: the engine anchors squads relative to the block's
     build-time position, which for pre-positioned blocks puts men at the
     origin. Re-base lx/lz to block-local so anchors land on the block. */
  function fixStaticCrowd(M) {
    M.sq.forEach(function (s) {
      var a = M.blocks[s.block].group.position;
      s.lx += a.x; s.lz += a.z;
    });
    return M;
  }
  var watchBlock = block(WATCH.x, WATCH.z);
  var watchMass = fixStaticCrowd(ENGINE.crowd.build({
    side: 1, count: 12, cols: 2, dxS: 2.6, dzS: 0, z0: 0, h: 1.9,
    blocks: [{ group: watchBlock }], scene: scene, flipFront: true, unarmed: true
  }));
  var qubaBlock = block(46, -252);
  var qubaMass = fixStaticCrowd(ENGINE.crowd.build({
    side: 0, count: 14, cols: 2, dxS: 2.4, dzS: 0, z0: 0, h: 1.9,
    blocks: [{ group: qubaBlock }], scene: scene, flipFront: true, unarmed: true
  }));
  /* the Anṣār line the last of the lane: two files bracketing the way in,
     so the gate and the camel are framed by people, not by empty sand */
  var escortL = block(28, -309);
  var escortR = block(44, -309);
  var escortMass = fixStaticCrowd(ENGINE.crowd.build({
    side: 0, count: MOBILE ? 40 : 64, cols: 6, dxS: 1.65, dzS: 1.6, z0: 0, h: 2.0,
    blocks: [{ group: escortL }, { group: escortR }], scene: scene, flipFront: true
  }));
  /* the people of Madīnah wait on either side of the gate */
  var welcomeL = block(8, -318);
  var welcomeR = block(26, -318);
  var welcomeMass = fixStaticCrowd(ENGINE.crowd.build({
    side: 0, count: MOBILE ? 56 : 90, cols: 6, dxS: 1.9, dzS: 1.9, z0: 0, h: 1.9,
    blocks: [{ group: welcomeL }, { group: welcomeR }], scene: scene, flipFront: true, unarmed: true
  }));
  var burBlock = block(LANCE.x + 4, LANCE.z - 7);
  var burMass = fixStaticCrowd(ENGINE.crowd.build({
    side: 0, count: 18, cols: 3, dxS: 1.9, dzS: 1.7, z0: 0, h: 2.2,
    blocks: [{ group: burBlock }], scene: scene, flipFront: true
  }));

  function setMassVisible(M, on) {
    var keys = ['men', 'legsL', 'legsR', 'spears', 'arms', 'swords', 'shields', 'rims', 'helms', 'guards'];
    for (var i = 0; i < keys.length; i++) if (M[keys[i]]) M[keys[i]].visible = on;
    /* when FIGURE_CROWD is present the rendered crowd is a set of InstancedMeshes
       held in figBatches; those must follow the same phase gate. */
    if (M.figBatches) {
      Object.keys(M.figBatches).forEach(function (k) {
        var list = M.figBatches[k];
        if (Array.isArray(list)) list.forEach(function (im) { im.visible = on; });
      });
    }
  }
  function setMassKit(M, kit) {
    var keys = ['spears', 'swords', 'shields', 'rims', 'helms'];
    for (var i = 0; i < keys.length; i++) if (M[keys[i]]) M[keys[i]].visible = !!kit[keys[i]];
  }
  setMassVisible(watchMass, false);
  setMassVisible(qubaMass, false);
  setMassVisible(escortMass, false);
  setMassVisible(welcomeMass, false);
  setMassVisible(burMass, false);

  /* the search below Thawr: eight riders, no faces (HIJ-013) */
  var searchers = ENGINE.cavalry.build(props, cast, { n: 8, cols: 4, dx: 2.6, dz: 2.8, dark: true, scene: scene });
  searchers.group.visible = false;

  /* ============================== dust */
  var DOT = (function () {
    var c = document.createElement('canvas');
    c.width = c.height = 32;
    var g = c.getContext('2d');
    var gr = g.createRadialGradient(16, 16, 1, 16, 16, 15);
    gr.addColorStop(0, 'rgba(255,255,255,0.85)');
    gr.addColorStop(0.5, 'rgba(255,255,255,0.3)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
    return new THREE.CanvasTexture(c);
  })();
  function dustCloud(x, z, n, spread, size, col, op) {
    var geo = new THREE.BufferGeometry();
    var pos = new Float32Array(n * 3);
    var base = new Float32Array(n * 3);
    var gy = heightAt(x, z);
    for (var i = 0; i < n; i++) {
      var a = SCENE_CRAFT_RANDOM() * 6.283, r = Math.sqrt(SCENE_CRAFT_RANDOM()) * spread;
      var px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r, py = gy + 0.25 + SCENE_CRAFT_RANDOM() * 1.5;
      pos[i * 3] = px; pos[i * 3 + 1] = py; pos[i * 3 + 2] = pz;
      base[i * 3] = px; base[i * 3 + 1] = py; base[i * 3 + 2] = pz;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    var pts = new THREE.Points(geo, new THREE.PointsMaterial({
      color: col || 0xd8c6a8, size: size || 1.1, map: DOT, transparent: true, opacity: op === undefined ? 0.3 : op, depthWrite: false
    }));
    scene.add(pts);
    return {
      pts: pts, x: x, z: z, n: n, spread: spread,
      update: function (dt, drift) {
        var p = pts.geometry.attributes.position;
        for (var k = 0; k < n; k++) {
          var yy = p.getY(k) + dt * 0.28;
          if (yy > gy + 3.2) yy = gy + 0.2 + SCENE_CRAFT_RANDOM() * 0.5;
          p.setY(k, yy);
          p.setX(k, p.getX(k) + dt * drift * 0.6 + Math.sin(yy * 3 + k) * 0.004);
        }
        p.needsUpdate = true;
      }
    };
  }
  var dustLane = dustCloud(222, 330, MOBILE ? 26 : 44, 5.0, 0.9, 0xcdbb9d, 0.24);
  var dustCrest = dustCloud(CREST.x, CREST.z, MOBILE ? 34 : 60, 3.4, 1.5, 0xbfae90, 0.32);
  var dustLine = [
    dustCloud(-158, 236, MOBILE ? 20 : 34, 6.0, 2.6, 0xc9b99c, 0.42),
    dustCloud(-182, 246, MOBILE ? 20 : 34, 6.5, 2.7, 0xc9b99c, 0.40),
    dustCloud(-206, 234, MOBILE ? 20 : 34, 5.6, 2.5, 0xc9b99c, 0.38)
  ];
  var dustRoad = dustCloud(0, 0, MOBILE ? 22 : 36, 3.0, 0.9, 0xcdbb9d, 0.2);
  dustLane.pts.visible = false;
  dustCrest.pts.visible = false;
  dustRoad.pts.visible = false;
  for (var dl = 0; dl < dustLine.length; dl++) dustLine[dl].pts.visible = false;

  /* the smoke of the tent fire */
  var particles = ENGINE.particles(ctx, heightAt, {
    dustBounds: { x0: -280, xs: 540, z0: -360, zs: 740 },
    dustColor: 0xd2c0a2, dustSize: MOBILE ? 2.2 : 2.8
  });
  particles.smoke.add(TENT.x + 3.4, TENT.z - 2.4);
  var tentSmoke = particles.smoke.list[particles.smoke.list.length - 1];
  tentSmoke.pts.visible = false;

  /* ============================== labels */
  function mkLabel(txt, cls) { return ENGINE.labels.mkLabel(labelBox, txt, cls); }
  var LAND = [
    { w: [MAKKAH.x, 44, MAKKAH.z], t: 'Makkah · the lane', e: 'HIJ-005', k: 'title', cls: 'is-land-name', ph: [0] },
    { w: [MAKKAH.x, 13.6, MAKKAH.z], t: 'the Kaʿbah', e: 'HIJ-006', k: 'kaaba', cls: 'is-land-name', ph: [0] },
    { w: [ABU.x, 8.4, Z_OF(ABU)], t: 'the house of Abū Bakr (RA)', e: 'HIJ-007', k: 'house', cls: 'is-land-name', ph: [0] },
    { w: [THAWR.x, 8, THAWR.z], t: 'Jabal Thawr', e: 'HIJ-010', k: 'thawr', cls: 'is-land-name is-far', ph: [1] },
    { w: [CAVE.x, 12, CAVE.z - 2], t: 'the cave · empty', e: 'HIJ-014', k: 'caveL', cls: 'is-land-name', ph: [1] },
    { w: [172, 7, 350], t: 'the plain below Thawr', e: 'HIJ-013', k: 'plain', cls: 'is-land', ph: [1] },
    { w: [NOON.x - 0.6, 4.6, NOON.z + 1.2], t: 'the noon rock', e: 'HIJ-016', k: 'rock', cls: 'is-land-name', ph: [2], tRange: [0.02, 0.46] },
    { w: [-180, 10, 240], t: 'the pursuers · a dust line', e: 'HIJ-016', k: 'pursuit', cls: 'is-land is-far', ph: [2] },
    { w: [CREST.x - 26, 10, CREST.z + 16], t: 'the road to the sea', e: 'HIJ-015', k: 'crest', cls: 'is-land-name', ph: [3] },
    { w: [TENT.x, 5, TENT.z], t: 'Umm Maʿbad’s tent', e: 'HIJ-019', k: 'tent', cls: 'is-land-name', ph: [4] },
    { w: [-330, 9, 30], t: 'the sea-shore', e: 'HIJ-015', k: 'sea', cls: 'is-land-name is-far', ph: [2, 4] },
    { w: [QUBA.x, 6, QUBA.z], t: 'Qubāʾ · the palm village', e: 'HIJ-022', k: 'quba', cls: 'is-land-name', ph: [5] },
    { w: [HARRA.x, 16, HARRA.z], t: 'al-Ḥarrah · the black field', e: 'HIJ-002', k: 'harra', cls: 'is-land-name is-far', ph: [6] },
    { w: [GATE.x, 6, GATE.z], t: 'the gate of Abū Ayyūb (RA)', e: 'HIJ-027', k: 'gate', cls: 'is-land-name', ph: [6] },
    { w: [MADINAH.x - 10, 7, MADINAH.z - 10], t: 'Madīnah · the city', e: 'HIJ-032', k: 'city', cls: 'is-land-name', ph: [7] },
    { w: [MADINAH.x, 5, MADINAH.z], t: 'the mosque · adobe and palm trunks', e: 'HIJ-029', k: 'mosque', cls: 'is-land-name', ph: [7] },
    { w: [MADINAH.x - 14, 6, MADINAH.z + 2], t: 'the household · at dusk', e: 'HIJ-030', k: 'household', cls: 'is-land-name', ph: [7], tRange: [0.44, 0.99] },
    { w: [MADINAH.x + 24, 5, MADINAH.z - 1], t: 'the rooms', e: 'HIJ-029', k: 'rooms', cls: 'is-land-name', ph: [7] }
  ];
  function Z_OF(p) { return p.z; }
  var LANDL = LAND.map(function (l) {
    var node = mkLabel(l.t, l.cls);
    /* the authored height is a height above the ground, not above the datum:
       every anchor now rides the rebuilt relief */
    var y = heightAt(l.w[0], l.w[2]) + l.w[1];
    return { el: node, v: new THREE.Vector3(l.w[0], y, l.w[2]), k: l.k, ph: l.ph, tRange: l.tRange };
  });

  var UNIT_DEFS = [
    { u: PAIR_A.holder, side: 0, labelY: 3.6, priority: 6, ph: [2, 4, 5], labelAlways: true, k: 'pair' },
    { u: watchBlock, side: 1, labelY: 3.4, priority: 5, ph: [0], labelAlways: true, k: 'watchers' },
    { u: searchers.group, side: 1, labelY: 4.6, priority: 5, ph: [1], labelAlways: true, k: 'searchers' },
    { u: escortMass.blocks[0].group, side: 0, labelY: 5.4, priority: 5, ph: [6], labelAlways: true, k: 'escort' },
    { u: welcomeMass.blocks[0].group, side: 0, labelY: 4.6, priority: 4, ph: [7], labelAlways: true, k: 'welcome' },
    { u: lanceGroup, side: 0, labelY: 5.0, priority: 5, ph: [4], labelAlways: true, k: 'bur' },
    { u: caravanHolder, side: 0, labelY: 4.4, priority: 4, ph: [4], tRange: [0.74, 0.99], labelAlways: true, k: 'caravan' },
    { u: TRUST_C.holder, side: 0, labelY: 3.8, priority: 4, ph: [5], tRange: [0.70, 0.99], labelAlways: true, k: 'trust' },
    { u: GATE_C.holder, side: 0, labelY: 3.8, priority: 5, ph: [6], labelAlways: true, k: 'gateCamel' },
    { u: HOUSE_A.holder, side: 0, labelY: 3.8, priority: 4, ph: [7], tRange: [0.46, 0.99], labelAlways: true, k: 'household' }
  ];
  var ULABS = UNIT_DEFS.map(function (d) {
    var u = {
      k: d.k, label: d.u.label || '', group: d.u,
      labelY: d.labelY, priority: d.priority, event: true, labelAlways: !!d.labelAlways
    };
    if (d.ph) u.ph = d.ph;
    if (d.tRange) u.tRange = d.tRange;
    var node = mkLabel('', (d.side ? '' : 'is-side') + ' is-event');
    return { el: node, u: u, k: d.k };
  });

  var EVENT_MARKS = [
    /* the lane */
    { key: 'evPlot', label: '8:30 · “they were plotting and Allah was planning”', e: 'HIJ-006', x: 219, y: 15, z: 320, ph: [0], tRange: [0.04, 0.26], priority: 5 },
    { key: 'evPermission', label: '“I have been given permission to migrate”', e: 'HIJ-007', x: 217, y: 11, z: 326, ph: [0], tRange: [0.24, 0.44], priority: 5 },
    { key: 'evCamels', label: 'the two she-camels wait · fed four months', e: 'HIJ-003', x: 223, y: 7, z: 324, ph: [0], tRange: [0.42, 0.60], priority: 4 },
    { key: 'evBelt', label: 'Asmāʾ (RA) · the bag and the two belts', e: 'HIJ-008', x: 216, y: 6, z: 328, ph: [0], tRange: [0.58, 0.74], priority: 5 },
    { key: 'evDust', label: '36:9 · dust at the threshold', e: 'HIJ-009', x: 224, y: 6, z: 334, ph: [0], tRange: [0.72, 0.86], priority: 5 },
    { key: 'evSouth', label: 'the road south · the least expected', e: 'HIJ-010', x: 228, y: 12, z: 346, ph: [0], tRange: [0.84, 0.99], priority: 4 },
    /* Thawr */
    { key: 'evThawr', label: 'five miles to Thawr · the cave', e: 'HIJ-010', x: 158, y: 15, z: 364, ph: [1], tRange: [0.03, 0.22], priority: 5 },
    { key: 'evNights', label: 'three nights in the cave', e: 'HIJ-011', x: 148, y: 14, z: 380, ph: [1], tRange: [0.20, 0.38], priority: 5 },
    { key: 'evGoats', label: 'the milch sheep · brought after nightfall', e: 'HIJ-011', x: 124, y: 6, z: 352, ph: [1], tRange: [0.36, 0.52], priority: 4 },
    { key: 'ev940', label: '9:40 · “indeed Allah is with us”', e: 'HIJ-012', x: 148, y: 20, z: 378, ph: [1], tRange: [0.50, 0.70], priority: 5 },
    { key: 'evTwo', label: '“Two, and Allah is the Third of us”', e: 'HIJ-012', x: 152, y: 16, z: 382, ph: [1], tRange: [0.68, 0.84], priority: 5 },
    { key: 'evSearch', label: 'the searchers pass below · reported', e: 'HIJ-013', x: 186, y: 11, z: 356, ph: [1], tRange: [0.82, 0.99], priority: 5 },
    /* the road */
    { key: 'evNoon', label: 'the noon halt · the cloak and the milk', e: 'HIJ-016', x: NOON.x + 2.4, y: 3.2, z: NOON.z - 2.0, ph: [2], tRange: [0.05, 0.24], priority: 5 },
    { key: 'evWay', label: '“this man shows me the Way”', e: 'HIJ-017', x: NOON.x + 3.6, y: 3.6, z: NOON.z + 3.6, ph: [2], tRange: [0.24, 0.44], priority: 5 },
    { key: 'evDustLine', label: 'the pursuers · a dust line to the south', e: 'HIJ-016', x: -178, y: 10, z: 226, ph: [2], tRange: [0.76, 0.96], priority: 4 },
    { key: 'evShore', label: 'the sea-shore · ways hardly trodden', e: 'HIJ-015', x: -212, y: 14, z: 112, ph: [2], tRange: [0.60, 0.82], priority: 5 },
    { key: 'evGuide', label: 'the guide · ʿAbdullāh ibn Urayqiṭ', e: 'HIJ-011', x: -206, y: 9, z: 124, ph: [2], tRange: [0.80, 0.99], priority: 4 },
    /* Suraqah */
    { key: 'evSuraqah', label: 'Surāqah (RA) · the pursuer', e: 'HIJ-018', x: CREST.x, y: 2.8, z: CREST.z, ph: [3], tRange: [0.04, 0.28], priority: 5 },
    /* the slip marks the crest; it appears only once the horse is actually at
       it, so it never hovers over empty dune ahead of the rider */
    { key: 'evSink', label: 'the horse sinks to its chest', e: 'HIJ-018', x: CREST.x, y: 2.1, z: CREST.z + 2, ph: [3], tRange: [0.44, 0.50], priority: 5 },
    { key: 'evAsk', label: 'he asks for safety · and is forgiven', e: 'HIJ-018', x: CREST.x + 2, y: 2.7, z: CREST.z - 2, ph: [3], tRange: [0.48, 0.70], priority: 5 },
    { key: 'evScreen', label: 'he turns back · and screens them', e: 'HIJ-018', x: CREST.x + 6, y: 2.7, z: CREST.z + 4, ph: [3], tRange: [0.68, 0.97], priority: 5 },
    /* the tent */
    { key: 'evTent', label: 'the milk at Umm Maʿbad’s tent', e: 'HIJ-019', x: TENT.x, y: 8, z: TENT.z, ph: [4], tRange: [0.03, 0.24], priority: 5 },
    { key: 'evVessel', label: 'the goat gives milk · a full vessel left', e: 'HIJ-019', x: TENT.x + 3, y: 5, z: TENT.z + 1, ph: [4], tRange: [0.22, 0.42], priority: 5 },
    { key: 'evCaravan', label: 'az-Zubayr (RA) · the caravan from Syria', e: 'HIJ-021', x: CARAVAN.x, y: 10, z: CARAVAN.z, ph: [4], tRange: [0.40, 0.60], priority: 5 },
    { key: 'evCloths', label: 'two white garments', e: 'HIJ-021', x: CARAVAN.x, y: 6, z: CARAVAN.z - 2, ph: [4], tRange: [0.58, 0.72], priority: 4 },
    { key: 'evLance', label: 'Abū Buraydah (RA) · the turban on the lance', e: 'HIJ-020', x: LANCE.x, y: 10, z: LANCE.z, ph: [4], tRange: [0.70, 0.86], priority: 5 },
    { key: 'evSeventy', label: 'seventy of his men embrace Islam · reported', e: 'HIJ-020', x: LANCE.x + 4, y: 8, z: LANCE.z - 6, ph: [4], tRange: [0.84, 0.99], priority: 5 },
    /* Quba' */
    { key: 'evQuba', label: 'Qubāʾ · the palm village', e: 'HIJ-022', x: QUBA.x, y: 7, z: QUBA.z, ph: [5], tRange: [0.03, 0.20], priority: 5 },
    { key: 'evMonth', label: 'Rabīʿ al-Awwal · 1 AH', e: 'HIJ-031', x: QUBA.x, y: 8, z: QUBA.z, ph: [5], tRange: [0.18, 0.36], priority: 5 },
    { key: 'evVerseQ', label: '9:108 · “a mosque founded from the first day”', e: 'HIJ-023', x: QUBA.x, y: 4, z: QUBA.z - 4, ph: [5], tRange: [0.34, 0.54], priority: 5 },
    { key: 'evTrusts', label: 'ʿAlī (RA) · the trusts returned, then Qubāʾ', e: 'HIJ-024', x: 48, y: 4, z: -250, ph: [5], tRange: [0.52, 0.68], priority: 5 },
    { key: 'evBirth', label: 'ʿAbdullāh ibn az-Zubayr (RA) is born · the first child', e: 'HIJ-025', x: HOUSEQ.x, y: 4, z: HOUSEQ.z + 2, ph: [5], tRange: [0.66, 0.82], priority: 5 },
    { key: 'evFourDays', label: 'four days at Qubāʾ', e: 'HIJ-022', x: QUBA.x, y: 5, z: QUBA.z + 6, ph: [5], tRange: [0.80, 0.99], priority: 4 },
    /* the entry */
    { key: 'evAnsar', label: 'the Anṣār come out near al-Ḥarrah · with their arms', e: 'HIJ-026', x: 44, y: 5, z: -296, ph: [6], tRange: [0.03, 0.24], priority: 5 },
    { key: 'evWelcome', label: '“Allah’s Prophet has come!”', e: 'HIJ-026', x: 30, y: 4, z: -302, ph: [6], tRange: [0.22, 0.40], priority: 5 },
    { key: 'evFriday', label: 'the Friday prayer in the vale of Banū Salīm · reported', e: 'HIJ-028', x: 22, y: 4, z: -310, ph: [6], tRange: [0.38, 0.56], priority: 4 },
    { key: 'evKneel', label: 'the camel kneels at the site of the mosque', e: 'HIJ-027', x: GATE.x, y: 4, z: GATE.z + 2, ph: [6], tRange: [0.54, 0.74], priority: 5 },
    { key: 'evAyyub', label: 'alighted at the house of Abū Ayyūb (RA)', e: 'HIJ-027', x: GATE.x, y: 6, z: GATE.z - 4, ph: [6], tRange: [0.72, 0.97], priority: 5 },
    /* Madinah */
    { key: 'evBuild', label: 'the mosque of adobe · the roof on palm trunks', e: 'HIJ-029', x: MADINAH.x, y: 8, z: MADINAH.z, ph: [7], tRange: [0.03, 0.24], priority: 5 },
    { key: 'evRooms', label: 'the rooms along the east', e: 'HIJ-029', x: MADINAH.x + 10, y: 4, z: MADINAH.z, ph: [7], tRange: [0.22, 0.40], priority: 4 },
    { key: 'evHousehold', label: 'the household’s camels arrive at dusk', e: 'HIJ-030', x: 10, y: 4, z: -310, ph: [7], tRange: [0.46, 0.68], priority: 5 },
    { key: 'evLove', label: '“make us love Madīnah as we loved Makkah”', e: 'HIJ-030', x: MADINAH.x, y: 4, z: MADINAH.z + 8, ph: [7], tRange: [0.66, 0.82], priority: 5 },
    { key: 'evEpoch', label: 'the Hijrah becomes the calendar · 1 AH', e: 'HIJ-032', x: MADINAH.x, y: 17, z: MADINAH.z, ph: [7], tRange: [0.80, 0.93], priority: 5 },
    { key: 'ev599', label: '59:9 · the Anṣār prefer them over themselves', e: 'HIJ-032', x: MADINAH.x, y: 23, z: MADINAH.z + 4, ph: [7], tRange: [0.91, 1.0], priority: 5 }
  ];
  EVENT_MARKS.forEach(function (m) {
    var g = new THREE.Group();
    g.position.set(m.x, heightAt(m.x, m.z), m.z);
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
      title: 'Makkah · the lane', kaaba: 'the Kaʿbah', house: 'the house of Abū Bakr (RA)',
      thawr: 'Jabal Thawr', caveL: 'the cave · empty', plain: 'the plain below Thawr',
      rock: 'the noon rock', pursuit: 'the pursuers · a dust line', crest: 'the road to the sea',
      tent: 'Umm Maʿbad’s tent', sea: 'the sea-shore',
      quba: 'Qubāʾ · the palm village', harra: 'al-Ḥarrah · the black field',
      gate: 'the gate of Abū Ayyūb (RA)', city: 'Madīnah · the city',
      mosque: 'the mosque · adobe and palm trunks', rooms: 'the rooms',
      pair: 'the two she-camels · unridden, laden', watchers: 'the watchers',
      searchers: 'the searchers · reported', escort: 'the escort of the Anṣār',
      welcome: 'the people of Madīnah', bur: 'Abū Buraydah (RA) · the turbaned lance',
      caravan: 'az-Zubayr (RA) · the caravan', trust: 'ʿAlī (RA) · the trusts',
      gateCamel: 'the camel at the gate', household: 'the household · at dusk',
      evPlot: '8:30 · “they were plotting and Allah was planning”',
      evPermission: '“I have been given permission to migrate”',
      evCamels: 'the two she-camels wait · fed four months',
      evBelt: 'Asmāʾ (RA) · the bag and the two belts',
      evDust: '36:9 · dust at the threshold',
      evSouth: 'the road south · the least expected',
      evThawr: 'five miles to Thawr · the cave',
      evNights: 'three nights in the cave',
      evGoats: 'the milch sheep · brought after nightfall',
      ev940: '9:40 · “indeed Allah is with us”',
      evTwo: '“Two, and Allah is the Third of us”',
      evSearch: 'the searchers pass below · reported',
      evNoon: 'the noon halt · the cloak and the milk',
      evWay: '“this man shows me the Way”',
      evDustLine: 'the pursuers · a dust line to the south',
      evShore: 'the sea-shore · ways hardly trodden',
      evGuide: 'the guide · ʿAbdullāh ibn Urayqiṭ',
      evSuraqah: 'Surāqah (RA) · the pursuer',
      evSink: 'the horse sinks to its chest',
      evAsk: 'he asks for safety · and is forgiven',
      evScreen: 'he turns back · and screens them',
      evTent: 'the milk at Umm Maʿbad’s tent',
      evVessel: 'the goat gives milk · a full vessel left',
      evCaravan: 'az-Zubayr (RA) · the caravan from Syria',
      evCloths: 'two white garments',
      evLance: 'Abū Buraydah (RA) · the turban on the lance',
      evSeventy: 'seventy of his men embrace Islam · reported',
      evQuba: 'Qubāʾ · the palm village',
      evMonth: 'Rabīʿ al-Awwal · 1 AH',
      evVerseQ: '9:108 · “a mosque founded from the first day”',
      evTrusts: 'ʿAlī (RA) · the trusts returned, then Qubāʾ',
      evBirth: 'ʿAbdullāh ibn az-Zubayr (RA) is born · the first child',
      evFourDays: 'four days at Qubāʾ',
      evAnsar: 'the Anṣār come out near al-Ḥarrah · with their arms',
      evWelcome: '“Allah’s Prophet has come!”',
      evFriday: 'the Friday prayer in the vale of Banū Salīm · reported',
      evKneel: 'the camel kneels at the site of the mosque',
      evAyyub: 'alighted at the house of Abū Ayyūb (RA)',
      evBuild: 'the mosque of adobe · the roof on palm trunks',
      evRooms: 'the rooms along the east',
      evHousehold: 'the household’s camels arrive at dusk',
      evLove: '“make us love Madīnah as we loved Makkah”',
      evEpoch: 'the Hijrah becomes the calendar · 1 AH',
      ev599: '59:9 · the Anṣār prefer them over themselves',
      map_makkah: 'Makkah · the lane', map_thawr: 'Jabal Thawr · the cave',
      map_noon: 'the noon halt', map_suraqah: 'the crest · Surāqah',
      map_tent: 'Umm Maʿbad’s tent', map_quba: 'Qubāʾ',
      map_gate: 'the gate of Abū Ayyūb (RA)', map_madinah: 'Madīnah'
    },
    ur: {
      title: 'مکہ · گلی', kaaba: 'کعبہ', house: 'ابو بکر رضی اللہ عنہ کا گھر',
      thawr: 'جبل ثور', caveL: 'غار · خالی', plain: 'ثور کے نیچے میدان',
      rock: 'دوپہر کی چٹان', pursuit: 'تعاقب کرنے والے · گرد کی لکیر', crest: 'سمندر کا راستہ',
      tent: 'ام معبد کا خیمہ', sea: 'سمندر کا کنارہ',
      quba: 'قباء · کھجوروں کا گاؤں', harra: 'حرہ · سیاہ میدان',
      gate: 'ابو ایوب رضی اللہ عنہ کا دروازہ', city: 'مدینہ · شہر',
      mosque: 'مسجد · کچی اینٹ اور کھجور کے تنے', rooms: 'حجرے',
      pair: 'دو اونٹنیاں · بغیر سوار، لدی', watchers: 'گلی میں منتظر',
      searchers: 'تلاش کرنے والے · روایت میں ہے', escort: 'انصار کا استقبال',
      welcome: 'اہل مدینہ', bur: 'ابو بریدہ رضی اللہ عنہ · عمامہ نیزے پر',
      caravan: 'زبیر رضی اللہ عنہ · قافلہ', trust: 'علی رضی اللہ عنہ · امانتیں',
      gateCamel: 'دروازے پر اونٹ', household: 'گھر والے · شام کو',
      evPlot: '۸:۳۰ · ”وہ تدبیر کر رہے تھے اور اللہ تدبیر فرما رہا تھا“',
      evPermission: '”مجھے ہجرت کی اجازت دی گئی ہے“',
      evCamels: 'دو اونٹنیاں منتظر · چار ماہ سے تیار',
      evBelt: 'اسماء رضی اللہ عنہا · تھیلا اور دو پیٹیاں',
      evDust: '۳۶:۹ · دہلیز پر گرد',
      evSouth: 'جنوب کا راستہ · سب سے کم سوچا گیا',
      evThawr: 'ثور پانچ میل · غار',
      evNights: 'غار میں تین راتیں',
      evGoats: 'دودھ دینے والی بکری · رات کے بعد لائی گئی',
      ev940: '۹:۴۰ · ”یقیناً اللہ ہمارے ساتھ ہے“',
      evTwo: '”دو، اور اللہ تیسرا ہے“',
      evSearch: 'تلاش کرنے والے نیچے سے گزرے · روایت میں ہے',
      evNoon: 'دوپہر کا پڑاؤ · چادر اور دودھ',
      evWay: '”یہ شخص مجھے راستہ دکھاتا ہے“',
      evDustLine: 'تعاقب کرنے والے · جنوب میں گرد کی لکیر',
      evShore: 'سمندر کا کنارہ · کم چلے راستے',
      evGuide: 'راہنما · عبداللہ بن اریقط',
      evSuraqah: 'سراقہ رضی اللہ عنہ · تعاقب کرنے والا',
      evSink: 'گھوڑا سینے تک دھنس گیا',
      evAsk: 'اس نے سلامتی مانگی · اور معاف کیا گیا',
      evScreen: 'وہ لوٹ گیا · اور انہیں چھپا دیا',
      evTent: 'ام معبد کے خیمے پر دودھ',
      evVessel: 'بکری نے دودھ دیا · بھرا برتن چھوڑا',
      evCaravan: 'زبیر رضی اللہ عنہ · شام سے قافلہ',
      evCloths: 'دو سفید کپڑے',
      evLance: 'ابو بریدہ رضی اللہ عنہ · نیزے پر عمامہ',
      evSeventy: 'ان کے ستر آدمی مسلمان ہوئے · روایت میں ہے',
      evQuba: 'قباء · کھجوروں کا گاؤں',
      evMonth: 'ربیع الاول · ۱ ہجری',
      evVerseQ: '۹:۱۰۸ · ”پہلے دن سے تقویٰ پر قائم مسجد“',
      evTrusts: 'علی رضی اللہ عنہ · امانتیں لوٹا کر قباء',
      evBirth: 'عبداللہ بن زبیر رضی اللہ عنہ کی پیدائش · پہلا بچہ',
      evFourDays: 'قباء میں چار دن',
      evAnsar: 'انصار حرہ کے قریب آئے · ہتھیار ساتھ',
      evWelcome: '”اللہ کے نبی آ گئے!“',
      evFriday: 'بنو سالم کی وادی میں جمعہ · روایت میں ہے',
      evKneel: 'اونٹ مسجد کی جگہ پر بیٹھا',
      evAyyub: 'ابو ایوب رضی اللہ عنہ کے گھر اترے',
      evBuild: 'مسجد کچی اینٹوں کی · چھت کھجور کے تنوں پر',
      evRooms: 'مشرق کی طرف حجرے',
      evHousehold: 'گھر والوں کے اونٹ شام کو آئے',
      evLove: '”مدینہ کو مکہ سے زیادہ محبوب کر دے“',
      evEpoch: 'ہجرت سے تاریخ کا آغاز · ۱ ہجری',
      ev599: '۵۹:۹ · انصار انہیں اپنے اوپر ترجیح دیتے ہیں',
      map_makkah: 'مکہ · گلی', map_thawr: 'جبل ثور · غار',
      map_noon: 'دوپہر کا پڑاؤ', map_suraqah: 'درہ · سراقہ',
      map_tent: 'ام معبد کا خیمہ', map_quba: 'قباء',
      map_gate: 'ابو ایوب کا دروازہ', map_madinah: 'مدینہ'
    }
  };
  function setLang(lang) {
    var d = LABELS[lang] || LABELS.en;
    LANDL.forEach(function (it) { it.el.textContent = d[it.k] || it.el.textContent; });
    ULABS.forEach(function (it) { it.el.textContent = d[it.u.k] || it.el.textContent; });
    MAP_STOPS.forEach(function (st) {
      var n = st.el.querySelector('.map-stop-label');
      if (n) n.textContent = d['map_' + st.key] || n.textContent;
    });
    if (MAP.measure) MAP.measure();
  }
  setLang('en');

  /* ============================== standards */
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
      color: tint, side: THREE.DoubleSide, emissive: opts.emissive === undefined ? 0x191713 : opts.emissive
    }));
    cloth.position.set(0.19 + cw / 2, poleH - 0.22 - chh / 2, 0);
    cloth.castShadow = true;
    cloth.userData.keep = true;
    g.add(cloth);
    WAVERS.push({ mesh: cloth, base: geo.attributes.position.array.slice(0), w: cw, phase: SCENE_CRAFT_RANDOM() * 6.28 });
    g.position.set(x, heightAt(x, z), z);
    g.traverse(function (o) { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    scene.add(g);
    return g;
  }
  var stdAnsar = standard(52, -300, 0x2b2620, { weapons: true });

  /* ============================== the static merge */
  function mergeStaticScene() {
    scene.updateMatrixWorld(true);
    WAVERS.forEach(function (w) { w.mesh.userData.keep = true; });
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

  /* ============================== the phases */
  var TOTAL = 0;
  var PHASES = [
    { id: 'night', name: 'the night', dur: 14 },
    { id: 'cave', name: 'the cave', dur: 15 },
    { id: 'road', name: 'the road', dur: 13 },
    { id: 'suraqah', name: 'Suraqah', dur: 12 },
    { id: 'tent', name: 'the tent', dur: 15 },
    { id: 'quba', name: 'Qubāʾ', dur: 14 },
    { id: 'entry', name: 'the entry', dur: 13 },
    { id: 'madinah', name: 'Madīnah', dur: 16 }
  ];
  PHASES.forEach(function (p) { TOTAL += p.dur; });

  var SHOTS = {
    night: [
      /* low in the lane, the two she-camels ahead and the Haram beyond */
      { t0: 0, t1: 0.48, p0: [225, 4.2, 341], p1: [224, 5.0, 336], l0: [216, 3.4, 320], l1: [216, 3.6, 318],
        portrait: { p0: [228, 6.6, 348], p1: [227, 7.4, 343], l0: [216, 3.8, 319], l1: [216, 4.0, 317] } },
      /* the crane: the town bowl, the ring of granite, the court */
      { t0: 0.48, t1: 1.001, p0: [238, 16, 356], p1: [256, 34, 366], l0: [214, 5, 314], l1: [214, 6, 306],
        portrait: { p0: [244, 24, 364], p1: [262, 44, 374], l0: [214, 6, 312], l1: [214, 7, 304] } }
    ],
    cave: [
      /* A: mouth/bench near-axis on the shelf (stations2 thawr-bench camera),
         looking WNW-out of the mouth's own axis from the bench side */
      { t0: 0, t1: 0.36, p0: [132.6, 3.5, 382.9], p1: [134, 4.2, 384], l0: [146.6, 2.0, 379.5], l1: [147, 2.4, 379.8],
        portrait: { p0: [132, 3.8, 384], p1: [133, 4.0, 385], l0: [146.6, 2.2, 379.5], l1: [147, 2.4, 379.8] } },
      /* B: goats below NW wide — goats foreground, bench/cave background on
         the same NW→SE axis, pulled back enough that the flock and the
         shelf share the vertical span */
      /* on the road corridor west of the flock: off-road the shoulder crest
         hid the goats; the graded road sightline clears it */
      { t0: 0.36, t1: 0.60, p0: [98, 3.5, 336], p1: [102, 4.0, 340], l0: [130, 1.2, 360], l1: [140, 2.0, 373],
        portrait: { p0: [94, 6.5, 332], p1: [98, 7.0, 336], l0: [130, 1.8, 360], l1: [140, 2.6, 373] } },
      /* C: searchers plain wide from W looking E/SE — riders cross the frame
         with the massif behind them; from the west the Makkah houses stay
         background beyond the plain instead of filling the foreground */
      { t0: 0.60, t1: 1.001, p0: [95, 12, 335], p1: [118, 13, 340], l0: [146, 3.0, 372], l1: [190, 2.0, 360],
        portrait: { p0: [88, 17, 328], p1: [111, 18, 333], l0: [146, 3.6, 372], l1: [190, 2.6, 360] } }
    ],
    road: [
      /* elevated SE hold on the noon station (cloak/bowl/sheep/rock); the
         pair walks through the frame toward it, over the foreground */
      { t0: 0, t1: 0.42, p0: [-160, 13, 176], p1: [-166, 14, 170], l0: [-186, 1.5, 146], l1: [-188, 1.5, 140],
        portrait: { p0: [-154, 18, 184], p1: [-160, 19, 178], l0: [-186, 2.1, 146], l1: [-188, 2.1, 140] } },
      /* tightened on the pair along the shore, sea behind to the west */
      { t0: 0.42, t1: 0.82, p0: [-162, 9, 170], p1: [-170, 9, 154], l0: [-179, 1.5, 145], l1: [-189, 1.5, 129],
        portrait: { p0: [-156, 13, 178], p1: [-164, 13, 162], l0: [-179, 2.1, 145], l1: [-189, 2.1, 129] } },
      /* look-back from ahead of the pair on the road, SE at the dust line
         (pair foreground-right, dust beyond the road pass) */
      { t0: 0.82, t1: 1.001, p0: [-212, 20, 102], p1: [-219, 22, 93], l0: [-178, 3, 185], l1: [-184, 4.5, 232],
        portrait: { p0: [-222, 25, 92], p1: [-229, 27, 83], l0: [-178, 3.4, 185], l1: [-184, 5, 232] } }
    ],
    suraqah: [
      /* one continuous push on the sunk horse and its FIGURE rider. The old
         two-shot framing kept them at thirty metres and at a target ten
         metres above their heads; the close north three-quarter now holds
         the rider, the reins and the drift while the labels tell the beats. */
      { t0: 0, t1: 1.001, p0: [-209.8, 1.8, 119.5], p1: [-206.6, 1.35, 124.0],
        l0: [-204.45, 0.12, 131.4], l1: [-204.2, 0.10, 131.2],
        portrait: { p0: [-218, 5.3, 108], p1: [-214, 4.8, 113], l0: [-204.45, 0.5, 131.4], l1: [-204.2, 0.45, 131.2] } }
    ],
    tent: [
      /* SE mat camera (stations2 umm-mat): with the mat group beside the
         tent (see builder), mat/vessel/bowl/goats are in front and the tent
         behind-left; the look target bisects the vessel's old and new XZ */
      { t0: 0, t1: 0.46, p0: [-254, 2.5, 57], p1: [-255.5, 2.7, 55], l0: [-259, 0.5, 47.5], l1: [-259.2, 0.7, 47.3],
        portrait: { p0: [-249, 4.0, 65], p1: [-250.5, 4.2, 63], l0: [-260, 1.2, 47.5], l1: [-260.2, 1.4, 47.3] } },
      /* lower side-on pan: northbound caravan profile → lance. (Ending
         angles that put Buraydah's men in frame were tried from W, NW and
         SE: the men stay behind the caravan camels or the crest in every
         one — recorded limit, lance focal is clean from here.) */
      { t0: 0.46, t1: 1.001, p0: [-250, 4.0, 80], p1: [-248, 3.5, 68], l0: [-235, 2.0, 60], l1: [-236, 2.2, 48],
        portrait: { p0: [-258, 6.0, 86], p1: [-256, 5.5, 74], l0: [-235, 2.6, 60], l1: [-236, 2.8, 48] } }
    ],
    quba: [
      /* the palm village from the north-west, the first mosque at its heart */
      { t0: 0, t1: 0.5, p0: [36, 10, -232], p1: [42, 9, -238], l0: [68, 2.6, -262], l1: [68, 2.8, -264],
        portrait: { p0: [28, 14, -226], p1: [35, 13, -233], l0: [68, 3.2, -262], l1: [68, 3.4, -264] } },
      /* the trust camel's entry (HIJ-024) with the mosque (HIJ-023) behind:
         SW camera, the camel crossing the shot cut into this frame */
      { t0: 0.5, t1: 0.68, p0: [29, 9.5, -227], p1: [37, 9, -233], l0: [50, 1.8, -255], l1: [56, 1.8, -262],
        portrait: { p0: [23, 13, -221], p1: [31, 12, -227], l0: [50, 2.4, -255], l1: [56, 2.4, -262] } },
      /* cut east of the mosque to the frond-knot house (HIJ-025): from the
         SW pan the house hides behind the mosque roof, from SE of the
         mosque its door faces the camera */
      { t0: 0.68, t1: 1.001, p0: [78, 5.0, -252], p1: [76, 5.5, -256], l0: [80, 1.8, -276], l1: [79, 2.0, -275],
        portrait: { p0: [82, 8.0, -246], p1: [80, 8.5, -250], l0: [80, 2.4, -276], l1: [79, 2.6, -275] } }
    ],
    entry: [
      /* over the palms toward the gate, the Ansar line beyond */
      { t0: 0, t1: 0.52, p0: [58, 11, -290], p1: [52, 9, -296], l0: [34, 2.4, -316], l1: [33, 2.2, -318],
        portrait: { p0: [64, 15, -284], p1: [57, 13, -291], l0: [34, 3.0, -316], l1: [33, 2.8, -318] } },
      /* at the gate: the camel kneeling, the house of Abu Ayyub (RA) */
      { t0: 0.52, t1: 1.001, p0: [44, 7.5, -298], p1: [47, 7.0, -301], l0: [33, 2.2, -318], l1: [33, 2.2, -318],
        portrait: { p0: [48, 9.8, -294], p1: [51, 9.2, -297], l0: [33, 2.8, -318], l1: [33, 2.8, -318] } }
    ],
    madinah: [
      /* the oasis and the city, the household's camels coming in at dusk */
      { t0: 0, t1: 0.44, p0: [56, 20, -294], p1: [44, 26, -302], l0: [16, 2.6, -336], l1: [12, 2.8, -338],
        portrait: { p0: [64, 28, -286], p1: [50, 35, -296], l0: [16, 3.2, -336], l1: [12, 3.4, -338] } },
      /* the household's camels arriving in the foreground (HIJ-030) with the
         adobe mosque behind them: retargeted so both read in one frame */
      { t0: 0.44, t1: 0.78, p0: [49, 10, -287], p1: [43, 9, -297], l0: [8, 2, -320], l1: [14, 2, -330],
        portrait: { p0: [63, 20, -259], p1: [59, 19, -269], l0: [6, 2.6, -318], l1: [14, 2.6, -330] } },
      /* the pull-up: the whole city in its palms */
      { t0: 0.78, t1: 1.001, p0: [50, 44, -284], p1: [38, 62, -294], l0: [14, 2.4, -338], l1: [10, 2.4, -342],
        portrait: { p0: [58, 56, -274], p1: [44, 78, -286], l0: [14, 3.0, -338], l1: [10, 3.0, -342] } }
    ]
  };
  var PRESETS = {
    lane: { p: [238, 8, 348], l: [218, 2, 324] },
    kaaba: { p: [228, 12, 318], l: [215, 4, 300] },
    thawr: { p: [150, 26, 336], l: [158, 20, 392] },
    cave: { p: [188, 11, 351], l: [148, 5, 380] },
    noon: { p: [-176.6, 2.6, 157.2], l: [-187.5, 1.0, 149.5] },
    crest: { p: [-213, 3.9, 138.5], l: [-204.4, 1.25, 132] },
    tent: { p: [-250, 5, 64], l: [-265, 1.8, 44] },
    sea: { p: [-250, 12, 30], l: [-330, 0, -10] },
    quba: { p: [58, 3.4, -250], l: [68, 2.2, -266] },
    harra: { p: [56, 10, -290], l: [20, 2, -304] },
    gate: { p: [38, 3.0, -302], l: [33, 2.0, -316] },
    madinah: { p: [26, 4.5, -308], l: [16, 2.6, -330] },
    aerial: { p: [60, 190, -60], l: [0, 0, -60] }
  };
  /* every camera was authored against a flat datum; lift it onto the relief.
     A town on a shelf is one datum, not four: the camera may stand on the
     slope below it, but the shot still belongs to the shelf. */
  (function liftShots() {
    var SITE_BASE = {
      quba: heightAt(QUBA.x, QUBA.z),
      entry: heightAt(GATE.x, GATE.z),
      madinah: heightAt(MADINAH.x, MADINAH.z)
    };
    function lift(a) { if (a) a[1] = heightAt(a[0], a[2]) + a[1]; }
    function liftTo(a, base) { if (a) a[1] = base + a[1]; }
    Object.keys(SHOTS).forEach(function (k) {
      var base = SITE_BASE[k];
      SHOTS[k].forEach(function (s) {
        if (base !== undefined) {
          liftTo(s.p0, base); liftTo(s.p1, base); liftTo(s.l0, base); liftTo(s.l1, base);
          if (s.portrait) { liftTo(s.portrait.p0, base); liftTo(s.portrait.p1, base); liftTo(s.portrait.l0, base); liftTo(s.portrait.l1, base); }
        } else {
          lift(s.p0); lift(s.p1); lift(s.l0); lift(s.l1);
          if (s.portrait) { lift(s.portrait.p0); lift(s.portrait.p1); lift(s.portrait.l0); lift(s.portrait.l1); }
        }
      });
    });
    Object.keys(PRESETS).forEach(function (k) {
      var base = SITE_BASE[k === 'quba' ? 'quba' : (k === 'gate' ? 'entry' : (k === 'madinah' ? 'madinah' : null))];
      if (base !== undefined) { liftTo(PRESETS[k].p, base); liftTo(PRESETS[k].l, base); }
      else { lift(PRESETS[k].p); lift(PRESETS[k].l); }
    });
  })();
  var IMPACTS = [];
  var director = ENGINE.director(ctx);
  var clock = director.clock;

  /* ============================== the run */
  var curPhaseIdx = 0, curPhaseT = 0;

  /* a point on the road, offset sideways and back along the tangent */
  function onRoute(s, lateral, back) {
    var p = routeAt(clamp01(s));
    var px = -p.tz, pz = p.tx;
    return {
      x: p.x + px * lateral - p.tx * back,
      z: p.z + pz * lateral - p.tz * back,
      ry: Math.atan2(p.tx, p.tz)
    };
  }

  function setCamels(i, t) {
    var on = { a: false, b: false, caravan: false, trust: false, gate: false, house: false };
    var ax = 0, az = 0, ary = 0.55, bx = 0, bz = 0, bry = 0.58;
    var walkK = 0, speed = 0;
    if (i === 0) {
      on.a = on.b = true;
      ax = CAMEL0.x; az = CAMEL0.z; ary = 0.55;
      bx = CAMEL1.x; bz = CAMEL1.z; bry = 0.58;
    } else if (i === 2) {
      /* the pair walks the coast road at a camel's pace, and the camera keeps
         them: the ground they cover is the gait's own speed, so nothing slides */
      on.a = on.b = true;
      var s2 = STATION.noon - 0.008 + t * 0.018;
      var a2 = onRoute(s2, 1.05, 0), b2 = onRoute(s2 - 0.0028, -1.05, 0);
      ax = a2.x; az = a2.z; ary = a2.ry;
      bx = b2.x; bz = b2.z; bry = b2.ry;
      /* gait matched to measured ground speed: 0.018·1159 m / 13 s = 1.60 m/s */
      walkK = 1; speed = 1.60;
    } else if (i === 3) {
      on.a = on.b = true;
      /* the pair is already past the crest when the phase opens, walking on
         at 0.010·1159 / 12 s = 0.97 m/s, gait matched */
      var s3 = STATION.suraqah + 0.020 + t * 0.010;
      var a3 = onRoute(s3, 1.05, 0), b3 = onRoute(s3 - 0.0028, -1.05, 0);
      ax = a3.x; az = a3.z; ary = a3.ry;
      bx = b3.x; bz = b3.z; bry = b3.ry;
      walkK = 1; speed = 0.97;
    } else if (i === 4) {
      on.a = on.b = true;
      ax = TENT.x - 6.6; az = TENT.z + 3.2; ary = Math.atan2(TENT.x - ax, TENT.z - az);
      bx = TENT.x - 8.6; bz = TENT.z - 0.4; bry = Math.atan2(TENT.x - bx, TENT.z - bz);
    } else if (i === 5) {
      on.a = on.b = true;
      var s5 = STATION.quba - 0.008 + t * 0.014;
      var a5 = onRoute(s5, 1.05, 0), b5 = onRoute(s5 - 0.0028, -1.05, 0);
      ax = a5.x; az = a5.z; ary = a5.ry;
      bx = b5.x; bz = b5.z; bry = b5.ry;
      /* 0.014·1159 / 14 s = 1.16 m/s */
      walkK = 1; speed = 1.16;
    } else if (i === 6) {
      on.a = on.b = true;
      var s6 = STATION.entry - 0.014 + t * 0.014;
      var a6 = onRoute(s6, 1.05, 0), b6 = onRoute(s6 - 0.0028, -1.05, 0);
      ax = a6.x; az = a6.z; ary = a6.ry;
      bx = b6.x; bz = b6.z; bry = b6.ry;
      /* 0.014·1159 / 13 s = 1.25 m/s */
      walkK = 1; speed = 1.25;
    } else if (i === 7) {
      on.a = on.b = true;
      var s7 = STATION.madinah - 0.010 + t * 0.009;
      var a7 = onRoute(s7, 1.05, 0), b7 = onRoute(s7 - 0.0028, -1.05, 0);
      ax = a7.x; az = a7.z; ary = a7.ry;
      bx = b7.x; bz = b7.z; bry = b7.ry;
      /* 0.009·1159 / 16 s = 0.65 m/s */
      walkK = 1; speed = 0.65;
    }
    if (i === 4) on.caravan = true;
    /* the trust camel's slower entry is timed across the Qubāʾ shot cut:
       it starts walking just before the cut and crosses it in shot 2 */
    if (i === 5 && t > 0.42) on.trust = true;
    if (i === 6) on.gate = true;
    if (i === 7 && t > 0.44) on.house = true;

    PAIR_A.holder.visible = on.a;
    PAIR_B.holder.visible = on.b;
    if (on.a) {
      PAIR_A.holder.position.set(ax, heightAt(ax, az), az);
      PAIR_A.holder.rotation.y = ary;
      camelAnimate(PAIR_A, clock.frac * TOTAL, walkK, speed);
    } else {
      /* canonical hidden pose (home XZ + neutral rig): a seek to the same
         story time must not depend on the last visible phase */
      PAIR_A.holder.position.set(CAMEL0.x, heightAt(CAMEL0.x, CAMEL0.z), CAMEL0.z);
      PAIR_A.holder.rotation.y = 0.55;
      camelAnimate(PAIR_A, clock.frac * TOTAL, 0, 0);
    }
    if (on.b) {
      PAIR_B.holder.position.set(bx, heightAt(bx, bz), bz);
      PAIR_B.holder.rotation.y = bry;
      camelAnimate(PAIR_B, clock.frac * TOTAL, walkK, speed);
    } else {
      PAIR_B.holder.position.set(CAMEL1.x, heightAt(CAMEL1.x, CAMEL1.z), CAMEL1.z);
      PAIR_B.holder.rotation.y = 0.58;
      camelAnimate(PAIR_B, clock.frac * TOTAL, 0, 0);
    }
    caravanHolder.visible = on.caravan;
    if (on.caravan) {
      var cs = STATION.tent - 0.026 + t * 0.014;
      var cp = routeAt(clamp01(cs));
      caravanHolder.position.set(cp.x - 1.8, heightAt(cp.x - 1.8, cp.z), cp.z);
      caravanHolder.rotation.y = Math.atan2(cp.tx, cp.tz) - Math.PI / 2;
      /* seat each camel on its own ground (fixes the float) and pace the
         animated rigs to the caravan's measured 1.08 m/s */
      var cRot = caravanHolder.rotation.y, cCos = Math.cos(cRot), cSin = Math.sin(cRot);
      for (var ci = 0; ci < CARAVAN_CAMELS.length; ci++) {
        var cc2 = CARAVAN_CAMELS[ci];
        var wx2 = caravanHolder.position.x + cc2.x * cCos + cc2.z * cSin;
        var wz2 = caravanHolder.position.z - cc2.x * cSin + cc2.z * cCos;
        cc2.rec.holder.position.y = heightAt(wx2, wz2) - caravanHolder.position.y;
        camelAnimate(cc2.rec, clock.frac * TOTAL, 1, 1.08);
      }
    } else {
      caravanHolder.position.set(CARAVAN.x, heightAt(CARAVAN.x, CARAVAN.z), CARAVAN.z);
      caravanHolder.rotation.y = 0;
      for (var ci2 = 0; ci2 < CARAVAN_CAMELS.length; ci2++) {
        CARAVAN_CAMELS[ci2].rec.holder.position.y = 0;
        camelAnimate(CARAVAN_CAMELS[ci2].rec, clock.frac * TOTAL, 0, 0);
      }
    }
    TRUST_C.holder.visible = on.trust;
    if (on.trust) {
      /* 12.0 m over 0.50×14 s = 1.72 m/s, gait matched on the animated rig */
      var trustK = clamp01((t - 0.42) / 0.50);
      var tx = 50 + trustK * 8, tz = -255 - trustK * 9;
      TRUST_C.holder.position.set(tx, heightAt(tx, tz), tz);
      TRUST_C.holder.rotation.y = Math.atan2(8, -9) + 0.2;
      camelAnimate(TRUST_C, clock.frac * TOTAL, 1, 1.72);
    } else {
      TRUST_C.holder.position.set(50, heightAt(50, -255), -255);
      TRUST_C.holder.rotation.y = Math.atan2(8, -9) + 0.2;
      camelAnimate(TRUST_C, clock.frac * TOTAL, 0, 0);
    }
    GATE_C.holder.visible = on.gate;
    if (on.gate) {
      GATE_C.holder.rotation.y = 1.92;
      GATE_C.holder.position.set(GATE.x + 2.0, heightAt(GATE.x + 2.0, GATE.z + 4.3), GATE.z + 4.3);
    } else {
      GATE_C.holder.rotation.y = 0.02;
      GATE_C.holder.position.set(GATE.x, heightAt(GATE.x, GATE.z + 2.2), GATE.z + 2.2);
    }
    HOUSE_A.holder.visible = on.house;
    HOUSE_B.holder.visible = on.house;
    if (on.house) {
      /* 11.3 m over 0.52×16 s = 1.36 m/s, gait matched on the animated rigs */
      var hk = clamp01((t - 0.44) / 0.52);
      var hx = 6 + hk * 8, hz = -306 - hk * 8;
      HOUSE_A.holder.position.set(hx, heightAt(hx, hz), hz);
      HOUSE_A.holder.rotation.y = Math.atan2(8, -8) + 0.1;
      camelAnimate(HOUSE_A, clock.frac * TOTAL, 1, 1.36);
      HOUSE_B.holder.position.set(hx - 3.0, heightAt(hx - 3.0, hz + 1.6), hz + 1.6);
      HOUSE_B.holder.rotation.y = Math.atan2(8, -8) - 0.06;
      camelAnimate(HOUSE_B, clock.frac * TOTAL, 1, 1.36);
    } else {
      HOUSE_A.holder.position.set(6, heightAt(6, -306), -306);
      HOUSE_A.holder.rotation.y = Math.PI / 2 + 0.1;
      camelAnimate(HOUSE_A, clock.frac * TOTAL, 0, 0);
      HOUSE_B.holder.position.set(11, heightAt(11, -309), -309);
      HOUSE_B.holder.rotation.y = Math.PI / 2 - 0.06;
      camelAnimate(HOUSE_B, clock.frac * TOTAL, 0, 0);
    }
  }

  function applyFrac(frac) {
    var info = director.phaseInfo(frac);
    var i = info.i, t = info.t;
    curPhaseIdx = i; curPhaseT = t;

    applySky(i, t);

    /* the crowds, and what each of them carries */
    setMassVisible(watchMass, i === 0 && t > 0.28);
    if (i === 0) setMassKit(watchMass, {});
    setMassVisible(qubaMass, i === 5 && t > 0.5);
    if (i === 5) setMassKit(qubaMass, {});
    setMassVisible(escortMass, i === 6);
    if (i === 6) setMassKit(escortMass, { spears: true });
    setMassVisible(welcomeMass, i === 7);
    if (i === 7) setMassKit(welcomeMass, {});
    setMassVisible(burMass, i === 4 && t > 0.66);
    if (i === 4) setMassKit(burMass, { spears: true });

    /* the searchers cross the plain below Thawr, timed to their own shot
       (C): appearing at t .44 put the column on top of the goats station
       during the goats shot, whose path crosses the same compressed ground */
    searchers.group.visible = i === 1 && t > 0.58;
    if (searchers.group.visible) {
      var sk = clamp01((t - 0.58) / 0.42);
      ENGINE.cavalry.update(searchers, 118 + sk * 96, 356 + Math.sin(sk * 3.1) * 6, 0, 0.55, clock.frac * TOTAL, heightAt, clock.dt);
    } else {
      /* canonical hidden pose: a pure function of story time, so a seek
         round-trip never depends on the last visible pose */
      ENGINE.cavalry.update(searchers, 118, 356, 0, 0.55, clock.frac * TOTAL, heightAt, 0);
    }

    setCamels(i, t);

    /* the horse at the crest exists only for its own phase, and it shivers
       against the rein while the sand holds it. The sink is the drift
       swelling scale.y 0.35 → 1 over t .30–.47 around the planted legs,
       with a slight rig pitch. A gallop approach and a 180° turn of the
       sunk rig are REJECTED by design: both would slide the planted feet
       and rotate the sand patch with the horse (HIJ-018 partial). */
    if (suraqah) {
      suraqah.visible = i === 3;
      if (i === 3) {
        if (suraqah.userData.mount && window.MOUNTS) {
          var mount = suraqah.userData.mount;
          MOUNTS.pose(mount, {
            x: 0, z: 0, heading: mount.imported ? Math.PI / 2 : 0,
            time: clock.frac * TOTAL, distance: 0, speed: 0,
            heightAt: function () { return 0; }, clip: 'idle', standFrame: false
          });
        }
        var sh = Math.sin(clock.frac * TOTAL * 6.7) * 0.6 + Math.sin(clock.frac * TOTAL * 11.3) * 0.4;
        suraqah.rotation.z = sh * 0.006;
        suraqah.rotation.x = Math.sin(clock.frac * TOTAL * 4.9) * 0.004;
        var sinkK = smoothN(clamp01((t - 0.30) / 0.17), 0, 1);
        if (suraqah.userData.rig) {
          suraqah.userData.rig.position.y = -0.72 - 0.24 * sinkK;
          suraqah.userData.rig.rotation.z = -0.05 - 0.045 * sinkK;
        }
      } else {
        suraqah.rotation.z = 0;
        suraqah.rotation.x = 0;
        if (suraqah.userData.rig) {
          suraqah.userData.rig.position.y = -0.72;
          suraqah.userData.rig.rotation.z = -0.05;
        }
      }
    }

    /* the tent fire and its smoke */
    if (tentFire) {
      tentFire.group.visible = i === 4;
      var fl = 0.86 + Math.sin(clock.frac * TOTAL * 9) * 0.08 + Math.sin(clock.frac * TOTAL * 23) * 0.05;
      tentFire.flames[0].material.opacity = 0.72 * fl;
      tentFire.flames[1].material.opacity = 0.9 * fl;
      tentFire.flames[1].scale.set(fl, 1 + (fl - 0.86) * 0.8, fl);
    }
    if (tentSmoke) tentSmoke.pts.visible = i === 4;

    /* dust */
    dustLane.pts.visible = i === 0 && t > 0.62;
    dustCrest.pts.visible = i === 3 && t > 0.18;
    dustRoad.pts.visible = (i === 2) || (i === 5 && t < 0.6);
    for (var d = 0; d < dustLine.length; d++) dustLine[d].pts.visible = i === 2 && t > 0.36;

    var dustK = i === 0 ? 0.10 : i === 1 ? 0.20 : i === 2 ? 0.34 : i === 3 ? 0.30 : i === 4 ? 0.14 : i === 5 ? 0.18 : i === 6 ? 0.16 : 0.10;
    particles.dust.update(dustK);

    /* the braziers belong to the night alone; in daylight they are dead iron */
    var nightK = i === 0;
    for (var bz = 0; bz < BRAZIERS.length; bz++) BRAZIERS[bz].visible = nightK;
    if (brazierLamp) brazierLamp.intensity = nightK ? 1.5 : 0;

    if (MAP.on) {
      /* the survey owns the camera: a play press hands the mode back to the
         shot list, so the map re-arms it here. A paused apply is a seek, and
         the token lands on the new station instead of gliding there. */
      if (director.mode() !== 'orbit') director.setMode('orbit');
      if (!clock.playing) MAP.snapToken = true;
    } else {
      director.applyCamera(i, t);
    }
  }

  function crowdEnv() {
    var march = 0;
    return {
      ph: curPhaseIdx,
      frac: clock.frac,
      total: TOTAL,
      fight: 0.02,
      disp: curPhaseIdx === 6 ? 0.16 : 0.10,
      marching: false,
      marchK: march,
      gaitHz: 0.9,
      gaitAmp: 0.05,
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
        attr.setZ(v, Math.sin(bx * 1.4 + time * 1.9 + it.phase + by * 0.6) * (0.03 + edge * edge * 0.14));
      }
      attr.needsUpdate = true;
    }
  }

  updateMass();

  var BATTLE = ENGINE.runner(ctx, {
    phases: PHASES, shots: SHOTS, impacts: IMPACTS, presets: PRESETS,
    director: director,
    portrait: { cap: 1.45 },
    limits: { pan: 420, rMax: 430, rMin: 3.5 },
    labels: { units: ULABS, landmarks: LANDL },
    applyFrac: applyFrac,
    updateMass: updateMass,
    crowdEnv: crowdEnv,
    setLang: setLang,
    frame: function (f) {
      var now = f.now;
      /* the sky rides with the camera; the key light follows the frame. The
         survey is a sheet, not a sky: its dome and moon are put away. */
      if (!MAP.on) {
        sky.dome.position.set(camera.position.x, 0, camera.position.z);
        if (sky.stars) sky.stars.position.set(camera.position.x, 0, camera.position.z);
        if (sky.moonDisk) {
          sky.moonDisk.position.set(camera.position.x + MOON_OFF[0], MOON_OFF[1], camera.position.z + MOON_OFF[2]);
          sky.moonDisk.lookAt(camera.position);
          sky.moonGlow.position.copy(sky.moonDisk.position);
          sky.moonGlow.lookAt(camera.position);
        }
      }
      var foc = director.curCam.l;
      sky.sun.position.set(foc.x + _sunDir.x * 320, foc.y + _sunDir.y * 320, foc.z + _sunDir.z * 320);
      sky.sun.target.position.copy(foc);

      if (MAP.on && MAP.tick) MAP.tick(f.dt);
      /* ambient cloth/smoke motion removed */
      if (dustLane.pts.visible) dustLane.update(f.dt, 0.25);
      if (dustCrest.pts.visible) dustCrest.update(f.dt, 0.4);
      if (dustRoad.pts.visible) dustRoad.update(f.dt, 0.3);
      for (var d = 0; d < dustLine.length; d++) if (dustLine[d].pts.visible) dustLine[d].update(f.dt, 0.2);
    },
    api: {
      route: function () {
        var pts = [];
        for (var i = 0; i <= 24; i++) {
          var p = routeAt(i / 24);
          pts.push([+p.x.toFixed(1), +p.z.toFixed(1)]);
        }
        return { length: +RTOTAL.toFixed(0), points: pts, makkah: [MAKKAH.x, MAKKAH.z], madinah: [MADINAH.x, MADINAH.z] };
      },
      caravan: function () {
        return {
          sheCamels: 2,
          caravan: 3,
          trust: 1,
          gate: 1,
          household: 2,
          visible: CAMELS.filter(function (c) { return c.holder.visible; }).length
        };
      },
      cave: function () {
        return { at: [CAVE.x, CAVE.y, CAVE.z], empty: true, web: false, dove: false, note: 'HIJ-014 UNKNOWN, not rendered' };
      },
      phaseMap: function () {
        return {
          phases: PHASES.map(function (p, i) {
            var a = PHASES.slice(0, i).reduce(function (s, q) { return s + q.dur; }, 0);
            return { id: p.id, name: p.name, at: +(a / TOTAL).toFixed(3), dur: p.dur };
          }),
          anchors: {
            makkah: [MAKKAH.x, MAKKAH.z], thawr: [THAWR.x, THAWR.z], noon: [NOON.x, NOON.z],
            suraqah: [CREST.x, CREST.z], tent: [TENT.x, TENT.z], quba: [QUBA.x, QUBA.z],
            harra: [HARRA.x, HARRA.z], gate: [GATE.x, GATE.z], madinah: [MADINAH.x, MADINAH.z]
          },
          route: this.route()
        };
      }
    }
  });

  /* ============================== the survey.
     The model seen whole: a brass road inlaid over the relief, a pip at each
     station, and the caravan token walking the line with the reel. The survey
     owns its camera and its light; the film keeps both. */
  (function survey() {
    var group = new THREE.Group();
    group.name = 'survey';
    group.visible = false;
    scene.add(group);
    MAP.group = group;

    /* the road: a soft halo, a dark bed, and the brass inlay itself */
    MAP.ribbons = [];
    function ribbon(width, yOff, color, opacity, additive) {
      var pos = [], idx = [], n = 0, STEPS = 560;
      for (var i = 0; i <= STEPS; i++) {
        var s = i / STEPS;
        var p = routeAt(s);
        var nx = -p.tz, nz = p.tx, hw = width * 0.5;
        var lx = p.x + nx * hw, lz = p.z + nz * hw;
        var rx = p.x - nx * hw, rz = p.z - nz * hw;
        pos.push(lx, heightAt(lx, lz) + yOff, lz, rx, heightAt(rx, rz) + yOff, rz);
        if (n > 0) {
          var a = (n - 1) * 2;
          idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
        }
        n++;
      }
      var geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setIndex(idx);
      var mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({
        color: color, transparent: true, opacity: opacity, depthWrite: false,
        side: THREE.DoubleSide,
        blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending
      }));
      mesh.renderOrder = additive ? 4 : 3;
      mesh.frustumCulled = false;
      group.add(mesh);
      MAP.ribbons.push({ mesh: mesh, base: opacity });
    }
    ribbon(20, 0.70, 0xe0c079, 0.10, true);
    ribbon(8.8, 0.96, 0x3b2f19, 0.60, false);
    ribbon(3.7, 1.16, 0xf0cf86, 0.97, false);

    /* the station hardware, merged to one draw call */
    var parts = [];
    var brass = new THREE.Color(0xd8b76a);
    var bronze = new THREE.Color(0x6a5324);
    var ringGeo = new THREE.RingGeometry(5.6, 6.9, 30);
    var ring2Geo = new THREE.RingGeometry(2.0, 2.6, 20);
    var needleGeo = new THREE.CylinderGeometry(0.22, 0.30, 13.6, 6);
    var beadGeo = new THREE.OctahedronGeometry(1.9, 0);

    var STOPS = [
      { key: 'makkah', ph: 0, x: CAMEL0.x, z: CAMEL0.z, s: STATION.makkah, r: 260, pol: 0.96, dy: 9 },
      { key: 'thawr', ph: 1, x: CAVE.x, z: CAVE.z, s: STATION.thawr, r: 300, pol: 0.92, dy: 13 },
      { key: 'noon', ph: 2, x: NOON.x, z: NOON.z, s: STATION.noon, r: 200, pol: 1.00, dy: 7 },
      { key: 'suraqah', ph: 3, x: CREST.x, z: CREST.z, s: STATION.suraqah, r: 200, pol: 1.00, dy: 7 },
      { key: 'tent', ph: 4, x: TENT.x, z: TENT.z, s: STATION.tent, r: 220, pol: 1.02, dy: 7 },
      { key: 'quba', ph: 5, x: QUBA.x, z: QUBA.z, s: STATION.quba, r: 175, pol: 0.92, dy: 6 },
      { key: 'gate', ph: 6, x: GATE.x, z: GATE.z, s: STATION.entry, r: 220, pol: 1.00, dy: 7 },
      { key: 'madinah', ph: 7, x: MADINAH.x, z: MADINAH.z, s: STATION.madinah, r: 340, pol: 0.90, dy: 13 }
    ];

    var labelBoxMap = document.getElementById('mapLabels');
    STOPS.forEach(function (st) {
      st.gy = heightAt(st.x, st.z);
      st.anchor = new THREE.Vector3(st.x, st.gy + 19.5, st.z);
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'map-stop';
      b.innerHTML = '<span class="map-stop-label"></span><span class="map-stop-pad" aria-hidden="true"></span>';
      b.querySelector('.map-stop-label').textContent = LABELS.en['map_' + st.key] || st.key;
      b.addEventListener('click', function () { chooseStop(st); });
      if (labelBoxMap) labelBoxMap.appendChild(b);
      st.el = b;
      MAP_STOPS.push(st);

      parts.push({ geo: ringGeo, p: [st.x, st.gy + 1.18, st.z], r: [-Math.PI / 2, 0, 0], c: brass });
      parts.push({ geo: ring2Geo, p: [st.x, st.gy + 1.22, st.z], r: [-Math.PI / 2, 0, 0], c: bronze });
      parts.push({ geo: needleGeo, p: [st.x, st.gy + 8.0, st.z], r: [0, 0, 0], c: bronze });
      parts.push({ geo: beadGeo, p: [st.x, st.gy + 15.4, st.z], r: [0, Math.PI / 4, 0], c: brass });
    });

    var hardware = new THREE.Mesh(ENGINE.merge.mergeParts(parts), new THREE.MeshBasicMaterial({ vertexColors: true, fog: true, transparent: true, opacity: 1 }));
    hardware.renderOrder = 5;
    hardware.frustumCulled = false;
    group.add(hardware);
    MAP.hardware = hardware;

    /* the live halo: the station the reel is standing at */
    var halo = new THREE.Mesh(
      new THREE.RingGeometry(6.0, 9.6, 40),
      new THREE.MeshBasicMaterial({ color: 0xe7cf94, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })
    );
    halo.rotation.x = -Math.PI / 2;
    halo.position.y = 0.6;
    halo.renderOrder = 6;
    group.add(halo);
    MAP.halo = halo;

    /* the caravan token: a brass bead on a beam, walking the road */
    var token = new THREE.Group();
    var beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.6, 0.6, 22, 8, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xf0d79a, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })
    );
    beam.position.y = 11.4;
    token.add(beam);
    var beadTok = new THREE.Mesh(new THREE.OctahedronGeometry(2.6, 0), new THREE.MeshBasicMaterial({ color: 0xf6e3ae, fog: false }));
    beadTok.position.y = 22.8;
    token.add(beadTok);
    var disc = new THREE.Mesh(
      new THREE.RingGeometry(4.0, 6.2, 28),
      new THREE.MeshBasicMaterial({ color: 0xf0d79a, transparent: true, opacity: 0.52, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })
    );
    disc.rotation.x = -Math.PI / 2;
    disc.position.y = 1.55;
    token.add(disc);
    group.add(token);
    MAP.token = token;
    MAP.bead = beadTok;
    MAP.disc = disc;

    /* a short comet of dust behind the token */
    var dotTex = (function () {
      var c = document.createElement('canvas'); c.width = c.height = 32;
      var g2 = c.getContext('2d');
      var gr = g2.createRadialGradient(16, 16, 0, 16, 16, 16);
      gr.addColorStop(0, 'rgba(246,227,174,0.9)');
      gr.addColorStop(0.45, 'rgba(231,207,148,0.30)');
      gr.addColorStop(1, 'rgba(231,207,148,0)');
      g2.fillStyle = gr; g2.fillRect(0, 0, 32, 32);
      return new THREE.CanvasTexture(c);
    })();
    var TRAIL_N = 22;
    var trailPos = new Float32Array(TRAIL_N * 3);
    var trailGeo = new THREE.BufferGeometry();
    trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPos, 3));
    var trail = new THREE.Points(trailGeo, new THREE.PointsMaterial({
      map: dotTex, color: 0xf2dca6, size: 18, sizeAttenuation: true,
      transparent: true, opacity: 0.72, depthWrite: false, blending: THREE.AdditiveBlending
    }));
    trail.frustumCulled = false;
    group.add(trail);
    MAP.trail = trail;

    /* ---- the camera flight */
    function mapHome() {
      var portrait = camera.aspect < 1;
      return {
        tx: portrait ? 40 : -32, ty: portrait ? 6 : 10, tz: portrait ? 70 : 4,
        r: portrait ? 1650 : 1200,
        az: portrait ? 1.98 : 2.28,
        pol: portrait ? 0.58 : 0.70
      };
    }
    function flyTo(to, dur) {
      MAP.fly = {
        t: 0, dur: dur || 1.5,
        from: {
          tx: director.orbit.target.x, ty: director.orbit.target.y, tz: director.orbit.target.z,
          r: director.orbit.r, az: director.orbit.az, pol: director.orbit.pol
        },
        to: to
      };
    }

    /* ---- the stations */
    function chooseStop(st) {
      if (!MAP.on) return;
      var pb = document.getElementById('playBtn');
      if (BATTLE.isPlaying() && pb) pb.click();
      BATTLE.seek(director.fracOf(st.ph, 0.12));
      MAP.snapToken = true;
      flyTo({ tx: st.x, ty: st.gy + st.dy, tz: st.z, r: st.r, az: director.orbit.az, pol: st.pol }, 1.45);
    }

    /* ---- the media */
    var stage = document.getElementById('mapStage');
    var viewBtn = document.getElementById('viewBtn');
    var filmBtn = document.getElementById('mapFilm');
    var sheetBtn = document.getElementById('mapSheet');
    var mapBtn2d = document.getElementById('mapBtn');

    function measureStops() {
      for (var i = 0; i < MAP_STOPS.length; i++) {
        var st = MAP_STOPS[i];
        st.lw = st.el.offsetWidth || 90;
        st.lh = st.el.offsetHeight || 18;
      }
    }

    function setMap(on) {
      on = !!on;
      if (on === MAP.on) return;
      MAP.on = on;
      if (document.body) document.body.classList.toggle('is-map', on);
      if (stage) stage.hidden = !on;
      if (viewBtn) viewBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      group.visible = on;
      director.setDrift(!on);
      director.setLimits({ rMax: on ? 2400 : 430 });
      camera.near = on ? 1.5 : 0.1;
      camera.far = on ? 5200 : 1500;
      camera.updateProjectionMatrix();
      sky.dome.visible = !on;
      if (sky.stars) sky.stars.visible = !on;
      if (sky.moonDisk) { sky.moonDisk.visible = !on; sky.moonGlow.visible = !on; }
      sky.sun.castShadow = !on;
      MAP.shadowOn = false;
      /* the survey is drawn on a sheet: the water is a muted wash, not a sea */
      if (on) {
        sea.material.color.setHex(0x33474a);
        sea.material.emissive.setHex(0x0e191a);
        sea.material.specular.setHex(0x2a3c3d);
        sea.material.shininess = 6;
      } else {
        sea.material.shininess = 30;
        sea.material.color.setHex(0x40606a);
        sea.material.emissive.setHex(0x14262a);
        sea.material.specular.setHex(0x8fb0bd);
      }
      renderer.shadowMap.needsUpdate = true;
      if (on) {
        director.setMode('orbit');
        director.orbitFromCam();
        MAP.snapToken = true;
        flyTo(mapHome(), 1.9);
        measureStops();
      } else {
        MAP.fly = null;
        director.setMode('phase');
        BATTLE.snapCam();
      }
      applySky(curPhaseIdx, curPhaseT);
    }

    /* ---- the per-frame pass */
    function tokenAt(i, t) {
      if (i === 0) return STATION.makkah + t * 0.0012;
      if (i === 1) return STATION.thawr;
      if (i === 2) return STATION.noon - 0.008 + t * 0.018;
      if (i === 3) return STATION.suraqah + 0.020 + t * 0.010;
      if (i === 4) return STATION.tent;
      if (i === 5) return STATION.quba - 0.008 + t * 0.014;
      if (i === 6) return STATION.entry - 0.014 + t * 0.014;
      return STATION.madinah - 0.010 + t * 0.009;
    }

    MAP.s = 0;
    MAP.snapToken = true;
    var _v = new THREE.Vector3();
    var _now = 0;

    MAP.tick = function (dt) {
      if (!MAP.on) return;
      _now += dt || 0.016;

      /* as the camera comes down onto a station the drawing steps back and the
         model speaks: the road, pips and token are survey furniture, not props */
      var closeK = 1 - smoothN(director.orbit.r, 420, 900);
      var farK = 1 - closeK;
      var roadK = 0.10 + 0.90 * farK;
      for (var rb = 0; rb < MAP.ribbons.length; rb++) {
        MAP.ribbons[rb].mesh.material.opacity = MAP.ribbons[rb].base * roadK;
      }
      MAP.hardware.material.opacity = 0.16 + 0.84 * farK;
      MAP.token.visible = closeK < 0.82;
      MAP.trail.visible = closeK < 0.82;
      MAP.halo.visible = closeK < 0.86;

      /* contact shadows return when the camera is close enough to read them */
      var wantShadow = director.orbit.r < 700;
      if (wantShadow !== MAP.shadowOn) {
        MAP.shadowOn = wantShadow;
        sky.sun.castShadow = wantShadow;
        MAP.shadowWarm = 0.7;
      }
      if (wantShadow && (MAP.fly || MAP.shadowWarm > 0)) {
        renderer.shadowMap.needsUpdate = true;
        if (!MAP.fly) MAP.shadowWarm = Math.max(0, MAP.shadowWarm - (dt || 0.016));
      }
      var targetS = tokenAt(curPhaseIdx, curPhaseT);
      if (MAP.snapToken) {
        MAP.s = targetS;
        MAP.snapToken = false;
      } else if (clock.playing) {
        var k = 1 - Math.pow(0.30, Math.min(0.12, dt || 0.016));
        MAP.s += (targetS - MAP.s) * k;
      } else {
        MAP.s = targetS;
      }

      var p = routeAt(clamp01(MAP.s));
      var gy = heightAt(p.x, p.z);
      MAP.token.position.set(p.x, gy, p.z);
      MAP.token.rotation.y = Math.atan2(p.tx, p.tz);
      /* the token grows a little with the sheet, so the caravan reads at survey
         distance and steps back to true size at a station */
      MAP.token.scale.setScalar(0.9 + Math.min(1.1, director.orbit.r / 1400));
      MAP.bead.rotation.y = _now * 1.1;
      var pulse = 1 + Math.sin(_now * 2.1) * 0.08;
      MAP.disc.scale.set(pulse, pulse, 1);

      for (var k2 = 0; k2 < TRAIL_N; k2++) {
        var ts = clamp01(MAP.s - (k2 + 1) * 0.0026);
        var tp = routeAt(ts);
        trailPos[k2 * 3] = tp.x;
        trailPos[k2 * 3 + 1] = heightAt(tp.x, tp.z) + 1.3;
        trailPos[k2 * 3 + 2] = tp.z;
      }
      trailGeo.attributes.position.needsUpdate = true;
      trail.material.size = Math.max(6, Math.min(30, director.orbit.r * 0.020));

      var cur = MAP_STOPS[curPhaseIdx];
      if (cur) {
        MAP.halo.position.set(cur.x, cur.gy + 1.9, cur.z);
        var hp = 1 + Math.sin(_now * 1.9) * 0.12;
        MAP.halo.scale.set(hp, hp, 1);
        MAP.halo.material.opacity = 0.22 + 0.10 * (0.5 + 0.5 * Math.sin(_now * 1.9 + 0.8));
      }

      if (MAP.fly) {
        var f = MAP.fly;
        f.t += dt || 0.016;
        var kk = clamp01(f.t / f.dur);
        var e = easeIO(kk);
        director.orbit.target.x = f.from.tx + (f.to.tx - f.from.tx) * e;
        director.orbit.target.y = f.from.ty + (f.to.ty - f.from.ty) * e;
        director.orbit.target.z = f.from.tz + (f.to.tz - f.from.tz) * e;
        director.orbit.r = f.from.r + (f.to.r - f.from.r) * e;
        director.orbit.az = f.from.az + (f.to.az - f.from.az) * e;
        director.orbit.pol = f.from.pol + (f.to.pol - f.from.pol) * e;
        if (kk >= 1) MAP.fly = null;
      }
      if (director.isInteracting()) MAP.fly = null;

      /* labels: project, avoid each other, mark the current station */
      var w = window.innerWidth, h = window.innerHeight;
      var rects = [];
      ['.map-plate', '.map-legend', '.map-actions'].forEach(function (sel) {
        var n = document.querySelector(sel);
        if (!n) return;
        var rr = n.getBoundingClientRect();
        if (rr.width) rects.push([rr.left - 12, rr.top - 12, rr.right + 12, rr.bottom + 12]);
      });
      for (var i2 = 0; i2 < MAP_STOPS.length; i2++) {
        var st = MAP_STOPS[i2];
        _v.copy(st.anchor).project(camera);
        var sx = (_v.x * 0.5 + 0.5) * w;
        var sy = (-_v.y * 0.5 + 0.5) * h;
        var vis = _v.z > -1 && _v.z < 1 && sx > 30 && sx < w - 30 && sy > 56 && sy < h - 116;
        var lw = st.lw || 90, lh = st.lh || 18;
        /* a label never runs off the sheet: clamp its box inside the frame */
        var halfL = lw / 2 + 10;
        var loX = Math.min(halfL, w / 2), hiX = Math.max(w - halfL, w / 2);
        var lx2 = Math.max(loX, Math.min(hiX, sx));
        var dyy = 0;
        if (vis) {
          var cands = [0, -24, 24, -48, 48, -72, 72];
          var chosen = 0;
          for (var c = 0; c < cands.length; c++) {
            var t2 = sy + cands[c] - lh / 2 - 4, b2 = sy + cands[c] + lh / 2 + 4;
            var l2 = lx2 - lw / 2 - 8, r2 = lx2 + lw / 2 + 8;
            var clash = false;
            for (var q = 0; q < rects.length; q++) {
              var rr = rects[q];
              if (l2 < rr[2] && r2 > rr[0] && t2 < rr[3] && b2 > rr[1]) { clash = true; break; }
            }
            if (!clash) { chosen = cands[c]; break; }
            chosen = cands[c];
          }
          dyy = chosen;
          rects.push([lx2 - lw / 2 - 8, sy + dyy - lh / 2 - 4, lx2 + lw / 2 + 8, sy + dyy + lh / 2 + 4]);
        }
        st.el.style.left = lx2.toFixed(1) + 'px';
        st.el.style.top = (sy + dyy).toFixed(1) + 'px';
        st.el.style.visibility = vis ? 'visible' : 'hidden';
        st.el.classList.toggle('is-now', i2 === curPhaseIdx);
      }
    };

    /* ---- the wiring */
    if (viewBtn) viewBtn.addEventListener('click', function () { setMap(!MAP.on); });
    if (filmBtn) filmBtn.addEventListener('click', function () { setMap(false); });
    /* the drawn sheet is the other half of the map: one control between them */
    if (sheetBtn) sheetBtn.addEventListener('click', function () {
      if (mapBtn2d) mapBtn2d.click();
    });
    window.addEventListener('resize', function () { measureStops(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && MAP.on) setMap(false);
    });
    if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
      document.fonts.ready.then(function () { measureStops(); }).catch(function () {});
    }
    measureStops();
    MAP.measure = measureStops;

    BATTLE.setMap = setMap;
    BATTLE.mapInfo = function () {
      return {
        on: MAP.on,
        s: +MAP.s.toFixed(3),
        stops: MAP_STOPS.map(function (st) {
          return { key: st.key, ph: st.ph, s: +st.s.toFixed(3), at: [st.x, +st.gy.toFixed(1), st.z], label: (st.el.querySelector('.map-stop-label') || st.el).textContent, vis: st.el.style.visibility !== 'hidden' };
        })
      };
    };
  })();
})();

;if(window.SCENE_CRAFT_INSTANCES&&window.BATTLE){try{SCENE_CRAFT_INSTANCES.stamp(BATTLE.scene,BATTLE.groundAt);}catch(e){console.warn('livestock stamp failed',e);}}
});
