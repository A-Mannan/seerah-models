/* Badr · the battle — rebuilt from scratch. Stage 1: the world.
   This module is private until it passes every gate in
   openspec/changes/scene-integration/tasks.md. The live page keeps the old
   scene; this file is loaded only by app/dev-badr-next.html (noindex).

   World plan (metres, north = −z):
     z +104        south lip, the camera shelf (foreground dune)
     z +58…+92     Muslim camp, on the south terrace
     z +28…+42     the wells, west of the line (Muslims reached them first)
     z +16…+23     the Muslim line, three ranks, facing north
     z  +2…+10     the 3 v 3, on open sand between the lines
     z −14…−20     the Quraysh line, facing south
     z −52…−88     the Quraysh camp, north-east
     x ±55         the dune ridges close the corridor
     x +34, z −110 the pass the rout takes

   No Prophet ﷺ, no faces. One warm dawn key, no real-time shadows. */
Promise.all([
  window.SCENE_CRAFT_TREES ? SCENE_CRAFT_TREES.ready : Promise.resolve(true),
  window.VEG2C_PLANTS ? VEG2C_PLANTS.ready : Promise.resolve(true),
  window.__mountsReady ? __mountsReady : Promise.resolve(true)
]).then(function () {
(function () {
  'use strict';

  var U = ENGINE.util;
  var easeIO = U.easeIO, clamp01 = U.clamp01, smoothN = U.smoothN, fbm = ENGINE.fbm;

  var ctx = ENGINE.boot({
    failText: 'This model needs WebGL. The graded ledger in data/ledger carries every fact.',
    grade: false, linearFog: true, fogColor: 0x9c7d58
  });
  if (!ctx) return;
  var scene = ctx.scene, renderer = ctx.renderer, MOBILE = ctx.MOBILE, reduce = ctx.reduce;

  /* the palette: pale dawn sand, warm key from the east, cool sky fill */
  var sky = ENGINE.sky(ctx, {
    zenith: 0x2b3a55, horizon: 0xa8875c,
    stars: 420, starOpacity: 0.18,
    moonPos: [-170, 58, -230], moonOpacity: 0.24,
    hemiSky: 0x9fb0c4, hemiGround: 0x4a3a28, hemi: 0.46,
    sunColor: 0xffc27f, sun: 1.02, sunPos: [86, 26, -34], shadowBounds: 70, shadowFar: 240,
    fillColor: 0x8090a8, fill: 0.2, fillPos: [-50, 28, 40],
    rimColor: 0xffd9b0, rim: 0.26, rimPos: [8, 12, 64]
  });

  /* ------------------------------ terrain.
     The corridor is dead flat where men stand and fight; the ridges are
     sculpted, the wells sit in a shallow bowl, the ʿarīsh on its knoll, and
     the south lip is the shelf every southern camera stands behind. */
  /* the previous Badr ground, kept: a flat battle corridor inside sculpted
     dunes, the ʿarīsh knoll, the corner mounds, wear where the armies walked.
     No channel, no dip, no trench. */
  function heightAt(x, z) {
    var out = Math.max(smoothN(Math.abs(x), 58, 80), smoothN(z, 32, 52), smoothN(-z, 40, 60));
    var h = (fbm(x * 0.024 + 11.2, z * 0.024 + 7.4, 3) - 0.5) * 9.0 * out;
    h += (fbm(x * 0.06 + 3.7, z * 0.06 + 9.1, 2) - 0.5) * 1.8 * out;
    h += 3.2 * Math.exp(-Math.pow((x + 28) / 16, 2) - Math.pow((z - 36) / 12, 2));
    h += 3.0 * Math.exp(-Math.pow((x - 28) / 16, 2) - Math.pow((z - 34) / 12, 2));
    h += 2.0 * Math.exp(-Math.pow((x + 7.5) / 3.4, 2) - Math.pow((z - 23.5) / 2.6, 2));
    var r = Math.hypot(x, z + 4);
    h += Math.max(0, r - 125) * 0.05 * (0.6 + 0.4 * fbm(x * 0.011, z * 0.011, 2));
    h += (fbm(x * 0.35, z * 0.35, 2) - 0.5) * 0.05 * (1 - out);
    return Math.max(-5, h);
  }
  var WEAR_T = new THREE.Color(0x9a815c);
  function segDist(x, z, ax, az, bx, bz) {
    var dx = bx - ax, dz = bz - az;
    var L = dx * dx + dz * dz;
    var t = L ? clamp01(((x - ax) * dx + (z - az) * dz) / L) : 0;
    return Math.hypot(x - (ax + dx * t), z - (az + dz * t));
  }
  function wearAt(x, z) {
    var w = 0.15 * (1 - smoothN(Math.abs(z - 2), 6, 15)) * (1 - smoothN(Math.abs(x), 26, 44));
    var dw = Math.hypot(x - 9, z - 3.8);
    w += 0.17 * (1 - smoothN(dw, 3.5, 9));
    var dq = Math.hypot(x - 36, z - 8);
    w += 0.10 * (1 - smoothN(dq, 3, 7));
    var rd = Math.min(
      segDist(x, z, 4, -2, -10, -10),
      segDist(x, z, -10, -10, -26, -24),
      segDist(x, z, 8.5, 5, -8, -7)
    );
    w += 0.11 * (1 - smoothN(rd, 2.5, 7));
    return w * (0.55 + 0.45 * fbm(x * 0.09, z * 0.09, 3));
  }
  function colorAt(x, z, y, base) {
    var w = wearAt(x, z);
    if (w < 0.015) return null;
    return base.clone().lerp(WEAR_T, Math.min(0.34, w));
  }
  ENGINE.ground(ctx, heightAt, {
    base: '#eee6d4', repeat: 26, bumpScale: 0.12,
    size: 420, seg: MOBILE ? 128 : 192,
    sand: 0xd3bf9b, crest: 0xe0cda8, trough: 0xb3a284, grit: 0xc4b393,
    colorAt: colorAt, light: '#fff8e8', dark: '#6b5f4a', scoreAlpha: 0.07
  });

  var props = ENGINE.props(ctx, heightAt);
  /* the horizon is sculpted in the heightfield itself — separate ridge props
     on top of dunes read as floating pancakes, so none are used */

  /* ------------------------------ wells.
     Low stone kerbs (about 0.5 m), a real mouth, water in shadow, one with a
     windlass and rope. They must read as wells, not barrels. */
  var stoneM = new THREE.MeshLambertMaterial({ color: 0x8b7a5f });
  var stoneD = new THREE.MeshLambertMaterial({ color: 0x6d5f49 });
  var waterM = new THREE.MeshLambertMaterial({ color: 0x24405a });
  var woodM = new THREE.MeshLambertMaterial({ color: 0x6b5539 });
  var statics = new THREE.Group();
  scene.add(statics);
  function well(x, z, windlass, troughSide) {
    var g = new THREE.Group();
    var gy = heightAt(x, z);
    g.position.set(x, gy, z);
    /* the kerb: one continuous masonry ring, no gaps to see through */
    var kerb = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.19, 6, 18), stoneM);
    kerb.rotation.x = Math.PI / 2;
    kerb.position.y = 0.33;
    g.add(kerb);
    var kerbBase = new THREE.Mesh(new THREE.TorusGeometry(1.16, 0.17, 5, 18), stoneD);
    kerbBase.rotation.x = Math.PI / 2;
    kerbBase.position.y = 0.10;
    g.add(kerbBase);
    /* cap stones, irregular, seated on the ring */
    for (var ci = 0; ci < 10; ci++) {
      var ca = (ci / 10) * Math.PI * 2 + 0.16;
      var cap = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.12, 0.26), ci % 2 ? stoneM : stoneD);
      cap.position.set(Math.cos(ca) * 1.12, 0.52, Math.sin(ca) * 1.12);
      cap.rotation.y = -ca;
      cap.rotation.z = (ci % 3 - 1) * 0.04;
      g.add(cap);
    }
    /* the mouth: dark water in shadow, not a blue disc */
    var water = new THREE.Mesh(new THREE.CircleGeometry(0.94, 18), new THREE.MeshLambertMaterial({ color: 0x1b2620 }));
    water.rotation.x = -Math.PI / 2;
    water.position.y = -0.24;
    g.add(water);
    var shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.97, 0.97, 0.62, 18, 1, true),
      new THREE.MeshLambertMaterial({ color: 0x3a3125, side: THREE.DoubleSide }));
    shaft.position.y = 0.05;
    g.add(shaft);
    if (windlass) {
      [-1.32, 1.32].forEach(function (px) {
        var post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 1.9, 6), woodM);
        post.position.set(px, 0.95, 0);
        g.add(post);
      });
      var bar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.9, 6), woodM);
      bar.rotation.z = Math.PI / 2;
      bar.position.y = 1.82;
      g.add(bar);
      var rope = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.62, 4), new THREE.MeshLambertMaterial({ color: 0x9a8763 }));
      rope.position.set(0.28, 0.98, 0);
      g.add(rope);
      var bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.13, 0.26, 8), woodM);
      bucket.position.set(0.28, 0.18, 0);
      g.add(bucket);
    }
    if (troughSide) {
      var tr = new THREE.Group();
      var bed = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.30, 0.55), stoneM);
      bed.position.y = 0.15; tr.add(bed);
      var lip = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.07, 0.64), stoneD);
      lip.position.y = 0.31; tr.add(lip);
      tr.position.set(troughSide[0], 0, troughSide[1]);
      tr.rotation.y = 0.35;
      g.add(tr);
    }
    g.traverse(function (o) { if (o.isMesh) { o.receiveShadow = true; } });
    statics.add(g);
    return g;
  }
  /* the wells of Badr, in the wadi between the lines; the Muslims hold them
     and have choked the rest (BADR-019) */
  well(6.6, 2.4, true, [1.5, 1.1]);
  well(9.8, 4.8, false, null);
  well(12.6, 2.6, false, [1.2, -1.0]);
  /* choked wells read as stone, not pale discs: a low rubble cap */
  [[4.6, 5.8], [16.6, 5.4]].forEach(function (p) {
    var gy = heightAt(p[0], p[1]);
    for (var i = 0; i < 6; i++) {
      var a = i / 6 * Math.PI * 2;
      var cap = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.18, 0.34), i % 2 ? stoneM : stoneD);
      cap.position.set(p[0] + Math.cos(a) * 0.55, gy + 0.08, p[1] + Math.sin(a) * 0.55);
      cap.rotation.y = -a;
      statics.add(cap);
    }
  });

  /* ------------------------------ tents.
     A-frame canvas over a ridge pole, guy ropes to pegs, a back wall and an
     open front. Low poly, weathered, and seated on the sand at each corner. */
  function tentAt(x, z, rot, w, d, h, canvasCol) {
    var g = new THREE.Group();
    var gy = heightAt(x, z);
    g.position.set(x, gy, z);
    g.rotation.y = rot;
    var poleM = new THREE.MeshLambertMaterial({ color: 0x5b4a33 });
    var cloth = new THREE.MeshLambertMaterial({ color: canvasCol });
    var clothD = new THREE.MeshLambertMaterial({ color: canvasCol, side: THREE.DoubleSide });
    /* ridge pole and two uprights */
    var ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, d + 0.5, 5), poleM);
    ridge.rotation.x = Math.PI / 2;
    ridge.position.y = h;
    g.add(ridge);
    [-d / 2, d / 2].forEach(function (pz) {
      var post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, h, 5), poleM);
      post.position.set(0, h / 2, pz);
      g.add(post);
    });
    /* two canvas panels, ridge to ground */
    var halfW = w / 2;
    var panelLen = Math.hypot(halfW, h) + 0.18; /* small eave overhang */
    var ang = Math.atan2(h, halfW);
    [-1, 1].forEach(function (side) {
      var p = new THREE.Mesh(new THREE.BoxGeometry(panelLen, 0.035, d + 0.4), clothD);
      p.position.set(side * halfW / 2, h / 2, 0);
      p.rotation.z = -side * ang;
      g.add(p);
    });
    /* the triangular back closes the tent; the front stays open and dark */
    var tri = new THREE.Shape();
    tri.moveTo(-w / 2, 0); tri.lineTo(w / 2, 0); tri.lineTo(0, h); tri.closePath();
    var back = new THREE.Mesh(new THREE.ShapeGeometry(tri), new THREE.MeshLambertMaterial({ color: canvasCol, side: THREE.DoubleSide }));
    back.position.set(0, 0, -d / 2 - 0.02);
    g.add(back);
    /* guy ropes from the ridge ends */
    [-1, 1].forEach(function (sz) {
      [-1, 1].forEach(function (sx) {
        var rope = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, Math.hypot(w * 0.55, h) + 0.6, 3),
          new THREE.MeshLambertMaterial({ color: 0x8d7b5c }));
        rope.position.set(sx * w * 0.28, h * 0.5, sz * (d / 2 + 0.3));
        rope.rotation.z = sx * (Math.PI / 2 - 0.9);
        rope.rotation.x = sz * 0.5;
        g.add(rope);
      });
    });
    g.traverse(function (o) { if (o.isMesh) o.receiveShadow = true; });
    statics.add(g);
    return g;
  }

  /* Muslim camp: two short rows facing a lane, then the picket line */
  /* the Muslim camp, on the nearer bank behind the line */
  var MUSLIM_TENTS = [
    [-40, 20.0, 0.10, 4.0], [-34, 20.4, -0.06, 3.8],
    [-24, 20.2, 0.04, 4.0], [-19, 20.6, -0.1, 3.9],
    [20, 20.4, 0.02, 3.9], [26, 20.0, -0.05, 4.0],
    [34, 20.3, 0.08, 3.8], [40, 20.6, -0.03, 4.0]
  ];
  MUSLIM_TENTS.forEach(function (t) {
    tentAt(t[0], t[1], t[2] + Math.PI / 2, t[3], t[3] * 1.08, t[3] * 0.52, 0xc0ab88);
  });
  /* Quraysh camp: a bigger, denser camp north-east, its own lane */
  /* the Quraysh camp, on the farther bank, north-east */
  var QURAYSH_TENTS = [
    [-23, -30.5, 0.04, 4.4], [-18, -30.2, -0.05, 4.2], [-13, -30.6, 0.07, 4.4],
    [-8, -30.3, 0.0, 4.2], [-3, -30.6, -0.06, 4.4], [2, -30.2, 0.05, 4.2],
    [7, -30.5, 0.04, 4.4], [12, -30.3, -0.04, 4.2], [17, -30.6, 0.06, 4.4], [22, -30.2, 0.0, 4.2],
    [-19, -36.2, 0.05, 4.0], [-9, -36.5, -0.03, 4.0], [1, -36.2, 0.04, 4.0], [11, -36.6, -0.05, 4.0], [21, -36.3, 0.03, 4.0]
  ];
  QURAYSH_TENTS.forEach(function (t) {
    tentAt(t[0], t[1], t[2] + Math.PI / 2, t[3], t[3] * 1.06, t[3] * 0.55, 0xad9a7c);
  });

  /* the ʿarīsh: a flat-roofed booth on the knoll behind the line */
  (function arish() {
    var g = new THREE.Group();
    var gy = heightAt(-7.5, 23.5);
    g.position.set(-7.5, gy, 23.5);
    [[-1.7, -1.2], [1.7, -1.2], [-1.7, 1.2], [1.7, 1.2]].forEach(function (p) {
      var post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.10, 2.35, 6), woodM);
      post.position.set(p[0], 1.17, p[1]);
      g.add(post);
    });
    for (var i = 0; i < 7; i++) {
      var slat = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.055, 0.52), new THREE.MeshLambertMaterial({ color: 0x746448 }));
      slat.position.set(0, 2.38, -1.26 + i * 0.42);
      g.add(slat);
    }
    var beam = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.09, 0.14), woodM);
    beam.position.y = 2.5;
    g.add(beam);
    statics.add(g);
  })();

  /* bake every static prop into one mesh: tents, wells, the booth. The live
     scene keeps its draw calls for the living things. */
  if (ENGINE.merge && ENGINE.merge.mergeMeshList) {
    ENGINE.merge.mergeMeshList(ENGINE.merge.collectMergeable(statics), statics, true);
  }

  /* corridor rocks: weight and scale in the midground, never on the floor */
  [[-34, 44, 1.6], [-42, 20, 1.2], [-38, -6, 1.8], [-44, -30, 1.3],
   [30, 40, 1.4], [36, 14, 1.9], [44, -12, 1.2], [34, -40, 1.6],
   [-30, 58, 1.1], [18, -88, 2.2], [-16, -92, 1.8]].forEach(function (r) {
    props.rock(r[0], r[1], r[2]);
  });

  /* ------------------------------ mounts and animals.
     Imported GLB horses and camels (seated by the engine), riders omitted at
     rest. The lines are deliberate: horse pickets, a camel string. */
  props.horse(-22, 22.5, 0.8, false);
  props.horse(-17, 24, -0.2, false);
  props.horse(-12, 22.8, 0.4, false);
  props.camel(-34, 23.5, 1.2);
  props.camel(-30, 24.5, 2.4);
  props.camel(10, 24, -1.1);
  props.camel(14, 25, 0.3);
  props.horse(-20, -33.5, 2.2, false);
  props.horse(-15, -34, 1.5, false);
  props.horse(-10, -33.6, 2.6, false);
  props.camel(8, -34.5, -0.6);
  props.camel(13, -34, 0.9);

  /* ------------------------------ vegetation.
     GLB date palms at true scale, groves away from the hero camera axis, and
     acacia on the west ridge foot. Fronds must stay lit, never black spikes. */
  function palmAt(x, z, h, lean) {
    var g = window.SCENE_CRAFT_TREES && SCENE_CRAFT_TREES.enginePalm(ctx, heightAt, x, z, h, lean);
    if (g) return g;
    return props.palm ? props.palm(x, z, h, lean, false) : null;
  }
  function groveAt(x, z, w, d, n) {
    var g = window.SCENE_CRAFT_TREES && SCENE_CRAFT_TREES.palmGrove(ctx, heightAt, x, z, w, d, n, { kind: 'grove' });
    if (g) return g;
    return props.palmGrove ? props.palmGrove(x, z, w, d, n) : null;
  }
  groveAt(-16, 5, 12, 10, MOBILE ? 4 : 6);
  palmAt(-16.4, 14.6, 3.6, 0.8);
  palmAt(-19.2, 10.8, 3.0, 0.5);
  palmAt(-14.6, 9.2, 2.6, 0.9);
  if (window.VEG2C_PLANTS) {
    VEG2C_PLANTS.reeds(ctx, heightAt, -6.6, 0.4, MOBILE ? 12 : 20);
    VEG2C_PLANTS.acacia(ctx, heightAt, -42, 2, 0.95, 11);
    VEG2C_PLANTS.acacia(ctx, heightAt, 40, 6, 0.85, 5);
  }

  /* ------------------------------ the armies: the crafted FIGURE itself.
     battle-figure-craft reviewed one figure (turban + long qamīṣ, or mailed);
     the field uses that same rig at full detail, baked per kit and instanced.
     No decimated crowd bake stands in for it. */
  function bakedFigure(kit) {
    var fig = FIGURE.make({ kit: kit });
    FIGURE.pose(fig, { action: 'idle', time: 0, distance: 0, reducedMotion: false, heightAt: function () { return 0; } });
    var baked = FIGURE.bakeRig(fig);
    var g = baked && baked.geometry ? baked.geometry : baked;
    g.computeBoundingBox();
    g.computeVertexNormals();
    return g;
  }
  var GEO_NONE = bakedFigure('none');
  var GEO_MAILED = bakedFigure('mailed');
  var FIG_MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, metalness: 0, flatShading: true, side: THREE.DoubleSide });
  var UP = new THREE.Vector3(0, 1, 0);

  function armyBattalions(opts) {
    var groups = [], banners = [];
    var n = opts.counts.length;
    for (var b = 0; b < n; b++) {
      var count = opts.counts[b];
      var ranks = opts.ranks;
      var per = Math.ceil(count / ranks);
      var width = per * opts.dx;
      var mesh = new THREE.InstancedMesh(opts.geo, FIG_MAT, count);
      var m = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), p = new THREE.Vector3();
      var idx = 0;
      for (var r = 0; r < ranks && idx < count; r++) {
        for (var c = 0; c < per && idx < count; c++, idx++) {
          var h1 = Math.abs(Math.sin(idx * 12.9898 + opts.seed + b * 7.7) * 43758.5453) % 1;
          var h2 = Math.abs(Math.sin(idx * 78.233 + opts.seed + b * 3.1) * 12345.6789) % 1;
          var x = (c - (per - 1) / 2) * opts.dx + (r % 2 ? opts.dx * 0.5 : 0) + (h1 - 0.5) * 0.26;
          var z = r * opts.dz + (h2 - 0.5) * 0.24;
          q.setFromAxisAngle(UP, opts.facing + (h1 - 0.5) * 0.14);
          sc.setScalar(0.955 + h2 * 0.085);
          p.set(x, heightAt(x + opts.x0(b), z + opts.zFront), z);
          m.compose(p, q, sc);
          mesh.setMatrixAt(idx, m);
        }
      }
      mesh.instanceMatrix.needsUpdate = true;
      mesh.frustumCulled = false;
      /* the spear: one instance per man, upright with a small lean */
      var spearGeo = ENGINE.merge.mergeParts([
        { geo: new THREE.CylinderGeometry(0.022, 0.030, 2.25, 5), p: [0, 1.12, 0], c: new THREE.Color(0x6b5a42) },
        { geo: new THREE.ConeGeometry(0.045, 0.24, 5), p: [0, 2.36, 0], c: new THREE.Color(0x9a9382) }
      ]);
      var spears = new THREE.InstancedMesh(spearGeo, new THREE.MeshLambertMaterial({ vertexColors: true }), count);
      idx = 0;
      for (var rr = 0; rr < ranks && idx < count; rr++) {
        for (var cc = 0; cc < per && idx < count; cc++, idx++) {
          var s1 = Math.abs(Math.sin(idx * 12.9898 + opts.seed + b * 7.7) * 43758.5453) % 1;
          var s2 = Math.abs(Math.sin(idx * 78.233 + opts.seed + b * 3.1) * 12345.6789) % 1;
          var sx = (cc - (per - 1) / 2) * opts.dx + (rr % 2 ? opts.dx * 0.5 : 0) + (s1 - 0.5) * 0.26 + 0.30;
          var sz = rr * opts.dz + (s2 - 0.5) * 0.24 + 0.06;
          q.setFromAxisAngle(UP, opts.facing + (s1 - 0.5) * 0.12);
          sc.setScalar(0.96 + s2 * 0.08);
          p.set(sx, heightAt(sx + opts.x0(b), sz + opts.zFront), sz);
          var tilt = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), (s1 - 0.5) * 0.10);
          q.multiply(tilt);
          m.compose(p, q, sc);
          spears.setMatrixAt(idx, m);
        }
      }
      spears.instanceMatrix.needsUpdate = true;
      spears.frustumCulled = false;
      var grp = new THREE.Group();
      grp.add(mesh);
      grp.add(spears);
      grp.position.set(opts.x0(b), 0, opts.zFront);
      scene.add(grp);
      groups.push(grp);
      /* a standard for each battalion, behind its centre */
      banners.push(standardAt(opts.x0(b), opts.zFront + opts.bannerZ, opts.side));
    }
    return { groups: groups, banners: banners };
  }

  /* the Muslim line: three battalions, three ranks, visibly compact */
  var MUSLIM_X = [-30, 0, 30];
  var muslimArmy = armyBattalions({
    counts: [105, 104, 104], ranks: 3, dx: 0.98, dz: 1.32,
    x0: function (b) { return MUSLIM_X[b]; }, zFront: 12.6, facing: Math.PI,
    geo: GEO_NONE, seed: 11, side: 0, bannerZ: 3.4
  });
  /* the Quraysh line: three divisions, eight ranks, wider and deeper */
  var QURAYSH_X = [-54, 0, 54];
  var qurayshArmy = armyBattalions({
    counts: [334, 333, 333], ranks: 8, dx: 0.92, dz: 1.3,
    x0: function (b) { return QURAYSH_X[b]; }, zFront: -22.0, facing: 0,
    geo: GEO_MAILED, seed: 37, side: 1, bannerZ: -3.2
  });

  /* the two named standards over the lines */
  function standardAt(x, z, side) {
    var g = new THREE.Group();
    var pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 4.4, 6), new THREE.MeshLambertMaterial({ color: 0x5b4a33 }));
    pole.position.y = 2.2; g.add(pole);
    var cloth = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.8),
      new THREE.MeshLambertMaterial({ color: side ? 0x2b2620 : 0xe8e2d2, side: THREE.DoubleSide }));
    cloth.position.set(0.62, 3.72, 0); g.add(cloth);
    var tip = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.2, 5), new THREE.MeshLambertMaterial({ color: 0xc39a33 }));
    tip.position.y = 4.45; g.add(tip);
    g.position.set(x, heightAt(x, z), z);
    scene.add(g);
    return g;
  }
  standardAt(0, -18.6, 1);     /* Abū Jahl's standard, over the centre division */

  /* ------------------------------ the 3 v 3: FIGURE puppets.
     Three pairs, ledger pairing: ʿUbaydah/ʿUtbah, Ḥamzah/Shaybah,
     ʿAlī/al-Walīd. Feet on the sand, no faces. */
  function puppet(x, z, ry, kit, scale) {
    var g = new THREE.Group();
    g.position.set(x, heightAt(x, z), z);
    g.rotation.y = ry;
    scene.add(g);
    var fig = FIGURE.make({ kit: kit });
    fig.root.scale.setScalar(scale || 1.12);
    g.add(fig.root);
    return { g: g, fig: fig };
  }
  var duel = [
    { m: puppet(-3.2, 11.5, Math.PI, 'none'), q: puppet(-5.5, -13.8, 0, 'mailed'), from: [-3.2, 11.5], to: [-3.2, 3.4], qfrom: [-5.5, -13.8], qto: [-3.6, -3.0], action: 'sword' },
    { m: puppet(0, 11.2, Math.PI, 'none'), q: puppet(0, -13.4, 0, 'mailed'), from: [0, 11.2], to: [0.2, 3.6], qfrom: [0, -13.4], qto: [0.0, -3.2], action: 'sword' },
    { m: puppet(3.2, 11.5, Math.PI, 'spear'), q: puppet(5.5, -13.8, 0, 'mailed'), from: [3.2, 11.5], to: [3.4, 3.6], qfrom: [5.5, -13.8], qto: [3.6, -3.0], action: 'spear' }
  ];

  function applyArmies(i, t) {
    var mZ = 0, qZ = 0, qTurn = 0;
    if (i === 2) { var k = easeIO(clamp01(t / 0.86)); mZ = -1.3 * k; qZ = 0.9 * k; }
    if (i >= 4) {
      var rr = i === 5 ? easeIO(clamp01(t / 0.55)) : (i === 4 ? 0 : 1);
      qZ = -rr * 8.0; qTurn = rr * 0.5; mZ = -1.3;
    }
    muslimArmy.groups.forEach(function (g) { g.position.z = 12.6 + mZ; });
    qurayshArmy.groups.forEach(function (g, b) {
      g.position.z = -22.0 + qZ;
      g.rotation.y = qTurn * (b === 0 ? 1 : b === 2 ? 0.7 : 0.4);
    });
  }

  function applyDuelPuppets(t) {
    var on = t >= 0;
    var walkK = easeIO(clamp01(t / 0.34));
    var action = t > 0.36;
    var fallK = easeIO(clamp01((t - 0.82) / 0.12));
    duel.forEach(function (p, idx) {
      var mx = p.from[0] + (p.to[0] - p.from[0]) * walkK;
      var mz = p.from[1] + (p.to[1] - p.from[1]) * walkK;
      var qx = p.qfrom[0] + (p.qto[0] - p.qfrom[0]) * walkK;
      var qz = p.qfrom[1] + (p.qto[1] - p.qfrom[1]) * walkK;
      p.m.g.position.set(mx, heightAt(mx, mz), mz);
      p.q.g.position.set(qx, heightAt(qx, qz), qz);
      var walkDist = 8 * walkK;
      FIGURE.pose(p.m.fig, { action: action ? 'sword' : 'walk', time: t, distance: walkDist, reducedMotion: reduce, heightAt: function () { return 0; } });
      FIGURE.pose(p.q.fig, { action: action ? 'sword' : 'walk', time: t + 0.2, distance: walkDist, reducedMotion: reduce, heightAt: function () { return 0; } });
      /* the three Quraysh champions go down */
      var fk = easeIO(clamp01((t - (0.80 + idx * 0.04)) / 0.12));
      p.q.g.rotation.x = -1.45 * fk;
      p.q.g.position.y = heightAt(qx, qz) - 0.1 * fk;
    });
  }

  /* ------------------------------ phases and cameras */
  var PHASES = [
    { id: 'ground', name: 'the ground', dur: 13 },
    { id: 'duel', name: '3 v 3', dur: 14 },
    { id: 'advance', name: 'the advance', dur: 12 },
    { id: 'wells', name: 'the wells', dur: 12 },
    { id: 'sand', name: 'the sand', dur: 13 },
    { id: 'rout', name: 'the rout', dur: 12 },
    { id: 'reckoning', name: 'the reckoning', dur: 14 }
  ];
  var TOTAL = 0; PHASES.forEach(function (p) { TOTAL += p.dur; });

  var SHOTS = {
    ground: [{ t0: 0, t1: 1.001, p0: [58, 26, 62], p1: [44, 18, 46], l0: [0, 2, 4], l1: [0, 2, 0],
      portrait: { p0: [66, 34, 76], p1: [50, 24, 56], l0: [0, 3, 4], l1: [0, 3, 0] } }],
    duel: [{ t0: 0, t1: 1.001, p0: [14, 3.2, 22], p1: [9, 2.6, 15], l0: [0, 1.3, 3], l1: [-1, 1.1, -2],
      portrait: { p0: [17, 5.4, 28], p1: [11, 4.6, 20], l0: [0, 1.8, 4], l1: [-1, 1.6, -1] } }],
    advance: [{ t0: 0, t1: 1.001, p0: [42, 5.2, 34], p1: [30, 4.2, 26], l0: [0, 1.6, 6], l1: [-2, 1.4, -4],
      portrait: { p0: [48, 8, 40], p1: [34, 6.5, 30], l0: [0, 2.2, 6], l1: [-2, 2, -4] } }],
    wells: [{ t0: 0, t1: 1.001, p0: [28, 4.4, 16], p1: [22, 3.6, 12], l0: [10, 0.9, 3], l1: [8, 0.8, 3],
      portrait: { p0: [32, 6.4, 20], p1: [25, 5.2, 15], l0: [10, 1.2, 3], l1: [8, 1.1, 3] } }],
    sand: [{ t0: 0, t1: 1.001, p0: [20, 3.0, -2], p1: [14, 2.6, -8], l0: [6, 1.2, -8], l1: [4, 1.1, -12],
      portrait: { p0: [24, 5.2, 2], p1: [17, 4.4, -5], l0: [6, 1.6, -8], l1: [4, 1.5, -12] } }],
    rout: [{ t0: 0, t1: 1.001, p0: [-40, 18, -38], p1: [-28, 14, -30], l0: [8, 2, 10], l1: [6, 2, 2],
      portrait: { p0: [-46, 24, -44], p1: [-32, 19, -35], l0: [8, 2.6, 10], l1: [6, 2.6, 2] } }],
    reckoning: [{ t0: 0, t1: 1.001, p0: [30, 40, 54], p1: [46, 30, 40], l0: [0, 1, 2], l1: [0, 1, 0],
      portrait: { p0: [36, 50, 64], p1: [52, 38, 48], l0: [0, 1.5, 2], l1: [0, 1.5, 0] } }]
  };
  var PRESETS = {
    ground: { p: [58, 26, 62], l: [0, 2, 4] },
    duel: { p: [14, 3.2, 22], l: [0, 1.3, 3] },
    wells: { p: [28, 4.4, 16], l: [10, 0.9, 3] },
    camps: { p: [-14, 6.0, 38], l: [-30, 1.2, 50] },
    aerial: { p: [34, 58, 96], l: [0, 0, 0] }
  };

  var director = ENGINE.director(ctx);
  var clock = director.clock;
  function applyFrac(frac, info) {
    var i = info ? info.i : 0, t = info ? info.t : 0;
    applyArmies(i, t);
    if (i === 1) applyDuelPuppets(t);
    else duel.forEach(function (p) {
      p.q.g.rotation.x = 0;
      FIGURE.pose(p.m.fig, { action: 'idle', time: 0, distance: 0, reducedMotion: reduce, heightAt: function () { return 0; } });
      FIGURE.pose(p.q.fig, { action: 'idle', time: 0, distance: 0, reducedMotion: reduce, heightAt: function () { return 0; } });
    });
  }

  var BATTLE = ENGINE.runner(ctx, {
    phases: PHASES, shots: SHOTS, impacts: [], presets: PRESETS,
    director: director,
    applyFrac: applyFrac,
    api: {
      stage: function () {
        var info = BATTLE.info();
        return { stage: 1, tris: info.tris, calls: info.calls, ground: +heightAt(0, 0).toFixed(2) };
      }
    }
  });
})();
});
