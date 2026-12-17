/* The Kaaba · the House at the centre — the Makkah scene.
   One place across seven eras: the reported founding enclosure, the Quraysh
   rebuild, Ibn al-Zubayr's full foundation, al-Ḥajjāj's reversion, the Ottoman
   rebuild, the Saudi restoration and the present.

   The field is the House and its Ḥaram, nothing else: no people, no town, no
   clock tower. One live House eases between the eras' states: dimensions,
   the cloth (blended in a live canvas), doors and their metal, the mīzāb,
   the shadharwān, the Ḥijr wall, the maqām and the maṭāf all move together
   over ~1 s. The court (peristyle and minarets) swaps with the era. The
   opening "Ibrāhīm (PBUH)" era renders the reported roofless wall of KAA-003
   explicitly labelled "reported"; nothing measured is asserted for it.

   Local frame: rotated +45°, so the door wall (local +z) faces north-east and
   the Ḥijr side (local −x) faces north-west. Local x spans the 12.86 m door
   wall, local z the 11.03 m Ḥijr wall; height 4.4 m Ibrāhīm (reported),
   8.7 m Quraysh (18 cubits), 13.1 m Ibn al-Zubayr onward (27 cubits, the
   present height). The original foundation is a rectangle extending 5.5 m
   beyond the present north-western wall: about 18.4 × 11.03 m, covering
   about three quarters of the ḥijr interior (KAA-006, KAA-013; approximate).
   The Ḥijr is a crescent bowl, not joined to the House:
   inner face 8.46 m from the wall at its middle, inner tips 8.97 m apart,
   ~210° arc, 1.15 m thick, 1.33 m high; a short wooden gate (2.39 m) closes
   each corner opening from the outer wall tip to the Kaaba corner, enclosing
   the whole original foundation rectangle (KAA-018).

   Three view lenses sit in the field's control plate:
     · kiswah — hide the covering to show the era's bare masonry (KAA-021)
     · inside — a ghosted cutaway showing the reported interior (KAA-030)
     · reveal — the original foundation is highlighted in gold as a rectangle
       extending into the ḥijr (the part left outside the Quraysh walls),
       over its dashed full-footprint outline (KAA-006, KAA-013, KAA-018).

   All dimensions on screen are approximate; the disputes sit in
   data/ledger/kaaba.json (KAA-001 … KAA-032). The Prophet ﷺ is never depicted. */
