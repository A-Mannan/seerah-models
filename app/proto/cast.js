/* cast · frame test (carved-cast)
   Standalone proof for the authored cast: the champion, the horse and the camel
   from app/assets/parts.js — the Blender foundry's output — against the engine's
   own primitives, playing advance → strike → hit with the severed-arm handles
   (stump, stepLeg) the Badr vignette drives. One dawn key, one field, three
   distances. Deterministic: CAST.seek(t) poses the whole frame for capture. */
(function () {
  'use strict';
  var V = THREE;
  var qs = new URLSearchParams(location.search);
  var CAP = qs.has('cap');
  var U = ENGINE.util;

  /* ------------------------------------------------------------- renderer */
  var ctx = ENGINE.boot({ exposure: 0.86, clear: 0x232936 });
  if (!ctx) return;
  var renderer = ctx.renderer, scene = ctx.scene, camera = ctx.camera;
  scene.fog = new V.FogExp2(0xc99a70, 0.011);

  /* ----------------------------------------------------------------- sky */
  /* the key sits behind the frame camera's left shoulder, so the candidate
     faces the camera lit: the duel plane is judged, not backlit */
  var sunDir = new V.Vector3(-0.34, 0.22, 0.62).normalize();
  var skyMat = new V.ShaderMaterial({
    side: V.BackSide, depthWrite: false, fog: false, toneMapped: false,
    uniforms: {
      top: { value: new V.Color(0x14243a) },
      mid: { value: new V.Color(0x5a6678) },
      bot: { value: new V.Color(0xeeb87f) },
      sunDir: { value: sunDir.clone() },
      sunCol: { value: new V.Color(0xffdda8) }
    },
    vertexShader: 'varying vec3 vW; void main(){ vW = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: [
      'uniform vec3 top, mid, bot, sunCol; uniform vec3 sunDir; varying vec3 vW;',
      'void main(){',
      '  float h = clamp(vW.y * 1.05 + 0.09, 0.0, 1.0);',
      '  vec3 c = mix(bot, mid, smoothstep(0.00, 0.26, h));',
      '  c = mix(c, top, smoothstep(0.20, 0.95, h));',
      '  float d = max(dot(vW, sunDir), 0.0);',
      '  c += sunCol * pow(d, 42.0) * 0.95;',
      '  c += sunCol * pow(d, 5.0) * 0.14;',
      '  c = pow(c, vec3(0.4545));',
      '  gl_FragColor = vec4(c, 1.0);',
      '}'
    ].join('\n')
  });
  var sky = new V.Mesh(new V.SphereGeometry(240, 32, 20), skyMat);
  sky.frustumCulled = false;
  scene.add(sky);

  /* -------------------------------------------------------------- lights */
  var sun = new V.DirectionalLight(0xffc089, 3.9);
  sun.position.copy(sunDir).multiplyScalar(52);
  sun.target.position.set(0, 0.7, 0);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -13; sun.shadow.camera.right = 13;
  sun.shadow.camera.top = 13; sun.shadow.camera.bottom = -13;
  sun.shadow.camera.near = 12; sun.shadow.camera.far = 110;
  sun.shadow.bias = -0.0009;
  sun.shadow.normalBias = 0.035;
  scene.add(sun); scene.add(sun.target);
  scene.add(new V.HemisphereLight(0x86a4c8, 0x4e3724, 0.40));
  var bounce = new V.DirectionalLight(0xffc191, 0.65);
  bounce.position.set(9, 3.0, 11);
  scene.add(bounce);
  var rim = new V.DirectionalLight(0xbcd2f0, 0.5);
  rim.position.set(-5, 4, -12);
  scene.add(rim);

  /* ------------------------------------------------------------- terrain */
  function hash(x, y) { return U.hash2(x, y); }
  function smooth(x, a, b) { return U.smoothN(x, a, b); }
  function heightAt(x, z) {
    var r = Math.hypot(x, z);
    var h = (ENGINE.fbm(x * 0.05 + 11.2, z * 0.05 + 7.4, 3) - 0.5) * 1.6 * smooth(r, 9, 26);
    h += 5.2 * Math.exp(-Math.pow((x + 30) / 11, 2)) * (0.55 + 0.45 * Math.sin(z * 0.05 + 1.1));
    h += 3.1 * Math.exp(-Math.pow((z - 34) / 15, 2));
    h += 2.4 * Math.exp(-Math.pow((x - 33) / 13, 2));
    h += Math.max(0, r - 46) * 0.07;
    return h;
  }
  var segs = 128, size = 200;
  var terrGeo = new V.PlaneGeometry(size, size, segs, segs);
  terrGeo.rotateX(-Math.PI / 2);
  var tPos = terrGeo.attributes.position;
  var tCol = new Float32Array(tPos.count * 3);
  var cSand = new V.Color(0x8a5c31), cCrest = new V.Color(0xc0905c),
    cTrough = new V.Color(0x46301c), cGrit = new V.Color(0x6f5030);
  var tmpC = new V.Color();
  for (var i = 0; i < tPos.count; i++) {
    var tx = tPos.getX(i), tz = tPos.getZ(i);
    var ty = heightAt(tx, tz);
    tPos.setY(i, ty);
    var v = ENGINE.fbm(tx * 0.07 + 3, tz * 0.07 + 5, 3);
    var tt = Math.min(1, Math.max(0, ty * 0.30 + 0.32 + (v - 0.5) * 0.40));
    tmpC.copy(cTrough).lerp(cSand, Math.min(1, tt * 1.6)).lerp(cCrest, Math.max(0, tt - 0.52) * 1.5);
    tmpC.lerp(cGrit, ENGINE.fbm(tx * 0.38, tz * 0.38, 2) * 0.34);
    tCol[i * 3] = tmpC.r; tCol[i * 3 + 1] = tmpC.g; tCol[i * 3 + 2] = tmpC.b;
  }
  terrGeo.setAttribute('color', new V.BufferAttribute(tCol, 3));
  terrGeo.computeVertexNormals();
  var terrain = new V.Mesh(terrGeo, new V.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 }));
  terrain.receiveShadow = true;
  scene.add(terrain);

  /* --------------------------------------------------------------- props */
  var props = ENGINE.props(ctx, heightAt);
  props.rock(-3.2, -8.2, 0.85);
  props.rock(6.2, -6.4, 0.7);
  props.rock(-11.8, -4.4, 1.1);
  props.rock(7.4, 4.4, 0.6);
  props.scrubField(240, 5);
  props.palm(-13.6, 8.4, 3.6, 0.5, false);
  props.palm(-12.2, -6.8, 3.1, 0.35, false);

  /* -------------------------------------------------------------- palette */
  var PAL = {
    striker: { robe: 0xc9bca2, robeDark: 0x847460, head: 0x96755a, leather: 0x453524, skin: 0x96755a },
    target: { robe: 0x63513b, robeDark: 0x3a2d20, head: 0x96755a, leather: 0x38291b, skin: 0x96755a },
    rider: { robe: 0xd0c3a8, robeDark: 0x8b7d62, head: 0x96755a, leather: 0x453524, skin: 0x96755a },
    horse: { hide: 0x5f4a32, mane: 0x1e1a13, tack: 0x6e4c2b, hoof: 0x1e1a13 },
    horseDark: { hide: 0x2c251d, mane: 0x17130e, tack: 0x2c2318, hoof: 0x17130e },
    camel: { hide: 0x8f6c44, pack: 0x63502f, tack: 0x54391b }
  };

  var castF = ENGINE.cast(ctx);
  /* the kits carry their own shading split: smooth hide, hard tack — the
     authored per-corner normals do the work, so no flatShading here */
  var MAT_VC = new V.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 });

  /* --------------------------------------------------------- kit builders */
  var HAS_KITS = typeof window !== 'undefined' && window.PARTS && window.PARTS['cast.body'];

  function kitMesh(key, colors) {
    var parts = ENGINE.merge.kitParts(key, colors);
    if (!parts) return null;
    var m = new V.Mesh(ENGINE.merge.mergeParts(parts), MAT_VC);
    m.castShadow = true; m.receiveShadow = true;
    return m;
  }

  /* the champion from the kit: one merged body, two live arms, and the two
     standing handles (stump, stepLeg) exactly as the engine's makeFighter
     builds them — the vignette contract. The engine supplies the weapons. */
  function kitChampion(pal, o) {
    var g = new V.Group();
    var body = kitMesh('cast.body', { robe: pal.robe, robeDark: pal.robeDark, head: pal.head, leather: pal.leather });
    g.add(body);
    var armGeo = ENGINE.merge.mergeParts(ENGINE.merge.kitParts('cast.arm', { robe: pal.robe, skin: pal.skin }));
    function arm(sx) {
      var a = new V.Group();
      a.position.set(sx * 0.18, 1.16, 0);
      g.add(a);
      var m = new V.Mesh(armGeo, MAT_VC);
      m.castShadow = true; m.receiveShadow = true;
      a.add(m);
      return a;
    }
    var armR = arm(1), armL = arm(-1);
    var stump = new V.Mesh(new V.CylinderGeometry(0.06, 0.07, 0.09, 6), castF.mats.woundM);
    stump.position.set(0.18, 1.11, 0);
    stump.visible = false;
    g.add(stump);
    var stepLeg = new V.Group();
    stepLeg.position.set(0.18, 0.62, 0.0);
    g.add(stepLeg);
    var stepMat = new V.MeshLambertMaterial({ color: pal.robeDark });
    castF.vPart(stepLeg, new V.CylinderGeometry(0.075, 0.085, 0.3, 5), stepMat, 0, -0.12, 0.08, 0.45, 0, 0);
    castF.vPart(stepLeg, new V.CylinderGeometry(0.06, 0.07, 0.32, 5), stepMat, 0, -0.36, 0.22, -0.2, 0, 0);
    castF.vPart(stepLeg, new V.BoxGeometry(0.14, 0.07, 0.24), castF.mats.sandalM, 0, -0.55, 0.30);
    castF.vPart(stepLeg, new V.BoxGeometry(0.16, 0.025, 0.27), castF.mats.sandalM, 0, -0.59, 0.31);
    stepLeg.visible = false;
    var weaponR = null, weaponL = null;
    if (o.weapon === 'sword') { weaponR = castF.vSword(armR); weaponR.position.set(0, -0.58, 0.06); }
    if (o.weapon === 'spear') { weaponR = castF.vSpear(armR); weaponR.position.set(0, -0.58, 0.06); }
    if (o.leftWeapon === 'spear') { weaponL = castF.vSpear(armL); weaponL.position.set(0, -0.58, 0.06); }
    if (o.shield) castF.vShield(armL);
    /* the frame test mounts the sword forward of the forearm so the strike
       reads; the engine's stock mount keeps the blade up the arm */
    if (weaponR && o.weapon === 'sword') weaponR.rotation.x = -1.15;
    var sc = o.scale || 1;
    g.scale.setScalar(sc);
    g.position.set(o.x, o.y || 0, o.z);
    g.rotation.y = o.ry || 0;
    castGroup.add(g);
    return { group: g, armR: armR, armL: armL, weaponR: weaponR, weaponL: weaponL, stump: stump, stepLeg: stepLeg, scale: sc, baseY: o.y || 0 };
  }

  /* the horse from the kit: merged body and tack, the four legs one instanced
     mesh pivoted at the hips — the cavalry structure, fed kit geometry */
  function kitHorse(pal, heroTier, o) {
    var g = new V.Group();
    var body = kitMesh(heroTier ? 'horse.hero' : 'horse.squad', { hide: pal.hide, mane: pal.mane, tack: pal.tack });
    g.add(body);
    var legGeo = ENGINE.merge.mergeParts(ENGINE.merge.kitParts('horse.leg', { hide: pal.hide, hoof: pal.hoof }));
    var legs = new V.InstancedMesh(legGeo, MAT_VC, 4);
    legs.castShadow = true;
    if (legs.instanceMatrix.setUsage) legs.instanceMatrix.setUsage(V.DynamicDrawUsage);
    g.add(legs);
    var hips = [];
    for (var l = 0; l < 4; l++) hips.push([l < 2 ? 0.62 : -0.62, 1.30, l % 2 ? 0.17 : -0.17]);
    g.scale.setScalar(o.scale || 1);
    g.position.set(o.x, o.y || 0, o.z);
    g.rotation.y = o.ry || 0;
    castGroup.add(g);
    return { group: g, legs: legs, hips: hips, fp: o.fp === undefined ? 0.38 : o.fp, dark: !!o.dark };
  }

  var GAIT_OFF = [0.52, 0.66, 0.0, 0.14];
  function gait(rec, cyc, amp) {
    var arr = rec.legs.instanceMatrix.array;
    for (var l = 0; l < 4; l++) {
      var a = Math.sin(cyc + GAIT_OFF[l] * 6.283 + rec.fp * 6.283) * amp;
      var sa = Math.sin(a), ca = Math.cos(a);
      var o = l * 16;
      arr[o] = 1; arr[o + 1] = 0; arr[o + 2] = 0; arr[o + 3] = 0;
      arr[o + 4] = 0; arr[o + 5] = ca; arr[o + 6] = sa; arr[o + 7] = 0;
      arr[o + 8] = 0; arr[o + 9] = -sa; arr[o + 10] = ca; arr[o + 11] = 0;
      arr[o + 12] = rec.hips[l][0]; arr[o + 13] = rec.hips[l][1]; arr[o + 14] = rec.hips[l][2]; arr[o + 15] = 1;
    }
    rec.legs.instanceMatrix.needsUpdate = true;
  }

  /* a lofted faceted limb: the two-bone camel leg the Hijrah drives, authored
     in the kit's own language (tapered stations, flat sides) */
  function loftGeo(stations, radii, sides, color) {
    var pos = [], idx = [];
    var n = stations.length, i, j, s;
    for (i = 0; i < n; i++) {
      /* stations are raw [x, y, z] arrays — build the tangent by hand */
      var t = new V.Vector3();
      if (i === 0) t.set(stations[1][0] - stations[0][0], stations[1][1] - stations[0][1], stations[1][2] - stations[0][2]);
      else if (i === n - 1) t.set(stations[n - 1][0] - stations[n - 2][0], stations[n - 1][1] - stations[n - 2][1], stations[n - 1][2] - stations[n - 2][2]);
      else t.set(stations[i + 1][0] - stations[i - 1][0], stations[i + 1][1] - stations[i - 1][1], stations[i + 1][2] - stations[i - 1][2]);
      if (t.lengthSq() < 1e-9) t.set(1, 0, 0);
      t.normalize();
      var u = new V.Vector3(0, 0, 1);
      var vv = new V.Vector3().crossVectors(t, u);
      if (vv.lengthSq() < 1e-6) vv.set(0, 0, 1);
      vv.normalize();
      for (j = 0; j < sides; j++) {
        var a = Math.PI * 2 * j / sides, ca = Math.cos(a), sa = Math.sin(a);
        pos.push(
          stations[i][0] + u.x * radii[i][0] * ca + vv.x * radii[i][1] * sa,
          stations[i][1] + u.y * radii[i][0] * ca + vv.y * radii[i][1] * sa,
          stations[i][2] + u.z * radii[i][0] * ca + vv.z * radii[i][1] * sa);
      }
    }
    for (s = 0; s < n - 1; s++) {
      for (j = 0; j < sides; j++) {
        var a0 = s * sides + j, b0 = s * sides + (j + 1) % sides;
        var c0 = (s + 1) * sides + (j + 1) % sides, d0 = (s + 1) * sides + j;
        idx.push(a0, b0, c0, a0, c0, d0);
      }
    }
    for (var cap = 0; cap < 2; cap++) {
      var ring = cap ? (n - 1) * sides : 0;
      var ci = pos.length / 3;
      var cx = 0, cy = 0, cz = 0;
      for (j = 0; j < sides; j++) {
        cx += pos[(ring + j) * 3]; cy += pos[(ring + j) * 3 + 1]; cz += pos[(ring + j) * 3 + 2];
      }
      pos.push(cx / sides, cy / sides, cz / sides);
      for (j = 0; j < sides; j++) {
        var j2 = (j + 1) % sides;
        if (cap) idx.push(ci, ring + j, ring + j2);
        else idx.push(ci, ring + j2, ring + j);
      }
    }
    /* the winding must be outward or a smooth-shaded material renders the
       loft inside-out; the signed volume settles it once, deterministically */
    var vol = 0;
    for (i = 0; i < idx.length; i += 3) {
      var p = idx[i] * 3, q = idx[i + 1] * 3, r2 = idx[i + 2] * 3;
      vol += pos[p] * (pos[q + 1] * pos[r2 + 2] - pos[q + 2] * pos[r2 + 1])
           + pos[p + 1] * (pos[q + 2] * pos[r2] - pos[q] * pos[r2 + 2])
           + pos[p + 2] * (pos[q] * pos[r2 + 1] - pos[q + 1] * pos[r2]);
    }
    if (vol < 0) {
      for (i = 0; i < idx.length; i += 3) { var tmp = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = tmp; }
    }
    var geo = new V.BufferGeometry();
    geo.setAttribute('position', new V.Float32BufferAttribute(pos, 3));
    if (color !== undefined) {
      var col = new V.Color(color), ca = [];
      for (i = 0; i < pos.length / 3; i++) ca.push(col.r, col.g, col.b);
      geo.setAttribute('color', new V.Float32BufferAttribute(ca, 3));
    }
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return geo;
  }

  var darkLegMat = new V.MeshLambertMaterial({ color: 0x453622 });

  /* the she-camel from the kit: merged barrel, packs and tack; the neck as its
     own mesh on the pivot the manifest names, so feeding and the idle sway
     still drive; the two-bone legs stay procedural so the kneel keeps its
     folded geometry — the same contract the Hijrah's heroCamel holds */
  function kitCamel(pal, o) {
    var holder = new V.Group();
    var rig = new V.Group();
    holder.add(rig);
    var parts = ENGINE.merge.kitParts('camel.hero', { hide: pal.hide, pack: pal.pack, tack: pal.tack });
    var bodyParts = [], neckPart = null;
    parts.forEach(function (p) {
      if (Math.abs(p.p[0] - 0.88) < 0.02 && Math.abs(p.p[1] - 1.72) < 0.02) neckPart = p;
      else bodyParts.push(p);
    });
    var body = new V.Mesh(ENGINE.merge.mergeParts(bodyParts), MAT_VC);
    body.castShadow = true; body.receiveShadow = true;
    rig.add(body);
    var neck = new V.Group();
    neck.position.set(0.88, 1.72, 0);
    rig.add(neck);
    var neckMesh = new V.Mesh(ENGINE.merge.mergeParts([{
      geo: neckPart.geo, p: [0, 0, 0], r: null, c: neckPart.c, ao: neckPart.ao
    }]), MAT_VC);
    neckMesh.castShadow = true; neckMesh.receiveShadow = true;
    neck.add(neckMesh);
    var legs = [];
    function leg(hx, hz, front) {
      var hip = new V.Group();
      hip.position.set(hx, 1.40, hz);
      rig.add(hip);
      var upper = new V.Mesh(loftGeo(
        [[0, 0.02, 0], [0, -0.34, 0], [0, -0.66, 0]],
        [[0.13, 0.136], [0.10, 0.105], [0.085, 0.09]], 5, pal.hide), MAT_VC);
      upper.castShadow = true;
      hip.add(upper);
      var knee = new V.Group();
      knee.position.set(0, -0.66, 0);
      hip.add(knee);
      var knob = new V.Mesh(new V.SphereGeometry(0.098, 8, 6), darkLegMat);
      knob.scale.set(1, 0.9, 1.1);
      knee.add(knob);
      var lower = new V.Mesh(loftGeo(
        [[0, -0.02, 0], [0, -0.3, front ? -0.055 : 0.06], [0, -0.64, front ? -0.01 : 0.02]],
        [[0.074, 0.078], [0.058, 0.062], [0.068, 0.072]], 5, pal.hide), MAT_VC);
      lower.castShadow = true;
      knee.add(lower);
      var pad = new V.Mesh(new V.BoxGeometry(0.20, 0.075, 0.15), darkLegMat);
      pad.position.set(0.03, -0.695, 0);
      pad.castShadow = true;
      knee.add(pad);
      legs.push({ hip: hip, knee: knee, front: front, hx: hx, hz: hz });
    }
    leg(0.58, 0.19, true); leg(0.58, -0.19, true);
    leg(-0.58, 0.19, false); leg(-0.58, -0.19, false);
    holder.position.set(o.x, o.y || 0, o.z);
    holder.rotation.y = o.ry || 0;
    castGroup.add(holder);
    return { holder: holder, rig: rig, neck: neck, legs: legs, baseY: o.y || 0 };
  }

  /* ------------------------------------------------- primitive candidates */
  function primChampion(pal, o) {
    var f = castF.makeFighter({
      x: o.x, y: o.y || 0, z: o.z, ry: o.ry || 0,
      robe: pal.robe, robeDark: pal.robeDark,
      weapon: o.weapon, leftWeapon: o.leftWeapon, shield: o.shield,
      scale: o.scale || 1
    });
    if (f.weaponR && o.weapon === 'sword') f.weaponR.rotation.x = -1.15;
    scene.remove(f.group);
    castGroup.add(f.group);
    return f;
  }

  /* ------------------------------------------------------------ the cast */
  var castGroup = new V.Group();
  scene.add(castGroup);

  var M = {};          /* the live members, by name */
  var mode = qs.get('mode') === 'prim' ? 'prim' : 'kit';
  var MODE_NOTE = '';

  function clearGroup() {
    while (castGroup.children.length) castGroup.remove(castGroup.children[0]);
  }

  function buildCast() {
    clearGroup();
    M = {};
    MODE_NOTE = '';
    if (mode === 'kit' && HAS_KITS) {
      M.striker = kitChampion(PAL.striker, { x: -3.6, z: 0.4, ry: Math.PI / 2, weapon: 'sword', scale: 1.0 });
      M.target = kitChampion(PAL.target, { x: 0.35, z: 0.4, ry: -Math.PI / 2, weapon: 'spear', shield: true, scale: 1.0 });
      M.mount = kitHorse(PAL.horse, true, { x: -8.5, z: -2.6, ry: 0, fp: 0.31 });
      M.rider = kitChampion(PAL.rider, { x: 0, y: 0, z: 0, ry: 0, weapon: 'spear', shield: true, scale: 0.9 });
      M.rider.group.position.set(-0.05, 1.52, 0);
      M.rider.group.rotation.y = Math.PI / 2;
      M.mount.group.add(M.rider.group);
      M.squad = kitHorse(PAL.horseDark, false, { x: -4.6, z: 3.0, ry: -2.6, fp: 0.62 });
      gait(M.squad, 0, 0);
      M.camel = kitCamel(PAL.camel, { x: 2.2, z: -6.0, ry: -0.45 });
      M.pack = kitMesh('camel.squad', { hide: PAL.camel.hide, pack: PAL.camel.pack, tack: PAL.camel.tack });
      var packG = new V.Group();
      packG.add(M.pack);
      packG.position.set(5.4, heightAt(5.4, -7.2), -7.2);
      packG.rotation.y = 0.35;
      castGroup.add(packG);
      M.packG = packG;
    } else {
      if (mode === 'kit') MODE_NOTE = 'no kits — primitives';
      M.striker = primChampion(PAL.striker, { x: -3.6, z: 0.4, ry: Math.PI / 2, weapon: 'sword', scale: 1.0 });
      M.target = primChampion(PAL.target, { x: 0.35, z: 0.4, ry: -Math.PI / 2, weapon: 'spear', shield: true, scale: 1.0 });
      var cav = ENGINE.cavalry.build(props, castF, { n: 1, cols: 1, dark: false, scene: scene });
      cav.group.position.set(-8.5, 0, -2.6);
      scene.remove(cav.group);
      castGroup.add(cav.group);
      M.mount = cav;
      M.squad = props.horse(-4.6, 3.0, -2.6, true);
      scene.remove(M.squad);
      castGroup.add(M.squad);
      M.camel = props.camel(2.2, -6.0, -0.45);
      scene.remove(M.camel);
      castGroup.add(M.camel);
      M.pack = null;
    }
    M.targetHolder = new V.Group();
    scene.add(M.targetHolder);
    M.targetHolder.position.copy(M.target.group.position);
    scene.remove(M.target.group);
    M.targetHolder.add(M.target.group);
    M.target.group.position.set(0, 0, 0);
  }

  /* ------------------------------------------------------------ the beat */
  var T = { end: 6.0, walk: 2.45, halt: 2.85, raise0: 2.55, strike0: 2.95,
    impact: 2.98, cut: 3.30, stump: 3.44, step0: 3.55, step1: 4.05, oneArm: 4.1,
    kneel0: 3.55, kneel1: 4.35, feed: 4.55 };
  var STRIKER = { x0: -3.6, x1: -0.42 };
  var MOUNT = { x0: -8.5, x1: -2.6 };

  function clamp01(v) { return Math.max(0, Math.min(1, v)); }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  function seek(t) {
    if (!M.striker) return;
    t = Math.max(0, Math.min(T.end, t));

    /* the striker: a measured advance, then the raise and the fall of the sword */
    var adv = easeOut(clamp01(t / T.walk));
    var sx = lerp(STRIKER.x0, STRIKER.x1, adv);
    var walking = t < T.walk;
    M.striker.group.position.set(sx, walking ? Math.abs(Math.sin(t * 6.4)) * 0.028 : 0, 0.4);
    if (t < T.raise0) {
      M.striker.armR.rotation.set(-0.35 - 0.25 * Math.sin(t * 6.4), 0, 0);
      M.striker.armL.rotation.set(-0.35 + 0.25 * Math.sin(t * 6.4), 0, 0);
    } else if (t < T.strike0) {
      /* the Badr strike's own sweep: the arm falls through to the horizontal */
      var r = clamp01((t - T.raise0) / (T.strike0 - T.raise0));
      M.striker.armR.rotation.set(lerp(-0.35, -1.7, r * r), 0, 0);
      M.striker.armL.rotation.set(-0.35, 0, 0.2 * r);
    } else {
      var rec2 = easeOut(clamp01((t - T.strike0) / 0.55));
      M.striker.armR.rotation.set(lerp(-1.7, -0.35, rec2), 0, 0);
      M.striker.armL.rotation.set(-0.35, 0, 0.2 - 0.2 * rec2);
    }

    /* the target: stands, takes the cut, reels */
    var recoil = clamp01((t - T.impact) / 0.55);
    var ebb = Math.exp(-clamp01(t - T.impact) * 3.2);
    M.targetHolder.position.set(0.35 + recoil * 0.34, 0, 0.4);
    M.targetHolder.rotation.z = -0.13 * ebb;
    M.targetHolder.rotation.y = 0.07 * ebb * Math.sin((t - T.impact) * 9);
    if (t < T.impact) {
      M.target.armR.rotation.set(-0.35, 0, 0);
      M.target.armL.rotation.set(-0.2, 0, 0.25);
    } else {
      M.target.armL.rotation.set(-0.2 - 0.9 * ebb, 0, 0.55 * ebb);
    }

    /* the severed arm: the sword arm hangs, then drops; the stump is exposed
       and the leg steps onto it — the Badr vignette's handles, unchanged.
       Every branch poses from t alone, so seeking backwards undoes the cut. */
    var cut = clamp01((t - T.cut) / 0.14);
    var step = clamp01((t - T.step0) / (T.step1 - T.step0));
    M.target.stump.visible = cut > 0 && t >= T.stump;
    if (cut > 0) {
      M.target.armR.position.set(0.2, 0.12 + (1 - cut) * 0.9, 0.22 - 0.06 * step);
      M.target.armR.scale.setScalar(0.85 + 0.15 * (1 - cut));
      M.target.armR.rotation.set(Math.PI / 2 * cut, 0, 0.3);
      if (M.target.weaponR) M.target.weaponR.visible = false;
    } else {
      M.target.armR.position.set(0, 0, 0);
      M.target.armR.scale.setScalar(1);
      if (M.target.weaponR) M.target.weaponR.visible = true;
    }
    M.target.stepLeg.visible = step > 0;
    M.target.stepLeg.rotation.x = -0.62 * step;
    if (t >= T.oneArm) {
      var guard = 0.5 + 0.5 * Math.sin((t - T.oneArm) * Math.PI * 3.2);
      M.target.armL.rotation.set(-0.6 - 0.4 * guard, 0, 0.2);
    }

    /* the mount: a short gallop up the lane, then the halt — the kit horse
       through the same structure cavalry.update drives; the primitive mount
       through cavalry.update itself */
    if (M.mount) {
      var mv = easeOut(clamp01(t / T.walk));
      var mx = lerp(MOUNT.x0, MOUNT.x1, mv);
      var sp = t < T.walk ? 0.85 : lerp(0.85, 0, clamp01((t - T.walk) / (T.halt - T.walk)));
      if (M.mount.legs && M.mount.hips) {
        var cyc = t * 9.0;
        var bob = Math.abs(Math.cos(cyc + 0.5)) * (0.012 + 0.075 * sp);
        var g = M.mount.group;
        g.position.set(mx, heightAt(mx, -2.6) + bob, -2.6);
        g.rotation.set(Math.sin(cyc + 2.4) * (0.012 + 0.042 * sp), 0, Math.sin(cyc) * 0.016 * sp);
        gait(M.mount, cyc, 0.07 + 0.3 * sp);
        /* the rider: seated, spear couched; he rides the mount's bob */
        if (M.rider) {
          M.rider.armR.rotation.set(-0.3, 0, -0.2);
          M.rider.armL.rotation.set(-0.5, 0, 0.3);
        }
      } else {
        ENGINE.cavalry.update(M.mount, mx, -2.6, 0, sp, t * 4.5, heightAt, 0);
      }
    }

    /* the she-camel: kneels through the beat, then dips to feed — the Hijrah's
       approved kneel (the rig drops, the fore knees land forward, the hocks
       lie back, the cannon folds under) on the kit's procedural legs */
    if (M.camel && M.camel.legs) {
      var kn = clamp01((t - T.kneel0) / (T.kneel1 - T.kneel0));
      M.camel.rig.position.y = -0.92 * kn;
      for (var li = 0; li < M.camel.legs.length; li++) {
        var L = M.camel.legs[li];
        if (L.front) {
          L.hip.rotation.x = -0.96 * kn;
          L.knee.rotation.x = 2.42 * kn;
        } else {
          L.hip.rotation.x = 0.9 * kn;
          L.knee.rotation.x = -2.43 * kn;
        }
      }
      var fd = clamp01((t - T.feed) / 0.9);
      M.camel.neck.rotation.z = -1.05 * fd;
      M.camel.neck.rotation.x = 0.05 * fd;
    }

    /* camera: one shot per distance, a slow push across the beat */
    camPush(t);
    renderer.render(scene, camera);
  }

  /* ------------------------------------------------------------- camera */
  var dist = qs.get('dist') || 'hero';
  var DIST = {
    hero: { r: 3.9, h: 1.5, az: 0.72, fov: 33, look: [0, 0.98, 0.35] },
    squad: { r: 14.0, h: 4.6, az: 0.68, fov: 36, look: [-0.4, 1.1, 0.2] },
    mass: { r: 36.0, h: 10.0, az: 0.65, fov: 38, look: [-1.0, 1.2, 0] }
  };
  var camOverride = null;   /* [px, py, pz, lx, ly, lz] — a lab camera */
  function camPush(t) {
    if (camOverride) {
      camera.position.set(camOverride[0], camOverride[1], camOverride[2]);
      camera.fov = 33;
      camera.updateProjectionMatrix();
      camera.lookAt(camOverride[3], camOverride[4], camOverride[5]);
      sky.position.copy(camera.position);
      return;
    }
    var d = DIST[dist] || DIST.hero;
    var u = t / T.end;
    var portrait = camera.aspect < 0.85;
    var r = d.r * (1 - 0.06 * u) * (portrait ? 1.3 : 1);
    var h = d.h * (portrait ? 1.18 : 1);
    var az = d.az;
    camera.position.set(
      d.look[0] + Math.sin(az) * r,
      h,
      d.look[2] + Math.cos(az) * r);
    camera.fov = d.fov + (portrait ? 5 : 0);
    camera.updateProjectionMatrix();
    camera.lookAt(d.look[0], d.look[1], d.look[2]);
    sky.position.copy(camera.position);
  }

  /* ------------------------------------------------------------ playback */
  var wallClock = new V.Clock(false);
  var playing = !CAP;
  var tNow = parseFloat(qs.get('t') || '0');
  var statusEl = document.getElementById('status');

  function loop() {
    requestAnimationFrame(loop);
    if (!M.striker) return;
    if (playing) {
      tNow += wallClock.getDelta();
      if (tNow > T.end) tNow = 0;
      seek(tNow);
      statusEl.textContent = status();
    }
  }

  function status() {
    var inf = info();
    return (mode === 'kit' && HAS_KITS ? 'kits' : 'primitives') + (MODE_NOTE ? ' · ' + MODE_NOTE : '') +
      '\n' + dist + ' · t ' + tNow.toFixed(2) + ' / ' + T.end.toFixed(1) +
      '\n' + inf.calls + ' calls · ' + (inf.tris / 1000).toFixed(0) + 'k tris';
  }
  function info() {
    renderer.render(scene, camera);
    return { calls: renderer.info.render.calls, tris: renderer.info.render.triangles };
  }

  /* -------------------------------------------------------------- chrome */
  var chips = document.getElementById('chips');
  function paintChips() {
    Array.prototype.forEach.call(chips.querySelectorAll('button'), function (b) {
      b.classList.toggle('on',
        (b.dataset.dist && b.dataset.dist === dist) ||
        (b.dataset.mode && b.dataset.mode === mode));
    });
  }
  chips.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.dist) setDistance(b.dataset.dist);
    if (b.dataset.mode) setMode(b.dataset.mode);
  });
  addEventListener('keydown', function (e) {
    if (e.key === '1') setDistance('hero');
    else if (e.key === '2') setDistance('squad');
    else if (e.key === '3') setDistance('mass');
    else if (e.key === 'k') setMode('kit');
    else if (e.key === 'p') setMode('prim');
    else if (e.key === ' ') { e.preventDefault(); if (playing) pause(); else play(); }
  });

  function setMode(m) {
    if (m === mode) return;
    mode = m;
    buildCast();
    seek(tNow);
    paintChips();
    statusEl.textContent = status();
  }
  function setDistance(d) {
    dist = d;
    seek(tNow);
    paintChips();
    statusEl.textContent = status();
  }
  function play() { playing = true; wallClock.start(); }
  function pause() { playing = false; }

  if (CAP) {
    chips.style.display = 'none';
    document.querySelector('.cap-body').style.display = 'none';
  }

  addEventListener('resize', function () {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
    seek(tNow);
  });

  /* ----------------------------------------------------------------- api */
  var CAST = window.CAST = {
    seek: function (t) { tNow = Math.max(0, Math.min(T.end, t)); seek(tNow); statusEl.textContent = status(); return true; },
    play: play,
    pause: pause,
    ready: function () { return !!M.striker; },
    duration: function () { return T.end; },
    info: info,
    mode: function () { return mode; },
    setMode: setMode,
    members: function () { return M; },
    setCam: function (p, l) { camOverride = p && l ? [p[0], p[1], p[2], l[0], l[1], l[2]] : null; seek(tNow); },
    distance: function () { return dist; },
    setDistance: setDistance,
    state: function () {
      return {
        t: +tNow.toFixed(3), mode: mode, dist: dist,
        striker: { x: +M.striker.group.position.x.toFixed(3), armR: +M.striker.armR.rotation.x.toFixed(3) },
        target: { stump: M.target.stump.visible, stepLeg: M.target.stepLeg.visible, stepRx: +M.target.stepLeg.rotation.x.toFixed(3) },
        camel: M.camel && M.camel.rig
          ? { drop: +M.camel.rig.position.y.toFixed(3), neckZ: +M.camel.neck.rotation.z.toFixed(3) }
          : null,
        mount: M.mount ? { x: +M.mount.group.position.x.toFixed(3) } : null
      };
    }
  };

  /* --------------------------------------------------------------- boot */
  buildCast();
  paintChips();
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  seek(tNow);
  statusEl.textContent = status();
  loop();
})();
