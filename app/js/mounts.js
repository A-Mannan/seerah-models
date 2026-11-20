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
    var gallopPos = [[0, S.bodyY - .02, 0], [0, S.bodyY - .05, 0], [0, S.bodyY - .015, 0], [0, S.bodyY - .05, 0], [0, S.bodyY - .02, 0]];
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
    var cy = Math.cos(root.rotation.y), sy = Math.sin(root.rotation.y);
    var hx = L.x, hz = L.z;
    var fx = root.position.x + hx * cy + (hz + dz) * sy;
    var fz = root.position.z - hx * sy + (hz + dz) * cy;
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
    st = st || {};
    rec._heightAt = st.heightAt;
    var tpl = rec.template, S = tpl.spec;
    var x = st.x || 0, z = st.z || 0;
    var root = rec.root;
    var heading = st.heading === undefined ? 0 : st.heading;
    if (!st.local) {
      root.position.set(x, (st.heightAt ? st.heightAt(x, z) : 0), z);
      root.rotation.y = heading;
    }
    var time = st.time || 0, distance = st.distance || 0, speed = st.speed || 0;
    var isRest = st.clip === 'kneel' || st.clip === 'sink' || st.clip === 'rest';
    var clipName = st.clip || (speed > .04 ? (speed > 1.5 ? 'gallop' : 'walk') : 'idle');
    if (!rec.actions[clipName]) clipName = 'idle';
    setClip(rec, clipName);
    var stride = speed > 1.5 ? S.leg.gallop : S.leg.stride;
    var moving = speed > .04 && !isRest;
    var mixTime;
    if (isRest) mixTime = rec.actions[clipName].getClip().duration;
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
        ? (speed > 1.5 ? { HL: 0, HR: .12, FL: .45, FR: .57 } : { HL: 0, FL: .25, HR: .5, FR: .75 })
        : { HL: 0, FL: .025, HR: .5, FR: .525 };
      var duty = rec.kind === 'horse' ? (speed > 1.5 ? .36 : .62) : .64;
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
          lift = Math.sin(Math.PI * u) * (speed > 1.5 ? .14 : .060);
        }
        rec.contacts.push(Object.assign({ leg: ln }, poseLeg(rec, L, dz, lift, root, rec.body)));
      });
    }
    rec.state = { time: time, distance: distance, speed: speed, clip: clipName, x: x, z: z, heading: heading };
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
})();
