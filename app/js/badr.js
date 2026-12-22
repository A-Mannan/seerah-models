Promise.all([window.SCENE_CRAFT_TREES ? SCENE_CRAFT_TREES.ready : Promise.resolve(true), window.VEG2C_PLANTS ? VEG2C_PLANTS.ready : Promise.resolve(true), window.__mountsReady ? __mountsReady : Promise.resolve(true)]).then(function(){
/* Badr · the battle in 3D — the Badr scene module.
   Layout, formations, choreography, the Abu Jahl vignette, ledger-graded copy
   and the public BATTLE clock API, all built on the shared ENGINE (engine.js):
   renderer, dawn sky, heightfield, props, merge, crowd, labels, director
   (clock + shot list + orbit) and particles.
   Vocabulary: ground, valley, wells, basin, the ʻarish, banner-bands, rigged
   faceless champions. The Prophet ﷺ is never depicted; no face is ever shown. */
(function () {
  'use strict';
  var __vegRandomState=123456789; window.SCENE_CRAFT_RANDOM=function(){__vegRandomState=(Math.imul(1664525,__vegRandomState)+1013904223)>>>0;return __vegRandomState/4294967296;};
  var U = ENGINE.util;
  var easeIO = U.easeIO, clamp01 = U.clamp01, hash2 = U.hash2, smoothN = U.smoothN, fbm = ENGINE.fbm;
  var ctx = ENGINE.boot({
    failText: 'The 3D battle needs WebGL. The graded ledger in data/badr.json carries every fact; nothing is hidden behind the model.',
    grade: false, linearFog: true, fogColor: 0x8a7355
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

  /* ------------------------------ night-to-dawn sky and lights (build q)
     The palette is Badr's; the dome, moon, stars and rig are the engine's. */
  var sky = ENGINE.sky(ctx, {
    zenith: 0x24304a, horizon: 0x9a7850,
    stars: 520, starOpacity: 0.22,
    moonPos: [-160, 62, -240], moonOpacity: 0.3,
    hemiSky: 0x8fa0b8, hemiGround: 0x3a2f22, hemi: 0.44,
    sunColor: 0xffc27d, sun: 0.9, sunPos: [64, 34, -46], shadowBounds: 72, shadowFar: 240,
    fillColor: 0x7d8ea8, fill: 0.2, fillPos: [-40, 30, 40],
    rimColor: 0xffd9b0, rim: 0.3, rimPos: [10, 14, 60]
  });
  /* the day arrives: the battle is fought into the morning, so the key climbs
     through the timeline — the night sky loses its stars and moon, the sun
     lifts and hardens, and by the rout the field runs in full light. */
  var dayBase = {
    sun: sky.sun.intensity, hemi: sky.hemi.intensity, fill: sky.fill.intensity,
    sunY: sky.sun.position.y, starO: sky.stars.material.opacity,
    moonO: sky.moonDisk.material.opacity, glowO: sky.moonGlow.material.opacity
  };
  function dayK(i, t) {
    if (i === 0) return 0.10 + 0.10 * t;
    if (i === 1) return 0.20 + 0.18 * t;
    if (i === 2) return 0.38 + 0.20 * t;
    if (i === 3) return 0.58 + 0.18 * t;
    if (i === 4) return 0.76 + 0.12 * t;
    return 0.88 + 0.12 * Math.min(1, i - 4);
  }
  function applyDay(k) {
    sky.dome.material.color.setRGB(0.92 + 0.10 * k, 0.90 + 0.13 * k, 0.88 + 0.20 * k);
    sky.sun.intensity = dayBase.sun * (1 + 0.20 * k);
    sky.hemi.intensity = dayBase.hemi * (1 + 0.14 * k);
    sky.fill.intensity = dayBase.fill * (1 + 0.15 * k);
    sky.sun.position.y = dayBase.sunY + 9 * k;
    var fade = 1 - clamp01((k - 0.2) / 0.55);
    sky.stars.material.opacity = dayBase.starO * fade;
    sky.moonDisk.material.opacity = dayBase.moonO * fade;
    sky.moonGlow.material.opacity = dayBase.glowO * fade;
  }

  /* ------------------------------ terrain: a sculpted valley around a flat
     battle corridor. The wells, both lines, both camps, the plinth and
     al-Qalib all sit on flat sand; dune fields rise beyond the corridor and
     the valley walls lift toward the horizon. */
  function heightAt(x, z) {
    var out = Math.max(
      smoothN(Math.abs(x), 44, 62),
      smoothN(z, 28, 46),
      smoothN(-z, 36, 54)
    );
    var h = (fbm(x * 0.024 + 11.2, z * 0.024 + 7.4, 3) - 0.5) * 9.0 * out;
    h += (fbm(x * 0.06 + 3.7, z * 0.06 + 9.1, 2) - 0.5) * 1.8 * out;
    /* framing mounds at the near corners: tight enough that the rear rank
       stands on flat sand, not on the mound's skirt */
    h += 3.2 * Math.exp(-Math.pow((x + 28) / 13, 2) - Math.pow((z - 36) / 8, 2));
    h += 3.0 * Math.exp(-Math.pow((x - 28) / 13, 2) - Math.pow((z - 34) / 8, 2));
    /* the ʿarish knoll: a low rise behind the line, the watch the station gave
       (BADR-020A, reported) — narrow in z so the crowd's rear rank stays flat */
    h += 2.0 * Math.exp(-Math.pow((x + 7.5) / 3.4, 2) - Math.pow((z - 23.5) / 1.6, 2));
    /* the valley walls lift toward the horizon */
    var r = Math.hypot(x, z + 4);
    h += Math.max(0, r - 125) * 0.05 * (0.6 + 0.4 * fbm(x * 0.011, z * 0.011, 2));
    /* micro ripple underfoot, flat enough that nothing floats */
    h += (fbm(x * 0.35, z * 0.35, 2) - 0.5) * 0.05 * (1 - out);
    return Math.max(-5, h);
  }
  /* build q's sand: the engine paints the texture and seats the heightfield.
     The ground is also worn: trampled corridors where the two lines closed,
     rings where the army drew at the wells, the rout's track north-west —
     the field remembers the battle. */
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
    sand: 0xd3bf9b, crest: 0xe0cda8, trough: 0xb3a284, grit: 0xc4b393,
    colorAt: colorAt
  });
  /* the rendered sand's own bilinear answer — figures and props on the steep
     ʿarish knoll seat on what the mesh actually draws, not the raw heightAt */
  var groundAt = ctx.groundAt || heightAt;

  /* distant ridges: the valley closes against the horizon */
  var props = ENGINE.props(ctx, heightAt);
  [[-96, -122, 62, 9], [86, -138, 56, 11], [148, -58, 42, 7], [-150, -40, 46, 8], [-240, -180, 90, 16], [210, -200, 84, 18]].forEach(function (r) {
    props.ridge(r[0], r[1], r[2], r[3]);
  });
  props.pebbleField(260, -34, -26, 68, 56);

  /* ------------------------------ landmarks */
  var stoneM = props.mats.stoneM, stoneDark = props.mats.stoneDark, waterM = props.mats.waterM, woodM = props.mats.woodM;
  [[6.6, 2.4], [9.8, 4.8], [12.6, 2.6]].forEach(function (w, wi) { props.well(w[0], w[1], wi === 0); });
  var basin = new THREE.Group();
  var basinBed = new THREE.Mesh(new THREE.CircleGeometry(1.6, 24), waterM);
  basinBed.rotation.x = -Math.PI / 2; basinBed.position.y = 0.1; basin.add(basinBed);
  for (var bs = 0; bs < 14; bs++) {
    var ba = (bs / 14) * Math.PI * 2;
    var bst = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.22, 0.26), bs % 2 ? stoneM : stoneDark);
    bst.position.set(Math.cos(ba) * 1.62, 0.11, Math.sin(ba) * 1.62);
    bst.rotation.y = -ba;
    bst.castShadow = true; bst.receiveShadow = true;
    basin.add(bst);
  }
  basin.position.set(25.0, groundAt(25.0, 6.0) + 0.02, 6.0);
  scene.add(basin);
  var trough = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.34, 0.52), stoneM);
  trough.position.set(26.5, groundAt(26.5, 7.5) + 0.17, 7.5);
  trough.castShadow = true; trough.receiveShadow = true;
  scene.add(trough);

  var arish = new THREE.Group();
  var aPosts = [[-1.7, -1.3], [1.7, -1.3], [-1.7, 1.3], [1.7, 1.3]];
  var arishGroundY = groundAt(-7.5, 23.5);
  /* the knoll curves: each post seats on the ground it actually stands on and
     runs up to the roof plane — a booth on a rise has posts of different
     exposure, not four legs of one length floating at a corner */
  aPosts.forEach(function (p) {
    var gx = -7.5 + p[0], gz = 23.5 + p[1];
    var baseRel = groundAt(gx, gz) - arishGroundY - 0.12;
    var h = 2.42 - baseRel;
    var post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, h, 6), woodM);
    post.position.set(p[0], baseRel + h / 2, p[1]);
    post.castShadow = true;
    arish.add(post);
  });
  for (var sl = 0; sl < 7; sl++) {
    var slat = new THREE.Mesh(new THREE.BoxGeometry(4.3, 0.06, 0.44), new THREE.MeshLambertMaterial({ color: 0x776a4e }));
    slat.position.set(0, 2.42, -1.35 + sl * 0.45);
    slat.rotation.x = 0.06;
    slat.castShadow = true;
    arish.add(slat);
  }
  var ridgePole = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.1, 0.16), woodM);
  ridgePole.position.set(0, 2.56, 0); ridgePole.castShadow = true; arish.add(ridgePole);
  arish.position.set(-7.5, arishGroundY, 23.5);
  scene.add(arish);

  var aftermathGroup = new THREE.Group();
  aftermathGroup.userData.keep = true;
  aftermathGroup.visible = false;
  scene.add(aftermathGroup);

  var well24 = props.well(36, 8, true, 1.25, { wallH: 1.35, waterY: 0.05, inner: true });
  /* the Quraysh leaders thrown into al-Qalib: dead FIGURE bodies piled inside
     the enlarged well, not old primitive bundles around it */
  var bodyM = new THREE.MeshLambertMaterial({ color: 0x3a332a });
  function bodyBundle(x, z, rot, parent) {
    var g = new THREE.Group();
    var body = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.23, 0.78, 6), bodyM);
    body.rotation.z = Math.PI / 2; body.position.set(0.02, 0.2, 0); g.add(body);
    var head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 6, 5), bodyM);
    head.position.set(0.5, 0.19, 0); g.add(head);
    var armGeo = new THREE.CylinderGeometry(0.055, 0.06, 0.46, 5);
    var legGeo = new THREE.CylinderGeometry(0.07, 0.08, 0.56, 5);
    var footGeo = new THREE.BoxGeometry(0.11, 0.055, 0.18);
    [-1, 1].forEach(function (side) {
      var arm = new THREE.Mesh(armGeo, bodyM);
      arm.rotation.z = Math.PI / 2; arm.rotation.y = side * 0.38;
      arm.position.set(0.2, 0.13, side * 0.2); g.add(arm);
      var leg = new THREE.Mesh(legGeo, bodyM);
      leg.rotation.z = Math.PI / 2; leg.rotation.y = side * 0.18;
      leg.position.set(-0.33, 0.12, side * 0.15); g.add(leg);
      var foot = new THREE.Mesh(footGeo, bodyM);
      foot.position.set(-0.62, 0.06, side * 0.18); foot.rotation.y = side * 0.18; g.add(foot);
    });
    g.position.set(x, 0, z); g.rotation.y = rot;
    g.traverse(function (o) { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    (parent || scene).add(g);
    return g;
  }
  function bakeDeadFigure(kit) {
    if (!window.FIGURE) return null;
    var fig = FIGURE.make({ kit: kit });
    FIGURE.pose(fig, { action: 'idle', time: 0, distance: 0, reducedMotion: true, heightAt: function () { return 0; } });
    var b = FIGURE.bakeRig(fig);
    var g = b.geometry || b;
    g.rotateX(-Math.PI / 2);
    g.computeBoundingBox();
    var bb = g.boundingBox;
    g.translate(0, -bb.min.y, -(bb.min.z + bb.max.z) / 2);
    g.computeVertexNormals();
    return g;
  }
  var deadGeo = bakeDeadFigure('mailed');
  var deadMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, metalness: 0, flatShading: true, side: THREE.DoubleSide });
  function buildDeadInstances(count, place, parent) {
    var mesh = new THREE.InstancedMesh(deadGeo, deadMat, count);
    mesh.castShadow = true; mesh.frustumCulled = false;
    var m = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3(), yAxis = new THREE.Vector3(0, 1, 0);
    for (var i = 0; i < count; i++) {
      var it = place(i);
      q.setFromAxisAngle(yAxis, it.ry || 0);
      p.set(it.x, it.y, it.z);
      m.compose(p, q, sc);
      mesh.setMatrixAt(i, m);
    }
    mesh.instanceMatrix.needsUpdate = true;
    (parent || aftermathGroup).add(mesh);
    return mesh;
  }
  if (deadGeo) {
    /* the 24 leaders thrown into the well: four layers of six bodies inside
       the enlarged shaft, the top layers visible above the rim */
    var wellBaseY = well24.position.y;
    buildDeadInstances(24, function (i) {
      var layer = Math.floor(i / 6), j = i % 6;
      var ang = (j / 6) * Math.PI * 2 + layer * 0.55;
      var rad = 0.42 + (j % 2) * 0.28;
      return {
        x: 36 + Math.cos(ang) * rad,
        y: wellBaseY + 0.16 + layer * 0.22,
        z: 8 + Math.sin(ang) * rad,
        ry: ang + Math.PI / 2 + (SCENE_CRAFT_RANDOM() - 0.5) * 0.5
      };
    });
    /* the seventy Quraysh dead on the field (BADR-048) */
    buildDeadInstances(70, function (kd) {
      var kx = -24 + (kd % 14) * 3.6 + (SCENE_CRAFT_RANDOM() - 0.5) * 1.8;
      var kz = -19.5 - Math.floor(kd / 14) * 1.35 + (SCENE_CRAFT_RANDOM() - 0.5) * 0.7;
      return { x: kx, y: groundAt(kx, kz), z: kz, ry: SCENE_CRAFT_RANDOM() * Math.PI * 2 };
    });
  } else {
    [[34.4,6.5,0.4],[35.2,5.9,1.1],[36.6,5.7,2.0],[37.9,6.3,2.6],[38.3,7.7,0.7],[37.7,9.1,1.5],[36.2,9.7,2.4],[34.8,9.1,0.2]].forEach(function (b) { bodyBundle(b[0], b[1], b[2], aftermathGroup); });
    for (var kd = 0; kd < 70; kd++) {
      var kx = -24 + (kd % 14) * 3.6 + (SCENE_CRAFT_RANDOM() - 0.5) * 1.8;
      var kz = -19.5 - Math.floor(kd / 14) * 1.35 + (SCENE_CRAFT_RANDOM() - 0.5) * 0.7;
      bodyBundle(kx, kz, SCENE_CRAFT_RANDOM() * Math.PI, aftermathGroup);
    }
  }

  /* fourteen graves on the near bank (BADR-047), east of the ʿarish knoll:
     each is an elongated raised earth mound with a headstone at the qibla
     (south, -z) end and a low footstone at the north end */
  var graveM = new THREE.MeshLambertMaterial({ color: 0x7a7263 });
  var moundM = new THREE.MeshLambertMaterial({ color: 0xb09a78 });
  for (var gm = 0; gm < 14; gm++) {
    var gx = 1.0 + gm * 1.05;
    var gz = 22.0;
    var mound = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 6), moundM);
    mound.scale.set(0.42, 0.26, 1.05);
    mound.position.set(gx, groundAt(gx, gz) + 0.02, gz);
    mound.receiveShadow = true; aftermathGroup.add(mound);
    var hsY = groundAt(gx, gz - 0.92);
    var stone = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.72, 0.14), graveM);
    stone.position.set(gx, hsY + 0.34, gz - 0.92);
    stone.rotation.y = (SCENE_CRAFT_RANDOM() - 0.5) * 0.12;
    stone.castShadow = true; stone.receiveShadow = true; aftermathGroup.add(stone);
    var fsY = groundAt(gx, gz + 0.92);
    var foot = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.34, 0.12), graveM);
    foot.position.set(gx, fsY + 0.15, gz + 0.92);
    foot.rotation.y = (SCENE_CRAFT_RANDOM() - 0.5) * 0.12;
    foot.castShadow = true; foot.receiveShadow = true; aftermathGroup.add(foot);
  }

  /* ------------------------------ set dressing */
  [[-26, 6, 1.3], [-23, -9, 0.8], [24, 2.6, 0.7], [-16, -22, 1.4], [10, -19, 0.9], [33, -14, 1.6], [-36, 14, 1.8], [40, 12, 1.2], [6, 26, 0.9], [-9, 30, 1.1], [30, -30, 2.2], [-14, 32, 1.5], [18, 27, 1.3], [-33, 8, 1.7]].forEach(function (r) { props.rock(r[0], r[1], r[2]); });
  props.scrubField(240, 0);
  sceneCraftEnginePalm(-16.4, 14.6, 3.6, 0.8); sceneCraftEnginePalm(-19.2, 10.8, 3.0, 0.5); sceneCraftEnginePalm(-14.6, 9.2, 2.6, 0.9);
  sceneCraftEnginePalm(26.8, -6.8, 3.2, 0.6); sceneCraftEnginePalm(23.4, -3.4, 2.7, 0.7);
  /* the grove at the wells */
  sceneCraftEnginePalm(-16.0, 5.2, 3.3, 0.7, true); sceneCraftEnginePalm(-15.2, 8.2, 2.4, 0.9, true);
  props.reeds(-6.6, 0.4, 26);

  /* camps on the banks (BADR-018: both armies camped on their bank through the rain-night) */
  [-29, -25].forEach(function (x) { props.ridgeTent(x, 18.5, false, 3.8, 4.8, 1.4); });
  [18, 22].forEach(function (x) { props.ridgeTent(x, 18.5, false, 3.8, 4.8, 1.4); });
  /* Quraysh: ten tents in the front row and five behind, scaled to the army */
  [-23, -18, -13, -8, -3, 2, 7, 12, 17, 22].forEach(function (x) { props.ridgeTent(x, -26.5, true, 3.4, 4.2, 1.25); });
  [-19, -9, 1, 11, 21].forEach(function (x) { props.ridgeTent(x, -31.6, true, 3.4, 4.2, 1.25); });
  props.campClutter(-19, 17.2); props.campClutter(20.6, 17.4);
  props.campClutter(-21.5, -25.2); props.campClutter(-6.5, -25.4); props.campClutter(9.5, -25.2); props.campClutter(21.5, -25.5);
  props.campClutter(-14.5, -31.2); props.campClutter(4.5, -31.4);

  var particles = ENGINE.particles(ctx, heightAt, {
    /* the sand beat sits close to the camera: a full-strength field whites out */
    dustGain: 0.16, dustSize: 2.2
  });
  particles.smoke.add(-19, 16.6); particles.smoke.add(20.6, 16.8);
  particles.smoke.add(-11.5, -24.6); particles.smoke.add(6.5, -25.0);

  /* cavalry and camels — representative animals, no riders, no figures.
     Two horses with the Muslims (BADR-011); Quraysh had 100 horsemen (BADR-004). */
  props.horse(-15.8, 12.4, 0.5, false); props.horse(15.8, 14.2, -0.4, false);
  /* the Quraysh horse line: clear on the open flanks, out of the rank blocks
     (they were parked inside the crowd and could not be seen) */
  [[-33, -8, 0.25], [-35, -14, 0.15], [-32, -20, 0.35], [33, -8, -0.25], [35, -14, -0.15], [32, -20, -0.35]].forEach(function (h) {
    props.horse(h[0], h[1], h[2], true);
  });
  props.camel(-6.5, 26.5, 0.4); props.camel(-1, 27.5, 2.6); props.camel(4.5, 26.8, -1.2); props.camel(9, 28.4, 1.1);
  /* the Quraysh baggage train behind their camp */
  props.camel(-12, -35.5, 0.5); props.camel(-6, -36.5, 2.9); props.camel(1, -35.8, -0.8); props.camel(8, -36.6, 1.8); props.camel(14, -35.6, -2.2);

  /* ------------------------------ armies: standards, not plates.
     A band is a stand of spears and one banner; a champion carries a taller standard. */
  var cast = ENGINE.cast(ctx);
  var WAVERS = cast.wavers;
  var brassM = cast.mats.brassM;
  var band = cast.band, championUnit = cast.championUnit, eventStandard = cast.eventStandard;
  function seedRand(s) { return cast.seedRand(s); }

  /* Formation tables: x across the front, +z toward the Muslims.
     About 313 Muslims against about 1,000: a thin line against five deep ranks.
     Muslim lines hold a centre gap on the duel corridor; the standard-band sits mid-rear. */
  var m1 = [-7.2, -3.6, 3.6, 7.2];
  var m2 = [-9.4, -4.7, 4.7, 9.4];
  var q3 = [-22.6, -20, -17.4, -2.6, 0, 2.6, 17.4, 20, 22.6];
  var mBands = [], qBands = [];
  m1.forEach(function (x) { mBands.push(band(0, x, 13.5)); });
  m2.forEach(function (x) { mBands.push(band(0, x, 16.8)); });
  q3.forEach(function (x, qi) {
    var zBase = -15.4;
    for (var r = 0; r < 2; r++) qBands.push(band(1, x, zBase - r * 4.2));
  });
  var musab = mBands[1];
  /* the ledger (BADR-013) reports three Muslim white standards — Mus'ab's
     general standard, the Emigrants' standard raised by 'Ali, and the
     Helpers' standard in Sa'd's hand — and no Quraysh banners. Keep those
     three; hide the other band banners while their groups stay as crowd
     anchors. Abū Jahl's command post is marked by a spear, not a flag. */
  function commandSpear(x, z) {
    var g = new THREE.Group();
    var pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.055, 4.2, 6), cast.mats.woodM);
    pole.position.y = 2.1; g.add(pole);
    var head = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.36, 4), brassM);
    head.position.y = 4.38; g.add(head);
    g.traverse(function (o) { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    g.position.set(x, 0, z);
    scene.add(g);
    return { side: 1, group: g, isChampion: false, home: [x, z], label: null, entry: null, phase: 0 };
  }
  var jabal = commandSpear(2.6, -15.4);
  qBands.forEach(function (u) { u.group.visible = false; });
  mBands.forEach(function (u, i) { if (i !== 0 && i !== 1 && i !== 3) u.group.visible = false; });
  mBands[0].k = 'muhajirun'; mBands[0].label = 'the Emigrants’ standard';
  mBands[3].k = 'ansar'; mBands[3].label = 'the Helpers’ standard';
  musab.label = 'Musʻab’s white standard'; musab.entry = 'BADR-013'; musab.home = [-0.2, 18.2];
  musab.group.position.set(musab.home[0], 0, musab.home[1]);
  jabal.label = 'Abū Jahl'; jabal.entry = 'BADR-037';

  /* champions: Ḥamzah/ʻAlī/ʻUbaydah vs Shaybah/al-Walīd/ʻUtbah (Bukhari 3965 pairing; both versions on the card) */
  var chH, chA, chU, chS, chW, chB;
  /* the champions' standards at the duel are smaller pennants: the cloth sits
     just above the men, and the exchange camera is low enough to keep it there */
  var DUEL_STD = { pennant: true };
  chH = championUnit(0, -3.2, 11.5, 'Ḥamzah (RA)', 'BADR-028', DUEL_STD);
  chA = championUnit(0, 0, 11.2, 'ʻAlī (RA)', 'BADR-029', DUEL_STD); chA.labelY = 3.4;
  chU = championUnit(0, 3.2, 11.5, 'ʻUbaydah (RA)', 'BADR-028', DUEL_STD);
  chS = championUnit(1, -5.5, -13.8, 'Shaybah', 'BADR-028', DUEL_STD);
  chW = championUnit(1, 0, -13.4, 'al-Walīd', 'BADR-029', DUEL_STD); chW.labelY = 3.4;
  chB = championUnit(1, 5.5, -13.8, 'ʻUtbah', 'BADR-028', DUEL_STD);
  chH.labelY = 3.4; chU.labelY = 3.4; chS.labelY = 3.4; chB.labelY = 3.4;
  var champs = [chH, chA, chU, chS, chW, chB];
  /* the standards stay with the champions for the whole duel; the exchange
     camera is aimed so the cloth reads beside the pairs, not across them */

  /* Division standards: mark the three front-rank bands at the division centres with a brass
     pennant seated on the pole top, rather than adding duplicate banners beside them. */
  function markDivision(u) {
    var penn = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.42, 4), brassM);
    penn.position.y = 3.86; /* base sits on the pole tip (3.65), no floating */
    u.group.add(penn);
    return u;
  }
  markDivision(qBands[4]);  /* left division, x -17.4 */
  markDivision(qBands[8]);  /* centre division, x 0 */
  markDivision(qBands[12]); /* right division, x +17.4 */

  /* unit plans: pose per phase {p, rot, tilt, fallAt?, hold?} */
  var PH = ['ground', 'duel', 'advance', 'clash', 'turn', 'rout', 'quiet'];
  function P(px, pz, o) { o = o || {}; return { x: px, z: pz, rot: o.rot || 0, tilt: o.tilt || 0, fallAt: o.fallAt, flee: o.flee || 0 }; }
  function initUnit(u) {
    var plan = [];
    plan[0] = P(u.home[0], u.home[1]);
    plan[1] = P(u.home[0], u.home[1]);
    plan[6] = plan[5] = plan[4] = plan[3] = plan[2] = plan[1];
    u.plan = plan;
  }
  champs.forEach(initUnit);
  champs.forEach(function (u) { u._stag = 0.18; });
  mBands.concat(qBands).forEach(initUnit);
  initUnit(jabal);

  /* champions walk to the middle ground and fight at sword range: each pair
     meets face to face, an exchange the ledger keys (BADR-028) */
  /* staggered in z as well as x: a side-on camera can read all three pairs,
     and the six pennants no longer stack on one line */
  chH.plan[1] = P(-3.2, 2.8); chA.plan[1] = P(0, 1.2); chU.plan[1] = P(3.2, -0.4);
  chS.plan[1] = P(-3.2, 1.8, { fallAt: 0.74 }); chW.plan[1] = P(0, 0.2, { fallAt: 0.86 }); chB.plan[1] = P(3.2, -1.4, { fallAt: 0.93 });
  chU._wound = { i: 1, at: 0.9, tilt: 0.5 };
  /* ʻUbaydah walks off wounded; the three killed champions lie where they fell through every later phase */
  chU.plan[2] = P(0.4, 5.4, { tilt: 0.5 });
  chH.plan[2] = P(-1.2, 6.0); chA.plan[2] = P(0.8, 6.0);
  chS.plan[2] = P(-3.2, 1.8); chW.plan[2] = P(0, 0.2); chB.plan[2] = P(3.2, -1.4);
  chH.plan[6] = chH.plan[5] = chH.plan[4] = chH.plan[3] = chH.plan[2];
  chA.plan[6] = chA.plan[5] = chA.plan[4] = chA.plan[3] = chA.plan[2];
  chU.plan[6] = chU.plan[5] = chU.plan[4] = chU.plan[3] = chU.plan[2];
  chS.plan[6] = chS.plan[5] = chS.plan[4] = chS.plan[3] = chS.plan[2];
  chW.plan[6] = chW.plan[5] = chW.plan[4] = chW.plan[3] = chW.plan[2];
  chB.plan[6] = chB.plan[5] = chB.plan[4] = chB.plan[3] = chB.plan[2];

  /* Muslim bands: hold, then close around the wells, then hold through the quiet.
     Row spacing stays 3.3 m so the formation does not compress or deform. */
  mBands.forEach(function (u, idx) {
    var col = idx % 4, r = idx < 4 ? 0 : 1;
    var x = r ? m2[col] : m1[col];
    u.plan[2] = P(r ? x * 1.04 : x, r ? 10.1 : 6.8);
    u.plan[3] = P(x * 0.9, r ? 8.1 : 4.8);
    u.plan[4] = P(x * 0.88, r ? 7.9 : 4.6);
    /* clear the plinth for the sand beat: the two bands that stood on the
       camera side step back, leaving a working ring round the five figures */
    if (idx === 0) u.plan[4] = P(-5.4, 8.6);
    if (idx === 4) u.plan[4] = P(-6.0, 10.8);
    u.plan[6] = u.plan[5] = u.plan[4];
    if (u === musab) { u.plan[2] = P(-0.2, 12.4); u.plan[3] = P(-0.2, 11.8); u.plan[4] = u.plan[5] = u.plan[6] = u.plan[3]; }
  });
  /* two Muslim bands fall in the mêlée — fourteen men died (BADR-047); the count lives on the phase card */
  mBands[4].plan[3].fallAt = 0.62;
  mBands[6].plan[5] = P(mBands[6].plan[4].x, mBands[6].plan[4].z, { fallAt: 0.34 });
  /* Quraysh: three ranks close to the wells.
     qBands is pushed two per x (front, back), so index maps column-major.
     Row spacing stays 4.2 m; the front rank meets the Muslim front rank at
     z 2.05 in the clash (1.2 m gap), and the rout keeps the three divisions
     in their own lanes instead of sweeping them into one heap. */
  qBands.forEach(function (u, idx) {
    var col = Math.floor(idx / 2), row = idx % 2;
    var x = q3[col];
    u.plan[2] = P(x, -4.5 - row * 4.2);
    u.plan[3] = P(x, -2.2 - row * 4.2);
    /* the left and middle Quraysh divisions make way for the sand beat */
    var x4 = x + (col <= 2 ? -3.0 : (col >= 3 && col <= 5 ? 3.0 : 0));
    u.plan[4] = P(x4, -2.2 - row * 4.2);
    /* the rout: each division flees north-west in its own lane, staggered */
    u.plan[5] = P(x - 8 - row * 2.0, -24 - row * 2.6 - col * 0.8);
    u.plan[6] = u.plan[5];
    u._stag = ((row * 3 + col) % 6) * 0.045;
  });
  /* Abū Jahl stays on the field: his command spear falls here (BADR-037), it does not flee */
  jabal.plan[2] = P(-6.8, -3.2); jabal.plan[3] = P(-5.4, -1.4); jabal.plan[4] = P(-5.4, -1.4);
  jabal.plan[5] = P(-5.4, -1.4, { fallAt: 0.55 }); jabal.plan[6] = jabal.plan[5];

  /* ------------------------------ battlefield event markers.
     Named individuals are never figured: a standard or a spear marks the spot. */
  function eventStandard(x, z, side, tilt, fallen, parent) {
    var g = new THREE.Group();
    var pole = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 3.2, 6), woodM);
    pole.position.y = 1.6;
    g.add(pole);
    var cloth = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.6),
      new THREE.MeshLambertMaterial({ color: side ? 0x2b2620 : 0xe8e2d2, side: THREE.DoubleSide }));
    cloth.position.set(0.46, 2.72, 0);
    g.add(cloth);
    var tip = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.18, 4), brassM);
    tip.position.y = 3.3;
    g.add(tip);
    g.traverse(function (o) { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    if (fallen) { g.rotation.z = 1.25; g.position.set(x, 0.18, z); }
    else { g.rotation.z = tilt || 0; g.position.set(x, 0, z); }
    (parent || scene).add(g);
    return g;
  }
/* Bilāl (RA) runs down ʻUmayyah ibn Khalaf in the rout (BADR-041): the two
   figures run these paths; the empty groups are their position anchors, not
   flags. The Muʿādh/Muʿawwidh/Ikrimah action is told by the named vignette
   figures on the open sand. */
  var bilalMark = new THREE.Group(); scene.add(bilalMark);
  var umayyahMark = new THREE.Group(); scene.add(umayyahMark);
  bilalMark.position.set(0, 0, 8.0);
  umayyahMark.position.set(8.5, 0, 5.0);
  var umayyahEntry = { group: umayyahMark, side: 1, label: 'ʻUmayyah ibn Khalaf', k: 'umayyah', labelY: 3.2, event: true, priority: 1, labelAlways: true, ph: [5, 6] };
  var EVENT_MARKS = [
    { group: bilalMark, side: 0, label: 'Bilāl (RA)', k: 'bilal', labelY: 6.2, event: true, priority: 1, labelAlways: true, ph: [5, 6] },
    umayyahEntry
  ];
  /* the refusal is the point of the first challenge: say it plainly, then hide it */
  var refuseMark = new THREE.Group();
  refuseMark.position.set(-6, 0, -12.5);
  EVENT_MARKS.push({ group: refuseMark, side: 1, label: 'the Quraysh refuse', k: 'qurayshRefuse', labelY: 6.2, event: true, priority: 1, labelAlways: true, ph: [1], tRange: [0.03, 0.42] });
  /* Before the Hashimi champions, the first Ansari trio steps out: ʻAwf and
     Muʿawwidh (sons of al-Harith / Afraʾ) and ʿAbdullah ibn Rawahah (RA).
     Quraysh refuses them as not their equals; the trio withdraws. */
  var ansarA = eventStandard(-6.0, 10.5, 0, 0, false);
  var ansarB = eventStandard(-4.2, 10.5, 0, 0, false);
  var ansarC = eventStandard(-2.4, 10.5, 0, 0, false);
  var ANSAR_MARKS = [ansarA, ansarB, ansarC];
  /* these three standards move, so keep them out of the static merge */
  ANSAR_MARKS.forEach(function (g) { g.userData.dynamicRoot = true; });
  EVENT_MARKS.push({ group: ansarB, side: 0, label: 'the Anṣār trio (RA)', k: 'ansarTrio', labelY: 4.0, event: true, priority: 1, labelAlways: true, ph: [1] });

  /* ------------------------------ spoils and the aftermath counts.
     The captives and spoils are on the field; the counts follow BADR-047/048/050. */
  /* the spoils: captured shields, spears, helmets and rolled cloth on the
     sand — no chests or boxes, which are not attested for the field */
  var spoilWoodM = new THREE.MeshLambertMaterial({ color: 0x6b5236 });
  var spoilLeatherM = new THREE.MeshLambertMaterial({ color: 0x544432 });
  var spoilSteelM = new THREE.MeshLambertMaterial({ color: 0xa7a59a });
  var spoilBrassM = new THREE.MeshLambertMaterial({ color: 0x9a7f4a, emissive: 0x0a0803 });
  function spoilY(x, z, lift) { return groundAt(x, z) + (lift || 0); }
  /* rolled cloth bundles */
  var clothCols = [0xd8c9a8, 0xb88a4a, 0x8a3b2a, 0x6f6a58, 0x4f5a5f];
  for (var cb = 0; cb < 7; cb++) {
    var cx = 22.3 + (cb % 3) * 1.25 + (SCENE_CRAFT_RANDOM() - 0.5) * 0.4;
    var cz = 11.0 + Math.floor(cb / 3) * 0.85 + (SCENE_CRAFT_RANDOM() - 0.5) * 0.3;
    var cg = new THREE.Group();
    var cl = 0.9 + SCENE_CRAFT_RANDOM() * 0.35;
    var cr = 0.15 + SCENE_CRAFT_RANDOM() * 0.05;
    var roll = new THREE.Mesh(new THREE.CylinderGeometry(cr, cr, cl, 10), new THREE.MeshLambertMaterial({ color: clothCols[cb % clothCols.length] }));
    roll.rotation.z = Math.PI / 2; cg.add(roll);
    [-0.28, 0.28].forEach(function (tx) {
      var tie = new THREE.Mesh(new THREE.TorusGeometry(cr + 0.012, 0.018, 4, 10), spoilLeatherM);
      tie.rotation.y = Math.PI / 2; tie.position.x = tx; cg.add(tie);
    });
    cg.position.set(cx, spoilY(cx, cz, cr * 0.85), cz);
    cg.rotation.y = (SCENE_CRAFT_RANDOM() - 0.5) * 0.7;
    cg.traverse(function (o) { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    aftermathGroup.add(cg);
  }
  /* round shields piled flat */
  for (var sh = 0; sh < 5; sh++) {
    var shx = 25.3 + (sh % 2) * 0.75 + (SCENE_CRAFT_RANDOM() - 0.5) * 0.25;
    var shz = 12.2 + sh * 0.32;
    var sg = new THREE.Group();
    var disc = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.42, 0.055, 16), new THREE.MeshLambertMaterial({ color: sh % 2 ? 0x6b5236 : 0x8a6a42 }));
    disc.position.y = 0.028; sg.add(disc);
    var rim = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.032, 4, 16), spoilBrassM);
    rim.rotation.x = Math.PI / 2; rim.position.y = 0.03; sg.add(rim);
    var boss = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 5), spoilBrassM);
    boss.scale.y = 0.6; boss.position.y = 0.07; sg.add(boss);
    sg.position.set(shx, spoilY(shx, shz, 0.02 + sh * 0.045), shz);
    sg.rotation.y = (SCENE_CRAFT_RANDOM() - 0.5) * 0.5;
    sg.traverse(function (o) { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    aftermathGroup.add(sg);
  }
  /* spears laid in a criss-cross stack */
  for (var sp2 = 0; sp2 < 7; sp2++) {
    var spg = new THREE.Group();
    var shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 2.1, 6), spoilWoodM);
    shaft.rotation.z = Math.PI / 2; spg.add(shaft);
    var head = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.28, 4), spoilSteelM);
    head.rotation.z = -Math.PI / 2; head.position.x = 1.18; spg.add(head);
    var butt = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.09, 4), spoilSteelM);
    butt.rotation.z = Math.PI / 2; butt.position.x = -1.08; spg.add(butt);
    var spx = 22.2 + (sp2 % 4) * 1.15 + (SCENE_CRAFT_RANDOM() - 0.5) * 0.4;
    var spz = 13.1 + (sp2 % 3) * 0.42 + (SCENE_CRAFT_RANDOM() - 0.5) * 0.2;
    spg.position.set(spx, spoilY(spx, spz, 0.035 + (sp2 % 3) * 0.03), spz);
    spg.rotation.y = 0.22 + sp2 * 0.37 + (SCENE_CRAFT_RANDOM() - 0.5) * 0.3;
    spg.children.forEach(function (o) { o.castShadow = true; o.receiveShadow = true; });
    aftermathGroup.add(spg);
  }
  /* a few helmets */
  for (var hl2 = 0; hl2 < 4; hl2++) {
    var hg = new THREE.Group();
    var dome = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), spoilSteelM);
    dome.position.y = 0.02; hg.add(dome);
    var band = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.022, 4, 12), spoilSteelM);
    band.rotation.x = Math.PI / 2; band.position.y = 0.025; hg.add(band);
    var nasal = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.13, 0.022), spoilSteelM);
    nasal.position.set(0, 0.04, 0.15); nasal.rotation.x = -0.35; hg.add(nasal);
    var hx2 = 24.7 + (hl2 % 2) * 0.55 + (SCENE_CRAFT_RANDOM() - 0.5) * 0.2;
    var hz2 = 13.9 + Math.floor(hl2 / 2) * 0.5 + (SCENE_CRAFT_RANDOM() - 0.5) * 0.2;
    hg.position.set(hx2, spoilY(hx2, hz2, 0.015), hz2);
    hg.rotation.set((SCENE_CRAFT_RANDOM() - 0.5) * 0.35, SCENE_CRAFT_RANDOM() * 3, (SCENE_CRAFT_RANDOM() - 0.5) * 0.35);
    hg.traverse(function (o) { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    aftermathGroup.add(hg);
  }
  props.camel(13.5, 18.5, 0.6, aftermathGroup); props.camel(26.5, 18.0, -0.4, aftermathGroup);

  var martyrsMark = new THREE.Group(); martyrsMark.position.set(8, 0, 20);
  var killedMark = new THREE.Group(); killedMark.position.set(-18, 0, -16);
  var captivesMark = new THREE.Group(); captivesMark.position.set(-18, 0, 22);
  var spoilsMark = new THREE.Group(); spoilsMark.position.set(24, 0, 12);
  EVENT_MARKS.push(
    { group: martyrsMark, side: 0, label: 'the 14 martyrs (RA)', k: 'martyrs', labelY: 3.6, event: true, priority: 1, labelAlways: true, ph: [5, 6] },
    { group: killedMark, side: 1, label: '70 Quraysh killed', k: 'killed', labelY: 4.2, event: true, priority: 1, labelAlways: true, ph: [5, 6] },
    { group: captivesMark, side: 0, label: '70 captives', k: 'captives', labelY: 3.6, event: true, priority: 1, labelAlways: true, ph: [5, 6] },
    { group: spoilsMark, side: 0, label: 'the spoils', k: 'spoils', labelY: 3.6, event: true, priority: 1, labelAlways: true, ph: [5, 6] }
  );

  /* ------------------------------ the Abu Jahl action vignette.
     Faceless, stylised figures on a low sand plinth in the gap between the Quraysh
     centre and left divisions: ʿAbdur-Rahman points the two Ansari youths to Abu Jahl,
     Ikrimah cuts Muʿadh's arm, Muʿadh steps on it and fights on one-armed,
     Muʿawwidh is martyred, and Abu Jahl is struck down. */
  var skinM = cast.mats.skinM, leatherM = cast.mats.leatherM, steelM = cast.mats.steelM;
  var woundM = cast.mats.woundM, sandalM = cast.mats.sandalM;

  /* the fight is on the open sand, not on a raised circular plinth: the old
     ring, skirt and rim are gone; only the dropped helmet and severed arm
     remain in the stage group */
  var STAGE = { x: 18.0, z: 11.5, y: 0, r: 3.5 };
  var stageGroup = new THREE.Group();
  stageGroup.userData.keep = true;
  scene.add(stageGroup);
  /* Transformed-vertex seating for the approved vignette. Body support excludes
     arms/weapons, so a low blade cannot hold a torso above the plinth. */
  var contactVertex = new THREE.Vector3();
  function minObjectY(root) {
    root.updateWorldMatrix(true, true);
    var min = Infinity;
    root.traverse(function (o) {
      if (!o.isMesh || !o.geometry.attributes.position) return;
      var p = o.geometry.attributes.position;
      for (var n = 0; n < p.count; n++) {
        contactVertex.fromBufferAttribute(p, n).applyMatrix4(o.matrixWorld);
        min = Math.min(min, contactVertex.y);
      }
    });
    return min;
  }
  function minFigureBodyY(f, includeStep) {
    f.group.updateWorldMatrix(true, true);
    var min = Infinity;
    function isEquip(o) {
      for (var p = o; p && p !== f.group; p = p.parent) {
        var n = p.name;
        if (n === 'Original sword' || n === 'Original spear grip' || n === 'Original shield' || n === 'Original bow grip' || n === 'Single evaluated arrow' || n === 'Two mutable string spans') return true;
      }
      return false;
    }
    function visit(o) {
      if (!o.visible || o === f.armR || o === f.armL || o === f.stump) return;
      if (o === f.stepLeg && !includeStep) return;
      if (o === f.legStep) return;
      if (isEquip(o)) return;
      if (o.isMesh && o.geometry.attributes.position) {
        var p = o.geometry.attributes.position;
        for (var n = 0; n < p.count; n++) {
          contactVertex.fromBufferAttribute(p, n).applyMatrix4(o.matrixWorld);
          min = Math.min(min, contactVertex.y);
        }
      }
      o.children.forEach(visit);
    }
    visit(f.group);
    return min;
  }
  function seatFigure(f, includeStep, clearance) {
    var min = minFigureBodyY(f, includeStep);
    if (Number.isFinite(min)) f.group.position.y += STAGE.y + clearance - min;
    f.group.updateWorldMatrix(true, true);
  }
  /* Move the maquette's own right leg into a hip/knee chain. The rest pose is
     bit-for-bit its original local placement, so only the step changes. */
  function rigLeg(f, side) {
    var hip = new THREE.Group();
    hip.position.set(side * 0.09, 0.60, 0);
    hip.userData.keep = true;
    f.group.add(hip);
    var knee = new THREE.Group();
    knee.position.set(0, -0.35, 0);
    knee.userData.keep = true;
    hip.add(knee);
    var ankle = new THREE.Group();
    ankle.position.set(0, -0.24, 0.03);
    ankle.userData.keep = true;
    knee.add(ankle);
    var moved = 0;
    f.group.children.slice().forEach(function (m) {
      if (!m.isMesh || !m.geometry || Math.abs(m.position.x - side * 0.09) > 1e-5 || m.position.y >= 0.6) return;
      f.group.remove(m);
      m.position.x = 0;
      if (m.position.y > 0.3) { m.position.y -= 0.60; hip.add(m); }
      else if (m.position.y > 0.1) { m.position.y -= 0.21; knee.add(m); }
      else { m.position.y -= 0.01; m.position.z -= 0.03; ankle.add(m); }
      m.userData.keep = true;
      moved++;
    });
    if (moved !== 3) throw new Error('Badr leg rig expected 3 meshes, found ' + moved);
    return { hip: hip, knee: knee, ankle: ankle };
  }

  /* The own-leg step is a solved march onto the severed forearm. The knee lifts
     the foot clear of the plinth, the hip carries it forward, and the ankle keeps
     the sole level; the toe settles on the forearm's near shoulder. The keys were
     solved against the plinth and the forearm at authoring time. The body root is
     never raised to hide a contact: only the hip/knee/ankle chain moves. */
  var STEP_H = [0, -0.01, -0.03, -0.07, -0.18, -0.23, -0.27, -0.31, -0.34, -0.37, -0.39, -0.41, -0.43, -0.44, -0.45, -0.46, -0.46, -0.46, -0.47, -0.47, -0.48, -0.49, -0.51, -0.53, -0.54, -0.56, -0.58, -0.6, -0.62, -0.64, -0.66, -0.68, -0.7, -0.72, -0.73, -0.73, -0.73, -0.72, -0.71, -0.7, -0.69];
  var STEP_K = [0, 0.05, 0.11, 0.19, 0.47, 0.6, 0.72, 0.84, 0.93, 1.03, 1.1, 1.18, 1.25, 1.29, 1.34, 1.37, 1.39, 1.39, 1.4, 1.39, 1.4, 1.4, 1.41, 1.42, 1.41, 1.41, 1.42, 1.42, 1.41, 1.41, 1.41, 1.41, 1.41, 1.41, 1.4, 1.36, 1.33, 1.28, 1.24, 1.2, 1.18];
  var STEP_A = [0, -0.14, -0.18, -0.22, -0.39, -0.47, -0.55, -0.63, -0.69, -0.76, -0.81, -0.87, -0.92, -0.95, -0.99, -1.01, -1.03, -1.03, -1.03, -1.02, -1.02, -1.01, -1, -0.99, -0.97, -0.95, -0.94, -0.92, -0.89, -0.87, -0.85, -0.83, -0.81, -0.79, -0.77, -0.73, -0.7, -0.66, -0.63, -0.6, -0.59];
  function stepKey(s, keys) {
    var x = clamp01(s) * (keys.length - 1);
    var i0 = Math.floor(x), i1 = Math.min(keys.length - 1, i0 + 1);
    return keys[i0] + (keys[i1] - keys[i0]) * (x - i0);
  }

  /* badr-combat gait: distance-driven two-bone leg IK. Gait phase is tied to
     distance travelled (s, in figure-local units), so the stance foot's local
     forward offset decreases exactly as fast as the root advances: the foot is
     planted in the world while the other foot swings through with a lifted,
     knee-bent arc. The foot is kept flat (ankle counter-rotates). The long
     qamīṣ above the hem is not touched; only hip/knee/ankle pivots move. */
  var LEG_ANKLE_A = 0.124; /* atan2(0.03, 0.24): ankle offset angle in knee space */
  function solveLeg(rig, ankleY, ankleZ) {
    var L1 = 0.35, L2 = 0.2419;
    var dy = ankleY - 0.60, dz = ankleZ, tz = dz, ty = dy, phi1 = 0, theta2 = 0;
    for (var it = 0; it < 6; it++) {
      var D = Math.sqrt(tz * tz + ty * ty);
      if (D > 0.590) D = 0.590; if (D < 0.18) D = 0.18;
      var thT = Math.atan2(tz, -ty);
      var cosA = (L1 * L1 + D * D - L2 * L2) / (2 * L1 * D);
      cosA = Math.max(-1, Math.min(1, cosA));
      phi1 = thT + Math.acos(cosA);
      var kz = L1 * Math.sin(phi1), ky = -L1 * Math.cos(phi1);
      theta2 = Math.atan2(tz - kz, -(ty - ky));
      var az = kz + L2 * Math.sin(theta2), ay = ky - L2 * Math.cos(theta2);
      tz += dz - az; ty += dy - ay;
    }
    rig.hip.rotation.set(-phi1, 0, 0);
    rig.knee.rotation.set(phi1 + LEG_ANKLE_A - theta2, 0, 0);
    rig.ankle.rotation.set(theta2 - LEG_ANKLE_A, 0, 0);
  }
  function gaitFoot(s, offset, stepLen, swingH) {
    var cyc = 2 * stepLen;
    var u = ((s / cyc + offset) % 1 + 1) % 1;
    if (u < 0.5) return { z: stepLen * 0.5 - u * cyc, lift: 0 };
    var p = (u - 0.5) * 2, L = stepLen;
    var p2 = p * p, p3 = p2 * p;
    var z = (2 * p3 - 3 * p2 + 1) * (-L * 0.5) + (p3 - 2 * p2 + p) * (-L) + (-2 * p3 + 3 * p2) * (L * 0.5) + (p3 - p2) * (-L);
    return { z: z, lift: swingH * Math.pow(Math.sin(Math.PI * p), 0.6) };
  }
  function gaitEnv(s, total, ramp) {
    var a = clamp01(s / ramp), b = clamp01((total - s) / ramp);
    var e1 = a * a * (3 - 2 * a), e2 = b * b * (3 - 2 * b);
    return Math.min(e1, e2);
  }
  function setLegsNeutral(f) {
    [f.legRigR, f.legRigL].forEach(function (r) {
      if (!r) return;
      r.hip.rotation.set(0, 0, 0); r.knee.rotation.set(0, 0, 0); r.ankle.rotation.set(0, 0, 0);
    });
  }
  /* Pose both legs for distance s. Returns the figure-root Y (parent space) that
     keeps the stance sole on the ground plane given by opts.groundY (parent
     space), blended back to opts.baseY at the ends of the travel. */
  function poseGaitLegs(f, s, opts) {
    var env = gaitEnv(s, opts.total, Math.min(opts.stepLen * 0.4, 0.16));
    var fR = gaitFoot(s, 0, opts.stepLen, opts.swingH);
    var fL = gaitFoot(s, 0.5, opts.stepLen, opts.swingH);
    var extraZ = opts.extraZ || 0;
    var E = 0.589;
    function ankleTarget(ft) {
      var z = 0.03 + ft.z * env + extraZ;
      var hh = Math.sqrt(Math.max(0.04, E * E - z * z));
      return { y: 0.60 - hh + ft.lift * env, z: z };
    }
    var tR = ankleTarget(fR), tL = ankleTarget(fL);
    solveLeg(f.legRigR, tR.y, tR.z);
    solveLeg(f.legRigL, tL.y, tL.z);
    var st = tR.y <= tL.y ? tR : tL;
    var analytic = opts.groundY + 0.002 - opts.scale * (st.y - 0.01);
    /* measured stance sole: the analytic ankle target misses the pitched
       foot by up to ~4 cm at some stride phases, so seat the root from the
       lower foot's actual lowest vertex (group-local) instead. */
    if (f.legRigR && f.legRigL) {
      var soleMin = Infinity, vv = new THREE.Vector3(), invM = null;
      [f.legRigR, f.legRigL].forEach(function (rig) {
        [rig.ankle, rig.knee].forEach(function (holder) {
          var part = holder.children.find(function (o) { return o.isMesh; });
          if (!part) return;
          if (!invM) { f.group.updateWorldMatrix(true, true); invM = new THREE.Matrix4().copy(f.group.matrixWorld).invert(); }
          var pp = part.geometry.attributes.position;
          for (var vi = 0; vi < pp.count; vi++) { vv.fromBufferAttribute(pp, vi).applyMatrix4(part.matrixWorld).applyMatrix4(invM); if (vv.y < soleMin) soleMin = vv.y; }
        });
      });
      if (Number.isFinite(soleMin)) analytic = opts.groundY + 0.002 - opts.scale * soleMin;
    }
    analytic = Math.round(analytic * 1e4) / 1e4;
    return opts.baseY + (analytic - opts.baseY) * env;
  }

  /* the faceless maquette fighter and its weapon/spear/shield parts are the engine's */
  var vPart = cast.vPart, vSpear = cast.vSpear, vSword = cast.vSword, vShield = cast.vShield;
  var makeFighter = cast.makeFighter;

  /* the adult body; the two Helpers are visibly younger, not a second adult
     pair. BADR-037 calls them "two young Helpers" and gives no age. */
  var SC = 1.15, SC_MUADH = 1.01, SC_MUAWWIDH = 0.95;
  var abdur = makeFighter({ x: 18.6, y: STAGE.y, z: 14.8, ry: Math.PI, robe: 0xcfc6b2, robeDark: 0x8a7a60, weapon: 'none', scale: SC });
  /* BADR-037: the two Helpers struck with swords simultaneously — Muʿādh's
     right arm is cut, and he fights on with the left */
  var muadh = makeFighter({ x: 16.8, y: STAGE.y, z: 11.0, ry: Math.PI, robe: 0xcfc6b2, robeDark: 0x8a7a60, weapon: 'sword', leftWeapon: 'sword', shield: true, scale: SC_MUADH });
  var muawwidh = makeFighter({ x: 18.4, y: STAGE.y, z: 11.0, ry: Math.PI, robe: 0xcfc6b2, robeDark: 0x8a7a60, weapon: 'sword', scale: SC_MUAWWIDH });
  var abujahl = makeFighter({ x: 18.2, y: STAGE.y, z: 9.6, ry: 0, robe: 0x3a332a, robeDark: 0x241f19, helmet: true, weapon: 'sword', scale: SC });
  var ikrimah = makeFighter({ x: 19.6, y: STAGE.y, z: 9.0, ry: 0, robe: 0x3a332a, robeDark: 0x241f19, helmet: true, weapon: 'sword', scale: SC });
  muadh.weaponL.visible = false; /* the left sword is taken up after the cut */
  muadh.legRig = rigLeg(muadh, 1);
  muadh.legStep = muadh.legRig.hip;
  muadh.stepLeg.visible = false;
  /* badr-combat: both youth legs are rigged so the approach run can plant its
     feet (the qamīṣ robe above the hem stays static, as before). Muʿādh's right
     leg keeps the solved STEP keys below; the gait drives it only while running. */
  muadh.legRigR = muadh.legRig; muadh.legRigL = rigLeg(muadh, -1);
  muawwidh.legRigR = rigLeg(muawwidh, 1); muawwidh.legRigL = rigLeg(muawwidh, -1);
  if (window.FIGURE) {
    [[muadh, SC_MUADH], [muawwidh, SC_MUAWWIDH]].forEach(function (pair) {
      var yf = pair[0];
      var yp = FIGURE.make({ kit: 'none' });
      yp.root.scale.setScalar(1);
      yp.root.position.z = -0.15;
      yf.group.add(yp.root);
      yp.root.traverse(function (o) { o.userData.__figPuppet = true; });
      yf.group.traverse(function (o) {
        if (!o.isMesh || o.userData.__figPuppet) return;
        o.visible = false;
        /* mergeStaticScene bakes by geometry, not by visibility: flag every
           hidden maquette mesh keep so the static block cannot resurrect it */
        o.userData.keep = true;
        var pp = o.parent;
        while (pp && pp !== yf.group) { pp.userData.keep = true; pp = pp.parent; }
      });
      yf._puppet = yp;
      if (yf === muadh) {
        yf._puppetArmR = yp.root.getObjectByName('Shoulder.R');
        yf._puppetArmL = yp.root.getObjectByName('Shoulder.L');
      }
    });
  }
  muawwidh.legRig = muawwidh.legRigR; muawwidh.legStep = muawwidh.legRigL.hip;
  /* the severed arm is a separate object on the sand: the step must land on
     something, and the stump must not be the same limb moved at the shoulder */
  if (window.FIGURE) {
    [[abdur, SC, 'none'], [abujahl, SC, 'mailed'], [ikrimah, SC, 'mailed']].forEach(function (pair) {
      var vf = pair[0];
      var vp = FIGURE.make({ kit: pair[2] });
      vp.root.scale.setScalar(1);
      vp.root.position.z = -0.15;
      vf.group.add(vp.root);
      vp.root.traverse(function (o) { o.userData.__figPuppet = true; });
      vf.group.traverse(function (o) {
        if (!o.isMesh || o.userData.__figPuppet) return;
        o.visible = false; o.userData.keep = true;
        var pp = o.parent; while (pp && pp !== vf.group) { pp.userData.keep = true; pp = pp.parent; }
      });
      vf._puppet = vp;
    });
  }
  var severedArm = muadh.armR.clone(true);
  severedArm.scale.setScalar(SC_MUADH);
  severedArm.position.set(17.08, STAGE.y, 10.7);
  severedArm.rotation.set(0, 0, -Math.PI / 2);
  stageGroup.add(severedArm);
  severedArm.position.y += STAGE.y + 0.002 - minObjectY(severedArm);
  severedArm.visible = false;
  var VIGNETTE = [abdur, muadh, muawwidh, abujahl, ikrimah];
  VIGNETTE.forEach(function (f) { f.group.userData.dynamicRoot = true; });
  EVENT_MARKS.push(
    { group: abdur.group, side: 0, label: 'ʿAbdur-Raḥmān ibn ʿAwf (RA)', k: 'abdur', labelY: 3.6, event: true, priority: 4, labelAlways: true, ph: [4, 5, 6] },
    { group: muadh.group, side: 0, label: 'Muʿādh (RA)', k: 'muadhFig', labelY: 2.12, event: true, priority: 3, labelAlways: true, ph: [4, 5, 6] },
    { group: muawwidh.group, side: 0, label: 'Muʿawwidh (RA)', k: 'muawwidhFig', labelY: 2.08, event: true, priority: 3, labelAlways: true, ph: [4, 5, 6] },
    { group: abujahl.group, side: 1, label: 'Abū Jahl', k: 'abujahlFig', labelY: 0.9, event: true, priority: 5, labelAlways: true, ph: [4, 5, 6] },
    { group: ikrimah.group, side: 1, label: 'Ikrimah ibn Abi Jahl', k: 'ikrimahFig', labelY: 2.35, event: true, priority: 3, labelAlways: true, ph: [4, 5, 6] }
  );
  var muawwidhMark = null, abujahlMark = null;
  EVENT_MARKS.forEach(function (m) { if (m.k === 'muawwidhFig') muawwidhMark = m; if (m.k === 'abujahlFig') abujahlMark = m; });
  function updateVignette(i, t) {
    /* the vignette belongs to the sand and the rout: five figures standing on
       an invisible plinth through the advance read as strays */
    var show = i >= 4;
    VIGNETTE.forEach(function (f) { f.group.visible = show; });
    if (!show) return;
    /* the two youths run from the near edge of the plinth into Abu Jahl's guard.
       badr-combat: the run is now a distance-driven gait on both own legs (feet
       plant while the other swings) instead of a translating body with a bob;
       the root path and its timing are unchanged. */
    var run = i < 4 ? 0 : (i === 4 ? easeIO(clamp01(t / 0.32)) : 1);
    var mx = 17.3 - 0.5 * run, mz = 14.8 - 3.8 * run;
    var gaitActive = i === 4 && run > 0 && run < 1;
    muadh.group.position.set(mx, muadh.baseY, mz);
    muawwidh.group.position.set(mx + 1.6, muawwidh.baseY, mz);
    if (gaitActive) {
      var runDist = run * 3.8327;
      muadh.group.position.y = poseGaitLegs(muadh, runDist / SC_MUADH,
        { stepLen: 0.40, swingH: 0.085, total: 3.8327 / SC_MUADH, scale: SC_MUADH, groundY: STAGE.y, baseY: muadh.baseY });
      muawwidh.group.position.y = poseGaitLegs(muawwidh, runDist / SC_MUAWWIDH,
        { stepLen: 0.40, swingH: 0.085, total: 3.8327 / SC_MUAWWIDH, scale: SC_MUAWWIDH, groundY: STAGE.y, baseY: muawwidh.baseY });
      if (window.FIGURE) {
        if (muadh._puppet) { FIGURE.pose(muadh._puppet, { action: 'walkSword', time: 0, distance: runDist / SC_MUADH, reducedMotion: reduce, heightAt: function () { return 0; } }); muadh._puppet.root.position.set(0, 0, 0); }
        if (muawwidh._puppet) { FIGURE.pose(muawwidh._puppet, { action: 'walkSword', time: 0, distance: runDist / SC_MUAWWIDH, reducedMotion: reduce, heightAt: function () { return 0; } }); muawwidh._puppet.root.position.set(0, 0, 0); }
      }
      var faceEnv = Math.min(clamp01(run / 0.1), clamp01((1 - run) / 0.1));
      faceEnv = faceEnv * faceEnv * (3 - 2 * faceEnv);
      muadh.group.rotation.y = Math.PI + 0.132 * faceEnv;
      muawwidh.group.rotation.y = Math.PI + 0.132 * faceEnv;
    } else {
      setLegsNeutral(muadh); setLegsNeutral(muawwidh);
      muadh.group.rotation.y = Math.PI;
      muawwidh.group.rotation.y = Math.PI;
    }
    /* ʿAbdur-Rahman points across the gap, then follows a step */
    var abdurZ = i >= 4 ? 14.8 : 18.4;
    abdur.group.position.set(18.6, abdur.baseY, abdurZ);
    abdur.group.rotation.y = Math.PI * 0.78;
    abdur.armR.rotation.set(-1.25, 0, -0.45);
    /* the strike: the two Helpers' swords fall together (BADR-037) */
    var strike = i === 4 ? clamp01((t - 0.34) / 0.12) : (i > 4 ? 1 : 0);
    var swing = -0.35 - strike * 1.35;
    muadh.armL.rotation.set(swing, 0, 0);
    muawwidh.armR.rotation.set(swing, 0, 0);
    muadh.group.rotation.x = -0.1 * strike;
    /* the step: Muʿadh plants his foot on the severed arm and tears it free */
    var step = (i > 4 || (i === 4 && t > 0.72)) ? 1 : (i === 4 ? clamp01((t - 0.62) / 0.10) : 0);
    /* Ikrimah's cut: the right arm hangs, then drops; the stump is exposed and
       Muʿādh takes up the left sword */
    var cut = (i > 4 || (i === 4 && t > 0.60)) ? 1 : (i === 4 ? clamp01((t - 0.52) / 0.08) : 0);
    /* the struck right arm leaves the body; the separate limb on the sand
       appears only when it has been cut free */
    muadh.stump.visible = cut > 0;
    muadh.armR.visible = cut < 0.45;
    severedArm.visible = cut >= 0.45;
    if (muadh.weaponL) muadh.weaponL.visible = cut > 0.6;
    /* the FIGURE puppet loses the right arm: mirror the sword to the left
       side and hide the shield arm, so he fights on one-armed */
    if (muadh._puppet) {
      var cutNow = cut > 0.45;
      muadh._puppet.root.scale.x = cutNow ? -1 : 1;
      if (muadh._puppetArmL) muadh._puppetArmL.visible = !cutNow;
      if (muadh._puppetArmR) muadh._puppetArmR.visible = true;
    }
    if (muadh.shield) muadh.shield.rotation.x = -muadh.armL.rotation.x;
    if (step > 0) {
      var stepEase = easeIO(step);
      muadh.legRig.hip.rotation.x = stepKey(stepEase, STEP_H);
      muadh.legRig.knee.rotation.x = stepKey(stepEase, STEP_K);
      muadh.legRig.ankle.rotation.x = stepKey(stepEase, STEP_A);
    }
    /* the one-armed fight: the left sword keeps working */
    if (i > 4 || (i === 4 && t > 0.72)) {
      var swing2 = 0.5 + 0.5 * Math.sin(t * Math.PI * 4);
      muadh.armL.rotation.set(-0.6 - 0.5 * swing2, 0, 0);
    }
    /* Muʿawwidh is struck down; Abu Jahl follows in the rout. The body folds
       at the middle and drops before it goes over, instead of falling as one
       rigid plank from the feet. */
    var mfall = easeIO((i > 4 || (i === 4 && t > 0.88)) ? 1 : (i === 4 ? clamp01((t - 0.78) / 0.10) : 0));
    if (muawwidhMark) muawwidhMark.labelY = 2.08 - 1.18 * mfall;
    muawwidh.group.rotation.x = -0.1 * strike - 1.52 * mfall;
    muawwidh.group.rotation.z = 0.12 * mfall;
    if (!gaitActive) muawwidh.group.position.y = muawwidh.baseY;
    var armFall = Math.sqrt(mfall);
    muawwidh.armR.rotation.x = swing * (1 - armFall) - 0.2 * armFall;
    muawwidh.armL.rotation.x = -0.2 * armFall;
    muawwidh.stepLeg.visible = mfall > 0;
    muawwidh.stepLeg.rotation.x = 0.9 * mfall;
    var jfall = easeIO((i > 5 || (i === 5 && t > 0.10)) ? 1 : (i === 5 ? clamp01((t - 0.10) / 0.08) : 0));
    if (abujahlMark) abujahlMark.labelY = 1.0 - 0.9 * jfall;
    abujahl.group.rotation.x = -0.12 * strike - 1.52 * jfall;
    abujahl.group.rotation.z = -0.12 * jfall;
    abujahl.group.position.y = abujahl.baseY;
    abujahl.stepLeg.visible = jfall > 0;
    abujahl.stepLeg.rotation.x = 0.9 * jfall;
    /* the horse's rider leans into the cut */
    ikrimah.armR.rotation.set(-0.3 - cut * 0.95, 0, 0.2);
    ikrimah.group.position.y = ikrimah.baseY;
    /* the crafted FIGURE poses: fight in the sand beat, then freeze in the
       rout/reckoning; the fallen figures stay still */
    if (window.FIGURE && !gaitActive) {
      var settled = i >= 5;
      var ytm = strike < 1 ? strike * 0.88 : 0.88 + ((Math.max(0, t - 0.46) * PHASES[4].dur) % 1.6);
      if (muadh._puppet) {
        if (settled) FIGURE.pose(muadh._puppet, { action: 'standSword', time: 0, distance: 0, reducedMotion: true, heightAt: function () { return 0; } });
        else FIGURE.pose(muadh._puppet, { action: 'sword', time: ytm, distance: 0, reducedMotion: reduce, heightAt: function () { return 0; } });
      }
      if (muawwidh._puppet) {
        if (settled || mfall > 0.5) FIGURE.pose(muawwidh._puppet, { action: 'standSword', time: 0, distance: 0, reducedMotion: true, heightAt: function () { return 0; } });
        else FIGURE.pose(muawwidh._puppet, { action: 'sword', time: ytm + 0.4, distance: 0, reducedMotion: reduce, heightAt: function () { return 0; } });
      }
      if (abdur._puppet) FIGURE.pose(abdur._puppet, { action: 'idle', time: 0, distance: 0, reducedMotion: true, heightAt: function () { return 0; } });
      if (abujahl._puppet) {
        if (settled || jfall > 0.5) FIGURE.pose(abujahl._puppet, { action: 'standSword', time: 0, distance: 0, reducedMotion: true, heightAt: function () { return 0; } });
        else FIGURE.pose(abujahl._puppet, { action: 'sword', time: 0.88 + 0.3 * Math.sin(t * 12 + 2), distance: 0, reducedMotion: reduce, heightAt: function () { return 0; } });
      }
      if (ikrimah._puppet) {
        if (settled) FIGURE.pose(ikrimah._puppet, { action: 'standSword', time: 0, distance: 0, reducedMotion: true, heightAt: function () { return 0; } });
        else FIGURE.pose(ikrimah._puppet, { action: 'sword', time: 0.88 + 0.3 * Math.sin(t * 12 + 4), distance: 0, reducedMotion: reduce, heightAt: function () { return 0; } });
      }
    }
    /* Ground the actual body/bent-leg vertices at every pose. The positive
       running bob remains only while a foot is meant to be off the ground. */
    if (!gaitActive) {
      seatFigure(muadh, false, 0.002);
      seatFigure(muawwidh, false, 0.002);
    }
    seatFigure(abujahl, false, 0.002);
  }

  /* the guard squad of Helpers around the ʿarish (BADR-020): faceless,
     spears out, ringed facing the field — the station is held, not empty.
     They never move, so the static merge folds them into the world batch. */
  for (var agr = 0; agr < 6; agr++) {
    var aga = (agr / 6) * Math.PI * 2 + 0.35;
    var agx = -7.5 + Math.cos(aga) * 3.5, agz = 23.5 + Math.sin(aga) * 3.1;
    var agF = makeFighter({
      x: agx, y: groundAt(agx, agz), z: agz, ry: Math.PI / 2 - aga,
      robe: 0xd3cab5, robeDark: 0x8f8168, weapon: 'spear', shield: true, scale: 1.0
    });
    if (window.FIGURE) {
      var agp = FIGURE.make({ kit: 'none' });
      agp.root.scale.setScalar(1);
      agF.group.add(agp.root);
      FIGURE.pose(agp, { action: 'standSpear', time: 0, distance: 0, reducedMotion: true, heightAt: function () { return 0; } });
      agp.root.traverse(function (o) { o.userData.__figPuppet = true; });
      agF.group.traverse(function (o) {
        if (!o.isMesh || o.userData.__figPuppet) return;
        o.visible = false; o.userData.keep = true;
        var pp = o.parent; while (pp && pp !== agF.group) { pp.userData.keep = true; pp = pp.parent; }
      });
      agF.group.userData.keep = true;
    }
  }
  /* ------------------------------ the duel figures: the same faceless
     maquette fighters as the Abu Jahl vignette (the owner's reference — no
     async assets, nothing to fail). Each champion walks out with his
     standard, like the Anṣār trio. The exchange is keyed to BADR-028:
     Shaybah swings first, Ḥamzah answers and kills him (0.74); al-Walīd and
     ʿAlī cross blades and al-Walīd falls (0.86); ʿUtbah's thrust wounds
     ʿUbaydah (0.9); Ḥamzah finishes ʿUtbah (0.93). */
  function attachFigure(group, opts) {
    var f = makeFighter({
      x: 0, y: 0, z: 0.35, ry: opts.ry || 0,
      robe: opts.robe, robeDark: opts.robeDark,
      weapon: opts.weapon, leftWeapon: opts.leftWeapon,
      shield: opts.shield, helmet: opts.helmet, scale: opts.scale || 1.2
    });
    group.add(f.group);
    f.group.position.set(0, 0, 0.35);
    f.baseRy = opts.ry || 0;
    f._walkAct = opts.weapon === 'spear' ? 'walkSpear' : 'walkSword';
    f._standAct = opts.weapon === 'spear' ? 'standSpear' : 'standSword';
    f.stump.visible = false; f.stump.userData.keep = true;
    f.stepLeg.visible = false; f.stepLeg.userData.keep = true;
    /* badr-combat: own-leg rigs + arm keep-outs. Without these the unit merge
       baked the champion's arms, weapons and legs into the static block, so the
       duel swing rotated empty groups and no blade ever moved. */
    f.legRigR = rigLeg(f, 1); f.legRigL = rigLeg(f, -1);
    f.legRig = f.legRigR; f.legStep = f.legRigR.hip;
    f.armR.userData.keep = true; f.armL.userData.keep = true;
    if (window.FIGURE) {
      var pup = FIGURE.make({ kit: opts.helmet ? 'mailed' : 'none' });
      pup.root.scale.setScalar(1);
      pup.root.position.z = -0.22;
      f.group.add(pup.root);
      pup.root.traverse(function (o) { o.userData.__figPuppet = true; });
      f.group.traverse(function (o) {
        if (!o.isMesh || o.userData.__figPuppet) return;
        o.visible = false;
        o.userData.keep = true;
        var pp = o.parent;
        while (pp && pp !== f.group) { pp.userData.keep = true; pp = pp.parent; }
      });
      f._puppet = pup;
    }
    return f;
  }
  [
    [chH, { ry: Math.PI, robe: 0xcfc6b2, robeDark: 0x8a7a60, weapon: 'sword', shield: true }],
    [chA, { ry: Math.PI, robe: 0xcfc6b2, robeDark: 0x8a7a60, weapon: 'sword', shield: true }],
    [chU, { ry: Math.PI, robe: 0xcfc6b2, robeDark: 0x8a7a60, weapon: 'spear', shield: true }],
    [chS, { ry: 0, robe: 0x3a332a, robeDark: 0x241f19, weapon: 'sword', shield: true, helmet: true }],
    [chW, { ry: 0, robe: 0x3a332a, robeDark: 0x241f19, weapon: 'sword', shield: true, helmet: true }],
    [chB, { ry: 0, robe: 0x3a332a, robeDark: 0x241f19, weapon: 'spear', shield: true, helmet: true }]
  ].forEach(function (x) { x[0].figure = attachFigure(x[0].group, x[1]); });
  var ansarHeads = [];
  ANSAR_MARKS.forEach(function (g) {
    g._figure = attachFigure(g, { ry: Math.PI, robe: 0xcfc6b2, robeDark: 0x8a7a60, weapon: 'spear', shield: true, scale: 1.1 });
    ansarHeads.push(g._figure);
    /* no invented standards for the trio: keep the group as the figure anchor */
    g.children.slice().forEach(function (c) { if (c.isMesh) g.remove(c); });
  });
  champs.forEach(function (u) { if (u.standard) u.standard.visible = false; });
  /* Bilāl (RA) and ʿUmayyah ibn Khalaf in the rout: faceless FIGURE figures
     beside their standards (the standards stay as markers) */
  var bilalFig = new THREE.Group(); scene.add(bilalFig);
  var bilalF = attachFigure(bilalFig, { ry: 0, robe: 0xcfc6b2, robeDark: 0x8a7a60, weapon: 'sword', shield: true, scale: 1.0 });
  bilalF.group.position.set(0, 0, 0);
  var umayyahFig = new THREE.Group(); scene.add(umayyahFig);
  var umayyahF = attachFigure(umayyahFig, { ry: 0, robe: 0x3a332a, robeDark: 0x241f19, weapon: 'sword', shield: true, helmet: true, scale: 1.0 });
  umayyahF.group.position.set(0, 0, 0);
  bilalFig.visible = false; umayyahFig.visible = false;
  EVENT_MARKS.forEach(function (m) {
    if (m.k === 'bilal') m.group = bilalFig;
    if (m.k === 'umayyah') m.group = umayyahFig;
  });
  /* BADR-041 reports ʿUmayyah and his son killed by a crowd after Bilāl
     swore retribution — not a lone duel: five faceless pursuers run with
     Bilāl and strike as ʿUmayyah falls */
  var pursuers = [];
  for (var ppi = 0; ppi < 5; ppi++) {
    var pgrp = new THREE.Group(); scene.add(pgrp);
    var ppup = null;
    if (window.FIGURE) {
      ppup = FIGURE.make({ kit: 'none' });
      ppup.root.scale.setScalar(1);
      ppup.root.position.z = -0.22;
      pgrp.add(ppup.root);
      FIGURE.pose(ppup, { action: 'standSword', time: 0, distance: 0, reducedMotion: true, heightAt: function () { return 0; } });
    }
    pgrp.visible = false;
    pursuers.push({ group: pgrp, puppet: ppup, lat: (ppi % 2 ? 1 : -1) * (0.55 + 0.32 * (ppi % 3)), lag: 0.018 * (ppi + 1) });
  }
  /* the duel exchange: each beat swings the fighter's weapon arm */
  var DUEL_BEATS = [
    { u: chS, win: [[0.50, 0.58]] },
    { u: chH, win: [[0.60, 0.68], [0.87, 0.93]] },
    { u: chW, win: [[0.72, 0.80]] },
    { u: chA, win: [[0.76, 0.86]] },
    { u: chB, win: [[0.78, 0.88]] },
    { u: chU, win: [[0.84, 0.90]], wound: true }
  ];
  /* badr-combat duel pose system. The old code keyed opponents by variable name
     ('chH') while swings were keyed by unit key ('hamzah'), so recoil was always
     zero; it also swung the blade backwards along the forearm (no wrist), moved
     the step-in on the wrong axis for the Muslim side, and Ḥamzah's finishing
     beat was thrown from 7.6 m away. Fixes, all pose/arm/leg only, windows and
     pairings unchanged:
     - overhead chop: shoulder raises (arm angle -0.25 -> -2.55 rad), the wrist
       (weapon group) counter-rotates so the blade angle sweeps from up-back
       through vertical to a steep down-forward contact angle (psiPeak);
     - attacker yaws the sword arm onto the defender's centre, leans in; the
       defender leans back (facing-aware signs), raises the shield and sways
       back over planted feet (leg IK compensates the root shift);
     - Ḥamzah runs from Shaybah's fall to ʻUtbah (0.64-0.87, inside the existing
       beat timing) so the finishing beat is at sword range. */
  var SWORD_A_PEAK = 2.45, SWORD_PSI_PEAK = 0.55, SWORD_YAW = -0.05;
  var SPEAR_A_PEAK = 2.30, SPEAR_PSI_PEAK = 0.82, SPEAR_YAW = -0.05;
  function lerpAngle(a, b, t) {
    var d = (b - a) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    return a + d * t;
  }
  /* Ḥamzah's run to ʻUtbah: quadratic bezier in world XZ (figure positions),
     north of the ʻAlī/al-Walīd pair and clear of ʻUbaydah's spot. */
  var HAM_SPRINT = (function () {
    var P0 = [-3.2, 3.15], P1 = [0.2, 3.1], P2 = [2.42, -0.17];
    var pts = [], cum = [0];
    for (var n = 0; n <= 40; n++) {
      var u = n / 40, a = (1 - u) * (1 - u), b = 2 * (1 - u) * u, c = u * u;
      var x = a * P0[0] + b * P1[0] + c * P2[0], z = a * P0[1] + b * P1[1] + c * P2[1];
      pts.push([x, z]);
      if (n > 0) cum.push(cum[n - 1] + Math.hypot(x - pts[n - 1][0], z - pts[n - 1][1]));
    }
    return { P0: P0, P1: P1, P2: P2, pts: pts, cum: cum, len: cum[40] };
  })();
  function hamSprintAt(u) {
    var a = (1 - u) * (1 - u), b = 2 * (1 - u) * u, c = u * u;
    var x = a * HAM_SPRINT.P0[0] + b * HAM_SPRINT.P1[0] + c * HAM_SPRINT.P2[0];
    var z = a * HAM_SPRINT.P0[1] + b * HAM_SPRINT.P1[1] + c * HAM_SPRINT.P2[1];
    var dx = 2 * (1 - u) * (HAM_SPRINT.P1[0] - HAM_SPRINT.P0[0]) + 2 * u * (HAM_SPRINT.P2[0] - HAM_SPRINT.P1[0]);
    var dz = 2 * (1 - u) * (HAM_SPRINT.P1[1] - HAM_SPRINT.P0[1]) + 2 * u * (HAM_SPRINT.P2[1] - HAM_SPRINT.P1[1]);
    var f = Math.min(39, Math.floor(clamp01(u) * 40));
    var arc = HAM_SPRINT.cum[f] + (HAM_SPRINT.cum[f + 1] - HAM_SPRINT.cum[f]) * (clamp01(u) * 40 - f);
    return { x: x, z: z, tx: dx, tz: dz, arc: arc };
  }
  function updateChampLegs(i, t) {
    champs.forEach(function (u) {
      var f = u.figure;
      if (!f) return;
      var extraZ = 0;
      if (i === 1 && t >= 0.5) extraZ = -(u._shiftF || 0) / f.scale;
      if (u._gaitOn && u._travelRy !== undefined) {
        var mm = u._gaitMM || 0;
        var env = Math.min(clamp01(mm / 0.08), clamp01((1 - mm) / 0.08));
        env = env * env * (3 - 2 * env);
        /* keep any duel yaw only in the exchange half; walk-out faces travel */
        if (!(i === 1 && t >= 0.5)) f.group.rotation.y = lerpAngle(f.baseRy, u._travelRy, env);
      }
      if (f._puppet && window.FIGURE && u._gaitOn) {
        FIGURE.pose(f._puppet, { action: f._walkAct || 'walkSword', time: 0, distance: u._gaitS || 0, reducedMotion: reduce, heightAt: function () { return 0; } });
        /* the plan already moves the parent group: keep the gait phase but not
           the puppet's own root travel (it doubled the walk and overshot) */
        f._puppet.root.position.set(0, 0, 0);
      }
      f.group.position.y = poseGaitLegs(f, u._gaitS || 0, {
        stepLen: 0.42, swingH: 0.08, total: u._gaitTotal || 1, scale: f.scale,
        groundY: -(u.group.position.y || 0), baseY: 0, extraZ: extraZ
      });
    });
  }
  function updateDuelArms(i, t) {
    var swings = {}, recs = {};
    DUEL_BEATS.forEach(function (b) {
      var sw = 0;
      if (i === 1) {
        for (var k = 0; k < b.win.length; k++) {
          var w = b.win[k];
          if (t >= w[0] && t <= w[1]) { sw = Math.sin(clamp01((t - w[0]) / (w[1] - w[0])) * Math.PI); break; }
        }
      }
      swings[b.u.k] = sw;
    });
    function addRec(att, def) { recs[def] = Math.max(recs[def] || 0, swings[att] || 0); }
    addRec('shaybah', 'hamzah'); addRec('hamzah', 'shaybah');
    addRec('walid', 'ali'); addRec('ali', 'walid');
    addRec('utbah', 'ubaydah'); addRec('ubaydah', 'utbah');
    if (i === 1 && t >= 0.87) addRec('hamzah', 'utbah');
    DUEL_BEATS.forEach(function (b) {
      var f = b.u.figure;
      if (!f) return;
      /* Every seek rebuilds local channels from this story time. A fallen
         champion keeps applyPose's fold, but never an earlier duel arm swing. */
      f.group.position.x = 0;
      var isSpear = (b.u === chU || b.u === chB);
      if (i !== 1 || b.u.group.rotation.x < -0.2) {
        f.armR.rotation.set(0, 0, 0);
        f.armL.rotation.set(0, 0, 0);
        if (f.weaponR) f.weaponR.rotation.set(0, 0, 0);
        if (f.shield) f.shield.rotation.x = 0;
        if (f._puppet && window.FIGURE) FIGURE.pose(f._puppet, { action: f._standAct || (isSpear ? 'standSpear' : 'standSword'), time: 0, distance: 0, reducedMotion: reduce, heightAt: function () { return 0; } });
        b.u._shiftF = 0;
        return;
      }
      var sw = swings[b.u.k] || 0, rec = recs[b.u.k] || 0;
      var aPeak = isSpear ? SPEAR_A_PEAK : SWORD_A_PEAK;
      var psiPeak = isSpear ? SPEAR_PSI_PEAK : SWORD_PSI_PEAK;
      var yawAmt = isSpear ? SPEAR_YAW : SWORD_YAW;
      var face = Math.cos(f.baseRy); /* +1 Quraysh faces +z, -1 Muslim faces -z */
      f.group.rotation.y = f.baseRy - yawAmt * sw + 0.05 * rec;
      f.group.rotation.x = face * (0.10 * sw - 0.13 * rec);
      var shiftF = (isSpear ? 0.05 : -0.02) * sw - ((b.u === chS || b.u === chW) ? 0.17 : 0.10) * rec;
      if (b.u === chH && t >= 0.87) shiftF = 0.10 * sw;
      b.u._shiftF = shiftF;
      f.group.position.z = 0.35 + face * shiftF;
      /* overhead chop with wrist counter-rotation: blade angle psi sweeps from
         up (pi) to the contact angle; weapon.x derives from the two angles. */
      var aMag = 0.25 + (aPeak - 0.25) * Math.sqrt(sw);
      var psi = Math.PI - (Math.PI - psiPeak) * Math.pow(sw, 2.5);
      f.armR.rotation.x = -aMag;
      if (f.weaponR) f.weaponR.rotation.x = (Math.PI - psi) + aMag;
      /* shield arm: attacker covers slightly, defender raises the shield to parry */
      f.armL.rotation.x = -0.30 * sw - 0.55 * rec;
      if (f.shield) f.shield.rotation.x = 0;
      if (f._puppet && window.FIGURE) {
        var act = f._standAct || (isSpear ? 'standSpear' : 'standSword'), tm = 0;
        if (sw > 0.02) {
          act = isSpear ? 'spear' : 'sword';
          var wNow = null;
          for (var wi = 0; wi < b.win.length; wi++) if (t >= b.win[wi][0] && t <= b.win[wi][1]) wNow = b.win[wi];
          tm = wNow ? ((t - wNow[0]) / (wNow[1] - wNow[0])) * 1.76 : 0.4;
        } else if (rec > 0.02) {
          act = isSpear ? 'spear' : 'sword';
          var opp = (b.u === chS) ? chH : (b.u === chH) ? chS : (b.u === chW) ? chA : (b.u === chA) ? chW : (b.u === chB) ? chU : chB;
          var ob = null; DUEL_BEATS.forEach(function (x) { if (x.u === opp) ob = x; });
          var ow = null; if (ob) ob.win.forEach(function (w) { if (t >= w[0] && t <= w[1]) ow = w; });
          tm = ow ? (((t - ow[0]) / (ow[1] - ow[0])) * 1.76 + 0.9) : 0.35;
        }
        FIGURE.pose(f._puppet, { action: act, time: tm, distance: 0, reducedMotion: reduce, heightAt: function () { return 0; } });
      }
      /* ʻUtbah turns to face Ḥamzah as he closes for the finish */
      if (b.u === chB && t > 0.87) {
        var fenv = clamp01((t - 0.87) / 0.03); fenv = fenv * fenv * (3 - 2 * fenv);
        f.group.rotation.y = lerpAngle(f.group.rotation.y, -0.70 - yawAmt * sw, fenv);
      }
    });
    updateChampLegs(i, t);
    /* Ḥamzah's run to ʻUtbah (phase-1 beats only; position is rebuilt here from
       story time every frame, so seeks in any order reproduce it). */
    if (i === 1 && t >= 0.64 && chH.figure) {
      var fH = chH.figure;
      var runRaw = clamp01((t - 0.64) / 0.23);
      var u = easeIO(runRaw);
      var sp = hamSprintAt(u);
      var faceUtbahRy = Math.atan2(0.78, -1.23);
      var tanRy = Math.atan2(sp.tx, sp.tz);
      var blend = clamp01((u - 0.7) / 0.3); blend = blend * blend * (3 - 2 * blend);
      var early = clamp01(u / 0.25); early = early * early * (3 - 2 * early);
      var ry = lerpAngle(lerpAngle(fH.baseRy, tanRy, early), faceUtbahRy, blend);
      var wx = sp.x, wz = sp.z;
      if (t >= 0.87) {
        var shF = chH._shiftF || 0;
        wx += Math.sin(faceUtbahRy) * shF; wz += Math.cos(faceUtbahRy) * shF;
        ry = faceUtbahRy;
      } else {
        ry -= SWORD_YAW * (swings.hamzah || 0) * (1 - early);
      }
      fH.group.position.x = wx - chH.group.position.x;
      fH.group.position.z = wz - chH.group.position.z;
      fH.group.rotation.y = ry;
      var arcLocal = sp.arc / fH.scale, totLocal = HAM_SPRINT.len / fH.scale;
      if (t < 0.87 && fH._puppet && window.FIGURE) {
        FIGURE.pose(fH._puppet, { action: fH._walkAct || 'walkSword', time: 0, distance: arcLocal, reducedMotion: reduce, heightAt: function () { return 0; } });
        fH._puppet.root.position.set(0, 0, 0);
      }
      fH.group.position.y = poseGaitLegs(fH, arcLocal, {
        stepLen: 0.42, swingH: 0.09, total: totLocal, scale: fH.scale,
        groundY: -(chH.group.position.y || 0), baseY: 0,
        extraZ: t >= 0.87 ? -(chH._shiftF || 0) / fH.scale : 0
      });
    }
  }

  /* ------------------------------ squads and platoons.
     A squad is eight men (engine crowd): hooded body, upright spear, front shields. */
  ENGINE.crowd.build({ side: 0, count: 313, cols: 9, dxS: 2.2, dzS: 1.9, z0: 12.2, h: 1.9, blocks: mBands, scene: scene, heightAt: heightAt });
  ENGINE.crowd.build({ side: 1, count: 1000, cols: 21, dxS: 2.0, dzS: 1.9, z0: -21.6, h: 2.15, blocks: qBands, scene: scene, heightAt: heightAt });

  /* the seventy captives, unarmed, on the Muslim side (BADR-048/050) */
  function buildCaptives(count, x0, z0, cols, dx, dz) {
    var bodyGeo = new THREE.CylinderGeometry(0.16, 0.2, 0.62, 6);
    var skirtGeo = new THREE.CylinderGeometry(0.2, 0.26, 0.3, 6);
    var headGeo = new THREE.SphereGeometry(0.13, 6, 5);
    var legGeo = new THREE.CylinderGeometry(0.055, 0.07, 0.55, 5);
    var footGeo = new THREE.BoxGeometry(0.11, 0.06, 0.2);
    var armGeo = new THREE.CylinderGeometry(0.045, 0.05, 0.5, 5);
    var headC = new THREE.Color(0x554838);
    var robeC = new THREE.Color(0x6a5a45);
    var darkC = new THREE.Color(0x4a4135);
    var geo = ENGINE.merge.mergeParts([
      { geo: bodyGeo, p: [0, 0.86, 0], c: robeC },
      { geo: skirtGeo, p: [0, 0.62, 0], c: robeC },
      { geo: headGeo, p: [0, 1.34, 0], c: headC },
      { geo: legGeo, p: [-0.08, 0.28, 0], c: darkC },
      { geo: legGeo, p: [0.08, 0.28, 0], c: darkC },
      { geo: footGeo, p: [-0.08, 0.03, 0.04], c: darkC },
      { geo: footGeo, p: [0.08, 0.03, 0.04], c: darkC },
      { geo: armGeo, p: [-0.18, 0.9, 0.02], r: [0, 0, 0.22], c: robeC },
      { geo: armGeo, p: [0.18, 0.9, 0.02], r: [0, 0, -0.22], c: robeC }
    ]);
    /* the captives are the crafted FIGURE, baked once and instanced; they
       wear the Quraysh (mailed) kit, not the Muslim army's light kit, with a
       dusty tint so they read as disarmed prisoners */
    var capturedGeo = null;
    if (window.FIGURE) {
      var capFig = FIGURE.make({ kit: 'mailed' });
      FIGURE.pose(capFig, { action: 'idle', time: 0, distance: 0, reducedMotion: true, heightAt: function () { return 0; } });
      var bakedCap = FIGURE.bakeRig(capFig);
      capturedGeo = bakedCap && bakedCap.geometry ? bakedCap.geometry : bakedCap;
      if (capturedGeo) {
        if (capturedGeo.computeVertexNormals) capturedGeo.computeVertexNormals();
        var capCol = capturedGeo.attributes.color;
        if (capCol) {
          for (var ci = 0; ci < capCol.count; ci++) {
            capCol.setXYZ(ci, capCol.getX(ci) * 0.92, capCol.getY(ci) * 0.86, capCol.getZ(ci) * 0.78);
          }
          capCol.needsUpdate = true;
        }
      }
    }
    var mesh = new THREE.InstancedMesh(capturedGeo || geo, capturedGeo
      ? new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, metalness: 0, flatShading: true, side: THREE.DoubleSide })
      : new THREE.MeshLambertMaterial({ vertexColors: true }), count);
    mesh.castShadow = true;
    mesh.frustumCulled = false;
    var m = new THREE.Matrix4(), qc = new THREE.Quaternion(), qv = new THREE.Quaternion(), scv = new THREE.Vector3(), pv = new THREE.Vector3(), yAxis = new THREE.Vector3(0, 1, 0);
    for (var i = 0; i < count; i++) {
      var r = Math.floor(i / cols), c = i % cols;
      var cx = x0 + c * dx + (SCENE_CRAFT_RANDOM() - 0.5) * 0.12;
      var cz = z0 + r * dz + (SCENE_CRAFT_RANDOM() - 0.5) * 0.12;
      qc.setFromAxisAngle(yAxis, (SCENE_CRAFT_RANDOM() - 0.5) * 0.5);
      qv.copy(qc);
      scv.setScalar(1.0);
      pv.set(cx, groundAt(cx, cz), cz);
      m.compose(pv, qv, scv);
      mesh.setMatrixAt(i, m);
    }
    mesh.instanceMatrix.needsUpdate = true;
    aftermathGroup.add(mesh);
  }
  buildCaptives(70, -22, 18, 7, 1.05, 1.05);

  /* ------------------------------ labels */
  function mkLabel(txt, cls) { return ENGINE.labels.mkLabel(labelBox, txt, cls); }
  var LAND = [
    { w: [20, 0.6, 17], t: 'al-ʻUdwat ad-Dunya · the near bank', e: 'BADR-019', k: 'near', cls: 'is-land-name is-far' },
    { w: [-24, 0.4, -32], t: 'al-Quswa · the far bank', e: 'BADR-019', k: 'far', cls: 'is-land-name is-far' },
    { w: [9.2, 2.6, 3.8], t: 'wells of Badr', e: 'BADR-019', k: 'wells', cls: 'is-tap' },
    { w: [25.0, 1.9, 6.0], t: 'the basin', e: 'BADR-019', k: 'basin', cls: 'is-tap' },
    { w: [-7.5, groundAt(-7.5, 23.5) + 3.6, 23.5], t: 'the ʻarish · the Prophet’s station (PBUH)', e: 'BADR-020', k: 'arish', cls: 'is-tap' },
    { w: [36, 2.6, 8], t: 'al-Qalib · the 24 leaders thrown into the well', e: 'BADR-049', k: 'well24', cls: 'is-tap is-event', ph: [6] },
    { w: [0, 8.4, 1], t: 'the angels · 8:9', e: 'BADR-031', k: 'angels', cls: 'is-land-name is-event', ph: [3, 4], tRange: [0.12, 0.9] }
  ];
  var LANDL = LAND.map(function (l) {
    var el = mkLabel(l.t, l.cls);
    return { el: el, v: new THREE.Vector3(l.w[0], l.w[1], l.w[2]), k: l.k, ph: l.ph, tRange: l.tRange };
  });
  var ULABS = [jabal, mBands[0], mBands[3]].concat(champs, [musab], EVENT_MARKS).map(function (u) {
    var el = mkLabel(u.label, (u.side ? '' : 'is-side') + (u.event ? ' is-event' : ''));
    if (u === jabal) el.classList.add('is-q');
    return { el: el, u: u, k: u.k };
  });
  chH.k = 'hamzah'; chA.k = 'ali'; chU.k = 'ubaydah';
  chS.k = 'shaybah'; chW.k = 'walid'; chB.k = 'utbah';
  musab.k = 'musab'; jabal.k = 'command'; jabal.labelAlways = true; jabal.priority = 2;
  /* the command marker's label belongs to the field before the vignette;
     from the sand beat the named figure carries "Abū Jahl" itself */
  jabal.ph = [0, 1, 2, 3];

  var LABELS = {
    en: {
      hamzah: 'Ḥamzah (RA)', ali: 'ʻAlī (RA)', ubaydah: 'ʻUbaydah (RA)',
      shaybah: 'Shaybah', walid: 'al-Walīd', utbah: 'ʻUtbah',
      musab: 'Musʻab’s white standard', command: 'Abū Jahl',
      muhajirun: 'the Emigrants’ standard', ansar: 'the Helpers’ standard',
      near: 'al-ʻUdwat ad-Dunya · the near bank', far: 'al-Quswa · the far bank',
      basin: 'the basin', wells: 'wells of Badr', arish: 'the ʻarish · the Prophet’s station (PBUH)',
      well24: 'al-Qalib · the 24 leaders thrown into the well', katheeb: 'Katheeb al-Hannan (a modern name)',
      bilal: 'Bilāl (RA)', umayyah: 'ʻUmayyah ibn Khalaf', ansarTrio: 'the Anṣār trio (RA)', angels: 'the angels · 8:9',
      qurayshRefuse: 'the Quraysh refuse', martyrs: 'the 14 martyrs (RA)', killed: '70 Quraysh killed',
      captives: '70 captives', spoils: 'the spoils',
      abdur: 'ʿAbdur-Raḥmān ibn ʿAwf (RA)', muadhFig: 'Muʿādh (RA)', muawwidhFig: 'Muʿawwidh (RA)',
      abujahlFig: 'Abū Jahl', ikrimahFig: 'Ikrimah ibn Abi Jahl'
    },
    ur: {
      hamzah: 'حمزہ رضی اللہ عنہ', ali: 'علی رضی اللہ عنہ', ubaydah: 'عبیدہ رضی اللہ عنہ',
      shaybah: 'شیبہ', walid: 'ولید', utbah: 'عتبہ',
      musab: 'مصعب کا سفید پرچم رضی اللہ عنہ', command: 'ابو جہل',
      muhajirun: 'مہاجرین کا پرچم', ansar: 'انصار کا پرچم',
      near: 'العدوۃ الدنیا · قریب کا کنارہ', far: 'القصوی · دور کا کنارہ',
      basin: 'حوض', wells: 'بدر کے کنویں', arish: 'عریش · مقامِ نبوی ﷺ',
      well24: 'القليب · ۲۴ سردار کنویں میں ڈالے گئے', katheeb: 'کتیبة الحنان (جدید نام)',
      bilal: 'بلال رضی اللہ عنہ', umayyah: 'امیہ بن خلف', ansarTrio: 'تین انصاری (رضی اللہ عنہم)', angels: 'فرشتے · ۸:۹',
      qurayshRefuse: 'قریش نے انکار کیا', martyrs: '۱۴ شہید (رضی اللہ عنہم)', killed: '۷۰ قریشی مارے گئے',
      captives: '۷۰ قیدی', spoils: 'مالِ غنیمت',
      abdur: 'عبدالرحمٰن بن عوف رضی اللہ عنہ', muadhFig: 'معاذ رضی اللہ عنہ', muawwidhFig: 'معوذ رضی اللہ عنہ',
      abujahlFig: 'ابو جہل', ikrimahFig: 'عکرمہ بن ابی جہل'
    }
  };
  function setLang(lang) {
    var d = LABELS[lang] || LABELS.en;
    LANDL.forEach(function (it) { it.el.textContent = d[it.k] || it.el.textContent; });
    ULABS.forEach(function (it) { it.el.textContent = d[it.u.k] || it.el.textContent; });
  }
  var placedRects = [];

  /* ------------------------------ arrows */
  particles.arrows.makePool(props.makeArrow, 90);
  /* arrows spent into the sand after the volleys */
  var stuckArrows = new THREE.Group();
  for (var sa2 = 0; sa2 < 30; sa2++) {
    var arw = props.makeArrow(), ax, az;
    do { ax = -11 + SCENE_CRAFT_RANDOM() * 21; az = -2.5 + SCENE_CRAFT_RANDOM() * 7; }
    while (Math.hypot(ax + 9, az + 0.3) < 4.2);
    arw.position.set(ax, 0.28, az);
    arw.rotation.x = 1.1 + SCENE_CRAFT_RANDOM() * 0.5;
    arw.rotation.z = (SCENE_CRAFT_RANDOM() - 0.5) * 0.8;
    stuckArrows.add(arw);
  }
  stuckArrows.visible = false;
  scene.add(stuckArrows);
  /* (the rain of the night before is recorded in the ledger, BADR-018, but not rendered) */

  /* ------------------------------ static merge.
     Merge every rigid mesh into a handful of vertex-coloured batches; keep only
     what animates (banner cloth, palm crowns, arrows, the men) separate. */
  var merge = ENGINE.merge;
  function mergeStaticScene() {
    scene.updateMatrixWorld(true);
    /* banner cloth is vertex-animated */
    WAVERS.forEach(function (w) { w.mesh.userData.keep = true; });
    /* arrows fly as groups: bake each one to a single mesh */
    particles.arrows.pool.forEach(function (a) {
      a.m.updateMatrixWorld(true);
      merge.mergeMeshList(merge.collectMergeable(a.m), a.m, true);
      a.m.userData.keep = true;
    });
    stuckArrows.updateMatrixWorld(true);
    merge.mergeMeshList(merge.collectMergeable(stuckArrows), stuckArrows, true);
    stuckArrows.userData.keep = true;
    /* the named vignette figures: merge the body, keep arms/stump separate */
    VIGNETTE.forEach(function (f) {
      f.armR.userData.keep = true;
      f.armL.userData.keep = true;
      f.stump.userData.keep = true;
      f.stepLeg.userData.keep = true;
      f.group.updateMatrixWorld(true);
      merge.mergeMeshList(merge.collectMergeable(f.group), f.group, true);
      f.group.userData.dynamicRoot = true;
    });

    /* banners ride on moving unit blocks: merge each block's rigid parts locally.
       A champion's standard is one object that must switch off as a whole at
       sword range: merge it inside its own wrapper first, then keep the wrapper
       out of the block merge so its pole, bar and cloth hide together. */
    champs.forEach(function (b) {
      var std = b.standard;
      if (!std) return;
      std.updateMatrixWorld(true);
      merge.mergeMeshList(merge.collectMergeable(std), std, true);
      std.userData.keep = true;
    });
    /* badr-combat: bake each champion body inside its own figure group (like the
       vignette) so figure lean/yaw/step and the arm/weapon groups actually move
       the rendered body; the unit merge below then skips the dynamic figure. */
    champs.forEach(function (b) {
      if (!b.figure) return;
      b.figure.group.updateMatrixWorld(true);
      merge.mergeMeshList(merge.collectMergeable(b.figure.group), b.figure.group, true);
      b.figure.group.userData.dynamicRoot = true;
    });
    champs.concat(mBands, qBands, [jabal]).forEach(function (b) {
      var bg = b.group || b;
      bg.updateMatrixWorld(true);
      merge.mergeMeshList(merge.collectMergeable(bg), bg, true);
      bg.userData.dynamicRoot = true;
      bg.userData.banners = bg.children.filter(function (c) { return c.isMesh; });
    });
    ANSAR_MARKS.forEach(function (bg) {
      bg.updateMatrixWorld(true);
      merge.mergeMeshList(merge.collectMergeable(bg), bg, true);
      bg.userData.dynamicRoot = true;
    });
    /* the rout's two standards are hidden through the duel and move when they
       appear: baked into the world batch, their cloths hung over the field the
       whole battle. Merge each one inside its own group instead. */
    [bilalMark, umayyahMark].forEach(function (bg) {
      bg.updateMatrixWorld(true);
      merge.mergeMeshList(merge.collectMergeable(bg), bg, true);
      bg.userData.dynamicRoot = true;
    });
    /* palm crowns sway: merge each crown locally, leave its trunk to the world batch */
    props.palms.forEach(function (p) {
      p.crown.updateMatrixWorld(true);
      merge.mergeMeshList(merge.collectMergeable(p.crown), p.crown, true);
      p.crown.userData.keep = true;
    });
    /* everything else rigid, in world space */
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
  merge.mergeMeshList(merge.collectMergeable(aftermathGroup), aftermathGroup, true);

  /* ------------------------------ phases + shot list */
  var PHASES = [
    { id: 'ground',  name: 'the ground',   dur: 6 },
    { id: 'duel',    name: '3 v 3',        dur: 16 },
    { id: 'advance', name: 'the advance',  dur: 12 },
    { id: 'clash',   name: 'the wells',    dur: 12 },
    { id: 'turn',    name: 'the sand',     dur: 8 },
    { id: 'rout',    name: 'the rout',     dur: 12 },
    { id: 'quiet',   name: 'the reckoning', dur: 10 }
  ];
  var TOTAL = 0; PHASES.forEach(function (p) { TOTAL += p.dur; });
  /* the shot list: one continuous move per phase, the proven pushed-build
     camera paths (origin/main, build q) — no cuts, no shakes */
  var SHOTS = {
    ground: [
      { t0: 0, t1: 1.001, p0: [0, 30, 44], p1: [4, 27, 40], l0: [0, 1.4, 0], l1: [0, 1.4, -1],
        /* portrait: a high oblique down the valley — both ranks and the wells */
        portrait: { p0: [2, 36, 42], p1: [3, 33, 38], l0: [0, 1.2, -8], l1: [0, 1.2, -9] } }
    ],
    duel: [
      /* the walk-out: a low south-east three-quarter that clears the wells and
         the near band banner, so the three pairs and their pennants read against
         the Quraysh line; the cloth is above the heads from the first step */
      { t0: 0, t1: 0.5, p0: [19, 2.6, 14], p1: [17, 2.4, 12], l0: [0, 1.3, 4], l1: [0, 1.3, 4],
        /* portrait: the wide establishing view down the lane — all three pairs,
           their labels and the Quraysh front rank in one tall frame */
        portrait: { p0: [10, 12, 38], p1: [12, 11, 34], l0: [0, 1, -2], l1: [0, 1, -4] } },
      /* the lane: a low south-east three-quarter, under the pennants. The
         standards stay in the shot and the cloth rides above the men's heads;
         the three pairs are staggered so none hides behind another. */
      { t0: 0.5, t1: 1.001, p0: [10.0, 1.6, 9.5], p1: [9.2, 1.5, 8.6], l0: [0, 1.35, 0.5], l1: [0.2, 1.3, 0.4],
        /* portrait: from the east, the pairs recede across the tall frame */
        portrait: { p0: [14.5, 1.7, -0.5], p1: [13.5, 1.6, -0.5], l0: [0.5, 1.4, 0.8], l1: [0.6, 1.3, 0.7] } }
    ],
    advance: [
      { t0: 0, t1: 1.001, p0: [34, 20, 22], p1: [24, 15, 8], l0: [-2, 1, 0], l1: [-4, 1, -2],
        /* portrait: at the line, the rank running off both edges toward the wells */
        portrait: { p0: [28, 8.4, 4], p1: [25, 8.0, 3], l0: [-6, 1.4, -2], l1: [-7, 1.4, -2.5] } }
    ],
    clash: [
      { t0: 0, t1: 0.5, p0: [30, 13, 20], p1: [20, 9, 8], l0: [-2, 1, 0], l1: [-4, 1, -2],
        /* portrait: across the closing ranks */
        portrait: { p0: [20, 8, 16], p1: [17, 7, 13], l0: [3, 1.2, 0], l1: [2.5, 1.2, 0] } },
      /* low over the closing ranks: the lines meet at the wells */
      { t0: 0.5, t1: 1.001, p0: [23, 7, 21], p1: [18, 6, 17], l0: [6, 1.4, 2], l1: [3, 1.2, -1],
        /* portrait: low across the lines as they meet at the wells */
        portrait: { p0: [19, 6, 11], p1: [16, 5, 9], l0: [0, 1.3, 0], l1: [0, 1.3, -0.4] } }
    ],
    turn: [
      /* the sand: open ground on the right bank, clear of the ranks, side-on
         to the two Helpers and Abu Jahl */
      { t0: 0, t1: 1.001, p0: [14.2, 2.8, 7.0], p1: [15.2, 2.4, 8.2], l0: [18.0, 1.0, 11.4], l1: [18.2, 0.9, 11.8],
        /* portrait: the same far-side move, pulled back for the tall frame */
        portrait: { p0: [13.4, 3.1, 5.8], p1: [14.5, 2.7, 7.0], l0: [18.0, 1.0, 11.6], l1: [18.2, 0.9, 11.9] } }
    ],
    rout: [
      { t0: 0, t1: 1.001, p0: [14, 22, 34], p1: [2, 20, 30], l0: [-14, 0, -18], l1: [-18, 0, -22],
        /* portrait: chasing the rout, the backs going away from the lens */
        portrait: { p0: [0, 8, 2], p1: [-2, 7, 0], l0: [-16, 0.8, -20], l1: [-17, 0.7, -21] } }
    ],
    quiet: [
      { t0: 0, t1: 1.001, p0: [32, 18, 30], p1: [30, 9, 19], l0: [0, 0.6, 0], l1: [36, 1.2, 8],
        /* portrait: over the marks left on the field */
        portrait: { p0: [26, 9, 18], p1: [22, 8, 15], l0: [6, 1.0, 2], l1: [6, 1.0, 0] } }
    ]
  };
  /* no impact shakes: the pushed build's steady camera reads better */
  var IMPACTS = [];
  var PRESETS = {
    ground:  { p: [0, 30, 44], l: [0, 1.4, 0] },
    aerial:  { p: [0, 80, 16], l: [0, 0, 6] },
    duel:    { p: [10, 4.6, 8], l: [0, 1, 0] },
    line:    { p: [24, 5, 18], l: [0, 0.6, 8] },
    far:     { p: [-26, 6, -16], l: [-4, 0.5, -8] },
    wells:   { p: [6, 5, 9], l: [9.2, 0.6, 3.8] },
    command: { p: [-20, 5.6, 3.5], l: [-9.0, 1.1, -0.6] }
  };
  var director = ENGINE.director(ctx);
  var clock = director.clock;

  /* ------------------------------ applying a global frame */
  var UNITS = champs.concat(mBands, qBands, [jabal]);
  var curPhaseIdx = 0;
  var curPhaseT = 0;
  /* the pursuit (BADR-041): ʻUmayyah's flight along the rout, Bilāl's cut */
  var U_PATH = [[8.5, 5.0], [2.0, -2.0], [-7.0, -9.0], [-15.0, -13.5]];
  var BILAL_PATH = [[0, 8.0], [-3.2, 0.5], [-8.6, -6.4], [-13.8, -12.0]];
  function pathAtB(pts, u) {
    var n = pts.length - 1;
    var f = clamp01(u) * n;
    var i = Math.min(n - 1, Math.floor(f));
    var k = f - i;
    return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k];
  }
  function pathLen(pts) {
    var L = 0;
    for (var i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    return L;
  }
  function pathYaw(pts, u) {
    var a = pathAtB(pts, Math.max(0, Math.min(0.999, u)));
    var b = pathAtB(pts, Math.min(1, Math.max(0.001, u) + 0.01));
    var dx = b[0] - a[0], dz = b[1] - a[1];
    return (dx * dx + dz * dz > 1e-6) ? Math.atan2(dx, dz) : 0;
  }
  var U_LEN = pathLen(U_PATH), BILAL_LEN = pathLen(BILAL_PATH);
  function applyFrac(frac) {
    var info = director.phaseInfo(frac);
    var i = info.i, t = info.t;
    curPhaseIdx = i;
    curPhaseT = t;

    /* units: within phase i we move from plan[i-1] (start pose) toward plan[i] (end pose) */
    for (var k = 0; k < UNITS.length; k++) {
      var u = UNITS[k];
      var start = i === 0 ? u.plan[0] : u.plan[i - 1];
      var end = u.plan[i] || u.plan[u.plan.length - 1];
      /* the duel's cut at 0.5 lands on contact: the walk fills the first half
         and the exchange the second, so no blow is thrown from mid-stride */
      var w0 = (i === 1 ? 0.04 : 0.12) + (u._stag || 0);
      var moveEnd = moveEndFor(i);
      var mm = easeIO(clamp01((t - w0) / (moveEnd - w0)));
      var walkK = ENGINE.crowd.walkK(start, end, t, PHASES[i].dur, w0, moveEnd);
      var p = {
        x: start.x + (end.x - start.x) * mm,
        z: start.z + (end.z - start.z) * mm,
        tilt: (start.tilt || 0) + ((end.tilt || 0) - (start.tilt || 0)) * mm
      };
      /* the duel is a duel: only the champions step out, the lines press and hold */
      if (i === 1 && t > 0.68 && !u.isChampion) { p.z -= Math.sin(t * 40) * 0.06; }
      /* melee shimmer on the rank bands */
      if (i === 3 && !u.isChampion) { p.x += Math.sin(t * 9 + k * 1.7) * 0.14; p.z += Math.cos(t * 7 + k * 2.1) * 0.1; }
      /* fall: the latest keyed fallAt at or before this phase persists */
      var fPhase = -1;
      var fallen = 0;
      for (var fi = i; fi >= 0; fi--) {
        if (u.plan[fi].fallAt !== undefined) { fPhase = fi; break; }
      }
      if (fPhase >= 0) {
        fallen = fPhase < i ? 1 : clamp01((t - u.plan[fPhase].fallAt) / 0.14);
      }
      if (u._wound && (i > u._wound.i || (i === u._wound.i && t >= u._wound.at))) {
        p.tilt = Math.max(p.tilt, u._wound.tilt);
      }
      /* badr-combat: champion gait driver — cumulative travel distance along
         the unit's plan segments, consumed by updateChampLegs. */
      if (u.isChampion && u.figure) {
        var segLen = Math.hypot(end.x - start.x, end.z - start.z);
        var cum = 0, tot = 0;
        for (var ci = 1; ci < u.plan.length; ci++) {
          var pa = u.plan[ci - 1], pb = u.plan[ci];
          var sl = Math.hypot(pb.x - pa.x, pb.z - pa.z);
          tot += sl;
          if (ci < i) cum += sl;
        }
        u._gaitS = (cum + mm * segLen) / u.figure.scale;
        u._gaitTotal = tot / u.figure.scale;
        u._gaitMM = mm;
        u._gaitOn = segLen > 0.05 && mm > 0.002 && mm < 0.998 && fallen < 0.02;
        u._travelRy = Math.atan2(end.x - start.x, end.z - start.z);
      }
      applyPose(u, p, fallen, walkK, k);
      /* the champions stride out with their standards: a step-bob under the
         walk, settling as they arrive */
      if (u.figure) {
        var moving = walkK > 0.02 && fallen < 0.02;
        u.figure.group.position.y = moving
          ? Math.abs(Math.sin(clock.frac * TOTAL * 8.5 + k * 1.31)) * 0.07 * walkK
          : 0;
      }
    }

    updateDuelArms(i, t);
    updateVignette(i, t);

    /* the Ansari trio steps out, is refused, and withdraws before the champions engage */
    var ansarZ = 10.5;
    if (i === 1) {
      var ansarAdv = clamp01((t - 0.04) / 0.16);
      var ansarBack = clamp01((t - 0.30) / 0.14);
      ansarZ = 10.5 - 6.0 * ansarAdv + 6.0 * ansarBack;
    }
    ANSAR_MARKS.forEach(function (m, mi) {
      m.position.z = ansarZ;
      m.position.y = heightAt(m.position.x, ansarZ);
      var af = m._figure;
      if (af) {
        /* face the way they walk: out toward the Quraysh, then back to the line */
        var faceY = Math.PI;
        if (i === 1) {
          var turnOut = clamp01((t - 0.28) / 0.04);
          var turnBack = clamp01((t - 0.44) / 0.04);
          faceY = Math.PI * (1 - turnOut) + Math.PI * turnBack;
        }
        af.group.rotation.y = faceY;
      }
      if (af && af._puppet) {
        if (i === 1 && t > 0.04 && t < 0.44) {
          /* the trio steps out and withdraws: a walk out, idle in the middle */
          var dist = Math.abs(ansarZ - 10.5) * 1.0;
          FIGURE.pose(af._puppet, { action: 'walkSpear', time: 0, distance: (dist + mi * 0.12) / 1.1, reducedMotion: reduce, heightAt: function () { return 0; } });
          af._puppet.root.position.set(0, 0, 0);
        } else {
          FIGURE.pose(af._puppet, { action: 'standSpear', time: 0, distance: 0, reducedMotion: reduce, heightAt: function () { return 0; } });
        }
      }
    });

    /* the Bilāl (RA) / ʻUmayyah reckoning belongs to the rout (BADR-041):
       ʻUmayyah slips away north-west along the rout with the fleeing army,
       Bilāl's standard cuts the corner on the pursuit, and the crowd reaches
       him — his standard falls; Bilāl's stands over it */
    if (i >= 5) {
      bilalMark.visible = true;
      umayyahMark.visible = true;
      bilalFig.visible = true; umayyahFig.visible = true;
      var chase = i > 5 ? 1 : clamp01((t - 0.05) / 0.46);
      var cu = easeIO(chase);
      var up = pathAtB(U_PATH, cu);
      var fall = i > 5 ? 1 : easeIO(clamp01((t - 0.52) / 0.12));
      umayyahMark.position.set(up[0], 0.18 * fall, up[1]);
      umayyahMark.rotation.y = -0.85 * cu;
      umayyahMark.rotation.z = 1.25 * fall;
      if (umayyahEntry) umayyahEntry.labelY = 3.2 - 2.0 * fall;
      var bp2 = pathAtB(BILAL_PATH, Math.min(1, cu * 1.05));
      bilalMark.position.set(bp2[0], 0, bp2[1]);
      bilalMark.rotation.y = 1.0 * cu;
      /* the two figures run the same paths beside their standards */
      var chaseT = Math.max(0, t - 0.05) * PHASES[5].dur;
      var bDist = Math.min(cu * BILAL_LEN, chaseT * 4 * 0.64);
      var uDist = Math.min(cu * U_LEN, chaseT * 4 * 0.64);
      var bYaw = pathYaw(BILAL_PATH, Math.min(1, cu * 1.05));
      var uYaw = pathYaw(U_PATH, cu);
      bilalFig.position.set(bp2[0] + 0.45, heightAt(bp2[0] + 0.45, bp2[1] + 0.2), bp2[1] + 0.2);
      bilalFig.rotation.set(0, bYaw, 0);
      if (bilalF._puppet) {
        if (i === 5 && t > 0.50 && t < 0.68) {
          var bst = clamp01((t - 0.50) / 0.14);
          FIGURE.pose(bilalF._puppet, { action: 'sword', time: 0.30 + bst * 0.55, distance: 0, reducedMotion: reduce, heightAt: function () { return 0; } });
        } else {
          FIGURE.pose(bilalF._puppet, { action: chase < 1 ? 'walkSword' : 'standSword', time: 0, distance: bDist, reducedMotion: reduce, heightAt: function () { return 0; } });
        }
        bilalF._puppet.root.position.set(0, 0, 0);
      }
      umayyahFig.position.set(up[0] - 0.45, heightAt(up[0] - 0.45, up[1] - 0.2) + 0.15 * fall, up[1] - 0.2);
      var uqYaw = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), uYaw);
      var uqFall = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -1.52 * fall);
      umayyahFig.quaternion.copy(uqYaw).multiply(uqFall);
      if (umayyahF._puppet) {
        FIGURE.pose(umayyahF._puppet, { action: fall < 0.5 ? 'walkSword' : 'standSword', time: 0, distance: uDist, reducedMotion: reduce, heightAt: function () { return 0; } });
        umayyahF._puppet.root.position.set(0, 0, 0);
      }
      pursuers.forEach(function (pr) {
        pr.group.visible = true;
        var pu = Math.max(0, Math.min(1, cu * 1.02 - pr.lag));
        var pp2 = pathAtB(BILAL_PATH, pu);
        var pyaw = pathYaw(BILAL_PATH, pu);
        var tx = Math.sin(pyaw), tz = Math.cos(pyaw);
        var lx = pp2[0] + tz * pr.lat, lz = pp2[1] - tx * pr.lat;
        pr.group.position.set(lx, heightAt(lx, lz), lz);
        pr.group.rotation.set(0, pyaw, 0);
        if (pr.puppet) {
          if (i === 5 && t > 0.50 && t < 0.68) {
            var st = clamp01((t - 0.50) / 0.14);
            FIGURE.pose(pr.puppet, { action: 'sword', time: 0.30 + st * 0.55, distance: 0, reducedMotion: reduce, heightAt: function () { return 0; } });
          } else if (chase < 1) {
            var pd = Math.min(pu * BILAL_LEN, Math.max(0, t - 0.05) * PHASES[5].dur * 4 * 0.64);
            FIGURE.pose(pr.puppet, { action: 'walkSword', time: 0, distance: pd, reducedMotion: reduce, heightAt: function () { return 0; } });
          } else {
            FIGURE.pose(pr.puppet, { action: 'standSword', time: 0, distance: 0, reducedMotion: reduce, heightAt: function () { return 0; } });
          }
          pr.puppet.root.position.set(0, 0, 0);
        }
      });
    } else {
      bilalMark.visible = false;
      umayyahMark.visible = false;
      bilalFig.visible = false; umayyahFig.visible = false;
      pursuers.forEach(function (pr) { pr.group.visible = false; });
    }
    ANSAR_MARKS.forEach(function (m) { m.visible = i === 1; });

    /* the plinth belongs to the command/rout, not the duel/advance foreground */
    stageGroup.visible = i >= 4;

    /* the aftermath (graves, dead, captives, spoils, the pit) belongs to the rout and reckoning */
    aftermathGroup.visible = i >= 5;

    /* arrows: late advance into clash; in-flight arrows keep flying after the window closes */
    var arrowWindow = (i === 2 && t > 0.35) || (i === 3 && t > 0.46) || (i === 4 && t < 0.8);
    if (arrowWindow && !reduce) {
      var archList = ENGINE.crowd.archers ? ENGINE.crowd.archers() : [];
      particles.arrows.spawn(clock.dt || 0, clock.speed, function (ar) {
        if (archList.length) {
          var ac = archList[Math.floor(SCENE_CRAFT_RANDOM() * archList.length)];
          ar.from.set(ac.x, ac.y + 1.35, ac.z);
          if (ac.side === 0) ar.to.set(-11 + SCENE_CRAFT_RANDOM() * 22, 0.9, -3.5 - SCENE_CRAFT_RANDOM() * 4.5);
          else ar.to.set(-10 + SCENE_CRAFT_RANDOM() * 20, 0.9, 3.0 + SCENE_CRAFT_RANDOM() * 5.0);
        } else {
          var fromM = SCENE_CRAFT_RANDOM() > 0.55;
          ar.from.set(fromM ? -9 + SCENE_CRAFT_RANDOM() * 18 : -10 + SCENE_CRAFT_RANDOM() * 12, 1.4 + SCENE_CRAFT_RANDOM() * 0.8, fromM ? 6 + SCENE_CRAFT_RANDOM() * 3 : -2 - SCENE_CRAFT_RANDOM() * 3);
          ar.to.set(fromM ? -10 + SCENE_CRAFT_RANDOM() * 12 : -9 + SCENE_CRAFT_RANDOM() * 18, 1.1, fromM ? -2 : 6);
        }
      }, 36);
    }
    particles.arrows.update(clock.dt || 0);
    particles.arrows.setAllVisible(true);

    /* the day arrives */
    applyDay(dayK(i, t));

    /* the sand: from ʻUtbah-side cast of the Prophet (PBUH) toward the Quraysh */
    var dustAmt = (i === 4) ? 0.7 * Math.sin(clamp01(t) * Math.PI) : (i === 5 && t < 0.35 ? (1 - t / 0.35) * 0.5 : 0);
    if (i === 5 && t > 0.05 && t < 0.6) dustAmt = Math.max(dustAmt, 0.22 + 0.16 * Math.sin(t * 9));
    if (i === 2) dustAmt = Math.max(dustAmt, 0.12);
    particles.dust.update(dustAmt);

    /* the angels: gold motes over the Muslim line through the clash */
    var angelAmt = (i === 3) ? Math.sin(clamp01(t) * Math.PI) : (i === 4 && t < 0.45 ? (1 - t / 0.45) : 0);
    particles.angels.update(angelAmt);

    /* spent arrows stay in the sand after the volleys */
    stuckArrows.visible = i >= 3;

    /* camera */
    director.applyCamera(i, t);
  }

  function applyPose(u, p, fallen, walkK, k) {
    var g = u.group;
    g.position.x = p.x; g.position.z = p.z;
    var fr = easeIO(clamp01(fallen));
    /* weight: a moving standard leans into its march and steps — Muslims
       advance toward -z, Quraysh toward +z */
    var leanDir = u.side ? 1 : -1;
    g.rotation.x = -1.55 * fr; /* a fallen standard lies flat, its figure with it */
    g.position.y = -0.1 * fr;
    if (u.figure) {
      /* attachFigure's rest transform is canonical; later seek order must not
         leak a previous recoil, turn, local step or folded rotation. */
      u.figure.group.rotation.set(0, u.figure.baseRy, 0);
      u.figure.group.position.z = 0.35;
    }
    if (!fr) {
      g.rotation.x = (u === chU ? 0.55 * p.tilt : (p.tilt || 0)) + leanDir * 0.05 * (walkK || 0);
      g.position.y = Math.abs(Math.sin(clock.frac * TOTAL * 7 + (k || 0) * 1.13)) * 0.045 * (walkK || 0);
    } else if (u.figure) {
      /* the standard goes over; the man folds at the middle rather than
         standing on the same plank */
      u.figure.group.rotation.x = 0.12 * fr + 0.5 * fr * (1 - fr); /* fold at the waist mid-fall, not a plank */
      u.figure.group.rotation.z = 0.08 * fr;
      u.figure.group.position.y = -0.04 * fr;
      /* seat by the visible body's lowest vertex so the fallen man lies on
         the ground instead of levitating diagonal on his standard */
      var fw0 = new THREE.Vector3(); u.figure.group.getWorldPosition(fw0);
      var fMin = Infinity;
      u.figure.group.updateWorldMatrix(true, true);
      u.figure.group.traverse(function (o) {
        if (!o.isMesh || !o.geometry || !o.geometry.attributes.position) return;
        var vv2 = o.visible; for (var qp = o.parent; qp; qp = qp.parent) vv2 = vv2 && qp.visible;
        if (!vv2) return;
        var pp2 = o.geometry.attributes.position, tv = new THREE.Vector3();
        for (var vi2 = 0; vi2 < pp2.count; vi2++) { tv.fromBufferAttribute(pp2, vi2).applyMatrix4(o.matrixWorld); if (tv.y < fMin) fMin = tv.y; }
      });
      if (isFinite(fMin)) u.figure.group.position.y += Math.max(-0.18, Math.min(0.18, fw0.y - fMin));
    }
  }

  /* the crowd env: computed once per frame, reused by benchMass.
     Gait frequency is matched to the actual travel speed so feet do not
     slide. The advance is a march, the clash closes in 3.4 s then fights,
     the turn holds contact, and the rout is a run in the divisions' own
     lanes. Sword and spear only fight in contact: the front rank engages,
     the rear ranks stand with weapons. */
  function moveEndFor(i) { return i === 1 ? 0.5 : i === 3 ? 0.40 : i === 5 ? 0.96 : 0.84; }
  function crowdEnv() {
    var ph = curPhaseIdx;
    var fight = ph === 3 ? clamp01((curPhaseT - 0.40) / 0.06) : ph === 4 ? 0.75 : 0;
    var melee = ph === 3 ? clamp01((curPhaseT - 0.40) / 0.45) : (ph >= 4 ? 1 : 0);
    var marching = ph === 2 || ph === 3 || ph === 5;
    var dur = PHASES[ph] ? PHASES[ph].dur : 10;
    var mEnd = moveEndFor(ph);
    var marchK0 = ENGINE.crowd.marchK(mBands, ph, curPhaseT, dur, 0.12, mEnd);
    var marchK1 = ENGINE.crowd.marchK(qBands, ph, curPhaseT, dur, 0.12, mEnd);
    var marchK = Math.max(marchK0, marchK1);
    return {
      ph: ph,
      frac: clock.frac,
      total: TOTAL,
      fight: fight,
      disp: ph === 2 ? 1 : ph === 3 ? 0.7 : ph === 4 ? 0.3 : ph === 5 ? 1.6 : 0,
      marching: marching,
      marchK: marchK,
      marchK0: marchK0,
      marchK1: marchK1,
      phT: curPhaseT * dur,
      gaitMaxHz: 4.0,
      gaitHz: ph === 5 ? 2.6 : ph === 2 ? 1.2 : 1.0,
      gaitAmp: marching ? (ph === 5 ? 0.62 : 0.5) : (fight > 0 ? 0 : 0.045),
      leanRun: ph === 5 ? 0.22 : 0,
      melee: melee,
      avoid: [
        { x: 6.6, z: 2.4, r: 1.35 }, { x: 9.8, z: 4.8, r: 1.35 }, { x: 12.6, z: 2.6, r: 1.35 },
        { x: 25.2, z: 6.3, r: 2.8 },
        { x: 18.0, z: 11.5, r: 3.8 },
        { x: 24.0, z: 2.6, r: 1.2 }, { x: -26.0, z: 6.0, r: 1.5 }
      ],
      avoidRects: [
        { x0: 0.2, x1: 15.5, z0: 20.4, z1: 23.8 }
      ],
      lod: MOBILE
    };
  }
  function updateMass() { ENGINE.crowd.update(crowdEnv()); }
  updateMass();

  /* ------------------------------ shared loop + public API.
     The clock, RAF, seek/play, label pass and debug API belong to the engine;
     this module only says what a Badr frame looks like. */
  function updateCloth(time) {
    for (var w = 0; w < WAVERS.length; w++) {
      var it = WAVERS[w];
      var attr = it.mesh.geometry.attributes.position;
      var base = it.base, cw = it.w;
      for (var v = 0; v < attr.count; v++) {
        var bx = base[v * 3], by = base[v * 3 + 1];
        var edge = (bx + cw / 2) / cw; /* 0 at the pole, 1 at the free edge */
        attr.setZ(v, Math.sin(bx * 1.5 + time * 2.1 + it.phase + by * 0.7) * (0.03 + edge * edge * 0.17));
      }
      attr.needsUpdate = true;
    }
  }

  var BATTLE = ENGINE.runner(ctx, {
    phases: PHASES, shots: SHOTS, impacts: IMPACTS, presets: PRESETS,
    director: director,
    labels: { units: ULABS, landmarks: LANDL },
    applyFrac: applyFrac,
    updateMass: updateMass,
    crowdEnv: crowdEnv,
    /* the martyrs' graves are sacred: no walking over them */
    walkVolumes: function () {
      return [{ x0: 0.2, x1: 15.5, z0: 20.4, z1: 23.8, y0: -10, y1: 10 }];
    },
    setLang: setLang,
    frame: function (f) {
      var now = f.now;
      /* ambient cloth/leaf/smoke motion removed */
    },
    api: {
      debugChamp: function () {
        return champs.map(function (u) {
          var n = 0, types = [];
          u.group.traverse(function (o) { if (o.isMesh) { n++; if (types.length < 6) types.push(o.geometry.type); } });
          var fig = null;
          if (u.figure) fig = { meshes: u.figure.group.children.length };
          var pup = null;
          if (u.figure && u.figure._puppet) {
            var pp = u.figure._puppet;
            pup = { action: pp.actionState && pp.actionState.action, dist: pp.actionState && +(+pp.actionState.distance).toFixed(3), rootZ: +pp.root.position.z.toFixed(3), rootY: +pp.root.position.y.toFixed(3) };
          }
          var figPos = u.figure ? u.figure.group.position.toArray().map(function (v) { return +v.toFixed(2); }) : null;
          return { label: u.label, pos: u.group.position.toArray().map(function (v) { return +v.toFixed(2); }), figPos: figPos, meshes: n, types: types, figure: fig, puppet: pup };
        });
      },
      dbgParticles: function () {
        return { angelOp: +particles.angels.material.opacity.toFixed(3), dustOp: +particles.dust.material.opacity.toFixed(3), arrowsLive: particles.arrows.pool.filter(function (a) { return a.live; }).length };
      }
    }
  });
})();

});
