/* Seerah Atlas · original mount anatomy.
 *
 * Every vertex, bone, weight and clip below is generated from project-authored
 * curves. There are no imported animals, scans, textures or primitive toy
 * assemblies. The surface language is continuous lofted skin over a quadruped
 * skeleton; hooves are placed by a terrain-contact solve after the authored
 * clip has run.
 *
 * Public API (global, no module system in the shipped app):
 *   MOUNTS.make(kind, opts) -> instance
 *   MOUNTS.pose(instance, state)
 *   MOUNTS.info(instance) / MOUNTS.meta()
 *
 * No facial details are generated: no eyes, nose, mouth or human face.
 */
(function () {
  'use strict';
  if (!window.THREE) return;
  var T = THREE;
  var MOUNTS = window.MOUNTS = { version: 'original-mount-v2' };
  var TAU = Math.PI * 2;
  var TEMPLATE = {};
  var INSTANCES = [];
  var META = {
    kind: 'generated', version: MOUNTS.version, source: 'app/js/mounts.js',
    licence: 'Original project work; no third-party asset', created: '2026-11-16'
  };

  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function hash(i) { var s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
  function color(hex) { return new T.Color(hex).convertSRGBToLinear(); }
  function v(x, y, z) { return new T.Vector3(x, y, z); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  function catmull(p0, p1, p2, p3, t) {
    var t2 = t * t, t3 = t2 * t;
    return .5 * ((2 * p1) + (-p0 + p2) * t +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
      (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
  }

  function samplePaths(keys, n) {
    var out = [], m = keys.length;
    for (var i = 0; i < n; i++) {
      var u = (i / (n - 1)) * (m - 1);
      var k = Math.min(m - 2, Math.floor(u));
      var t = u - k;
      var k0 = keys[Math.max(0, k - 1)], k1 = keys[k], k2 = keys[k + 1], k3 = keys[Math.min(m - 1, k + 2)];
      var row = [];
      for (var f = 0; f < k1.length; f++) row.push(catmull(k0[f], k1[f], k2[f], k3[f], t));
      out.push(row);
    }
    return out;
  }

  function profileAt(keys, z) {
    if (z <= keys[0][0]) return keys[0].slice();
    if (z >= keys[keys.length - 1][0]) return keys[keys.length - 1].slice();
    for (var i = 0; i < keys.length - 1; i++) {
      var a = keys[i], b = keys[i + 1];
      if (z >= a[0] && z <= b[0]) {
        var t = (z - a[0]) / Math.max(1e-6, b[0] - a[0]);
        t = t * t * (3 - 2 * t);
        var row = [];
        for (var f = 0; f < a.length; f++) row.push(lerp(a[f], b[f], t));
        return row;
      }
    }
    return keys[keys.length - 1].slice();
  }

  /* ------------------------------ surface builder */
  function Surface() {
    this.pos = []; this.col = []; this.uv = []; this.si = []; this.sw = []; this.idx = []; this.verts = 0;
  }
  Surface.prototype.vertex = function (p, c, b0, b1, w0) {
    this.pos.push(p.x, p.y, p.z);
    this.col.push(c.r, c.g, c.b);
    this.uv.push(0, 0);
    this.si.push(b0, b1 || 0, 0, 0);
    var w = w0 === undefined ? 1 : w0;
    this.sw.push(w, 1 - w, 0, 0);
    return this.verts++;
  };
  Surface.prototype.tri = function (a, b, c) { this.idx.push(a, b, c); };
  Surface.prototype.quad = function (a, b, c, d) { this.tri(a, b, c); this.tri(a, c, d); };
  Surface.prototype.geometry = function () {
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(this.col, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2));
    g.setAttribute('skinIndex', new T.Uint16BufferAttribute(this.si, 4));
    g.setAttribute('skinWeight', new T.Float32BufferAttribute(this.sw, 4));
    g.setIndex(this.idx);
    g.computeVertexNormals();
    g.computeBoundingSphere();
    return g;
  };

  /* Sections are [0,0,0, x, y, z, rx, upR, color, b0, b1, weight, downR].
     A parallel-transported frame keeps the ring from twisting along the path.
     upR / downR let the barrel carry a distinct top line and belly. */
  function framesFor(sections) {
    var frames = [], n = sections.length, prevRight = v(1, 0, 0);
    for (var i = 0; i < n; i++) {
      var a = sections[Math.max(0, i - 1)], b = sections[Math.min(n - 1, i + 1)];
      var tan = v(b[3] - a[3], b[4] - a[4], b[5] - a[5]);
      if (tan.lengthSq() < 1e-10) tan.set(0, 1, 0);
      tan.normalize();
      var right = prevRight.clone().projectOnPlane(tan);
      if (right.lengthSq() < 1e-8) {
        right = v(1, 0, 0).projectOnPlane(tan);
        if (right.lengthSq() < 1e-8) right = v(0, 0, 1).projectOnPlane(tan);
      }
      right.normalize();
      var up = new T.Vector3().crossVectors(tan, right).normalize();
      prevRight = right;
      frames.push({ c: v(sections[i][3], sections[i][4], sections[i][5]), right: right, up: up, tan: tan });
    }
    return frames;
  }

  function addLoft(s, sections, segments, cfg) {
    cfg = cfg || {};
    var frames = framesFor(sections);
    var rings = [];
    for (var i = 0; i < sections.length; i++) {
      var f = frames[i], sec = sections[i];
      var rx = sec[6], upR = sec[7];
      var downR = sec[12] === undefined ? upR : sec[12];
      var mid = (upR + downR) * .5, amp = (upR - downR) * .5;
      var ring = [];
      for (var j = 0; j < segments; j++) {
        var ang = j / segments * TAU;
        var ca = Math.cos(ang), sa = Math.sin(ang);
        var off = ca * (mid + amp * ca);
        var px = f.c.x + f.right.x * sa * rx + f.up.x * off;
        var py = f.c.y + f.right.y * sa * rx + f.up.y * off;
        var pz = f.c.z + f.right.z * sa * rx + f.up.z * off;
        var col = cfg.colorFn ? cfg.colorFn(i, j, segments) : sec[8];
        var wt = cfg.weightFn ? cfg.weightFn(i, segments) : [sec[9], sec[10], sec[11] === undefined ? 1 : sec[11]];
        ring.push(s.vertex(v(px, py, pz), col, wt[0], wt[1], wt[2] === undefined ? 1 : wt[2]));
      }
      rings.push(ring);
    }
    for (var r = 0; r < rings.length - 1; r++) {
      for (var q = 0; q < segments; q++) {
        var q2 = (q + 1) % segments;
        s.quad(rings[r][q], rings[r][q2], rings[r + 1][q2], rings[r + 1][q]);
      }
    }
    if (cfg.capStart) {
      var s0 = sections[0];
      var c0 = cfg.colorFn ? cfg.colorFn(0, 0, segments) : s0[8];
      var w0 = cfg.weightFn ? cfg.weightFn(0, segments) : [s0[9], s0[10], s0[11] === undefined ? 1 : s0[11]];
      var cc0 = s.vertex(v(s0[3], s0[4], s0[5]), c0, w0[0], w0[1], w0[2] === undefined ? 1 : w0[2]);
      for (var z0 = 0; z0 < segments; z0++) s.tri(cc0, rings[0][(z0 + 1) % segments], rings[0][z0]);
    }
    if (cfg.capEnd) {
      var sN = sections[sections.length - 1];
      var cN = cfg.colorFn ? cfg.colorFn(sections.length - 1, 0, segments) : sN[8];
      var wN = cfg.weightFn ? cfg.weightFn(sections.length - 1, segments) : [sN[9], sN[10], sN[11] === undefined ? 1 : sN[11]];
      var ccN = s.vertex(v(sN[3], sN[4], sN[5]), cN, wN[0], wN[1], wN[2] === undefined ? 1 : wN[2]);
      var ringN = rings[rings.length - 1];
      for (var zN = 0; zN < segments; zN++) s.tri(ccN, ringN[zN], ringN[(zN + 1) % segments]);
    }
    return frames;
  }

  /* ------------------------------ species
     Coordinates are metres, x lateral, y up, z forward. Torso keys are
     [z, centreY, halfWidth, topRadius, bottomRadius]. */
  var SPEC = {
    horse: {
      bodyY: 1.22,
      torso: [
        [-1.10, 1.34, .14, .20, .20],
        [-1.02, 1.33, .22, .24, .26],
        [-.92, 1.31, .28, .26, .31],
        [-.80, 1.29, .315, .28, .35],
        [-.66, 1.27, .325, .27, .37],
        [-.50, 1.25, .32, .26, .37],
        [-.34, 1.23, .31, .26, .35],
        [-.16, 1.21, .30, .27, .33],
        [.02, 1.20, .30, .29, .31],
        [.20, 1.21, .30, .32, .30],
        [.38, 1.24, .30, .35, .29],
        [.54, 1.26, .29, .38, .28],
        [.68, 1.27, .275, .36, .27],
        [.80, 1.28, .25, .32, .26],
        [.90, 1.28, .21, .24, .23],
        [.98, 1.29, .15, .16, .19],
        [1.02, 1.30, .07, .08, .10]
      ],
      neck: [
        [.68, 1.37, .18, .29, .27],
        [.78, 1.44, .16, .27, .26],
        [.88, 1.53, .145, .24, .23],
        [.97, 1.63, .13, .21, .20],
        [1.05, 1.73, .115, .18, .175],
        [1.10, 1.80, .10, .15, .15],
        [1.13, 1.84, .088, .12, .13]
      ],
      head: [
        [1.13, 1.84, .082, .095, .125],
        [1.22, 1.80, .090, .105, .145],
        [1.31, 1.75, .093, .113, .158],
        [1.40, 1.69, .086, .105, .125],
        [1.49, 1.63, .076, .092, .095],
        [1.58, 1.57, .064, .074, .080],
        [1.66, 1.53, .054, .060, .064],
        [1.70, 1.51, .045, .048, .050]
      ],
      tail: [
        [1.48, -1.04, .074, .080],
        [1.40, -1.14, .086, .092],
        [1.25, -1.24, .082, .090],
        [1.08, -1.27, .070, .082],
        [.92, -1.23, .062, .078],
        [.78, -1.13, .056, .076],
        [.68, -1.01, .040, .058]
      ],
      ear: { h: .17, y: 1.855, z: 1.155, x: .058 },
      leg: { x: .205, frontZ: .605, backZ: -.69, hipY: 1.44, upper: .78, lower: .58, pad: .08, stride: 1.18, gallop: 2.10 },
      seat: { y: .35, z: .00 },
      poll: { y: 1.84, z: 1.16 },
      neckBase: { y: 1.36, z: .70 },
      tailRoot: { y: 1.48, z: -1.04 },
      col: {
        hide: color(0x6b5036), light: color(0x7e6042), dark: color(0x4d3725),
        hair: color(0x2b2017), hoof: color(0x211912), muzzle: color(0x57402c)
      }
    },
    camel: {
      bodyY: 1.42,
      torso: [
        [-1.16, 1.42, .14, .16, .22],
        [-1.06, 1.42, .23, .22, .30],
        [-.94, 1.41, .29, .26, .35],
        [-.80, 1.40, .31, .30, .39],
        [-.64, 1.40, .305, .36, .42],
        [-.48, 1.41, .29, .45, .44],
        [-.32, 1.42, .26, .55, .45],
        [-.16, 1.43, .24, .62, .45],
        [.00, 1.43, .235, .61, .45],
        [.14, 1.42, .245, .55, .45],
        [.30, 1.41, .26, .44, .44],
        [.46, 1.40, .27, .34, .43],
        [.62, 1.40, .26, .26, .41],
        [.76, 1.42, .23, .20, .36],
        [.88, 1.44, .18, .14, .30],
        [.96, 1.46, .11, .09, .21]
      ],
      neck: [
        [.72, 1.54, .15, .17, .18],
        [.82, 1.57, .145, .17, .18],
        [.92, 1.64, .135, .17, .17],
        [1.01, 1.76, .125, .16, .16],
        [1.10, 1.91, .115, .15, .145],
        [1.18, 2.06, .10, .13, .13],
        [1.24, 2.16, .085, .10, .10]
      ],
      head: [
        [1.24, 2.16, .075, .085, .100],
        [1.32, 2.14, .082, .100, .135],
        [1.39, 2.10, .078, .095, .120],
        [1.46, 2.05, .068, .080, .090],
        [1.53, 2.01, .056, .062, .065],
        [1.58, 1.98, .045, .050, .052]
      ],
      tail: [
        [1.51, -1.07, .052, .058],
        [1.38, -1.14, .048, .055],
        [1.20, -1.17, .042, .050],
        [1.02, -1.14, .036, .046],
        [.88, -1.09, .030, .042],
        [.82, -1.05, .016, .024]
      ],
      ear: { h: .085, y: 2.17, z: 1.255, x: .055 },
      leg: { x: .205, frontZ: .605, backZ: -.70, hipY: 1.58, upper: .84, lower: .67, pad: .07, stride: 1.15, gallop: 1.95 },
      seat: { y: .64, z: -.02 },
      poll: { y: 2.16, z: 1.24 },
      neckBase: { y: 1.54, z: .72 },
      tailRoot: { y: 1.51, z: -1.07 },
      col: {
        hide: color(0xb59a6d), light: color(0xc7ae81), dark: color(0x998057),
        hair: color(0x8c7550), hoof: color(0x6b5945), muzzle: color(0xa58b61)
      }
    }
  };

  function coatColor(kind, ca, grain, shade) {
    var col = SPEC[kind].col;
    var c = col.hide.clone();
    var top = clamp(ca * .5 + .5, 0, 1);
    c.lerp(col.light, top * .30);
    c.lerp(col.dark, clamp(-ca, 0, 1) * .24);
    if (shade) c.lerp(col.dark, clamp(shade, 0, 1));
    if (grain) c.offsetHSL(0, 0, grain);
    return c;
  }

  function sectionColor(kind, i, j, segments, shade) {
    var ca = Math.cos(j / segments * TAU);
    var grain = (hash(i * 9.7 + j * 3.3) - .5) * .030;
    return coatColor(kind, ca, grain, shade);
  }

  /* ------------------------------ body */
  function buildTorso(surf, kind, S, b) {
    var rows = samplePaths(S.torso, 30);
    var secs = rows.map(function (r) {
      return [0, 0, 0, 0, r[1], r[0], r[2], r[3], null, b.body, b.body, 1, r[4]];
    });
    var hide = S.col.hide;
    addLoft(surf, secs, 30, {
      colorFn: function (i, j, n) {
        var shade = i < 3 ? .10 : 0;
        return sectionColor(kind, i, j, n, shade);
      },
      weightFn: function () { return [b.body, b.body, 1]; },
      capStart: true, capEnd: true
    });
  }

  function buildNeck(surf, kind, S, b) {
    /* neck and head are one continuous surface: the throatlatch is a change of
       section, not a seam where two separate lofts collide */
    var keys = S.neck.slice(0, S.neck.length - 1).concat(S.head);
    var rows = samplePaths(keys, 34);
    var pollZ = S.poll.z;
    var secs = rows.map(function (r) {
      var headward = clamp((r[0] - pollZ + .085) / .17, 0, 1);
      var b0 = headward > .62 ? b.head : b.neck;
      var b1 = headward > .62 ? b.neck : b.body;
      var w = headward > .62 ? lerp(.55, 1, (headward - .62) / .38) : lerp(.95, .55, headward / .62);
      return [0, 0, 0, 0, r[1], r[0], r[2], r[3], null, b0, b1, w, r[4]];
    });
    var last = secs.length - 1;
    var frames = addLoft(surf, secs, 24, {
      colorFn: function (i, j, n) {
        var shade = i > last - 6 ? .10 + (i - last + 6) * .035 : 0;
        var c = sectionColor(kind, i, j, n, shade);
        if (i >= last - 3) c.lerp(S.col.muzzle, (i - last + 3) / 3 * .34);
        return c;
      },
      weightFn: function (i) {
        if (i === 0) return [b.neck, b.body, .45];
        if (i === 1) return [b.neck, b.body, .78];
        if (i === 2) return [b.neck, b.body, .94];
        var headward = clamp((rows[i][0] - pollZ + .085) / .17, 0, 1);
        if (headward > .62) return [b.head, b.neck, lerp(.55, 1, (headward - .62) / .38)];
        return [b.neck, b.body, .96];
      },
      capStart: false, capEnd: true
    });
    return { secs: secs, frames: frames, pollZ: pollZ };
  }

  function buildHead() { /* head is included in buildNeck */ }

  function buildEars(surf, kind, S, b) {
    var E = S.ear;
    var tall = kind === 'horse';
    [-1, 1].forEach(function (sd) {
      var base = v(sd * E.x, E.y, E.z);
      var tip = v(sd * (E.x + (tall ? .030 : .020)), E.y + E.h, E.z - (tall ? .032 : .018));
      var secs = [];
      for (var i = 0; i < 7; i++) {
        var u = i / 6;
        var p = base.clone().lerp(tip, u);
        var flare = tall ? (1 - .55 * u) * (.85 + .25 * Math.sin(u * Math.PI)) : (1 - u * .72);
        var r = (tall ? .040 : .030) * flare;
        secs.push([0, 0, 0, p.x, p.y, p.z, r, r * (tall ? .62 : .48), S.col.hair, b.head, b.head, 1, r * .30]);
      }
      addLoft(surf, secs, 9, {
        colorFn: function (i, j, n) {
          var ca = Math.cos(j / n * TAU);
          return S.col.hair.clone().lerp(S.col.hide, .38 + clamp(ca, 0, 1) * .15);
        },
        weightFn: function () { return [b.head, b.neck, 1]; },
        capStart: false, capEnd: true
      });
    });
  }

  function buildMane(surf, kind, S, b, neck) {
    var secs = [], frames = neck.frames, rows = neck.secs;
    var maneStart = 1, maneEnd = rows.length;
    for (var mi = 0; mi < rows.length; mi++) {
      if (frames[mi].c.z > neck.pollZ - .035) { maneEnd = mi; break; }
    }
    for (var i = maneStart; i < maneEnd; i++) {
      var f = frames[i], top = rows[i][7];
      var c = f.c.clone().addScaledVector(f.up, top * .98);
      c.x += Math.sin(i * 2.1) * (kind === 'horse' ? .009 : .003);
      c.y += .010;
      var u = (i - maneStart) / Math.max(1, maneEnd - maneStart - 1);
      var rx = kind === 'horse'
        ? .034 + .026 * Math.sin(Math.PI * u) + .008 * Math.sin(i * 3.7)
        : .018;
      var th = kind === 'horse' ? .050 + .018 * Math.sin(Math.PI * u) : .024;
      secs.push([0, 0, 0, c.x, c.y, c.z, rx, th, S.col.hair, b.neck, b.body, 1, th * .22]);
    }
    if (secs.length > 2) {
      addLoft(surf, secs, 9, {
        colorFn: function (i, j, n) {
          var ca = Math.cos(j / n * TAU);
          return S.col.hair.clone().lerp(S.col.dark, clamp(ca, 0, 1) * .18);
        },
        weightFn: function (i, n) {
          if (i >= n - 2) return [b.neck, b.head, .55];
          return [b.neck, b.body, .96];
        },
        capStart: true, capEnd: true
      });
    }
    /* a forelock or poll tuft, never a face */
    var poll = S.poll, fs;
    if (kind === 'horse') {
      fs = [
        [0, 0, 0, 0, poll.y + .085, poll.z - .015, .060, .040, S.col.hair, b.head, b.neck, 1, .010],
        [0, 0, 0, 0, poll.y + .025, poll.z + .075, .050, .030, S.col.hair, b.head, b.neck, 1, .008],
        [0, 0, 0, 0, poll.y - .085, poll.z + .120, .028, .014, S.col.hair, b.head, b.neck, 1, .005]
      ];
    } else {
      fs = [
        [0, 0, 0, 0, poll.y + .050, poll.z - .020, .034, .014, S.col.hair, b.head, b.head, 1, .010],
        [0, 0, 0, 0, poll.y + .012, poll.z + .018, .024, .010, S.col.hair, b.head, b.head, 1, .008]
      ];
    }
    addLoft(surf, fs, 7, {
      colorFn: function () { return S.col.hair; },
      weightFn: function () { return [b.head, b.neck, 1]; },
      capStart: false, capEnd: true
    });
  }

  function buildTail(surf, kind, S, b) {
    var secs = S.tail.map(function (r, i) {
      var b0 = i < 2 ? b.tail1 : b.tail2;
      var b1 = i < 2 ? b.body : b.tail1;
      var w = i < 2 ? (i === 0 ? .78 : .96) : .95;
      var c = S.col.hair.clone().lerp(S.col.dark, i > 3 ? .25 : 0);
      return [0, 0, 0, 0, r[0], r[1], r[2], r[3], c, b0, b1, w, r[3]];
    });
    addLoft(surf, secs, 9, {
      colorFn: function (i) { return i > 3 ? S.col.hair.clone().lerp(S.col.dark, .28) : S.col.hair; },
      weightFn: function (i) {
        if (i < 2) return [b.tail1, b.body, i === 0 ? .75 : .95];
        return [b.tail2, b.tail1, .95];
      },
      capStart: false, capEnd: true
    });
  }

  function buildLegs(surf, kind, S, b, legInfo) {
    var L0 = S.leg;
    Object.keys(legInfo).forEach(function (ln) {
      var L = legInfo[ln];
      var front = L.front;
      var hip = L.hipY;
      var knee = hip - L0.upper;
      var hoof = hip - L0.upper - L0.lower;
      var bottom = hoof - L0.pad;
      var rows = [
        [hip + .08, .082, .102, -.010, .34],
        [hip + .01, .118, .145, 0, .50],
        [hip - .12, .132, .156, front ? .004 : -.012, .76],
        [hip - .28, .118, .140, front ? .008 : -.026, .92],
        [hip - .44, .098, .116, front ? .008 : -.036, 1],
        [knee + .24, .082, .096, front ? .006 : -.040, 1],
        [knee + .08, .074, .088, front ? .004 : -.036, 1],
        [knee, .072, .085, front ? .004 : -.030, 1],
        [knee - .10, .058, .068, front ? .002 : -.020, 1],
        [knee - .30, .049, .055, front ? .006 : -.006, 1],
        [hoof + .20, .046, .051, front ? .008 : .002, 1],
        [hoof + .10, .054, .064, front ? .010 : .004, 1],
        [hoof + .04, .060, .070, front ? .010 : .004, 1],
        [hoof, .060, .071, front ? .010 : .004, 1],
        [hoof - .04, .068, .082, front ? .012 : .006, 1],
        [bottom, .076, .092, front ? .012 : .006, 1]
      ];
      var secs = rows.map(function (r, i) {
        var b0, b1, w;
        if (i === 0) { b0 = b.body; b1 = L.b0; w = 1; }
        else if (i === 1) { b0 = b.body; b1 = L.b0; w = .62; }
        else if (i === 2) { b0 = L.b0; b1 = b.body; w = .82; }
        else if (i <= 6) { b0 = L.b0; b1 = L.b1; w = i === 6 ? .62 : .97; }
        else if (i === 7) { b0 = L.b1; b1 = L.b0; w = .55; }
        else if (i <= 11) { b0 = L.b1; b1 = L.b2; w = i === 11 ? .65 : .95; }
        else { b0 = L.b2; b1 = L.b1; w = .96; }
        var c = S.col.hide.clone();
        if (i >= 7 && kind === 'horse') c.lerp(S.col.dark, .18 + (i - 7) * .045);
        if (i >= 12) c.copy(S.col.hoof);
        return [0, 0, 0, L.x * (r[4] === undefined ? 1 : r[4]), r[0], L.z + r[3], r[1], r[2], c, b0, b1, w, r[2]];
      });
      addLoft(surf, secs, 16, {
        colorFn: function (i, j, n) {
          if (i >= 12) return S.col.hoof;
          var ca = Math.cos(j / n * TAU);
          var shade = 0;
          if (i >= 7 && kind === 'horse') shade = .18 + (i - 7) * .045;
          return coatColor(kind, ca, 0, shade);
        },
        weightFn: function (i) {
          if (i === 0) return [b.body, L.b0, 1];
          if (i === 1) return [b.body, L.b0, .62];
          if (i === 2) return [L.b0, b.body, .82];
          if (i <= 6) return [L.b0, L.b1, i === 6 ? .62 : .97];
          if (i === 7) return [L.b1, L.b0, .55];
          if (i <= 11) return [L.b1, L.b2, i === 11 ? .65 : .95];
          return [L.b2, L.b1, .96];
        },
        capStart: false, capEnd: true
      });
    });
  }

  /* ------------------------------ skeleton and clips */
  function bone(name, x, y, z, parent, bones) {
    var b = new T.Bone();
    b.name = name;
    b.position.set(x, y, z);
    if (parent) parent.add(b);
    bones.push(b);
    return b;
  }

  function quatTrack(name, times, eulers) {
    var out = [], q = new T.Quaternion();
    for (var i = 0; i < eulers.length; i++) {
      q.setFromEuler(new T.Euler(eulers[i][0] || 0, eulers[i][1] || 0, eulers[i][2] || 0, 'XYZ'));
      out.push(q.x, q.y, q.z, q.w);
    }
    return new T.QuaternionKeyframeTrack(name + '.quaternion', times, out);
  }

  function posTrack(name, times, points) {
    var out = [];
    for (var i = 0; i < points.length; i++) out.push(points[i][0], points[i][1], points[i][2]);
    return new T.VectorKeyframeTrack(name + '.position', times, out);
  }

  function makeTemplate(kind) {
    if (TEMPLATE[kind]) return TEMPLATE[kind];
    var S = SPEC[kind];
    var pre = kind === 'horse' ? 'Horse' : 'Camel';
    var bones = [], bmap = {};
    var root = bone(pre + 'Root', 0, 0, 0, null, bones);
    var body = bone(pre + 'Body', 0, S.bodyY, 0, root, bones);
    var neck = bone(pre + 'Neck', 0, S.neckBase.y - S.bodyY, S.neckBase.z, body, bones);
    var head = bone(pre + 'Head', 0, S.poll.y - S.neckBase.y, S.poll.z - S.neckBase.z, neck, bones);
    var tail1 = bone(pre + 'Tail1', 0, S.tailRoot.y - S.bodyY, S.tailRoot.z, body, bones);
    var tail2 = bone(pre + 'Tail2', 0, -.20, -.10, tail1, bones);
    bmap.Body = body; bmap.Neck = neck; bmap.Head = head; bmap.Tail1 = tail1; bmap.Tail2 = tail2;

    var legInfo = {};
    ['FL', 'FR', 'HL', 'HR'].forEach(function (ln) {
      var front = ln[0] === 'F', side = ln[1] === 'R' ? 1 : -1;
      var x = S.leg.x * side;
      var z = front ? S.leg.frontZ : S.leg.backZ;
      var hipY = S.leg.hipY + (front ? 0 : .02);
      var upper = bone(pre + 'Leg' + ln + '_upper', x, hipY - S.bodyY, z, body, bones);
      var lower = bone(pre + 'Leg' + ln + '_lower', 0, -S.leg.upper, 0, upper, bones);
      var hoof = bone(pre + 'Leg' + ln + '_hoof', 0, -S.leg.lower, 0, lower, bones);
      legInfo[ln] = {
        upper: upper, lower: lower, hoof: hoof,
        b0: bones.indexOf(upper), b1: bones.indexOf(lower), b2: bones.indexOf(hoof),
        x: x, z: z, hipY: hipY, front: front, side: side
      };
    });

    var b = {
      body: bones.indexOf(body), neck: bones.indexOf(neck), head: bones.indexOf(head),
      tail1: bones.indexOf(tail1), tail2: bones.indexOf(tail2)
    };
    var surf = new Surface();
    buildTorso(surf, kind, S, b);
    var neckData = buildNeck(surf, kind, S, b);
    buildEars(surf, kind, S, b);
    buildMane(surf, kind, S, b, neckData);
    buildTail(surf, kind, S, b);
    buildLegs(surf, kind, S, b, legInfo);

    var geo = surf.geometry();
    var mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .84, metalness: 0 });
    if ('skinning' in mat) mat.skinning = true;
    var mesh = new T.SkinnedMesh(geo, mat);
    mesh.name = pre + 'GeneratedSkin';
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    mesh.userData.keep = true;
    mesh.userData.dynamicRoot = true;
    mesh.add(root);
    root.updateMatrixWorld(true);
    var skeleton = new T.Skeleton(bones);
    mesh.bind(skeleton);
    mesh.updateMatrixWorld(true);

    var names = {
      body: pre + 'Body', neck: pre + 'Neck', head: pre + 'Head',
      tail1: pre + 'Tail1', tail2: pre + 'Tail2', legs: legInfo
    };
    var bodyRest = [0, S.bodyY, 0];
    function times5(dur) { return [0, .25, .5, .75, 1].map(function (t) { return t * dur; }); }
    function addClip(name, dur, tracks) { return new T.AnimationClip(name, dur, tracks); }

    var idleNeck = [[.035, 0, 0], [.020, 0, .010], [.028, 0, 0], [.020, 0, -.010], [.035, 0, 0]];
    var idleHead = [[-.025, 0, 0], [-.012, 0, 0], [-.020, 0, 0], [-.012, 0, 0], [-.025, 0, 0]];
    var idleTail = [[0, 0, .035], [0, .035, .085], [0, 0, -.015], [0, -.035, .055], [0, 0, .035]];
    var idleBody = [[0, 0, .008], [0, 0, 0], [0, 0, -.008], [0, 0, 0], [0, 0, .008]];
    var idleTimes = times5(4.2);
    var walkTimes = times5(kind === 'horse' ? 1.0 : 1.08);
    var gallopTimes = times5(kind === 'horse' ? .68 : .62);
    var idlePos = [bodyRest, [0, S.bodyY - .006, 0], [0, S.bodyY - .002, 0], [0, S.bodyY - .006, 0], bodyRest];
    var walkPos = [bodyRest, [0, S.bodyY - .018, 0], [0, S.bodyY - .004, 0], [0, S.bodyY - .018, 0], bodyRest];
    var gallopPos = [[0, S.bodyY - .08, 0], [0, S.bodyY - .11, 0], [0, S.bodyY - .075, 0], [0, S.bodyY - .11, 0], [0, S.bodyY - .08, 0]];
    var clips = [
      addClip('idle', 4.2, [
        quatTrack(names.neck, idleTimes, idleNeck),
        quatTrack(names.head, idleTimes, idleHead),
        quatTrack(names.tail1, idleTimes, idleTail),
        quatTrack(names.tail2, idleTimes, idleTail.map(function (a) { return [0, 0, a[2] * .6]; })),
        quatTrack(names.body, idleTimes, idleBody.map(function (a) { return [0, 0, a[2] * .6]; })),
        posTrack(names.body, idleTimes, idlePos)
      ]),
      addClip('walk', kind === 'horse' ? 1.0 : 1.08, [
        quatTrack(names.neck, walkTimes, idleNeck.map(function (a, i) { return [a[0] * 1.6, 0, .012 * (i % 2 ? 1 : -1)]; })),
        quatTrack(names.head, walkTimes, idleHead.map(function (a) { return [a[0] * 1.3, 0, 0]; })),
        quatTrack(names.tail1, walkTimes, idleTail),
        quatTrack(names.tail2, walkTimes, idleTail.map(function (a) { return [0, 0, a[2] * .7]; })),
        quatTrack(names.body, walkTimes, idleBody.map(function (a) { return [0, 0, a[2] * 1.4]; })),
        posTrack(names.body, walkTimes, walkPos)
      ]),
      addClip('gallop', kind === 'horse' ? .68 : .62, [
        quatTrack(names.neck, gallopTimes, idleNeck.map(function (a, i) { return [a[0] * 3.0, 0, 0]; })),
        quatTrack(names.head, gallopTimes, idleHead.map(function (a) { return [a[0] * 1.8, 0, 0]; })),
        quatTrack(names.tail1, gallopTimes, idleTail.map(function (a) { return [0, 0, a[2] * 2.2]; })),
        quatTrack(names.tail2, gallopTimes, idleTail.map(function (a) { return [0, 0, a[2] * 1.2]; })),
        quatTrack(names.body, gallopTimes, [[.035, 0, 0], [.010, 0, .02], [.045, 0, 0], [.010, 0, -.02], [.035, 0, 0]]),
        posTrack(names.body, gallopTimes, gallopPos)
      ])
    ];

    /* Rest: the knees and hocks lie on the ground, the cannon bones fold flat.
       The authoring angles are solved from the dropped hip height so the
       cannon rests at pad height rather than spearing the terrain. */
    var drop = kind === 'horse' ? .82 : .82;
    var pad = S.leg.pad;
    var restFront = kind === 'horse' ? -.81 : -.61;
    var restFrontLow = kind === 'horse' ? 2.38 : 2.18;
    var restHind = kind === 'horse' ? .77 : .61;
    var restHindLow = kind === 'horse' ? -2.34 : -2.18;
    var restNeck = kind === 'horse' ? -.12 : -.05;
    var restHead = kind === 'horse' ? -.05 : -.02;
    var restBody = [0, S.bodyY - drop, 0];
    var restTracks = [
      quatTrack(names.body, [0, 1], [[0, 0, kind === 'horse' ? .01 : 0], [0, 0, kind === 'horse' ? .01 : 0]]),
      posTrack(names.body, [0, 1], [restBody, restBody]),
      quatTrack(names.neck, [0, 1], [[restNeck, 0, 0], [restNeck, 0, 0]]),
      quatTrack(names.head, [0, 1], [[restHead, 0, 0], [restHead, 0, 0]]),
      quatTrack(names.tail1, [0, 1], [[.20, 0, .04], [.20, 0, .04]]),
      quatTrack(names.tail2, [0, 1], [[.10, 0, .02], [.10, 0, .02]])
    ];
    Object.keys(legInfo).forEach(function (ln) {
      var L = legInfo[ln];
      var up = L.front ? restFront : restHind;
      var lo = L.front ? restFrontLow : restHindLow;
      var splay = L.side * (L.front ? .10 : .13);
      restTracks.push(quatTrack(L.upper.name, [0, 1], [[up, 0, splay], [up, 0, splay]]));
      restTracks.push(quatTrack(L.lower.name, [0, 1], [[lo, 0, 0], [lo, 0, 0]]));
      restTracks.push(quatTrack(L.hoof.name, [0, 1], [[0, 0, 0], [0, 0, 0]]));
    });
    clips.push(addClip(kind === 'horse' ? 'sink' : 'kneel', 1.0, restTracks));
    if (kind === 'camel') clips.push(addClip('rest', 1.0, restTracks.slice()));

    var t = {
      kind: kind, mesh: mesh, bones: bones, bmap: bmap, legInfo: legInfo, clips: clips,
      spec: S, geo: geo, mat: mat, surface: surf, restDrop: drop, restPad: pad
    };
    TEMPLATE[kind] = t;
    return t;
  }

  /* ------------------------------ tack and load */
  function stdMat(hex, roughness, metal, side) {
    var m = new T.MeshStandardMaterial({
      color: color(hex), roughness: roughness === undefined ? .84 : roughness,
      metalness: metal || 0
    });
    if (side) m.side = side;
    return m;
  }

  function tubeAlong(points, radii, material, parent, segments) {
    var secs = [];
    for (var i = 0; i < points.length; i++) {
      var p = points[i];
      var r = radii.length ? radii[Math.min(radii.length - 1, i)] : radii;
      secs.push([0, 0, 0, p.x, p.y, p.z, r, r, null, 0, 0, 1, r]);
    }
    var s = new Surface();
    addLoft(s, secs, segments || 8, {
      colorFn: function () { return color(0xffffff); },
      capStart: true, capEnd: true
    });
    var m = new T.Mesh(s.geometry(), material);
    m.castShadow = true; m.receiveShadow = true;
    (parent || null) && parent.add(m);
    return m;
  }

  function buildTack(kind, S, body, opts) {
    var group = new T.Group();
    group.name = kind + 'Tack';
    body.add(group);
    var leather = stdMat(kind === 'horse' ? 0x463326 : 0x4b3a2a, .82, .01);
    var leatherD = stdMat(kind === 'horse' ? 0x312419 : 0x34281c, .86, .01);
    var cloth = stdMat(kind === 'horse' ? 0x5f5a4c : 0x665b46, .98, 0, T.DoubleSide);
    var clothD = stdMat(kind === 'horse' ? 0x484439 : 0x4d4434, .99, 0, T.DoubleSide);
    var stripe = stdMat(kind === 'horse' ? 0x876b50 : 0x8a7454, .97, 0, T.DoubleSide);
    var metal = stdMat(0x8d8677, .58, .16);
    var white = color(0xffffff);
    var bodyY = S.bodyY;
    function bl(x, y, z) { return v(x, y - bodyY, z); }

    /* saddle blanket: a cloth shell that follows the barrel's own profile */
    var padS = new Surface();
    var pz = [], pa = [], z0 = kind === 'horse' ? -.39 : -.34, z1 = kind === 'horse' ? .285 : .235;
    var padSpan = kind === 'horse' ? 1.04 : .96;
    for (var zi = 0; zi <= 15; zi++) {
      var z = lerp(z0, z1, zi / 15);
      var p = profileAt(S.torso, z);
      var row = [];
      for (var ai = 0; ai <= 20; ai++) {
        var a = lerp(-padSpan, padSpan, ai / 20);
        var ca = Math.cos(a), sa = Math.sin(a);
        var mid = (p[3] + p[4]) * .5, amp = (p[3] - p[4]) * .5;
        var y = p[1] + ca * (mid + amp * ca) * 1.022 + .008;
        var x = sa * p[2] * 1.032;
        row.push(padS.vertex(bl(x, y, z), white, 0, 0, 1));
      }
      pz.push(row);
    }
    for (var zq = 0; zq < 15; zq++) for (var aq = 0; aq < 20; aq++) {
      padS.quad(pz[zq][aq], pz[zq][aq + 1], pz[zq + 1][aq + 1], pz[zq + 1][aq]);
    }
    var pad = new T.Mesh(padS.geometry(), cloth);
    pad.castShadow = true; pad.receiveShadow = true; pad.name = kind + 'SaddlePad';
    group.add(pad);

    /* two narrow woven bands sit on the cloth rather than one saturated slab */
    [-1, 1].forEach(function (sd) {
      var bandZ = kind === 'horse' ? .195 : .155;
      var bandS = new Surface(), before = [], after = [];
      for (var bi = 0; bi <= 18; bi++) {
        var a2 = lerp(-.86, .86, bi / 18), ca2 = Math.cos(a2), sa2 = Math.sin(a2);
        var p2 = profileAt(S.torso, bandZ + sd * .014);
        var mid2 = (p2[3] + p2[4]) * .5, amp2 = (p2[3] - p2[4]) * .5;
        var y2 = p2[1] + ca2 * (mid2 + amp2 * ca2) * 1.026 + .009;
        var x2 = sa2 * p2[2] * 1.036;
        before.push(bandS.vertex(bl(x2, y2, bandZ + sd * .014), white, 0, 0, 1));
        after.push(bandS.vertex(bl(x2, y2 + .006, bandZ + sd * .014), white, 0, 0, 1));
      }
      for (var bj = 0; bj < 18; bj++) {
        bandS.quad(before[bj], before[bj + 1], after[bj + 1], after[bj]);
      }
      var band = new T.Mesh(bandS.geometry(), stripe);
      band.castShadow = false; band.receiveShadow = true;
      group.add(band);
    });

    /* horse saddle only. The camel keeps a pad and packs, no rider's tree. */
    var seatTop = 0;
    if (kind === 'horse') {
      var seatS = new Surface();
      var sx = [];
      for (var zj = 0; zj <= 10; zj++) {
        var sz = lerp(-.26, .245, zj / 10);
        var sp = profileAt(S.torso, sz);
        var top = sp[1] + sp[3];
        seatTop = Math.max(seatTop, top);
        var rowS = [];
        for (var xi = 0; xi <= 10; xi++) {
          var x = lerp(-.225, .225, xi / 10);
          var y = top + .029 + .052 * (1 - (x / .225) * (x / .225));
          rowS.push(seatS.vertex(bl(x, y, sz), white, 0, 0, 1));
        }
        sx.push(rowS);
      }
      for (var zr = 0; zr < 10; zr++) for (var xr = 0; xr < 10; xr++) {
        seatS.quad(sx[zr][xr], sx[zr][xr + 1], sx[zr + 1][xr + 1], sx[zr + 1][xr]);
      }
      var seatMesh = new T.Mesh(seatS.geometry(), leather);
      seatMesh.castShadow = true; seatMesh.receiveShadow = true; seatMesh.name = kind + 'Seat';
      group.add(seatMesh);
      var front = profileAt(S.torso, .255), back = profileAt(S.torso, -.27);
      tubeAlong([bl(-.115, front[1] + front[3] + .094, .255), bl(0, front[1] + front[3] + .116, .255), bl(.115, front[1] + front[3] + .094, .255)],
        [.017, .020, .017], leatherD, group, 7);
      tubeAlong([bl(-.135, back[1] + back[3] + .094, -.27), bl(0, back[1] + back[3] + .116, -.27), bl(.135, back[1] + back[3] + .094, -.27)],
        [.019, .022, .019], leatherD, group, 7);

      /* quarter panels soften the saddle edge against the barrel */
      [-1, 1].forEach(function (sd) {
        var qS = new Surface(), qa = [], qb = [];
        for (var qi = 0; qi <= 6; qi++) {
          var qz = lerp(-.21, .16, qi / 6);
          var qp = profileAt(S.torso, qz);
          var qx = sd * (qp[2] * 1.045);
          var qtop = qp[1] + .06, qbot = qp[1] - .115 - .032 * Math.sin(qi / 6 * Math.PI);
          qa.push(qS.vertex(bl(qx, qtop, qz), white, 0, 0, 1));
          qb.push(qS.vertex(bl(qx * 1.035, qbot, qz), white, 0, 0, 1));
        }
        for (var qj = 0; qj < 6; qj++) qS.quad(qa[qj], qa[qj + 1], qb[qj + 1], qb[qj]);
        var qMesh = new T.Mesh(qS.geometry(), clothD);
        qMesh.castShadow = true; qMesh.receiveShadow = true;
        group.add(qMesh);
      });
    }

    /* girth: a proper band around the barrel, not a floating box */
    var gz = .02, gp = profileAt(S.torso, gz);
    var gm = (gp[3] + gp[4]) * .5, ga = (gp[3] - gp[4]) * .5;
    var gS = new Surface(), gLo = [], gHi = [];
    for (var gi = 0; gi <= 36; gi++) {
      var ang = gi / 36 * TAU, ca = Math.cos(ang), sa = Math.sin(ang);
      var y = gp[1] + ca * (gm + ga * ca) * 1.014;
      var x = sa * gp[2] * 1.014;
      gLo.push(gS.vertex(bl(x, y, gz - .020), white, 0, 0, 1));
      gHi.push(gS.vertex(bl(x, y, gz + .020), white, 0, 0, 1));
    }
    for (var gj = 0; gj < 36; gj++) {
      gS.quad(gLo[gj], gHi[gj], gHi[(gj + 1) % 36], gLo[(gj + 1) % 36]);
    }
    var girth = new T.Mesh(gS.geometry(), leatherD);
    girth.castShadow = true; girth.receiveShadow = true; girth.name = kind + 'Girth';
    group.add(girth);
    if (kind === 'horse') {
      var buckle = new T.Mesh(new T.TorusGeometry(.024, .005, 5, 10), metal);
      buckle.position.copy(bl(gp[2] * 1.018, gp[1] - .04, gz + .023));
      buckle.rotation.y = Math.PI / 2;
      buckle.castShadow = true;
      group.add(buckle);
    }

    /* stirrup leathers and irons: horse only, ending at the rider's boot */
    if (kind === 'horse') {
      [-1, 1].forEach(function (sd) {
        tubeAlong([
          bl(sd * .245, 1.39, .045),
          bl(sd * .286, 1.22, .055),
          bl(sd * .302, 1.075, .060)
        ], [.012, .011, .010], leatherD, group, 6);
        var iron = new T.Mesh(new T.TorusGeometry(.044, .006, 5, 12), metal);
        iron.position.copy(bl(sd * .305, 1.048, .065));
        iron.rotation.y = Math.PI / 2;
        iron.castShadow = true;
        group.add(iron);
      });
    }

    /* breast strap across the chest, following the front of the barrel */
    if (kind === 'horse') {
      tubeAlong([
        bl(-.255, 1.44, .50), bl(-.19, 1.40, .74), bl(0, 1.355, .86),
        bl(.19, 1.40, .74), bl(.255, 1.44, .50)
      ], [.013, .014, .014, .014, .013], leather, group, 7);
    }

    var seat = new T.Object3D();
    seat.name = kind + 'Seat';
    seat.position.set(0, S.seat.y, S.seat.z);
    body.add(seat);

    return {
      group: group, leather: leather, leatherD: leatherD, cloth: cloth, clothD: clothD,
      metal: metal, pad: pad, seat: seat, seatTop: seatTop
    };
  }

  function buildBridle(kind, S, headBone, tack) {
    var group = new T.Group();
    group.name = kind + 'Bridle';
    headBone.add(group);
    var leather = tack.leatherD, metal = tack.metal;
    var L = kind === 'horse'
      ? {
        brow: [-.082, -.003, .074, .082], browY: .005, browZ: .074,
        cheek: [.080, -.005, .074, .093, -.175, .300, .064, -.310, .500],
        nose: [.053, -.252, .435], noseY: -.270, noseZ: .448,
        bit: [.0, -.310, .505], bitW: .126
      }
      : {
        brow: [-.062, -.002, .055, .062], browY: .004, browZ: .055,
        cheek: [.062, -.004, .055, .073, -.142, .225, .050, -.220, .340],
        nose: [.043, -.185, .286], noseY: -.199, noseZ: .298,
        bit: [.0, -.230, .355], bitW: .092
      };
    tubeAlong([v(L.brow[0], L.browY, L.browZ), v(0, L.browY - .006, L.browZ + .010), v(L.brow[3], L.browY, L.browZ)],
      [.010, .011, .010], leather, group, 6);
    [-1, 1].forEach(function (sd) {
      tubeAlong([
        v(sd * L.cheek[0], L.cheek[1], L.cheek[2]),
        v(sd * L.cheek[3], L.cheek[4], L.cheek[5]),
        v(sd * L.cheek[6], L.cheek[7], L.cheek[8])
      ], [.009, .009, .008], leather, group, 6);
    });
    tubeAlong([v(-L.nose[0], L.nose[1], L.nose[2]), v(0, L.noseY, L.noseZ), v(L.nose[0], L.nose[1], L.nose[2])],
      [.009, .010, .009], leather, group, 6);
    var anchors = { L: new T.Object3D(), R: new T.Object3D() };
    anchors.L.position.set(-L.bitW * .5, L.bit[1], L.bit[2]);
    anchors.R.position.set(L.bitW * .5, L.bit[1], L.bit[2]);
    anchors.L.name = kind + 'BitL'; anchors.R.name = kind + 'BitR';
    group.add(anchors.L); group.add(anchors.R);
    if (kind === 'horse') {
      var bit = new T.Mesh(new T.CylinderGeometry(.008, .008, L.bitW, 8), metal);
      bit.position.set(L.bit[0], L.bit[1], L.bit[2]);
      bit.rotation.z = Math.PI / 2;
      bit.castShadow = true;
      group.add(bit);
      [-1, 1].forEach(function (sd) {
        var ring = new T.Mesh(new T.TorusGeometry(.016, .004, 4, 9), metal);
        ring.position.set(sd * L.bitW * .5, L.bit[1], L.bit[2]);
        ring.rotation.y = Math.PI / 2;
        ring.castShadow = true;
        group.add(ring);
      });
    } else {
      /* rope halter, no bit or stirrup hardware on a laden she-camel */
      [-1, 1].forEach(function (sd) {
        var knot = new T.Mesh(new T.SphereGeometry(.012, 7, 5), leather);
        knot.position.set(sd * L.bitW * .5, L.bit[1], L.bit[2]);
        knot.scale.set(1.3, .9, .8);
        group.add(knot);
      });
    }
    return { group: group, anchors: anchors };
  }

  function buildPacks(kind, S, body, tack) {
    var group = new T.Group();
    group.name = kind + 'Packs';
    body.add(group);
    var bodyY = S.bodyY;
    var clothCol = color(0x6e6048), clothD = color(0x4b402f), clothL = color(0x877455);
    var bagS = new Surface();
    [-1, 1].forEach(function (sd) {
      var rows = [];
      for (var i = 0; i <= 10; i++) {
        var u = i / 10;
        var z = lerp(-.43, -.045, u);
        var bulge = Math.sin(Math.PI * clamp(u, 0, 1));
        var rx = .068 + .030 * bulge;
        var ry = .148 + .050 * bulge;
        var cy = 1.255 - .030 * bulge;
        var row = [];
        for (var j = 0; j < 14; j++) {
          var ang = j / 14 * TAU;
          var ca = Math.cos(ang), sa = Math.sin(ang);
          var c = clothCol.clone().lerp(clothD, clamp(-ca * .62 + .16, 0, .72));
          if (ca > .45) c.lerp(clothL, .18);
          row.push(bagS.vertex(v(sd * .326 + sa * rx, cy - bodyY + ca * ry, z), c, 0, 0, 1));
        }
        rows.push(row);
      }
      for (var r = 0; r < rows.length - 1; r++) for (var q = 0; q < 14; q++) {
        bagS.quad(rows[r][q], rows[r][(q + 1) % 14], rows[r + 1][(q + 1) % 14], rows[r + 1][q]);
      }
      /* a flap lies on the outer face of each bag */
      var flap = new T.Mesh(new T.PlaneGeometry(.15, .24, 3, 3), tack.clothD);
      flap.position.set(sd * .402, 1.32 - bodyY, -.255);
      flap.rotation.y = sd * Math.PI / 2;
      flap.castShadow = true;
      group.add(flap);
      tubeAlong([
        v(sd * .330, 1.71 - bodyY, -.18), v(sd * .410, 1.55 - bodyY, -.19),
        v(sd * .410, 1.37 - bodyY, -.22), v(sd * .390, 1.22 - bodyY, -.28)
      ], [.009, .008, .008, .008], tack.leatherD, group, 6);
    });
    var bagMesh = new T.Mesh(bagS.geometry(), new T.MeshStandardMaterial({ vertexColors: true, roughness: .98, metalness: 0, side: T.DoubleSide }));
    bagMesh.castShadow = true; bagMesh.receiveShadow = true; bagMesh.name = kind + 'PackBags';
    group.add(bagMesh);

    /* two cinches follow the barrel and hump exactly, so nothing stands off */
    [-.27, -.10].forEach(function (sz) {
      var p = profileAt(S.torso, sz);
      var mid = (p[3] + p[4]) * .5, amp = (p[3] - p[4]) * .5;
      var st = new Surface(), lo = [], hi = [];
      for (var i = 0; i <= 34; i++) {
        var a = i / 34 * TAU, ca = Math.cos(a), sa = Math.sin(a);
        var y = p[1] + ca * (mid + amp * ca) * 1.012;
        var x = sa * p[2] * 1.018;
        lo.push(st.vertex(v(x, y - bodyY, sz - .023), clothD, 0, 0, 1));
        hi.push(st.vertex(v(x, y - bodyY, sz + .023), clothD, 0, 0, 1));
      }
      for (var q = 0; q < 34; q++) st.quad(lo[q], hi[q], hi[(q + 1) % 34], lo[(q + 1) % 34]);
      var strap = new T.Mesh(st.geometry(), new T.MeshStandardMaterial({ vertexColors: true, roughness: .94, metalness: 0, side: T.DoubleSide }));
      strap.castShadow = true; strap.receiveShadow = true;
      group.add(strap);
    });

    /* a low bedroll behind the pack saddle, lashed down */
    tubeAlong([
      v(-.27, 1.57 - bodyY, -.50), v(0, 1.585 - bodyY, -.52), v(.27, 1.57 - bodyY, -.50)
    ], [.060, .066, .060], tack.clothD, group, 10);
    return group;
  }

  function buildRider(seat, kind) {
    var group = new T.Group();
    group.name = 'FacelessRider';
    var s = new Surface();
    var robe = color(0x806f58), robeD = color(0x5b4d3d), robeL = color(0x93816a);
    var skin = color(0x91765b), cloth = color(0x454039), clothD = color(0x322f29);
    var boot = color(0x352a20);

    /* robe: hips over the saddle, waist, chest, shoulders; no face */
    var torso = [
      [-.090, .196, .142], [-.020, .188, .136], [.070, .166, .120],
      [.160, .151, .108], [.260, .153, .110], [.350, .168, .114],
      [.420, .158, .102], [.470, .112, .084], [.495, .070, .060]
    ];
    var torsoSecs = torso.map(function (r, i) {
      var c = i < 2 ? robeD : (i > 5 ? robeL : robe);
      return [0, 0, 0, 0, r[0], 0, r[1], r[2], c, 0, 0, 1, r[2]];
    });
    addLoft(s, torsoSecs, 18, {
      colorFn: function (i, j, n) {
        var ca = Math.cos(j / n * TAU);
        var c = i < 2 ? robeD.clone() : (i > 5 ? robeL.clone() : robe.clone());
        c.lerp(robeD, clamp(-ca, 0, 1) * .24 + .05);
        return c;
      },
      capStart: false, capEnd: false
    });

    /* neck and head: skin, cloth cap, no features at all */
    addLoft(s, [
      [0, 0, 0, 0, .475, -.005, .049, .049, skin, 0, 0, 1, .049],
      [0, 0, 0, 0, .510, -.002, .045, .046, skin, 0, 0, 1, .046],
      [0, 0, 0, 0, .540, 0, .050, .054, skin, 0, 0, 1, .054]
    ], 12, { colorFn: function () { return skin; }, capStart: false, capEnd: false });
    addLoft(s, [
      [0, 0, 0, 0, .535, .004, .049, .052, skin, 0, 0, 1, .052],
      [0, 0, 0, 0, .565, .008, .071, .082, skin, 0, 0, 1, .082],
      [0, 0, 0, 0, .605, .009, .080, .093, skin, 0, 0, 1, .093],
      [0, 0, 0, 0, .645, .003, .072, .086, skin, 0, 0, 1, .086],
      [0, 0, 0, 0, .666, -.002, .041, .052, skin, 0, 0, 1, .052]
    ], 16, { colorFn: function () { return skin; }, capStart: false, capEnd: true });
    /* the headcloth sits on the crown and falls behind; the face stays blank */
    addLoft(s, [
      [0, 0, 0, 0, .602, -.004, .090, .098, cloth, 0, 0, 1, .098],
      [0, 0, 0, 0, .638, -.007, .091, .093, cloth, 0, 0, 1, .093],
      [0, 0, 0, 0, .673, -.011, .072, .075, cloth, 0, 0, 1, .075],
      [0, 0, 0, 0, .695, -.015, .037, .042, cloth, 0, 0, 1, .042]
    ], 16, { colorFn: function () { return cloth; }, capStart: false, capEnd: true });
    addLoft(s, [
      [0, 0, 0, 0, .598, -.004, .094, .101, clothD, 0, 0, 1, .101],
      [0, 0, 0, 0, .612, -.004, .095, .102, clothD, 0, 0, 1, .102],
      [0, 0, 0, 0, .626, -.004, .092, .099, clothD, 0, 0, 1, .099]
    ], 16, { colorFn: function () { return clothD; }, capStart: false, capEnd: false });

    /* arms bend at the elbow; both hands gather the reins above the withers */
    var armR = [[.150, .390, .012], [.202, .318, .095], [.195, .232, .196]];
    var armL = [[-.150, .390, .012], [-.196, .302, .086], [-.068, .232, .176]];
    [armR, armL].forEach(function (pts, ai) {
      var secs = pts.map(function (p, i) {
        var r = i === 0 ? .056 : (i === 1 ? .045 : .032);
        return [0, 0, 0, p[0], p[1], p[2], r, r * .92, robe, 0, 0, 1, r * .92];
      });
      addLoft(s, secs, 10, {
        colorFn: function (i) { return i > 1 ? robe.clone() : robe.clone().lerp(robeL, .12); },
        capStart: false, capEnd: true
      });
      var hp = pts[2];
      addLoft(s, [
        [0, 0, 0, 0, hp[1] + .018, hp[2] - .022, .031, .027, skin, 0, 0, 1, .027],
        [0, 0, 0, 0, hp[1] - .030, hp[2] + .008, .027, .023, skin, 0, 0, 1, .023]
      ], 9, { colorFn: function () { return skin; }, capStart: false, capEnd: true });
    });

    /* thighs over the barrel, knees forward, shins back into the irons */
    [-1, 1].forEach(function (sd) {
      var pts = [
        [sd * .070, .015, .015, .090, robe],
        [sd * .165, -.045, .085, .080, robe],
        [sd * .255, -.132, .168, .066, robe],
        [sd * .273, -.235, .140, .053, robeD],
        [sd * .280, -.338, .108, .047, robeD],
        [sd * .282, -.424, .088, .043, boot],
        [sd * .283, -.490, .148, .049, boot]
      ];
      var secs = pts.map(function (p) {
        return [0, 0, 0, p[0], p[1], p[2], p[3], p[3], p[4], 0, 0, 1, p[3]];
      });
      addLoft(s, secs, 11, {
        colorFn: function (i) { return pts[i][4]; },
        capStart: false, capEnd: true
      });
    });

    /* a short cloak over the cantle and a headcloth tail down the back */
    function patch(rows) {
      var grid = [];
      for (var i = 0; i < rows.length; i++) {
        var row = [];
        for (var j = 0; j < rows[i].length; j++) {
          var p = rows[i][j];
          row.push(s.vertex(v(p[0], p[1], p[2]), cloth, 0, 0, 1));
        }
        grid.push(row);
      }
      for (var a = 0; a < grid.length - 1; a++) for (var b = 0; b < grid[a].length - 1; b++) {
        s.quad(grid[a][b], grid[a][b + 1], grid[a + 1][b + 1], grid[a + 1][b]);
      }
    }
    patch([
      [[-.118, .420, -.085], [-.040, .434, -.103], [.040, .434, -.103], [.118, .420, -.085]],
      [[-.140, .285, -.143], [-.048, .298, -.162], [.048, .298, -.162], [.140, .285, -.143]],
      [[-.156, .135, -.174], [-.054, .146, -.195], [.054, .146, -.195], [.156, .135, -.174]],
      [[-.150, .005, -.160], [-.052, .018, -.185], [.052, .018, -.185], [.150, .005, -.160]]
    ]);
    patch([
      [[-.052, .612, -.093], [0, .620, -.110], [.052, .612, -.093]],
      [[-.056, .525, -.124], [0, .534, -.142], [.056, .525, -.124]],
      [[-.048, .450, -.136], [0, .458, -.154], [.048, .450, -.136]]
    ]);

    var mesh = new T.Mesh(s.geometry(), new T.MeshStandardMaterial({
      vertexColors: true, roughness: .94, metalness: 0, side: T.DoubleSide
    }));
    mesh.castShadow = true; mesh.receiveShadow = true;
    mesh.name = 'FacelessRiderSkin';
    group.add(mesh);

    var handL = new T.Object3D(); handL.name = 'LeftHand'; handL.position.set(armL[2][0], armL[2][1], armL[2][2]); group.add(handL);
    var handR = new T.Object3D(); handR.name = 'RightHand'; handR.position.set(armR[2][0], armR[2][1], armR[2][2]); group.add(handR);
    seat.add(group);
    return { group: group, mesh: mesh, hand: handR, hands: [handL, handR], material: mesh.material };
  }

  function makeRein(material) {
    var n = 7, verts = n * 2;
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(verts * 3), 3));
    var idx = [];
    for (var i = 0; i < n - 1; i++) {
      var a = i * 2, b = a + 1, c = (i + 1) * 2, d = c + 1;
      idx.push(a, b, c, b, d, c);
    }
    g.setIndex(idx);
    g.computeBoundingSphere();
    var m = new T.Mesh(g, material);
    m.frustumCulled = false;
    m.name = 'Rein';
    return m;
  }

  function updateRein(mesh, pts) {
    var arr = mesh.geometry.attributes.position.array;
    var up = v(0, 1, 0);
    for (var i = 0; i < pts.length; i++) {
      var a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      var tan = b.clone().sub(a).normalize();
      var right = new T.Vector3().crossVectors(tan, up).normalize();
      if (right.lengthSq() < .01) right.set(1, 0, 0);
      var p = pts[i];
      arr[i * 6] = p.x - right.x * .010;
      arr[i * 6 + 1] = p.y - right.y * .010;
      arr[i * 6 + 2] = p.z - right.z * .010;
      arr[i * 6 + 3] = p.x + right.x * .010;
      arr[i * 6 + 4] = p.y + right.y * .010;
      arr[i * 6 + 5] = p.z + right.z * .010;
    }
    mesh.geometry.attributes.position.needsUpdate = true;
    mesh.geometry.computeVertexNormals();
  }

  /* ------------------------------ instance construction and animation */
  function findBones(mesh) {
    var out = {};
    mesh.traverse(function (o) { if (o.isBone) out[o.name] = o; });
    return out;
  }

  MOUNTS.make = function (kind, opts) {
    opts = opts || {};
    if (opts.source === 'imported') return makeImported(kind, opts);
    var tpl = makeTemplate(kind);
    var mesh = window.THREE.SkeletonUtils ? THREE.SkeletonUtils.clone(tpl.mesh) : tpl.mesh.clone(true);
    mesh.name = tpl.mesh.name;
    mesh.userData.keep = true;
    mesh.userData.dynamicRoot = true;
    var root = new T.Group();
    root.name = 'Mount_' + kind;
    root.userData.keep = true;
    root.userData.dynamicRoot = true;
    root.add(mesh);
    var bones = findBones(mesh);
    var pre = kind === 'horse' ? 'Horse' : 'Camel';
    var body = bones[pre + 'Body'];
    var head = bones[pre + 'Head'];
    var legInfo = {};
    Object.keys(tpl.legInfo).forEach(function (ln) {
      var L = tpl.legInfo[ln];
      legInfo[ln] = {
        upper: bones[L.upper.name], lower: bones[L.lower.name], hoof: bones[L.hoof.name],
        b0: L.b0, b1: L.b1, b2: L.b2, x: L.x, z: L.z, hipY: L.hipY, front: L.front, side: L.side
      };
    });
    var tack = buildTack(kind, tpl.spec, body, {});
    var bridle = buildBridle(kind, tpl.spec, head, tack);
    var rider = opts.rider ? buildRider(tack.seat, kind) : null;
    if (kind === 'camel') buildPacks(kind, tpl.spec, body, tack);
    var reinMat = new T.MeshStandardMaterial({
      color: color(0x2f2418), roughness: .86, metalness: 0, side: T.DoubleSide
    });
    var reins = [];
    if (rider) {
      for (var ri = 0; ri < 2; ri++) {
        var rm = makeRein(reinMat);
        root.add(rm);
        reins.push(rm);
      }
    }
    var mixer = new T.AnimationMixer(mesh);
    var actions = {};
    tpl.clips.forEach(function (c) { actions[c.name] = mixer.clipAction(c); });
    var rec = {
      kind: kind, template: tpl, root: root, mesh: mesh, bones: bones, body: body, head: head,
      legs: legInfo, seat: tack.seat, tack: tack, bridle: bridle, rider: rider, reins: reins,
      mixer: mixer, actions: actions, active: null, contacts: [], meta: META,
      state: { time: 0, distance: 0, speed: 0, clip: 'idle' }
    };
    INSTANCES.push(rec);
    setClip(rec, opts.clip || 'idle');
    root.traverse(function (o) {
      if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.userData.keep = true; }
    });
    return rec;
  };

  function setClip(rec, name) {
    if (rec.active === name) return;
    var a = rec.actions[name] || rec.actions.idle;
    for (var k in rec.actions) rec.actions[k].stop();
    a.reset().play();
    a.setEffectiveWeight(1);
    rec.active = name;
  }

  /* Solve one leg to a world-space hoof-origin target. When the target is
     beyond the two-bone reach the hoof bone drops a few centimetres, the
     fetlock extension every pace needs; contact stays on the terrain. */
  function poseLeg(rec, L, dz, lift, root, body) {
    var S = rec.template.spec;
    var hx = L.x, hz = L.z;
    var targetWorld = root.localToWorld(v(hx, 0, hz + dz));
    var fx = targetWorld.x, fz = targetWorld.z;
    var gy = rec._heightAt ? rec._heightAt(fx, fz) : 0;
    var pad = S.leg.pad;
    var target = body.worldToLocal(v(fx, gy + pad + (lift || 0), fz));
    var hip = L.upper;
    var dx = target.x - hip.position.x, dy = target.y - hip.position.y, dzz = target.z - hip.position.z;
    var L1 = S.leg.upper, L2 = S.leg.lower;
    var d0 = Math.hypot(dzz, dy);
    var ext = clamp(d0 - (L1 + L2), 0, .085);
    var L2e = L2 + ext;
    L.hoof.position.y = -L2e;
    var reach = L1 + L2e - .003;
    var reached = d0 <= L1 + L2 + .085;
    var d = Math.hypot(dzz, dy);
    if (d > reach) { var sc = reach / d; dzz *= sc; dy *= sc; d = reach; }
    if (d < .18) d = .18;
    var ck = (d * d - L1 * L1 - L2e * L2e) / (2 * L1 * L2e);
    var bend = Math.acos(clamp(ck, -1, 1));
    var kk = L.front ? -bend : bend;
    var a1 = Math.atan2(dzz, -dy) - Math.atan2(L2e * Math.sin(kk), L1 + L2e * Math.cos(kk));
    hip.rotation.set(-a1, 0, 0);
    L.lower.rotation.set(-kk, 0, 0);
    L.hoof.rotation.set(a1 + kk, 0, 0);
    hip.updateMatrixWorld(true);
    var foot = new T.Vector3();
    L.hoof.getWorldPosition(foot);
    return {
      x: +fx.toFixed(3), z: +fz.toFixed(3), ground: +gy.toFixed(3),
      footY: +(foot.y - pad).toFixed(4), err: +(foot.y - pad - gy).toFixed(4),
      reached: reached, extend: +ext.toFixed(4)
    };
  }

  /* state: { x,z,heading,time,distance,speed,heightAt,clip,local } */
  MOUNTS.pose = function (rec, st) {
    if (!rec) return null;
    if (rec.imported) return poseImported(rec, st);
    st = st || {};
    rec._heightAt = st.heightAt;
    var tpl = rec.template, S = tpl.spec;
    var x = st.x || 0, z = st.z || 0;
    var root = rec.root;
    var heading = st.heading === undefined ? 0 : st.heading;
    var terrainPitch = 0;
    if (!st.local) {
      var groundY = st.heightAt ? st.heightAt(x, z) : 0;
      root.position.set(x, groundY, z);
      if (st.heightAt) {
        var forwardX = Math.sin(heading), forwardZ = Math.cos(heading);
        var aheadY = st.heightAt(x + forwardX * 1.05, z + forwardZ * 1.05);
        var behindY = st.heightAt(x - forwardX * 1.05, z - forwardZ * 1.05);
        terrainPitch = Math.atan2(aheadY - behindY, 2.10);
      }
      root.rotation.set(-terrainPitch, heading, 0);
    }
    var time = st.time || 0, distance = st.distance || 0, speed = st.speed || 0;
    var reduced = !!st.reducedMotion;
    var isRest = st.clip === 'kneel' || st.clip === 'sink' || st.clip === 'rest';
    var moving = speed > .04 && !isRest && !reduced;
    var clipName = st.clip || (reduced ? 'idle' : (moving ? (speed > 1.5 ? 'gallop' : 'walk') : 'idle'));
    if (!rec.actions[clipName]) clipName = 'idle';
    var runGait = clipName === 'gallop' || clipName === 'run';
    setClip(rec, clipName);
    var stride = runGait ? S.leg.gallop : S.leg.stride;
    var mixTime;
    if (reduced) mixTime = (rec.actions[clipName].getClip().duration || 1) * .18;
    else if (isRest) mixTime = rec.actions[clipName].getClip().duration;
    else if (moving) mixTime = (distance / stride) * (rec.actions[clipName].getClip().duration || 1);
    else mixTime = time * (clipName === 'idle' ? .19 : .35);
    rec.mixer.setTime(mixTime);
    root.updateMatrixWorld(true);
    rec.contacts = [];
    if (isRest) {
      var padR = S.leg.pad;
      Object.keys(rec.legs).forEach(function (ln) {
        var L = rec.legs[ln];
        L.hoof.position.y = -S.leg.lower;
        L.hoof.updateMatrixWorld(true);
        var p = new T.Vector3();
        L.hoof.getWorldPosition(p);
        var gy = st.heightAt ? st.heightAt(p.x, p.z) : 0;
        rec.contacts.push({
          leg: ln, x: +p.x.toFixed(3), z: +p.z.toFixed(3), ground: +gy.toFixed(3),
          footY: +(p.y - padR).toFixed(4), err: +(p.y - padR - gy).toFixed(4),
          reached: true, folded: true
        });
      });
    } else {
      var phase = moving ? distance / stride : time * .10;
      var offsets = rec.kind === 'horse'
        ? (runGait ? { HL: 0, HR: .12, FL: .45, FR: .57 } : { HL: 0, FL: .25, HR: .5, FR: .75 })
        : { HL: 0, FL: .025, HR: .5, FR: .525 };
      var duty = rec.kind === 'horse' ? (runGait ? .36 : .62) : (runGait ? .40 : .64);
      Object.keys(rec.legs).forEach(function (ln) {
        var L = rec.legs[ln];
        var p = (phase + (offsets[ln] || 0)) % 1;
        if (p < 0) p += 1;
        var dz, lift;
        if (!moving) { dz = 0; lift = 0; }
        else if (p < duty) {
          dz = stride * (.5 * duty - p);
          lift = 0;
        } else {
          var u = (p - duty) / (1 - duty);
          dz = stride * duty * (-.5 + u);
          lift = Math.sin(Math.PI * u) * (runGait ? .14 : .060);
        }
        rec.contacts.push(Object.assign({ leg: ln }, poseLeg(rec, L, dz, lift, root, rec.body)));
      });
    }
    rec.state = { time: time, distance: distance, speed: speed, clip: clipName, x: x, z: z, heading: heading, terrainPitch: terrainPitch, reducedMotion: reduced };
    if (rec.rider && rec.reins && rec.reins.length === 2) {
      var anchors = rec.bridle.anchors;
      [anchors.L, anchors.R].forEach(function (anchor, i) {
        var side = i === 0 ? -1 : 1;
        var hand = rec.rider.hands[i];
        hand.updateMatrixWorld(true);
        anchor.updateMatrixWorld(true);
        var hp = new T.Vector3(); hand.getWorldPosition(hp); rec.root.worldToLocal(hp);
        var bp = new T.Vector3(); anchor.getWorldPosition(bp); rec.root.worldToLocal(bp);
        var pts = [];
        for (var k = 0; k < 7; k++) {
          var t = k / 6;
          var p = new T.Vector3().lerpVectors(bp, hp, t);
          var bow = Math.sin(Math.PI * t);
          p.x += side * bow * (i === 0 ? .020 : .060);
          p.y -= bow * .036;
          p.z += bow * .020;
          pts.push(p);
        }
        updateRein(rec.reins[i], pts);
      });
    }
    return rec;
  };

  MOUNTS.info = function (rec) {
    if (!rec) return null;
    if (rec.imported) return importedInfo(rec);
    var s = rec.state || {};
    var attr = rec.mesh.geometry.attributes.position;
    var reached = rec.contacts.every(function (c) { return c.reached; });
    var maxErr = rec.contacts.reduce(function (m, c) { return Math.max(m, Math.abs(c.err)); }, 0);
    return {
      source: 'generated', version: MOUNTS.version, kind: rec.kind,
      mesh: rec.mesh.name, vertices: attr.count,
      triangles: rec.mesh.geometry.index ? rec.mesh.geometry.index.count / 3 : attr.count / 3,
      bones: rec.mesh.skeleton.bones.length,
      clips: Object.keys(rec.actions), active: rec.active,
      time: +(s.time || 0).toFixed(4), distance: +(s.distance || 0).toFixed(4), speed: +(s.speed || 0).toFixed(3),
      terrainPitch: +(s.terrainPitch || 0).toFixed(5),
      contacts: rec.contacts, reachedAll: reached, maxContactErr: +maxErr.toFixed(4),
      rest: rec.active === 'kneel' || rec.active === 'sink' || rec.active === 'rest',
      rider: !!rec.rider, tack: !!rec.tack, reins: rec.reins ? rec.reins.length : 0,
      staticMergeSafe: rec.root.userData.keep === true && rec.mesh.userData.dynamicRoot === true
    };
  };
  MOUNTS.meta = function () { return JSON.parse(JSON.stringify(META)); };
  MOUNTS.templateInfo = function (kind) {
    var t = makeTemplate(kind), g = t.mesh.geometry;
    return {
      kind: kind, vertices: g.attributes.position.count,
      triangles: g.index ? g.index.count / 3 : g.attributes.position.count / 3,
      bones: t.bones.length,
      clips: t.clips.map(function (c) { return { name: c.name, duration: c.duration }; })
    };
  };
  MOUNTS.reset = function () {
    INSTANCES.forEach(function (r) {
      r.mesh.skeleton.pose();
      r.mesh.updateMatrixWorld(true);
    });
  };