(function () {
  'use strict';
  var U = ENGINE.util;
  var clamp01 = U.clamp01, smoothN = U.smoothN, easeIO = U.easeIO, fbm = ENGINE.fbm;
  var ctx = ENGINE.boot({
    failText: 'The 3D model needs WebGL. The graded ledger in data/ledger/kaaba.json carries every fact.',
    exposure: 0.93, linearFog: true, fogColor: 0xc9b18b, fogNear: 250, fogFar: 1120
  });
  if (!ctx) return;
  var canvas = ctx.canvas, labelBox = ctx.labelBox, reduce = ctx.reduce, MOBILE = ctx.MOBILE;
  var renderer = ctx.renderer, scene = ctx.scene, camera = ctx.camera;
  var merge = ENGINE.merge;

  /* the House and its court read by form and light alone — no real-time
     shadow pass (it was the source of the flicker on assembly frames) */
  renderer.shadowMap.enabled = false;

  /* ------------------------------ the valley and its one dawn. */
  var sky = ENGINE.sky(ctx, {
    zenith: 0x1b3350, horizon: 0xdfa971, skyCurve: 0.36,
    stars: 0, moon: false,
    hemiSky: 0xb9c6d6, hemiGround: 0x4a3d2e, hemi: 0.34,
    sunColor: 0xffd2a0, sun: 1.58, sunPos: [166, 58, 96],
    shadowBounds: 50, shadowFar: 300,
    fillColor: 0x8496ae, fill: 0.22, fillPos: [-130, 60, 100],
    rimColor: 0xffdcb2, rim: 0.24, rimPos: [24, 30, 150]
  });
  if (sky.sun && sky.sun.shadow) {
    sky.sun.shadow.bias = -0.0005;
    sky.sun.shadow.normalBias = 0.6;
  }

  /* the maṭāf is dead level; the granite walls of the valley rise only far
     beyond the city, low and soft, so the House owns the frame */
  function heightAt(x, z) {
    var edge = Math.max(Math.abs(x) / 250, Math.abs(z) / 220);
    var flat = 1 - smoothN(edge, 0.58, 0.84);
    var h = (fbm(x * 0.05 + 1.3, z * 0.05 + 4.7, 2) - 0.5) * 0.42;
    var valley = smoothN(edge, 0.58, 1.06);
    var hills = fbm(x * 0.013 + 3.3, z * 0.013 + 1.7, 3);
    h += valley * (8 + 50 * hills * hills);
    h += smoothN(Math.hypot(x - 282, z + 14), 70, 190) * 44;
    h += smoothN(Math.hypot(x + 290, z - 30), 70, 204) * 34;
    h += smoothN(Math.abs(z) * 0.72 + Math.abs(x) * 0.42, 215, 360) * (10 + 18 * fbm(x * 0.016 + 5.1, z * 0.016 + 0.9, 2));
    return h * (1 - flat);
  }
  var ROCK_LO = new THREE.Color(0x5f584b);
  var ROCK_HI = new THREE.Color(0xaa9f88);
  var PAVE_COL = new THREE.Color(0xd0bf9d);
  var DUST_COL = new THREE.Color(0xb29c7b);
  var ROCK = new THREE.Color();
  function colorAt(x, z, y, base) {
    var c = base.clone();
    var pave = fbm(x * 0.036 + 7.2, z * 0.036 + 1.4, 3);
    if (pave > 0.56) c.lerp(PAVE_COL, (pave - 0.56) * 0.85);
    var r = Math.hypot(x, z);
    if (r < 66) c.lerp(PAVE_COL, 0.4 * (1 - smoothN(r, 48, 66)));
    if (r > 64 && r < 200) c.lerp(DUST_COL, 0.24);
    var t = smoothN(y, 2.0, 12.0);
    if (t > 0.02) {
      var strata = 0.5 + 0.5 * Math.sin(y * 0.85 + fbm(x * 0.05, z * 0.05, 2) * 4.0);
      ROCK.copy(ROCK_LO).lerp(ROCK_HI, 0.22 + 0.44 * strata);
      ROCK.lerp(ROCK_LO, smoothN(y, 22, 72) * 0.34);
      c.lerp(ROCK, t * 0.86);
    }
    return c;
  }
  var plain = ENGINE.ground(ctx, heightAt, {
    base: '#b3a082', repeat: 44, bumpScale: 0.12,
    sand: 0xad9b7d, crest: 0xc2ae8e, trough: 0x7d7059, grit: 0x93846c,
    size: 980, seg: 210, colorAt: colorAt,
    light: '#f6f0e2', dark: '#5f594c', scoreAlpha: 0.06
  });
  if (plain.ground && plain.ground.material) plain.ground.material.envMapIntensity = 0.08;
  if (plain.lid && plain.lid.material) plain.lid.material.envMapIntensity = 0.08;

  /* ------------------------------ procedural textures.
     No image is fetched, no inscription or calligraphy is invented: cloth,
     masonry and paving are geometric weave and joint patterns only. */
  function makeTex(w, h, draw, rx, ry, isBump) {
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    var t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    if (rx || ry) t.repeat.set(rx || 1, ry || 1);
    t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy ? renderer.capabilities.getMaxAnisotropy() : 4);
    if (!isBump) t.encoding = THREE.sRGBEncoding;
    t.__canvas = c;
    return t;
  }

  function makeStone(style) {
    var rows = style === 'alternating' ? 20 : style === 'dressed' ? 16 : 18;
    var seed = style === 'alternating' ? 7 : style === 'dressed' ? 13 : 29;
    function rnd(i) { var v = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453; return v - Math.floor(v); }
    var color = makeTex(1024, 1024, function (g, w, h) {
      var rh = h / rows;
      if (style === 'alternating') {
        /* Quraysh: alternating courses of stone and timber (KAA-005) */
        g.fillStyle = '#4d4033'; g.fillRect(0, 0, w, h);
        for (var r = 0; r < rows; r++) {
          if (r % 2 === 1) {
            /* timber course: three boards across the width, warm dark wood */
            g.fillStyle = '#4a2f1a'; g.fillRect(0, r * rh, w, rh);
            g.fillStyle = 'rgba(20,12,6,0.45)'; g.fillRect(0, r * rh, w, 3); g.fillRect(0, r * rh + rh - 3, w, 3);
            for (var bx = 0; bx < 4; bx++) {
              var bxp = (bx * w / 4 + (r % 3) * 43) % w;
              g.fillStyle = 'rgba(20,12,6,0.35)'; g.fillRect(bxp, r * rh, 3, rh);
            }
            for (var k = 0; k < 22; k++) {
              g.fillStyle = 'rgba(120,84,48,' + (0.05 + rnd(r * 31 + k) * 0.08) + ')';
              g.fillRect(rnd(r * 17 + k) * w, r * rh + 3 + rnd(k) * (rh - 6), 60 + rnd(k * 3) * 120, 1.4);
            }
          } else {
            /* stone course: varied block widths, chiselled light edge, stains */
            var x = -rnd(r) * 40;
            var bi = 0;
            while (x < w) {
              var bw = 64 + rnd(r * 11 + bi) * 46;
              var v = 128 + rnd(r * 13 + bi * 3) * 34;
              g.fillStyle = 'rgb(' + Math.round(v + 18) + ',' + Math.round(v + 8) + ',' + Math.round(v - 10) + ')';
              g.fillRect(x + 2, r * rh + 2, bw - 4, rh - 4);
              /* top light, bottom shade (a chiselled stone face) */
              g.fillStyle = 'rgba(255,238,210,0.16)'; g.fillRect(x + 3, r * rh + 3, bw - 6, 2.5);
              g.fillStyle = 'rgba(30,20,10,0.22)'; g.fillRect(x + 3, r * rh + rh - 5, bw - 6, 2.5);
              if (rnd(r * 7 + bi * 5) > 0.6) {
                g.fillStyle = 'rgba(60,42,24,0.12)';
                g.beginPath(); g.ellipse(x + bw * 0.5, r * rh + rh * 0.55, bw * 0.25, rh * 0.22, 0, 0, Math.PI * 2); g.fill();
              }
              x += bw; bi++;
            }
          }
        }
      } else if (style === 'dressed') {
        /* Ibn al-Zubayr / al-Hajjaj: dressed ashlar, larger blocks */
        g.fillStyle = '#453d34'; g.fillRect(0, 0, w, h);
        for (var r2 = 0; r2 < rows; r2++) {
          var off = (r2 % 2) * 58;
          var bi2 = 0;
          for (var x2 = -off; x2 < w; x2 += 116) {
            var v2 = 126 + rnd(r2 * 23 + bi2 * 7) * 30;
            g.fillStyle = 'rgb(' + Math.round(v2 + 14) + ',' + Math.round(v2 + 8) + ',' + Math.round(v2 - 6) + ')';
            g.fillRect(x2 + 2, r2 * rh + 2, 112, rh - 4);
            g.fillStyle = 'rgba(255,242,218,0.13)'; g.fillRect(x2 + 3, r2 * rh + 3, 110, 2.5);
            g.fillStyle = 'rgba(28,20,12,0.22)'; g.fillRect(x2 + 3, r2 * rh + rh - 5, 110, 2.5);
            if (rnd(r2 * 5 + bi2 * 11) > 0.52) {
              g.fillStyle = 'rgba(54,40,24,0.10)';
              g.beginPath(); g.ellipse(x2 + 58, r2 * rh + rh * 0.55, 36, rh * 0.2, 0, 0, Math.PI * 2); g.fill();
            }
            bi2++;
          }
        }
      } else {
        /* al-Hajjaj onward: dark basalt with the Kaaba's signature gold-joined
           coursing (the exposed masonry shows a thin brass joint line) */
        g.fillStyle = '#211e1b'; g.fillRect(0, 0, w, h);
        for (var r3 = 3; r3 < rows; r3++) {
          var off3 = (r3 % 2) * 54;
          var bi3 = 0;
          for (var x3 = -off3; x3 < w; x3 += 108) {
            var v3 = 54 + rnd(r3 * 29 + bi3 * 5) * 26;
            g.fillStyle = 'rgb(' + Math.round(v3 + 8) + ',' + Math.round(v3 + 5) + ',' + Math.round(v3 + 1) + ')';
            g.fillRect(x3 + 1.5, r3 * rh + 1.5, 105, rh - 3);
            g.fillStyle = 'rgba(200,190,170,0.07)'; g.fillRect(x3 + 2.5, r3 * rh + 2.5, 103, 2);
            g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(x3 + 2.5, r3 * rh + rh - 4, 103, 2);
            if (rnd(r3 * 3 + bi3 * 13) > 0.55) {
              g.fillStyle = 'rgba(118,98,62,0.12)';
              g.beginPath(); g.ellipse(x3 + 54, r3 * rh + rh * 0.5, 32, rh * 0.22, 0, 0, Math.PI * 2); g.fill();
            }
            bi3++;
          }
        }
        g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, 2 * rh, w, rh * 2);
        /* the taklīl course near the top: narrow bright stones like a crown */
        for (var tc = 0; tc < w; tc += 36) {
          g.fillStyle = 'rgba(160,140,104,0.20)'; g.fillRect(tc + 2, rh * 1.05, 32, rh * 0.55);
        }
      }
    });
    var bump = makeTex(512, 512, function (g, w, h) {
      g.fillStyle = '#1c1c1c'; g.fillRect(0, 0, w, h);
      var rh = h / rows;
      for (var r = 0; r < rows; r++) {
        if (style === 'alternating' && r % 2 === 1) {
          g.fillStyle = '#8c8c8c'; g.fillRect(0, r * rh + 1, w, rh - 2);
        } else {
          var step = style === 'dressed' ? 58 : 54;
          var off = (r % 2) * (step / 2);
          for (var x = -off; x < w; x += step) {
            g.fillStyle = '#e8e8e8'; g.fillRect(x + 2.5, r * rh + 2.5, step - 5, rh - 6);
          }
        }
      }
    }, 1, 1, true);
    return { color: color, bump: bump };
  }
  var STONE = { alternating: makeStone('alternating'), dressed: makeStone('dressed'), basalt: makeStone('basalt') };

  /* the covering: undyed woven linen, dyed crimson, deep green, and the
     black silk with its gold belt (ḥizām), medallions and a hanging door
     curtain (sitara). No script is invented: the ornament is geometry —
     lozenges, roundels, cartouches — drawn with care so the cloth reads as
     heavy woven silk, not flat colour. */
  function makeKiswah(style) {
    var pal = style === 'black' ? { base: '#101216', hi: '#1a1d23', lo: '#07080a', thread: 'rgba(214,202,170,0.045)' }
      : { base: '#cfc09f', hi: '#d9ccae', lo: '#b3a482', thread: 'rgba(255,248,230,0.09)' };
    var rich = style === 'black';
    var trim = rich ? '#d4a93c' : '#93753c';
    var trimHi = rich ? '#f3d47c' : trim;
    var map = makeTex(1024, 1024, function (g, w, h) {
      g.fillStyle = pal.base; g.fillRect(0, 0, w, h);
      /* silk sheen: a soft vertical gradient plus long fold bands */
      var gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, pal.hi); gr.addColorStop(0.35, pal.base); gr.addColorStop(0.75, pal.base); gr.addColorStop(1, pal.lo);
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      /* woven damask: fine diamond lattice in thread colour */
      g.strokeStyle = pal.thread; g.lineWidth = 1.2;
      for (var y = 0; y < h; y += 18) {
        for (var x = 0; x < w; x += 26) {
          g.beginPath(); g.moveTo(x, y + 9); g.lineTo(x + 13, y); g.lineTo(x + 26, y + 9); g.lineTo(x + 13, y + 18); g.closePath(); g.stroke();
        }
      }
      /* the cloth hangs flat from the belt: only a faint broad shading, no
         corrugation (the panels are taut) */
      for (var fx = 0; fx < w; fx += 256) {
        var fg = g.createLinearGradient(fx, 0, fx + 256, 0);
        fg.addColorStop(0, 'rgba(0,0,0,0)'); fg.addColorStop(0.5, 'rgba(0,0,0,0.05)'); fg.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = fg; g.fillRect(fx, 0, 256, h);
      }
      g.fillStyle = rich ? 'rgba(0,0,0,0.5)' : 'rgba(0,0,0,0.16)';
      g.fillRect(0, h - 30, w, 30);
      g.fillStyle = trim; g.fillRect(0, h - 38, w, 5);
      if (!rich) {
        /* undyed early cover: woven stripes near the top, a plain border */
        for (var sy2 = 46; sy2 < 152; sy2 += 12) {
          g.fillStyle = (sy2 % 24 === 0) ? trim : 'rgba(80,62,34,0.30)';
          g.fillRect(0, sy2, w, 3);
        }
        g.fillStyle = trim; g.fillRect(0, 286, w, 10);
        g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(0, 296, w, 4);
        g.fillStyle = trimHi; g.fillRect(0, 276, w, 3);
        return;
      }
      /* the ḥizām: a broad gold belt, two-thirds up the cloth, with a row of
         dark cartouches framed in gold and lozenge roundels inside them */
      var by = 300, bh = 86;
      var gg = g.createLinearGradient(0, by, 0, by + bh);
      gg.addColorStop(0, '#8a6414'); gg.addColorStop(0.14, trimHi); gg.addColorStop(0.5, '#cfa63e'); gg.addColorStop(0.86, trimHi); gg.addColorStop(1, '#8a6414');
      g.fillStyle = gg; g.fillRect(0, by, w, bh);
      g.fillStyle = '#0b0d10'; g.fillRect(0, by + 12, w, bh - 24);
      g.strokeStyle = trim; g.lineWidth = 3; g.strokeRect(0, by + 12, w, bh - 24);
      for (var bx = 0; bx < w; bx += 128) {
        g.strokeStyle = trimHi; g.lineWidth = 2.5;
        g.strokeRect(bx + 9, by + 18, 110, bh - 36);
        /* cartouche: a lozenge ring with a small cross of strokes, not letters */
        g.strokeStyle = trimHi; g.lineWidth = 2;
        g.beginPath(); g.moveTo(bx + 64, by + 22); g.lineTo(bx + 100, by + 43); g.lineTo(bx + 64, by + 64); g.lineTo(bx + 28, by + 43); g.closePath(); g.stroke();
        g.fillStyle = trimHi;
        g.fillRect(bx + 60, by + 30, 8, 26); g.fillRect(bx + 51, by + 39, 26, 6);
        g.fillStyle = trim; g.fillRect(bx + 16, by + 25, 6, 36); g.fillRect(bx + 106, by + 25, 6, 36);
        /* small dots between the cartouches */
        g.beginPath(); g.arc(bx + 124, by + 43, 3.2, 0, Math.PI * 2); g.fill();
      }
      /* upper and lower gold rules */
      g.fillStyle = trimHi; g.fillRect(0, by - 5, w, 3); g.fillRect(0, by + bh + 2, w, 3);
      /* medallions below the belt: rings with a gold centre */
      for (var mx = 64; mx < w; mx += 128) {
        g.strokeStyle = trim; g.lineWidth = 3.2;
        g.beginPath(); g.ellipse(mx, 470, 34, 24, 0, 0, Math.PI * 2); g.stroke();
        g.fillStyle = 'rgba(227,189,88,0.22)';
        g.beginPath(); g.ellipse(mx, 470, 24, 15, 0, 0, Math.PI * 2); g.fill();
        g.strokeStyle = trimHi; g.lineWidth = 1.6;
        g.beginPath(); g.ellipse(mx, 470, 29, 19, 0, 0, Math.PI * 2); g.stroke();
        g.fillStyle = trimHi;
        g.beginPath(); g.ellipse(mx, 470, 9, 6, 0, 0, Math.PI * 2); g.fill();
      }
      /* the top rim */
      g.fillStyle = trim; g.fillRect(0, 0, w, 9);
      g.fillStyle = 'rgba(0,0,0,0.32)'; g.fillRect(0, 9, w, 3);
    });
    var bump = makeTex(512, 512, function (g, w, h) {
      g.fillStyle = '#3c3c3c'; g.fillRect(0, 0, w, h);
      if (rich) {
        g.fillStyle = '#f2f2f2'; g.fillRect(0, 150, w, 43);
        g.fillStyle = '#b8b8b8';
        for (var mx = 32; mx < w; mx += 64) { g.beginPath(); g.ellipse(mx, 235, 16, 11, 0, 0, Math.PI * 2); g.fill(); }
      } else {
        g.fillStyle = '#bdbdbd'; g.fillRect(0, 143, w, 5);
      }
    }, 1, 1, true);
    return { map: map, bump: bump, base: pal.base };
  }
  var KISWAH = { pale: makeKiswah('pale'), black: makeKiswah('black') };

  function makeTopTex(base, line, fold, hem) {
    return makeTex(512, 512, function (g, w, h) {
      g.fillStyle = base; g.fillRect(0, 0, w, h);
      var gr = g.createLinearGradient(0, 0, w, h);
      gr.addColorStop(0, 'rgba(255,255,255,0.10)'); gr.addColorStop(0.5, 'rgba(0,0,0,0.04)'); gr.addColorStop(1, 'rgba(0,0,0,0.20)');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      /* the roof cloth is laid in panels: fine ribs and a few deeper seams */
      g.strokeStyle = line; g.lineWidth = 1.4;
      for (var i = 0; i < 17; i++) { g.beginPath(); g.moveTo(0, i * 32 + 16); g.lineTo(w, i * 32 + 16); g.stroke(); }
      g.strokeStyle = fold; g.lineWidth = 1.1;
      for (var x = 0; x < w; x += 24) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
      g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 3;
      for (var p = 0; p < w; p += 128) { g.beginPath(); g.moveTo(p, 0); g.lineTo(p, h); g.stroke(); }
      /* a hem border, inset like a blanket-stitch */
      g.strokeStyle = hem || line; g.lineWidth = 7; g.strokeRect(8, 8, w - 16, h - 16);
      g.strokeStyle = 'rgba(0,0,0,0.28)'; g.lineWidth = 2; g.strokeRect(17, 17, w - 34, h - 34);
    });
  }
  var TOP_TEX = {
    pale: makeTopTex('#c9ba9a', 'rgba(120,98,58,0.36)', 'rgba(95,78,45,0.2)', 'rgba(146,120,66,0.55)'),
    black: makeTopTex('#15171b', 'rgba(0,0,0,0.6)', 'rgba(0,0,0,0.42)', 'rgba(200,164,70,0.5)')
  };

  var SITARA_TEX = makeTex(384, 768, function (g, w, h) {
    /* the sitara: the black silk curtain hung over the door, the most
       decorated part of the kiswah — a gold border, a pointed-arch panel
       with a rosette, bands of cartouches, a hanging border with tassels,
       and a central seam where the two halves meet (KAA-021). Geometric
       ornament only: no invented script. */
    g.fillStyle = '#0b0c10'; g.fillRect(0, 0, w, h);
    /* silk folds */
    for (var fx = 0; fx < w; fx += 64) {
      var fg = g.createLinearGradient(fx, 0, fx + 64, 0);
      fg.addColorStop(0, 'rgba(0,0,0,0)'); fg.addColorStop(0.5, 'rgba(255,255,255,0.055)'); fg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = fg; g.fillRect(fx, 0, 64, h);
    }
    /* outer gold border and inner rule */
    g.strokeStyle = '#e3bd58'; g.lineWidth = 12; g.strokeRect(12, 12, w - 24, h - 24);
    g.strokeStyle = 'rgba(243,214,140,0.6)'; g.lineWidth = 3; g.strokeRect(30, 30, w - 60, h - 60);
    /* the central seam: the curtain is split down the middle, ending in the
       pointed lower split (a triangular cut-out) that once concealed the
       doorway (Al Thani Collection; V&A) */
    g.fillStyle = '#040507'; g.fillRect(w / 2 - 3, 30, 6, h - 170);
    g.fillStyle = '#c9a24a'; g.fillRect(w / 2 - 6, 30, 2, h - 170); g.fillRect(w / 2 + 4, 30, 2, h - 170);
    /* pointed arch framing the upper panel */
    g.strokeStyle = '#e3bd58'; g.lineWidth = 7;
    g.beginPath(); g.moveTo(66, 250); g.lineTo(66, 150); g.quadraticCurveTo(66, 78, w / 2, 62); g.quadraticCurveTo(w - 66, 78, w - 66, 150); g.lineTo(w - 66, 250); g.closePath(); g.stroke();
    g.strokeStyle = 'rgba(243,214,140,0.5)'; g.lineWidth = 2.5;
    g.beginPath(); g.moveTo(80, 238); g.lineTo(80, 154); g.quadraticCurveTo(80, 92, w / 2, 78); g.quadraticCurveTo(w - 80, 92, w - 80, 154); g.lineTo(w - 80, 238); g.closePath(); g.stroke();
    /* rosette in the arch head */
    g.fillStyle = '#d9b24d'; g.beginPath(); g.arc(w / 2, 138, 22, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#0b0c10'; g.beginPath(); g.arc(w / 2, 138, 11, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#f0d27a'; g.lineWidth = 2; g.beginPath(); g.arc(w / 2, 138, 16, 0, Math.PI * 2); g.stroke();
    [1, 2, 3, 4, 5, 6, 7, 8].forEach(function (i) {
      var a = i / 8 * Math.PI * 2;
      g.fillStyle = '#cfa63e'; g.beginPath(); g.arc(w / 2 + Math.cos(a) * 32, 138 + Math.sin(a) * 32, 4.5, 0, Math.PI * 2); g.fill();
    });
    /* rows of cartouches down the body: small lozenges and bars, no letters */
    for (var y = 286; y < h - 130; y += 74) {
      g.strokeStyle = '#e3bd58'; g.lineWidth = 3; g.strokeRect(64, y, w - 128, 44);
      g.fillStyle = '#f0d27a';
      g.fillRect(w / 2 - 5, y + 10, 10, 24); g.fillRect(w / 2 - 26, y + 19, 52, 6);
      g.fillStyle = '#cfa63e';
      g.fillRect(80, y + 19, 34, 6); g.fillRect(w - 114, y + 19, 34, 6);
    }
    /* the hanging border with tassels */
    g.fillStyle = '#e3bd58'; g.fillRect(12, h - 80, w - 24, 10);
    for (var x = 34; x < w - 20; x += 34) {
      g.beginPath(); g.arc(x, h - 48, 9, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#0b0c10'; g.beginPath(); g.arc(x, h - 48, 4, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#e3bd58';
    }
    /* the pointed lower split: cut the triangle out of the cloth and edge it
       in gold */
    g.save();
    g.globalCompositeOperation = 'destination-out';
    g.beginPath(); g.moveTo(w / 2 - 56, h); g.lineTo(w / 2, h - 142); g.lineTo(w / 2 + 56, h); g.closePath(); g.fill();
    g.restore();
    g.strokeStyle = '#e3bd58'; g.lineWidth = 8; g.lineJoin = 'miter';
    g.beginPath(); g.moveTo(w / 2 - 56, h); g.lineTo(w / 2, h - 142); g.lineTo(w / 2 + 56, h); g.stroke();
    g.strokeStyle = 'rgba(243,214,140,0.55)'; g.lineWidth = 2.5;
    g.beginPath(); g.moveTo(w / 2 - 44, h); g.lineTo(w / 2, h - 128); g.lineTo(w / 2 + 44, h); g.stroke();
  });

  /* the modern maṭāf: white marble, circuit rings and radial joints; the early
     maṭāf: worn packed ground with faint circumambulation rings */
  var MATAF_LATE = makeTex(1024, 1024, function (g, w, h) {
    g.fillStyle = '#e8e3d8'; g.fillRect(0, 0, w, h);
    for (var i = 0; i < 60; i++) {
      g.fillStyle = (i % 2) ? 'rgba(255,255,255,0.10)' : 'rgba(150,138,120,0.06)';
      g.fillRect(0, i * 18, w, 9);
    }
    var cx = w / 2, cy = h / 2;
    g.strokeStyle = 'rgba(148,134,112,0.44)'; g.lineWidth = 2.2;
    for (var r = 66; r < w * 0.5; r += 38) { g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke(); }
    g.strokeStyle = 'rgba(148,134,112,0.22)'; g.lineWidth = 1.5;
    for (var a = 0; a < Math.PI * 2; a += Math.PI / 36) {
      g.beginPath(); g.moveTo(cx + Math.cos(a) * 66, cy + Math.sin(a) * 66);
      g.lineTo(cx + Math.cos(a) * w * 0.5, cy + Math.sin(a) * w * 0.5); g.stroke();
    }
    for (var k = 0; k < 4200; k++) {
      var v = 214 + ((k * 37) % 26);
      g.fillStyle = 'rgba(' + v + ',' + (v - 4) + ',' + (v - 14) + ',0.35)';
      g.fillRect((k * 89) % w, (k * 151) % h, 2, 2);
    }
  });
  var MATAF_EARLY = makeTex(1024, 1024, function (g, w, h) {
    g.fillStyle = '#c9b591'; g.fillRect(0, 0, w, h);
    for (var i = 0; i < 5200; i++) {
      var v = 160 + ((i * 53) % 54);
      g.fillStyle = 'rgba(' + (v + 24) + ',' + (v + 12) + ',' + (v - 10) + ',' + (0.10 + ((i * 7) % 10) * 0.02) + ')';
      g.fillRect((i * 97) % w, (i * 59) % h, 2 + (i % 2), 2);
    }
    var cx = w / 2, cy = h / 2;
    g.strokeStyle = 'rgba(110,92,66,0.30)'; g.lineWidth = 3;
    for (var r = 90; r < w * 0.5; r += 58) {
      g.beginPath(); g.setLineDash([26, 14]); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
    }
    g.setLineDash([]);
  });
  var EARTH_TEX = makeTex(512, 512, function (g, w, h) {
    g.fillStyle = '#98835f'; g.fillRect(0, 0, w, h);
    for (var i = 0; i < 5200; i++) {
      var v = 120 + ((i * 41) % 62);
      g.fillStyle = 'rgba(' + (v + 20) + ',' + (v + 8) + ',' + (v - 12) + ',0.30)';
      g.fillRect((i * 67) % w, (i * 113) % h, 2, 2);
    }
  }, 18, 18);

  /* the court paving: dressed stone slabs, then pale marble */
  function makePaving(base, joint, alt, veins) {
    return makeTex(512, 512, function (g, w, h) {
      g.fillStyle = base; g.fillRect(0, 0, w, h);
      for (var r = 0; r < 3; r++) for (var q = 0; q < 3; q++) {
        g.fillStyle = ((r + q) % 2) ? base : alt;
        g.fillRect(q * 171 + 2, r * 171 + 2, 167, 167);
      }
      for (var k = 0; k < 3000; k++) {
        var v = 200 + ((k * 37) % 34);
        g.fillStyle = 'rgba(' + v + ',' + (v - 4) + ',' + (v - 16) + ',0.30)';
        g.fillRect((k * 83) % w, (k * 149) % h, 2, 2);
      }
      if (veins) {
        g.strokeStyle = veins; g.lineWidth = 1.4;
        for (var i = 0; i < 7; i++) {
          g.beginPath(); g.moveTo((i * 79 + 30) % w, 0); g.lineTo((i * 47 + 230) % w, h); g.stroke();
        }
      }
      g.strokeStyle = joint; g.lineWidth = 2.4;
      for (var j = 0; j <= 3; j++) {
        g.beginPath(); g.moveTo(j * 171, 0); g.lineTo(j * 171, h); g.stroke();
        g.beginPath(); g.moveTo(0, j * 171); g.lineTo(w, j * 171); g.stroke();
      }
    });
  }
  var PAVING_STONE = makePaving('#cabb9d', 'rgba(104,92,72,0.42)', '#c3b394', null);
  var PAVING_MARBLE = makePaving('#ede8dc', 'rgba(146,136,118,0.42)', '#e5e0d4', 'rgba(168,158,140,0.18)');
  var PAVING_EARLY = makePaving('#c8b48f', 'rgba(108,94,70,0.30)', '#c1ad88', null);

  /* ------------------------------ materials. */
  var MAT = {};
  MAT.marble = new THREE.MeshStandardMaterial({ color: 0xeee8da, roughness: 0.36, metalness: 0.04, envMapIntensity: 0.5 });
  MAT.marbleCap = new THREE.MeshStandardMaterial({ color: 0xd8d0be, roughness: 0.5, metalness: 0.02, envMapIntensity: 0.35 });
  MAT.stone = new THREE.MeshStandardMaterial({ color: 0xb3a486, roughness: 0.86, metalness: 0.02, envMapIntensity: 0.12 });
  MAT.stoneDark = new THREE.MeshStandardMaterial({ color: 0x8b7e65, roughness: 0.9, metalness: 0.02, envMapIntensity: 0.1 });
  MAT.gold = new THREE.MeshStandardMaterial({ color: 0xb98d2e, roughness: 0.42, metalness: 0.72, envMapIntensity: 0.55, emissive: 0x120b02 });
  MAT.goldDark = new THREE.MeshStandardMaterial({ color: 0x6e531c, roughness: 0.5, metalness: 0.6, envMapIntensity: 0.5, emissive: 0x0d0801 });
  MAT.goldSoft = new THREE.MeshStandardMaterial({ color: 0xcaa54a, roughness: 0.36, metalness: 0.72, envMapIntensity: 0.75, emissive: 0x160e03 });
  MAT.silver = new THREE.MeshStandardMaterial({ color: 0xdde1e6, roughness: 0.26, metalness: 0.86, envMapIntensity: 0.9 });
  MAT.wood = new THREE.MeshStandardMaterial({ color: 0x5d3c1e, roughness: 0.78, metalness: 0.02, envMapIntensity: 0.08 });
  MAT.woodDark = new THREE.MeshStandardMaterial({ color: 0x3a2715, roughness: 0.82, metalness: 0.02, envMapIntensity: 0.06 });
  MAT.recess = new THREE.MeshStandardMaterial({ color: 0x17120c, roughness: 0.92, metalness: 0.01, envMapIntensity: 0 });
  MAT.blackStone = new THREE.MeshStandardMaterial({ color: 0x0b0909, roughness: 0.62, metalness: 0.04, envMapIntensity: 0.22, flatShading: true });
  MAT.silverMatte = new THREE.MeshStandardMaterial({ color: 0xe6e7e8, roughness: 0.36, metalness: 0.55, envMapIntensity: 0.7, flatShading: true });
  MAT.glass = new THREE.MeshStandardMaterial({ color: 0xdff0ff, roughness: 0.12, metalness: 0.1, transparent: true, opacity: 0.4, envMapIntensity: 0.8 });
  MAT.sitara = new THREE.MeshStandardMaterial({ map: SITARA_TEX, roughness: 0.62, metalness: 0.16, envMapIntensity: 0.3 });
  MAT.earth = new THREE.MeshStandardMaterial({ map: EARTH_TEX, color: 0x8f7a5e, roughness: 0.95, metalness: 0, envMapIntensity: 0.03 });

  /* the cloth definitions: map + bump + reflectance */
  var CLOTH_DEF = {
    stone: { map: STONE.alternating.color, bump: STONE.alternating.bump, bumpScale: 0.12, rough: 0.94, metal: 0.01, env: 0.04, topC: 0x8f7c5d },
    pale: { map: KISWAH.pale.map, bump: KISWAH.pale.bump, bumpScale: 0.03, rough: 0.74, metal: 0.02, env: 0.1, topC: 0xb9ab8c },
    black: { map: KISWAH.black.map, bump: KISWAH.black.bump, bumpScale: 0.035, rough: 0.72, metal: 0.10, env: 0.28, topC: 0x181a1e }
  };
  var COVER_SIDE = new THREE.MeshStandardMaterial({ roughness: 0.74, metalness: 0.03, envMapIntensity: 0.12, transparent: true, opacity: 1 });
  var COVER_TOP = new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0.02, envMapIntensity: 0.06, transparent: true, opacity: 1, depthWrite: true });
  var COVER_ALL = [COVER_SIDE, COVER_SIDE, COVER_TOP, COVER_TOP, COVER_SIDE, COVER_SIDE];
  /* blend canvas for the cloth morphs */
  var MIX_CANVAS = document.createElement('canvas'); MIX_CANVAS.width = MIX_CANVAS.height = 512;
  var MIX_CTX = MIX_CANVAS.getContext('2d');
  var MIX_TEX = new THREE.CanvasTexture(MIX_CANVAS);
  MIX_TEX.wrapS = MIX_TEX.wrapT = THREE.RepeatWrapping;
  MIX_TEX.encoding = THREE.sRGBEncoding;
  MIX_TEX.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy ? renderer.capabilities.getMaxAnisotropy() : 1);
  var MIX_SIG = '';

  /* the exposed masonry shell under the cloth */
  var WALL_MAT = {
    alternating: new THREE.MeshStandardMaterial({ map: STONE.alternating.color, bumpMap: STONE.alternating.bump, bumpScale: 0.1, roughness: 0.9, envMapIntensity: 0.06 }),
    dressed: new THREE.MeshStandardMaterial({ map: STONE.dressed.color, bumpMap: STONE.dressed.bump, bumpScale: 0.09, roughness: 0.82, envMapIntensity: 0.1 }),
    basalt: new THREE.MeshStandardMaterial({ map: STONE.basalt.color, bumpMap: STONE.basalt.bump, bumpScale: 0.09, roughness: 0.7, envMapIntensity: 0.22 })
  };

  /* ------------------------------ the morning air (PMREM) */
  var ENV = (function () {
    var c = document.createElement('canvas'); c.width = 128; c.height = 256;
    var g = c.getContext('2d');
    var gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, '#6f95b8'); gr.addColorStop(0.44, '#e9d7b1');
    gr.addColorStop(0.5, '#f5c78d'); gr.addColorStop(0.56, '#c9975f'); gr.addColorStop(1, '#5b4936');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 256);
    var sunG = g.createRadialGradient(96, 60, 3, 96, 60, 40);
    sunG.addColorStop(0, 'rgba(255,244,218,1)'); sunG.addColorStop(1, 'rgba(255,244,218,0)');
    g.fillStyle = sunG; g.fillRect(0, 0, 128, 256);
    var cg = g.createLinearGradient(0, 70, 0, 110);
    cg.addColorStop(0, 'rgba(255,255,255,0)'); cg.addColorStop(0.5, 'rgba(255,250,240,0.18)'); cg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = cg; g.fillRect(0, 70, 128, 40);
    var tex = new THREE.CanvasTexture(c);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    var pm = new THREE.PMREMGenerator(renderer);
    var rt = pm.fromEquirectangular(tex);
    pm.dispose(); tex.dispose();
    return rt.texture;
  })();
  scene.environment = ENV;

  /* ------------------------------ geometry helpers */
  var ROT = Math.PI / 4;
  function lp(x, z) { return [(x + z) * Math.SQRT1_2, (z - x) * Math.SQRT1_2]; }
  var BOX = new THREE.BoxGeometry(1, 1, 1);
  function meshOf(geo, mat) { var m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; return m; }
  function boxAt(parent, w, h, d, x, y, z, mat) {
    var m = meshOf(BOX, mat);
    m.scale.set(w, h, d); m.position.set(x, y, z);
    parent.add(m);
    return m;
  }
  function gift() { return new THREE.Group(); }
  function mbox(parent, w, h, d, x, y, z, mat, ry) {
    var m = new THREE.Mesh(BOX, mat);
    m.scale.set(w, h, d); m.position.set(x, y, z);
    if (ry) m.rotation.y = ry;
    parent.add(m); return m;
  }

  /* the House's nominal massing (KAA-016; all approximate) */
  var HOUSE = {
    xE: 6.43, xW: -6.43, xWz: -11.93, zN: 5.515, zS: -5.515,  /* the original foundation is a rectangle extending 5.5 m beyond the Quraysh NW wall (KAA-006, KAA-013) */
    t: 0.95, doorX: 3.3, doorW: 1.9, doorH: 3.1, doorBottom: 2.13,
    hijrH: 1.33,   /* the bowl: see HIJR below (survey-derived crescent, KAA-018) */
    shadH: 0.54, shadW: 0.72
  };
  /* the Maqām stands east of the door, within the maṭāf */
  var MAQAM = lp(HOUSE.doorX + 0.4, 15.2);

  /* ==========================================================================
     THE HOUSE — materials and geometry shared by every era object
     ========================================================================== */
  var wallMats = {};
  ['alternating', 'dressed', 'basalt'].forEach(function (k) {
    wallMats[k] = new THREE.MeshStandardMaterial({ map: STONE[k].color, bumpMap: STONE[k].bump, bumpScale: 0.09,
      roughness: k === 'basalt' ? 0.74 : 0.86, metalness: 0.02, envMapIntensity: k === 'basalt' ? 0.2 : 0.08 });
  });

  /* the shadharwān: a sloping marble base on three sides (KAA-020) */
  var shadProfile = new THREE.Shape();
  shadProfile.moveTo(0, 0); shadProfile.lineTo(HOUSE.shadW, 0);
  shadProfile.lineTo(0.10, HOUSE.shadH); shadProfile.lineTo(0, HOUSE.shadH);
  shadProfile.closePath();
  function shadGeoFor(len) {
    var g = new THREE.ExtrudeGeometry(shadProfile, { depth: len, bevelEnabled: false });
    g.translate(0, 0, -len / 2);
    return g;
  }
  var SHAD_MAT = new THREE.MeshStandardMaterial({ color: 0xdcd6c8, roughness: 0.42, metalness: 0.03, envMapIntensity: 0.4 });
  var WOODC = { frame: 0x3a2715, leaf: 0x5d3c1e, chase: 0x2a1c0a };
  var GOLDC = { frame: 0x5a4314, leaf: 0xc4922a, chase: 0x2a1c0a };

  /* ------------------------------ the Ḥijr.
     The real plan is a crescent bowl, not a half-circle: an arc of about
     210° fitted to the published survey figures (8.46 m from the wall face
     to the inner face at its middle) and the OpenStreetMap trace (inner
     radius 4.63, centre 4.23 m out, sweep ~211°; outer radius 5.88).
     Inner radius 4.67 m, outer 5.82 m (ring 1.15 m thick, 1.33 m high),
     centre 3.79 m out from the north-western wall. Its inner tips stop
     2.5 m short of the wall near the Shami and Iraqi corners (8.97 m
     apart); its outer tips sit at the corner line (z = ±5.64). It is NOT
     joined to the Kaaba: each corner opening is closed by a short wooden
     gate (2.39 m) from the Kaaba corner to the outer wall tip, so the
     whole original strip lies inside the enclosure (Saudipedia: "short
     wooden doors on both the eastern and western sides that connect it to
     al-Kaaba when closed"). The bowl area is ~74 m² against the House's
     ~142 m²; the original foundation is a rectangle extending 5.5 m beyond
     the wall (about 11.03 × 5.5 = 61 m²), covering roughly three quarters of
     the enclosure (the far crescent beyond it is not the House). Coordinates
     below are in the ḥijr group's frame: x = 0 at the north-western wall,
     outward toward −x; z along the wall. */
  var HIJR = {
    /* fitted to the published depth (8.46 m from the wall face to the inner
       face at the middle, cx + rIn) and the OpenStreetMap trace (~211° arc,
       ends near the corners ~2.5 m off the wall). The corner gate spans from
       the Kaaba corner (0, ±5.515) to the outer wall tip (−2.39, ±5.64):
       2.39 m each. Ring 1.15 m thick, 1.33 m high; bowl area ~74 m². */
    cx: 3.794, rIn: 4.666, rOut: 5.816, sweepOut: 104, sweepIn: 106,
    tipX: -2.508, tipZ: 4.485,
    h: 1.33
  };
  function hijrPt(r, phiDeg) {
    var a = phiDeg * Math.PI / 180;
    return [-HIJR.cx - r * Math.cos(a), r * Math.sin(a)];
  }
  function ringShape(rOut, rIn, sweepOut, sweepIn) {
    var sh = new THREE.Shape(), i, n = 48, p;
    for (i = 0; i <= n; i++) { p = hijrPt(rOut, -sweepOut + (2 * sweepOut) * i / n); if (i === 0) sh.moveTo(p[0], p[1]); else sh.lineTo(p[0], p[1]); }
    for (i = 0; i <= n; i++) { p = hijrPt(rIn, sweepIn - (2 * sweepIn) * i / n); sh.lineTo(p[0], p[1]); }
    sh.closePath();
    return sh;
  }
  function bowlShape(r, sweep, wallZ) {
    /* the whole bowl floor: from the wall line out to the inner arc */
    var sh = new THREE.Shape(), i, n = 48, p;
    sh.moveTo(0.0, -wallZ);
    sh.lineTo(0.0, wallZ);
    p = hijrPt(r, sweep); sh.lineTo(p[0], p[1]);
    for (i = 1; i <= n; i++) { p = hijrPt(r, sweep - 2 * sweep * i / n); sh.lineTo(p[0], p[1]); }
    /* from the −sweep tip back to the wall start */
    sh.lineTo(0.0, -wallZ);
    sh.closePath();
    return sh;
  }
  function extrudeXZ(shape, h) {
    var g = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false, curveSegments: 1 });
    g.rotateX(-Math.PI / 2);
    return g;
  }
  /* Cap and plinth: ring bands following the bowl's outer edge. The cap is
     the same arc, 0.06 m proud of both faces; the plinth a low skirt. */
  var HIJR_GEO = {
    wall: extrudeXZ(ringShape(HIJR.rOut, HIJR.rIn, HIJR.sweepOut, HIJR.sweepIn), HIJR.h),
    cap: extrudeXZ(ringShape(HIJR.rOut + 0.06, HIJR.rIn - 0.06, HIJR.sweepOut, HIJR.sweepIn), 0.16),
    plinth: extrudeXZ(ringShape(HIJR.rOut + 0.08, HIJR.rIn - 0.08, HIJR.sweepOut, HIJR.sweepIn), 0.20),
    floor: extrudeXZ(bowlShape(HIJR.rIn - 0.03, HIJR.sweepIn - 0.5, HOUSE.zN + 0.08), 0.06)
  };

  /* the reveal shape: the original foundation as a rectangle (KAA-006) —
     the part of the House left outside the Quraysh walls, extending 5.5 m
     beyond the present north-western wall, full width and full height. It
     covers about three quarters of the ḥijr interior; the far crescent
     beyond it is not the House. The dashed outline marks the whole original
     footprint (present house + the rectangle). */
  var FOUND_DEPTH = HOUSE.xW - HOUSE.xWz;           /* 5.5 m */
  function stripBandShape(D, wallZ) {
    var sh = new THREE.Shape();
    sh.moveTo(-D, -wallZ); sh.lineTo(-D, wallZ); sh.lineTo(0, wallZ); sh.lineTo(0, -wallZ); sh.closePath();
    return sh;
  }
  var foundStripGeo = extrudeXZ(stripBandShape(FOUND_DEPTH, HOUSE.zN - 0.02), 1);   /* unit height; scaled in y */
  function edgeGeo(geo) { return new THREE.EdgesGeometry(geo, 25); }
  var REVEAL_GOLD_BASE = 0.5, REVEAL_GOLDLINE_BASE = 1;
  var REVEAL_GOLD = new THREE.MeshStandardMaterial({
    color: 0xe0a72c, roughness: 0.32, metalness: 0.2, transparent: true, opacity: 0,
    side: THREE.DoubleSide, depthWrite: false, emissive: 0x6a4a0a, envMapIntensity: 0.55
  });
  var REVEAL_GOLD_LINE = new THREE.LineBasicMaterial({ color: 0x7a5206, transparent: true, opacity: 0 });
  var FULL_FOUND_GEO = (function () {
    var g = new THREE.EdgesGeometry(BOX, 1);
    return g;
  })();
  var REVEAL_GROUND_GEO = (function () {
    /* a unit square on the ground, centred on the origin; scaled/placed to
       the original foundation footprint by applyLive */
    var pts = [
      new THREE.Vector3(-0.5, 0, -0.5), new THREE.Vector3(0.5, 0, -0.5),
      new THREE.Vector3(0.5, 0, -0.5), new THREE.Vector3(0.5, 0, 0.5),
      new THREE.Vector3(0.5, 0, 0.5), new THREE.Vector3(-0.5, 0, 0.5),
      new THREE.Vector3(-0.5, 0, 0.5), new THREE.Vector3(-0.5, 0, -0.5)
    ];
    return new THREE.BufferGeometry().setFromPoints(pts);
  })();

  /* ------------------------------ the maṭāf: two discs (packed ground early;
     white marble Ottoman onward) and the site survey trace. Each era object
     only toggles and places these. */

  /* ==========================================================================
     THE PRECINCTS
     Built only from what the ledger reports; no towers, no citadels.
     · Quraysh: nothing — the square was open (KAA-010, reported at 8 AH).
     · After 17/26 AH (shown from Ibn al-Zubayr): ʿUmar's low lamp-wall, lower
       than a man, lamps on its head; and the one low colonnade credited to
       ʿUthmān as an account (KAA-011, KAA-012).
     · Ottoman: a stone arcade round the court, seven minarets (KAA-024).
     · Saudi: the enlarged court, eleven reported minarets (KAA-027).
     · Present: the largest marble court, thirteen reported minarets.
     Each court is one baked mesh (plus its floor plane), so it can sink and
     rise whole, without ghosting: the old court drops below the ground while
     the new court climbs into place.
     ========================================================================== */
  var LAM = {};
  function lam(hex) {
    if (!LAM[hex]) { var c = new THREE.Color(hex); c.convertSRGBToLinear(); LAM[hex] = new THREE.MeshLambertMaterial({ color: c }); }
    return LAM[hex];
  }
  function pBox(g, w, h, d, x, y, z, col, ry) {
    var m = new THREE.Mesh(BOX, lam(col));
    m.scale.set(w, h, d); m.position.set(x, y, z);
    if (ry) m.rotation.y = ry;
    g.add(m); return m;
  }
  function pCyl(g, rt, rb, h, x, y, z, col, seg) {
    var m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg || 10), lam(col));
    m.position.set(x, y, z); g.add(m); return m;
  }
  var PARCHS = {};
  function parchGeo(w, h, depth) {
    var key = [w.toFixed(2), h.toFixed(2), depth.toFixed(2)].join('|');
    if (PARCHS[key]) return PARCHS[key];
    var s = new THREE.Shape();
    s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); s.closePath();
    var ow = w * 0.74, sill = 0.06, spring = h * 0.40, apex = h * 0.86;
    var hole = new THREE.Path();
    hole.moveTo(-ow / 2, sill); hole.lineTo(-ow / 2, spring);
    hole.quadraticCurveTo(-ow / 2, apex * 0.96, 0, apex);
    hole.quadraticCurveTo(ow / 2, apex * 0.96, ow / 2, spring);
    hole.lineTo(ow / 2, sill); hole.closePath();
    s.holes.push(hole);
    var geo = new THREE.ExtrudeGeometry(s, { depth: depth, bevelEnabled: false, curveSegments: 5 });
    geo.translate(0, 0, -depth / 2);
    PARCHS[key] = geo;
    return geo;
  }
  function pArch(g, w, h, depth, x, y, z, col, axis) {
    var m = new THREE.Mesh(parchGeo(w, h, depth), lam(col));
    m.position.set(x, y, z);
    if (axis !== 'x') m.rotation.y = Math.PI / 2;
    g.add(m); return m;
  }
  function pCrescent(g, x, y, z, r) {
    var m = new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.22, 5, 12, Math.PI * 1.35), lam(0xd8b054));
    m.position.set(x, y, z); m.rotation.z = Math.PI * 0.82; g.add(m); return m;
  }

  /* a slim round minaret. style: 'ottoman' (one balcony, conical lead cap),
     'saudi' (two balconies), 'modern' (square foot, two balconies, lantern,
     pyramid cap, crescent). */
  function minaretInto(g, x, z, h, style, bodyCol, capCol) {
    var k = 0.8 + h / 300;
    if (style === 'ottoman') {
      var bh = h * 0.12;
      pBox(g, 2.4 * k, bh, 2.4 * k, x, bh / 2, z, bodyCol);
      pBox(g, 2.9 * k, 0.36, 2.9 * k, x, bh + 0.18, z, bodyCol);
      var sh = h * 0.50;
      pCyl(g, 0.82 * k, 1.02 * k, sh, x, bh + 0.36 + sh / 2, z, bodyCol, 12);
      var by = bh + 0.36 + sh;
      pCyl(g, 1.30 * k, 1.08 * k, 0.26, x, by, z, bodyCol, 12);
      pCyl(g, 1.34 * k, 1.34 * k, 0.07, x, by + 0.165, z, 0xb7903f, 12);
      var uh = h * 0.19;
      pCyl(g, 0.56 * k, 0.70 * k, uh, x, by + 0.14 + uh / 2, z, bodyCol, 10);
      var cy = by + 0.14 + uh;
      pCyl(g, 0.74 * k, 0.74 * k, 0.16, x, cy + 0.06, z, bodyCol, 10);
      pCyl(g, 0.04, 0.86 * k, h * 0.145, x, cy + 0.14 + h * 0.0725, z, capCol, 10);
      pCrescent(g, x, cy + 0.34 + h * 0.145, z, 0.24);
      return;
    }
    if (style === 'saudi') {
      var b2 = h * 0.11;
      pBox(g, 2.7 * k, b2, 2.7 * k, x, b2 / 2, z, bodyCol);
      pBox(g, 3.2 * k, 0.38, 3.2 * k, x, b2 + 0.19, z, bodyCol);
      var s2 = h * 0.38;
      pCyl(g, 0.92 * k, 1.16 * k, s2, x, b2 + 0.38 + s2 / 2, z, bodyCol, 12);
      var q1 = b2 + 0.38 + s2;
      pCyl(g, 1.56 * k, 1.30 * k, 0.28, x, q1, z, bodyCol, 12);
      pCyl(g, 1.60 * k, 1.60 * k, 0.07, x, q1 + 0.20, z, 0xb7903f, 12);
      var s3 = h * 0.19;
      pCyl(g, 0.66 * k, 0.82 * k, s3, x, q1 + 0.14 + s3 / 2, z, bodyCol, 10);
      var q2 = q1 + 0.14 + s3;
      pCyl(g, 1.22 * k, 1.04 * k, 0.24, x, q2, z, bodyCol, 10);
      pCyl(g, 1.26 * k, 1.26 * k, 0.06, x, q2 + 0.17, z, 0xb7903f, 10);
      var s4 = h * 0.10;
      pCyl(g, 0.52 * k, 0.62 * k, s4, x, q2 + 0.14 + s4 / 2, z, bodyCol, 10);
      var q3 = q2 + 0.14 + s4;
      pCyl(g, 0.72 * k, 0.72 * k, 0.16, x, q3 + 0.06, z, bodyCol, 10);
      pCyl(g, 0.04, 0.84 * k, h * 0.135, x, q3 + 0.14 + h * 0.0675, z, capCol, 10);
      pCrescent(g, x, q3 + 0.32 + h * 0.135, z, 0.26);
      return;
    }
    var b3 = h * 0.09;
    pBox(g, 3.2 * k, b3, 3.2 * k, x, b3 / 2, z, bodyCol);
    pBox(g, 3.7 * k, 0.42, 3.7 * k, x, b3 + 0.21, z, bodyCol);
    var sqH = h * 0.22;
    pBox(g, 2.2 * k, sqH, 2.2 * k, x, b3 + 0.42 + sqH / 2, z, bodyCol);
    var r0 = b3 + 0.42 + sqH;
    pBox(g, 2.7 * k, 0.34, 2.7 * k, x, r0 + 0.17, z, bodyCol);
    var r1 = h * 0.26;
    pCyl(g, 0.88 * k, 1.08 * k, r1, x, r0 + 0.34 + r1 / 2, z, bodyCol, 12);
    var w1 = r0 + 0.34 + r1;
    pCyl(g, 1.44 * k, 1.24 * k, 0.28, x, w1, z, bodyCol, 12);
    pCyl(g, 1.48 * k, 1.48 * k, 0.07, x, w1 + 0.20, z, 0xb7903f, 12);
    var r2 = h * 0.15;
    pCyl(g, 0.64 * k, 0.80 * k, r2, x, w1 + 0.14 + r2 / 2, z, bodyCol, 10);
    var w2 = w1 + 0.14 + r2;
    pCyl(g, 1.18 * k, 1.02 * k, 0.24, x, w2, z, bodyCol, 10);
    pCyl(g, 1.22 * k, 1.22 * k, 0.06, x, w2 + 0.17, z, 0xb7903f, 10);
    var lh = h * 0.095;
    pBox(g, 1.3 * k, lh, 1.3 * k, x, w2 + 0.14 + lh / 2, z, bodyCol);
    var w3 = w2 + 0.14 + lh;
    pBox(g, 1.7 * k, 0.28, 1.7 * k, x, w3 + 0.14, z, bodyCol);
    pCyl(g, 0.04, 0.95 * k, h * 0.07, x, w3 + 0.28 + h * 0.035, z, capCol, 4);
    pCrescent(g, x, w3 + 0.52 + h * 0.07, z, 0.34);
  }

  /* the early court: ʿUmar's low lamp-wall and ʿUthmān's single colonnade
     (KAA-011, KAA-012). The wall is below a man's height; the colonnade is
     one lean-to row on the north side only. */
  function earlyCourt() {
    var root = new THREE.Group();
    var hw = 22, hd = 19, H = 2.2, T = 0.55;
    var floorTex = PAVING_EARLY.clone(); floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set((hw * 2 - T - 0.4) / 7, (hd * 2 - T - 0.4) / 7); floorTex.needsUpdate = true;
    var floor = new THREE.Mesh(new THREE.PlaneGeometry(hw * 2 - T - 0.4, hd * 2 - T - 0.4),
      new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.86, metalness: 0.01, envMapIntensity: 0.08 }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = 0.075; floor.receiveShadow = true;
    root.add(floor);
    var g = new THREE.Group();
    var C = { wall: 0xa99672, dark: 0x7c6a4c, col: 0x8e7a58, roof: 0x7a6847, lamp: 0x6e5c40, glow: 0xf0d996 };
    function run(axis, at, a, b) {
      var c = (a + b) / 2, gp = 3.4, g0 = c - gp / 2, g1 = c + gp / 2;
      function seg(p, q) {
        if (q - p < 0.05) return;
        if (axis === 'x') {
          pBox(g, q - p, H, T, (p + q) / 2, H / 2, at, C.wall);
          pBox(g, q - p + 0.02, 0.16, T + 0.20, (p + q) / 2, H + 0.08, at, C.wall);
          pBox(g, q - p + 0.06, 0.10, T + 0.30, (p + q) / 2, 0.05, at, C.dark);
          for (var x = p + 1.5; x < q - 0.6; x += 3.1) {
            pCyl(g, 0.15, 0.20, 0.22, x, H + 0.27, at, C.lamp, 8);
            pCyl(g, 0.24, 0.16, 0.12, x, H + 0.44, at, C.lamp, 8);
            pBox(g, 0.30, 0.26, 0.30, x, H + 0.63, at, C.glow);
            pCyl(g, 0.02, 0.20, 0.12, x, H + 0.82, at, C.lamp, 8);
          }
        } else {
          pBox(g, T, H, q - p, at, H / 2, (p + q) / 2, C.wall);
          pBox(g, T + 0.20, 0.16, q - p + 0.02, at, H + 0.08, (p + q) / 2, C.wall);
          pBox(g, T + 0.30, 0.10, q - p + 0.06, at, 0.05, (p + q) / 2, C.dark);
          for (var z = p + 1.5; z < q - 0.6; z += 3.1) {
            pCyl(g, 0.15, 0.20, 0.22, at, H + 0.27, z, C.lamp, 8);
            pCyl(g, 0.24, 0.16, 0.12, at, H + 0.44, z, C.lamp, 8);
            pBox(g, 0.30, 0.26, 0.30, at, H + 0.63, z, C.glow);
            pCyl(g, 0.02, 0.20, 0.12, at, H + 0.82, z, C.lamp, 8);
          }
        }
      }
      seg(a, g0); seg(g1, b);
      if (axis === 'x') {
        pBox(g, 0.46, H + 0.35, 0.46, g0 - 0.10, (H + 0.35) / 2, at, C.wall);
        pBox(g, 0.46, H + 0.35, 0.46, g1 + 0.10, (H + 0.35) / 2, at, C.wall);
      } else {
        pBox(g, 0.46, H + 0.35, 0.46, at, (H + 0.35) / 2, g0 - 0.10, C.wall);
        pBox(g, 0.46, H + 0.35, 0.46, at, (H + 0.35) / 2, g1 + 0.10, C.wall);
      }
    }
    run('x', hd, -hw, hw); run('x', -hd, -hw, hw);
    run('z', hw, -hd, hd); run('z', -hw, -hd, hd);
    /* the single low colonnade on the north side: a lean-to on short columns
       with base, shaft, capital and a timber beam carrying the roof */
    var colH = 2.45, zc = hd - T / 2 - 2.5;
    for (var x = -hw + 3.0; x <= hw - 3.0; x += 3.4) {
      pCyl(g, 0.16, 0.21, colH, x, colH / 2, zc, C.col, 10);
      pBox(g, 0.54, 0.14, 0.54, x, colH + 0.07, zc, C.dark);
      pBox(g, 0.66, 0.10, 0.66, x, colH + 0.19, zc, C.col);
      pBox(g, 0.58, 0.20, 0.58, x, 0.10, zc, C.dark);
    }
    pBox(g, hw * 2 - 6.0, 0.18, 0.34, 0, colH + 0.33, zc, C.dark);
    pBox(g, hw * 2 - 6.0, 0.20, 3.0, 0, colH + 0.52, zc + 0.2, C.roof);
    pBox(g, hw * 2 - 5.6, 0.10, 0.26, 0, colH + 0.67, zc + 1.65, C.dark);
    var baked = merge.bakeToMesh(g, 0.92, 0.06);
    baked.castShadow = true; baked.receiveShadow = true;
    root.add(baked);
    root.userData.sink = 6;
    scene.add(root);
    return root;
  }

  /* the courts of the Ottoman, Saudi and present eras.
     The ledger reports a stone arcade and seven minarets (Ottoman 1629),
     then enlarged courts with eleven and thirteen reported. A colonnade is a
     solid architectural wall pierced by pointed arches, carrying a roof over
     a deep walk, with corner pavilions that give the minarets a base. Each
     court is a paved plane, a low plinth, four arcaded galleries (piers,
     arches, lintel band, lean-to roof, outer low parapet), corner pavilions
     at the four corners, and slim round minarets rising from them. No
     battlements, no gate towers. */
  function arcadeCourt(spec) {
    var root = new THREE.Group();
    var hw = spec.halfW, hd = spec.halfD, H = spec.H, T = spec.T, C = spec.C, bay = spec.bay, depth = spec.depth;
    /* paved court floor */
    var ftx = spec.paving.clone(); ftx.wrapS = ftx.wrapT = THREE.RepeatWrapping; ftx.repeat.set((hw * 2) / spec.tile, (hd * 2) / spec.tile); ftx.needsUpdate = true;
    var floor = new THREE.Mesh(new THREE.PlaneGeometry(hw * 2, hd * 2),
      new THREE.MeshStandardMaterial({ map: ftx, roughness: spec.floorRough, metalness: 0.03, envMapIntensity: spec.floorEnv }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = 0.045; floor.receiveShadow = true;
    root.add(floor);
    var g = new THREE.Group();
    /* stepped plinth under the whole arcade line (outer edge), 0.55 m */
    function plinth(axis, at, len, w) {
      if (axis === 'x') {
        pBox(g, len + w, 0.34, w, 0, 0.17, at, C.plinth);
        pBox(g, len + w + 0.3, 0.16, w + 0.3, 0, 0.42, at, C.dark);
      } else {
        pBox(g, w, 0.34, len + w, at, 0.17, 0, C.plinth);
        pBox(g, w + 0.3, 0.16, len + w + 0.3, at, 0.42, 0, C.dark);
      }
    }
    plinth('x', hd, hw * 2, 1.0); plinth('x', -hd, hw * 2, 1.0);
    plinth('z', hw, hd * 2, 1.0); plinth('z', -hw, hd * 2, 1.0);

    /* one gallery side: axis 'x' runs along x at z = at (sign = +1 outer is +z)
       The outer face is the arcade wall (pier thickness T), the inner column
       line sits at depth d0 from it. */
    function gallery(axis, at, sign) {
      var L = axis === 'x' ? hw * 2 : hd * 2;
      var outer = at, inner = at - sign * depth;
      var face = outer - sign * T / 2;           /* outer face plane */
      var back = outer + sign * T / 2;           /* inner face of the arch wall */
      var margin = 2.2;
      var n = Math.max(2, Math.round((L - 2 * margin) / bay));
      var step = (L - 2 * margin) / n;
      var ch = H, bayW = step;
      /* piers: between bays, with base and capital */
      for (var i = 0; i <= n; i++) {
        var p = -L / 2 + margin + i * step;
        var pw = 1.06;
        if (i === 0) p = -L / 2 + margin - 0.1;
        if (i === n) p = L / 2 - margin + 0.1;
        if (axis === 'x') {
          /* pier: base plinth, shaft, moulded capital (two steps), and a
             small engaged column on the walk side with its own base + cap */
          pBox(g, pw, ch, T + 0.16, p, 0.42 + ch / 2, outer, C.col);
          pBox(g, pw + 0.30, 0.26, T + 0.40, p, 0.55, outer, C.dark);
          pBox(g, pw + 0.16, 0.16, T + 0.26, p, 0.76, outer, C.col);
          pBox(g, pw + 0.26, 0.30, T + 0.36, p, 0.42 + ch - 0.15, outer, C.dark);
          pBox(g, pw + 0.12, 0.18, T + 0.22, p, 0.42 + ch + 0.09, outer, C.col);
          pCyl(g, 0.19, 0.24, ch - 0.2, p, 0.42 + (ch - 0.2) / 2, inner, C.col, 10);
          pBox(g, 0.60, 0.18, 0.60, p, 0.52, inner, C.dark);
          pBox(g, 0.56, 0.14, 0.56, p, 0.42 + ch - 0.24, inner, C.dark);
          pBox(g, 0.74, 0.12, 0.74, p, 0.42 + ch - 0.12, inner, C.col);
        } else {
          pBox(g, T + 0.16, ch, pw, outer, 0.42 + ch / 2, p, C.col);
          pBox(g, T + 0.40, 0.26, pw + 0.30, outer, 0.55, p, C.dark);
          pBox(g, T + 0.26, 0.16, pw + 0.16, outer, 0.76, p, C.col);
          pBox(g, T + 0.36, 0.30, pw + 0.26, outer, 0.42 + ch - 0.15, p, C.dark);
          pBox(g, T + 0.22, 0.18, pw + 0.12, outer, 0.42 + ch + 0.09, p, C.col);
          pCyl(g, 0.19, 0.24, ch - 0.2, inner, 0.42 + (ch - 0.2) / 2, p, C.col, 10);
          pBox(g, 0.60, 0.18, 0.60, inner, 0.52, p, C.dark);
          pBox(g, 0.56, 0.14, 0.56, inner, 0.42 + ch - 0.24, p, C.dark);
          pBox(g, 0.74, 0.12, 0.74, inner, 0.42 + ch - 0.12, p, C.col);
        }
      }
      /* arch spandrels: one panel entering each bay, from pier edge to pier edge, sill at 2.2 m */
      for (var k = 0; k < n; k++) {
        var c = -L / 2 + margin + (k + 0.5) * step;
        var span = step - 1.1;
        if (axis === 'x') pArch(g, step - 0.06, ch + 0.05, T, c, 0.42, outer, C.arch, 'x');
        else pArch(g, step - 0.06, ch + 0.05, T, outer, 0.42, c, C.arch, 'z');
      }
      /* a low sill wall under each arch (the parapet between court and walk) */
      if (axis === 'x') {
        pBox(g, L - margin * 2 + 1.2, 0.95, T * 0.8, 0, 0.42 + 0.475, outer, C.wall);
        /* architrave / cornice band over the arches, continuing round the whole side */
        pBox(g, L + 0.9, 0.34, T + 0.36, 0, 0.42 + ch + 0.17, outer, C.wall);
        /* dentil course: a row of small blocks under the cornice */
        var dN = Math.max(4, Math.round(L / 0.62));
        for (var di = 0; di < dN; di++) {
          var dxp = -L / 2 + (L * (di + 0.5)) / dN;
          pBox(g, 0.30, 0.16, T + 0.46, dxp, 0.42 + ch + 0.40, outer, C.dark);
        }
        pBox(g, L + 1.1, 0.16, T + 0.62, 0, 0.42 + ch + 0.55, outer, C.wall);
        pBox(g, L + 1.24, 0.10, T + 0.74, 0, 0.42 + ch + 0.68, outer, C.dark);
        /* roof over the walk: a shallow pitched slab from the arch wall to the
           inner column line, with a ridge and an overhanging edge */
        var r0 = back, r1 = inner - sign * 0.8;
        pBox(g, L, 0.26, Math.abs(r0 - r1) + 0.5, 0, 0.42 + ch + 0.88, (r0 + r1) / 2, C.roof);
        pBox(g, L, 0.10, 0.30, 0, 0.42 + ch + 1.05, inner - sign * 0.8, C.dark);
        pBox(g, L + 0.3, 0.12, 0.34, 0, 0.42 + ch + 1.02, outer + sign * 0.05, C.dark);
        /* the inner beam along the column line (above the little columns) */
        pBox(g, L, 0.34, 0.42, 0, 0.42 + hch(k) + 0.15, inner, C.wall);
        /* low parapet along the inner, court-facing roof edge, with a slim rail */
        pBox(g, L - 0.6, 0.36, 0.22, 0, 0.42 + ch + 1.19, inner - sign * 0.8, C.arch);
        pBox(g, L - 0.6, 0.07, 0.30, 0, 0.42 + ch + 1.41, inner - sign * 0.8, C.dark);
      } else {
        pBox(g, T * 0.8, 0.95, L - margin * 2 + 1.2, outer, 0.42 + 0.475, 0, C.wall);
        pBox(g, T + 0.36, 0.34, L + 0.9, outer, 0.42 + ch + 0.17, 0, C.wall);
        var dN2 = Math.max(4, Math.round(L / 0.62));
        for (var di2 = 0; di2 < dN2; di2++) {
          var dzp = -L / 2 + (L * (di2 + 0.5)) / dN2;
          pBox(g, T + 0.46, 0.16, 0.30, outer, 0.42 + ch + 0.40, dzp, C.dark);
        }
        pBox(g, T + 0.62, 0.16, L + 1.1, outer, 0.42 + ch + 0.55, 0, C.wall);
        pBox(g, T + 0.74, 0.10, L + 1.24, outer, 0.42 + ch + 0.68, 0, C.dark);
        var q0 = back, q1 = inner - sign * 0.8;
        pBox(g, Math.abs(q0 - q1) + 0.5, 0.26, L, (q0 + q1) / 2, 0.42 + ch + 0.88, 0, C.roof);
        pBox(g, 0.30, 0.10, L, inner - sign * 0.8, 0.42 + ch + 1.05, 0, C.dark);
        pBox(g, 0.34, 0.12, L + 0.3, outer + sign * 0.05, 0.42 + ch + 1.02, 0, C.dark);
        pBox(g, 0.42, 0.34, L, inner, 0.42 + hch(k) + 0.15, 0, C.wall);
        pBox(g, 0.22, 0.36, L - 0.6, inner - sign * 0.8, 0.42 + ch + 1.19, 0, C.arch);
        pBox(g, 0.30, 0.07, L - 0.6, inner - sign * 0.8, 0.42 + ch + 1.41, 0, C.dark);
      }
    }
    /* the little inner columns are shorter than the piers; parapet/beam sit just above them */
    function hch() { return H; }
    gallery('x', hd, 1); gallery('x', -hd, -1);
    gallery('z', hw, 1); gallery('z', -hw, -1);

    /* corner pavilions: a solid corner block carrying the minaret base */
    [[-hw, -hd, -1, -1], [hw, -hd, 1, -1], [-hw, hd, -1, 1], [hw, hd, 1, 1]].forEach(function (p) {
      var px = p[0] - p[2] * 0.7, pz = p[1] - p[3] * 0.7;
      pBox(g, 4.0, 0.34, 4.0, px, 0.17, pz, C.plinth);
      pBox(g, 3.5, 0.30, 3.5, px, 0.49, pz, C.dark);
      pBox(g, 3.1, H + 1.5, 3.1, px, 0.64 + (H + 1.5) / 2, pz, C.wall);
      /* a shallow blind niche on the court face */
      pBox(g, 1.2, 1.6, 0.10, px - p[2] * 1.56, 0.64 + 1.5, pz, C.dark);
      pBox(g, 0.10, 1.6, 1.2, px, 0.64 + 1.5, pz - p[3] * 1.56, C.dark);
      pBox(g, 3.5, 0.30, 3.5, px, 0.64 + H + 1.62, pz, C.dark);
      pBox(g, 2.9, 0.50, 2.9, px, 0.64 + H + 2.0, pz, C.arch);
      pBox(g, 2.3, 0.40, 2.3, px, 0.64 + H + 2.44, pz, C.dark);
      /* a small crown of merlons round the pavilion top */
      [[-1.35, -1.35], [0, -1.35], [1.35, -1.35], [-1.35, 0], [1.35, 0], [-1.35, 1.35], [0, 1.35], [1.35, 1.35]].forEach(function (q) {
        pBox(g, 0.42, 0.42, 0.42, px + q[0], 0.64 + H + 2.86, pz + q[1], C.wall);
      });
    });
    (spec.minarets || []).forEach(function (m) {
      minaretInto(g, m[0], m[1], m[2], spec.minStyle || 'ottoman', spec.minBody || C.wall, spec.minCap || 0x50635c);
    });
    var baked = merge.bakeToMesh(g, spec.rough, spec.env);
    baked.castShadow = true; baked.receiveShadow = true;
    root.add(baked);
    scene.add(root);
    return root;
  }

  var PREC_SPECS = {
    ottoman: {
      halfW: 26, halfD: 22, H: 4.4, T: 0.85, depth: 3.6, bay: 4.6,
      paving: PAVING_STONE, tile: 7, floorRough: 0.74, floorEnv: 0.12, rough: 0.86, env: 0.1,
      C: { wall: 0xc3b490, dark: 0x87775a, col: 0xb09c76, roof: 0x7a6f5c, arch: 0xb8a884, plinth: 0xb5a482 },
      minStyle: 'ottoman', minBody: 0xbcab89, minCap: 0x4f635b,
      minarets: [
        [-(26 - 0.7), -(22 - 0.7), 40], [26 - 0.7, -(22 - 0.7), 40],
        [-(26 - 0.7), 22 - 0.7, 40], [26 - 0.7, 22 - 0.7, 40],
        [-5.0, 22 - 0.7, 44], [5.0, 22 - 0.7, 44],
        [0, -(22 - 0.7), 44]
      ]
    },
    saudi: {
      halfW: 33, halfD: 27.5, H: 5.2, T: 0.95, depth: 4.0, bay: 4.9,
      paving: PAVING_MARBLE, tile: 9, floorRough: 0.5, floorEnv: 0.26, rough: 0.76, env: 0.18,
      C: { wall: 0xd2c6a8, dark: 0x97896d, col: 0xc0b291, roof: 0x8b8d84, arch: 0xc9bc9d, plinth: 0xc6b89a },
      minStyle: 'saudi', minBody: 0xcbbfa1, minCap: 0x4b695e,
      minarets: [
        [-(33 - 0.7), -(27.5 - 0.7), 46], [33 - 0.7, -(27.5 - 0.7), 46],
        [-(33 - 0.7), 27.5 - 0.7, 46], [33 - 0.7, 27.5 - 0.7, 46],
        [-6.0, 27.5 - 0.7, 50], [6.0, 27.5 - 0.7, 50],
        [-16, -(27.5 - 0.7), 48], [0, -(27.5 - 0.7), 48], [16, -(27.5 - 0.7), 48],
        [33 - 0.7, 13, 48], [-(33 - 0.7), 13, 48]
      ]
    },
    present: {
      halfW: 41, halfD: 34, H: 6.0, T: 1.05, depth: 4.4, bay: 5.2,
      paving: PAVING_MARBLE, tile: 10, floorRough: 0.36, floorEnv: 0.34, rough: 0.62, env: 0.28,
      C: { wall: 0xe4dcc9, dark: 0xb4a990, col: 0xd4cab5, roof: 0xa7a69d, arch: 0xd9d0bc, plinth: 0xd8ceba },
      minStyle: 'modern', minBody: 0xded5c1, minCap: 0x2f6b52,
      minarets: [
        [-(41 - 0.6), -(34 - 0.6), 84], [41 - 0.6, -(34 - 0.6), 84],
        [-(41 - 0.6), 34 - 0.6, 84], [41 - 0.6, 34 - 0.6, 84],
        [-7.0, 34 - 0.6, 92], [7.0, 34 - 0.6, 92],
        [-20, -(34 - 0.6), 86], [0, -(34 - 0.6), 86], [20, -(34 - 0.6), 86],
        [41 - 0.6, 15, 86], [41 - 0.6, -15, 86],
        [-(41 - 0.6), 15, 86], [-(41 - 0.6), -15, 86]
      ]
    }
  };
  var PREC = {
    early: earlyCourt(),
    ottoman: arcadeCourt(PREC_SPECS.ottoman),
    saudi: arcadeCourt(PREC_SPECS.saudi),
    present: arcadeCourt(PREC_SPECS.present)
  };
  var PREC_KEYS = ['early', 'ottoman', 'saudi', 'present'];
  /* each precinct group holds [floor plane, baked mesh, ...]; both are cloned
     per era build and the group itself is hidden */
  PREC_KEYS.forEach(function (k) { PREC[k].visible = false; });
  var MATAF_R = { early: 16, ottoman: 20.5, saudi: 24.5, present: 28.5 };

  /* ==========================================================================
     THE HOUSE — one live building that eases between states
     --------------------------------------------------------------------------
     A single live House object: walls, cloth (sides), roof cloth, coping,
     door, west door, sitara, Black Stone, mīzāb (wood and gold), shadharwān,
     Ḥijr wall/floor, the House strip highlight, maqām (early and late).
     Each era is a state {xW, h, doorY, west, hatim, shad, cover, door, mizab,
     late, wall, maqam}. Changing era sets a target; the live values ease
     toward it, so every change — height, the Ḥijr strip moving inside or
     out, doors rising or sinking, cloth re-dyeing, gold mīzāb replacing the
     wooden one — is one continuous, quick morph. No sinks, no cuts, no video.
     ========================================================================== */
  function st(o) {
    return Object.assign({
      open: 0,
      xW: HOUSE.xW, h: 13.1, doorY: 2.13, west: 0, sealed: 0, hatim: 1, shad: 0,
      cover: 'black', door: 'gold', mizab: 'gold', late: 1, wall: 'basalt',
      maqam: 2, prec: null, mataf: 'late', matafR: 28.5,
      /* lenses: reveal is live state, not per era; kiswah is on unless the
         viewer hides it; inside is the ghosted cutaway (0 = closed) */
      revealV: 0, kiswah: 1, inside: 0
    }, o);
  }
  var ERAS = [
    { i: 0, id: 'ibrahim', span: 'Ibrāhīm and Ismāʿīl (PBUH) · c. 2000 BCE (reported)', year: 'reported', short: 'Ibrāhīm (PBUH)', title: 'the founding enclosure (reported)',
      en: 'the founding enclosure (reported)', ur: 'بنیاد کا احاطہ (منقول)',
      patron: 'Ibrāhīm and Ismāʿīl (PBUH)', precName: null,
      summary: 'A reported tradition places the first enclosure here: a roofless wall about nine cubits high on the full foundation — the strip later left outside as the Ḥijr was inside it. The Quran names the site; no measured dimensions survive, so the model shows the reported low, roofless wall and labels it as reported.',
      facts: [['tradition', 'a roofless wall, about nine cubits (~4.4 m)'], ['footprint', 'the full foundation, Ḥijr inside'], ['openings', 'two, ground level, opposite (reported)'], ['covering', 'none — stacked stone, open sky'], ['note', 'reported through al-Azraqī; not measured']],
      changes: ['The site the Quran names, with the full foundation rectangle — about 18.4 × 11.03 m (KAA-001, KAA-002, KAA-016).', 'The reported roofless wall about 9 cubits high with two ground-level openings (KAA-003): shown as reported tradition.', 'The Ḥijr strip lies inside the walls (KAA-006).'],
      claims: ['KAA-001', 'KAA-002', 'KAA-003', 'KAA-006', 'KAA-008', 'KAA-016', 'KAA-031'],
      state: st({ xW: HOUSE.xWz, h: 4.4, doorY: 0, west: 0, hatim: 0, shad: 0, cover: 'pale', door: 'none', mizab: 'none', late: 0, wall: 'alternating', maqam: 1, prec: null, mataf: 'early', matafR: 16, open: 1 }) },

    { i: 1, id: 'quraysh', span: 'c. 605 CE', year: 'c. 605 CE', short: 'Quraysh', title: 'the Quraysh rebuild',
      en: 'the Quraysh rebuild', ur: 'قریش کی تعمیر',
      patron: 'Quraysh', precName: null,
      summary: 'After floodwater and fire weakened the old walls, Quraysh rebuilt the House. Funds fell short of the full foundation, so the northern side was left outside as a semi-circular enclosure — the Ḥijr. The walls rose to about eighteen cubits, with a flat roof on pillars and one raised door.',
      facts: [['height', 'about 18 cubits (~8.7 m)'], ['covering', 'black cloth (colours varied historically)'], ['door', 'one raised above ground'], ['Ḥijr', 'outside, semicircular wall'], ['masonry', 'alternating stone and timber']],
      changes: ['Rebuilt after fire and flood weakened the walls (KAA-004).', 'Walls raised to about 8.7 m (KAA-005).', 'Northern strip left outside the walls as the Ḥijr (KAA-006).', 'The Black Stone is set in the eastern corner (KAA-007), the maqām stands beside the House (KAA-008).'],
      claims: ['KAA-004', 'KAA-005', 'KAA-006', 'KAA-007', 'KAA-008', 'KAA-016', 'KAA-017', 'KAA-018', 'KAA-019', 'KAA-021', 'KAA-029', 'KAA-031', 'KAA-032'],
      state: st({ h: 8.7, cover: 'black', door: 'wood', mizab: 'wood', late: 0, wall: 'alternating', maqam: 1, prec: null, mataf: 'early', matafR: 16 }) },

    { i: 2, id: 'zubayr', span: '64 AH / 683 CE', year: '64 AH / 683 CE', short: 'Ibn al-Zubayr', title: 'Ibn al-Zubayr’s rebuild',
      en: 'Ibn al-Zubayr’s rebuild', ur: 'ابن زبیر کی تعمیر',
      patron: 'ʿAbdullāh ibn al-Zubayr (RA)', precName: 'early',
      summary: 'After the siege and fire of 64 AH, ʿAbdullāh ibn al-Zubayr (RA) rebuilt the House on the full foundation: the Ḥijr strip was brought inside the walls, the height rose to about twenty-seven cubits, and two ground-level doors faced one another. ʿUmar’s low lamp-wall and ʿUthmān’s low colonnade are shown as reported.',
      facts: [['height', 'about 27 cubits (~13.1 m)'], ['footprint', 'full foundation, Ḥijr inside'], ['covering', 'black cloth (colours varied historically)'], ['doors', 'two, at ground level'], ['precinct', 'low lamp-wall; one colonnade']],
      changes: ['The Ḥijr brought inside the House on the full foundation (KAA-013).', 'Walls raised to about 13.1 m (KAA-013, KAA-014).', 'Two ground-level doors facing one another (KAA-013, KAA-017).', 'ʿUmar’s low lamp-wall and ʿUthmān’s colonnade shown as reported (KAA-011, KAA-012).'],
      claims: ['KAA-006', 'KAA-011', 'KAA-012', 'KAA-013', 'KAA-014', 'KAA-016', 'KAA-017', 'KAA-018', 'KAA-019', 'KAA-021', 'KAA-029', 'KAA-031', 'KAA-032'],
      state: st({ xW: HOUSE.xWz, h: 13.1, doorY: 0, west: 1, hatim: 0, cover: 'black', door: 'wood', mizab: 'wood', late: 0, wall: 'dressed', maqam: 1, prec: 'early', mataf: 'early', matafR: 16 }) },

    { i: 3, id: 'hajjaj', span: '73–74 AH / 692–694', year: '73–74 AH / 692–694', short: 'al-Ḥajjāj', title: 'al-Ḥajjāj’s reversion',
      en: 'al-Ḥajjāj’s reversion', ur: 'حجاج کا پلٹانا',
      patron: 'al-Ḥajjāj ibn Yūsuf', precName: 'early',
      summary: 'Al-Ḥajjāj ibn Yūsuf restored the Quraysh line: the north-western wall was moved back so the Ḥijr lay outside again, the western door was closed, and the eastern door was raised. The height of Ibn al-Zubayr’s build was kept. The cubical plan of this work has persisted since.',
      facts: [['height', 'about 27 cubits (~13.1 m) kept'], ['footprint', 'the Quraysh line restored'], ['covering', 'black cloth (colours varied historically)'], ['doors', 'one raised; west door closed'], ['precinct', 'low lamp-wall; one colonnade']],
      changes: ['Ḥijr outside again; the western wall moved back (KAA-015).', 'Western door closed; eastern door raised (KAA-015, KAA-017).', 'Height kept at about 13.1 m (KAA-015, KAA-016).'],
      claims: ['KAA-006', 'KAA-011', 'KAA-012', 'KAA-015', 'KAA-016', 'KAA-017', 'KAA-018', 'KAA-019', 'KAA-021', 'KAA-029', 'KAA-031'],
      state: st({ h: 13.1, doorY: 2.13, west: 0, sealed: 1, hatim: 1, cover: 'black', door: 'wood', mizab: 'wood', late: 0, wall: 'dressed', maqam: 1, prec: 'early', mataf: 'early', matafR: 16 }) },

    { i: 4, id: 'ottoman', span: '1039–1040 AH / 1629–1631', year: '1039–1040 AH', short: 'Ottoman', title: 'the Ottoman rebuild',
      en: 'the Ottoman rebuild', ur: 'عثمانی تعمیر',
      patron: 'Sultan Murād IV', precName: 'ottoman',
      summary: 'Rain flooded the Ḥaram in 1039 AH and the north-western wall collapsed. Sultan Murād IV had the House rebuilt in its present massing. The gilded mīzāb and the sloping marble shadharwān belong to this rebuilding. Around the court stood a stone arcade with seven minarets, as reported.',
      facts: [['height', 'about 13.1 m — present massing'], ['covering', 'black cloth with gold belt'], ['mīzāb', 'gilded, draining to the Ḥijr'], ['base', 'sloping marble shadharwān'], ['precinct', 'stone arcade; seven minarets reported']],
      changes: ['Rebuilt after the flood in the present massing (KAA-023).', 'Gilded mīzāb and marble base (KAA-019, KAA-020).', 'Stone arcade and seven minarets reported (KAA-024).', 'Gold belt and curtain on the black covering (KAA-021).'],
      claims: ['KAA-008', 'KAA-016', 'KAA-017', 'KAA-018', 'KAA-019', 'KAA-020', 'KAA-021', 'KAA-023', 'KAA-024', 'KAA-029', 'KAA-030', 'KAA-031', 'KAA-032'],
      state: st({ h: 13.1, sealed: 1, hatim: 1, shad: 1, cover: 'black', door: 'wood', mizab: 'gold', late: 1, wall: 'basalt', maqam: 2, prec: 'ottoman', mataf: 'late', matafR: 20.5 }) },

    { i: 5, id: 'saudi', span: '1377 AH / 1957', year: '1377 AH / 1957', short: 'Saudi', title: 'the Saudi restoration',
      en: 'the Saudi restoration', ur: 'سعودی مرمت',
      patron: 'King Saʿūd', precName: 'saudi',
      summary: 'In 1377 AH the roof was restored under King Saʿūd. The door was renewed in the twentieth century — accounts differ on the year and the metal, so the model shows gold and labels the renewal generally. The precinct was enlarged, with eleven minarets reported.',
      facts: [['work', 'roof and marble restored'], ['door', 'renewed in the 20th century — gold'], ['covering', 'black cloth with gold belt'], ['precinct', 'enlarged; eleven minarets reported'], ['dimensions', 'unchanged, about 13.1 m']],
      changes: ['Roof restoration; massing unchanged (KAA-026).', 'Door renewed in the 20th century; the reports differ (KAA-025).', 'Precinct enlarged; eleven minarets reported (KAA-027).'],
      claims: ['KAA-016', 'KAA-017', 'KAA-018', 'KAA-020', 'KAA-021', 'KAA-025', 'KAA-026', 'KAA-027', 'KAA-030', 'KAA-031', 'KAA-032'],
      state: st({ h: 13.1, sealed: 1, hatim: 1, shad: 1, cover: 'black', door: 'gold', mizab: 'gold', late: 1, wall: 'basalt', maqam: 2, prec: 'saudi', mataf: 'late', matafR: 24.5 }) },

    { i: 6, id: 'present', span: 'today', year: 'today', short: 'Present', title: 'the present',
      en: 'the present', ur: 'آج',
      patron: 'the Ḥaram today', precName: 'present',
      summary: 'The House stands in the massing of the Ottoman rebuild, with its black covering and gold belt, a gold door, the gold mīzāb and the marble shadharwān. It is surrounded by the largest marble precinct, with thirteen minarets reported.',
      facts: [['height', 'about 13.1 m'], ['covering', 'black cloth with gold belt'], ['door', 'gold; 2.13 m above ground'], ['mīzāb', 'gilded, draining to the Ḥijr'], ['precinct', 'marble; thirteen minarets reported']],
      changes: ['The largest marble precinct (KAA-027).', 'Thirteen minarets reported; heights vary (KAA-027).', 'All dimensions are approximate and recorded as disputed (KAA-016).'],
      claims: ['KAA-016', 'KAA-017', 'KAA-018', 'KAA-020', 'KAA-021', 'KAA-025', 'KAA-027', 'KAA-029', 'KAA-030', 'KAA-031', 'KAA-032'],
      state: st({ h: 13.1, sealed: 1, hatim: 1, shad: 1, cover: 'black', door: 'gold', mizab: 'gold', late: 1, wall: 'basalt', maqam: 2, prec: 'present', mataf: 'late', matafR: 28.5 }) }
  ];
  /* Urdu strings for the eras sheet (date, name, title, summary) */
  var ERA_UR = {
    ibrahim:  { yearUr: 'منقول', shortUr: 'ابراہیم (علیہ السلام)', titleUr: 'بنیاد کا احاطہ (منقول)', spanUr: 'ابراہیم و اسماعیل (علیہما السلام) · تقریباً ۲۰۰۰ قبل مسیح (منقول)',
      summaryUr: 'ایک روایت کے مطابق یہیں پہلا احاطہ تھا: پوری بنیاد پر تقریباً نو ہاتھ بلند بے چھت دیوار، اور وہ پٹی جو بعد میں حجر کے طور پر باہر رہ گئی اندر تھی۔ قرآن اس مقام کا نام لیتا ہے؛ کوئی ناپا ہوا ناپ محفوظ نہیں، اسی لیے یہ منقول دیوار دکھائی جاتی ہے۔' },
    quraysh:  { yearUr: 'تقریباً ۶۰۵ء', shortUr: 'قریش', titleUr: 'قریش کی تعمیر', spanUr: 'تقریباً ۶۰۵ء',
      summaryUr: 'سیلاب اور آگ سے پرانی دیواریں کمزور ہوئیں تو قریش نے گھر دوبارہ بنایا۔ مال پوری بنیاد تک نہ پہنچا تو شمالی حصہ باہر رہ گیا اور اسے حجر کی نیم دائرہ دیوار سے گھیر دیا گیا۔ دیواریں تقریباً اٹھارہ ہاتھ بلند ہوئیں، چھ ستونوں پر ہموار چھت، اور ایک اونچا دروازہ۔' },
    zubayr:   { yearUr: '۶۴ ہجری / ۶۸۳ء', shortUr: 'ابن زبیر', titleUr: 'ابن زبیر کی تعمیر', spanUr: '۶۴ ہجری / ۶۸۳ء',
      summaryUr: '۶۴ ہجری کے محاصرے اور آگ کے بعد عبداللہ بن زبیر رضی اللہ عنہ نے گھر پوری بنیاد پر بنایا: حجر کی پٹی دیواروں میں شامل کی گئی، بلندی تقریباً ستائیس ہاتھ ہوئی، اور زمین کی سطح پر آمنے سامنے دو دروازے بنے۔ عمر اور عثمان رضی اللہ عنہما سے منقول کم چراغ والی دیوار اور ایک نیچا رواق بھی دکھایا گیا ہے۔' },
    hajjaj:   { yearUr: '۷۳–۷۴ ہجری / ۶۹۲–۶۹۴', shortUr: 'حجاج', titleUr: 'حجاج کا پلٹانا', spanUr: '۷۳–۷۴ ہجری / ۶۹۲–۶۹۴',
      summaryUr: 'حجاج بن یوسف نے قریش والی لکیر بحال کی: شمال مغربی دیوار پیچھے ہٹی تو حجر پھر باہر آ گیا، مغربی دروازہ بند ہوا اور مشرقی دروازہ اونچا کیا گیا۔ ابن زبیر کی بلندی برقرار رہی۔ یہی مکعب والا نقش آج تک چلا آ رہا ہے۔' },
    ottoman:  { yearUr: '۱۰۳۹–۱۰۴۰ ہجری', shortUr: 'عثمانی', titleUr: 'عثمانی تعمیر', spanUr: '۱۰۳۹–۱۰۴۰ ہجری / ۱۶۲۹–۱۶۳۱',
      summaryUr: '۱۰۳۹ ہجری میں بارش نے حرم کو ڈبو دیا اور شمال مغربی دیوار گر گئی۔ سلطان مراد چہارم نے گھر موجودہ حجم میں دوبارہ بنوایا۔ سنہری میزاب اور سنگ مرمر کی ڈھلوان بنیاد اسی تعمیر سے ہیں۔ صحن کے گرد پتھر کا رواق اور سات مینار منقول ہیں۔' },
    saudi:    { yearUr: '۱۳۷۷ ہجری / ۱۹۵۷', shortUr: 'سعودی', titleUr: 'سعودی مرمت', spanUr: '۱۳۷۷ ہجری / ۱۹۵۷',
      summaryUr: '۱۳۷۷ ہجری میں شاہ سعود کے عہد میں چھت کی مرمت ہوئی۔ دروازہ بیسویں صدی میں نیا ہوا — سال اور دھات کے بارے میں روایتیں مختلف ہیں، اس لیے ماڈل سونا دکھاتا ہے اور تجدید کو عمومی طور پر بیان کرتا ہے۔ حرم وسیع ہوا، گیارہ مینار منقول ہیں۔' },
    present:  { yearUr: 'آج', shortUr: 'حال', titleUr: 'آج', spanUr: 'آج',
      summaryUr: 'گھر عثمانی تعمیر کے حجم میں کھڑا ہے: سیاہ غلاف اور سنہری حزام، سونے کا دروازہ، سنہری میزاب اور سنگ مرمر کی ڈھلوان بنیاد۔ چاروں طرف سب سے بڑا سنگ مرمر کا صحن ہے، تیرہ مینار منقول ہیں۔' }
  };
  var ERA_FACTS_UR = {"ibrahim": [["روایت", "بے چھت دیوار، تقریباً نو ہاتھ (۴٫۴ میٹر)"], ["بنیاد", "پوری بنیاد، حجر اندر"], ["راستے", "دو، زمین کی سطح پر، آمنے سامنے (منقول)"], ["غلاف", "کوئی نہیں — پتھر کی دیوار، کھلا آسمان"], ["نوٹ", "ازرقی سے منقول؛ ناپا ہوا نہیں"]], "quraysh": [["بلندی", "تقریباً ۱۸ ہاتھ (۸٫۷ میٹر)"], ["غلاف", "سیاہ کپڑا (پہلے رنگ بدلتے رہے)"], ["دروازہ", "ایک، زمین سے اونچا"], ["حجر", "باہر، نیم دائرہ دیوار"], ["چنائی", "پتھر اور لکڑی کے بدلتے ردیف"]], "zubayr": [["بلندی", "تقریباً ۲۷ ہاتھ (۱۳٫۱ میٹر)"], ["بنیاد", "پوری بنیاد، حجر اندر"], ["غلاف", "سیاہ کپڑا (پہلے رنگ بدلتے رہے)"], ["دروازے", "دو، زمین کی سطح پر"], ["حرم", "کم چراغ والی دیوار؛ ایک رواق"]], "hajjaj": [["بلندی", "تقریباً ۲۷ ہاتھ (۱۳٫۱ میٹر) برقرار"], ["بنیاد", "قریش والی لکیر بحال"], ["غلاف", "سیاہ کپڑا (پہلے رنگ بدلتے رہے)"], ["دروازے", "ایک اونچا؛ مغربی بند"], ["حرم", "کم چراغ والی دیوار؛ ایک رواق"]], "ottoman": [["بلندی", "تقریباً ۱۳٫۱ میٹر — موجودہ حجم"], ["غلاف", "سیاہ کپڑا، سنہری حزام"], ["میزاب", "سنہری، حجر کی طرف"], ["بنیاد", "سنگ مرمر کی ڈھلوان (شاذروان)"], ["حرم", "پتھر کا رواق؛ سات مینار منقول"]], "saudi": [["کام", "چھت اور سنگ مرمر کی مرمت"], ["دروازہ", "بیسویں صدی میں نیا — سونا"], ["غلاف", "سیاہ کپڑا، سنہری حزام"], ["حرم", "وسیع؛ گیارہ مینار منقول"], ["ناپ", "وہی، تقریباً ۱۳٫۱ میٹر"]], "present": [["بلندی", "تقریباً ۱۳٫۱ میٹر"], ["غلاف", "سیاہ کپڑا، سنہری حزام"], ["دروازہ", "سونا؛ زمین سے ۲٫۱۳ میٹر اوپر"], ["میزاب", "سنہری، حجر کی طرف"], ["حرم", "سنگ مرمر؛ تیرہ مینار منقول"]]};
  var ERA_CHANGES_UR = {"ibrahim": ["قرآن کا نام لیے گئے مقام کے ساتھ پوری بنیاد (KAA-001، KAA-002)۔", "تقریباً ۹ ہاتھ بلند بے چھت دیوار (KAA-003): منقول روایت کے طور پر دکھائی گئی۔", "حجر کی پٹی دیواروں کے اندر (KAA-006)۔"], "quraysh": ["آگ اور سیلاب سے دیواریں کمزور ہونے کے بعد دوبارہ تعمیر (KAA-004)۔", "دیواریں تقریباً ۸٫۷ میٹر بلند ہوئیں (KAA-005)۔", "شمالی پٹی حجر کے طور پر باہر رہی (KAA-006)۔", "حجرِ اسود مشرقی کونے میں (KAA-007)، مقامِ ابراہیم گھر کے پاس (KAA-008)۔"], "zubayr": ["حجر کی پٹی گھر میں شامل کی گئی (KAA-013)۔", "دیواریں تقریباً ۱۳٫۱ میٹر بلند (KAA-013، KAA-014)۔", "زمین پر آمنے سامنے دو دروازے (KAA-013، KAA-017)۔", "عمر اور عثمان رضی اللہ عنہما کی کم چراغ والی دیوار اور رواق منقول (KAA-011، KAA-012)۔"], "hajjaj": ["حجر پھر باہر؛ مغربی دیوار پیچھے ہٹی (KAA-015)۔", "مغربی دروازہ بند؛ مشرقی دروازہ اونچا (KAA-015، KAA-017)۔", "بلندی تقریباً ۱۳٫۱ میٹر برقرار (KAA-015، KAA-016)۔"], "ottoman": ["سیلاب کے بعد موجودہ حجم میں تعمیر (KAA-023)۔", "سنہری میزاب اور سنگ مرمر کی بنیاد (KAA-019، KAA-020)۔", "پتھر کا رواق اور سات مینار منقول (KAA-024)۔", "سیاہ غلاف پر سنہری حزام اور پردہ (KAA-021)۔"], "saudi": ["چھت کی مرمت؛ حجم وہی (KAA-026)۔", "دروازہ بیسویں صدی میں نیا؛ روایتیں مختلف (KAA-025)۔", "حرم وسیع؛ گیارہ مینار منقول (KAA-027)۔"], "present": ["سب سے بڑا سنگ مرمر کا صحن (KAA-027)۔", "تیرہ مینار منقول؛ بلندیاں مختلف (KAA-027)۔", "تمام ناپ تقریباً اور متنازع درج ہیں (KAA-016)۔"]};
  ERAS.forEach(function (E) {
    var u = ERA_UR[E.id] || {};
    E.yearUr = u.yearUr; E.shortUr = u.shortUr; E.titleUr = u.titleUr; E.spanUr = u.spanUr; E.summaryUr = u.summaryUr;
    E.factsUr = ERA_FACTS_UR[E.id] || null; E.changesUr = ERA_CHANGES_UR[E.id] || null;
  });
  var BY_ID = {};
  ERAS.forEach(function (E) { BY_ID[E.id] = E; });

  /* ------------------------------ the live House and its state.
     `LIVE` holds the eased values; `TARGET` is the selected era's state. */
  function cloneState(S, id) {
    return { open: S.open ? 1 : 0, xW: S.xW, h: S.h, doorY: S.doorY, west: S.west, sealed: S.sealed || 0, hatim: S.hatim, shad: S.shad,
      late: S.late, prec: S.prec, mataf: S.mataf, matafR: S.matafR,
      wallMode: S.wall === 'alternating' ? 0 : S.wall === 'dressed' ? 1 : 2,
      cover: { stone: 0, pale: 0, black: 0 },
      doorGold: S.door === 'gold' ? 1 : 0, mizabGold: S.mizab === 'gold' ? 1 : 0,
      wallAlt: S.wall === 'alternating' ? 1 : 0, wallDressed: S.wall === 'dressed' ? 1 : 0, wallBasalt: S.wall === 'basalt' ? 1 : 0,
      maqamLate: S.maqam === 2 ? 1 : 0,
      p6: id === 'quraysh' ? 1 : 0,
      revealV: 0, kiswah: 1, inside: 0 };
  }
  [0, 1, 2, 3, 4, 5, 6].forEach(function (ei) {
    var S = ERAS[ei].state;
    ERAS[ei]._s = cloneState(S, ERAS[ei].id);
    ERAS[ei]._s.cover[S.cover] = 1;
  });
  var LIVE = {}, TARGET, selEra = -1;
  /* the viewer's three lenses: kiswah (covering on/off), inside (cutaway),
     reveal (the foundation hologram). They persist across eras. */
  var LENS = { kiswah: true, inside: false, reveal: false };
  function easeVal(cur, tgt, k) { return cur + (tgt - cur) * k; }

  /* ==========================================================================
     THE LIVE HOUSE — meshes (materials here are the only ones that change)
     ========================================================================== */
  /* the cloth side material is the ONLY map-blended material (mix canvas) */
  var liveWallMats = {
    alternating: new THREE.MeshStandardMaterial({ map: STONE.alternating.color, bumpMap: STONE.alternating.bump, bumpScale: 0.08, roughness: 0.9, metalness: 0.02, envMapIntensity: 0.06, transparent: true, opacity: 1 }),
    dressed: new THREE.MeshStandardMaterial({ map: STONE.dressed.color, bumpMap: STONE.dressed.bump, bumpScale: 0.07, roughness: 0.84, metalness: 0.02, envMapIntensity: 0.1, transparent: true, opacity: 1 }),
    basalt: new THREE.MeshStandardMaterial({ map: STONE.basalt.color, bumpMap: STONE.basalt.bump, bumpScale: 0.07, roughness: 0.74, metalness: 0.02, envMapIntensity: 0.2, transparent: true, opacity: 1 })
  };
  var LIVE_WALL = new THREE.MeshStandardMaterial({ color: 0x8d816b, roughness: 0.86, metalness: 0.02, envMapIntensity: 0.1 });
  var LIVE_TOP = new THREE.MeshStandardMaterial({ roughness: 0.84, metalness: 0.04, envMapIntensity: 0.1 });
  var LIVE_COVER = [COVER_SIDE, COVER_SIDE, LIVE_TOP, LIVE_TOP, COVER_SIDE, COVER_SIDE];
  var liveFrame = new THREE.Group(); liveFrame.rotation.y = ROT; scene.add(liveFrame);

  var L = {};   /* live meshes */
  L.wallN = meshOf(BOX, LIVE_WALL); L.wallS = meshOf(BOX, LIVE_WALL);
  L.wallE = meshOf(BOX, LIVE_WALL); L.wallW = meshOf(BOX, LIVE_WALL);
  liveFrame.add(L.wallN, L.wallS, L.wallE, L.wallW);
  L.cover = meshOf(BOX, LIVE_COVER); liveFrame.add(L.cover);
  L.earth = meshOf(BOX, MAT.earth); L.earth.visible = false; L.earth.castShadow = false; liveFrame.add(L.earth);
  L.gap = meshOf(BOX, MAT.recess); L.gap.visible = false; L.gap.castShadow = false; liveFrame.add(L.gap);
  L.gap2 = meshOf(BOX, MAT.recess); L.gap2.visible = false; L.gap2.castShadow = false; liveFrame.add(L.gap2);
  L.capMat = new THREE.MeshStandardMaterial({ color: 0xd8d0be, roughness: 0.5, metalness: 0.02, envMapIntensity: 0.35, transparent: true, opacity: 1 });
  L.copN = boxAt(liveFrame, 1, 0.30, 0.42, 0, 0, 0, L.capMat);
  L.copS = boxAt(liveFrame, 1, 0.30, 0.42, 0, 0, 0, L.capMat);
  L.copE = boxAt(liveFrame, 0.42, 0.30, 1, 0, 0, 0, L.capMat);
  L.copW = boxAt(liveFrame, 0.42, 0.30, 1, 0, 0, 0, L.capMat);
  /* set shadharwān: one group of 3 sloping marble bars; its length is built
     to the current footprint and swapped when the footprint changes */
  L.shadMat = new THREE.MeshStandardMaterial({ color: 0xdcd6c8, roughness: 0.42, metalness: 0.03, envMapIntensity: 0.4 });
  L.shadE = meshOf(shadGeoFor(11.03), L.shadMat); L.shadN = meshOf(shadGeoFor(12.86), L.shadMat); L.shadS = meshOf(shadGeoFor(12.86), L.shadMat);
  L.shadN.rotation.y = -Math.PI / 2; L.shadS.rotation.y = Math.PI / 2;
  liveFrame.add(L.shadE, L.shadN, L.shadS);
  var liveShadSig = '';
  /* single door group (main, NE wall) + west door group (hidden unless west > 0) */
  L.door = buildDoorGroup('wood', 0, 0, false); liveFrame.add(L.door);
  L.west = buildDoorGroup('wood', 0, 0, true); liveFrame.add(L.west);
  /* the western doorway walled up by al-Hajjaj (KAA-015): a shallow darker
     panel with a stone frame, shown from al-Hajjaj onward */
  L.sealMat = new THREE.MeshStandardMaterial({ color: 0x5c5142, roughness: 0.88, metalness: 0.02, envMapIntensity: 0.08 });
  L.sealFrameMat = new THREE.MeshStandardMaterial({ color: 0x8b7e65, roughness: 0.86, metalness: 0.02, envMapIntensity: 0.1 });
  L.westSeal = new THREE.Group(); liveFrame.add(L.westSeal);
  var sealPanel = meshOf(BOX, L.sealMat); sealPanel.scale.set(1.9, 3.1, 0.06); sealPanel.position.set(0, 1.55, 0); L.westSeal.add(sealPanel);
  var sealTop = meshOf(BOX, L.sealFrameMat); sealTop.scale.set(2.14, 0.18, 0.10); sealTop.position.set(0, 3.19, 0); L.westSeal.add(sealTop);
  [-1, 1].forEach(function (sg) {
    var jamb = meshOf(BOX, L.sealFrameMat); jamb.scale.set(0.12, 3.2, 0.10); jamb.position.set(sg * 1.01, 1.6, 0); L.westSeal.add(jamb);
  });
  L.westSeal.visible = false;
  /* sitara */
  var liveSitaraM = new THREE.MeshStandardMaterial({ map: SITARA_TEX, roughness: 0.62, metalness: 0.16, envMapIntensity: 0.3, transparent: true, opacity: 1, alphaTest: 0.5 });
  L.sitara = meshOf(BOX, liveSitaraM); liveFrame.add(L.sitara);
  var sitaraEdgeM = new THREE.MeshStandardMaterial({ color: 0x8f6918, roughness: 0.4, metalness: 0.6, envMapIntensity: 0.5 });
  L.sitaraEdge = meshOf(BOX, sitaraEdgeM); liveFrame.add(L.sitaraEdge);
  /* the rope rings along the shadharwan: small gold studs on the three
     covered sides (east, north, south) */
  L.goldRings = new THREE.Group(); liveFrame.add(L.goldRings);
  L.ringGeo = new THREE.TorusGeometry(0.115, 0.03, 6, 14);
  L.ringMat = new THREE.MeshStandardMaterial({ color: 0xc59a3a, roughness: 0.36, metalness: 0.75, envMapIntensity: 0.6, emissive: 0x1a1203 });
  for (var rgi = 0; rgi < 7; rgi++) {
    var rg = new THREE.Mesh(L.ringGeo, L.ringMat); rg.rotation.y = Math.PI / 2;
    rg.position.set(HOUSE.xE + 0.02, HOUSE.shadH * 0.62, -3.6 + rgi * 1.2); L.goldRings.add(rg);
  }
  for (var rgn = 0; rgn < 7; rgn++) {
    var xrn = -5.6 + rgn * 1.87;
    var rgN = new THREE.Mesh(L.ringGeo, L.ringMat); rgN.position.set(xrn, HOUSE.shadH * 0.62, HOUSE.zN + 0.02); L.goldRings.add(rgN);
    var rgS = new THREE.Mesh(L.ringGeo, L.ringMat); rgS.position.set(xrn, HOUSE.shadH * 0.62, -HOUSE.zN - 0.02); L.goldRings.add(rgS);
  }
  /* Black Stone at the eastern corner (KAA-007): a dark oval stone set in a
     silver oval bezel that wraps the corner, about 1.5 m above the ground.
     The group faces the corner diagonal (+x, +z). */
  L.stoneG = new THREE.Group(); liveFrame.add(L.stoneG);
  L.stoneG.rotation.y = Math.PI / 4;
  /* low-poly: a 10-sided oval bezel, a 12 x 5 faceted rim and a 20-face stone */
  L.stoneBack = meshOf(new THREE.CylinderGeometry(0.31, 0.31, 0.12, 10), MAT.silverMatte);
  L.stoneBack.rotation.x = Math.PI / 2; L.stoneBack.scale.set(0.82, 1, 1.12); L.stoneBack.position.z = 0.02;
  L.stoneRim = meshOf(new THREE.TorusGeometry(0.31, 0.032, 5, 12), MAT.silverMatte);
  L.stoneRim.scale.set(0.82, 1.12, 1); L.stoneRim.position.z = 0.082;
  L.stoneCore = meshOf(new THREE.IcosahedronGeometry(0.19, 0), MAT.blackStone);
  L.stoneCore.scale.set(0.78, 1.15, 0.55); L.stoneCore.rotation.z = 0.14; L.stoneCore.position.z = 0.10;
  L.stoneG.add(L.stoneBack, L.stoneRim, L.stoneCore);
  /* mīzāb: wood and gold variants share geometry, different materials */
  L.mizabWoodG = mizabGroup(MAT.wood); L.mizabGoldG = mizabGroup(MAT.gold);
  L.mizabWoodG.rotation.z = 0.17; L.mizabGoldG.rotation.z = 0.17;
  liveFrame.add(L.mizabWoodG, L.mizabGoldG);
  /* Ḥijr: early-stone and late-marble materials on the same geometry; floor too */
  L.hijrMatEarly = new THREE.MeshStandardMaterial({ color: 0xbcb096, roughness: 0.78, metalness: 0.02, envMapIntensity: 0.1 });
  L.hijrMatLate = new THREE.MeshStandardMaterial({ color: 0xebe6da, roughness: 0.38, metalness: 0.03, envMapIntensity: 0.4 });
  L.hijrFloorMat = new THREE.MeshStandardMaterial({ color: 0xcfc4a9, roughness: 0.62, metalness: 0.02, envMapIntensity: 0.2 });
  /* veined white marble for the bowl wall (Thassos-like veining, warmed) */
  var MARBLE_TEX = makeTex(512, 512, function (g, w, h) {
    g.fillStyle = '#f0ece2'; g.fillRect(0, 0, w, h);
    for (var i = 0; i < 40; i++) {
      g.strokeStyle = 'rgba(150,146,138,' + (0.05 + (i % 5) * 0.02) + ')'; g.lineWidth = 0.8 + (i % 3) * 0.5;
      g.beginPath();
      var y0 = (i * 71) % h;
      g.moveTo(0, y0); g.bezierCurveTo(w * 0.3, y0 + 40 - (i % 4) * 20, w * 0.6, y0 - 50 + (i % 3) * 30, w, y0 + 20);
      g.stroke();
    }
    for (var d = 0; d < 2600; d++) {
      g.fillStyle = 'rgba(180,174,162,0.25)'; g.fillRect((d * 97) % w, (d * 53) % h, 2, 2);
    }
  });
  L.hijrMat = new THREE.MeshStandardMaterial({ map: MARBLE_TEX, color: 0xffffff, roughness: 0.38, metalness: 0.03, envMapIntensity: 0.4 });
  L.hijrCapMat = new THREE.MeshStandardMaterial({ color: 0xd8d0be, roughness: 0.5, metalness: 0.02, envMapIntensity: 0.35 });
  L.hijrGroup = new THREE.Group(); liveFrame.add(L.hijrGroup);
  L.hijrWall = meshOf(HIJR_GEO.wall, L.hijrMat);
  L.hijrCap = meshOf(HIJR_GEO.cap, L.hijrCapMat); L.hijrCap.position.y = HIJR.h - 0.02;
  L.hijrPlinth = meshOf(HIJR_GEO.plinth, L.hijrCapMat);
  L.hijrFloor = meshOf(HIJR_GEO.floor, L.hijrFloorMat); L.hijrFloor.position.y = 0.075; L.hijrFloor.castShadow = false; L.hijrFloor.receiveShadow = true;
  L.hijrGroup.add(L.hijrWall, L.hijrCap, L.hijrPlinth, L.hijrFloor);
  /* the two short wooden gates that close the corner openings between the
     ḥijr wall and the Kaaba (KAA-018): each spans from the Kaaba corner to
     the outer wall tip (~2.4 m), about 1.28 m high — two leaves of vertical
     boards with rails, a centre seam and a ring latch, simple barriers, not
     grand doors (Saudipedia; Umrah Guide). */
  L.hijrGateMat = new THREE.MeshStandardMaterial({ color: 0x4a3119, roughness: 0.78, metalness: 0.02, envMapIntensity: 0.1 });
  L.hijrGateMatD = new THREE.MeshStandardMaterial({ color: 0x2c1d0e, roughness: 0.85, metalness: 0.02, envMapIntensity: 0.06 });
  L.hijrGates = [];
  /* the outer tip of the crescent wall (phi = sweepOut): the gate spans the
     opening from the Kaaba corner to this tip, so the whole original strip is
     enclosed inside the ḥijr (the earlier build put it at the inner tip and
     left the corner of the Kaaba area outside) */
  var gateTip = hijrPt(HIJR.rOut, HIJR.sweepOut);
  [-1, 1].forEach(function (sg) {
    var gx0 = 0, gz0 = sg * HOUSE.zN, gx1 = gateTip[0], gz1 = sg * gateTip[1];
    var glen = Math.hypot(gx1 - gx0, gz1 - gz0);  /* ~2.0 m, corner to wall tip */
    var grot = -Math.atan2(gz1 - gz0, gx1 - gx0);
    var gg = new THREE.Group();
    gg.position.set((gx0 + gx1) / 2, 0, (gz0 + gz1) / 2); gg.rotation.y = grot;
    /* two leaves, each ~1.07 m wide, meeting at the centre */
    [-1, 1].forEach(function (leafSg) {
      var lw = glen / 2 - 0.03;
      var lx = leafSg * (glen / 4);
      var leaf = new THREE.Mesh(BOX, L.hijrGateMat);
      leaf.scale.set(lw, 1.22, 0.06); leaf.position.set(lx, 0.67, 0); gg.add(leaf);
      /* vertical board seams */
      for (var b = 1; b < 4; b++) {
        var bx = lx - lw / 2 + (lw * b) / 4;
        var seam = new THREE.Mesh(BOX, L.hijrGateMatD);
        seam.scale.set(0.025, 1.18, 0.07); seam.position.set(bx, 0.67, 0); gg.add(seam);
      }
      /* horizontal battens: top, middle and bottom */
      [0.14, 0.67, 1.20].forEach(function (yy) {
        var bat = new THREE.Mesh(BOX, L.hijrGateMatD);
        bat.scale.set(lw, 0.075, 0.085); bat.position.set(lx, yy, 0); gg.add(bat);
      });
      /* outer stile and a small ring latch near the centre seam */
      var stile = new THREE.Mesh(BOX, L.hijrGateMat);
      stile.scale.set(0.07, 1.24, 0.075); stile.position.set(lx + leafSg * (lw / 2 - 0.035), 0.67, 0); gg.add(stile);
      var ring = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.016, 6, 14), MAT.goldSoft);
      ring.position.set(lx - leafSg * (lw / 2 - 0.14), 0.72, 0.055); gg.add(ring);
    });
    /* a low marble sill under the gate */
    var sill = new THREE.Mesh(BOX, MAT.marble);
    sill.scale.set(glen + 0.10, 0.08, 0.22); sill.position.set(0, 0.04, 0); gg.add(sill);
    L.hijrGroup.add(gg); L.hijrGates.push(gg);
  });

  /* the interior, shown only through the "inside" lens: a ghosted shell
     reveals a schematic plan of the reported interior (KAA-030, KAA-032) —
     the marble floor, the marble dado, the wooden pillars (six in two rows
     for Quraysh, three in one row from Ibn al-Zubayr onward) with their
     beams, and the roof stair at the Shāmī corner. Approximate and
     schematic: no inscription, no lamp, no relic is drawn. */
  L.intMatFloor = new THREE.MeshStandardMaterial({ color: 0xded6c5, roughness: 0.45, metalness: 0.03, envMapIntensity: 0.35 });
  L.intMatDado = new THREE.MeshStandardMaterial({ color: 0xf2ede1, roughness: 0.4, metalness: 0.03, envMapIntensity: 0.42 });
  L.intMatWood = new THREE.MeshStandardMaterial({ color: 0x3a2412, roughness: 0.7, metalness: 0.03, envMapIntensity: 0.12 });
  L.intG = new THREE.Group(); liveFrame.add(L.intG); L.intG.visible = false;
  L.intFloor = meshOf(BOX, L.intMatFloor); L.intG.add(L.intFloor);
  L.intDadoN = meshOf(BOX, L.intMatDado); L.intDadoS = meshOf(BOX, L.intMatDado);
  L.intDadoE = meshOf(BOX, L.intMatDado); L.intDadoW = meshOf(BOX, L.intMatDado);
  L.intG.add(L.intDadoN, L.intDadoS, L.intDadoE, L.intDadoW);
  L.intPillars = [];
  for (var pi = 0; pi < 6; pi++) {
    var pg = new THREE.Group();
    var shaft = meshOf(new THREE.CylinderGeometry(0.23, 0.26, 1, 12), L.intMatWood); shaft.position.y = 0.5; pg.add(shaft);
    var base = meshOf(BOX, L.intMatWood); base.scale.set(0.70, 0.46, 0.70); base.position.y = 0.23; pg.add(base);
    var capB = meshOf(BOX, L.intMatWood); capB.scale.set(0.60, 0.16, 0.60); capB.position.y = 0.98; pg.add(capB);
    pg.userData.shaft = shaft; pg.userData.base = base; pg.userData.cap = capB;
    L.intG.add(pg); L.intPillars.push(pg);
  }
  L.intBeamA = meshOf(BOX, L.intMatWood); L.intBeamB = meshOf(BOX, L.intMatWood);
  L.intG.add(L.intBeamA, L.intBeamB);
  L.intStair = meshOf(BOX, L.intMatDado); L.intStairDoor = meshOf(BOX, L.intMatWood);
  L.intG.add(L.intStair, L.intStairDoor);
  /* the reveal hologram: shown only when the viewer toggles reveal on.
     It marks the original foundation as a rectangle — the part of the House
     that Quraysh left outside the walls, extending 5.5 m into the ḥijr and
     covering about three quarters of the enclosure (KAA-006). A gold volume
     fills the rectangle; a thin dashed rectangle marks the whole original
     footprint (present house plus the rectangle); a slim gold wire traces
     the slab's edges. Nothing on the standing House is highlighted. Where
     the House stands on the full foundation (Ibn al-Zubayr) there is nothing
     missing, so only the dashed footprint and note show. */
  L.reveal = new THREE.Group(); liveFrame.add(L.reveal);
  L.hijrMark = meshOf(foundStripGeo, REVEAL_GOLD);
  L.hijrMark.castShadow = false; L.hijrMark.receiveShadow = false; L.hijrMark.renderOrder = 6;
  L.hijrMarkLines = new THREE.LineSegments(edgeGeo(foundStripGeo), REVEAL_GOLD_LINE);
  L.hijrMarkLines.renderOrder = 7;
  L.reveal.add(L.hijrMark, L.hijrMarkLines);
  L.reveal.visible = false;
  L.foundGround = new THREE.LineSegments(REVEAL_GROUND_GEO, new THREE.LineDashedMaterial({ color: 0x7a5210, dashSize: 0.5, gapSize: 0.3, transparent: true, opacity: 0 }));
  L.foundGround.computeLineDistances(); L.foundGround.renderOrder = 4; L.foundGround.visible = false;
  L.reveal.add(L.foundGround);
  /* the cutaway shell outline: the live house box as a thin ink line */
  L.shellWire = new THREE.LineSegments(FULL_FOUND_GEO, new THREE.LineBasicMaterial({ color: 0x3a3730, transparent: true, opacity: 0 }));
  L.shellWire.renderOrder = 8; L.shellWire.visible = false;
  liveFrame.add(L.shellWire);
  /* maqām: early and late groups crossfade by scale */
  L.maqam = new THREE.Group(); L.maqam.position.set(MAQAM[0], 0, MAQAM[1]); scene.add(L.maqam);
  L.maqamEarlyG = buildMaqamGroup(false); L.maqamLateG = buildMaqamGroup(true);
  L.maqam.add(L.maqamEarlyG, L.maqamLateG);

  function mizabGroup(mat) {
    var g = gift();
    mbox(g, 2.30, 0.10, 0.46, -1.22, 0.06, 0, mat);
    mbox(g, 2.30, 0.26, 0.07, -1.22, 0.20, -0.20, mat);
    mbox(g, 2.30, 0.26, 0.07, -1.22, 0.20, 0.20, mat);
    mbox(g, 0.16, 0.56, 0.68, -0.05, 0.22, 0, mat);
    mbox(g, 0.14, 0.30, 0.46, -2.34, 0.14, 0, mat);
    return g;
  }

  /* a shared, reusable door group whose materials are the LIVE door materials */
  function buildDoorGroup(metal, dy, dz, flip) {
    var g = gift();
    var frameM = new THREE.MeshStandardMaterial({ color: WOODC.frame, roughness: 0.82, metalness: 0.02, envMapIntensity: 0.06 });
    var leafM = new THREE.MeshStandardMaterial({ color: WOODC.leaf, roughness: 0.78, metalness: 0.02, envMapIntensity: 0.08 });
    var recM = new THREE.MeshStandardMaterial({ color: 0x17120c, roughness: 0.92, metalness: 0.01 });
    var chM = new THREE.MeshStandardMaterial({ color: 0x2a1c0a, roughness: 0.75, metalness: 0.2 });
    var ringM = MAT.gold, sillM = MAT.marble;
    /* the frame: outer architrave, a recessed band, the inscribed panel band
       above the leaves, and the sill */
    mbox(g, 2.72, 3.80, 0.34, 0, 1.66, 0, frameM);
    mbox(g, 2.50, 3.56, 0.24, 0, 1.62, 0.02, recM);
    mbox(g, 2.30, 0.30, 0.10, 0, 3.30, 0.10, frameM);            /* head band */
    mbox(g, 2.14, 0.11, 0.035, 0, 3.30, 0.158, ringM);            /* gold rule in the head band */
    mbox(g, 2.72, 0.22, 0.26, 0, -0.10, -0.02, sillM);           /* threshold */
    /* the two leaves, each with three sunk panels (coupé outline) */
    [-0.462, 0.462].forEach(function (lx) {
      mbox(g, 0.90, 3.02, 0.10, lx, 1.56, 0.115, leafM);
      [-0.16, 0.16].forEach(function (sx) {
        mbox(g, 0.03, 2.62, 0.028, lx + sx, 1.56, 0.172, chM);  /* stiles */
      });
      [2.62, 1.86, 1.10, 0.34].forEach(function (yy) {
        mbox(g, 0.62, 0.032, 0.026, lx, yy, 0.172, chM);       /* rails */
      });
      [2.24, 1.48, 0.72].forEach(function (yy) {
        mbox(g, 0.46, 0.02, 0.022, lx, yy, 0.176, ringM);      /* thin gold inlay in each panel */
        var loz = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.016, 5, 4), ringM);
        loz.position.set(lx, yy, 0.18); loz.rotation.z = Math.PI / 4; g.add(loz);
      });
      [0, 1].forEach(function (r) {
        var s1 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 8), ringM);
        s1.rotation.x = Math.PI / 2; s1.position.set(lx + (r ? 0.22 : -0.22), 2.96, 0.176); g.add(s1);
        var s2 = s1.clone(); s2.position.y = 1.42; g.add(s2);
      });
    });
    /* the dropped ring handles on the meeting stiles */
    var ringGeo = new THREE.TorusGeometry(0.10, 0.026, 8, 16);
    [-0.30, 0.30].forEach(function (lx) {
      var kL = new THREE.Mesh(ringGeo, ringM); kL.position.set(lx, 1.62, 0.20); g.add(kL);
      var boss = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.035, 10), ringM);
      boss.rotation.x = Math.PI / 2; boss.position.set(lx, 1.74, 0.185); g.add(boss);
    });
    g.userData.frameM = frameM; g.userData.leafM = leafM;
    return g;
  }
  function buildMaqamGroup(late) {
    var g = gift();
    if (!late) {
      var b1 = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.56, 0.26, 8), MAT.marble); b1.position.y = 0.13; b1.rotation.y = Math.PI / 8; g.add(b1);
      var b2 = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.30, 0.16, 8), MAT.marbleCap); b2.position.y = 0.34; b2.rotation.y = Math.PI / 8; g.add(b2);
      var rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.52, 1), MAT.stoneDark); rock.position.y = 0.72; rock.scale.set(1.12, 0.7, 0.94); g.add(rock);
      [[-1.15, -0.98], [1.15, -0.98], [-1.15, 0.98], [1.15, 0.98]].forEach(function (p) {
        var post = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.86, 6), MAT.goldSoft); post.position.set(p[0], 0.68, p[1]); g.add(post);
        var knob = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), MAT.goldSoft); knob.position.set(p[0], 1.13, p[1]); g.add(knob);
      });
      mbox(g, 2.42, 0.04, 0.04, 0, 1.07, -0.98, MAT.goldSoft);
      mbox(g, 2.42, 0.04, 0.04, 0, 1.07, 0.98, MAT.goldSoft);
      mbox(g, 0.04, 0.04, 1.96, -1.15, 1.07, 0, MAT.goldSoft);
      mbox(g, 0.04, 0.04, 1.96, 1.15, 1.07, 0, MAT.goldSoft);
      return g;
    }
    /* the gilded enclosure: stepped marble base, a gold cage of posts, a
       ribbed dome and a tall finial (a reported later form, KAA-008) */
    var l1 = new THREE.Mesh(new THREE.CylinderGeometry(1.24, 1.42, 0.24, 8), MAT.marble); l1.position.y = 0.12; g.add(l1);
    var l2 = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.14, 0.22, 8), MAT.marbleCap); l2.position.y = 0.35; g.add(l2);
    var l3 = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.92, 0.16, 8), MAT.goldDark); l3.position.y = 0.54; g.add(l3);
    var rock2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.40, 1), MAT.stoneDark); rock2.position.y = 0.86; rock2.scale.set(1.1, 0.86, 0.9); g.add(rock2);
    var glass = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 1.36, 8), MAT.glass); glass.position.y = 1.50; glass.castShadow = false; g.add(glass);
    [1, 2, 3, 4, 5, 6, 7, 8].forEach(function (k) {
      var a = k / 8 * Math.PI * 2 + Math.PI / 8;
      var post = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 1.40, 6), MAT.gold); post.position.set(Math.cos(a) * 0.66, 1.44, Math.sin(a) * 0.66); g.add(post);
    });
    var ringT = new THREE.Mesh(new THREE.TorusGeometry(0.67, 0.04, 6, 20), MAT.gold); ringT.rotation.x = Math.PI / 2; ringT.position.y = 1.15; g.add(ringT);
    var ringT2 = ringT.clone(); ringT2.position.y = 2.15; g.add(ringT2);
    var cornice = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.72, 0.13, 8), MAT.gold); cornice.position.y = 2.24; g.add(cornice);
    var cupola = new THREE.Mesh(new THREE.SphereGeometry(0.68, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), MAT.gold); cupola.position.y = 2.30; cupola.scale.y = 1.12; g.add(cupola);
    /* ribs on the dome: eight thin gold meridian bands */
    [0, 1, 2, 3].forEach(function (q) {
      var rib = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.018, 4, 18, Math.PI), MAT.goldDark);
      rib.rotation.y = q * Math.PI / 4; rib.position.y = 2.30; rib.scale.y = 1.12; g.add(rib);
    });
    var neck = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.16, 0.22, 8), MAT.gold); neck.position.y = 3.16; g.add(neck);
    var fin = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.045, 0.62, 8), MAT.gold); fin.position.y = 3.56; g.add(fin);
    var finBall = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), MAT.gold); finBall.position.y = 3.76; g.add(finBall);
    var finBall2 = new THREE.Mesh(new THREE.TorusGeometry(0.10, 0.02, 6, 14, Math.PI * 1.35), MAT.gold); finBall2.position.y = 3.96; finBall2.rotation.z = Math.PI * 0.82; g.add(finBall2);
    return g;
  }

  /* the precincts: one group per era (wall, arcade, minarets), pre-built and
     toggled; the court floor is a plane with a pre-tiled map, toggled too.
     During a morph the old court simply stays until the new is selected; the
     crossfade is short opacity fade on the two groups (the only transparent
     objects besides the gold strip) — or an instant swap if reduce-motion. */
  var PREC_DEF = (function () {
    var specs = {};
    var out = {};
    PREC_KEYS.forEach(function (k) {
      var src = PREC[k];
      var bm = null;
      src.traverse(function (o) { if (o.isMesh && o.material && o.material.vertexColors) bm = o; });
      var mat = bm ? bm.material.clone() : null;

      out[k] = { mesh: bm ? new THREE.Mesh(bm.geometry, mat) : null, mat: mat };
    });
    return out;
  })();
  var precLive = { cur: null, prev: null, k: 1 };
  var precGroup = new THREE.Group(); scene.add(precGroup);
  PREC_KEYS.forEach(function (k) { if (PREC_DEF[k].mesh) { precGroup.add(PREC_DEF[k].mesh); PREC_DEF[k].mesh.visible = false; } });
  /* court floor planes per precinct */
  var floorMap = (function () {
    var out = {};
    function fm(tex, tile, w, d, rough, env) {
      var t = tex.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / tile, d / tile); t.needsUpdate = true;
      return new THREE.MeshStandardMaterial({ map: t, roughness: rough, metalness: 0.02, envMapIntensity: env });
    }
    var HW = { early: 22, ottoman: 26, saudi: 33, present: 41 }, HD = { early: 19, ottoman: 22, saudi: 27.5, present: 34 };
    PREC_KEYS.forEach(function (k) {
      var w = HW[k] * 2 - 1.4, d = HD[k] * 2 - 1.4;
      var mat = k === 'early' ? fm(PAVING_EARLY, 7, w, d, 0.86, 0.1)
        : k === 'ottoman' ? fm(PAVING_STONE, 8, w, d, 0.74, 0.14) : fm(PAVING_MARBLE, 9, w, d, k === 'present' ? 0.36 : 0.5, k === 'present' ? 0.34 : 0.26);
      var m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
      m.rotation.x = -Math.PI / 2; m.position.y = 0.085; m.receiveShadow = true; m.visible = false;
      precGroup.add(m);
      out[k] = m;
    });
    return out;
  })();
  /* maṭāf discs: packed ground early; white marble late */
  var liveMatafE = new THREE.Mesh(new THREE.CircleGeometry(1, 64), new THREE.MeshStandardMaterial({ map: MATAF_EARLY, roughness: 0.9, metalness: 0.02, envMapIntensity: 0.05, transparent: true, opacity: 1 }));
  liveMatafE.rotation.x = -Math.PI / 2; liveMatafE.position.y = 0.098; liveMatafE.visible = false; scene.add(liveMatafE);
  var liveMatafL = new THREE.Mesh(new THREE.CircleGeometry(1, 80), new THREE.MeshStandardMaterial({ map: MATAF_LATE, roughness: 0.42, metalness: 0.04, envMapIntensity: 0.34, transparent: true, opacity: 0 }));
  liveMatafL.rotation.x = -Math.PI / 2; liveMatafL.position.y = 0.102; liveMatafL.visible = false; scene.add(liveMatafL);

  /* apply the live state to the meshes */
  var MIX_SIG = '', MU = 512;
  function mixCloth() {
    var w = { pale: LIVE.cover.pale || 0, black: LIVE.cover.black || 0 };
    var order = ['pale', 'black'];
    var first = 'black', second = null, w1 = 0, w2 = 0;
    order.forEach(function (k) { var v = w[k] || 0; if (v >= w1) { second = first; w2 = w1; first = k; w1 = v; } else if (v > w2) { second = k; w2 = v; } });
    var sig = first + '|' + (second || '') + '|' + w2.toFixed(2);
    if (sig === MIX_SIG) return;
    MIX_SIG = sig;
    var defA = CLOTH_DEF[first], defB = CLOTH_DEF[second || first];
    var tA = defA.map.__canvas, tB = defB.map.__canvas;
    MIX_CTX.clearRect(0, 0, MU, MU);
    if (tA) MIX_CTX.drawImage(tA, 0, 0, MU, MU);
    if (second && tB) { MIX_CTX.globalAlpha = Math.max(0, Math.min(1, w2)); MIX_CTX.drawImage(tB, 0, 0, MU, MU); MIX_CTX.globalAlpha = 1; }
    MIX_TEX.needsUpdate = true;
    COVER_SIDE.map = MIX_TEX;
    COVER_SIDE.bumpMap = defA.bump; COVER_SIDE.bumpScale = defA.bumpScale;
    COVER_SIDE.roughness = defA.rough * w1 + defB.rough * w2;
    COVER_SIDE.metalness = defA.metal * w1 + defB.metal * w2;
    COVER_SIDE.envMapIntensity = defA.env * w1 + defB.env * w2;
    COVER_SIDE.needsUpdate = true;
    /* the roof cloth: top colour and weave of the dominant cloth */
    LIVE_TOP.map = TOP_TEX[first] || null;
    LIVE_TOP.bumpMap = KISWAH[first].bump; LIVE_TOP.bumpScale = 0.012;
    LIVE_TOP.roughness = 0.82; LIVE_TOP.metalness = first === 'black' ? 0.08 : 0.02;
    LIVE_TOP.envMapIntensity = first === 'black' ? 0.24 : 0.06;
    LIVE_TOP.needsUpdate = true;
  }
  function applyLive() {
    var S = LIVE;
    var xW = S.xW, xE = HOUSE.xE, zN = HOUSE.zN, zS = HOUSE.zS;
    var w = xE - xW, cx = (xW + xE) / 2, d = zN - zS, H = S.h;
    /* walls */
    L.wallN.scale.set(w, H, HOUSE.t); L.wallN.position.set(cx, H / 2, zN - HOUSE.t / 2);
    L.wallS.scale.set(w, H, HOUSE.t); L.wallS.position.set(cx, H / 2, zS + HOUSE.t / 2);
    L.wallE.scale.set(HOUSE.t, H, d); L.wallE.position.set(xE - HOUSE.t / 2, H / 2, 0);
    L.wallW.scale.set(HOUSE.t, H, d); L.wallW.position.set(xW + HOUSE.t / 2, H / 2, 0);
    /* wall material blend: only visible at door opening depth; keep one look */
    var openW = S.open > 0.5;
    var wm = openW ? liveWallMats.dressed
      : (S.wallBasalt >= S.wallDressed && S.wallBasalt >= S.wallAlt ? liveWallMats.basalt
      : S.wallDressed >= S.wallAlt ? liveWallMats.dressed : liveWallMats.alternating);
    if (L.wallN.material !== wm) { L.wallN.material = wm; L.wallS.material = wm; L.wallE.material = wm; L.wallW.material = wm; }
    /* cloth — for the reported roofless enclosure (Ibrahim) there is no
       covering: the stone walls stand open to the sky, with an earth floor */
    var open = S.open > 0.5;
    L.cover.visible = !open;
    L.earth.visible = open;
    if (open) {
      L.earth.scale.set(w - 1.8, 0.12, d - 1.8); L.earth.position.set(cx, 0.06, 0);
      L.capMat.color.setHex(0x9a8a6d); L.capMat.roughness = 0.88;
      var gh = Math.min(2.9, H * 0.6);
      L.gap.visible = true; L.gap.scale.set(HOUSE.doorW + 0.4, gh, 0.16); L.gap.position.set(HOUSE.doorX, gh / 2, zN + 0.02);
      L.gap2.visible = true; L.gap2.scale.set(HOUSE.doorW + 0.4, gh, 0.16); L.gap2.position.set(HOUSE.doorX, gh / 2, zS - 0.02);
    } else {
      L.gap.visible = false; L.gap2.visible = false;
      L.cover.scale.set(w + 0.14, H + 0.02, d + 0.14); L.cover.position.set(cx, (H + 0.02) / 2, 0);
      mixCloth();
      L.capMat.color.setHex(0xa99d86).lerp(new THREE.Color(0xd8d0be), S.late);
      L.capMat.roughness = 0.86 - 0.36 * S.late;
    }
    /* the lenses: kiswah off lifts the cover and shows the era's masonry;
       inside ghosts the shell (walls, cover, coping) so the interior reads.
       `ghost` is how ghosted the shell is (0 opaque .. 0.86), `kv` is how
       visible the cloth is. */
    var kv = open ? 0 : Math.max(0, Math.min(1, S.kiswah === undefined ? 1 : S.kiswah));
    var ins = Math.max(0, Math.min(1, S.inside || 0));
    /* while reveal is on, the House is veiled just enough (not hidden) so the
       gold missing strip behind the north-western wall reads through it; the
       strip is the only thing highlighted */
    var rvG = Math.max(0, Math.min(1, S.revealV || 0));
    var rvMiss = (xW - HOUSE.xWz) > 0.5 ? 1 : 0;   /* only veil the House when a gold volume stands behind it */
    var ghost = Math.max(0.86 * ins, 0.58 * rvG * rvMiss);
    var cop = 1 - ghost;
    if (open) {
      /* the founding enclosure has no cloth to lift; its walls ghost too */
      L.cover.visible = false;
    } else if (kv > 0.02) {
      L.cover.visible = true;
      L.cover.scale.set(w + 0.14, H + 0.02, d + 0.14); L.cover.position.set(cx, (H + 0.02) / 2, 0);
      mixCloth();
      COVER_SIDE.opacity = kv * cop; COVER_TOP.opacity = kv * cop;
      COVER_SIDE.depthWrite = ghost < 0.02; COVER_TOP.depthWrite = ghost < 0.02;
      L.capMat.color.setHex(0xa99d86).lerp(new THREE.Color(0xd8d0be), S.late);
      L.capMat.roughness = 0.86 - 0.36 * S.late;
    } else {
      L.cover.visible = false;
      L.capMat.color.setHex(0xa99d86).lerp(new THREE.Color(0xd8d0be), S.late);
      L.capMat.roughness = 0.86 - 0.36 * S.late;
    }
    wm.opacity = cop; wm.depthWrite = ghost < 0.02;
    if (L.capMat) { L.capMat.transparent = true; L.capMat.opacity = cop; L.capMat.depthWrite = ghost < 0.02; }
    /* coping ring */
    var capY = H;
    L.copN.scale.set(w + 0.5, 0.30, 0.42); L.copN.position.set(cx, capY + 0.17, zN + 0.07);
    L.copS.scale.set(w + 0.5, 0.30, 0.42); L.copS.position.set(cx, capY + 0.17, zS - 0.07);
    L.copE.scale.set(0.42, 0.30, d + 0.5); L.copE.position.set(xE + 0.07, capY + 0.17, 0);
    L.copW.scale.set(0.42, 0.30, d + 0.5); L.copW.position.set(xW - 0.07, capY + 0.17, 0);
    /* doors: main at NE; west door (Zubayr) at SW */
    var doorY = S.doorY;
    L.door.visible = !open;
    L.door.position.set(HOUSE.doorX, doorY, zN + 0.06);
    var wd = S.west;
    L.west.visible = !open && wd > 0.03;
    L.west.position.set(HOUSE.doorX, doorY, zS - 0.06);
    L.west.scale.set(1, Math.max(0.03, wd), 1);
    /* the walled-up western doorway (al-Hajjaj onward) */
    var seal = Math.max(0, Math.min(1, S.sealed || 0));
    L.westSeal.visible = !open && seal > 0.02;
    if (L.westSeal.visible) {
      L.westSeal.position.set(HOUSE.doorX, 0, zS - 0.02);
      L.westSeal.scale.set(1, Math.max(0.01, seal), 1);
    }
    /* metal: wood -> gold */
    var gk = Math.max(0, Math.min(1, S.doorGold));
    [L.door, L.west].forEach(function (d) {
      var fm = d.userData.frameM, lm = d.userData.leafM;
      fm.color.setHex(WOODC.frame).lerp(new THREE.Color(GOLDC.frame), gk);
      fm.roughness = 0.82 - 0.32 * gk; fm.metalness = 0.02 + 0.58 * gk; fm.envMapIntensity = 0.06 + 0.44 * gk;
      lm.color.setHex(WOODC.leaf).lerp(new THREE.Color(GOLDC.leaf), gk);
      lm.roughness = 0.78 - 0.42 * gk; lm.metalness = 0.02 + 0.74 * gk; lm.envMapIntensity = 0.08 + 0.55 * gk;
    });
    /* sitara: the embroidered curtain hung OVER the door — from just under
       the hizam (two-thirds up the cloth) down past the sill, about 3.5 m
       wide — from the Ottoman late phase, on the cloth only (KAA-021). It
       covers the door; the kiswah lens lifts it with the cloth. */
    L.sitara.visible = S.late > 0.04 && kv > 0.5;
    var siW = 3.5;
    var siTop = H * (1 - 392 / 1024);            /* just under the hizam */
    var siBot = Math.max(1.85, S.doorY - 0.28);  /* just below the door frame */
    var siH = Math.max(0.05, (siTop - siBot) * S.late);
    L.sitara.scale.set(siW, siH, 0.04);
    L.sitara.position.set(HOUSE.doorX, siTop - siH / 2, zN + 0.27);
    liveSitaraM.opacity = Math.max(0, Math.min(1, kv * cop));
    liveSitaraM.depthWrite = ghost < 0.02;
    L.sitaraEdge.visible = false;
    /* gold rings on the cloth along the top of the shadharwan: the ropes
       that lash the kiswah (KAA-020) */
    L.goldRings.visible = S.shad > 0.3 && kv > 0.5;
    if (L.goldRings.visible) {
      L.goldRings.position.y = 0.9;
      L.goldRings.scale.set(1, S.shad, 1);
    }
    /* Black Stone at the eastern corner */
    L.stoneG.position.set(xE, 1.5, zN);
    /* mīzāb: pick the dominant metal */
    L.mizabWoodG.visible = !open && S.mizabGold < 0.5;
    L.mizabGoldG.visible = !open && S.mizabGold >= 0.5;
    L.mizabWoodG.position.set(xW, H + 0.01, 0); L.mizabGoldG.position.set(xW, H + 0.01, 0);
    /* shadharwān */
    L.shadE.visible = L.shadN.visible = L.shadS.visible = S.shad > 0.02;
    L.shadE.scale.y = L.shadN.scale.y = L.shadS.scale.y = Math.max(0.02, S.shad);
    var sN = zN + HOUSE.shadW * 0.5 + 0.06, sS = zS - HOUSE.shadW * 0.5 - 0.06;
    var sig = w.toFixed(2) + '|' + d.toFixed(2);
    if (sig !== liveShadSig) {
      liveShadSig = sig;
      L.shadE.geometry.dispose(); L.shadN.geometry.dispose(); L.shadS.geometry.dispose();
      L.shadE.geometry = shadGeoFor(d + HOUSE.shadW * 2);
      L.shadN.geometry = shadGeoFor(w + HOUSE.shadW * 2);
      L.shadS.geometry = shadGeoFor(w + HOUSE.shadW * 2);
    }
    L.shadE.position.set(xE + 0.02, 0, 0);
    L.shadN.position.set(cx, 0, sN);
    L.shadS.position.set(cx, 0, sS);
    /* Ḥijr: the crescent bowl stands outside the wall; it sinks as the strip
       moves inside (Ibn al-Zubayr's full-foundation era) */
    var hat = Math.max(0, Math.min(1, S.hatim));
    L.hijrGroup.visible = hat > 0.02;
    if (L.hijrGroup.visible) {
      L.hijrGroup.position.set(xW, 0, 0);
      L.hijrGroup.scale.set(1, 1, 1);
      L.hijrWall.scale.y = L.hijrCap.scale.y = L.hijrPlinth.scale.y = Math.max(0.01, hat);
      L.hijrCap.position.y = HIJR.h * Math.max(0.01, hat) - 0.02;
      L.hijrFloor.visible = hat > 0.15;
      L.hijrGates.forEach(function (gg) { gg.visible = hat > 0.4; gg.scale.y = Math.max(0.01, hat); });
      L.hijrMat.color.setHex(0xcfc6b3).lerp(new THREE.Color(0xffffff), S.late);
      L.hijrMat.roughness = 0.78 - 0.40 * S.late; L.hijrMat.envMapIntensity = 0.1 + 0.4 * S.late;
      L.hijrCapMat.color.setHex(0xa89c84).lerp(new THREE.Color(0xd8d0be), S.late);
      L.hijrFloorMat.color.setHex(0xcfc4a9).lerp(new THREE.Color(0xe2d8c1), S.late);
    }
    /* the reveal hologram: the original foundation as a rectangle (KAA-006).
       Where the House is smaller than the full foundation (Quraysh onward,
       the ḥijr eras) the missing rectangle is highlighted in gold; the dashed
       outline shows the whole original footprint. In Ibn al-Zubayr the House
       stands on the full foundation, so the gold volume is hidden and only
       the outline and note show. */
    var rv = S.revealV || 0;
    var missing = (xW - HOUSE.xWz) > 0.5 ? 1 : 0;        /* 1 when the rectangle stands outside the walls */
    L.reveal.visible = rv > 0.01;
    if (L.reveal.visible) {
      L.reveal.position.set(xW, 0, 0);
      var showMark = missing ? rv : 0;
      L.hijrMark.visible = showMark > 0.01;
      L.hijrMarkLines.visible = showMark > 0.01;
      if (showMark > 0.01) {
        var stripH = Math.max(0.4, H);
        L.hijrMark.scale.y = stripH; L.hijrMark.position.y = 0.03;
        L.hijrMarkLines.scale.y = stripH; L.hijrMarkLines.position.y = 0.03;
        L.hijrMark.material.opacity = REVEAL_GOLD_BASE * showMark;
        L.hijrMarkLines.material.opacity = REVEAL_GOLDLINE_BASE * showMark;
      }
      L.foundGround.visible = true;
      L.foundGround.scale.set(HOUSE.xE - HOUSE.xWz, 1, zN - zS + 0.02);
      L.foundGround.position.set((HOUSE.xWz + HOUSE.xE) / 2 - xW, 0.15, 0);
      L.foundGround.material.opacity = REVEAL_GOLD_BASE * 1.4 * rv;
    } else {
      L.foundGround.visible = false;
    }
    /* the cutaway shell outline: the live house box as a thin ink line */
    L.shellWire.visible = ins > 0.02;
    if (L.shellWire.visible) {
      L.shellWire.scale.set(w + 0.12, H + 0.08, d + 0.12);
      L.shellWire.position.set(cx, (H + 0.08) / 2, 0);
      L.shellWire.material.opacity = 0.55 * ins;
    }
    /* interior cutaway */
    L.intG.visible = ins > 0.02;
    if (L.intG.visible) {
      var ix = xE - xW - 2 * HOUSE.t, iz = d - 2 * HOUSE.t;
      var k6 = Math.max(0, Math.min(1, S.p6 || 0));   /* 1 = Quraysh two rows of three, 0 = one row of three */
      var floorY = 0.05;
      L.intFloor.scale.set(ix, 0.08, iz); L.intFloor.position.set(cx, floorY, 0);
      var dadoH = Math.min(2.0, Math.max(0.6, H * 0.3)), dt = 0.08;
      L.intDadoN.scale.set(ix, dadoH, dt); L.intDadoN.position.set(cx, dadoH / 2, zN - HOUSE.t + dt / 2);
      L.intDadoS.scale.set(ix, dadoH, dt); L.intDadoS.position.set(cx, dadoH / 2, zS + HOUSE.t - dt / 2);
      L.intDadoE.scale.set(dt, dadoH, iz); L.intDadoE.position.set(xE - HOUSE.t - dt / 2, dadoH / 2, 0);
      L.intDadoW.scale.set(dt, dadoH, iz); L.intDadoW.position.set(xW + HOUSE.t + dt / 2, dadoH / 2, 0);
      /* pillars: the three of Ibn al-Zubayr's rebuild stand in one line down
         the middle, running along the Ḥijr wall (local z). Quraysh's six
         stand in two rows of three on either side of that line:
         main three glide from x = ±1.6 (Quraysh) to x = 0; the second row of
         three stands at x = -1.6 for Quraysh only. */
      var xCols = [-2.7, 0, 2.7];
      var rowZ = 1.5;
      var pTop = Math.max(0.6, H - 0.62);
      for (var ip = 0; ip < 6; ip++) {
        var pgp = L.intPillars[ip];
        var main = ip < 3;
        var col = ip % 3;
        var px, pz, pH;
        if (main) {
          px = xCols[col];
          pz = rowZ * k6;
          pH = pTop;
        } else {
          px = xCols[col]; pz = -rowZ; pH = pTop * k6;
        }
        pgp.visible = pH > 0.12;
        if (pgp.visible) {
          pgp.position.set(px, 0, pz);
          var sh = pgp.userData.shaft, bs = pgp.userData.base, cp = pgp.userData.cap;
          sh.scale.y = Math.max(0.05, pH - 0.46); sh.position.y = 0.46 + (pH - 0.46) / 2;
          bs.scale.y = Math.min(0.46, pH);
          cp.position.y = pH - 0.08; cp.visible = pH > 0.6;
        }
      }
      /* beams over the pillar rows, running along x */
      L.intBeamA.scale.set(8.2, 0.2, 0.24); L.intBeamA.position.set(0, pTop - 0.1, rowZ * k6); L.intBeamA.visible = pTop > 1.2;
      L.intBeamB.scale.set(8.2, 0.2 * Math.max(0.01, k6), 0.24); L.intBeamB.position.set(0, pTop - 0.1, -rowZ); L.intBeamB.visible = k6 > 0.2 && pTop > 1.2;
      /* the roof stair at the Shami corner (the north end of the Hijr wall,
         local −x/+z): a plain enclosed block with its door on the room side */
      var sx0 = xW + HOUSE.t + 0.86, sz0 = zN - HOUSE.t - 0.78;
      L.intStair.scale.set(1.72, pTop + 0.02, 1.5); L.intStair.position.set(sx0, (pTop + 0.02) / 2, sz0);
      L.intStairDoor.scale.set(0.06, Math.min(2.1, pTop * 0.7), 0.86); L.intStairDoor.position.set(sx0 + 0.89, Math.min(2.1, pTop * 0.7) / 2, sz0 + 0.06);
    }
    /* maqām: early and late groups; the late rises out of the early */
    L.maqamEarlyG.visible = S.maqamLate < 0.97;
    L.maqamLateG.visible = S.maqamLate > 0.03;
    L.maqamEarlyG.scale.setScalar(Math.max(0.001, 1 - S.maqamLate));
    L.maqamLateG.scale.setScalar(Math.max(0.001, S.maqamLate));
    /* maṭāf discs */
    var late = S.mataf === 'late';
    var eOp = late ? 1 - S.matafK : 1, lOp = late ? 1 : S.matafK;
    liveMatafE.visible = !late || lOp < 0.99;
    liveMatafL.visible = late || eOp < 0.99;
    liveMatafE.material.opacity = late ? Math.max(0, 1 - S.matafK) : 1;
    liveMatafL.material.opacity = late ? S.matafK : 0;
    var r = S.matafR + 1.5;
    liveMatafE.scale.setScalar(r); liveMatafL.scale.setScalar(r);
    liveMatafE.visible = liveMatafE.visible && liveMatafE.material.opacity > 0.02;
    liveMatafL.visible = liveMatafL.visible && liveMatafL.material.opacity > 0.02;
  }

  /* ------------------------------現場 state easing ------------------------- */
  function easeToTarget(dt, snap) {
    var T = TARGET;
    var k = snap ? 1 : 1 - Math.exp(-Math.min(0.1, dt) / 0.42);   /* one gentle ~1 s ease, scrub-safe */
    LIVE.open = easeVal(LIVE.open, T.open, k);
    LIVE.xW = easeVal(LIVE.xW, T.xW, k);
    LIVE.h = easeVal(LIVE.h, T.h, k);
    LIVE.doorY = easeVal(LIVE.doorY, T.doorY, k);
    LIVE.sealed = easeVal(LIVE.sealed || 0, T.sealed || 0, k);
    LIVE.west = easeVal(LIVE.west, T.west, k);
    LIVE.hatim = easeVal(LIVE.hatim, T.hatim, k);
    LIVE.shad = easeVal(LIVE.shad, T.shad, k);
    LIVE.late = easeVal(LIVE.late, T.late, k);
    LIVE.doorGold = easeVal(LIVE.doorGold, T.doorGold, k);
    LIVE.mizabGold = easeVal(LIVE.mizabGold, T.mizabGold, k);
    LIVE.wallAlt = easeVal(LIVE.wallAlt, T.wallAlt, k);
    LIVE.wallDressed = easeVal(LIVE.wallDressed, T.wallDressed, k);
    LIVE.wallBasalt = easeVal(LIVE.wallBasalt, T.wallBasalt, k);
    LIVE.maqamLate = easeVal(LIVE.maqamLate, T.maqamLate, k);
    LIVE.matafR = easeVal(LIVE.matafR, T.matafR, k);
    LIVE.mataf = T.mataf;
    LIVE.matafK = T.mataf === 'late' ? Math.min(1, (LIVE.matafK || 0) + (1 - (LIVE.matafK || 0)) * k * 1.4) : 0;
    LIVE.p6 = easeVal(LIVE.p6 || 0, T.p6 || 0, k);
    ['stone', 'pale', 'black'].forEach(function (c) {
      LIVE.cover[c] = easeVal(LIVE.cover[c] || 0, T.cover[c] || 0, k);
    });
    /* the three lenses are viewer state, shared across eras */
    LIVE.kiswah = easeVal(LIVE.kiswah === undefined ? 1 : LIVE.kiswah, LENS.kiswah ? 1 : 0, k);
    LIVE.inside = easeVal(LIVE.inside || 0, LENS.inside ? 1 : 0, k);
    LIVE.revealV = easeVal(LIVE.revealV || 0, LENS.reveal ? 1 : 0, k);
  }

  /* ==========================================================================
     THE ERAS SHEET — a field plate of its own, opened by the "eras" tool in
     the header. On a wide screen it is a two-pane card: the seven years on
     the left, the held era's plate on the right (date, title, summary,
     facts, changes, ledger ids). On a phone the years become a swipeable
     strip of chips above the plate. Picking a year holds it: the timeline
     pauses on that era and the House eases there.
     ========================================================================== */
  var erasDlg = null;
  function eraRowMarkup(E, i) {
    var yr = E.year.replace(' AH / ', ' · ').replace(' AH', ' AH');
    return '<span class="atlas-year">' + yr + '</span>' +
      '<span class="atlas-body"><span class="atlas-name"><span class="atlas-nm">' + E.short + '</span></span>' +
      '<span class="atlas-place">' + E.title + '</span></span>' +
      '<span class="atlas-flag"><span class="atlas-here era-here">here</span></span>';
  }
  function buildErasDialog() {
    if (erasDlg) return erasDlg;
    var ur = false;
    var dlg = document.createElement('dialog');
    dlg.className = 'atlas eras-sheet';
    dlg.id = 'erasDialog';
    dlg.setAttribute('aria-labelledby', 'erasTitle');
    var sh = document.createElement('div'); sh.className = 'atlas-sheet eras-grid'; sh.tabIndex = -1;
    var head = document.createElement('div'); head.className = 'atlas-head';
    var hd = document.createElement('div'); hd.className = 'atlas-heading';
    var h2 = document.createElement('h2'); h2.className = 'atlas-title'; h2.id = 'erasTitle'; h2.textContent = 'the eras';
    var note = document.createElement('p'); note.className = 'atlas-note'; note.textContent = 'seven ages of one House · pick a year to hold it';
    hd.appendChild(h2); hd.appendChild(note);
    var close = document.createElement('button'); close.className = 'atlas-close'; close.type = 'button';
    close.setAttribute('aria-label', 'close');
    close.innerHTML = '<svg viewBox="0 0 14 14" aria-hidden="true" focusable="false"><path d="M1 1l12 12M13 1L1 13" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>';
    head.appendChild(hd); head.appendChild(close);
    var list = document.createElement('nav'); list.className = 'atlas-list eras-list';
    list.setAttribute('aria-label', 'the eras');
    ERAS.forEach(function (E, i) {
      var row = document.createElement('button');
      row.type = 'button'; row.className = 'atlas-row era-row'; row.setAttribute('data-era', String(i));
      row.innerHTML = eraRowMarkup(E, i);
      row.addEventListener('click', function () { selectEra(i, true); });
      list.appendChild(row);
    });
    var detail = document.createElement('article'); detail.className = 'eras-detail';
    detail.setAttribute('aria-live', 'polite');
    var foot = document.createElement('div'); foot.className = 'atlas-foot';
    var ethic = document.createElement('p'); ethic.className = 'atlas-ethic';
    ethic.innerHTML = 'Faceless figures · the Prophet <span class="hon" lang="ar">ﷺ</span> is never depicted.';
    var keys = document.createElement('p'); keys.className = 'atlas-keys';
    keys.innerHTML = '<b>← →</b> step eras · <b>esc</b> close';
    foot.appendChild(ethic); foot.appendChild(keys);
    sh.appendChild(head); sh.appendChild(list); sh.appendChild(detail); sh.appendChild(foot);
    dlg.appendChild(sh);
    document.body.appendChild(dlg);
    close.addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', function () {
      var b = document.getElementById('erasBtn'); if (b) { b.setAttribute('aria-expanded', 'false'); b.focus({ preventScroll: true }); }
    });
    dlg.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        var dir = (e.key === 'ArrowLeft') === (document.documentElement.dir === 'rtl') ? 1 : -1;
        var n = Math.max(0, Math.min(ERAS.length - 1, selEra + dir));
        if (n !== selEra) { e.preventDefault(); selectEra(n, true); }
      }
    });
    erasDlg = dlg;
    return dlg;
  }
  function paintErasDialog() {
    if (!erasDlg || selEra < 0) return;
    var E = ERAS[selEra];
    var ur = document.body.classList.contains('is-ur');
    erasDlg.querySelectorAll('.era-row').forEach(function (r) {
      var on = +r.getAttribute('data-era') === selEra;
      r.classList.toggle('is-current', on);
      r.setAttribute('aria-current', on ? 'true' : 'false');
    });
    var h2 = erasDlg.querySelector('#erasTitle'); if (h2) h2.textContent = ur ? 'دور' : 'the eras';
    var note = erasDlg.querySelector('.atlas-note');
    if (note) note.textContent = ur ? 'ایک گھر کے سات دور · سال چنیں اور ٹائم لائن وہیں رک جائے گی' : 'seven ages of one House · pick a year to hold it';
    var close = erasDlg.querySelector('.atlas-close'); if (close) close.setAttribute('aria-label', ur ? 'بند کریں' : 'close');
    erasDlg.querySelectorAll('.era-here').forEach(function (h) { h.textContent = ur ? 'یہاں' : 'here'; });
    var keys = erasDlg.querySelector('.atlas-keys');
    if (keys) keys.innerHTML = ur ? '<b>← →</b> دور بدلیں · <b>esc</b> بند کریں' : '<b>← →</b> step eras · <b>esc</b> close';
    var ethic = erasDlg.querySelector('.atlas-ethic');
    if (ethic) ethic.innerHTML = ur ? 'تمام شکلیں بے چہرہ ہیں؛ نبی <span class="hon" lang="ar">ﷺ</span> کو کبھی نہیں دکھایا گیا۔'
      : 'Faceless figures · the Prophet <span class="hon" lang="ar">ﷺ</span> is never depicted.';
    ERAS.forEach(function (EE, i) {
      var row = erasDlg.querySelector('.era-row[data-era="' + i + '"]');
      if (!row) return;
      var nm = row.querySelector('.atlas-nm'); if (nm) nm.textContent = ur ? (EE.shortUr || EE.short) : EE.short;
      var pl = row.querySelector('.atlas-place'); if (pl) pl.textContent = ur ? (EE.titleUr || EE.title) : EE.title;
      var yr = row.querySelector('.atlas-year'); if (yr) yr.textContent = ur ? (EE.yearUr || EE.year) : EE.year;
    });
    var d = erasDlg.querySelector('.eras-detail');
    var h = '';
    h += '<p class="ed-year">' + (ur ? (E.spanUr || E.span || E.year) : (E.span || E.year)) + '</p>';
    h += '<h3 class="ed-title">' + (ur ? (E.enUr || E.titleUr || E.title) : E.title) + '</h3>';
    h += '<p class="ed-sum">' + (ur ? (E.summaryUr || E.summary) : E.summary) + '</p>';
    h += '<dl class="ed-facts">';
    (ur && E.factsUr ? E.factsUr : E.facts).forEach(function (f) { h += '<dt>' + f[0] + '</dt><dd>' + f[1] + '</dd>'; });
    h += '</dl><ul class="ed-changes">';
    (ur && E.changesUr ? E.changesUr : E.changes).forEach(function (c) { h += '<li>' + c + '</li>'; });
    h += '</ul><p class="ed-claims"><span>' + (ur ? 'رجسٹر' : 'ledger') + '</span>' + E.claims.map(function (c) { return '<b>' + c + '</b>'; }).join('') + '</p>';
    d.innerHTML = h;
  }
  function openEras() {
    var dlg = buildErasDialog();
    paintErasDialog();
    if (dlg.open) return;
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    var b = document.getElementById('erasBtn'); if (b) b.setAttribute('aria-expanded', 'true');
    var cur = dlg.querySelector('.era-row.is-current');
    var sh = dlg.querySelector('.atlas-sheet'); if (sh) sh.focus({ preventScroll: true });
    if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'nearest' });
  }
  var erasBtnEl = document.getElementById('erasBtn');
  if (erasBtnEl) erasBtnEl.addEventListener('click', function () {
    if (erasDlg && erasDlg.open) erasDlg.close(); else openEras();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && erasDlg && erasDlg.open) erasDlg.close();
    if ((e.key === 'e' || e.key === 'E') && !e.metaKey && !e.ctrlKey && !e.altKey && e.target && /BODY/.test(e.target.tagName)) {
      if (erasDlg && erasDlg.open) erasDlg.close(); else openEras();
    }
  });

  /* hold an era: pause the reel, land on its phase, keep the steady view */
  function jumpToEra(idx) {
    if (!window.BATTLE) return;
    if (idx < 0 || idx >= ERAS.length) return;
    var acc = 0, tot = 0;
    for (var k = 0; k < DURS.length; k++) { tot += DURS[k]; if (k < idx) acc += DURS[k]; }
    BATTLE.pause();
    BATTLE.seek(acc / tot + 0.0006);
    BATTLE.snapCam();
  }

  /* ------------------------------ era selector (click a year to hold it) */
  function selectEra(idx, fromUser) {
    if (idx < 0 || idx >= ERAS.length) return;
    var changed = idx !== selEra;
    selEra = idx;
    TARGET = ERAS[idx]._s;
    if (changed) {
      applyLight(ERAS[idx]);
      director.setLimits(LIMITS[idx]);
      director.setKeepOut(houseKeepOuts(ERAS[idx]));
      if (ERAS[idx].state.prec) setPrec(ERAS[idx].state.prec, false); else if (precLive.cur) showOnlyPrec(null);
      if (ERAS[idx].id === 'ibrahim') { LENS.inside = false; LENS.reveal = false; window.__kaabaHighlight = false; }
      paintErasDialog();
      paintLenses();
      closeHsCard();
    }
    if (fromUser) jumpToEra(idx);
  }

  /* ------------------------------ lights & limits */
  function rMaxFor(E) {
    return (E.id === 'ibrahim' || E.id === 'quraysh') ? 125
      : (E.id === 'zubayr' || E.id === 'hajjaj') ? 175 : E.id === 'ottoman' ? 230 : E.id === 'saudi' ? 270 : 310;
  }
  var LIMITS = ERAS.map(function (E) { return { rMin: 5, rMax: rMaxFor(E), pan: 190, yClear: 1.0 }; });
  function applyLight(E) {
    var k = E.i / (ERAS.length - 1);
    sky.sun.target.position.set(0, 0, 0);
    sky.sun.position.set(166 + 28 * k, 58 + 46 * k, 96 + 26 * k);
    sky.sun.intensity = 1.46 + 0.16 * k;
    sky.sun.color.setHex(k > 0.55 ? 0xffe7c2 : 0xffcf9a);
    sky.hemi.intensity = 0.30 + 0.08 * k;
    sky.fill.intensity = 0.16 + 0.04 * k;
    sky.rim.intensity = 0.22 - 0.06 * k;
    scene.fog.color.setHex(k > 0.5 ? 0xcdbc9f : 0xc9b18b);
    scene.fog.near = 250 + E.i * 30;
    scene.fog.far = 1120 + E.i * 30;
    renderer.toneMappingExposure = 0.92 + 0.04 * k;
  }
  function houseKeepOuts(E) {
    var S = E.state;
    var half = Math.max(Math.abs(S.xW), HOUSE.xE) * 0.76 + HOUSE.zN * 0.72 + 0.7;
    var out = [{ x0: -half, x1: half, z0: -half, z1: half, y0: -1, y1: S.h + 1.2 }];
    if (S.hatim > 0.5) out.push({ x0: -16.4, x1: -5.2, z0: -8.4, z1: 8.4, y0: -1, y1: 2.4 });
    return out;
  }

  /* ------------------------------ labels
     Hotspot pins like the reference plate: a gold dot on the feature and a
     compact dark pill carrying its name; clicking one opens a card with the
     Arabic name and a short graded note. The era date plate stays at the
     top; the reveal and inside lenses add their own notes. Era indices:
     0 Ibrāhīm · 1 Quraysh · 2 Ibn al-Zubayr · 3 al-Ḥajjāj · 4 Ottoman ·
     5 Saudi · 6 present. */
  function lpw(x, y, z) { var p = lp(x, z); return [p[0], y, p[1]]; }
  var LABELS = [
    /* era date plates */
    { k: 'ibEra', at: [0, 7.2, 0], ph: [0], cls: 'is-event', tr: [0.02, 0.9],
      en: 'reported tradition (al-Azraqī) · a roofless wall about nine cubits (~4.4 m)', ur: 'روایت (ازرقی) · بے چھت دیوار تقریباً نو ہاتھ (۴٫۴ میٹر)' },
    { k: 'qzEra', at: [0, 11.6, 0], ph: [1], cls: 'is-event', tr: [0.02, 0.96], en: 'c. 605 CE · Quraysh rebuild the House', ur: 'تقریباً ۶۰۵ء · قریش نے گھر دوبارہ بنایا' },
    { k: 'zuEra', at: [0, 15.6, 0], ph: [2], cls: 'is-event', tr: [0.03, 0.96], en: '64 AH / 683 CE · Ibn al-Zubayr (RA) builds on the full foundation', ur: '۶۴ ہجری / ۶۸۳ء · ابن زبیر رضی اللہ عنہ نے پوری بنیاد پر تعمیر کی' },
    { k: 'hjEra', at: [0, 15.6, 0], ph: [3], cls: 'is-event', tr: [0.03, 0.96], en: '73–74 AH / 692–694 · al-Ḥajjāj restores the Quraysh line', ur: '۷۳–۷۴ ہجری / ۶۹۲–۶۹۴ · حجاج نے قریش والی بنیاد پر لوٹایا' },
    { k: 'otEra', at: [0, 15.6, 0], ph: [4], cls: 'is-event', tr: [0.03, 0.96], en: '1039–1040 AH / 1629–1631 · Sultan Murād IV rebuilds after the flood', ur: '۱۰۳۹–۱۰۴۰ ہجری / ۱۶۲۹–۱۶۳۱ · سیلاب کے بعد سلطان مراد چہارم کی تعمیر' },
    { k: 'saEra', at: [0, 15.6, 0], ph: [5], cls: 'is-event', tr: [0.03, 0.96], en: '1377 AH / 1957 · King Saʿūd restores the roof and the marble', ur: '۱۳۷۷ ہجری / ۱۹۵۷ · شاہ سعود نے چھت اور سنگ مرمر کی مرمت کی' },
    { k: 'prEra', at: [0, 15.8, 0], ph: [6], cls: 'is-event', tr: [0.03, 0.84], en: 'today · the largest precinct · thirteen minarets reported', ur: 'آج · سب سے بڑا حرم · تیرہ مینار منقول' }
  ];

  /* a hotspot on a wall face shows only when the camera is on that side of
     the House (the doorway and the Black Stone do not float through the
     back wall) */
  function facing(at, nx, nz) {
    return function (env) {
      if (LENS.reveal || LENS.inside) return false;
      var c = env.camera.position;
      return (c.x - at[0]) * nx + (c.z - at[2]) * nz > 0;
    };
  }
  var DIAG = Math.SQRT1_2;

  /* hotspot pins: one set per era, anchored to the era's own massing */
  ERAS.forEach(function (E, ei) {
    var S = E.state, H = S.h, xW = S.xW, xE = HOUSE.xE, zN = HOUSE.zN, zS = HOUSE.zS;
    var dY = S.doorY;
    /* Black Stone — always */
    var atStone = lpw(xE + 0.12, 1.95, zN + 0.12);
    LABELS.push({ k: 'hsStone_' + ei, ph: [ei], anchor: 'dot', at: atStone, when: facing(atStone, 1, 0),
      en: 'Hajar al-Aswad (Black Stone)', ur: 'حجرِ اسود', ar: 'الحجر الأسود',
      descEn: 'Set into the eastern corner about 1.5 m above the ground in an oval silver frame; tawaf begins and ends level with it (KAA-007).',
      descUr: 'مشرقی کونے میں زمین سے تقریباً ۱٫۵ میٹر بلندی پر بیضوی چاندی کے حلقے میں جڑا ہوا؛ طواف یہیں سے شروع اور یہیں ختم ہوتا ہے (KAA-007)۔' });
    /* Main door — always; the note changes with the era */
    var dEn, dUr;
    if (ei === 0) { dEn = 'The reported enclosure had two ground-level openings, opposite one another; the eastern one is shown here (KAA-003).'; dUr = 'منقول احاطے میں زمین کی سطح پر آمنے سامنے دو کھلے راستے تھے؛ یہاں مشرقی راستہ دکھایا گیا ہے (KAA-003)۔'; }
    else if (ei === 1) { dEn = 'The single door on the north-eastern wall, raised about 2.1 m above the ground — four cubits and a span (reported) (KAA-005, KAA-017).'; dUr = 'شمال مشرقی دیوار پر ایک دروازہ، زمین سے تقریباً ۲٫۱ میٹر اونچا — چار ہاتھ اور بالشت (منقول) (KAA-005، KAA-017)۔'; }
    else if (ei === 2) { dEn = 'Two doors at ground level, facing one another — the eastern entrance and the western exit (KAA-013, KAA-017).'; dUr = 'زمین کی سطح پر آمنے سامنے دو دروازے — مشرقی داخلہ اور مغربی راستہ (KAA-013، KAA-017)۔'; }
    else if (ei === 3) { dEn = 'The eastern door raised again; the western door walled up (KAA-015, KAA-017).'; dUr = 'مشرقی دروازہ پھر اونچا کیا گیا؛ مغربی دروازہ بند کر دیا گیا (KAA-015، KAA-017)۔'; }
    else if (ei === 4) { dEn = 'The door on the north-eastern wall, raised about 2.1 m above the ground; renewed in later centuries (KAA-017, KAA-025).'; dUr = 'شمال مشرقی دیوار پر دروازہ، زمین سے تقریباً ۲٫۱ میٹر اونچا؛ بعد کی صدیوں میں نیا ہوا (KAA-017، KAA-025)۔'; }
    else if (ei === 5) { dEn = 'The door renewed in the 20th century; accounts differ on the year and the metal (KAA-025).'; dUr = 'بیسویں صدی میں دروازہ نیا ہوا؛ سال اور دھات کے بارے میں روایتیں مختلف ہیں (KAA-025)۔'; }
    else { dEn = 'The gold door, about 3.1 m high and 1.9 m wide, set 2.13 m above the ground; the sitara hangs over it (KAA-017, KAA-021).'; dUr = 'سونے کا دروازہ، تقریباً ۳٫۱ میٹر بلند اور ۱٫۹ میٹر چوڑا، زمین سے ۲٫۱۳ میٹر اوپر؛ اس پر ستارہ لٹکا ہے (KAA-017، KAA-021)۔'; }
    var atDoor = lpw(HOUSE.doorX, dY + 2.9, zN + 0.35);
    LABELS.push({ k: 'hsDoor_' + ei, ph: [ei], anchor: 'dot', at: atDoor, when: facing(atDoor, DIAG, DIAG),
      en: 'Bab ar-Rahmah (Main Door)', ur: 'باب الرحمہ (بڑا دروازہ)', ar: 'باب الرحمة', descEn: dEn, descUr: dUr });
    /* Hijr — when it stands outside */
    if (S.hatim > 0.5) {
      LABELS.push({ k: 'hsHijr_' + ei, ph: [ei], anchor: 'dot', at: lpw(xW - 9.6, 1.8, 0),
        en: 'Hijr Ismail (Al-Hatim)', ur: 'حجرِ اسماعیل (حطیم)', ar: 'حجر إسماعيل',
        descEn: 'The crescent wall on the north-west side, about 1.33 m high, marking the part of Ibrahim’s foundation left outside the walls; 8.46 m from the wall at its middle, with a short wooden gate at each end (KAA-006, KAA-018).',
        descUr: 'شمال مغربی طرف ہلالی دیوار، تقریباً ۱٫۳۳ میٹر بلند، جو ابراہیم علیہ السلام کی بنیاد کے اس حصے کی نشاندہی کرتی ہے جو دیواروں سے باہر رہ گیا؛ درمیان میں دیوار سے ۸٫۴۶ میٹر دور، دونوں سرے پر چھوٹا لکڑی کا پھاٹک (KAA-006، KAA-018)۔' });
    }
    /* Mizab — when present */
    if (S.mizab !== 'none') {
      var gold = S.mizab === 'gold';
      LABELS.push({ k: 'hsMizab_' + ei, ph: [ei], anchor: 'dot', at: lpw(xW - 0.4, H + 0.7, 0),
        en: 'Meezab-e-Rahmah', ur: 'میزابِ رحمت', ar: 'ميزاب الرحمة',
        descEn: gold ? 'The gilded roof spout draining rainwater toward the Ḥijr; the present gilded form belongs to the later rebuilding (KAA-019).' : 'The roof spout draining rainwater toward the Ḥijr, first added when Quraysh roofed the House (KAA-019).',
        descUr: gold ? 'سنہری میزاب جو چھت کا پانی حجر کی طرف بہاتا ہے؛ موجودہ سنہری شکل بعد کی تعمیر سے ہے (KAA-019)۔' : 'چھت کا میزاب جو پانی حجر کی طرف بہاتا ہے، قریش نے پہلی بار چھت بناتے وقت لگایا (KAA-019)۔' });
    }
    /* Western doorway — open in Zubayr, walled up from al-Hajjaj onward */
    if (S.west > 0.5 || S.sealed > 0.5) {
      var openW = S.west > 0.5;
      var atWest = lpw(HOUSE.doorX, dY + 2.9, zS - 0.35);
      LABELS.push({ k: 'hsWest_' + ei, ph: [ei], anchor: 'dot', at: atWest, when: facing(atWest, -DIAG, -DIAG),
        en: 'Western Doorway', ur: 'مغربی دروازہ', ar: 'الباب الغربي',
        descEn: openW ? 'The western door at ground level, facing the eastern door (KAA-013).' : 'The western door, walled up by al-Ḥajjāj; its outline remains in the wall (KAA-015).',
        descUr: openW ? 'زمین کی سطح پر مغربی دروازہ، مشرقی دروازے کے سامنے (KAA-013)۔' : 'مغربی دروازہ، جسے حجاج نے بند کر دیا؛ اس کا نشان دیوار میں باقی ہے (KAA-015)۔' });
    }
    /* Maqam — always */
    LABELS.push({ k: 'hsMaqam_' + ei, ph: [ei], anchor: 'dot', at: [MAQAM[0], 2.8, MAQAM[1]],
      en: 'Maqam Ibrahim', ur: 'مقامِ ابراہیم', ar: 'مقام إبراهيم',
      descEn: 'The station of Ibrahim (PBUH), where he stood while raising the walls; the gilded enclosure is a later form (KAA-008).',
      descUr: 'مقامِ ابراہیم علیہ السلام، جہاں آپ دیواریں اٹھاتے وقت کھڑے تھے؛ سنہری احاطہ بعد کی شکل ہے (KAA-008)۔' });
  });

  /* the reveal set: with the hologram on, the gold volume marks the part of
     the House left outside the Quraysh walls — the whole ḥijr enclosure
     interior, following the common view that the enclosure is part of the
     House (KAA-006). Shown where the Hijr stands outside (Quraysh, Ḥajjāj,
     Ottoman, Saudi, present). */
  [1, 3, 4, 5, 6].forEach(function (ei) {
    var E = ERAS[ei];
    LABELS.push({ k: 'revealFound_' + ei, at: lpw(E.state.xW - 2.75, E.state.h + 0.6, 0), ph: [ei], cls: 'is-reveal', tr: null,
      en: 'the original foundation · a rectangle extending into the ḥijr, left outside the Quraysh walls and counted as the House (about three quarters of the ḥijr)',
      ur: 'اصل بنیاد · مستطیل جو حجر میں آگے بڑھتا ہے، قریش کی دیواروں سے باہر رہ گیا اور گھر میں شمار ہوتا ہے (حجر کا تقریباً تین چوتھائی)',
      when: function () { return LENS.reveal === true; } });
  });
  /* where the House stands on the full foundation (Ibn al-Zubayr) nothing is
     missing: one note says so. (Ibrāhīm has reveal disabled.) */
  LABELS.push({ k: 'revealWhole_2', at: [-4.5, 11.4, 4.5], ph: [2], cls: 'is-reveal', tr: null,
    en: 'full foundation · nothing is missing here: the House stands on the whole rectangle',
    ur: 'پوری بنیاد · یہاں کچھ غائب نہیں: گھر پورے مستطیل پر کھڑا ہے',
    when: function () { return LENS.reveal === true; } });
  /* the inside cutaway adds one note naming the three pillars */
  [3, 4, 5, 6].forEach(function (ei) {
    LABELS.push({ k: 'insideNote_' + ei, at: [0.0, 5.2, 0.6], ph: [ei], cls: 'is-reveal is-inside', tr: null,
      en: 'inside · three wooden pillars support the roof; a stair at the Shāmī corner leads to it',
      ur: 'اندر · تین لکڑی کے ستون چھت کو سہارا دیتے ہیں؛ شامی کونے کی سیڑھی چھت تک جاتی ہے',
      when: function () { return LENS.inside === true; } });
  });

  /* the hotspot card: opened by clicking a dot-and-pill label */
  var activeHs = null;
  var hsCard = document.createElement('div');
  hsCard.id = 'hsCard'; hsCard.className = 'hs-card'; hsCard.hidden = true;
  hsCard.innerHTML = '<button class="hs-close" type="button" aria-label="close">×</button><div class="hs-ar"></div><div class="hs-title"></div><div class="hs-desc"></div>';
  document.body.appendChild(hsCard);
  function isUr() { return document.body.classList.contains('is-ur') || document.documentElement.dir === 'rtl'; }
  function paintHsCard(l) {
    var ur = isUr();
    hsCard.querySelector('.hs-ar').textContent = l.ar || '';
    hsCard.querySelector('.hs-title').textContent = ur ? l.ur : l.en;
    hsCard.querySelector('.hs-desc').textContent = ur ? l.descUr : l.descEn;
    hsCard.querySelector('.hs-close').setAttribute('aria-label', ur ? 'بند کریں' : 'close');
  }
  /* on a phone the deck is taller than its token; park the card just above
     the real deck rather than under it */
  function placeHsCard() {
    if (!hsCard || hsCard.hidden) return;
    if (window.innerWidth <= 700) {
      var deck = document.getElementById('deck');
      var lensEl = document.getElementById('lenses');
      var top = deck ? deck.getBoundingClientRect().top : window.innerHeight;
      if (lensEl) top = Math.min(top, lensEl.getBoundingClientRect().top);
      hsCard.style.bottom = Math.max(12, window.innerHeight - top + 10) + 'px';
    } else {
      hsCard.style.bottom = '';
    }
  }
  /* the real deck height (row + caption) for the plates that sit above it */
  function syncDeckH() {
    var deck = document.getElementById('deck');
    if (!deck) return;
    document.documentElement.style.setProperty('--deck-real', Math.round(deck.getBoundingClientRect().height) + 'px');
  }
  syncDeckH(); window.addEventListener('resize', syncDeckH);
  function openHsCard(l) { activeHs = l; paintHsCard(l); hsCard.hidden = false; document.body.classList.add('hs-open'); placeHsCard(); }
  function closeHsCard() { activeHs = null; hsCard.hidden = true; document.body.classList.remove('hs-open'); }
  window.addEventListener('resize', placeHsCard);
  hsCard.querySelector('.hs-close').addEventListener('click', function (e) { e.stopPropagation(); closeHsCard(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && activeHs) closeHsCard(); });

  function mkLabel(txt, cls) { return ENGINE.labels.mkLabel(labelBox, txt, cls); }
  function mkHotspot(l) {
    var d = mkLabel(l.en, 'is-hotspot');
    d.setAttribute('role', 'button');
    d.setAttribute('tabindex', '0');
    d.addEventListener('click', function (e) { e.stopPropagation(); openHsCard(l); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openHsCard(l); } });
    return d;
  }
  var LANDL = LABELS.map(function (l) {
    var node = l.anchor === 'dot' ? mkHotspot(l) : mkLabel(l.en, l.cls);
    /* an era note steps aside while a lens is on: the lens carries its own
       notes, and the date plate stays. A lens note is shown only with its
       lens on (checked live in its own when). */
    var when = l.when || function () {
      if (!(LENS.reveal || LENS.inside)) return true;
      return (l.cls || '').indexOf('is-event') >= 0;
    };
    return { el: node, v: new THREE.Vector3(l.at[0], l.at[1], l.at[2]), k: l.k, ph: l.ph, tRange: l.tr, def: l, anchor: l.anchor, when: when };
  });
  function setLang(lang) {
    LANDL.forEach(function (it) { it.el.textContent = lang === 'ur' ? it.def.ur : it.def.en; });
    if (activeHs) paintHsCard(activeHs);
  }

  /* the three lenses: kiswah (cloth on/off), inside (cutaway), reveal
     (foundation hologram). Each is a latch on the field's control plate; the
     model eases to the new state, and the labels follow. */
  function paintLenses() {
    var pl = document.getElementById('lenses');
    if (!pl) return;
    var ur = document.body.classList.contains('is-ur');
    var pg = window.BATTLE_PAGE || {};
    var t = (pg.copy && (ur ? pg.copy.ur : pg.copy.en)) || {};
    var noCloth = ERAS[selEra] && ERAS[selEra].state.open === 1;
    var keyName = { kiswah: 'lensKiswah', inside: 'lensInside', reveal: 'lensReveal' };
    var keyHint = { kiswah: 'lensKiswahHint', inside: 'lensInsideHint', reveal: 'lensRevealHint' };
    var keyAria = { kiswah: 'lensKiswahAria', inside: 'lensInsideAria', reveal: 'lensRevealAria' };
    var fallback = {
      en: { lensKiswah: 'kiswah', lensInside: 'inside', lensReveal: 'reveal', lensKiswahHint: 'the cloth covering', lensInsideHint: 'the interior cutaway', lensRevealHint: 'the missing strip',
        lensKiswahAria: 'show or hide the cloth covering', lensInsideAria: 'ghost the walls to show the reported interior', lensRevealAria: 'highlight the missing strip of the full foundation counted as the House' },
      ur: { lensKiswah: 'غلاف', lensInside: 'اندر', lensReveal: 'بنیاد', lensKiswahHint: 'کپڑے کا غلاف', lensInsideHint: 'اندر کا نقشہ', lensRevealHint: 'گمشدہ پٹی',
        lensKiswahAria: 'غلاف دکھائیں یا چھپائیں', lensInsideAria: 'دیواروں کو شفاف کر کے اندر کی جھلک دکھائیں', lensRevealAria: 'پوری بنیاد کی گمشدہ پٹی دکھائیں جو گھر میں شمار ہوتی ہے' }
    };
    var fb = fallback[ur ? 'ur' : 'en'];
    pl.querySelectorAll('[data-lens]').forEach(function (b) {
      var k = b.getAttribute('data-lens');
      var on = LENS[k];
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      var lbl = b.querySelector('.lens-name');
      var label = t[keyName[k]] || fb[keyName[k]];
      if (lbl && lbl.textContent !== label) lbl.textContent = label;
      var hintEl = b.querySelector('.lens-hint');
      var isIb = ERAS[selEra] && ERAS[selEra].id === 'ibrahim';
      var moot = (k === 'kiswah' && noCloth) || (isIb && k !== 'kiswah');
      var hintTxt = (k === 'kiswah' && noCloth) ? (ur ? 'کوئی غلاف نہیں' : 'no covering')
        : (isIb && k === 'inside') ? (ur ? 'منقول نہیں' : 'not reported')
        : (isIb && k === 'reveal') ? (ur ? 'کچھ غائب نہیں' : 'nothing missing')
        : (t[keyHint[k]] || fb[keyHint[k]]);
      if (hintEl && hintEl.textContent !== hintTxt) hintEl.textContent = hintTxt;
      b.setAttribute('aria-label', t[keyAria[k]] || fb[keyAria[k]]);
      b.classList.toggle('is-moot', !!moot);
      b.setAttribute('aria-disabled', moot ? 'true' : 'false');
    });
  }
  function setLens(k, on) {
    var isIb = ERAS[selEra] && ERAS[selEra].id === 'ibrahim';
    if (k === 'kiswah') {
      if (ERAS[selEra] && ERAS[selEra].state.open === 1) return;
      LENS.kiswah = !!on;
    }
    else if (k === 'inside') { if (isIb) return; LENS.inside = !!on; }       /* not reported for the founding enclosure */
    else if (k === 'reveal') { if (isIb) return; LENS.reveal = !!on; }       /* the House stands on the full foundation */
    window.__kaabaHighlight = LENS.reveal === true;
    paintLenses();
  }
  function setHighlight(on) { setLens('reveal', on); }
  window.__kaabaHighlight = false;
  (function () {
    var pl = document.getElementById('lenses');
    if (!pl) return;
    pl.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-lens]') : null;
      if (!b) return;
      var k = b.getAttribute('data-lens');
      setLens(k, !LENS[k]);
    });
  })();
  paintLenses();
  if (window.MutationObserver) {
    new MutationObserver(paintLenses).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }

  /* ------------------------------ camera shots per era, the reference's
     close-then-orbit feel. Each era has one slow push and one close look. */
  /* one steady vantage for every era: the camera barely drifts, and choosing
     another year re-dresses the same view rather than cutting to a new shot.
     The viewer pans, orbits and zooms freely around the model. */
  function wideShot(p0, p1, l, pot) {
    var k = pot || 1.24;
    return [
      { t0: 0, t1: 1.001,
        p0: p0, p1: p1, l0: l, l1: l,
        /* portrait: lift the vantage a little steeper so the sight-line clears
           the near arcade and the whole House sits in the narrow frame */
        portrait: { p0: [p0[0] * k * 0.9, p0[1] * k * 1.22, p0[2] * k * 0.9], p1: [p1[0] * k * 0.9, p1[1] * k * 1.22, p1[2] * k * 0.9], l0: l, l1: l } }
    ];
  }
  /* the vantage: from the east-north-east, a little back and high enough to
     hold the House, the Hijr bowl, the maqam and the court in one frame.
     Scaled to each era's court so the first glimpse of every age is the
     whole place; the slow move is a breath, not a dolly. */
  function stand(p, l, pot) {
    return wideShot([p[0] + 1.2, p[1] + 0.5, p[2]], p, l, pot);
  }
  var SHOTS = {
    ibrahim:  stand([28, 16, 8], [0, 3.4, 0], 1.12),
    quraysh:  stand([32, 18.5, 10], [0, 4.4, 0], 1.12),
    zubayr:   stand([40, 24, 16], [0, 5.2, -0.2], 1.12),
    hajjaj:   stand([40, 24, 16], [0, 5.2, -0.2], 1.12),
    ottoman:  stand([46, 31, 22], [0, 5.0, -0.4], 1.12),
    saudi:    stand([50, 34, 27], [0, 5.0, -0.4], 1.12),
    present:  stand([52, 36, 31], [0, 5.0, -0.4], 1.12)
  };

  var director = ENGINE.director(ctx);
  /* orbit: the slow turntable runs while the reel is paused; the header
     button turns it on or off (no walk in this field) */
  var ORBIT_ON = true;
  director.setDrift(ORBIT_ON);
  var orbitBtn = document.getElementById('orbitBtn');
  if (orbitBtn) {
    orbitBtn.addEventListener('click', function () { setOrbit(!ORBIT_ON); });
  }
  function setOrbit(on) {
    ORBIT_ON = !!on;
    director.setDrift(ORBIT_ON);
    if (orbitBtn) orbitBtn.setAttribute('aria-pressed', ORBIT_ON ? 'true' : 'false');
    return ORBIT_ON;
  }
  var clock = director.clock;
  var DURS = [15, 20, 20, 18, 20, 16, 25];
  var PHASES = ERAS.map(function (E, i) { return { id: E.id, name: E.en, ur: E.ur, span: E.span, patron: E.patron, dur: DURS[i] }; });

  /* on scrub / phase change: pick the era that corresponds to the phase */
  function applyFrac(frac) {
    var info = director.phaseInfo(frac);
    var i = info.i;
    if (i !== selEra) selectEra(i, false);
    director.applyCamera(i, info.t);
  }

  /* the live House eases every frame toward the selected era's state */
  function initialiseLive() {
    TARGET = ERAS[0]._s;
    LIVE = {};
    Object.keys(TARGET).forEach(function (k) {
      if (k === 'cover') { LIVE.cover = { stone: 0, pale: 0, black: 0 }; Object.keys(TARGET.cover).forEach(function (c) { LIVE.cover[c] = TARGET.cover[c]; }); }
      else if (k === 'prec' || k === 'mataf') LIVE[k] = TARGET[k];
      else LIVE[k] = TARGET[k];
    });
    LIVE.matafK = TARGET.mataf === 'late' ? 1 : 0;
    selEra = -1;
    selectEra(0, false);
    easeToTarget(0.016, true);
    applyLive();
  }

  initialiseLive();
  ENGINE.runner(ctx, {
    phases: PHASES, shots: SHOTS, impacts: [], presets: {},
    director: director,
    portrait: { cap: 1.55 },
    /* a held era (paused) shows all its notes at once; the placement hides
       any that would collide. While playing, the notes keep their windows. */
    labels: { landmarks: LANDL, allWhenPaused: true },
    applyFrac: applyFrac,
    setLang: setLang,
    frame: function (f) {
      if (!TARGET) return;
      easeToTarget(f.dt, false);
      applyLive();
    },
    api: {
      eras: function () {
        return ERAS.map(function (E) {
          return { id: E.id, span: E.span, year: E.year, short: E.short, title: E.title,
            patron: E.patron, claims: E.claims.slice(), precinct: E.precName,
            facts: E.facts, summary: E.summary, changes: E.changes,
            house: { x: [E.state.xW, HOUSE.xE], z: [HOUSE.zS, HOUSE.zN], h: E.state.h, cover: E.state.cover,
              roof: true, doors: E.state.west > 0.5 ? 2 : 1, hatim: E.state.hatim > 0.5 } };
        });
      },
      claims: function (i) { return ERAS[i === undefined ? selEra : i].claims.slice(); },
      register: function () { return { eras: ERAS }; },
      select: function (i) { selectEra(i, true); return ERAS[i].id; },
      highlight: function (v) { if (v === undefined) return LENS.reveal === true; setLens('reveal', !!v); return LENS.reveal === true; },
      lens: function (k, v) { if (v === undefined) return !!LENS[k]; setLens(k, !!v); return !!LENS[k]; },
      orbit: function (v) { if (v === undefined) return ORBIT_ON; return setOrbit(!!v); },
      erasSheet: function (v) { if (v === undefined) return !!(erasDlg && erasDlg.open); if (v) openEras(); else if (erasDlg) erasDlg.close(); return !!(erasDlg && erasDlg.open); },
      state: function () {
        var E = ERAS[selEra];
        return {
          era: E.id, selected: selEra, precinct: E.precName,
          live: { open: +LIVE.open.toFixed(3), xW: +LIVE.xW.toFixed(3), h: +LIVE.h.toFixed(3), doorY: +LIVE.doorY.toFixed(3), west: +LIVE.west.toFixed(3), sealed: +(LIVE.sealed || 0).toFixed(3),
            hatim: +LIVE.hatim.toFixed(3), shad: +LIVE.shad.toFixed(3), late: +LIVE.late.toFixed(3), doorGold: +LIVE.doorGold.toFixed(3),
            mizabGold: +LIVE.mizabGold.toFixed(3), maqamLate: +LIVE.maqamLate.toFixed(3), matafR: +LIVE.matafR.toFixed(2) },
          cover: (function () { var b = 'stone', mv = 0; ['stone', 'pale', 'black'].forEach(function (c) { if ((LIVE.cover[c] || 0) > mv) { mv = LIVE.cover[c]; b = c; } }); return b; })(),
          highlight: LENS.reveal === true,
          highlightVisible: !!(L.hijrMark && L.hijrMark.visible),
          lenses: { kiswah: LENS.kiswah, inside: LENS.inside, reveal: LENS.reveal },
          lensAmount: { kiswah: +(LIVE.kiswah || 0).toFixed(3), inside: +(LIVE.inside || 0).toFixed(3), reveal: +(LIVE.revealV || 0).toFixed(3) },
          people: 0, city: 0, clock: 0,
          labels: LABELS.filter(function (l) { return l.ph.indexOf(selEra) >= 0; }).map(function (l) { return l.k; })
        };
      },
      minarets: function (i) {
        var E = ERAS[i === undefined ? selEra : i];
        return E && E.precName ? ({ early: 0, ottoman: 7, saudi: 11, present: 13 })[E.precName] : 0;
      }
    }
  });

  /* set the prec used by the live view */
  function setPrecState(k) {
    precLive.cur = k; precLive.prev = null; precLive.k = 1;
    PREC_KEYS.forEach(function (kk) {
      var d = PREC_DEF[kk];
      if (d && d.mesh) { d.mesh.visible = kk === k; if (d.mat) d.mat.opacity = 1; }
      if (floorMap[kk]) { floorMap[kk].visible = kk === k; floorMap[kk].material.opacity = 1; }
    });
  }
  /* override the placeholder functions above with working ones */
  function outGet(kk) { return PREC_DEF[kk]; }
  function setPrec(k, instant) {
    showOnlyPrec(k);
  }
  function showOnlyPrec(k) {
    precLive.cur = k; precLive.prev = null; precLive.k = 1;
    PREC_KEYS.forEach(function (kk) {
      var d = PREC_DEF[kk], f = floorMap[kk];
      if (d && d.mesh) { d.mesh.visible = kk === k; if (d.mat) d.mat.opacity = 1; }
      if (f) { f.visible = kk === k; f.material.opacity = 1; }
    });
  }
  })();
