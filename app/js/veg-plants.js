/* Private combined vegetation candidate v2c2: veg2c plants plus a Mu'tah olive
   builder reusing the acacia geometry at the live olive-grove positions.
   The veg2b scrub/reeds/acacia geometry below is unchanged.
   carried forward unchanged so the 5.6 palm builder can be staged with it.
   Geometry and placement behavior are identical to veg2b-plants.js. */
/* scrub, reeds and acacia as plants.
   Replaces only the live cone-stub scrub, cone reeds and mushroom acacia for
   staged comparison. Every leaf, blade and twig is baked into one shared
   geometry per kind/variant and stamped through InstancedMesh: no per-leaf
   mesh, no material per plant, no motion and no per-leaf draw call. The live
   placements, counts, rotations and scales are preserved; the only transform
   change is the seated root y so the lowest vertex actually meets the sampled
   ground. The public engine and scene modules are untouched. */
(function () {
  'use strict';
  var V = THREE.Vector3;
  var H = function (x, y) { return ENGINE.util.hash2(x, y); };
  var TAU = Math.PI * 2;
  var COL = {
    twig: new THREE.Color(0x5c4d38),
    twigDark: new THREE.Color(0x493d2c),
    scrubA: new THREE.Color(0x7b774b),
    scrubB: new THREE.Color(0x858153),
    scrubC: new THREE.Color(0x6d6b44),
    scrubDry: new THREE.Color(0x8a7b50),
    reedStem: new THREE.Color(0x686d43),
    reedBlade: new THREE.Color(0x747d4b),
    reedBladeL: new THREE.Color(0x858d57),
    reedBladeD: new THREE.Color(0x5f6a40),
    reedHead: new THREE.Color(0x7c6c46),
    acaciaTrunk: new THREE.Color(0x574935),
    acaciaBranch: new THREE.Color(0x615039),
    acaciaLeaf: new THREE.Color(0x818d55),
    acaciaLeafL: new THREE.Color(0x97a363),
    acaciaLeafD: new THREE.Color(0x697644)
  };

  /* one non-indexed bag per shared geometry; flat-shaded, vertex-coloured */
  function Bag() { this.pos = []; this.col = []; }
  Bag.prototype.tri = function (a, b, c, color) {
    this.pos.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
    for (var i = 0; i < 3; i++) this.col.push(color.r, color.g, color.b);
  };
  Bag.prototype.quad = function (a, b, c, d, color) {
    this.tri(a, b, c, color); this.tri(a, c, d, color);
  };
  /* tapered closed tube along a polyline; 3 or 4 sides keep the faceting */
  Bag.prototype.tube = function (points, radii, sides, color, capStart, capEnd) {
    var rings = [], i, j, t, ref, ax, bx, ring, ang;
    for (i = 0; i < points.length; i++) {
      var p0 = points[Math.max(0, i - 1)], p1 = points[Math.min(points.length - 1, i + 1)];
      t = new V().subVectors(p1, p0);
      if (t.lengthSq() < 1e-10) t.set(0, 1, 0);
      t.normalize();
      ref = Math.abs(t.y) > 0.92 ? new V(1, 0, 0) : new V(0, 1, 0);
      ax = new V().crossVectors(t, ref).normalize();
      bx = new V().crossVectors(ax, t).normalize();
      ring = [];
      for (j = 0; j < sides; j++) {
        ang = (j / sides) * TAU;
        ring.push(points[i].clone()
          .addScaledVector(ax, Math.cos(ang) * radii[i])
          .addScaledVector(bx, Math.sin(ang) * radii[i]));
      }
      rings.push(ring);
    }
    for (i = 0; i < rings.length - 1; i++) {
      for (j = 0; j < sides; j++) {
        var j2 = (j + 1) % sides;
        this.quad(rings[i][j], rings[i + 1][j], rings[i + 1][j2], rings[i][j2], color);
      }
    }
    if (capStart) {
      for (j = 1; j < sides - 1; j++) this.tri(rings[0][0], rings[0][j], rings[0][j + 1], color);
    }
    if (capEnd) {
      var last = rings.length - 1;
      for (j = 1; j < sides - 1; j++) this.tri(rings[last][0], rings[last][j + 1], rings[last][j], color);
    }
  };
  Bag.prototype.geometry = function (role) {
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.computeVertexNormals();
    g.computeBoundingBox();
    g.computeBoundingSphere();
    g.userData.role = role;
    return g;
  };
  function rnd() { return window.SCENE_CRAFT_RANDOM ? SCENE_CRAFT_RANDOM() : Math.random(); }
  function lerp(a, b, t) { return new V(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, a.z + (b.z - a.z) * t); }
  /* a narrow pointed leaf: base, direction, length, half-width, vertical rise */
  function blade(B, at, az, len, halfW, rise, color) {
    var dx = Math.cos(az), dz = Math.sin(az);
    var sx = -dz * halfW, sz = dx * halfW;
    var mid = new V(at.x + dx * len * 0.42, at.y + rise * 0.55, at.z + dz * len * 0.42);
    var tip = new V(at.x + dx * len * 0.62, at.y + rise, at.z + dz * len * 0.62);
    B.quad(at,
      new V(mid.x + sx, mid.y, mid.z + sz),
      tip,
      new V(mid.x - sx, mid.y, mid.z - sz), color);
  }
  /* one compound acacia leaf: a short rachis with paired narrow leaflets */
  function pinnate(B, origin, az, len, color, pairs) {
    pairs = pairs || 4;
    var dx = Math.cos(az), dz = Math.sin(az);
    var end = new V(origin.x + dx * len, origin.y + len * 0.06, origin.z + dz * len);
    B.tube([origin, end], [0.0035, 0.0018], 2, COL.acaciaBranch);
    var i, t, p, leafLen, la, sgn;
    for (i = 0; i < pairs; i++) {
      t = (i + 0.6) / (pairs + 0.6);
      p = lerp(origin, end, t);
      leafLen = len * (0.62 - t * 0.24);
      for (sgn = -1; sgn <= 1; sgn += 2) {
        la = az + sgn * (1.04 - t * 0.22);
        blade(B, p, la, leafLen, 0.0100 + (1 - t) * 0.0035, 0.004 + H(i, pairs + 7) * 0.007,
          (i % 3 === 0) ? color.light : color.base);
      }
    }
    blade(B, end, az, len * 0.52, 0.008, 0.008, color.light);
  }
  /* a broad phyllode/pad under the pinnate detail: the canopy needs leaf area,
     not only fine leaflets, to read as a flat-topped tree at field distance */
  function pad(B, at, az, len, halfW, rise, color) {
    blade(B, at, az, len, halfW, rise, color);
    /* the second leaf of the pair tilts up, so the crown still carries leaf
       area when it is seen from below at eye level */
    blade(B, at, az + 0.55, len * 0.78, halfW * 0.70, rise * 0.90 + 0.08, color);
  }
  /* a hop of compound leaves and broad pads at one spray point */
  function spray(B, at, az, len, color, fronds) {
    var k;
    for (k = 0; k < fronds; k++) {
      pinnate(B, at, az + (k - (fronds - 1) / 2) * 0.82, len * (0.88 + 0.12 * (k % 2)), color, 3 + (k % 2));
    }
    for (k = 0; k < 8; k++) {
      pad(B, at, az + k * (TAU / 8) + 0.19, len * (1.12 + 0.12 * (k % 2)),
        0.064 + 0.011 * (k % 2), 0.024 + 0.020 * (k % 3),
        k % 3 === 1 ? color.light : color.base);
    }
  }

  /* ------------------------------------------------------------------ scrub
     A low woody desert shrub: a rooted crown, five or six thin outward stems,
     two forks per stem and small dry leaves on every tip. The live field
     stamped one 4-sided cone 0.46 m high; this keeps the same instance count,
     XZ, yaw and scale but reads as a twiggy plant at close range. */
  function scrubGeo(variant) {
    var B = new Bag(), s, k, j;
    var stems = variant ? 6 : 5;
    B.tube([new V(0, -0.012, 0), new V(0, 0.065, 0)], [0.038, 0.030], 4, COL.twigDark, true, false);
    for (s = 0; s < stems; s++) {
      var a = (s / stems) * TAU + (variant ? 0.42 : 0.14) + (H(s, 11 + variant) - 0.5) * 0.55;
      var lean = 0.08 + H(s, 13 + variant) * 0.10;
      var h = 0.16 + H(s, 15 + variant) * 0.10;
      var base = new V(Math.cos(a) * 0.026, 0.010, Math.sin(a) * 0.026);
      var mid = new V(Math.cos(a) * lean * 0.50, h * 0.55, Math.sin(a) * lean * 0.50);
      var tip = new V(Math.cos(a) * lean, h, Math.sin(a) * lean);
      B.tube([base, mid, tip], [0.013, 0.008, 0.0035], 3, variant ? COL.twig : COL.twigDark);
      /* two forking twigs, each ending in a tiny leaf tuft */
      for (k = 0; k < 2; k++) {
        var fa = a + (k ? 0.92 : -0.86) + (H(s * 3 + k, 17 + variant) - 0.5) * 0.7;
        var fl = 0.07 + H(s * 3 + k, 19 + variant) * 0.07;
        var ft = new V(tip.x + Math.cos(fa) * fl, h + 0.015 + H(s * 3 + k, 21 + variant) * 0.055,
          tip.z + Math.sin(fa) * fl);
        B.tube([lerp(tip, mid, 0.18), ft], [0.0048, 0.0024], 3, COL.twig);
        scrubTuft(B, ft, fa, variant, s * 7 + k * 3, 4);
      }
      scrubTuft(B, tip, a + 0.25, variant, s * 7 + 5, 5);
      scrubTuft(B, mid, a - 0.55 + (H(s, 23) - 0.5) * 0.7, variant, s * 7 + 6, 3);
    }
    /* a few dry seed stalks make the variant read as a different shrub */
    if (variant) {
      for (j = 0; j < 3; j++) {
        var da = j / 3 * TAU + 0.7;
        var top = new V(Math.cos(da) * (0.10 + H(j, 27) * 0.08), 0.34 + H(j, 29) * 0.10,
          Math.sin(da) * (0.10 + H(j, 31) * 0.08));
        B.tube([new V(Math.cos(da) * 0.02, 0.02, Math.sin(da) * 0.02), top], [0.004, 0.0015], 3, COL.scrubDry);
        blade(B, top, da, 0.035, 0.005, 0.025, COL.scrubC);
      }
    }
    var g = B.geometry('scrub');
    return g;
  }
  function scrubTuft(B, at, az, variant, seed, n) {
    var j;
    n = n || 5;
    for (j = 0; j < n; j++) {
      var rel = n === 1 ? 0 : (j - (n - 1) / 2) * 0.75;
      var la = az + rel + (H(seed + j, 33 + variant) - 0.5) * 0.4;
      var ll = 0.055 + H(seed + j, 35 + variant) * 0.035;
      var c = (j === n - 1) ? COL.scrubDry : ((j % 2) ? (variant ? COL.scrubB : COL.scrubA) : COL.scrubC);
      blade(B, at, la, ll, 0.012 + (j % 2) * 0.004,
        0.016 + H(seed + j, 37 + variant) * 0.024, c);
    }
  }

  /* ------------------------------------------------------------------ reeds
     A rooted clump: eight fine stems, three narrow upright blades on each and
     a small seed head on the first three. The live builder made one thin cone
     mesh per reed (26 meshes, 26 materials); this is one shared geometry
     instanced at the same 26 ring positions. */
  function reedGeo() {
    var B = new Bag(), s, k;
    for (s = 0; s < 8; s++) {
      var a = (s / 8) * TAU + 0.24 + (H(s, 41) - 0.5) * 0.38;
      var lean = 0.05 + H(s, 43) * 0.075;
      var h = 0.86 + H(s, 45) * 0.22;
      var base = new V(Math.cos(a) * 0.036, 0.0, Math.sin(a) * 0.036);
      var mid = new V(Math.cos(a) * (0.036 + lean * 0.55), h * 0.55, Math.sin(a) * (0.036 + lean * 0.55));
      var tip = new V(Math.cos(a) * (0.036 + lean), h, Math.sin(a) * (0.036 + lean));
      B.tube([base, mid, tip], [0.0105, 0.0065, 0.0026], 3, COL.reedStem, true, false);
      for (k = 0; k < 3; k++) {
        var ba = a + (k - 1) * 0.95 + (H(s * 3 + k, 47) - 0.5) * 0.45;
        var at = lerp(base, tip, 0.34 + k * 0.18);
        var len = 0.23 + H(s * 3 + k, 49) * 0.13;
        var rise = 0.15 + H(s * 3 + k, 51) * 0.13;
        var c = k === 1 ? COL.reedBladeL : (k === 2 ? COL.reedBladeD : COL.reedBlade);
        blade(B, at, ba, len, 0.0068 + (k % 2) * 0.0016, rise, c);
      }
      if (s < 3) {
        var head = new V(tip.x + Math.cos(a) * 0.018, h + 0.12 + H(s, 53) * 0.05,
          tip.z + Math.sin(a) * 0.018);
        B.tube([tip, head], [0.010, 0.0035], 4, COL.reedHead, false, true);
      }
    }
    /* basal blades arch out of the clump and hide the stem feet */
    for (s = 0; s < 5; s++) {
      var ra = (s / 5) * TAU + 0.5;
      blade(B, new V(Math.cos(ra) * 0.025, 0.008, Math.sin(ra) * 0.025), ra,
        0.28 + H(s, 57) * 0.10, 0.0065, 0.24 + H(s, 59) * 0.10,
        s % 2 ? COL.reedBladeD : COL.reedBlade);
    }
    var g = B.geometry('reeds');
    return g;
  }

  /* ----------------------------------------------------------------- acacia
     Flat-topped thorn tree: a flared, rooted trunk, a short trunk to a clean
     fork, three limbs and paired pinnate leaves along every branch. Built at
     s = 1 in metres; the instance scale is the live scale. */
  function acaciaGeo(variant) {
    var B = new Bag(), s, k, j;
    var lx = (H(7, variant + 1.3) - 0.5) * 0.22;
    var fork = new V(lx, 1.70, 0.06);
    /* rooted base: identical to the rejected veg2 acacia so the seat drop and
       every instance matrix stay put. Only the crown above the fork changes. */
    for (s = 0; s < 5; s++) {
      var ra = s / 5 * TAU + 0.35 + variant * 0.28;
      var rr = 0.20 + H(s, variant + 3) * 0.06;
      B.tube([new V(Math.cos(ra) * rr, 0, Math.sin(ra) * rr),
        new V(Math.cos(ra) * 0.085, 0.22, Math.sin(ra) * 0.085)],
      [0.032, 0.048], 4, COL.acaciaTrunk, true, false);
    }
    B.tube([new V(0, -0.02, 0), new V(lx * 0.25, 0.58, 0.02),
      new V(lx * 0.72, 1.18, 0.05), fork],
    [0.135, 0.100, 0.076, 0.055], 5, COL.acaciaTrunk, true, false);

    /* five unequal limbs, not a symmetrical Y: each has its own reach,
       height and twig spread, so the crown silhouette is irregular */
    var limbs = 5;
    for (s = 0; s < limbs; s++) {
      var la = (s / limbs) * TAU + 0.11 + variant * 0.27 + (H(s, variant + 31) - 0.5) * 0.22;
      var reach = 0.95 + H(s, variant + 33) * 0.78;
      var cy = 2.04 + H(s, variant + 35) * 0.38 + (s === 1 ? -0.10 : 0) + (s === 3 ? 0.08 : 0);
      var end = new V(lx + Math.cos(la) * reach, cy, 0.06 + Math.sin(la) * reach);
      var mid = new V(lx + Math.cos(la) * reach * 0.46, cy - 0.16, 0.06 + Math.sin(la) * reach * 0.46);
      B.tube([fork, mid, end], [0.048, 0.030, 0.013], 3, COL.acaciaBranch);
      /* three unequal twigs per limb, each ending in a spray */
      for (k = 0; k < 3; k++) {
        var ba = la + (k - 1) * 0.58 + (H(s * 5 + k, variant + 37) - 0.5) * 0.40;
        var bl = reach * (0.30 + H(s * 5 + k, variant + 39) * 0.22);
        var bp = lerp(fork, end, 0.48 + k * 0.16);
        var by = cy + (k === 0 ? -0.10 : (k === 2 ? 0.14 : 0.02)) + (H(s * 5 + k, variant + 41) - 0.5) * 0.10;
        var bt = new V(bp.x + Math.cos(ba) * bl, by, bp.z + Math.sin(ba) * bl);
        B.tube([bp, bt], [0.018, 0.008], 3, COL.acaciaBranch);
        spray(B, bt, ba, 0.34 + H(s * 5 + k, variant + 43) * 0.12, leafColor(s + k, variant), 3);
      }
      /* four sprays along the limb at different heights and sides */
      for (j = 0; j < 4; j++) {
        var t = 0.32 + j * 0.19;
        var p = lerp(fork, end, t);
        var side = (j % 2 ? 1 : -1) * (0.18 + H(s * 3 + j, variant + 45) * 0.18);
        var sy = p.y + (j === 0 ? -0.12 : (j === 3 ? 0.12 : 0.04)) + (H(s * 3 + j, variant + 47) - 0.5) * 0.08;
        var sp = new V(p.x - Math.sin(la) * side, sy, p.z + Math.cos(la) * side);
        spray(B, sp, la + (j % 2 ? 0.38 : -0.34), 0.36 + H(s * 3 + j, variant + 49) * 0.12,
          leafColor(s + j, variant), 3);
      }
      spray(B, end, la, 0.40 + H(s, variant + 51) * 0.10, leafColor(s, variant), 3);
    }
    /* four crown sprays at different heights close the top without a flat disc */
    for (k = 0; k < 4; k++) {
      var ca = k / 4 * TAU + 0.40 + variant * 0.20;
      var cr = 0.22 + H(k, variant + 53) * 0.36;
      var ccy = 2.32 + (k === 1 ? 0.16 : (k === 2 ? -0.08 : 0.04)) + H(k, variant + 55) * 0.12;
      var cp = new V(lx + Math.cos(ca) * cr, ccy, 0.06 + Math.sin(ca) * cr);
      spray(B, cp, ca, 0.38 + H(k, variant + 57) * 0.10, leafColor(k + 3, variant), 3);
    }
    var g = B.geometry('acacia');
    return g;
  }
  /* Mu'tah olive groves rebuilt on the acacia builder: identical deterministic
     positions, scales and yaw to the live oliveGrove; visual form only, no
     species claim. Seated by the same lowest-vertex routine as the acacia. */
  function oliveGrove(ctx, heightAt, x0, z0, w, d, n, seed) {
    var dm = new THREE.Object3D(), i;
    for (i = 0; i < n; i++) {
      var hx = Math.abs(Math.sin((i + seed) * 12.9898) * 43758.5453) % 1;
      var hz = Math.abs(Math.sin((i + seed) * 78.233) * 19341.17) % 1;
      var hs = Math.abs(Math.sin((i + seed) * 3.7) * 811) % 1;
      var px = x0 + hx * w, pz = z0 + hz * d;
      var sc = 0.9 + hs * 0.6;
      var variant = hs < 0.5 ? 0 : 1;
      var rec = batch(ctx, 'olive', variant);
      dm.position.set(px, heightAt(px, pz), pz);
      dm.rotation.set(0, hs * 6.28, (hx - 0.5) * 0.1);
      dm.scale.setScalar(sc * 1.15);
      stamp(rec, dm, heightAt, 'olive-base');
      tint(rec, rec.count - 1, variant);
      placements.olive.push({ i: i, x: +px.toFixed(4), z: +pz.toFixed(4), sc: +sc.toFixed(4), variant: variant, ry: +(hs * 6.28).toFixed(4) });
    }
    var m = byScene.get(ctx.scene);
    return m && m.olive0 ? m.olive0.mesh : (m && m.olive1 ? m.olive1.mesh : null);
  }
  /* lite spray for the olive canopy: the same pinnate/pad language at a
     quarter of the acacia spray count, sized for grove distances */
  function sprayLite(B, at, az, len, color) {
    var k;
    for (k = 0; k < 2; k++) {
      pinnate(B, at, az + (k - 0.5) * 0.9, len * (0.9 + 0.1 * (k % 2)), color, 3);
    }
    for (k = 0; k < 7; k++) {
      pad(B, at, az + k * (TAU / 7) + 0.2, len * (1.1 + 0.1 * (k % 2)),
        0.07 + 0.01 * (k % 2), 0.045 + 0.02 * (k % 3),
        k % 2 ? color.light : color.base);
    }
  }
  /* olive canopy: rooted trunk and fork identical to the acacia, three limbs
     with lite sprays. Visual form only. */
  function oliveGeo(variant) {
    var B = new Bag(), s, k, j;
    var lx = (H(7, variant + 1.3) - 0.5) * 0.22;
    var fork = new V(lx, 1.70, 0.06);
    for (s = 0; s < 5; s++) {
      var ra = s / 5 * TAU + 0.35 + variant * 0.28;
      var rr = 0.20 + H(s, variant + 3) * 0.06;
      B.tube([new V(Math.cos(ra) * rr, 0, Math.sin(ra) * rr),
        new V(Math.cos(ra) * 0.085, 0.22, Math.sin(ra) * 0.085)],
      [0.032, 0.048], 4, COL.acaciaTrunk, true, false);
    }
    B.tube([new V(0, -0.02, 0), new V(lx * 0.25, 0.58, 0.02),
      new V(lx * 0.72, 1.18, 0.05), fork],
    [0.135, 0.100, 0.076, 0.055], 5, COL.acaciaTrunk, true, false);
    var limbs = 5;
    for (s = 0; s < limbs; s++) {
      var la = (s / limbs) * TAU + 0.3 + variant * 0.4 + (H(s, variant + 71) - 0.5) * 0.3;
      var reach = 0.95 + H(s, variant + 73) * 0.5;
      var cy = 2.05 + H(s, variant + 75) * 0.3;
      var end = new V(lx + Math.cos(la) * reach, cy, 0.06 + Math.sin(la) * reach);
      var mid = new V(lx + Math.cos(la) * reach * 0.46, cy - 0.14, 0.06 + Math.sin(la) * reach * 0.46);
      B.tube([fork, mid, end], [0.048, 0.030, 0.013], 3, COL.acaciaBranch);
      for (k = 0; k < 2; k++) {
        var ba = la + (k ? 0.55 : -0.5) + (H(s * 3 + k, variant + 77) - 0.5) * 0.35;
        var bl = reach * (0.32 + H(s * 3 + k, variant + 79) * 0.18);
        var bp = lerp(fork, end, 0.52 + k * 0.22);
        var bt = new V(bp.x + Math.cos(ba) * bl, cy + (k ? 0.1 : -0.06), bp.z + Math.sin(ba) * bl);
        B.tube([bp, bt], [0.018, 0.008], 3, COL.acaciaBranch);
        sprayLite(B, bt, ba, 0.34 + H(s * 3 + k, variant + 81) * 0.1, leafColor(s + k, variant));
      }
      for (j = 0; j < 2; j++) {
        var t2 = 0.4 + j * 0.32;
        var pp = lerp(fork, end, t2);
        var side = (j ? 1 : -1) * (0.16 + H(s * 2 + j, variant + 83) * 0.14);
        var sp2 = new V(pp.x - Math.sin(la) * side, pp.y + (j ? 0.1 : -0.04), pp.z + Math.cos(la) * side);
        sprayLite(B, sp2, la + (j ? 0.35 : -0.3), 0.36 + H(s * 2 + j, variant + 85) * 0.1, leafColor(s + j, variant));
      }
      sprayLite(B, end, la, 0.4 + H(s, variant + 87) * 0.08, leafColor(s, variant));
    }
    for (k = 0; k < 2; k++) {
      var ca = k ? 2.2 : 0.7;
      var cp = new V(lx + Math.cos(ca) * 0.28, 2.38 + k * 0.08, 0.06 + Math.sin(ca) * 0.28);
      sprayLite(B, cp, ca, 0.36, leafColor(k + 3, variant));
    }
    return B.geometry('olive');
  }
  function leafColor(seed, variant) {
    var pick = H(seed + variant * 5, 61);
    return { base: pick < 0.5 ? COL.acaciaLeaf : COL.acaciaLeafD, light: COL.acaciaLeafL };
  }

  var templates = {
    scrub: [scrubGeo(0), scrubGeo(1)],
    reeds: [reedGeo()],
    acacia: [acaciaGeo(0), acaciaGeo(1)]
  };
  templates.olive = [oliveGeo(0), oliveGeo(1)];
  var mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, flatShading: true });
  var batches = [], byScene = new WeakMap();
  var placements = { scrub: [], reeds: [], acacia: [], olive: [] }, contacts = [], seatErrors = [];
  var active = !!window.THREE && !!window.ENGINE;

  function batch(ctx, kind, variant) {
    var scene = ctx.scene, map = byScene.get(scene);
    if (!map) { map = {}; byScene.set(scene, map); }
    var key = kind + variant;
    if (map[key]) return map[key];
    var cap = kind === 'scrub' ? 320 : kind === 'acacia' ? 16 : kind === 'olive' ? 160 : 64;
    var mesh = new THREE.InstancedMesh(templates[kind][variant], mat, cap);
    mesh.name = 'veg2-' + kind + '-' + variant;
    mesh.userData.keep = true;
    mesh.userData.vegKind = kind;
    mesh.userData.vegVariant = variant;
    mesh.count = 0;
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    mesh.frustumCulled = false;
    /* r128 creates instanceColor at the current count on the first setColorAt,
       which would make a three-float buffer for a 320-slot batch: allocate the
       full white buffer here so every later setColorAt writes inside it */
    mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3).fill(1), 3);
    scene.add(mesh);
    var rec = { kind: kind, variant: variant, mesh: mesh, count: 0 };
    map[key] = rec; batches.push(rec);
    return rec;
  }
  /* the lowest vertex of a candidate instance against the sampled terrain:
     the support point is the actual contact, not the authored root y */
  function seat(rec, dummy, heightAt) {
    var geo = rec.mesh.geometry, p = geo.attributes.position, v = new V();
    dummy.updateMatrix();
    var min = Infinity, support = null, i;
    for (i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(dummy.matrix);
      var residual = v.y - heightAt(v.x, v.z);
      if (residual < min) { min = residual; support = v.clone(); }
    }
    dummy.position.y -= min;
    dummy.updateMatrix();
    support.y -= min;
    /* no other vertex may penetrate the sampled ground after the seat */
    var below = 0, above = 0;
    for (i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(dummy.matrix);
      var r2 = v.y - heightAt(v.x, v.z);
      if (r2 < -1e-6) below++;
      if (r2 > above) above = r2;
    }
    return { error: support.y - heightAt(support.x, support.z), support: support.toArray(), drop: min, below: below, above: above };
  }
  function stamp(rec, dummy, heightAt, name) {
    if (rec.count >= rec.mesh.instanceMatrix.count) throw new Error('veg2 instance capacity exceeded: ' + rec.kind);
    var s = seat(rec, dummy, heightAt);
    rec.mesh.setMatrixAt(rec.count, dummy.matrix);
    rec.mesh.count = rec.count + 1;
    rec.mesh.instanceMatrix.needsUpdate = true;
    rec.count++;
    contacts.push({ name: name, kind: rec.kind, variant: rec.variant, world: s.support, error: s.error, drop: s.drop, below: s.below });
    seatErrors.push(s.error);
    return s;
  }
  function tint(rec, i, k) {
    var t = 0.94 + H(i, 61) * 0.12;
    rec.mesh.setColorAt(i, new THREE.Color(t, t * (1 + (k ? 0.02 : -0.01)), t * 0.98));
    if (rec.mesh.instanceColor) rec.mesh.instanceColor.needsUpdate = true;
  }

  /* same loop, same count and same XZ/rotation/scale hash sequence as the live
     engine scrubField; only the geometry and the seated y differ */
  function scrubField(ctx, heightAt, n, seed) {
    var d = new THREE.Object3D(), i, H0 = H;
    for (i = 0; i < n; i++) {
      var a = H0(i + (seed || 0), 1) * TAU, r = 5 + Math.pow(H0(i + (seed || 0), 2), 0.6) * 52;
      var x = Math.cos(a) * r, z = Math.sin(a) * r - 3;
      var variant = H0(i + (seed || 0), 71) < 0.5 ? 0 : 1;
      var rec = batch(ctx, 'scrub', variant);
      d.position.set(x, heightAt(x, z), z);
      d.rotation.set((H0(i, 3) - 0.5) * 0.5, H0(i, 4) * 3, (H0(i, 5) - 0.5) * 0.5);
      var sc = 0.5 + H0(i, 6) * 1.1;
      d.scale.set(sc, sc * (0.7 + H0(i, 7) * 0.9), sc);
      stamp(rec, d, heightAt, 'scrub-base');
      tint(rec, rec.count - 1, variant);
      placements.scrub.push({ i: i, x: +x.toFixed(4), z: +z.toFixed(4), variant: variant, ry: +d.rotation.y.toFixed(4) });
    }
    var m = byScene.get(ctx.scene);
    return m && m.scrub0 ? m.scrub0.mesh : (m && m.scrub1 ? m.scrub1.mesh : null);
  }

  /* same ring, count and random draw order as the live reeds(): the live call
     consumed radius, height and tilt per reed, so the global stream is kept
     identical and everything placed after the reed bed cannot move */
  function reeds(ctx, heightAt, x, z, n) {
    n = n || 26;
    var rec = batch(ctx, 'reeds', 0), d = new THREE.Object3D(), i;
    for (i = 0; i < n; i++) {
      var a = (i / n) * TAU + 0.2;
      var rr = 2.0 + rnd() * 0.5;     /* live: ring radius */
      var h = 0.5 + rnd() * 0.5;      /* live: cone height */
      var tilt = (rnd() - 0.5) * 0.3; /* live: z rotation */
      var px = x + Math.cos(a) * rr, pz = z + Math.sin(a) * rr;
      d.position.set(px, heightAt(px, pz), pz);
      d.rotation.set(tilt * 0.5, a + (H(i, 73) - 0.5) * 0.5, tilt);
      d.scale.set(0.85 + H(i, 79) * 0.3, h, 0.85 + H(i, 83) * 0.3);
      stamp(rec, d, heightAt, 'reed-base');
      placements.reeds.push({ i: i, x: +px.toFixed(4), z: +pz.toFixed(4), h: +h.toFixed(4), rr: +rr.toFixed(4) });
      tint(rec, rec.count - 1, i % 2);
    }
    return rec.mesh;
  }

  /* same XZ/scale/seed as the live hijrah acaciaAt; the seed chooses one of two
     shared silhouettes and no random draw is consumed */
  function acacia(ctx, heightAt, x, z, s, seed) {
    var variant = H(seed, 87) < 0.5 ? 0 : 1;
    var rec = batch(ctx, 'acacia', variant);
    var d = new THREE.Object3D();
    d.position.set(x, heightAt(x, z), z);
    d.rotation.set(0, H(seed, 89) * TAU, 0);
    d.scale.setScalar(s);
    var seatInfo = stamp(rec, d, heightAt, 'acacia-base');
    placements.acacia.push({ x: +x.toFixed(4), z: +z.toFixed(4), s: +s.toFixed(4), seed: seed, variant: variant, ry: +(H(seed, 89) * TAU).toFixed(4) });
    tint(rec, rec.count - 1, variant);
    var handle = new THREE.Group();
    handle.position.set(x, heightAt(x, z), z);
    handle.userData.veg = 'acacia';
    return handle;
  }

  function matrixHash() {
    var h = 2166136261;
    batches.forEach(function (b) {
      var a = b.mesh.instanceMatrix.array;
      for (var i = 0; i < b.count * 16; i++) h = Math.imul(h ^ Math.round(a[i] * 1e6), 16777619);
    });
    return (h >>> 0).toString(16);
  }
  function triCount(geo) { return geo.attributes.position.count / 3; }
  function geometryReport(g) {
    var p = g.attributes.position, tris = p.count / 3, nonFinite = 0, degenerate = 0, maxEdge = 0;
    var i, ax, ay, az, bx, by, bz, cx, cy, cz, e1x, e1y, e1z, e2x, e2y, e2z, nx, ny, nz, len;
    for (i = 0; i < p.count; i += 3) {
      ax = p.getX(i); ay = p.getY(i); az = p.getZ(i);
      bx = p.getX(i + 1); by = p.getY(i + 1); bz = p.getZ(i + 1);
      cx = p.getX(i + 2); cy = p.getY(i + 2); cz = p.getZ(i + 2);
      if (![ax, ay, az, bx, by, bz, cx, cy, cz].every(Number.isFinite)) nonFinite++;
      e1x = bx - ax; e1y = by - ay; e1z = bz - az;
      e2x = cx - ax; e2y = cy - ay; e2z = cz - az;
      nx = e1y * e2z - e1z * e2y; ny = e1z * e2x - e1x * e2z; nz = e1x * e2y - e1y * e2x;
      len = Math.hypot(nx, ny, nz);
      if (len < 1e-9) degenerate++;
      maxEdge = Math.max(maxEdge, Math.hypot(bx - ax, by - ay, bz - az),
        Math.hypot(cx - bx, cy - by, cz - bz), Math.hypot(ax - cx, ay - cy, az - cz));
    }
    return {
      triangles: tris, nonFinite: nonFinite, degenerate: degenerate, maxEdge: +maxEdge.toFixed(3),
      bounds: { min: g.boundingBox.min.toArray(), max: g.boundingBox.max.toArray() }
    };
  }
  function info() {
    var fam = {};
    ['scrub', 'reeds', 'acacia', 'olive'].forEach(function (kind) {
      var live = batches.filter(function (b) { return b.kind === kind; });
      var per = templates[kind].map(triCount);
      fam[kind] = {
        instances: placements[kind].length,
        variants: templates[kind].length,
        variantCounts: live.map(function (b) { return { variant: b.variant, count: b.count }; }),
        instancedDraws: live.length,
        trianglesPerInstance: per,
        renderedTriangles: live.reduce(function (n, b) { return n + b.count * per[b.variant]; }, 0),
        materials: live.length ? 1 : 0,
        perLeafDraws: 0
      };
    });
    var errs = seatErrors.length ? seatErrors : [0];
    return {
      active: active,
      batches: batches.length,
      families: fam,
      placements: placements,
      contacts: contacts,
      contactError: { count: errs.length, min: Math.min.apply(null, errs), max: Math.max.apply(null, errs) },
      contactBelow: contacts.reduce(function (n, c) { return n + (c.below || 0); }, 0),
      geometry: Object.keys(templates).reduce(function (o, k) {
        o[k] = templates[k].map(function (g, i) { return Object.assign({ variant: i }, geometryReport(g)); });
        return o;
      }, {}),
      material: { uuid: mat.uuid, vertexColors: mat.vertexColors, side: mat.side, flatShading: mat.flatShading },
      stateHash: matrixHash(),
      static: true,
      motion: false,
      tags: batches.map(function (b) { return { name: b.mesh.name, count: b.count, kind: b.kind, variant: b.variant }; })
    };
  }
  window.VEG2C_PLANTS = {
    scrubField: scrubField, reeds: reeds, acacia: acacia, oliveGrove: oliveGrove, info: info,
    contacts: function () { return contacts; }, ready: Promise.resolve(true), _templates: templates,
    material: mat, reedGeometry: templates.reeds[0],
    seatObject: function (dummy, geo, heightAt) {
      var rec = { kind: 'seat', variant: 0, mesh: { geometry: geo } };
      return seat(rec, dummy, heightAt);
    },
    seatMatrix: function (matrix, geo, heightAt) {
      var d = new THREE.Object3D();
      matrix.decompose(d.position, d.quaternion, d.scale);
      d.updateMatrix();
      var s = seat({ kind: 'seat', variant: 0, mesh: { geometry: geo } }, d, heightAt);
      return { matrix: d.matrix, error: s.error, below: s.below, drop: s.drop };
    }
  };
}());