/* ==========================================================================
   * Opt-in imported mount runtime.
   *
   * The shipped procedural mounts above remain a separate fallback path. This
   * block only runs for a private harness that calls MOUNTS.preload and then
   * MOUNTS.make(species, { source: 'imported' }). No public page loads it.
   * ======================================================================== */
  var IMPORTED = Object.create(null);
  var IMPORT_DIAGNOSTICS = [];
  var IMPORT_LIMIT_TRIANGLES = 35000;

  var IMPORT_SPEC = {
    horse: {
      targetLength: 2.45,
      contactRadius: .12,
      hide: ['Object_21', 'Object_18', 'Object_19'],
      seatBones: ['Spine.002_05', 'Spine.003_020', 'Spine.001_04'],
      packBones: ['Spine.002_05', 'Spine.003_020'],
      headBone: 'Head_024',
      neckBone: 'Neck.001_023',
      contacts: { FL:'Foot.F.L_032', FR:'Foot.F.R_037', BL:'Foot.B.L_010', BR:'Foot.B.R_019' },
      clips: { idle:'Armature|ArmatureAction', walk:'Armature|Walk', gallop:'Armature|Run', run:'Armature|Run', stop:'Armature|Run_To_Stop' },
      // Measured from deformed sole contacts in evidence/mount-stride-measure.json.
      strides: { walk:.8472, run:1.0059 },
      stance: {
        walk: { FL:[.6335,.8944], FR:[.1677,.3975], BL:[.1366,.2547], BR:[.8137,1.0497] },
        run: { FL:[.9255,1.2360], FR:[.1925,.4596], BL:[.6211,.9938], BR:[.8820,1.0932] }
      },
      idleRate: .19
    },
    camel: {
      targetLength: 2.72,
      contactRadius: .20,
      hide: [],
      seatBones: ['Bip01 Spine2_019', 'Bip01 Spine1_018', 'Bip01 Spine_05'],
      packBones: ['Bip01 Spine2_019', 'Bip01 Spine1_018'],
      headBone: 'Bip01 Head_027',
      neckBone: 'Bip01 Neck_020',
      contacts: { FL:'Bip01 L Hand_00', FR:'Bip01 R Hand_032', BL:'Bip01 L Foot_09', BR:'Bip01 R Foot_015' },
      clips: { idle:'Take 001', walk:'Take 001_1', graze:'Take 001_2', rest:'Take 001_3', run:'Take 001_4' },
      // Same sole-contact method; the source walk clip has uneven front/hind
      // excursion and a small ground penetration, recorded as visible defects.
      strides: { walk:.5296, run:.5497 },
      stance: {
        walk: { FL:[.2919,.3540], FR:[.7764,.8509], BL:[.0373,.1677], BR:[.0621,.3106] },
        run: { FL:[.6460,.7640], FR:[.7019,1.0559], BL:[.3727,.5590], BR:[.6273,.7453] }
      },
      idleRate: .16,
      rejectedForPackedRest: 'Take 001_3'
    }
  };

  function importDiagnostic(species, url) {
    var entry = { species:species, url:url, state:'pending', error:null,
      startedAt:Date.now(), elapsedMs:null, bytes:null, sha256:null, checks:[] };
    IMPORT_DIAGNOSTICS.push(entry);
    return entry;
  }

  function hexDigest(buffer) {
    return Array.prototype.map.call(new Uint8Array(buffer), function (b) {
      return b.toString(16).padStart(2, '0');
    }).join('');
  }

  function importCheck(diag, name, pass, detail) {
    diag.checks.push({ name:name, pass:!!pass, detail:detail === undefined ? null : detail });
    if (!pass) throw new Error(name + (detail ? ': ' + detail : ''));
  }

  function validateImportedTemplate(gltf, spec, diag) {
    var raw = gltf.parser && gltf.parser.json || gltf;
    importCheck(diag, 'glTF 2.0 asset', gltf.asset && /^2\./.test(gltf.asset.version), gltf.asset && gltf.asset.version);
    var required = (raw.extensionsRequired || []).filter(function (name) {
      return name !== 'KHR_mesh_quantization';
    });
    importCheck(diag, 'no unsupported required extension', required.length === 0, required);
    var meshes = [], skinned = [], bones = {}, triangles = 0, vertices = 0;
    var box = new T.Box3();
    gltf.scene.updateMatrixWorld(true);
    gltf.scene.traverse(function (o) {
      if (o.isBone) bones[o.name] = o;
      if (!o.isMesh && !o.isSkinnedMesh) return;
      meshes.push(o);
      if (o.isSkinnedMesh) skinned.push(o);
      var attr = o.geometry.attributes && o.geometry.attributes.position;
      if (attr) vertices += attr.count;
      triangles += o.geometry.index ? o.geometry.index.count / 3 : (attr ? attr.count / 3 : 0);
      box.expandByObject(o);
    });
    importCheck(diag, 'skinned geometry present', skinned.length > 0);
    importCheck(diag, 'within triangle ceiling', triangles <= IMPORT_LIMIT_TRIANGLES, triangles);
    importCheck(diag, 'animation clips present', (gltf.animations || []).length > 0);
    importCheck(diag, 'finite bounds', box.isEmpty() === false && [box.min.x,box.min.y,box.min.z,box.max.x,box.max.y,box.max.z].every(Number.isFinite));
    function hasBone(name) {
      if (bones[name]) return true;
      var wanted = mountNodeKey(name);
      return Object.keys(bones).some(function (key) { return mountNodeKey(key) === wanted; });
    }
    [spec.headBone, spec.neckBone].concat(Object.keys(spec.contacts).map(function (k) { return spec.contacts[k]; }))
      .forEach(function (name) { importCheck(diag, 'attachment/contact bone ' + name, hasBone(name)); });
    importCheck(diag, 'seat bone', spec.seatBones.some(hasBone), spec.seatBones);
    return { meshes:meshes, skinned:skinned, bones:bones, triangles:Math.round(triangles), vertices:vertices, box:box };
  }

  function loadImportedTemplate(species, config) {
    var spec = IMPORT_SPEC[species];
    if (!spec) return Promise.reject(new Error('unknown imported mount species: ' + species));
    if (typeof config === 'string') config = { url:config };
    config = config || {};
    if (IMPORTED[species] && IMPORTED[species].url === config.url) {
      return Promise.resolve({ species:species, url:config.url, state:'loaded', cached:true });
    }
    if (!window.THREE || !T.GLTFLoader || !T.SkeletonUtils) {
      var unavailable = importDiagnostic(species, config.url || '');
      unavailable.state = 'failed'; unavailable.error = 'GLTFLoader or SkeletonUtils is not loaded';
      return Promise.resolve({ species:species, url:config.url, state:'failed', error:unavailable.error });
    }
    if (!config.url) {
      var missing = importDiagnostic(species, '');
      missing.state = 'failed'; missing.error = 'manifest entry has no url';
      return Promise.resolve({ species:species, url:'', state:'failed', error:missing.error });
    }
    var diag = importDiagnostic(species, config.url);
    var start = Date.now();
    var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timeoutMs = config.timeoutMs || 8000;
    var timer = setTimeout(function () { if (controller) controller.abort(); }, timeoutMs);
    return fetch(config.url, { signal:controller && controller.signal, cache:'no-store' })
      .then(function (response) {
        if (!response.ok) throw new Error('HTTP ' + response.status + ' while fetching mount');
        return response.arrayBuffer();
      })
      .then(function (buffer) {
        diag.bytes = buffer.byteLength;
        if (config.maxBytes && buffer.byteLength > config.maxBytes) throw new Error('mount exceeds byte budget');
        if (!config.sha256) throw new Error('manifest entry has no expected SHA-256');
        return crypto.subtle.digest('SHA-256', buffer).then(function (digest) { return { buffer:buffer, digest:hexDigest(digest) }; });
      })
      .then(function (payload) {
        diag.sha256 = payload.digest;
        if (payload.digest !== String(config.sha256).toLowerCase()) throw new Error('mount SHA-256 mismatch');
        var base = new URL(config.url, location.href);
        base.hash = ''; base.search = '';
        base = base.href.replace(/[^/]*$/, '');
        return new Promise(function (resolve, reject) {
          new T.GLTFLoader().parse(payload.buffer, base, resolve, reject);
        });
      })
      .then(function (gltf) {
        var inventory = validateImportedTemplate(gltf, spec, diag);
        var clips = {}, rawClips = {};
        (gltf.animations || []).forEach(function (clip) {
          rawClips[clip.name] = clip;
          var shortName = clip.name.split('|').pop().toLowerCase();
          if (!clips[shortName]) clips[shortName] = clip.name;
        });
        IMPORTED[species] = {
          species:species, url:config.url, sha256:diag.sha256, bytes:diag.bytes,
          gltf:gltf, spec:spec, inventory:inventory, rawClips:rawClips, shortClips:clips,
          cycleDistance:Number(config.cycleDistance) || null,
          diagnostics:diag
        };
        diag.state = 'loaded';
        diag.elapsedMs = Date.now() - start;
        return { species:species, url:config.url, state:'loaded', bytes:diag.bytes, sha256:diag.sha256,
          triangles:inventory.triangles, elapsedMs:diag.elapsedMs, diagnostics:diag };
      })
      .catch(function (error) {
        diag.state = 'failed';
        diag.error = String(error && error.message || error);
        diag.elapsedMs = Date.now() - start;
        delete IMPORTED[species];
        return { species:species, url:config.url, state:'failed', error:diag.error,
          bytes:diag.bytes, sha256:diag.sha256, elapsedMs:diag.elapsedMs, diagnostics:diag };
      })
      .then(function (result) { clearTimeout(timer); return result; });
  }

  /* Resolve a manifest of { species: {url, sha256, timeoutMs} } without
     throwing: a failed asset leaves that species absent and records why. */
  MOUNTS.preload = function (manifest, options) {
    options = options || {};
    var entries = Object.keys(manifest || {});
    var loads = entries.map(function (species) {
      var config = typeof manifest[species] === 'string' ? { url:manifest[species] } : Object.assign({}, manifest[species]);
      if (config.timeoutMs === undefined) config.timeoutMs = options.timeoutMs;
      if (config.maxBytes === undefined) config.maxBytes = options.maxBytes;
      return loadImportedTemplate(species, config);
    });
    return Promise.all(loads).then(function (results) {
      return { ok:results.every(function (r) { return r.state === 'loaded'; }), results:results };
    });
  };

  MOUNTS.ready = function (species) {
    return species ? !!IMPORTED[species] : Object.keys(IMPORTED).length > 0;
  };
  MOUNTS.diagnostics = function () { return IMPORT_DIAGNOSTICS.map(function (d) { return JSON.parse(JSON.stringify(d)); }); };
  MOUNTS.clearDiagnostics = function () { IMPORT_DIAGNOSTICS.length = 0; };
  MOUNTS.importedMeta = function (species) {
    var t = IMPORTED[species];
    if (!t) return null;
    return { species:species, url:t.url, sha256:t.sha256, bytes:t.bytes,
      triangles:t.inventory.triangles, vertices:t.inventory.vertices,
      bones:Object.keys(t.inventory.bones).length,
      clips:Object.keys(t.rawClips), cycleDistance:t.cycleDistance,
      rejectedForPackedRest:t.spec.rejectedForPackedRest || null };
  };

  function mountNodeKey(name) {
    // GLTFLoader/PropertyBinding sanitise spaces and punctuation. Match the
    // authored bone identity rather than assuming the exporter's spelling
    // survives, while never suffix-matching an unrelated node.
    return String(name).toLowerCase().replace(/[^a-z0-9]/g, '');
  }
  function findNamedNode(root, name) {
    var found = null, wanted = mountNodeKey(name);
    root.traverse(function (o) {
      if (found) return;
      if (o.name === name || mountNodeKey(o.name) === wanted) found = o;
    });
    return found;
  }

  function buildImportedAttachments(scene, spec) {
    var seatBone = null, packBone = null;
    for (var i = 0; i < spec.seatBones.length && !seatBone; i++) seatBone = findNamedNode(scene, spec.seatBones[i]);
    for (var j = 0; j < spec.packBones.length && !packBone; j++) packBone = findNamedNode(scene, spec.packBones[j]);
    var head = findNamedNode(scene, spec.headBone);
    var neck = findNamedNode(scene, spec.neckBone);
    function anchor(parent, name) {
      if (!parent) return null;
      var node = new T.Object3D();
      node.name = name;
      parent.add(node);
      return node;
    }
    var attachments = {
      seat:anchor(seatBone, 'Mount.Seat'), pack:anchor(packBone, 'Mount.Pack'),
      head:anchor(head, 'Mount.Bridle'), neck:anchor(neck, 'Mount.Neck'),
      contacts:{}, bones:{ seat:seatBone, pack:packBone, head:head, neck:neck }
    };
    Object.keys(spec.contacts).forEach(function (key) {
      var bone = findNamedNode(scene, spec.contacts[key]);
      attachments.contacts[key] = attachmentContact(bone);
      attachments.bones[key] = bone;
    });
    function attachmentContact(bone) { return bone; }
    return attachments;
  }

  function gaitKeyForImportedClip(rec, clipName) {
    var clips = rec.spec.clips;
    for (var key in clips) if (clips[key] === clipName) return key === 'gallop' ? 'run' : key;
    return null;
  }

  function strideForImportedClip(rec, clipName) {
    var key = gaitKeyForImportedClip(rec, clipName);
    return key && rec.spec.strides ? rec.spec.strides[key] || null : null;
  }

  function stanceForImportedClip(rec, clipName, leg) {
    var key = gaitKeyForImportedClip(rec, clipName);
    var entry = key && rec.spec.stance && rec.spec.stance[key];
    return entry ? entry[leg] || null : null;
  }

  function chooseImportedClipName(rec, requested) {
    if (requested) {
      var byShort = rec.shortClips[String(requested).toLowerCase()];
      if (byShort && rec.actions[byShort]) return byShort;
      if (rec.actions[requested]) return requested;
    }
    var speed = rec.state && rec.state.speed || 0;
    var key = speed > 1.5 ? 'run' : speed > .04 ? 'walk' : 'idle';
    return rec.spec.clips[key] || rec.spec.clips.gallop || rec.spec.clips.walk || rec.spec.clips.idle;
  }

  function setImportedClip(rec, name) {
    if (!rec.actions[name]) name = rec.spec.clips.idle;
    if (rec.active === name) return rec.actions[name];
    Object.keys(rec.actions).forEach(function (key) { rec.actions[key].stop(); });
    var action = rec.actions[name];
    action.reset().play();
    action.setEffectiveWeight(1);
    rec.active = name;
    return action;
  }

  function deformedMeshBounds(meshes) {
    var box = new T.Box3(), v = new T.Vector3();
    meshes.forEach(function (mesh) {
      var hidden = false;
      for (var n = mesh; n; n = n.parent) if (n.visible === false) hidden = true;
      if (hidden) return;
      var attr = mesh.geometry.attributes && mesh.geometry.attributes.position;
      if (!attr) return;
      for (var i = 0; i < attr.count; i++) {
        if (mesh.isSkinnedMesh && mesh.skeleton) mesh.boneTransform(i, v);
        else v.fromBufferAttribute(attr, i);
        v.applyMatrix4(mesh.matrixWorld);
        box.expandByPoint(v);
      }
    });
    return box.isEmpty() ? null : box;
  }

  /* A single frame is not a stable measuring pose: the camel is authored at
     1/100 scale and its idle clip changes extent. Union the deformed bounds
     over the idle clip so scale and the ground offset are clip-independent. */
  function deformedBoundsOverClip(meshes, mixer, action, clipDuration, samples) {
    var union = new T.Box3(), box;
    var count = samples || 8;
    for (var i = 0; i < count; i++) {
      var t = clipDuration * i / count;
      if (action) action.time = t;
      mixer.setTime(t);
      meshes.forEach(function (mesh) { mesh.updateMatrixWorld(true); });
      box = deformedMeshBounds(meshes);
      if (box) union.union(box);
    }
    if (action) action.time = 0;
    mixer.setTime(0);
    meshes.forEach(function (mesh) { mesh.updateMatrixWorld(true); });
    return union.isEmpty() ? null : union;
  }

  function makeImported(species, opts) {
    var template = IMPORTED[species];
    if (!template) throw new Error('imported ' + species + ' has not loaded; keep the fallback');
    opts = opts || {};
    var scene = T.SkeletonUtils.clone(template.gltf.scene);
    scene.userData.keep = true;
    scene.userData.dynamicRoot = true;
    var root = new T.Group();
    root.name = 'Imported ' + species + ' mount';
    root.userData.keep = true;
    root.userData.dynamicRoot = true;
    root.add(scene);
    template.spec.hide.forEach(function (name) {
      var node = findNamedNode(scene, name);
      if (node) node.visible = false;
    });
    var meshes = [], bones = {}, skinned = [], materials = [];
    scene.traverse(function (o) {
      if (o.isBone) bones[o.name] = o;
      if (!o.isMesh && !o.isSkinnedMesh) return;
      o.userData.keep = true;
      o.userData.dynamicRoot = true;
      o.castShadow = true;
      o.receiveShadow = true;
      o.frustumCulled = false;
      meshes.push(o);
      if (o.isSkinnedMesh) skinned.push(o);
      var list = Array.isArray(o.material) ? o.material : [o.material];
      list.forEach(function (material) {
        if (!material) return;
        if (materials.indexOf(material) < 0) materials.push(material);
        material.flatShading = true;
        material.needsUpdate = true;
      });
    });
    var mixer = new T.AnimationMixer(scene);
    var actions = {};
    Object.keys(template.rawClips).forEach(function (name) {
      actions[name] = mixer.clipAction(template.rawClips[name]);
    });
    var idleName = template.spec.clips.idle;
    Object.keys(actions).forEach(function (name) { actions[name].stop(); });
    if (actions[idleName]) {
      actions[idleName].reset().play();
      actions[idleName].setEffectiveWeight(1);
      mixer.setTime(0);
    }
    scene.updateMatrixWorld(true);
    // Box3 on a SkinnedMesh uses the undeformed bounds, so normalise from the
    // actual skinned vertices, unioned across the idle clip.
    var idleAction = actions[idleName];
    var idleDuration = idleAction ? idleAction.getClip().duration : 0;
    var base = deformedBoundsOverClip(meshes, mixer, idleAction, idleDuration, 8);
    if (!base) throw new Error('imported ' + species + ' has no measurable geometry');
    var baseSize = base.getSize(new T.Vector3());
    var sourceLength = Math.max(baseSize.x || 1, baseSize.z || baseSize.y || 1);
    var scale = template.spec.targetLength / sourceLength;
    scene.scale.setScalar(scale);
    scene.updateMatrixWorld(true);
    var scaled = deformedBoundsOverClip(meshes, mixer, idleAction, idleDuration, 8);
    var center = scaled.getCenter(new T.Vector3());
    scene.position.x -= center.x;
    scene.position.z -= center.z;
    scene.position.y -= scaled.min.y;
    scene.updateMatrixWorld(true);
    var attachments = buildImportedAttachments(scene, template.spec);
    var rec = {
      kind:species, imported:true, root:root, scene:scene, mesh:skinned[0] || meshes[0],
      meshes:meshes, materials:materials, bones:bones, attachments:attachments,
      mixer:mixer, actions:actions, active:null, contacts:[], template:template, spec:template.spec,
      shortClips:template.shortClips,
      cycleDistance:Number(opts.cycleDistance) || template.cycleDistance || null,
      normaliseScale:scale, sourceLength:sourceLength, targetLength:template.spec.targetLength,
      clipOffset:Number(opts.clipOffset) || 0,
      state:{ time:0, distance:0, speed:0, clip:'idle', reducedMotion:false }
    };
    INSTANCES.push(rec);
    setImportedClip(rec, idleName);
    mixer.setTime(0);
    root.updateMatrixWorld(true);
    buildImportedSoleAnchors(rec);
    return rec;
  }

  MOUNTS.attachment = function (rec, name) {
    if (!rec || !rec.imported || !rec.attachments) return null;
    if (name === 'fl' || name === 'FL') return rec.attachments.contacts.FL;
    if (name === 'fr' || name === 'FR') return rec.attachments.contacts.FR;
    if (name === 'bl' || name === 'BL') return rec.attachments.contacts.BL;
    if (name === 'br' || name === 'BR') return rec.attachments.contacts.BR;
    return rec.attachments[name] || null;
  };
  MOUNTS.attachmentNames = function (rec) {
    if (!rec || !rec.imported) return [];
    return ['seat', 'pack', 'head', 'neck', 'FL', 'FR', 'BL', 'BR'];
  };

  function buildImportedSoleAnchors(rec) {
    var out = {};
    var v = new T.Vector3();
    Object.keys(rec.attachments.contacts).forEach(function (key) {
      var bone = rec.attachments.contacts[key];
      if (!bone) return;
      var boneWorld = bone.getWorldPosition(new T.Vector3());
      var best = null, bestY = Infinity;
      var radius = (rec.spec.contactRadius || .15) * 1.5;
      rec.meshes.forEach(function (mesh) {
        if (!mesh.isSkinnedMesh || !mesh.skeleton) return;
        var attr = mesh.geometry.attributes.position;
        if (!attr) return;
        for (var i = 0; i < attr.count; i++) {
          mesh.boneTransform(i, v);
          v.applyMatrix4(mesh.matrixWorld);
          var dx = v.x - boneWorld.x, dz = v.z - boneWorld.z;
          if (dx*dx + dz*dz > radius*radius) continue;
          if (v.y < bestY) { bestY = v.y; best = v.clone(); }
        }
      });
      var local = best ? bone.worldToLocal(best.clone()) : new T.Vector3(0, -.08, 0);
      var anchor = new T.Object3D();
      anchor.name = 'Mount.Sole.' + key;
      anchor.position.copy(local);
      bone.add(anchor);
      out[key] = anchor;
    });
    rec.soles = out;
    rec.root.updateMatrixWorld(true);
    return out;
  }

  function solveImportedLeg(rec, leg, target) {
    var foot = rec.attachments.contacts[leg];
    var sole = rec.soles && rec.soles[leg];
    if (!foot || !sole) return { attempted:false, error:null };
    var chain = [], node = foot.parent;
    for (var i = 0; i < 3 && node && node.isBone; i++, node = node.parent) chain.push(node);
    if (!chain.length) return { attempted:false, error:null };
    var startError = sole.getWorldPosition(new T.Vector3()).distanceTo(target);
    var q = new T.Quaternion(), parentQ = new T.Quaternion(), localQ = new T.Quaternion();
    var joint = new T.Vector3(), end = new T.Vector3(), v1 = new T.Vector3(), v2 = new T.Vector3();
    function desiredFoot() {
      var soleWorld = sole.getWorldPosition(new T.Vector3());
      var footWorld = foot.getWorldPosition(new T.Vector3());
      return target.clone().sub(soleWorld.sub(footWorld));
    }
    for (var iteration = 0; iteration < 3; iteration++) {
      for (var c = 0; c < chain.length; c++) {
        var bone = chain[c];
        bone.updateMatrixWorld(true);
        joint.copy(bone.getWorldPosition(new T.Vector3()));
        end.copy(foot.getWorldPosition(new T.Vector3()));
        var desired = desiredFoot();
        v1.copy(end).sub(joint);
        v2.copy(desired).sub(joint);
        if (v1.lengthSq() < 1e-10 || v2.lengthSq() < 1e-10) continue;
        v1.normalize(); v2.normalize();
        var dot = Math.max(-1, Math.min(1, v1.dot(v2)));
        var angle = Math.acos(dot);
        if (angle < 1e-4) continue;
        angle = Math.min(angle, .18);
        var axis = new T.Vector3().crossVectors(v1, v2);
        if (axis.lengthSq() < 1e-12) continue;
        axis.normalize();
        q.setFromAxisAngle(axis, angle);
        bone.parent.getWorldQuaternion(parentQ);
        localQ.copy(parentQ).invert().multiply(q).multiply(parentQ);
        bone.quaternion.premultiply(localQ);
        bone.updateMatrixWorld(true);
      }
      if (sole.getWorldPosition(new T.Vector3()).distanceTo(target) < .006) break;
    }
    var endError = sole.getWorldPosition(new T.Vector3()).distanceTo(target);
    rec.contactCorrection = rec.contactCorrection || { attempted:0, corrected:0, failed:0, maxError:0, feet:{} };
    if (!rec.contactCorrection.feet) rec.contactCorrection.feet = {};
    rec.contactCorrection.attempted++;
    rec.contactCorrection.maxError = Math.max(rec.contactCorrection.maxError, +startError.toFixed(4));
    if (endError < .025) rec.contactCorrection.corrected++;
    else rec.contactCorrection.failed++;
    return { attempted:true, startError:+startError.toFixed(4), error:+endError.toFixed(4), corrected:endError < .025 };
  }

  /* Rejected default: current-sole IK does not repair the imported clips.
     Corrected world-space probes measure horse walk 0.2706 m -> 0.2853 m and
     gallop 0.7686 m -> 0.9558 m of stance travel, with solver failures. It
     stays opt-in and off. Evidence: evidence/mount-horse-slip-probe.json */
  function poseImportedContact(rec, st, cycle, clipName) {
    rec.contactCorrection = null;
    if (st.correctContact !== true) return;
    if (!rec.soles || !(cycle > 0) || !(st.speed > .04)) return;
    var action = rec.actions[rec.active];
    if (!action) return;
    var duration = action.getClip().duration || 1;
    var phase = (((action.time || 0) % duration) + duration) % duration / duration;
    var heading = Number(st.heading) || 0;
    var forward = new T.Vector3(Math.sin(heading), 0, Math.cos(heading));
    rec.contactCorrection = { attempted:0, corrected:0, failed:0, maxError:0, feet:{} };
    Object.keys(rec.soles).forEach(function (leg) {
      var interval = stanceForImportedClip(rec, clipName, leg);
      if (!interval) return;
      var inside = interval[1] > 1
        ? (phase >= interval[0] || phase <= interval[1] - 1)
        : (phase >= interval[0] && phase <= interval[1]);
      if (!inside) return;
      var phaseSince = phase >= interval[0] ? phase - interval[0] : phase + 1 - interval[0];
      var sole = rec.soles[leg].getWorldPosition(new T.Vector3());
      var target = sole.clone().addScaledVector(forward, -phaseSince * cycle);
      if (typeof st.pathAt === 'function') {
        var startDistance = Math.max(0, (Number(st.distance) || 0) - phaseSince * cycle);
        var path = st.pathAt(startDistance);
        if (path && Number.isFinite(path.x) && Number.isFinite(path.z)) {
          var localSide = rec.root.worldToLocal(sole.clone());
          var startHeading = Number(path.heading) || heading;
          target.set(path.x + Math.sin(startHeading) * localSide.x + Math.cos(startHeading) * localSide.z,
            sole.y,
            path.z + Math.cos(startHeading) * localSide.x - Math.sin(startHeading) * localSide.z);
          // The side transform above is only a bench fallback; an authored
          // path may instead expose the exact footprint directly.
          if (path.footprint) target.set(path.footprint.x, sole.y, path.footprint.z);
        }
      }
      target.y = typeof st.heightAt === 'function' ? st.heightAt(target.x, target.z) : 0;
      var result = solveImportedLeg(rec, leg, target);
      rec.contactCorrection.feet[leg] = Object.assign({ target:target.toArray().map(function (n) { return +n.toFixed(3); }) }, result);
    });
    rec.root.updateMatrixWorld(true);
  }

  /* ---- private faceless rider -------------------------------------------
     The live Suraqah figure in hijrah.js is merged into one static mesh, so it
     cannot be re-parented onto a moving skeleton. This is a separate maquette
     built in the same approved language (no eyes, nose or mouth; headcloth
     bound; robe over the saddle) for private attachment testing only. It is
     not wired into any route and is not an accepted depiction. */
  function facelessRider(opts) {
    opts = opts || {};
    var g = new T.Group();
    g.name = 'Faceless rider (private)';
    var robe = opts.robe === undefined ? 0x8a6a4c : opts.robe;
    var robeD = opts.robeDark === undefined ? 0x624a33 : opts.robeDark;
    var skin = opts.skin === undefined ? 0x9a7a5c : opts.skin;
    var cloth = opts.cloth === undefined ? 0x4a3a28 : opts.cloth;
    var mats = {};
    function mat(color) {
      var key = 'c' + color;
      /* glTF materials arrive linearised; a procedural hex is sRGB, so without
         this the robe renders a pale cream beside the horse's brown hide. */
      if (!mats[key]) mats[key] = new T.MeshLambertMaterial({ color: new T.Color(color).convertSRGBToLinear() });
      return mats[key];
    }
    function part(parent, geo, color, x, y, z, rx, ry, rz) {
      var m = new T.Mesh(geo, mat(color));
      m.position.set(x || 0, y || 0, z || 0);
      m.rotation.set(rx || 0, ry || 0, rz || 0);
      m.castShadow = true; m.receiveShadow = true;
      parent.add(m);
      return m;
    }
    /* hips at the origin: the seat bone is the anchor, so y=0 is the saddle */
    var hips = part(g, new T.SphereGeometry(.19, 10, 7), robeD, 0, .03, 0);
    hips.name = 'Rider.Hip';
    hips.scale.set(1, .62, .82);
    part(g, new T.CylinderGeometry(.155, .185, .5, 8), robe, 0, .34, 0);
    var shoulders = part(g, new T.SphereGeometry(.165, 10, 7), robe, 0, .6, 0);
    shoulders.scale.set(1.08, .62, .86);
    part(g, new T.CylinderGeometry(.055, .062, .09, 7), skin, 0, .68, 0);
    var head = part(g, new T.SphereGeometry(.098, 10, 8), skin, 0, .77, 0);
    head.scale.set(.94, 1, .96);
    /* headcloth: a dome and a band, no face geometry of any kind */
    part(g, new T.SphereGeometry(.108, 10, 8, 0, Math.PI * 2, 0, Math.PI * .58), cloth, 0, .785, 0);
    part(g, new T.CylinderGeometry(.108, .108, .045, 9), cloth, 0, .742, 0);
    /* headcloth bound at the brow, as on the live Suraqah figure: a dome and a
       band, no drape and no face geometry of any kind */
    part(g, new T.CylinderGeometry(.112, .112, .035, 9), cloth, 0, .715, 0);
    function arm(side) {
      var a = new T.Group();
      a.position.set(side * .155, .565, 0);
      g.add(a);
      part(a, new T.CylinderGeometry(.048, .054, .26, 6), robe, 0, -.13, 0);
      part(a, new T.CylinderGeometry(.042, .046, .24, 6), skin, 0, -.38, 0);
      var hand = new T.Object3D();
      hand.name = side > 0 ? 'Rider.Hand.R' : 'Rider.Hand.L';
      hand.position.set(0, -.52, .015);
      a.add(hand);
      part(a, new T.SphereGeometry(.045, 6, 5), skin, 0, -.52, .015);
      return { group: a, hand: hand };
    }
    var armR = arm(1), armL = arm(-1);
    /* forward to the pommel and rein, only a slight inward tilt: a large
       z-rotation swings both hands across the midline instead of to the reins */
    armR.group.rotation.set(-.55, 0, -.06);
    armL.group.rotation.set(-.62, 0, .06);
    /* the legs drape down the saddle flap, not along the horse's spine:
       thigh from hip to knee, shin hanging outside the barrel to the boot */
    for (var lg = -1; lg <= 1; lg += 2) {
      part(g, new T.CylinderGeometry(.078, .09, .36, 7), robeD,
        lg * .2275, -.08, .22, -.915, 0, lg * .416);
      part(g, new T.CylinderGeometry(.052, .064, .35, 6), robeD,
        lg * .305, -.355, .325, .14, 0, 0);
      part(g, new T.BoxGeometry(.085, .05, .16), cloth, lg * .31, -.54, .3);
    }
    return { group: g, head: head, armR: armR, armL: armL,
      handR: armR.hand, handL: armL.hand };
  }

  MOUNTS.rider = function (rec, opts) {
    if (!rec || !rec.imported) return null;
    if (rec.rider) return rec.rider;
    var seat = rec.attachments && rec.attachments.seat;
    if (!seat) return null;
    opts = opts || {};
    var rider;
    if (window.FIGURE && typeof window.FIGURE.make === 'function' && typeof window.FIGURE.poseSeated === 'function') {
      /* Owner-directed: the acceptance-track battle-figure-craft body is the
         rider, batched surfaces and turban included. Its seated variant is
         authored in the same private builder; the procedural fallback below
         is used only when that builder is unavailable. */
      var fig = window.FIGURE.make({kit:'none'});
      window.FIGURE.poseSeated(fig, {time:opts.time || 0});
      fig.root.name = 'Battle-figure-craft seated rider';
      rider = {
        group: fig.root, source: 'battle-figure-craft', figure: fig,
        seatOffset: 0,
        handR: fig.limbs[1].grip, handL: fig.limbs[0].grip
      };
    } else {
      rider = facelessRider(opts);
      rider.source = 'procedural';
      rider.seatOffset = 0;
    }
    /* poseSeated() puts the pelvis at the rider origin; no feet-to-seat lift */
    rider.originLift = rider.seatOffset * (opts.scale || 1);
    rider.group.userData.keep = true;
    rider.group.userData.dynamicRoot = true;
    rec.root.updateMatrixWorld(true);
    /* The seat bone's local axes are not upright, so a bone-parented rider
       inherits a tilted frame. Anchor the rider to the root and drive its
       position from the seat bone each pose instead. */
    rec.root.add(rider.group);
    /* Seat the rider on the measured saddle top, not on a guessed offset. */
    var saddleBox = new T.Box3(), found = false, saddleRefs = [];
    rec.meshes.forEach(function (mesh) {
      /* Hidden defect meshes (the stretched rein in Object_21) also carry the
         Saddle material; measuring them would put the rider at the neck. */
      for (var up = mesh; up; up = up.parent) if (up.visible === false) return;
      var list = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      var isSaddle = list.some(function (m) { return m && /saddle/i.test(m.name || ''); });
      if (!isSaddle) return;
      found = true;
      var attr = mesh.geometry.attributes && mesh.geometry.attributes.position;
      if (!attr) return;
      var v = new T.Vector3();
      for (var i = 0; i < attr.count; i++) {
        if (mesh.isSkinnedMesh && mesh.skeleton) mesh.boneTransform(i, v);
        else v.fromBufferAttribute(attr, i);
        v.applyMatrix4(mesh.matrixWorld);
        saddleBox.expandByPoint(v);
        saddleRefs.push({ mesh: mesh, index: i });
      }
    });
    rider.saddleRefs = saddleRefs;
    rider.saddleVerts = saddleRefs.length;
    var seatWorld;
    if (found && !saddleBox.isEmpty()) {
      var center = saddleBox.getCenter(new T.Vector3());
      seatWorld = new T.Vector3(center.x, saddleBox.max.y - .02, center.z);
      rider.seatSource = 'saddle-top';
    } else {
      seatWorld = seat.getWorldPosition(new T.Vector3());
      rider.seatSource = 'seat-bone';
    }
    /* The seat bone's local frame is rotated relative to the body, so an
       offset expressed in bone space swings when the bone animates. Keep the
       saddle-top offset in ROOT space and follow only the bone's position. */
    var seatBoneWorld = seat.getWorldPosition(new T.Vector3());
    var rootSeat = rec.root.worldToLocal(seatBoneWorld.clone());
    var rootTop = rec.root.worldToLocal(seatWorld.clone());
    rider.anchorOffset = rootTop.clone().sub(rootSeat);
    rootTop.y -= rider.originLift || 0;
    rider.group.position.copy(rootTop);
    rider.group.updateMatrixWorld(true);
    /* Two dark leather reins, one per hand and bit ring. The right-hand line
       remains rider.rein for compatibility with the original probe. */
    var reinMaterial = new T.LineBasicMaterial({ color:new T.Color(0x3a2b1c).convertSRGBToLinear() });
    function makeRein(name) {
      var line = new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3()]),reinMaterial);
      line.name = name; line.frustumCulled = false; line.userData.keep = true; line.userData.dynamicRoot = true;
      rec.root.add(line); return line;
    }
    var rein = makeRein('Rider.Rein.R'), reinL = makeRein('Rider.Rein.L');
    rider.rein = rein;
    rider.reinL = reinL;
    rider.reins = [rein,reinL];
    rider.reinMaterial = reinMaterial;
    rider.saddleTop = found;
    rec.rider = rider;
    /* the source's Metal bit belongs to the rejected stretched rein geometry;
       a small functional replacement sits at the measured mouth station */
    if (rec.kind === 'horse') createHorseBit(rec);
    return rider;
  };

  /* Keep the rider upright and seated: the seat bone supplies height and
     fore/aft position, the root supplies heading and terrain pitch. */
  /* ---- private laden pack ------------------------------------------------
     A neutral canvas load lashed over the pack anchor: no period ornament, no
     regional claim. The anchor is the spine bone inside the body, so the load
     offset is held in ROOT space (like the rider) and the anchor supplies
     position only. Built for the 4.3/4.4 bench; not a field depiction. */
  function facelessPack(opts) {
    opts = opts || {};
    var g = new T.Group();
    g.name = 'Load (private)';
    var canvas = opts.canvas === undefined ? 0x8a7a5e : opts.canvas;
    var canvasD = opts.canvasDark === undefined ? 0x6a5c44 : opts.canvasDark;
    var rope = opts.rope === undefined ? 0x4a3d2a : opts.rope;
    var mats = {};
    function mat(color) {
      var key = 'c' + color;
      if (!mats[key]) mats[key] = new T.MeshLambertMaterial({ color: new T.Color(color).convertSRGBToLinear() });
      return mats[key];
    }
    function part(parent, geo, color, x, y, z, rx, ry, rz) {
      var m = new T.Mesh(geo, mat(color));
      m.position.set(x || 0, y || 0, z || 0);
      m.rotation.set(rx || 0, ry || 0, rz || 0);
      m.castShadow = true; m.receiveShadow = true;
      parent.add(m);
      return m;
    }
    /* Measured envelope at the pack station: the hump is a ridge, 0.12 m
       across at the crest (y 2.20) widening to 0.74 m at the barrel (y 1.60).
       No flat pad sits on a ridge, so the load is a hump saddle: two boards
       leaned against the shoulders, bars across the crest, the bale on the
       bars, and panniers hung from the board edges by visible straps.
       Children are measured FROM the pack anchor (the spine at 1.64 m). */
    var boards = [];
    for (var side = -1; side <= 1; side += 2) {
      var board = part(g, new T.BoxGeometry(.045, .40, .62), canvasD,
        side * .19, .334, -.246, 0, 0, side * .46);
      board.name = side > 0 ? 'Saddle.Board.R' : 'Saddle.Board.L';
      boards.push(board);
    }
    /* bars under the load, both within its footprint */
    var barF = part(g, new T.BoxGeometry(.30, .04, .05), rope, 0, .55, -.106);
    barF.name = 'Saddle.Bar.F';
    var barB = part(g, new T.BoxGeometry(.30, .04, .05), rope, 0, .55, -.386);
    barB.name = 'Saddle.Bar.B';
    /* the bale lies in the saddle trough, pressing the crest: it is lashed
       down, so it sits ON the ridge rather than floating above it */
    var bale = part(g, new T.BoxGeometry(.50, .16, .40), canvas, 0, .635, -.246);
    bale.name = 'Load.Bale';
    /* lashing over the bale and down between the panniers */
    part(g, new T.BoxGeometry(.52, .028, .05), rope, 0, .722, -.246);
    for (var lashS = -1; lashS <= 1; lashS += 2) {
      part(g, new T.BoxGeometry(.035, .22, .05), rope, lashS * .245, .60, -.246);
    }
    /* panniers against the flanks, hung from the board edges */
    for (var bag = -1; bag <= 1; bag += 2) {
      var pannier = part(g, new T.BoxGeometry(.20, .40, .52), canvas,
        bag * .42, -.12, -.246, 0, 0, bag * .03);
      pannier.name = bag > 0 ? 'Load.Bag.R' : 'Load.Bag.L';
      part(g, new T.BoxGeometry(.22, .05, .54), canvasD, bag * .42, .10, -.246);
      /* strap from the pannier lid up to the saddle board */
      part(g, new T.BoxGeometry(.035, .50, .05), rope,
        bag * .26, .319, -.246, 0, 0, bag * .687);
    }
    return { group: g, pad: bale, boards: boards };
  }

  MOUNTS.pack = function (rec, opts) {
    if (!rec || !rec.imported) return null;
    if (rec.pack) return rec.pack;
    var anchor = rec.attachments && rec.attachments.pack;
    if (!anchor) return null;
    opts = opts || {};
    var pack = facelessPack(opts);
    pack.group.userData.keep = true;
    pack.group.userData.dynamicRoot = true;
    rec.root.add(pack.group);
    rec.root.updateMatrixWorld(true);
    /* The anchor sits at 1.64 m inside the body; the children carry the
       measured offset up to the hump. The group itself rides on the anchor. */
    pack.anchorOffset = new T.Vector3(0, 0, 0);
    var world = anchor.getWorldPosition(new T.Vector3());
    var local = rec.root.worldToLocal(world.clone());
    pack.group.position.copy(local.add(pack.anchorOffset));
    pack.group.updateMatrixWorld(true);
    rec.pack = pack;
    return pack;
  };

  function updateImportedPack(rec) {
    var pack = rec.pack;
    if (!pack) return null;
    var anchor = rec.attachments && rec.attachments.pack;
    if (!anchor || !pack.anchorOffset) return null;
    anchor.updateMatrixWorld(true);
    var boneLocal = rec.root.worldToLocal(anchor.getWorldPosition(new T.Vector3()));
    pack.group.position.copy(boneLocal.add(pack.anchorOffset));
    pack.group.quaternion.identity();
    pack.group.updateMatrixWorld(true);
    pack.loadLocal = pack.group.position.toArray().map(function (n) { return +n.toFixed(5); });
    return pack.loadLocal;
  }

  function importedPackInfo(rec) {
    var pack = rec.pack;
    if (!pack) return null;
    var rootInv = new T.Matrix4().copy(rec.root.matrixWorld).invert();
    var padWorld = pack.pad.getWorldPosition(new T.Vector3());
    return {
      pieces: pack.group.children.length,
      loadLocal: pack.loadLocal || null,
      padWorld: padWorld.clone().applyMatrix4(rootInv).toArray().map(function (n) { return +n.toFixed(5); }),
      parent: pack.group.parent ? pack.group.parent.name : null
    };
  }

  /* The saddle skin deforms away from the seat bone through the gait, so a
     fixed bone offset drifts. Re-measure the saddle's top cap each pose from
     the cached Saddle-material vertices: the rider then sits on the saddle
     that is actually there, at a cost of two passes over those vertices. */
  function saddleSeatLocal(rec) {
    var refs = rec.rider && rec.rider.saddleRefs;
    if (!refs || !refs.length) return null;
    var v = new T.Vector3(), x = 0, y = -Infinity, z = 0, n = 0, k, ref, attr;
    for (k = 0; k < refs.length; k++) {
      ref = refs[k];
      if (ref.mesh.isSkinnedMesh && ref.mesh.skeleton) ref.mesh.boneTransform(ref.index, v);
      else { attr = ref.mesh.geometry.attributes.position; v.fromBufferAttribute(attr, ref.index); }
      v.applyMatrix4(ref.mesh.matrixWorld);
      if (v.y > y) y = v.y;
    }
    /* the whole saddle, not just its crown: the crown is the pommel, and a
       rider placed there perches on the horse's withers */
    for (k = 0; k < refs.length; k++) {
      ref = refs[k];
      if (ref.mesh.isSkinnedMesh && ref.mesh.skeleton) ref.mesh.boneTransform(ref.index, v);
      else { attr = ref.mesh.geometry.attributes.position; v.fromBufferAttribute(attr, ref.index); }
      v.applyMatrix4(ref.mesh.matrixWorld);
      x += v.x; z += v.z; n++;
    }
    if (!n) return null;
    return rec.root.worldToLocal(new T.Vector3(x / n, y, z / n));
  }

  function updateImportedRider(rec) {
    var rider = rec.rider;
    if (!rider) return null;
    var seat = rec.attachments && rec.attachments.seat;
    if (!seat) return null;
    seat.updateMatrixWorld(true);
    var local = saddleSeatLocal(rec);
    if (local) {
      rider.seatSource = 'saddle-live';
    } else {
      if (!rider.anchorOffset) return null;
      var boneWorld = seat.getWorldPosition(new T.Vector3());
      local = rec.root.worldToLocal(boneWorld).add(rider.anchorOffset);
      rider.seatSource = 'seat-bone';
    }
    local.y -= rider.originLift || 0;
    rider.group.position.copy(local);
    rider.group.quaternion.identity();
    rider.group.updateMatrixWorld(true);
    rider.seatLocal = local.toArray().map(function (n) { return +n.toFixed(5); });
    return rider.seatLocal;
  }

  function updateImportedReins(rec) {
    var rider = rec.rider;
    if (!rider || !rider.rein) return null;
    var sides = [
      { key:'R', hand:rider.handR, line:rider.rein, sign:1 },
      { key:'L', hand:rider.handL, line:rider.reinL, sign:-1 }
    ];
    rider.reinLengths = {};
    for (var s = 0; s < sides.length; s++) {
      var side = sides[s];
      if (!side.hand || !side.line) continue;
      var bridle = rec.bit ? (rec.bit.group.getObjectByName('Bridle.Bit.Ring.' + side.key) || rec.bit.group) : rec.attachments.head;
      if (!bridle) continue;
      var a = side.hand.getWorldPosition(new T.Vector3());
      var b = bridle.getWorldPosition(new T.Vector3());
      var localA = rec.root.worldToLocal(a.clone());
      var localB = rec.root.worldToLocal(b.clone());
      /* Stand off along the corresponding cheek, then let the middle fall a
         little under gravity. The last control turns into the mouth corner
         instead of leaving a taut wire at the front of the nose. */
      var mid = localA.clone().lerp(localB,.42);
      mid.x += side.sign * .24; mid.y -= .055;
      var near = localB.clone().add(new T.Vector3(side.sign * .14,.018,-.035));
      var N = 14, pts = [], curveLength = 0;
      for (var i = 0; i <= N; i++) {
        var t = i / N, u = 1 - t;
        var w0 = u*u*u, w1 = 3*u*u*t, w2 = 3*u*t*t, w3 = t*t*t;
        var point = new T.Vector3(
          w0*localA.x + w1*mid.x + w2*near.x + w3*localB.x,
          w0*localA.y + w1*mid.y + w2*near.y + w3*localB.y,
          w0*localA.z + w1*mid.z + w2*near.z + w3*localB.z);
        if (pts.length) curveLength += point.distanceTo(pts[pts.length-1]);
        pts.push(point);
      }
      side.line.geometry.setFromPoints(pts);
      rider.reinLengths[side.key] = +curveLength.toFixed(5);
    }
    rider.reinLength = rider.reinLengths.R === undefined ? null : rider.reinLengths.R;
    return rider.reinLength;
  }

  /* A neutral metal bit, not a period reconstruction. Deformed idle geometry
     places the lip band at y 1.51–1.64 and z 1.10–1.20; the bar centre below
     is inside that band at z 1.105, with ±0.09 rings just outside the corners.
     The head-bone parent carries the small assembly through the clip. */
  function createHorseBit(rec) {
    if (rec.bit || !rec.attachments.head) return rec.bit || null;
    var head = rec.attachments.head;
    rec.root.updateMatrixWorld(true);
    head.updateMatrixWorld(true);
    var mouthRoot = new T.Vector3(0, 1.552, 1.105);
    var mouthWorld = rec.root.localToWorld(mouthRoot.clone());
    var group = new T.Group();
    group.name = 'Bridle.Bit';
    group.userData.keep = true;
    group.userData.dynamicRoot = true;
    head.add(group);
    group.position.copy(head.worldToLocal(mouthWorld));
    /* Geometry is authored in root axes (X across the mouth). Convert that
       frame into the current head-bone frame; parenting then carries the whole
       mouth assembly with the animation without twisting the rings. */
    group.quaternion.copy(head.getWorldQuaternion(new T.Quaternion()).invert().multiply(rec.root.getWorldQuaternion(new T.Quaternion())));
    var metal = new T.MeshStandardMaterial({
      color:new T.Color(0x6f706a).convertSRGBToLinear(), metalness:.55, roughness:.48
    });
    metal.name = 'Private bit metal';
    var bar = new T.Mesh(new T.CylinderGeometry(.007, .007, .19, 8), metal);
    bar.rotation.z = Math.PI / 2;
    group.add(bar);
    [-1, 1].forEach(function (side) {
      var ring = new T.Mesh(new T.TorusGeometry(.030, .0045, 6, 12), metal);
      ring.position.x = side * .09;
      ring.rotation.y = Math.PI / 2;
      ring.name = side < 0 ? 'Bridle.Bit.Ring.L' : 'Bridle.Bit.Ring.R';
      group.add(ring);
    });
    group.traverse(function (o) { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    rec.bit = { group:group, metal:metal, mouthRoot:mouthRoot.toArray(), ringRadius:.030 };
    return rec.bit;
  }

  function importedRiderInfo(rec) {
    var rider = rec.rider;
    if (!rider) return null;
    var seat = rec.attachments.seat;
    var seatWorld = seat.getWorldPosition(new T.Vector3());
    var handR = rider.handR.getWorldPosition(new T.Vector3());
    var handL = rider.handL.getWorldPosition(new T.Vector3());
    var rootInv = new T.Matrix4().copy(rec.root.matrixWorld).invert();
    function rel(v) {
      return v.clone().applyMatrix4(rootInv).toArray().map(function (n) { return +n.toFixed(5); });
    }
    return {
      faceless: true, seatSource: rider.seatSource,
      source:rider.source,
      builder:rider.source === 'battle-figure-craft' ? '.taste-skill/figure-craft.js' : 'app/js/mounts.js',
      kit:rider.figure ? rider.figure.kit : null,
      action:rider.figure && rider.figure.actionState ? rider.figure.actionState.action : null,
      seatWorld: rel(seatWorld), handR: rel(handR), handL: rel(handL),
      handSpread: +handR.distanceTo(handL).toFixed(5),
      reinLength: rider.reinLength === undefined ? null : rider.reinLength,
      reinLengths:rider.reinLengths || null,
      reinCount:rider.reins ? rider.reins.length : (rider.rein ? 1 : 0),
      bit:rec.bit ? { mouthRoot:rec.bit.mouthRoot, ringRadius:rec.bit.ringRadius } : null,
      groupLocal: rider.group.position.toArray().map(function (n) { return +n.toFixed(5); }),
      parent: rider.group.parent ? rider.group.parent.name : null,
      rootName: rec.root.name, seatLocal: rider.seatLocal || null
    };
  }

  function poseImported(rec, st) {
    st = st || {};
    var x = Number(st.x) || 0, z = Number(st.z) || 0;
    var ground = typeof st.heightAt === 'function' ? st.heightAt(x, z) : 0;
    var time = Number(st.time) || 0, distance = Number(st.distance) || 0;
    var speed = Number(st.speed) || 0;
    var reduced = !!st.reducedMotion;
    var isRest = st.clip === 'rest' || st.clip === 'kneel';
    var moving = speed > .04 && !isRest && !reduced;
    rec.state = { time:time, distance:distance, speed:speed, x:x, z:z,
      heading:st.heading || 0, clip:st.clip || null, reducedMotion:reduced };
    var clipName = chooseImportedClipName(rec, st.clip || (moving ? (speed > 1.5 ? 'gallop' : 'walk') : 'idle'));
    /* a standing horse must stand square on four hooves. The imported idle clip
       cocks the right fore leg forward; a still frame of the walk cycle at
       phase .85 is a square four-hoof stance, so standing uses that frame. */
    var standing = !moving && !isRest && !reduced && (clipName === 'idle' || clipName === rec.spec.clips.idle) && st.standFrame !== false && rec.actions[rec.spec.clips.walk];
    if (standing) clipName = rec.spec.clips.walk;
    var action = setImportedClip(rec, clipName);
    var duration = action.getClip().duration || 1;
    var measuredCycle = strideForImportedClip(rec, clipName);
    var cycle = Number(st.cycleDistance) || measuredCycle || rec.cycleDistance;
    var clipTime;
    if (reduced) clipTime = rec.clipOffset + duration * .18;
    else if (moving && cycle > 0) clipTime = rec.clipOffset + (distance / cycle) * duration;
    else if (isRest) clipTime = rec.clipOffset + duration * .42;
    else if (standing) clipTime = rec.clipOffset + duration * .85;
    else clipTime = rec.clipOffset + time * (rec.spec.idleRate || .18);
    clipTime = ((clipTime % duration) + duration) % duration;
    action.time = clipTime;
    rec.mixer.setTime(clipTime);
    var heading = Number(st.heading) || 0;
    var terrainPitch = 0;
    if (typeof st.heightAt === 'function') {
      var fx = Math.sin(heading), fz = Math.cos(heading);
      var ahead = st.heightAt(x + fx * 1.05, z + fz * 1.05);
      var behind = st.heightAt(x - fx * 1.05, z - fz * 1.05);
      terrainPitch = Math.atan2(ahead - behind, 2.10);
    }
    rec.root.position.set(x, ground, z);
    rec.root.rotation.set(-terrainPitch, heading, 0);
    rec.root.updateMatrixWorld(true);
    /* Pitching about a ground-level root can drive the uphill end of the body
       through the terrain. Measure the deformed soles and lift only by the
       actual penetration; never by a fixed fudge. */
    var groundLift = 0;
    if (terrainPitch !== 0 && rec.soles) {
      var deepest = 0, sv = new T.Vector3();
      Object.keys(rec.soles).forEach(function (key) {
        rec.soles[key].getWorldPosition(sv);
        if (typeof st.heightAt !== 'function') return;
        deepest = Math.min(deepest, sv.y - st.heightAt(sv.x, sv.z));
      });
      groundLift = -deepest;
      if (groundLift > 0) {
        rec.root.position.y += groundLift;
        rec.root.updateMatrixWorld(true);
      }
    }
    rec.groundLift = +groundLift.toFixed(5);
    poseImportedContact(rec, st, cycle, clipName);
    /* A standing horse must stand on all four hooves. The imported idle clip
       carries one front leg cocked forward; left alone the right front hoof
       hovers above the sand. When the animal is not moving and not resting,
       solve each sole straight down to its ground and release the cocked
       leg. Never runs while walking/galloping (contact correction owns that). */
    if (!moving && !isRest && !reduced && (clipName === 'idle' || clipName === rec.spec.clips.idle) && st.plantIdle !== false && rec.soles) {
      /* stand all four hooves squarely under their hips: the imported idle
         clip cocks the right fore leg forward. Solve each leg down to the
         ground directly under its own hip joint, not under the cocked hoof. */
      Object.keys(rec.soles).forEach(function (leg) {
        var sole = rec.soles[leg];
        var foot = rec.attachments.contacts[leg];
        var hip = foot ? foot.parent : null;
        for (var hk = 0; hk < 3 && hip && hip.parent && hip.parent.isBone; hk++) hip = hip.parent;
        var sp0 = sole.getWorldPosition(new T.Vector3());
        var hipP = hip ? hip.getWorldPosition(new T.Vector3()) : sp0.clone();
        var target = new T.Vector3(hipP.x, typeof st.heightAt === 'function' ? st.heightAt(hipP.x, hipP.z) : 0, hipP.z);
        for (var pk = 0; pk < 24; pk++) {
          var pres = solveImportedLeg(rec, leg, target);
          if (!pres || !pres.attempted || pres.error < .006) break;
        }
      });
      rec.root.updateMatrixWorld(true);
    }
    rec.root.updateMatrixWorld(true);
    rec.contacts = [];
    rec._heightAt = st.heightAt;
    var p = new T.Vector3();
    Object.keys(rec.attachments.contacts).forEach(function (key) {
      var bone = rec.attachments.contacts[key];
      var sole = rec.soles && rec.soles[key];
      if (sole) sole.getWorldPosition(p); else if (bone) bone.getWorldPosition(p); else return;
      var gy = typeof st.heightAt === 'function' ? st.heightAt(p.x, p.z) : 0;
      rec.contacts.push({ leg:key, bone:bone ? bone.name : null,
        x:+p.x.toFixed(4), y:+p.y.toFixed(4), z:+p.z.toFixed(4),
        ground:+gy.toFixed(4), clearance:+(p.y - gy).toFixed(4),
        correction:rec.contactCorrection && rec.contactCorrection.feet[key] || null });
    });
    updateImportedRider(rec);
    updateImportedReins(rec);
    updateImportedPack(rec);
    rec.state.clip = rec.active;
    rec.state.clipTime = +clipTime.toFixed(6);
    rec.state.duration = +duration.toFixed(6);
    rec.state.distanceKeyed = !!(moving && cycle > 0);
    rec.state.cycleDistance = cycle || null;
    return rec;
  }

  function importedWorldBounds(rec) {
    var box = deformedMeshBounds(rec.meshes);
    if (!box) return null;
    var size = box.getSize(new T.Vector3());
    return { min:box.min.toArray().map(function (n) { return +n.toFixed(5); }),
      max:box.max.toArray().map(function (n) { return +n.toFixed(5); }),
      size:size.toArray().map(function (n) { return +n.toFixed(5); }) };
  }

  function importedMaterialSlots(rec) {
    return rec.materials.map(function (material) {
      return { name:material.name || '', type:material.type,
        color:material.color ? '#' + material.color.getHexString() : null,
        map:!!material.map, transparent:material.transparent === true,
        opacity:material.opacity, flatShading:material.flatShading === true };
    });
  }

  function importedAttachmentInfo(rec) {
    var out = {};
    var rootInv = new T.Matrix4().copy(rec.root.matrixWorld).invert();
    var v = new T.Vector3();
    [['seat'], ['pack'], ['head'], ['neck']].forEach(function (pair) {
      var node = rec.attachments[pair[0]];
      if (!node) return;
      var world = node.getWorldPosition(new T.Vector3());
      v.copy(world).applyMatrix4(rootInv);
      out[pair[0]] = { name:node.name,
        local:[+v.x.toFixed(5), +v.y.toFixed(5), +v.z.toFixed(5)],
        world:[+world.x.toFixed(5), +world.y.toFixed(5), +world.z.toFixed(5)] };
    });
    return out;
  }

  /* Measure the deformed sole under each authored contact bone. This is a
     report, not a stance solver: a positive clearance remains visible rather
     than being hidden by a root-height fudge. */
  function importedFootSamples(rec) {
    var targets = Object.keys(rec.attachments.contacts).map(function (key) {
      var bone = rec.attachments.contacts[key];
      var world = bone ? bone.getWorldPosition(new T.Vector3()) : null;
      return { leg:key, bone:bone ? bone.name : null, joint:world,
        bestY:Infinity, point:null, samples:0 };
    }).filter(function (t) { return !!t.joint; });
    var radius = rec.spec.contactRadius || .15;
    var v = new T.Vector3();
    rec.meshes.forEach(function (mesh) {
      if (!mesh.isSkinnedMesh || !mesh.skeleton) return;
      var attr = mesh.geometry.attributes.position;
      if (!attr) return;
      for (var i = 0; i < attr.count; i++) {
        mesh.boneTransform(i, v);
        v.applyMatrix4(mesh.matrixWorld);
        for (var t = 0; t < targets.length; t++) {
          var target = targets[t];
          var dx = v.x - target.joint.x, dz = v.z - target.joint.z;
          if (dx*dx + dz*dz > radius*radius) continue;
          target.samples++;
          if (v.y < target.bestY) {
            target.bestY = v.y;
            target.point = [v.x, v.y, v.z];
          }
        }
      }
    });
    return targets.map(function (target) {
      var point = target.point;
      var ground = point && typeof rec._heightAt === 'function' ? rec._heightAt(point[0], point[2]) : null;
      return {
        leg:target.leg, bone:target.bone, samples:target.samples,
        world:point ? point.map(function (n) { return +n.toFixed(5); }) : null,
        ground:ground === null ? null : +ground.toFixed(5),
        clearance:point && ground !== null ? +(point[1] - ground).toFixed(5) : null
      };
    });
  }

  function importedInfo(rec) {
    var t = rec.template, s = rec.state || {};
    var triangles = 0, vertices = 0;
    rec.meshes.forEach(function (m) {
      var attr = m.geometry.attributes && m.geometry.attributes.position;
      if (attr) vertices += attr.count;
      triangles += m.geometry.index ? m.geometry.index.count / 3 : (attr ? attr.count / 3 : 0);
    });
    return {
      source:'imported', version:MOUNTS.version, kind:rec.kind,
      mesh:t.inventory.skinned[0] && t.inventory.skinned[0].name || 'skinned mount',
      vertices:vertices, triangles:Math.round(triangles),
      bones:Object.keys(rec.bones).length, materials:rec.materials.length,
      asset:{ url:t.url, sha256:t.sha256, bytes:t.bytes,
        sourceLength:+rec.sourceLength.toFixed(5), normaliseScale:+rec.normaliseScale.toFixed(6),
        targetLength:rec.targetLength },
      bounds:importedWorldBounds(rec),
      orientation:(function () {
        var head = rec.attachments.bones.head;
        if (!head) return null;
        var local = rec.root.worldToLocal(head.getWorldPosition(new T.Vector3()));
        return { localForward:local.z >= 0 ? '+Z' : '-Z', heading:+rec.root.rotation.y.toFixed(6),
          accepted:local.z >= 0 };
      })(),
      skeleton:(function () {
        var skin = rec.meshes.filter(function (m) { return m.isSkinnedMesh && m.skeleton; })[0];
        if (!skin) return null;
        var bones = skin.skeleton.bones;
        return { root:bones[0] && bones[0].name, count:bones.length,
          names:bones.map(function (b) { return b.name; }) };
      })(),
      materialSlots:importedMaterialSlots(rec),
      clips:Object.keys(rec.actions), active:rec.active,
      clipTime:s.clipTime, duration:s.duration, distanceKeyed:s.distanceKeyed,
      cycleDistance:s.cycleDistance, time:s.time, distance:s.distance, speed:s.speed,
      boneContacts:rec.contacts,
      contactCorrection:rec.contactCorrection || null,
      groundLift:rec.groundLift === undefined ? null : rec.groundLift,
      contactSamples:importedFootSamples(rec),
      reachedAll:false, maxContactErr:null,
      rider:importedRiderInfo(rec), riderOffset:rec.rider ? importedAttachmentInfo(rec).seat : null,
      pack:importedPackInfo(rec),
      tack:!!rec.attachments, reins:0,
      attachments:importedAttachmentInfo(rec),
      staticMergeSafe:rec.root.userData.keep === true && rec.root.userData.dynamicRoot === true,
      rejectedForPackedRest:t.spec.rejectedForPackedRest || null
    };
  }

})();
