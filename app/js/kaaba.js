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

   Local frame: the door wall (local +z) faces north-east, local x spanning the
   12.86 m door wall and local z the 11.03 m depth. The raw plan is drafted with
   the Ḥijr at local −x; the rendered House is reflected in local x
   (liveFrame.scale.x = −1), so seen from outside the door wall the Black Stone
   is on the left and the Ḥijr on the right, as on the real House. `lp` mirrors
   local x for every label/maqam anchor, `mirrorPoint` swaps world x/z for any
   raw anchor, and `eraShot` mirrors the camera endpoints. Keep those in step
   when adding a hotspot, keep-out or camera. Height 4.4 m Ibrāhīm (reported),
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

  /* No shadow pass: the House, its fittings and the precinct read by material,
     light and baked grounding, never by a flickering real-time shadow map. */
  renderer.shadowMap.enabled = false;

  /* ------------------------------ the valley and its one dawn. */
  var sky = ENGINE.sky(ctx, {
    zenith: 0x203a5c, horizon: 0xe7b47b, skyCurve: 0.42,
    stars: 0, moon: false,
    hemiSky: 0xa9bdd8, hemiGround: 0x3b2d22, hemi: 0.27,
    sunColor: 0xffdcb4, sun: 1.46, sunPos: [-35, 55, 150],
    shadows: false, shadowBounds: 58, shadowFar: 300,
    fillColor: 0x7d92b1, fill: 0.18, fillPos: [95, 55, -110],
    rimColor: 0xffd9b4, rim: 0.17, rimPos: [-150, 35, 20]
  });

  /* the maṭāf is dead level; the granite walls of the valley rise only far
     beyond the city, low and soft, so the House owns the frame */
  function heightAt(x, z) {
    var edge = Math.max(Math.abs(x) / 250, Math.abs(z) / 220);
    var flat = 1 - smoothN(edge, 0.58, 0.84);
    var h = (fbm(x * 0.05 + 1.3, z * 0.05 + 4.7, 2) - 0.5) * 0.42;
    var valley = smoothN(edge, 0.58, 1.06);
    var hills = fbm(x * 0.013 + 3.3, z * 0.013 + 1.7, 3);
    h += valley * (2.5 + 12 * hills * hills);
    h += smoothN(Math.hypot(x - 282, z + 14), 90, 230) * 12;
    h += smoothN(Math.hypot(x + 290, z - 30), 90, 244) * 9;
    h += smoothN(Math.abs(z) * 0.72 + Math.abs(x) * 0.42, 250, 460) * (4 + 8 * fbm(x * 0.016 + 5.1, z * 0.016 + 0.9, 2));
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
    t.anisotropy = Math.min(16, renderer.capabilities.getMaxAnisotropy ? renderer.capabilities.getMaxAnisotropy() : 4);
    if (!isBump) t.encoding = THREE.sRGBEncoding;
    t.__canvas = c;
    return t;
  }
  var TEXBIG = MOBILE ? 1024 : 2048;
  var TEXMID = MOBILE ? 512 : 1024;
  function seeded(seed) {
    var s = (seed >>> 0) || 1;
    return function () {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }
  function addGrain(g, w, h, count, seed, light, dark) {
    var rnd = seeded(seed);
    for (var i = 0; i < count; i++) {
      g.globalAlpha = 0.08 + rnd() * 0.18;
      g.fillStyle = rnd() > 0.52 ? light : dark;
      var s = 0.8 + rnd() * 2.4;
      g.fillRect(rnd() * w, rnd() * h, s, s);
    }
    g.globalAlpha = 1;
  }
  /* A colour map gives a matching roughness / metalness / bump set. Gold
     embroidery is detected by its warm saturation: it becomes polished metal
     and slightly raised; the silk stays matte and dark. */
  function deriveSurfaceMaps(src, w, h, style) {
    var tmp = document.createElement('canvas'); tmp.width = w; tmp.height = h;
    var tg = tmp.getContext('2d');
    tg.drawImage(src, 0, 0, w, h);
    var img = tg.getImageData(0, 0, w, h).data;
    var bumpC = document.createElement('canvas'); bumpC.width = w; bumpC.height = h;
    var roughC = document.createElement('canvas'); roughC.width = w; roughC.height = h;
    var metalC = document.createElement('canvas'); metalC.width = w; metalC.height = h;
    var bg = bumpC.getContext('2d'), rg = roughC.getContext('2d'), mg = metalC.getContext('2d');
    var bimg = bg.createImageData(w, h), rimg = rg.createImageData(w, h), mimg = mg.createImageData(w, h);
    var bd = bimg.data, rd = rimg.data, md = mimg.data, rnd = seeded(7331);
    for (var i = 0, j = 0; i < img.length; i += 4, j += 4) {
      var r = img[i], gg = img[i + 1], b = img[i + 2], a = img[i + 3];
      var lum = 0.299 * r + 0.587 * gg + 0.114 * b;
      var gold = style === 'black' && a > 40 && r > 72 && r > b * 1.34 && gg > b * 1.06 && (r - b) > 28;
      var n = rnd() * 255;
      var roughV, metalV, bumpV;
      if (gold) {
        roughV = 54 + n * 0.055; metalV = 232 + n * 0.07; bumpV = 145 + lum * 0.42 + n * 0.03;
      } else if (style === 'black') {
        roughV = 212 - lum * 0.28 + n * 0.035; metalV = 0; bumpV = 30 + lum * 0.55 + n * 0.16;
      } else {
        roughV = 224 + n * 0.04; metalV = 0; bumpV = 48 + lum * 0.42 + n * 0.14;
      }
      bumpV = Math.max(0, Math.min(255, bumpV));
      roughV = Math.max(0, Math.min(255, roughV));
      metalV = Math.max(0, Math.min(255, metalV));
      bd[j] = bd[j + 1] = bd[j + 2] = bumpV; bd[j + 3] = 255;
      rd[j] = rd[j + 1] = rd[j + 2] = roughV; rd[j + 3] = 255;
      md[j] = md[j + 1] = md[j + 2] = metalV; md[j + 3] = 255;
    }
    bg.putImageData(bimg, 0, 0); rg.putImageData(rimg, 0, 0); mg.putImageData(mimg, 0, 0);
    function mapOf(canvas) {
      var t = new THREE.CanvasTexture(canvas);
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.anisotropy = Math.min(16, renderer.capabilities.getMaxAnisotropy ? renderer.capabilities.getMaxAnisotropy() : 4);
      t.__canvas = canvas;
      return t;
    }
    return { bump: mapOf(bumpC), rough: mapOf(roughC), metal: mapOf(metalC) };
  }

  function roundedStone(g, x, y, w, h, rad, rnd) {
    var r = Math.max(0, rad);
    var c = [
      r * (0.6 + rnd() * 0.8), r * (0.6 + rnd() * 0.8),
      r * (0.6 + rnd() * 0.8), r * (0.6 + rnd() * 0.8)
    ];
    g.beginPath();
    g.moveTo(x + c[0], y);
    g.lineTo(x + w - c[1], y);
    g.quadraticCurveTo(x + w, y, x + w, y + c[1]);
    g.lineTo(x + w, y + h - c[2]);
    g.quadraticCurveTo(x + w, y + h, x + w - c[2], y + h);
    g.lineTo(x + c[3], y + h);
    g.quadraticCurveTo(x, y + h, x, y + h - c[3]);
    g.lineTo(x, y + c[0]);
    g.quadraticCurveTo(x, y, x + c[0], y);
    g.closePath();
  }
  function makeStone(style) {
    var size = TEXMID;
    var rows = style === 'alternating' ? 20 : style === 'dressed' ? 16 : style === 'field' ? 12 : 18;
    var seed = style === 'alternating' ? 7 : style === 'dressed' ? 13 : style === 'field' ? 41 : 29;
    var color = makeTex(size, size, function (g, w, h) {
      var rnd = seeded(seed);
      var rh = h / rows;
      var i, r, x, y;
      if (style === 'alternating') {
        /* Quraysh: alternating courses of stone and timber (KAA-005) */
        g.fillStyle = '#514536'; g.fillRect(0, 0, w, h);
        for (r = 0; r < rows; r++) {
          y = r * rh;
          if (r % 2 === 1) {
            /* a timber course: long seasoned beams, grain and pegs */
            var tg = g.createLinearGradient(0, y, 0, y + rh);
            tg.addColorStop(0, '#70502d'); tg.addColorStop(0.45, '#5b3f23'); tg.addColorStop(1, '#392614');
            g.fillStyle = tg; g.fillRect(0, y + 2, w, rh - 4);
            var bx = -60 + rnd() * 80;
            while (bx < w) {
              var bl = 150 + rnd() * 110;
              g.strokeStyle = 'rgba(24,14,6,0.55)'; g.lineWidth = 3;
              g.beginPath(); g.moveTo(bx + bl, y + 3); g.lineTo(bx + bl, y + rh - 3); g.stroke();
              g.strokeStyle = 'rgba(255,220,168,0.14)'; g.lineWidth = 1;
              g.beginPath(); g.moveTo(bx + bl + 2, y + 4); g.lineTo(bx + bl + 2, y + rh - 4); g.stroke();
              for (var gr = 0; gr < 5; gr++) {
                var gy = y + 7 + rnd() * (rh - 14);
                g.strokeStyle = 'rgba(' + (rnd() > 0.5 ? '26,15,7' : '150,111,63') + ',' + (0.10 + rnd() * 0.16) + ')';
                g.lineWidth = 0.8 + rnd() * 1.4;
                g.beginPath(); g.moveTo(bx + 5, gy);
                g.bezierCurveTo(bx + bl * 0.3, gy + (rnd() - 0.5) * 6, bx + bl * 0.7, gy + (rnd() - 0.5) * 6, bx + bl - 5, gy + (rnd() - 0.5) * 4);
                g.stroke();
              }
              if (rnd() > 0.72) {
                g.fillStyle = 'rgba(28,16,7,0.5)';
                g.beginPath(); g.ellipse(bx + bl * (0.3 + rnd() * 0.4), y + rh * (0.35 + rnd() * 0.3), 5 + rnd() * 5, 2.5 + rnd() * 2, rnd() * 1.5, 0, Math.PI * 2); g.fill();
              }
              bx += bl;
            }
            g.fillStyle = 'rgba(18,11,6,0.45)'; g.fillRect(0, y, w, 3); g.fillRect(0, y + rh - 3, w, 3);
            g.fillStyle = 'rgba(255,225,175,0.08)'; g.fillRect(0, y + 4, w, 2);
          } else {
            /* a stone course: varied blocks, chiselled light edge, pitting */
            x = -rnd() * 30 - 50;
            while (x < w) {
              var bw = 72 + rnd() * 78;
              var v = 112 + rnd() * 42;
              var warm = 18 + rnd() * 14;
              g.fillStyle = 'rgb(' + Math.round(v + warm) + ',' + Math.round(v + warm * 0.55) + ',' + Math.round(v - 6) + ')';
              roundedStone(g, x + 2, y + 2, bw - 4, rh - 4, 3, rnd); g.fill();
              g.fillStyle = 'rgba(255,236,203,0.14)'; g.fillRect(x + 4, y + 3, bw - 8, 2.2);
              g.fillStyle = 'rgba(35,25,14,0.22)'; g.fillRect(x + 4, y + rh - 5, bw - 8, 2.5);
              for (var p = 0; p < 5; p++) {
                g.fillStyle = 'rgba(' + (rnd() > 0.5 ? '54,40,22' : '205,183,146') + ',' + (0.04 + rnd() * 0.06) + ')';
                g.beginPath(); g.ellipse(x + 8 + rnd() * (bw - 16), y + 8 + rnd() * (rh - 16), 4 + rnd() * 14, 2 + rnd() * 5, rnd() * 3, 0, Math.PI * 2); g.fill();
              }
              if (rnd() > 0.54) {
                g.strokeStyle = 'rgba(28,21,13,0.30)'; g.lineWidth = 1;
                g.beginPath(); g.moveTo(x + bw * (0.25 + rnd() * 0.5), y + rh * 0.12);
                g.lineTo(x + bw * (0.2 + rnd() * 0.6), y + rh * (0.55 + rnd() * 0.3)); g.stroke();
              }
              x += bw;
            }
          }
        }
      } else if (style === 'field') {
        /* The reported founding wall. The sources give its height and its
           roofless form; they do not record a brick bond or a stone size.
           So this is deliberately nominal masonry — small, irregular
           fieldstones in rough courses, dressed corner quoins and a larger
           plinth course — not a measured reconstruction. */
        var frows = 20, frh = h / frows;
        g.fillStyle = '#4d4436'; g.fillRect(0, 0, w, h);
        for (var fr = 0; fr < frows; fr++) {
          var fy = fr * frh;
          var fx = -rnd() * frh;
          while (fx < w) {
            var fw = frh * (0.55 + rnd() * 0.85);
            if (rnd() > 0.90) fw *= 1.25;
            var fh = frh - 1.6 - rnd() * 2.2;
            var fy0 = fy + 0.7 + rnd() * 1.3;
            var fv = 108 + rnd() * 58;
            var fwarm = rnd();
            var frr = Math.round(fv + 12 + (fwarm > 0.82 ? 18 : 0));
            var fgg = Math.round(fv + 6 + (fwarm > 0.82 ? 7 : 0));
            var fbb = Math.round(fv - 16 - (fwarm > 0.82 ? 8 : 0));
            g.fillStyle = 'rgb(' + frr + ',' + fgg + ',' + fbb + ')';
            var fL = fx + 0.7 + rnd() * 1.4, fR = fx + fw - 0.7 - rnd() * 1.4;
            var jg = frh * 0.10;
            g.beginPath();
            g.moveTo(fL + jg * (0.7 + rnd()), fy0 + 0.5 + rnd() * 0.8);
            g.lineTo(fx + fw * (0.38 + rnd() * 0.16), fy0 + rnd() * 1.2);
            g.lineTo(fR - jg * (0.5 + rnd()), fy0 + 0.4 + rnd() * 1.0);
            g.lineTo(fR, fy0 + fh * (0.20 + rnd() * 0.12));
            g.lineTo(fR - rnd() * 1.6, fy0 + fh * (0.64 + rnd() * 0.1));
            g.lineTo(fL + jg * (0.5 + rnd()), fy0 + fh * 0.97 - rnd() * 1.1);
            g.lineTo(fx + fw * (0.38 + rnd() * 0.16), fy0 + fh);
            g.lineTo(fL + 1.0, fy0 + fh * (0.80 + rnd() * 0.08));
            g.lineTo(fL - 0.5, fy0 + fh * (0.32 + rnd() * 0.08));
            g.closePath(); g.fill();
            /* a chiselled top edge, shadowed foot and pitted face */
            g.strokeStyle = 'rgba(255,242,211,0.15)'; g.lineWidth = 1;
            g.beginPath(); g.moveTo(fL + jg, fy0 + 2); g.lineTo(fR - jg, fy0 + 2); g.stroke();
            g.strokeStyle = 'rgba(26,18,10,0.26)'; g.beginPath(); g.moveTo(fL + 1.5, fy0 + fh - 2.2); g.lineTo(fR - 1.5, fy0 + fh - 2.2); g.stroke();
            for (var fp = 0; fp < 5; fp++) {
              g.fillStyle = 'rgba(' + (rnd() > 0.52 ? '44,32,18' : '212,192,154') + ',' + (0.035 + rnd() * 0.065) + ')';
              g.beginPath(); g.ellipse(fx + 4 + rnd() * (fw - 8), fy0 + 4 + rnd() * (fh - 8), 2 + rnd() * 8, 1 + rnd() * 3.5, rnd() * 3, 0, Math.PI * 2); g.fill();
            }
            if (rnd() > 0.74) {
              g.strokeStyle = 'rgba(32,23,13,0.28)'; g.lineWidth = 0.9;
              g.beginPath(); g.moveTo(fx + fw * (0.3 + rnd() * 0.35), fy0 + fh * 0.14);
              g.lineTo(fx + fw * (0.22 + rnd() * 0.5), fy0 + fh * (0.46 + rnd() * 0.3)); g.stroke();
            }
            /* a small chinking pebble in some of the joints */
            if (fw > frh * 1.2 && rnd() > 0.55) {
              g.fillStyle = 'rgba(' + Math.round(fv + 28) + ',' + Math.round(fv + 20) + ',' + Math.round(fv - 4) + ',0.85)';
              g.beginPath(); g.ellipse(fx - 2.5, fy0 + fh * (0.3 + rnd() * 0.4), 2.4 + rnd() * 2.2, 1.8 + rnd() * 1.5, rnd() * 3, 0, Math.PI * 2); g.fill();
            }
            fx += fw + 1.5 + rnd() * 2.2;
          }
        }
        /* a base course of larger, squared foothold stones */
        var plinthH = h * 0.075, pgy = h - plinthH;
        g.fillStyle = 'rgba(53,44,32,0.9)'; g.fillRect(0, pgy - 2, w, plinthH + 2);
        var pCourses = 2, pch = plinthH / pCourses;
        for (var pr = 0; pr < pCourses; pr++) {
          var px0 = -(pr % 2) * w * 0.065 - rnd() * w * 0.02;
          while (px0 < w) {
            var pwid = w * (0.058 + rnd() * 0.07);
            var pv = 104 + rnd() * 42;
            g.fillStyle = 'rgb(' + Math.round(pv + 16) + ',' + Math.round(pv + 8) + ',' + Math.round(pv - 12) + ')';
            g.fillRect(px0 + 1.5, pgy + pr * pch + 1.5, pwid - 3, pch - 3);
            g.fillStyle = 'rgba(255,243,214,0.14)'; g.fillRect(px0 + 3, pgy + pr * pch + 2.5, pwid - 6, 2);
            g.fillStyle = 'rgba(27,19,11,0.28)'; g.fillRect(px0 + 3, pgy + (pr + 1) * pch - 4.5, pwid - 6, 2.2);
            for (var pp = 0; pp < 3; pp++) {
              g.fillStyle = 'rgba(' + (rnd() > 0.5 ? '50,38,22' : '206,187,150') + ',' + (0.04 + rnd() * 0.05) + ')';
              g.beginPath(); g.ellipse(px0 + 6 + rnd() * (pwid - 12), pgy + pr * pch + 7 + rnd() * (pch - 14), 5 + rnd() * 15, 2 + rnd() * 4, rnd() * 3, 0, Math.PI * 2); g.fill();
            }
            px0 += pwid;
          }
        }
        g.fillStyle = 'rgba(255,243,214,0.16)'; g.fillRect(0, pgy, w, 2);
        /* dressed corner quoins: alternating long and split stones, every
           two rubble courses, on both ends of the face */
        var qw = w * 0.060, qh = frh * 2;
        for (var qs = 0; qs < 2; qs++) {
          var qx = qs === 0 ? 0 : w - qw;
          for (var qr = 0; qr * qh < h; qr++) {
            var qy0 = qr * qh, qhh = Math.min(qh, h - qy0);
            var qv = 138 + rnd() * 34;
            g.fillStyle = 'rgb(' + Math.round(qv + 15) + ',' + Math.round(qv + 9) + ',' + Math.round(qv - 9) + ')';
            g.fillRect(qx + 1.5, qy0 + 1.2, qw - 3, qhh - 2.4);
            if (qr % 2 === 1) {
              g.fillStyle = 'rgba(43,34,23,0.65)';
              g.fillRect(qx + qw * 0.44, qy0 + 1.2, 1.8, qhh - 2.4);
            }
            g.fillStyle = 'rgba(255,248,227,0.20)';
            g.fillRect(qx + 3, qy0 + 2.4, qw - 6, 2.4);
            g.fillStyle = 'rgba(30,22,13,0.30)';
            g.fillRect(qx + 3, qy0 + qhh - 4.2, qw - 6, 2.4);
            g.strokeStyle = 'rgba(45,36,24,0.36)'; g.lineWidth = 1.5;
            g.strokeRect(qx + 0.8, qy0 + 0.5, qw - 1.6, qhh - 1);
            for (var qp = 0; qp < 2; qp++) {
              g.fillStyle = 'rgba(48,37,22,0.065)';
              g.beginPath(); g.ellipse(qx + qw * (0.2 + rnd() * 0.6), qy0 + qhh * (0.25 + rnd() * 0.5), 4 + rnd() * 8, 1.5 + rnd() * 3, rnd() * 3, 0, Math.PI * 2); g.fill();
            }
          }
        }
        /* soot and rain-mark runs down the face */
        for (var fs = 0; fs < 26; fs++) {
          var fsx = rnd() * w, fsy = rnd() * h * 0.45, fsl = h * (0.14 + rnd() * 0.36);
          var fg2 = g.createLinearGradient(0, fsy, 0, fsy + fsl);
          fg2.addColorStop(0, 'rgba(30,22,12,' + (0.08 + rnd() * 0.11) + ')');
          fg2.addColorStop(1, 'rgba(30,22,12,0)');
          g.fillStyle = fg2; g.fillRect(fsx, fsy, 3 + rnd() * 14, fsl);
        }
      } else if (style === 'dressed') {
        /* Ibn al-Zubayr / al-Hajjaj: dressed ashlar, larger blocks */
        g.fillStyle = '#3e362d'; g.fillRect(0, 0, w, h);
        for (r = 0; r < rows; r++) {
          var off = (r % 2) * 62 + rnd() * 12;
          var x2 = -off;
          while (x2 < w) {
            var bw2 = 104 + rnd() * 62;
            var v2 = 116 + rnd() * 36;
            g.fillStyle = 'rgb(' + Math.round(v2 + 20) + ',' + Math.round(v2 + 10) + ',' + Math.round(v2 - 8) + ')';
            roundedStone(g, x2 + 1.5, r * rh + 1.5, bw2 - 3, rh - 3, 2, rnd); g.fill();
            g.fillStyle = 'rgba(255,240,213,0.13)'; g.fillRect(x2 + 4, r * rh + 2.5, bw2 - 8, 2.4);
            g.fillStyle = 'rgba(30,21,12,0.25)'; g.fillRect(x2 + 4, r * rh + rh - 4, bw2 - 8, 2.4);
            /* chisel marks, crossing the face in short diagonal strokes */
            g.strokeStyle = 'rgba(' + (rnd() > 0.5 ? '230,212,180' : '50,38,22') + ',0.08)';
            g.lineWidth = 1;
            for (var cm = 0; cm < 3; cm++) {
              var cxx = x2 + 14 + rnd() * (bw2 - 32), cyy = r * rh + 10 + rnd() * (rh - 22);
              g.beginPath(); g.moveTo(cxx, cyy); g.lineTo(cxx + 12 + rnd() * 14, cyy - 5 - rnd() * 5); g.stroke();
            }
            for (var p2 = 0; p2 < 4; p2++) {
              g.fillStyle = 'rgba(' + (rnd() > 0.5 ? '48,35,20' : '204,186,152') + ',' + (0.04 + rnd() * 0.05) + ')';
              g.beginPath(); g.ellipse(x2 + 10 + rnd() * (bw2 - 20), r * rh + 8 + rnd() * (rh - 16), 5 + rnd() * 15, 2 + rnd() * 5, rnd() * 3, 0, Math.PI * 2); g.fill();
            }
            x2 += bw2;
          }
        }
      } else {
        /* al-Hajjaj onward: dark basalt with the Kaaba's signature coursing */
        g.fillStyle = '#14120f'; g.fillRect(0, 0, w, h);
        for (r = 0; r < rows; r++) {
          var off3 = (r % 2) * 54 + rnd() * 8;
          var x3 = -off3;
          while (x3 < w) {
            var bw3 = 88 + rnd() * 46;
            var v3 = 43 + rnd() * 29;
            g.fillStyle = 'rgb(' + Math.round(v3 + 9) + ',' + Math.round(v3 + 5) + ',' + Math.round(v3) + ')';
            roundedStone(g, x3 + 1.2, r * rh + 1.2, bw3 - 2.4, rh - 2.4, 1.6, rnd); g.fill();
            g.fillStyle = 'rgba(206,193,166,0.075)'; g.fillRect(x3 + 3, r * rh + 2.2, bw3 - 6, 1.8);
            g.fillStyle = 'rgba(0,0,0,0.34)'; g.fillRect(x3 + 3, r * rh + rh - 3.8, bw3 - 6, 2.2);
            if (rnd() > 0.48) {
              g.strokeStyle = 'rgba(' + (rnd() > 0.5 ? '196,178,143' : '10,9,8') + ',0.11)';
              g.lineWidth = 0.9 + rnd() * 1.2;
              g.beginPath(); g.moveTo(x3 + 6, r * rh + rh * (0.25 + rnd() * 0.5));
              g.bezierCurveTo(x3 + bw3 * 0.3, r * rh + rh * rnd(), x3 + bw3 * 0.7, r * rh + rh * rnd(), x3 + bw3 - 3, r * rh + rh * (0.2 + rnd() * 0.55)); g.stroke();
            }
            for (var p3 = 0; p3 < 5; p3++) {
              g.fillStyle = 'rgba(' + (rnd() > 0.5 ? '104,88,64' : '12,11,9') + ',' + (0.10 + rnd() * 0.12) + ')';
              g.beginPath(); g.ellipse(x3 + 6 + rnd() * (bw3 - 12), r * rh + 5 + rnd() * (rh - 10), 2 + rnd() * 10, 1 + rnd() * 4, rnd() * 3, 0, Math.PI * 2); g.fill();
            }
            x3 += bw3;
          }
        }
        /* the taklil crown course: a narrow, slightly lighter band near the top */
        for (var tc = 0; tc < w; tc += 38) {
          g.fillStyle = 'rgba(154,132,94,' + (0.10 + rnd() * 0.14) + ')';
          g.fillRect(tc + 3, rh * 1.06, 34, rh * 0.48);
        }
        g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(0, rh * 0.04, w, rh * 0.8);
      }
      /* shared weathering: rain streaks, dust at the foot, soft larger stains */
      for (i = 0; i < 22; i++) {
        var sx = rnd() * w, sy = rnd() * h * 0.6, sh = h * (0.12 + rnd() * 0.4);
        var lg = g.createLinearGradient(0, sy, 0, sy + sh);
        lg.addColorStop(0, 'rgba(30,22,12,' + (0.10 + rnd() * 0.12) + ')');
        lg.addColorStop(1, 'rgba(30,22,12,0)');
        g.fillStyle = lg; g.fillRect(sx, sy, 4 + rnd() * 22, sh);
      }
      var dust = g.createLinearGradient(0, h - 110, 0, h);
      dust.addColorStop(0, 'rgba(64,47,27,0)'); dust.addColorStop(1, 'rgba(64,47,27,0.30)');
      g.fillStyle = dust; g.fillRect(0, h - 110, w, 110);
      addGrain(g, w, h, 3600, seed + 101, '239,229,210', '20,15,9');
    });
    var maps = deriveSurfaceMaps(color.__canvas, Math.min(512, size), Math.min(512, size), 'pale');
    return { color: color, bump: maps.bump };
  }
  var STONE = { alternating: makeStone('alternating'), dressed: makeStone('dressed'), basalt: makeStone('basalt'), field: makeStone('field') };

  /* near-white ashlar detail laid over the vertex-coloured precinct stone:
     a world-projected map (see bakeStone) that gives the arcades real joints,
     mottling and a shallow carved grain. */
  var STONE_DETAIL = (function () {
    var map = makeTex(TEXMID, TEXMID, function (g, w, h) {
      var rnd = seeded(5150), rows = 4, rh = h / rows, cols = 2, cw = w / cols;
      g.fillStyle = '#e8e1d3'; g.fillRect(0, 0, w, h);
      for (var r = 0; r < rows; r++) {
        var odd = r % 2, off = odd ? cw * 0.5 : 0;
        for (var c = -1; c <= cols; c++) {
          var bx = c * cw + off, by = r * rh;
          var tone = 233 + rnd() * 14;
          g.fillStyle = 'rgb(' + Math.round(tone + 4) + ',' + Math.round(tone) + ',' + Math.round(tone - 10) + ')';
          g.fillRect(bx + 1.5, by + 1.5, cw - 3, rh - 3);
          for (var k = 0; k < 3; k++) {
            g.fillStyle = 'rgba(' + (rnd() > 0.5 ? '255,250,235' : '112,99,78') + ',' + (0.02 + rnd() * 0.05) + ')';
            g.beginPath(); g.ellipse(bx + 8 + rnd() * (cw - 16), by + 5 + rnd() * (rh - 10), 8 + rnd() * 20, 2 + rnd() * 5, rnd() * 3, 0, Math.PI * 2); g.fill();
          }
          g.strokeStyle = 'rgba(255,251,241,0.18)'; g.lineWidth = 1.2;
          g.beginPath(); g.moveTo(bx + 3, by + 2.5); g.lineTo(bx + cw - 3, by + 2.5); g.stroke();
          g.strokeStyle = 'rgba(90,76,57,0.14)'; g.lineWidth = 1.5;
          g.beginPath(); g.moveTo(bx + 3, by + rh - 2.5); g.lineTo(bx + cw - 3, by + rh - 2.5); g.stroke();
          g.strokeStyle = 'rgba(96,82,62,0.24)'; g.lineWidth = 1.6;
          g.strokeRect(bx + 0.2, by + 0.2, cw - 0.4, rh - 0.4);
        }
      }
      /* mottled soot and rain-stain clouds */
      for (var m = 0; m < 30; m++) {
        var mx = rnd() * w, my = rnd() * h, mr = w * (0.03 + rnd() * 0.12);
        var mg = g.createRadialGradient(mx, my, 0, mx, my, mr);
        mg.addColorStop(0, rnd() > 0.52 ? 'rgba(250,244,228,0.17)' : 'rgba(110,96,74,0.07)');
        mg.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = mg; g.fillRect(mx - mr, my - mr, mr * 2, mr * 2);
      }
      addGrain(g, w, h, 5600, 883, '247,241,228', '77,66,51');
    });
    var maps = deriveSurfaceMaps(map.__canvas, Math.min(512, TEXMID), Math.min(512, TEXMID), 'cloth');
    return { map: map, bump: maps.bump };
  })();

  /* the covering: undyed woven linen, dyed crimson, deep green, and the
     black silk with its gold belt (ḥizām), medallions and a hanging door
     curtain (sitara). No script is invented: the ornament is geometry —
     lozenges, roundels, cartouches — drawn with care so the cloth reads as
     heavy woven silk, not flat colour. */
  /* ---- gold embroidery vocabulary. Geometry only: no letter or verse is
     invented or imitated. The motifs are rosettes, eight-point stars and
     cut-corner cartouches, drawn to read as dense metal thread on black silk. */
  function ornRosette(g, cx, cy, r, gold, hi) {
    g.save(); g.translate(cx, cy);
    g.strokeStyle = gold; g.lineWidth = Math.max(1, r * 0.08);
    g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = hi; g.lineWidth = Math.max(0.7, r * 0.035);
    g.beginPath(); g.arc(0, 0, r * 0.83, 0, Math.PI * 2); g.stroke();
    for (var k = 0; k < 8; k++) {
      g.save(); g.rotate(k * Math.PI / 4);
      g.fillStyle = 'rgba(196,151,60,0.20)';
      g.beginPath(); g.ellipse(r * 0.55, 0, r * 0.34, r * 0.14, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = gold; g.lineWidth = Math.max(0.9, r * 0.055);
      g.beginPath(); g.ellipse(r * 0.55, 0, r * 0.34, r * 0.14, 0, 0, Math.PI * 2); g.stroke();
      g.restore();
    }
    g.fillStyle = hi; g.beginPath(); g.arc(0, 0, r * 0.22, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#7c5b1c'; g.beginPath(); g.arc(0, 0, r * 0.09, 0, Math.PI * 2); g.fill();
    g.restore();
  }
  function ornStar(g, cx, cy, r, gold, hi) {
    g.save(); g.translate(cx, cy);
    for (var k = 0; k < 2; k++) {
      g.save(); g.rotate(k * Math.PI / 4);
      g.strokeStyle = gold; g.lineWidth = Math.max(1.1, r * 0.065);
      g.strokeRect(-r, -r, r * 2, r * 2);
      g.strokeStyle = hi; g.lineWidth = Math.max(0.6, r * 0.025);
      g.strokeRect(-r * 0.84, -r * 0.84, r * 1.68, r * 1.68);
      g.restore();
    }
    g.fillStyle = 'rgba(4,5,7,0.7)'; g.beginPath(); g.arc(0, 0, r * 0.42, 0, Math.PI * 2); g.fill();
    g.strokeStyle = hi; g.lineWidth = Math.max(0.9, r * 0.05); g.beginPath(); g.arc(0, 0, r * 0.42, 0, Math.PI * 2); g.stroke();
    g.fillStyle = gold; g.beginPath(); g.arc(0, 0, r * 0.15, 0, Math.PI * 2); g.fill();
    g.restore();
  }
  function ornCartouche(g, cx, cy, cw, ch, kind, gold, hi) {
    var x = cx - cw / 2, y = cy - ch / 2, k = ch * 0.24;
    function outline() {
      g.beginPath();
      g.moveTo(x + k, y); g.lineTo(x + cw - k, y); g.lineTo(x + cw, y + k);
      g.lineTo(x + cw, y + ch - k); g.lineTo(x + cw - k, y + ch); g.lineTo(x + k, y + ch);
      g.lineTo(x, y + ch - k); g.lineTo(x, y + k); g.closePath();
    }
    outline();
    g.save(); g.clip();
    var fg = g.createLinearGradient(0, y, 0, y + ch);
    fg.addColorStop(0, '#6a4d18'); fg.addColorStop(0.16, '#b68d37'); fg.addColorStop(0.48, '#e7c66e');
    fg.addColorStop(0.76, '#c1973b'); fg.addColorStop(1, '#6a4c17');
    g.fillStyle = fg; g.fillRect(x, y, cw, ch);
    /* fine dark mesh behind the medallion, as chased metal */
    g.strokeStyle = 'rgba(42,28,8,0.26)'; g.lineWidth = Math.max(0.7, ch * 0.015);
    for (var mx = x - ch; mx < x + cw + ch; mx += ch * 0.20) {
      g.beginPath(); g.moveTo(mx, y + ch); g.lineTo(mx + ch, y); g.stroke();
      g.beginPath(); g.moveTo(mx + ch, y + ch); g.lineTo(mx, y); g.stroke();
    }
    g.restore();
    outline();
    g.strokeStyle = '#3f2c0e'; g.lineWidth = Math.max(2.4, ch * 0.085); g.stroke();
    g.strokeStyle = gold; g.lineWidth = Math.max(1.7, ch * 0.055); g.stroke();
    g.strokeStyle = hi; g.lineWidth = Math.max(0.7, ch * 0.02); g.stroke();
    /* dark centre field carrying the rosette or star */
    var r = Math.min(ch * 0.31, cw * 0.17);
    g.fillStyle = 'rgba(4,5,7,0.88)'; g.beginPath(); g.arc(cx, cy, r * 1.36, 0, Math.PI * 2); g.fill();
    g.strokeStyle = hi; g.lineWidth = Math.max(1, ch * 0.028); g.beginPath(); g.arc(cx, cy, r * 1.36, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = gold; g.lineWidth = Math.max(1.6, ch * 0.045); g.beginPath(); g.arc(cx, cy, r * 1.52, 0, Math.PI * 2); g.stroke();
    if (kind % 2 === 0) ornRosette(g, cx, cy, r, gold, hi); else ornStar(g, cx, cy, r * 1.10, gold, hi);
    g.strokeStyle = 'rgba(63,44,14,0.7)'; g.lineWidth = Math.max(0.9, ch * 0.024);
    for (var s = -1; s <= 1; s += 2) {
      g.beginPath();
      g.moveTo(cx + s * cw * 0.28, cy);
      g.quadraticCurveTo(cx + s * cw * 0.34, cy - ch * 0.14, cx + s * cw * 0.40, cy);
      g.quadraticCurveTo(cx + s * cw * 0.34, cy + ch * 0.14, cx + s * cw * 0.28, cy);
      g.stroke();
      g.fillStyle = '#3d2b0d'; g.beginPath(); g.arc(cx + s * cw * 0.305, cy, Math.max(1.4, ch * 0.03), 0, Math.PI * 2); g.fill();
    }
  }
  function ornMedallion(g, cx, cy, r, gold, hi) {
    g.save(); g.translate(cx, cy);
    /* dark rim, then a gold field with a dark interlaced rosette */
    g.fillStyle = 'rgba(30,20,6,0.9)'; g.beginPath(); g.arc(0, 0, r * 1.10, 0, Math.PI * 2); g.fill();
    var gr = g.createRadialGradient(-r * 0.32, -r * 0.36, r * 0.08, 0, 0, r * 1.02);
    gr.addColorStop(0, '#f4dc93'); gr.addColorStop(0.35, '#d4ab4c'); gr.addColorStop(0.74, '#a67e2d'); gr.addColorStop(1, '#654814');
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(38,26,9,0.8)'; g.lineWidth = Math.max(1.6, r * 0.10); g.beginPath(); g.arc(0, 0, r * 0.93, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = 'rgba(246,220,147,0.6)'; g.lineWidth = Math.max(0.7, r * 0.035); g.beginPath(); g.arc(0, 0, r * 0.82, 0, Math.PI * 2); g.stroke();
    /* eight dark interlaces cut into the gold */
    for (var k = 0; k < 8; k++) {
      g.save(); g.rotate(k * Math.PI / 4 + Math.PI / 8);
      g.fillStyle = 'rgba(28,19,7,0.78)';
      g.beginPath(); g.ellipse(r * 0.50, 0, r * 0.29, r * 0.105, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(255,232,170,0.62)'; g.lineWidth = Math.max(0.7, r * 0.03);
      g.beginPath(); g.ellipse(r * 0.50, 0, r * 0.29, r * 0.105, 0, 0, Math.PI * 2); g.stroke();
      g.restore();
    }
    g.fillStyle = 'rgba(25,17,6,0.9)'; g.beginPath(); g.arc(0, 0, r * 0.31, 0, Math.PI * 2); g.fill();
    g.strokeStyle = hi; g.lineWidth = Math.max(1, r * 0.055); g.beginPath(); g.arc(0, 0, r * 0.31, 0, Math.PI * 2); g.stroke();
    g.fillStyle = hi; g.beginPath(); g.arc(0, 0, r * 0.11, 0, Math.PI * 2); g.fill();
    g.restore();
  }
  function drawHizam(g, w, h, top, bh) {
    var gold = '#bb9137', hi = '#e9c975', lo = '#74551a';
    var cells = 8, cw = w / cells;
    /* Intentional alt to the real calligraphy: geometry only. No letter,
       no Arabic glyph and no Qur'anic text is drawn or approximated here. */
    /* the heavy belt: gold rules on a black silk field */
    g.fillStyle = '#030406'; g.fillRect(0, top, w, bh);
    var band = bh * 0.078;
    g.fillStyle = lo; g.fillRect(0, top, w, band);
    g.fillStyle = gold; g.fillRect(0, top + band * 0.22, w, band * 0.58);
    g.fillStyle = hi; g.fillRect(0, top + band * 0.38, w, band * 0.16);
    g.fillStyle = lo; g.fillRect(0, top + bh - band, w, band);
    g.fillStyle = gold; g.fillRect(0, top + bh - band * 0.80, w, band * 0.58);
    g.fillStyle = hi; g.fillRect(0, top + bh - band * 0.54, w, band * 0.16);
    /* fine highlight and shadow rules just inside the borders */
    g.fillStyle = 'rgba(233,201,117,0.45)'; g.fillRect(0, top + band + 3, w, Math.max(1, bh * 0.008));
    g.fillStyle = 'rgba(233,201,117,0.30)'; g.fillRect(0, top + bh - band - 4 - bh * 0.008, w, Math.max(1, bh * 0.008));
    /* a running scroll under the top rule and above the bottom rule */
    g.strokeStyle = 'rgba(187,145,55,0.58)'; g.lineWidth = Math.max(1.1, bh * 0.014);
    for (var s = 0; s < cells * 2; s++) {
      var sx = s * (w / (cells * 2)) + w / (cells * 4);
      g.beginPath(); g.moveTo(sx - cw * 0.16, top + band + bh * 0.07);
      g.quadraticCurveTo(sx - cw * 0.06, top + band + bh * 0.025, sx + cw * 0.04, top + band + bh * 0.07);
      g.quadraticCurveTo(sx + cw * 0.12, top + band + bh * 0.115, sx + cw * 0.20, top + band + bh * 0.07);
      g.stroke();
      g.beginPath(); g.moveTo(sx - cw * 0.16, top + bh - band - bh * 0.07);
      g.quadraticCurveTo(sx - cw * 0.06, top + bh - band - bh * 0.025, sx + cw * 0.04, top + bh - band - bh * 0.07);
      g.quadraticCurveTo(sx + cw * 0.12, top + bh - band - bh * 0.115, sx + cw * 0.20, top + bh - band - bh * 0.07);
      g.stroke();
    }
    for (var i = 0; i < cells; i++) {
      var cx = (i + 0.5) * cw;
      ornCartouche(g, cx, top + bh * 0.5, cw * 0.82, bh * 0.68, i, gold, hi);
      /* a slim divided column at the cell boundary */
      var dx = i * cw;
      g.strokeStyle = 'rgba(187,145,55,0.6)'; g.lineWidth = Math.max(1, bh * 0.018);
      g.beginPath(); g.moveTo(dx, top + band + bh * 0.035); g.lineTo(dx, top + bh - band - bh * 0.035); g.stroke();
      g.fillStyle = hi;
      g.beginPath(); g.moveTo(dx, top + bh * 0.30); g.lineTo(dx + cw * 0.045, top + bh * 0.5); g.lineTo(dx, top + bh * 0.70); g.lineTo(dx - cw * 0.045, top + bh * 0.5); g.closePath(); g.fill();
      g.fillStyle = '#050608';
      g.beginPath(); g.moveTo(dx, top + bh * 0.40); g.lineTo(dx + cw * 0.020, top + bh * 0.5); g.lineTo(dx, top + bh * 0.60); g.lineTo(dx - cw * 0.020, top + bh * 0.5); g.closePath(); g.fill();
    }
  }
  function drawMedallions(g, w, h, y, r) {
    var gold = '#b78d36', hi = '#e8c873', cells = 8, cw = w / cells;
    for (var i = 0; i < cells; i++) {
      ornMedallion(g, (i + 0.5) * cw, y, r, gold, hi);
      /* small gold flankers */
      g.fillStyle = 'rgba(187,145,55,0.75)';
      for (var s = -1; s <= 1; s += 2) {
        var fx = (i + 0.5) * cw + s * cw * 0.42;
        g.beginPath(); g.moveTo(fx, y - r * 0.15); g.lineTo(fx + r * 0.14, y); g.lineTo(fx, y + r * 0.15); g.lineTo(fx - r * 0.14, y); g.closePath(); g.fill();
      }
    }
  }
  function makeKiswah(style) {
    var black = style === 'black';
    var pal = black
      ? { base: '#040506', hi: '#0a0c0f', lo: '#010102', thread: 'rgba(186,196,214,0.020)' }
      : { base: '#b4a789', hi: '#c0b497', lo: '#8e8166', thread: 'rgba(255,248,230,0.06)' };
    var size = black ? TEXBIG : TEXMID;
    var map = makeTex(size, size, function (g, w, h) {
      var rnd = seeded(black ? 811 : 823);
      g.fillStyle = pal.base; g.fillRect(0, 0, w, h);
      /* black silk: a long soft sheen down the panel and broad tension folds */
      var gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, pal.hi); gr.addColorStop(0.24, pal.base); gr.addColorStop(0.72, pal.base); gr.addColorStop(1, pal.lo);
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      for (var fx = 0; fx < w; fx += w / 16) {
        var fold = g.createLinearGradient(fx, 0, fx + w / 16, 0);
        fold.addColorStop(0, 'rgba(0,0,0,0.035)');
        fold.addColorStop(0.34, 'rgba(255,255,255,0.020)');
        fold.addColorStop(0.56, 'rgba(255,255,255,0.005)');
        fold.addColorStop(0.82, 'rgba(0,0,0,0.035)');
        fold.addColorStop(1, 'rgba(0,0,0,0.055)');
        g.fillStyle = fold; g.fillRect(fx, 0, w / 16, h);
      }
      /* panel seams: twelve lengths of cloth hand-stitched together, subtle */
      var panels = 9;
      for (var p = 0; p <= panels; p++) {
        var px = p * w / panels;
        g.fillStyle = 'rgba(0,0,0,0.11)'; g.fillRect(px - 0.8, 0, 1.6, h);
        g.fillStyle = 'rgba(255,255,255,0.014)'; g.fillRect(px + 1.2, 0, 0.8, h);
        for (var st = 0; st < 24; st++) {
          var sy = (st + 0.5) * h / 24;
          g.fillStyle = 'rgba(235,226,206,0.065)';
          g.fillRect(px - 3, sy - 1, 2.2, 1.6);
        }
      }
      /* woven damask: a faint diagonal twill, never a printed pattern */
      g.lineWidth = 1;
      for (var y = -h; y < h; y += 8) {
        g.strokeStyle = pal.thread;
        g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + w * 0.5); g.stroke();
        g.beginPath(); g.moveTo(0, y + 4); g.lineTo(w, y + 4 + w * 0.5); g.stroke();
      }
      for (var tx = 0; tx < w; tx += 5) {
        g.strokeStyle = black ? 'rgba(0,0,0,0.10)' : 'rgba(90,72,44,0.08)';
        g.beginPath(); g.moveTo(tx, 0); g.lineTo(tx, h); g.stroke();
      }
      /* soft cross-folds: a few broad diagonal creases near the lower cloth */
      for (var c = 0; c < 5; c++) {
        var cx0 = rnd() * w, cy0 = h * (0.52 + rnd() * 0.34), cwv = w * (0.18 + rnd() * 0.3), chv = h * 0.02;
        g.save(); g.translate(cx0, cy0); g.rotate((rnd() - 0.5) * 0.16);
        var cg = g.createLinearGradient(0, -chv, 0, chv);
        cg.addColorStop(0, 'rgba(0,0,0,0)'); cg.addColorStop(0.5, 'rgba(0,0,0,0.16)'); cg.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = cg; g.fillRect(-cwv / 2, -chv, cwv, chv * 2); g.restore();
      }
      if (!black) {
        /* the undyed early cover: woven bands and a plain border */
        g.fillStyle = 'rgba(94,74,43,0.30)';
        for (var sy2 = h * 0.07; sy2 < h * 0.16; sy2 += h * 0.017) g.fillRect(0, sy2, w, h * 0.004);
        g.fillStyle = '#8f7547'; g.fillRect(0, h * 0.275, w, h * 0.012);
        g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(0, h * 0.288, w, h * 0.004);
        g.fillStyle = '#d1ba7e'; g.fillRect(0, h * 0.266, w, h * 0.004);
        g.fillStyle = '#8f7547'; g.fillRect(0, h - h * 0.042, w, h * 0.012);
        g.fillStyle = 'rgba(0,0,0,0.24)'; g.fillRect(0, h - h * 0.030, w, h * 0.005);
        return;
      }
      /* the hizam (gold belt) and its roundels */
      var beltTop = h * 0.286, beltH = h * 0.090;
      drawHizam(g, w, h, beltTop, beltH);
      drawMedallions(g, w, h, h * 0.433, w * 0.023);
      /* small embroidered single rosettes below the main roundels */
      for (var rr = 0; rr < 8; rr++) {
        var rx = (rr + 0.5) * w / 8 + w * 0.004;
        g.fillStyle = 'rgba(187,145,55,0.62)';
        g.beginPath(); g.arc(rx, h * 0.486, w * 0.0075, 0, Math.PI * 2); g.fill();
      }
      /* subtle bottom hem and gold edge */
      g.fillStyle = 'rgba(0,0,0,0.34)'; g.fillRect(0, h - h * 0.020, w, h * 0.020);
      g.fillStyle = 'rgba(187,145,55,0.86)'; g.fillRect(0, h - h * 0.014, w, h * 0.0022);
      g.fillStyle = 'rgba(233,201,117,0.35)'; g.fillRect(0, h - h * 0.0132, w, h * 0.0008);
      addGrain(g, w, h, black ? 5200 : 3000, 97, '235,226,210', '8,9,11');
    });
    var maps = deriveSurfaceMaps(map.__canvas, TEXMID, TEXMID, black ? 'black' : 'pale');
    return { map: map, bump: maps.bump, rough: maps.rough, metal: maps.metal, base: pal.base };
  }
  var KISWAH = { pale: makeKiswah('pale'), black: makeKiswah('black') };

  function makeTopTex(base, line, fold, hem) {
    var map = makeTex(TEXMID, TEXMID, function (g, w, h) {
      var rnd = seeded(551);
      g.fillStyle = base; g.fillRect(0, 0, w, h);
      var gr = g.createLinearGradient(0, 0, w, h);
      gr.addColorStop(0, 'rgba(255,255,255,0.08)'); gr.addColorStop(0.5, 'rgba(0,0,0,0.05)'); gr.addColorStop(1, 'rgba(0,0,0,0.22)');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      /* broad tension folds across the roof cloth */
      for (var f = 0; f < 8; f++) {
        var fy = f * h / 8;
        var fg = g.createLinearGradient(0, fy, 0, fy + h / 8);
        fg.addColorStop(0, 'rgba(0,0,0,0.13)'); fg.addColorStop(0.35, 'rgba(255,255,255,0.035)');
        fg.addColorStop(0.75, 'rgba(0,0,0,0.10)'); fg.addColorStop(1, 'rgba(0,0,0,0.19)');
        g.fillStyle = fg; g.fillRect(0, fy, w, h / 8);
      }
      /* the roof is laid in long stitched panels */
      g.strokeStyle = line; g.lineWidth = 2.2;
      for (var i = 0; i < 17; i++) { g.beginPath(); g.moveTo(0, i * h / 16 + h / 32); g.lineTo(w, i * h / 16 + h / 32); g.stroke(); }
      g.strokeStyle = fold; g.lineWidth = 1.8;
      for (var x = 0; x < w; x += w / 18) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
      g.strokeStyle = 'rgba(0,0,0,0.36)'; g.lineWidth = 4.5;
      for (var p = 0; p < w; p += w / 6) { g.beginPath(); g.moveTo(p, 0); g.lineTo(p, h); g.stroke(); }
      g.strokeStyle = hem; g.lineWidth = 9; g.strokeRect(12, 12, w - 24, h - 24);
      g.strokeStyle = 'rgba(0,0,0,0.32)'; g.lineWidth = 3; g.strokeRect(25, 25, w - 50, h - 50);
      addGrain(g, w, h, 2600, 43, '236,228,211', '7,8,10');
    });
    var maps = deriveSurfaceMaps(map.__canvas, 512, 512, 'cloth');
    return { map: map, bump: maps.bump, rough: maps.rough };
  }
  var TOP_TEX = {
    pale: makeTopTex('#a79878', 'rgba(70,55,31,0.35)', 'rgba(70,55,31,0.22)', 'rgba(124,98,50,0.45)'),
    black: makeTopTex('#040506', 'rgba(0,0,0,0.66)', 'rgba(0,0,0,0.5)', 'rgba(0,0,0,0.55)')
  };

  /* the sitara: a gold-embroidered black silk curtain hung over the door.
     Its lower edge is split into the pointed opening that shows the door. */
  var SITARA = (function () {
    var w = MOBILE ? 512 : 1024, h = w * 2;
    var gold = '#b9913a', hi = '#ebce78', lo = '#765619';
    var map = makeTex(w, h, function (g, w, h) {
      var rnd = seeded(651);
      g.fillStyle = '#050608'; g.fillRect(0, 0, w, h);
      var baseGr = g.createLinearGradient(0, 0, 0, h);
      baseGr.addColorStop(0, '#0d0f13'); baseGr.addColorStop(0.35, '#07080a'); baseGr.addColorStop(1, '#030304');
      g.fillStyle = baseGr; g.fillRect(0, 0, w, h);
      for (var fx = 0; fx < w; fx += w / 9) {
        var fg = g.createLinearGradient(fx, 0, fx + w / 9, 0);
        fg.addColorStop(0, 'rgba(0,0,0,0.16)'); fg.addColorStop(0.38, 'rgba(255,255,255,0.055)');
        fg.addColorStop(0.65, 'rgba(0,0,0,0.06)'); fg.addColorStop(1, 'rgba(0,0,0,0.17)');
        g.fillStyle = fg; g.fillRect(fx, 0, w / 9, h);
      }
      /* outer and inner gold borders */
      g.strokeStyle = lo; g.lineWidth = w * 0.036; g.strokeRect(w * 0.036, w * 0.036, w - w * 0.072, h - w * 0.072);
      g.strokeStyle = gold; g.lineWidth = w * 0.021; g.strokeRect(w * 0.036, w * 0.036, w - w * 0.072, h - w * 0.072);
      g.strokeStyle = hi; g.lineWidth = Math.max(1.5, w * 0.007); g.strokeRect(w * 0.036, w * 0.036, w - w * 0.072, h - w * 0.072);
      g.strokeStyle = 'rgba(185,145,58,0.6)'; g.lineWidth = Math.max(1.2, w * 0.006); g.strokeRect(w * 0.092, w * 0.092, w - w * 0.184, h - w * 0.184);
      /* the pointed arch header */
      var ax0 = w * 0.20, ax1 = w * 0.80, ay0 = h * 0.060, ay1 = h * 0.265;
      g.save();
      g.beginPath();
      g.moveTo(ax0, ay1); g.lineTo(ax0, h * 0.145);
      g.quadraticCurveTo(ax0, h * 0.085, w * 0.5, ay0);
      g.quadraticCurveTo(ax1, h * 0.085, ax1, h * 0.145);
      g.lineTo(ax1, ay1); g.closePath();
      g.fillStyle = 'rgba(3,4,6,0.65)'; g.fill();
      g.strokeStyle = gold; g.lineWidth = w * 0.014; g.stroke();
      g.strokeStyle = hi; g.lineWidth = Math.max(1.2, w * 0.005); g.stroke();
      g.restore();
      ornRosette(g, w * 0.5, h * 0.145, w * 0.105, gold, hi);
      /* small flanking leaves inside the arch */
      for (var s = -1; s <= 1; s += 2) {
        g.strokeStyle = 'rgba(185,145,58,0.72)'; g.lineWidth = w * 0.007;
        g.beginPath(); g.moveTo(w * 0.5 + s * w * 0.17, h * 0.168);
        g.quadraticCurveTo(w * 0.5 + s * w * 0.23, h * 0.12, w * 0.5 + s * w * 0.28, h * 0.16);
        g.stroke();
        g.fillStyle = hi; g.beginPath(); g.arc(w * 0.5 + s * w * 0.215, h * 0.153, w * 0.015, 0, Math.PI * 2); g.fill();
      }
      /* vertical side bands with repeated diamonds */
      for (var side = 0; side < 2; side++) {
        var sx = side ? w * 0.885 : w * 0.115;
        g.strokeStyle = 'rgba(185,145,58,0.45)'; g.lineWidth = Math.max(1, w * 0.005);
        g.beginPath(); g.moveTo(sx, h * 0.30); g.lineTo(sx, h * 0.76); g.stroke();
        for (var y2 = h * 0.32; y2 < h * 0.75; y2 += h * 0.032) {
          g.fillStyle = 'rgba(185,145,58,0.7)';
          g.beginPath(); g.moveTo(sx, y2 - w * 0.012); g.lineTo(sx + w * 0.012, y2); g.lineTo(sx, y2 + w * 0.012); g.lineTo(sx - w * 0.012, y2); g.closePath(); g.fill();
          g.fillStyle = '#050608'; g.beginPath(); g.arc(sx, y2, w * 0.0035, 0, Math.PI * 2); g.fill();
        }
      }
      /* cartouches down the body, alternating rosette and star */
      for (var i = 0; i < 6; i++) {
        var cy = h * 0.335 + i * h * 0.072;
        ornCartouche(g, w * 0.5, cy, w * 0.61, h * 0.049, i, gold, hi);
        g.fillStyle = 'rgba(185,145,58,0.7)';
        var by = cy + h * 0.038;
        g.beginPath(); g.moveTo(w * 0.5, by - w * 0.009); g.lineTo(w * 0.5 + w * 0.009, by); g.lineTo(w * 0.5, by + w * 0.009); g.lineTo(w * 0.5 - w * 0.009, by); g.closePath(); g.fill();
      }
      /* the hanging border: a gold band, then a row of tassel rings */
      var hb = h * 0.800;
      g.fillStyle = lo; g.fillRect(w * 0.10, hb, w * 0.80, h * 0.010);
      g.fillStyle = gold; g.fillRect(w * 0.10, hb + h * 0.002, w * 0.80, h * 0.005);
      for (var tx = w * 0.13; tx < w * 0.88; tx += w * 0.060) {
        g.fillStyle = gold; g.beginPath(); g.arc(tx, hb + h * 0.028, w * 0.015, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#050608'; g.beginPath(); g.arc(tx, hb + h * 0.028, w * 0.007, 0, Math.PI * 2); g.fill();
        g.fillStyle = hi; g.fillRect(tx - w * 0.003, hb + h * 0.040, w * 0.006, h * 0.020);
      }
      g.strokeStyle = 'rgba(0,0,0,0.5)'; g.lineWidth = 1.5;
      for (var yy = 0; yy < h; yy += 26) { g.beginPath(); g.moveTo(0, yy); g.lineTo(w, yy); g.stroke(); }
      /* the pointed split at the bottom centre: the cloth parts over the door */
      g.save();
      g.globalCompositeOperation = 'destination-out';
      g.beginPath(); g.moveTo(w * 0.5 - w * 0.20, h); g.lineTo(w * 0.5, h * 0.845); g.lineTo(w * 0.5 + w * 0.20, h); g.closePath(); g.fill();
      g.restore();
      g.strokeStyle = gold; g.lineWidth = w * 0.020; g.lineJoin = 'miter';
      g.beginPath(); g.moveTo(w * 0.5 - w * 0.20, h); g.lineTo(w * 0.5, h * 0.845); g.lineTo(w * 0.5 + w * 0.20, h); g.stroke();
      g.strokeStyle = hi; g.lineWidth = Math.max(1.2, w * 0.006);
      g.beginPath(); g.moveTo(w * 0.5 - w * 0.18, h); g.lineTo(w * 0.5, h * 0.862); g.lineTo(w * 0.5 + w * 0.18, h); g.stroke();
      addGrain(g, w, h, 4600, 113, '235,226,210', '8,9,11');
    });
    var maps = deriveSurfaceMaps(map.__canvas, 512, 1024, 'black');
    return { map: map, bump: maps.bump, rough: maps.rough, metal: maps.metal };
  })();

  /* the modern mataf: polished white marble, concentric tawaf rings and
     radial joints. Painted rather than fetched: veins, clouds and slabs. */
  var MATAF_LATE = makeTex(TEXBIG, TEXBIG, function (g, w, h) {
    var rnd = seeded(672), cx = w / 2, cy = h / 2, i;
    g.fillStyle = '#c0b5a1'; g.fillRect(0, 0, w, h);
    var gl = g.createRadialGradient(cx, cy, 0, cx, cy, w * 0.5);
    gl.addColorStop(0, '#cbc0ac'); gl.addColorStop(0.55, '#c0b5a1'); gl.addColorStop(1, '#ada18c');
    g.fillStyle = gl; g.fillRect(0, 0, w, h);
    /* soft clouds in the stone */
    for (i = 0; i < 70; i++) {
      var px = rnd() * w, py = rnd() * h, pr = w * (0.03 + rnd() * 0.14);
      var cg = g.createRadialGradient(px, py, 0, px, py, pr);
      var warm = rnd() > 0.5;
      cg.addColorStop(0, warm ? 'rgba(238,231,218,0.22)' : 'rgba(154,146,131,0.13)');
      cg.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = cg; g.fillRect(px - pr, py - pr, pr * 2, pr * 2);
    }
    /* veins: long and branching, thin and low-contrast */
    for (i = 0; i < 90; i++) {
      var vx = rnd() * w, vy = rnd() * h, len = w * (0.15 + rnd() * 0.5), ang = rnd() * Math.PI * 2;
      g.strokeStyle = 'rgba(' + (112 + rnd() * 28) + ',' + (106 + rnd() * 24) + ',' + (94 + rnd() * 22) + ',' + (0.035 + rnd() * 0.08) + ')';
      g.lineWidth = 0.7 + rnd() * 2.6;
      g.beginPath(); g.moveTo(vx, vy);
      g.bezierCurveTo(vx + Math.cos(ang) * len * 0.35 + (rnd() - 0.5) * 70, vy + Math.sin(ang) * len * 0.35 + (rnd() - 0.5) * 70,
        vx + Math.cos(ang + 0.3) * len * 0.62, vy + Math.sin(ang + 0.3) * len * 0.62,
        vx + Math.cos(ang + (rnd() - 0.5) * 0.7) * len, vy + Math.sin(ang + (rnd() - 0.5) * 0.7) * len);
      g.stroke();
    }
    /* concentric tawaf rings: thin inlays, a heavier pair every few metres */
    var ringStep = w * 0.031;
    for (var r = ringStep * 1.55; r < w * 0.5; r += ringStep) {
      var idx = Math.round(r / ringStep);
      var heavy = idx % 5 === 0;
      g.strokeStyle = heavy ? 'rgba(88,78,62,0.60)' : 'rgba(99,89,72,0.34)';
      g.lineWidth = heavy ? Math.max(2.2, w * 0.0022) : Math.max(1.1, w * 0.0012);
      g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
      if (heavy) {
        g.strokeStyle = 'rgba(239,232,219,0.40)'; g.lineWidth = Math.max(1, w * 0.001);
        g.beginPath(); g.arc(cx, cy, r + w * 0.003, 0, Math.PI * 2); g.stroke();
      }
    }
    /* radial joints: fine, slightly irregular, never crossing the inner disc */
    for (var a = 0; a < Math.PI * 2; a += Math.PI / 72) {
      var jj = (Math.sin(a * 37.1) + 1) * 0.5;
      if (jj < 0.16) continue;
      g.strokeStyle = 'rgba(135,125,108,' + (0.07 + jj * 0.10) + ')';
      g.lineWidth = Math.max(1, w * 0.0009);
      g.beginPath(); g.moveTo(cx + Math.cos(a) * ringStep * 2.2, cy + Math.sin(a) * ringStep * 2.2);
      g.lineTo(cx + Math.cos(a) * w * 0.5, cy + Math.sin(a) * w * 0.5); g.stroke();
    }
    /* delicate inner mosaic border */
    g.strokeStyle = 'rgba(128,117,98,0.30)'; g.lineWidth = w * 0.003;
    g.beginPath(); g.arc(cx, cy, ringStep * 1.15, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = 'rgba(238,232,219,0.4)'; g.lineWidth = w * 0.0012;
    g.beginPath(); g.arc(cx, cy, ringStep * 1.23, 0, Math.PI * 2); g.stroke();
    addGrain(g, w, h, 13000, 311, '244,239,229', '106,94,75');
  });
  var MATAF_EARLY = makeTex(TEXMID, TEXMID, function (g, w, h) {
    var rnd = seeded(681), cx = w / 2, cy = h / 2, i;
    g.fillStyle = '#b69f79'; g.fillRect(0, 0, w, h);
    for (i = 0; i < 60; i++) {
      var sx = rnd() * w, sy = rnd() * h, sr = w * (0.03 + rnd() * 0.1);
      var sg = g.createRadialGradient(sx, sy, 0, sx, sy, sr);
      sg.addColorStop(0, 'rgba(' + (rnd() > 0.5 ? '208,187,151' : '120,102,74') + ',0.14)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = sg; g.fillRect(sx - sr, sy - sr, sr * 2, sr * 2);
    }
    for (i = 0; i < 9000; i++) {
      var v = 120 + ((i * 53) % 80);
      g.fillStyle = 'rgba(' + (v + 26) + ',' + (v + 12) + ',' + (v - 12) + ',' + (0.08 + ((i * 7) % 10) * 0.015) + ')';
      var ps = 1 + (i % 2);
      g.fillRect((i * 97) % w, (i * 59) % h, ps, ps);
    }
    g.strokeStyle = 'rgba(96,78,53,0.26)'; g.lineWidth = 2.2;
    for (var r = w * 0.07; r < w * 0.49; r += w * 0.052) {
      g.setLineDash([w * 0.018, w * 0.018]);
      g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
    }
    g.setLineDash([]);
  });
  var EARTH_TEX = makeTex(512, 512, function (g, w, h) {
    var rnd = seeded(693);
    g.fillStyle = '#8d7959'; g.fillRect(0, 0, w, h);
    for (var i = 0; i < 7000; i++) {
      g.fillStyle = 'rgba(' + (112 + rnd() * 60) + ',' + (92 + rnd() * 42) + ',' + (64 + rnd() * 30) + ',' + (0.10 + rnd() * 0.16) + ')';
      g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2.2, 1 + rnd() * 2.2);
    }
    g.strokeStyle = 'rgba(185,159,119,0.16)'; g.lineWidth = 2;
    for (var k = 0; k < 8; k++) {
      g.beginPath(); g.moveTo(0, k * h / 8 + 20); g.bezierCurveTo(w * 0.3, k * h / 8 + 48, w * 0.7, k * h / 8 - 10, w, k * h / 8 + 28); g.stroke();
    }
  }, 18, 18);

  /* dressed paving: slabs with grained faces, chisel edges and marble veins */
  function makePaving(base, joint, alt, veins) {
    return makeTex(TEXMID, TEXMID, function (g, w, h) {
      var rnd = seeded(base.charCodeAt(1) * 17 + alt.charCodeAt(2) * 31);
      var tile = w / 3;
      g.fillStyle = '#524a3e'; g.fillRect(0, 0, w, h);
      for (var r = 0; r < 3; r++) for (var q = 0; q < 3; q++) {
        var x = q * tile, y = r * tile;
        var useBase = (r + q) % 2 === 0 ? base : alt;
        g.fillStyle = useBase; g.fillRect(x + 2, y + 2, tile - 4, tile - 4);
        var lg = g.createLinearGradient(x, y, x + tile, y + tile);
        lg.addColorStop(0, 'rgba(255,255,255,0.25)'); lg.addColorStop(0.45, 'rgba(255,255,255,0.04)'); lg.addColorStop(1, 'rgba(0,0,0,0.10)');
        g.fillStyle = lg; g.fillRect(x + 2, y + 2, tile - 4, tile - 4);
        /* clouding and the veins of a dressed stone */
        for (var k = 0; k < 6; k++) {
          var px = x + rnd() * tile, py = y + rnd() * tile, pr = tile * (0.1 + rnd() * 0.28);
          var cg = g.createRadialGradient(px, py, 0, px, py, pr);
          cg.addColorStop(0, rnd() > 0.5 ? 'rgba(255,248,233,0.10)' : 'rgba(110,96,76,0.10)');
          cg.addColorStop(1, 'rgba(255,255,255,0)');
          g.fillStyle = cg; g.fillRect(px - pr, py - pr, pr * 2, pr * 2);
        }
        if (veins) {
          for (var v = 0; v < 7; v++) {
            g.strokeStyle = veins; g.lineWidth = 0.6 + rnd() * 1.4;
            g.beginPath();
            var vx = x + 5 + rnd() * (tile - 10), vy = y + 3;
            g.moveTo(vx, vy);
            g.bezierCurveTo(vx + (rnd() - 0.5) * 60, y + tile * 0.35, vx + (rnd() - 0.5) * 80, y + tile * 0.65, vx + (rnd() - 0.5) * 70, y + tile - 3);
            g.stroke();
          }
        }
        /* chipped edge and a faint polish scratch */
        g.strokeStyle = 'rgba(255,250,238,0.14)'; g.lineWidth = 2; g.strokeRect(x + 3, y + 3, tile - 6, tile - 6);
        g.strokeStyle = 'rgba(38,30,21,0.24)'; g.lineWidth = 3; g.strokeRect(x + 0.5, y + 0.5, tile - 1, tile - 1);
      }
      g.strokeStyle = joint; g.lineWidth = 3;
      for (var j = 0; j <= 3; j++) {
        g.beginPath(); g.moveTo(j * tile, 0); g.lineTo(j * tile, h); g.stroke();
        g.beginPath(); g.moveTo(0, j * tile); g.lineTo(w, j * tile); g.stroke();
      }
      addGrain(g, w, h, 6000, 777, '246,241,231', '69,59,45');
    });
  }
  var PAVING_STONE = makePaving('#9e8f73', 'rgba(70,59,45,0.57)', '#96866b', null);
  var PAVING_MARBLE = makePaving('#bdb19c', 'rgba(76,68,56,0.55)', '#b5a993', 'rgba(104,96,83,0.20)');
  var PAVING_EARLY = makePaving('#ac9978', 'rgba(84,70,51,0.36)', '#a59170', null);

  /* white Carrara-like marble for the Hijr and the shadharwan */
  function makeMarbleTex(size, seed, base, light, vein) {
    var map = makeTex(size, size, function (g, w, h) {
      var rnd = seeded(seed), i;
      g.fillStyle = base; g.fillRect(0, 0, w, h);
      for (i = 0; i < 42; i++) {
        var px = rnd() * w, py = rnd() * h, pr = w * (0.04 + rnd() * 0.2);
        var cg = g.createRadialGradient(px, py, 0, px, py, pr);
        cg.addColorStop(0, rnd() > 0.5 ? light : 'rgba(154,146,131,0.12)');
        cg.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = cg; g.fillRect(px - pr, py - pr, pr * 2, pr * 2);
      }
      for (i = 0; i < 72; i++) {
        var vx = rnd() * w, vy = rnd() * h, len = w * (0.18 + rnd() * 0.5), a = rnd() * Math.PI * 2;
        g.strokeStyle = vein; g.lineWidth = 0.6 + rnd() * 2.4;
        g.beginPath(); g.moveTo(vx, vy);
        g.bezierCurveTo(vx + Math.cos(a) * len * 0.35 + (rnd() - 0.5) * 70, vy + Math.sin(a) * len * 0.35 + (rnd() - 0.5) * 70,
          vx + Math.cos(a + 0.4) * len * 0.65, vy + Math.sin(a + 0.4) * len * 0.65,
          vx + Math.cos(a + (rnd() - 0.5) * 0.6) * len, vy + Math.sin(a + (rnd() - 0.5) * 0.6) * len);
        g.stroke();
      }
      addGrain(g, w, h, 5000, seed + 7, '250,246,236', '137,130,117');
    });
    var maps = deriveSurfaceMaps(map.__canvas, Math.min(512, size), Math.min(512, size), 'pale');
    return { map: map, bump: maps.bump, rough: maps.rough };
  }
  var MARBLE = makeMarbleTex(TEXMID, 713, '#cbc4b5', 'rgba(238,233,223,0.30)', 'rgba(96,90,80,0.24)');
  /* the Ḥijr's outer cladding: fourteen marble panels in two courses, with
     fine dark joints and the marble's own veining running through them */
  var HIJR_CLAD = (function () {
    var cols = 14, rows = 2, size = TEXMID;
    var map = makeTex(size, size, function (g, w, h) {
      var rnd = seeded(317);
      g.drawImage(MARBLE.map.__canvas, 0, 0, w, h);
      var cw = w / cols, rh = h / rows;
      for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
        var a = rnd() - 0.5;
        g.fillStyle = a > 0 ? 'rgba(255,250,238,' + (a * 0.20) + ')' : 'rgba(44,35,24,' + (-a * 0.20) + ')';
        g.fillRect(c * cw, r * rh, cw, rh);
        var lg = g.createLinearGradient(c * cw, r * rh, c * cw + cw, r * rh + rh);
        lg.addColorStop(0, 'rgba(255,252,244,0.22)'); lg.addColorStop(0.35, 'rgba(255,255,255,0)'); lg.addColorStop(1, 'rgba(38,29,19,0.15)');
        g.fillStyle = lg; g.fillRect(c * cw, r * rh, cw, rh);
      }
      /* joints: a dark cut and a bright worn edge */
      for (var x = 0; x <= cols; x++) {
        var jx = Math.min(w - 2, Math.max(2, x * cw));
        g.fillStyle = 'rgba(46,38,28,0.52)'; g.fillRect(jx - 1.2, 0, 2.4, h);
        g.fillStyle = 'rgba(255,250,238,0.20)'; g.fillRect(jx + 1.6, 0, 1.0, h);
      }
      for (var y = 0; y <= rows; y++) {
        var jy = Math.min(h - 2, Math.max(2, y * rh));
        g.fillStyle = 'rgba(46,38,28,0.46)'; g.fillRect(0, jy - 1.0, w, 2.0);
        g.fillStyle = 'rgba(255,250,238,0.24)'; g.fillRect(0, jy + 1.4, w, 1.0);
      }
      g.fillStyle = 'rgba(36,28,19,0.28)'; g.fillRect(0, 0, w, h * 0.018);
    });
    var maps = deriveSurfaceMaps(map.__canvas, Math.min(512, size), Math.min(512, size), 'pale');
    return { map: map, bump: maps.bump, rough: maps.rough };
  })();
  /* ------------------------------ materials. */
  function srgb(hex) { return new THREE.Color(hex).convertSRGBToLinear(); }
  var WOOD_TEX = makeTex(512, 512, function (g, w, h) {
    var rnd = seeded(919);
    g.fillStyle = '#57391d'; g.fillRect(0, 0, w, h);
    for (var i = 0; i < 260; i++) {
      var y = rnd() * h;
      g.strokeStyle = 'rgba(' + (rnd() > 0.45 ? '128,88,46' : '36,22,10') + ',' + (0.10 + rnd() * 0.22) + ')';
      g.lineWidth = 0.7 + rnd() * 2.2;
      g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + (rnd() - 0.5) * 24, w * 0.7, y + (rnd() - 0.5) * 24, w, y + (rnd() - 0.5) * 12); g.stroke();
    }
    for (var k = 0; k < 7; k++) {
      var kx = rnd() * w, ky = rnd() * h;
      for (var rr = 18; rr > 2; rr -= 3) {
        g.strokeStyle = 'rgba(30,18,8,' + (0.10 + rnd() * 0.12) + ')'; g.lineWidth = 1.3;
        g.beginPath(); g.ellipse(kx, ky, rr * 1.7, rr, 0, 0, Math.PI * 2); g.stroke();
      }
    }
    addGrain(g, w, h, 2200, 23, '218,178,122', '22,13,6');
  }, 1, 1);
  var BLACK_STONE_INFO = (function () {
    var map = makeTex(256, 256, function (g, w, h) {
      var rnd = seeded(1013);
      g.fillStyle = '#171313'; g.fillRect(0, 0, w, h);
      for (var i = 0; i < 34; i++) {
        var x = rnd() * w, y = rnd() * h, r = 10 + rnd() * 50;
        var cg = g.createRadialGradient(x, y, 0, x, y, r);
        cg.addColorStop(0, rnd() > 0.48 ? 'rgba(92,35,22,0.26)' : 'rgba(9,8,8,0.5)');
        cg.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = cg; g.fillRect(x - r, y - r, r * 2, r * 2);
      }
      for (var k = 0; k < 16; k++) {
        g.strokeStyle = 'rgba(112,76,42,' + (0.08 + rnd() * 0.1) + ')'; g.lineWidth = 0.7 + rnd() * 1.6;
        g.beginPath(); g.moveTo(rnd() * w, rnd() * h);
        g.bezierCurveTo(rnd() * w, rnd() * h, rnd() * w, rnd() * h, rnd() * w, rnd() * h); g.stroke();
      }
      for (var f = 0; f < 420; f++) {
        g.fillStyle = 'rgba(' + (rnd() > 0.5 ? '176,149,104' : '6,6,6') + ',' + (0.10 + rnd() * 0.25) + ')';
        g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1 + rnd() * 1.5);
      }
      addGrain(g, w, h, 1600, 201, '166,143,108', '4,4,4');
    });
    var maps = deriveSurfaceMaps(map.__canvas, 256, 256, 'pale');
    return { map: map, bump: maps.bump };
  })();
  var MAT = {};
  MAT.marble = new THREE.MeshPhysicalMaterial({ map: MARBLE.map, bumpMap: MARBLE.bump, bumpScale: 0.012, roughness: 0.28, metalness: 0.0, clearcoat: 0.45, clearcoatRoughness: 0.2, envMapIntensity: 0.55 });
  MAT.marbleCap = new THREE.MeshPhysicalMaterial({ map: MARBLE.map, bumpMap: MARBLE.bump, bumpScale: 0.01, roughness: 0.36, metalness: 0.0, clearcoat: 0.3, clearcoatRoughness: 0.28, envMapIntensity: 0.45 });
  MAT.stone = new THREE.MeshStandardMaterial({ color: srgb(0xa99e88), roughness: 0.88, metalness: 0.0, envMapIntensity: 0.12 });
  MAT.stoneDark = new THREE.MeshStandardMaterial({ color: srgb(0x6a6050), roughness: 0.9, metalness: 0.0, envMapIntensity: 0.1 });
  MAT.gold = new THREE.MeshStandardMaterial({ color: srgb(0xd2a441), roughness: 0.27, metalness: 0.94, envMapIntensity: 1.35 });
  MAT.goldDark = new THREE.MeshStandardMaterial({ color: srgb(0x8f671f), roughness: 0.34, metalness: 0.92, envMapIntensity: 1.15 });
  MAT.goldSoft = new THREE.MeshStandardMaterial({ color: srgb(0xd7b158), roughness: 0.3, metalness: 0.9, envMapIntensity: 1.4 });
  MAT.silver = new THREE.MeshStandardMaterial({ color: srgb(0xd7dadc), roughness: 0.2, metalness: 0.96, envMapIntensity: 1.45 });
  MAT.wood = new THREE.MeshStandardMaterial({ map: WOOD_TEX, color: 0xffffff, roughness: 0.84, metalness: 0.0, envMapIntensity: 0.1 });
  MAT.woodDark = new THREE.MeshStandardMaterial({ map: WOOD_TEX, color: srgb(0x8d7a65), roughness: 0.86, metalness: 0.0, envMapIntensity: 0.08 });
  MAT.recess = new THREE.MeshStandardMaterial({ color: srgb(0x0f0b07), roughness: 0.95, metalness: 0.0, envMapIntensity: 0 });
  MAT.blackStone = new THREE.MeshPhysicalMaterial({ map: BLACK_STONE_INFO.map, bumpMap: BLACK_STONE_INFO.bump, bumpScale: 0.01, roughness: 0.30, metalness: 0.04, clearcoat: 0.5, clearcoatRoughness: 0.28, envMapIntensity: 0.8 });
  MAT.maqamWood = new THREE.MeshStandardMaterial({ color: srgb(0x5c3f22), roughness: 0.84, metalness: 0.0, envMapIntensity: 0.08 });
  MAT.silverMatte = new THREE.MeshStandardMaterial({ color: srgb(0xdfe1e2), roughness: 0.34, metalness: 0.8, envMapIntensity: 1.0 });
  MAT.glass = new THREE.MeshPhysicalMaterial({ color: srgb(0xdbe7ed), roughness: 0.05, metalness: 0.0, transparent: true, opacity: 0.18, envMapIntensity: 1.5, depthWrite: false, side: THREE.DoubleSide });
  MAT.earth = new THREE.MeshStandardMaterial({ map: EARTH_TEX, color: 0xffffff, roughness: 0.96, metalness: 0, envMapIntensity: 0.03 });

  /* the cloth definitions: map + bump + roughness/metalness */
  var CLOTH_DEF = {
    pale: { map: KISWAH.pale.map, bump: KISWAH.pale.bump, rough: KISWAH.pale.rough, metal: KISWAH.pale.metal, bumpScale: 0.016, env: 0.22, topC: 0xa79878 },
    black: { map: KISWAH.black.map, bump: KISWAH.black.bump, rough: KISWAH.black.rough, metal: KISWAH.black.metal, bumpScale: 0.018, env: 0.32, topC: 0x07080a }
  };
  var COVER_SIDE = new THREE.MeshStandardMaterial({ color: srgb(0x9b9b9b), roughness: 1.0, metalness: 0.0, envMapIntensity: 0.26, transparent: true, opacity: 1 });
  /* the gold embroidery is a separate, genuinely metallic skin over the
     silk: its alpha comes from the gold mask derived beside the colour map,
     so the belt and roundels catch the dawn without lifting the black cloth. */
  var COVER_GOLD_SIDE = new THREE.MeshStandardMaterial({
    metalness: 1.0, roughness: 0.30, envMapIntensity: 1.05, color: 0xffffff,
    transparent: false, alphaTest: 0.42, depthWrite: true
  });
  /* blend canvas for the rare two-cover morph; the settled cloth uses its full
     resolution map directly */
  var MIX_CANVAS = document.createElement('canvas'); MIX_CANVAS.width = MIX_CANVAS.height = TEXMID;
  var MIX_CTX = MIX_CANVAS.getContext('2d');
  var MIX_TEX = new THREE.CanvasTexture(MIX_CANVAS);
  MIX_TEX.wrapS = MIX_TEX.wrapT = THREE.RepeatWrapping;
  MIX_TEX.encoding = THREE.sRGBEncoding;
  MIX_TEX.anisotropy = Math.min(16, renderer.capabilities.getMaxAnisotropy ? renderer.capabilities.getMaxAnisotropy() : 1);
  var MIX_SIG = '';

  /* the exposed masonry shell under the cloth */
  function stoneMat(k) {
    return new THREE.MeshStandardMaterial({
      map: STONE[k].color, bumpMap: STONE[k].bump, bumpScale: k === 'basalt' ? 0.055 : 0.07,
      roughness: k === 'basalt' ? 0.62 : k === 'field' ? 0.88 : 0.82,
      metalness: 0.02, envMapIntensity: k === 'basalt' ? 0.28 : 0.08
    });
  }
  var WALL_MAT = { alternating: stoneMat('alternating'), dressed: stoneMat('dressed'), basalt: stoneMat('basalt'), field: stoneMat('field') };

  /* ------------------------------ the morning air (PMREM) */
  var ENV = (function () {
    var c = document.createElement('canvas'); c.width = 512; c.height = 256;
    var g = c.getContext('2d');
    var gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, '#254468'); gr.addColorStop(0.30, '#5c7c9f'); gr.addColorStop(0.44, '#b8c9d4');
    gr.addColorStop(0.50, '#f1c995'); gr.addColorStop(0.53, '#c59661'); gr.addColorStop(0.70, '#6f573b'); gr.addColorStop(1, '#2b2218');
    g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
    /* bright low sun and its warm reflection lane */
    var sunG = g.createRadialGradient(352, 118, 2, 352, 118, 68);
    sunG.addColorStop(0, 'rgba(255,249,229,1)'); sunG.addColorStop(0.18, 'rgba(255,232,187,0.88)');
    sunG.addColorStop(0.55, 'rgba(255,207,148,0.24)'); sunG.addColorStop(1, 'rgba(255,207,148,0)');
    g.fillStyle = sunG; g.fillRect(260, 20, 200, 200);
    var lane = g.createLinearGradient(0, 138, 0, 256);
    lane.addColorStop(0, 'rgba(255,210,150,0.34)'); lane.addColorStop(1, 'rgba(255,210,150,0)');
    g.fillStyle = lane; g.fillRect(296, 138, 112, 118);
    /* clouds are soft warm/hazy bands near the horizon */
    for (var i = 0; i < 7; i++) {
      var cx = 20 + i * 78, cy = 106 + (i % 3) * 7, cw = 90 + (i * 37) % 60;
      var cg = g.createRadialGradient(cx, cy, 2, cx, cy, cw);
      cg.addColorStop(0, 'rgba(255,231,200,0.16)'); cg.addColorStop(1, 'rgba(255,231,200,0)');
      g.fillStyle = cg; g.fillRect(cx - cw, cy - cw * 0.4, cw * 2, cw * 0.8);
    }
    /* the dark band of the courtyard and distant hills */
    var hb = g.createLinearGradient(0, 122, 0, 148);
    hb.addColorStop(0, 'rgba(95,80,62,0)'); hb.addColorStop(0.55, 'rgba(85,70,54,0.68)'); hb.addColorStop(1, 'rgba(85,70,54,0)');
    g.fillStyle = hb; g.fillRect(0, 122, 512, 26);
    var tex = new THREE.CanvasTexture(c);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    tex.encoding = THREE.sRGBEncoding;
    var pm = new THREE.PMREMGenerator(renderer);
    var rt = pm.fromEquirectangular(tex);
    pm.dispose(); tex.dispose();
    return rt.texture;
  })();
  scene.environment = ENV;

  /* soft contact grounding, baked into a small unlit gradient instead of a
     shadow pass: it sits under the House, the Ḥijr and the maqām */
  var AO_TEX = (function () {
    var c = document.createElement('canvas'); c.width = c.height = 256;
    var g = c.getContext('2d'), rnd = seeded(291);
    var gr = g.createRadialGradient(128, 128, 16, 128, 128, 128);
    gr.addColorStop(0, 'rgba(0,0,0,0.86)'); gr.addColorStop(0.42, 'rgba(0,0,0,0.58)');
    gr.addColorStop(0.74, 'rgba(0,0,0,0.20)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    for (var i = 0; i < 90; i++) {
      g.fillStyle = 'rgba(0,0,0,' + (rnd() * 0.03) + ')';
      g.beginPath(); g.ellipse(rnd() * 256, rnd() * 256, 6 + rnd() * 30, 4 + rnd() * 16, rnd() * 3, 0, Math.PI * 2); g.fill();
    }
    var t = new THREE.CanvasTexture(c);
    t.anisotropy = 4;
    return t;
  })();
  function aoPlane(opacity) {
    var m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({
      map: AO_TEX, transparent: true, opacity: opacity, depthWrite: false, side: THREE.DoubleSide
    }));
    m.rotation.x = -Math.PI / 2; m.renderOrder = 1;
    return m;
  }

  /* ------------------------------ geometry helpers */
  var ROT = Math.PI / 4;
  /* The render group is reflected in local x (see the header). This floor
     mapping is reflected the same way, so prototype-space points, the maqām
     and every hotspot/hijr label match the reflected House. At ROT = 45°
     reflecting local x is equivalent to swapping world x and z. */
  function lp(x, z) { return [(z - x) * Math.SQRT1_2, (z + x) * Math.SQRT1_2]; }
  function mirrorPoint(p) { return [p[2], p[1], p[0]]; }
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
  /* The kiswah is a taut stitched cloth, not a flat box: shallow tension
     folds grow toward the hem, pinned at the roof line. The box's face groups
     stay intact so the cloth keeps its six-material assignment. */
  var COVER_GEO = (function () {
    var geo = new THREE.BoxGeometry(1, 1, 1, 36, 28, 36);
    var pos = geo.attributes.position, nor = geo.attributes.normal, uv = geo.attributes.uv;
    for (var i = 0; i < pos.count; i++) {
      var ny = nor.getY(i);
      if (Math.abs(ny) > 0.5) continue;
      var x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      var ux = uv.getX(i);
      var phase = 0.5 + (nor.getX(i) > 0.5 ? 0.7 : nor.getX(i) < -0.5 ? 1.9 : nor.getZ(i) > 0.5 ? 2.8 : 3.7);
      var pin = smoothN(0.5 - y, 0.0, 0.22);
      var fold = 0.0011 * (Math.sin(ux * Math.PI * 8 + phase) + 0.42 * Math.sin(ux * Math.PI * 19 + y * 5 + phase * 2)) * pin;
      var sag = 0.0006 * Math.sin(y * Math.PI * 3 + ux * 7 + phase) * (0.35 + 0.65 * pin);
      var amount = fold + sag;
      pos.setX(i, x + nor.getX(i) * amount);
      pos.setZ(i, z + nor.getZ(i) * amount);
    }
    geo.computeVertexNormals();
    geo.computeBoundingSphere();
    return geo;
  })();
  /* Re-group the six box faces: four cloth sides share one material and the
     roof/bottom share another (two draw calls, not six); the gold skin keeps
     only the four sides (one draw call, not six). */
  function coverFaceGroups(geo, sideOnly) {
    var idx = geo.index.array, side = [], top = [];
    geo.groups.forEach(function (gr) {
      var tgt = (gr.materialIndex === 2 || gr.materialIndex === 3) ? top : side;
      for (var i = gr.start; i < gr.start + gr.count; i++) tgt.push(idx[i]);
    });
    var g = geo.clone();
    g.setIndex(sideOnly ? side : side.concat(top));
    g.clearGroups();
    g.addGroup(0, side.length, 0);
    if (!sideOnly) g.addGroup(side.length, top.length, 1);
    g.computeBoundingSphere();
    return g;
  }
  var COVER_GEO_FULL = coverFaceGroups(COVER_GEO, false);
  var COVER_GEO_SIDES = coverFaceGroups(COVER_GEO, true);
  function part(parent, geo, mat, x, y, z, rx, ry, rz) {
    var m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    if (rx) m.rotation.x = rx;
    if (ry) m.rotation.y = ry;
    if (rz) m.rotation.z = rz;
    parent.add(m);
    return m;
  }
  /* an irregular river-stone / boulder shape, used for the maqām rock and the
     Black Stone; no flat primitive face survives the displacement */
  function rockGeo(r, seed, sx, sy, sz) {
    var g = new THREE.SphereGeometry(r, 22, 16);
    var p = g.attributes.position, v = new THREE.Vector3();
    for (var i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      var nx = v.x / r, ny = v.y / r, nz = v.z / r;
      var k = 1 + 0.13 * Math.sin(nx * 6.1 + seed) * Math.cos(nz * 4.7 + ny * 3.1) + 0.07 * Math.sin(ny * 9.7 + seed * 1.7);
      p.setXYZ(i, v.x * k * (sx || 1), v.y * k * (sy || 1), v.z * k * (sz || 1));
    }
    g.computeVertexNormals();
    return g;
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
    var p = g.attributes.position, uv = g.attributes.uv;
    for (var i = 0; i < p.count; i++) {
      uv.setXY(i, p.getZ(i) * 0.46, p.getX(i) * 0.9 + p.getY(i) * 1.5);
    }
    uv.needsUpdate = true;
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
  (function () {
    /* arc-length UVs round the crescent, so the marble panel joints follow
       the wall; the horizontal surfaces use a plan projection */
    var lim = HIJR.sweepIn * Math.PI / 180;
    var pos = HIJR_GEO.wall.attributes.position, uv = HIJR_GEO.wall.attributes.uv;
    for (var i = 0; i < pos.count; i++) {
      var x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      var ang = Math.atan2(z, -(x + HIJR.cx));
      uv.setXY(i, Math.max(0, Math.min(1, 0.5 + ang / (2 * lim))), y / HIJR.h);
    }
    uv.needsUpdate = true;
    function planUV(geo) {
      var p = geo.attributes.position, u = geo.attributes.uv;
      for (var j = 0; j < p.count; j++) u.setXY(j, p.getX(j) * 0.42, p.getZ(j) * 0.42);
      u.needsUpdate = true;
    }
    planUV(HIJR_GEO.cap); planUV(HIJR_GEO.plinth); planUV(HIJR_GEO.floor);
  })();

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
  function pDome(g, x, y, z, r, col, squash) {
    var m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), lam(col));
    m.position.set(x, y, z); m.scale.y = squash || 0.88; g.add(m); return m;
  }
  /* Bake a precinct group into one stone mesh with world-projected masonry
     UVs and a baked ground-darkening in the vertex colours. */
  function bakeStone(root, rough, env) {
    root.updateMatrixWorld(true);
    var inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
    var mat4 = new THREE.Matrix4(), v = new THREE.Vector3(), nv = new THREE.Vector3();
    var pos = [], nor = [], col = [], uv = [], idx = [], off = 0;
    var grey = new THREE.Color(0x8a8a8a);
    root.traverse(function (o) {
      if (!o.isMesh || !o.geometry || !o.geometry.attributes.position) return;
      mat4.multiplyMatrices(inv, o.matrixWorld);
      var g = o.geometry, p = g.attributes.position;
      if (!g.attributes.normal) g.computeVertexNormals();
      var n = g.attributes.normal;
      var c = (o.material && o.material.color) || grey;
      for (var i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i).applyMatrix4(mat4);
        nv.fromBufferAttribute(n, i).transformDirection(mat4).normalize();
        var ao = 0.62 + 0.38 * smoothN(v.y, 0.04, 3.6);
        pos.push(v.x, v.y, v.z);
        nor.push(nv.x, nv.y, nv.z);
        col.push(c.r * ao, c.g * ao, c.b * ao);
        var ax = Math.abs(nv.x), ay = Math.abs(nv.y), az = Math.abs(nv.z);
        var U, V;
        if (ay > 0.62) { U = v.x / 3.1; V = v.z / 3.1; }
        else if (ax > az) { U = v.z / 3.1; V = v.y / 3.1; }
        else { U = v.x / 3.1; V = v.y / 3.1; }
        uv.push(U, V);
      }
      if (g.index) { for (var k = 0; k < g.index.count; k++) idx.push(g.index.array[k] + off); }
      else { for (var k2 = 0; k2 < p.count; k2++) idx.push(k2 + off); }
      off += p.count;
    });
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    var material = new THREE.MeshStandardMaterial({
      vertexColors: true, map: STONE_DETAIL.map, bumpMap: STONE_DETAIL.bump, bumpScale: 0.05,
      roughness: rough || 0.88, metalness: 0, envMapIntensity: env || 0.12
    });
    var mesh = new THREE.Mesh(geo, material);
    mesh.castShadow = false; mesh.receiveShadow = false;
    root.add(mesh);
    return mesh;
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
    var baked = bakeStone(g, 0.92, 0.05);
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
    var fmat = spec.paving === PAVING_MARBLE
      ? new THREE.MeshPhysicalMaterial({ map: ftx, roughness: spec.floorRough, metalness: 0.0, clearcoat: 0.34, clearcoatRoughness: 0.22, envMapIntensity: spec.floorEnv })
      : new THREE.MeshStandardMaterial({ map: ftx, roughness: spec.floorRough, metalness: 0.0, envMapIntensity: spec.floorEnv });
    var floor = new THREE.Mesh(new THREE.PlaneGeometry(hw * 2, hd * 2), fmat);
    floor.rotation.x = -Math.PI / 2; floor.position.y = 0.045;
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
      /* the shaded gallery wall behind the arcade: closes the bright
         exterior and gives every opening a measured depth. It is coloured
         as a dark interior and graded by the bake's ground occlusion. */
      var bw = outer + sign * (T * 0.5 + 0.58);
      var bh2 = ch + 1.05;
      if (axis === 'x') {
        pBox(g, L + 0.7, bh2, 0.26, 0, 0.42 + bh2 / 2, bw, C.inner || C.dark);
        pBox(g, L + 0.7, 0.10, 0.94, 0, 0.42 + 0.10, (outer + bw) / 2, C.dark);
        pBox(g, L + 0.7, 0.12, 0.94, 0, 0.42 + ch + 0.98, (outer + bw) / 2, C.roof);
        /* a slim rail of dark timber screens across the openings */
        pBox(g, L - 0.4, 0.12, 0.12, 0, 0.42 + 2.02, outer + sign * 0.18, C.dark);
      } else {
        pBox(g, 0.26, bh2, L + 0.7, bw, 0.42 + bh2 / 2, 0, C.inner || C.dark);
        pBox(g, 0.94, 0.10, L + 0.7, (outer + bw) / 2, 0.42 + 0.10, 0, C.dark);
        pBox(g, 0.94, 0.12, L + 0.7, (outer + bw) / 2, 0.42 + ch + 0.98, 0, C.roof);
        pBox(g, 0.12, 0.12, L - 0.4, outer + sign * 0.18, 0.42 + 2.02, 0, C.dark);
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
      /* the pavilion is crowned by a shallow lead-stone dome and a gold
         finial: nominal roof massing, not a new claim about any era */
      var dBase = 0.64 + H + 2.70;
      pBox(g, 2.75, 0.14, 2.75, px, dBase, pz, C.dome || C.arch);
      pBox(g, 2.45, 0.10, 2.45, px, dBase + 0.10, pz, C.dark);
      pDome(g, px, dBase + 0.13, pz, 1.30, C.dome || C.arch, 0.86);
      var dTop = dBase + 0.13 + 1.30 * 0.86;
      pCyl(g, 0.10, 0.16, 0.24, px, dTop + 0.10, pz, 0xc9a54a, 10);
      pCyl(g, 0.035, 0.06, 0.46, px, dTop + 0.24 + 0.23, pz, 0xc9a54a, 8);
      pCrescent(g, px, dTop + 0.72, pz, 0.13);
    });
    (spec.minarets || []).forEach(function (m) {
      minaretInto(g, m[0], m[1], m[2], spec.minStyle || 'ottoman', spec.minBody || C.wall, spec.minCap || 0x50635c);
    });
    var baked = bakeStone(g, spec.rough, spec.env);
    root.add(baked);
    scene.add(root);
    return root;
  }

  var PREC_SPECS = {
    ottoman: {
      halfW: 26, halfD: 22, H: 4.4, T: 0.85, depth: 3.6, bay: 4.6,
      paving: PAVING_STONE, tile: 7, floorRough: 0.68, floorEnv: 0.16, rough: 0.86, env: 0.12,
      C: { wall: 0xa99778, dark: 0x6d5f49, col: 0x9c8a6a, roof: 0x62594a, arch: 0x9d8c6c, plinth: 0x928163, inner: 0x3c3428, dome: 0x8d8574 },
      minStyle: 'ottoman', minBody: 0xa29273, minCap: 0x3d554d,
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
      C: { wall: 0xb6aa8e, dark: 0x7e7059, col: 0xa99c81, roof: 0x6f6e66, arch: 0xafa287, plinth: 0xa99b80, inner: 0x463e31, dome: 0x989486 },
      minStyle: 'saudi', minBody: 0xb3a68c, minCap: 0x3d5f53,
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
      paving: PAVING_MARBLE, tile: 10, floorRough: 0.32, floorEnv: 0.34, rough: 0.7, env: 0.25,
      C: { wall: 0xc4b79d, dark: 0x8c7f68, col: 0xb6a98f, roof: 0x74736c, arch: 0xbcb097, plinth: 0xb2a58b, inner: 0x494134, dome: 0xaaa599 },
      minStyle: 'modern', minBody: 0xbab09b, minCap: 0x26573f,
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
      facts: [['tradition', 'a roofless wall, about nine cubits (~4.4 m)'], ['footprint', 'the full foundation, Ḥijr inside'], ['openings', 'two, ground level, opposite (reported)'], ['covering', 'none — roofless, open sky'], ['masonry', 'nominal fieldstone; no bond is recorded'], ['note', 'reported through al-Azraqī; not measured']],
      changes: ['The site the Quran names, with the full foundation rectangle — about 18.4 × 11.03 m (KAA-001, KAA-002, KAA-016).', 'The reported roofless wall about 9 cubits high with two ground-level openings (KAA-003): shown as reported tradition.', 'The Ḥijr strip lies inside the walls (KAA-006).'],
      claims: ['KAA-001', 'KAA-002', 'KAA-003', 'KAA-006', 'KAA-008', 'KAA-016', 'KAA-031'],
      state: st({ xW: HOUSE.xWz, h: 4.4, doorY: 0, west: 0, hatim: 0, shad: 0, cover: 'pale', door: 'none', mizab: 'none', late: 0, wall: 'field', maqam: 1, prec: null, mataf: 'early', matafR: 16, open: 1 }) },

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
      wallField: S.wall === 'field' ? 1 : 0,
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
  var liveWallMats = {};
  ['alternating', 'dressed', 'basalt', 'field'].forEach(function (k) {
    var m = stoneMat(k);
    m.transparent = true; m.opacity = 1;
    liveWallMats[k] = m;
  });

  /* Ibrāhīm's reported enclosure: the two opposite ground-level openings
     are real cut-outs through the wall texture, not dark painted rectangles.
     The opening map is cut from the same nominal fieldstone texture; the
     dimensions are the model's stated approximation, not a survey. */
  var IBR_OPEN = { w: HOUSE.xE - HOUSE.xWz, h: 4.4, openW: 2.30, openH: 2.64 };
  var IBR_U0 = (HOUSE.doorX - IBR_OPEN.openW / 2 - HOUSE.xWz) / IBR_OPEN.w;
  var IBR_U1 = (HOUSE.doorX + IBR_OPEN.openW / 2 - HOUSE.xWz) / IBR_OPEN.w;
  var IBR_V1 = IBR_OPEN.openH / IBR_OPEN.h;
  function ibrHoleMat(flip) {
    var map = makeTex(TEXMID, TEXMID, function (g, w, h) {
      g.drawImage(STONE.field.color.__canvas, 0, 0, w, h);
      var a = (flip ? 1 - IBR_U1 : IBR_U0) * w;
      var b = (flip ? 1 - IBR_U0 : IBR_U1) * w;
      g.clearRect(a, (1 - IBR_V1) * h, b - a, IBR_V1 * h);
    });
    return new THREE.MeshStandardMaterial({
      map: map, bumpMap: STONE.field.bump, bumpScale: 0.05, roughness: 0.88,
      metalness: 0.02, envMapIntensity: 0.08, alphaTest: 0.5
    });
  }
  var IBR_HOLE_PZ = ibrHoleMat(false), IBR_HOLE_NZ = ibrHoleMat(true);
  var OPEN_WALL_BOTH = [liveWallMats.field, liveWallMats.field, liveWallMats.field, liveWallMats.field, IBR_HOLE_PZ, IBR_HOLE_NZ];
  var LIVE_WALL = new THREE.MeshStandardMaterial({ color: srgb(0x756a57), roughness: 0.86, metalness: 0.02, envMapIntensity: 0.1 });
  var LIVE_TOP = new THREE.MeshStandardMaterial({ map: TOP_TEX.black.map, bumpMap: TOP_TEX.black.bump, bumpScale: 0.012, roughness: 0.86, metalness: 0.0, envMapIntensity: 0.3, transparent: true, opacity: 1 });
  var LIVE_COVER = [COVER_SIDE, LIVE_TOP];
  var liveFrame = new THREE.Group(); liveFrame.rotation.y = ROT; liveFrame.scale.x = -1; scene.add(liveFrame);
  var CAP_EARLY = srgb(0xbcb09a), CAP_LATE = srgb(0xffffff);
  var HIJR_EARLY = srgb(0xbdb29c), HIJR_LATE = srgb(0xffffff);
  var HIJR_CAP_EARLY = srgb(0xaba08a), HIJR_CAP_LATE = srgb(0xd6ccba);
  var HIJR_FLOOR_EARLY = srgb(0xb9ad98), HIJR_FLOOR_LATE = srgb(0xe2d8c1);

  var L = {};   /* live meshes */
  L.wallN = meshOf(BOX, LIVE_WALL); L.wallS = meshOf(BOX, LIVE_WALL);
  L.wallE = meshOf(BOX, LIVE_WALL); L.wallW = meshOf(BOX, LIVE_WALL);
  liveFrame.add(L.wallN, L.wallS, L.wallE, L.wallW);
  L.cover = meshOf(COVER_GEO_FULL, LIVE_COVER); liveFrame.add(L.cover);
  L.coverGold = new THREE.Mesh(COVER_GEO_SIDES, COVER_GOLD_SIDE); L.coverGold.visible = false; L.coverGold.renderOrder = 2; liveFrame.add(L.coverGold);
  L.earth = meshOf(BOX, MAT.earth); L.earth.visible = false; L.earth.castShadow = false; liveFrame.add(L.earth);
  L.contact = aoPlane(0.5); L.contact.position.y = 0.132; liveFrame.add(L.contact);
  L.gap = meshOf(BOX, MAT.recess); L.gap.visible = false; L.gap.castShadow = false; liveFrame.add(L.gap);
  L.gap2 = meshOf(BOX, MAT.recess); L.gap2.visible = false; L.gap2.castShadow = false; liveFrame.add(L.gap2);
  var CAP_MAP = MARBLE.map.clone(); CAP_MAP.needsUpdate = true; CAP_MAP.repeat.set(5, 0.5);
  var CAP_BUMP = MARBLE.bump.clone(); CAP_BUMP.needsUpdate = true; CAP_BUMP.repeat.set(5, 0.5);
  L.capMat = new THREE.MeshPhysicalMaterial({ map: CAP_MAP, bumpMap: CAP_BUMP, bumpScale: 0.006, color: 0xffffff, roughness: 0.32, metalness: 0.0, clearcoat: 0.35, clearcoatRoughness: 0.25, envMapIntensity: 0.45, transparent: true, opacity: 1 });
  L.capOpenMat = new THREE.MeshStandardMaterial({ color: srgb(0xa99c83), roughness: 0.9, metalness: 0.0, envMapIntensity: 0.1 });
  /* the stone doorway surrounds of the founding enclosure: three quoin-like
     jamb blocks each side, a two-course lintel and a threshold, on both faces
     of both opposite openings. All merged into one baked stone mesh. */
  L.ibrTrim = (function () {
    var gg = new THREE.Group();
    function frame(zc) {
      [-1, 1].forEach(function (side) {
        var inner = HOUSE.doorX + side * IBR_OPEN.openW / 2;
        var courses = [[0, 0.86, 0.42, 0.30], [0.86, 1.78, 0.36, 0.28], [1.78, 2.64, 0.40, 0.30]];
        courses.forEach(function (co, ci) {
          var w = co[2], h = co[1] - co[0], d = co[3];
          var xc = inner + side * (w / 2 - 0.012);
          pBox(gg, w, h, d, xc, (co[0] + co[1]) / 2, zc, [0xb4a78e, 0xa79a81, 0x9c8e76, 0xb9ac93][(ci + (side > 0 ? 1 : 0)) % 4]);
        });
      });
      pBox(gg, IBR_OPEN.openW + 0.74, 0.36, 0.32, HOUSE.doorX, IBR_OPEN.openH + 0.18, zc, 0xb1a48b);
      pBox(gg, IBR_OPEN.openW + 0.54, 0.20, 0.26, HOUSE.doorX, IBR_OPEN.openH + 0.46, zc, 0xa3967d);
      pBox(gg, IBR_OPEN.openW + 0.64, 0.14, 0.36, HOUSE.doorX, 0.07, zc, 0x9c8e75);
    }
    frame(HOUSE.zN + 0.055);
    frame(HOUSE.zN - HOUSE.t - 0.055);
    frame(HOUSE.zS - 0.055);
    frame(HOUSE.zS + HOUSE.t + 0.055);
    var baked = bakeStone(gg, 0.82, 0.12);
    baked.visible = false;
    liveFrame.add(baked);
    return baked;
  })();
  L.copN = boxAt(liveFrame, 1, 0.30, 0.42, 0, 0, 0, L.capMat);
  L.copS = boxAt(liveFrame, 1, 0.30, 0.42, 0, 0, 0, L.capMat);
  L.copE = boxAt(liveFrame, 0.42, 0.30, 1, 0, 0, 0, L.capMat);
  L.copW = boxAt(liveFrame, 0.42, 0.30, 1, 0, 0, 0, L.capMat);
  /* set shadharwān: one group of 3 sloping marble bars; its length is built
     to the current footprint and swapped when the footprint changes */
  L.shadMat = new THREE.MeshPhysicalMaterial({ map: MARBLE.map, bumpMap: MARBLE.bump, bumpScale: 0.008, color: 0xffffff, roughness: 0.27, metalness: 0.0, clearcoat: 0.45, clearcoatRoughness: 0.2, envMapIntensity: 0.55 });
  L.shadE = meshOf(shadGeoFor(11.03), L.shadMat); L.shadN = meshOf(shadGeoFor(12.86), L.shadMat); L.shadS = meshOf(shadGeoFor(12.86), L.shadMat);
  L.shadN.rotation.y = -Math.PI / 2; L.shadS.rotation.y = Math.PI / 2;
  liveFrame.add(L.shadE, L.shadN, L.shadS);
  var liveShadSig = '';
  /* single door group (main, NE wall) + west door group (hidden unless west > 0) */
  L.door = mergeStaticByMaterial(buildDoorGroup('wood', 0, 0, false)); liveFrame.add(L.door);
  L.west = mergeStaticByMaterial(buildDoorGroup('wood', 0, 0, true)); liveFrame.add(L.west);
  /* sitara */
  var liveSitaraM = new THREE.MeshStandardMaterial({
    map: SITARA.map, bumpMap: SITARA.bump, bumpScale: 0.014,
    roughnessMap: SITARA.rough, metalnessMap: SITARA.metal,
    roughness: 1.0, metalness: 1.0, envMapIntensity: 0.55,
    transparent: true, opacity: 1, alphaTest: 0.42, side: THREE.DoubleSide
  });
  L.sitara = meshOf((function () {
    var g = new THREE.PlaneGeometry(1, 1, 22, 36);
    var p = g.attributes.position;
    for (var i = 0; i < p.count; i++) {
      var u = p.getX(i) + 0.5, v = p.getY(i) + 0.5;
      var fold = 0.045 * Math.sin(u * Math.PI * 7 + 0.6) * (0.55 + 0.45 * Math.sin(v * Math.PI));
      var belly = 0.020 * Math.sin(u * Math.PI * 2.5) * (1 - v * 0.4);
      p.setZ(i, fold + belly + 0.012);
    }
    g.computeVertexNormals();
    return g;
  })(), liveSitaraM);
  liveFrame.add(L.sitara);
  var sitaraEdgeM = new THREE.MeshStandardMaterial({ color: 0x8f6918, roughness: 0.4, metalness: 0.6, envMapIntensity: 0.5 });
  L.sitaraEdge = meshOf(BOX, sitaraEdgeM); liveFrame.add(L.sitaraEdge);
  /* the rope rings along the shadharwan: small gold studs on the three
     covered sides (east, north, south) */
  L.goldRings = new THREE.Group(); liveFrame.add(L.goldRings);
  L.ringGeo = new THREE.TorusGeometry(0.115, 0.03, 6, 14);
  L.ringMat = new THREE.MeshStandardMaterial({ color: srgb(0xcfaa55), roughness: 0.3, metalness: 0.92, envMapIntensity: 1.25 });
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
  /* the silver setting: an oval chased plate, an inner gasket, a heavy rim
     and twelve rivets; the stone itself is a polished, river-worn black mass */
  L.stoneBack = meshOf(new THREE.CylinderGeometry(0.39, 0.41, 0.085, 40), MAT.silver);
  L.stoneBack.rotation.x = Math.PI / 2; L.stoneBack.scale.set(0.80, 1, 1.12); L.stoneBack.position.z = 0.015;
  L.stonePlate = meshOf(new THREE.TorusGeometry(0.355, 0.038, 12, 40), MAT.silver);
  L.stonePlate.scale.set(0.80, 1.14, 1); L.stonePlate.position.z = 0.072;
  L.stoneGasket = meshOf(new THREE.TorusGeometry(0.275, 0.026, 10, 36), MAT.silverMatte);
  L.stoneGasket.scale.set(0.80, 1.14, 1); L.stoneGasket.position.z = 0.104;
  L.stoneCore = meshOf(rockGeo(0.235, 4.6, 0.86, 1.28, 0.52), MAT.blackStone);
  L.stoneCore.rotation.z = 0.14; L.stoneCore.rotation.x = -0.08; L.stoneCore.position.z = 0.148;
  L.stoneG.add(L.stoneBack, L.stonePlate, L.stoneGasket, L.stoneCore);
  var studG = new THREE.Group();
  for (var sti = 0; sti < 12; sti++) {
    var sta = sti / 12 * Math.PI * 2;
    var stud = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), MAT.silverMatte);
    stud.position.set(Math.cos(sta) * 0.355 * 0.80, Math.sin(sta) * 0.355 * 1.14, 0.098);
    studG.add(stud);
  }
  bakeMetalGroup(studG, 0.32, 1.1, 0.9);
  L.stoneG.add(studG);
  /* mīzāb: wood and gold variants share geometry, different materials */
  L.mizabWoodG = mizabGroup(MAT.wood); L.mizabGoldG = mizabGroup(MAT.gold);
  L.mizabWoodG.rotation.z = 0.17; L.mizabGoldG.rotation.z = 0.17;
  liveFrame.add(L.mizabWoodG, L.mizabGoldG);
  /* Ḥijr: early-stone and late-marble materials on the same geometry; floor too */
  L.hijrMatEarly = new THREE.MeshStandardMaterial({ color: 0xbcb096, roughness: 0.78, metalness: 0.02, envMapIntensity: 0.1 });
  L.hijrDash = new THREE.MeshStandardMaterial({ map: MARBLE.map, bumpMap: MARBLE.bump, bumpScale: 0.012, color: srgb(0xa8987c), roughness: 0.78, metalness: 0.0, envMapIntensity: 0.2, transparent: true, opacity: 1 });
  L.hijrFloorMat = new THREE.MeshStandardMaterial({ map: MARBLE.map, bumpMap: MARBLE.bump, bumpScale: 0.01, color: srgb(0xb9ad98), roughness: 0.72, metalness: 0.0, envMapIntensity: 0.2, transparent: true, opacity: 1 });
  L.hijrMat = new THREE.MeshPhysicalMaterial({ map: HIJR_CLAD.map, bumpMap: HIJR_CLAD.bump, bumpScale: 0.012, roughness: 0.36, metalness: 0.0, clearcoat: 0.28, clearcoatRoughness: 0.26, envMapIntensity: 0.5, transparent: true, opacity: 1 });
  L.hijrCapMat = new THREE.MeshPhysicalMaterial({ map: MARBLE.map, bumpMap: MARBLE.bump, bumpScale: 0.008, color: srgb(0xd6ccba), roughness: 0.34, metalness: 0.0, clearcoat: 0.3, clearcoatRoughness: 0.25, envMapIntensity: 0.45, transparent: true, opacity: 1 });
  L.hijrGroup = new THREE.Group(); liveFrame.add(L.hijrGroup);
  L.hijrAO = aoPlane(0.3); L.hijrAO.scale.set(16, 12, 1); L.hijrAO.position.set(-HIJR.cx - 1.2, 0.112, 0); L.hijrGroup.add(L.hijrAO);
  L.hijrWall = meshOf(HIJR_GEO.wall, L.hijrMat);
  L.hijrCap = meshOf(HIJR_GEO.cap, L.hijrCapMat); L.hijrCap.position.y = HIJR.h - 0.02;
  L.hijrPlinth = meshOf(HIJR_GEO.plinth, L.hijrCapMat);
  L.hijrFloor = meshOf(HIJR_GEO.floor, L.hijrFloorMat); L.hijrFloor.position.y = 0.106; L.hijrFloor.castShadow = false; L.hijrFloor.receiveShadow = true;
  L.hijrGroup.add(L.hijrWall, L.hijrCap, L.hijrPlinth, L.hijrFloor);
  /* the two short wooden gates that close the corner openings between the
     ḥijr wall and the Kaaba (KAA-018): each spans from the Kaaba corner to
     the outer wall tip (~2.4 m), about 1.28 m high — two leaves of vertical
     boards with rails, a centre seam and a ring latch, simple barriers, not
     grand doors (Saudipedia; Umrah Guide). */
  L.hijrGateMat = new THREE.MeshStandardMaterial({ map: WOOD_TEX, color: 0xffffff, roughness: 0.78, metalness: 0.02, envMapIntensity: 0.14 });
  L.hijrGateMatD = new THREE.MeshStandardMaterial({ map: WOOD_TEX, color: srgb(0x77664f), roughness: 0.85, metalness: 0.02, envMapIntensity: 0.08 });
  L.hijrIron = new THREE.MeshStandardMaterial({ color: srgb(0x25211c), roughness: 0.58, metalness: 0.62, envMapIntensity: 0.5 });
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
      /* hand-forged iron straps on the hinge side */
      [0.34, 1.00].forEach(function (yy) {
        var strap = new THREE.Mesh(BOX, L.hijrIron);
        strap.scale.set(lw * 0.72, 0.048, 0.024);
        strap.position.set(lx + leafSg * (lw * 0.12), yy, 0.047); gg.add(strap);
      });
    });
    /* end posts carry the gate against the Kaaba corner and the wall tip */
    [-1, 1].forEach(function (psg) {
      var post = new THREE.Mesh(BOX, L.hijrGateMatD);
      post.scale.set(0.13, 1.36, 0.13); post.position.set(psg * (glen / 2), 0.68, 0); gg.add(post);
      var cap = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), MAT.goldSoft);
      cap.position.set(psg * (glen / 2), 1.40, 0); gg.add(cap);
      var collar = new THREE.Mesh(BOX, L.hijrIron);
      collar.scale.set(0.16, 0.055, 0.16); collar.position.set(psg * (glen / 2), 1.20, 0); gg.add(collar);
    });
    /* a low marble sill under the gate */
    var sill = new THREE.Mesh(BOX, MAT.marble);
    sill.scale.set(glen + 0.10, 0.08, 0.22); sill.position.set(0, 0.04, 0); gg.add(sill);
    mergeStaticByMaterial(gg);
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
  /* Collapse a static group to one mesh per material while preserving UVs,
     textures and the original material instances. Used for the doors and
     the two Hijr gates: their boards, rails, straps and rings are many small
     meshes, but only a handful of distinct materials. The door's wood→gold
     colour tween still works because the frame/leaf materials are kept. */
  function mergeStaticByMaterial(root) {
    root.updateMatrixWorld(true);
    var inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
    var buckets = {}, remove = [], merged = [];
    root.traverse(function (o) {
      if (!o.isMesh || Array.isArray(o.material) || !o.geometry || !o.geometry.attributes.position) return;
      var key = o.material.uuid;
      var b = buckets[key] || (buckets[key] = { mat: o.material, items: [] });
      b.items.push(o);
    });
    Object.keys(buckets).forEach(function (key) {
      var b = buckets[key], pos = [], nor = [], uv = [], idx = [], off = 0;
      var mat4 = new THREE.Matrix4(), nm3 = new THREE.Matrix3(), v = new THREE.Vector3(), nv = new THREE.Vector3();
      b.items.forEach(function (o) {
        mat4.multiplyMatrices(inv, o.matrixWorld); nm3.getNormalMatrix(mat4);
        var g = o.geometry, p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv;
        if (!n) { g.computeVertexNormals(); n = g.attributes.normal; }
        for (var i = 0; i < p.count; i++) {
          v.fromBufferAttribute(p, i).applyMatrix4(mat4); pos.push(v.x, v.y, v.z);
          nv.fromBufferAttribute(n, i).applyMatrix3(nm3).normalize(); nor.push(nv.x, nv.y, nv.z);
          if (u) uv.push(u.getX(i), u.getY(i)); else uv.push(0, 0);
        }
        var count = g.index ? g.index.count : p.count;
        for (var k = 0; k < count; k++) idx.push((g.index ? g.index.getX(k) : k) + off);
        off += p.count;
        remove.push(o);
      });
      var geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      geo.setIndex(idx);
      geo.computeBoundingSphere();
      var mesh = new THREE.Mesh(geo, b.mat);
      mesh.castShadow = false; mesh.receiveShadow = false;
      merged.push(mesh);
    });
    /* detach the source pieces only after every bucket has been built */
    remove.forEach(function (o) { if (o.parent) o.parent.remove(o); });
    merged.forEach(function (m) { root.add(m); });
    return root;
  }
  function bakeMetalGroup(group, rough, env, metal) {
    if (!group.children.length) return group;
    var mesh = merge.bakeToMesh(group, rough, env);
    /* bakeToMesh returns its merged copy without attaching it; keep only that
       merged mesh so the parts really collapse to one draw. */
    group.add(mesh);
    group.children.slice().forEach(function (c) {
      if (c !== mesh) group.remove(c);
    });
    mesh.material.metalness = metal;
    mesh.material.roughness = rough;
    mesh.material.envMapIntensity = env;
    mesh.material.flatShading = false;
    mesh.material.needsUpdate = true;
    mesh.castShadow = false; mesh.receiveShadow = false;
    return group;
  }
  function buildMaqamGroup(late) {
    var g = gift(), goldG = gift(), woodG = gift();
    if (!late) {
      /* the early form: the station stone on a plain octagonal stone base,
         held by a modest timber rail — nothing gilded is asserted for it. */
      part(g, new THREE.CylinderGeometry(1.38, 1.56, 0.26, 8), MAT.stone, 0, 0.13, 0, 0, Math.PI / 8, 0);
      part(g, new THREE.CylinderGeometry(1.16, 1.28, 0.16, 8), MAT.stoneDark, 0, 0.34, 0, 0, Math.PI / 8, 0);
      part(g, rockGeo(0.52, 1.4, 1.08, 0.80, 0.94), MAT.stoneDark, 0, 0.76, 0);
      [[-1.08, -0.96], [1.08, -0.96], [-1.08, 0.96], [1.08, 0.96]].forEach(function (p) {
        part(woodG, new THREE.BoxGeometry(0.10, 0.05, 0.10), MAT.maqamWood, p[0], 0.445, p[1]);
        part(woodG, new THREE.CylinderGeometry(0.034, 0.048, 0.98, 8), MAT.maqamWood, p[0], 0.95, p[1]);
        part(goldG, new THREE.CylinderGeometry(0.048, 0.036, 0.07, 8), MAT.goldSoft, p[0], 1.44, p[1]);
        part(goldG, new THREE.SphereGeometry(0.045, 10, 8), MAT.goldSoft, p[0], 1.52, p[1]);
      });
      mbox(woodG, 2.30, 0.055, 0.07, 0, 1.37, -0.96, MAT.maqamWood);
      mbox(woodG, 2.30, 0.055, 0.07, 0, 1.37, 0.96, MAT.maqamWood);
      mbox(woodG, 0.07, 0.055, 2.02, -1.08, 1.37, 0, MAT.maqamWood);
      mbox(woodG, 0.07, 0.055, 2.02, 1.08, 1.37, 0, MAT.maqamWood);
      bakeMetalGroup(woodG, 0.84, 0.08, 0.0);
      bakeMetalGroup(goldG, 0.30, 1.25, 1.0);
      g.add(woodG, goldG);
      var aoE = aoPlane(0.36); aoE.scale.set(4.0, 4.0, 1); aoE.position.y = 0.108; g.add(aoE);
      return g;
    }
    /* the gilded enclosure: stepped marble base, gold cage, crystal panels,
       ribbed dome and finial (a reported later form, KAA-008). */
    part(g, new THREE.CylinderGeometry(1.46, 1.62, 0.18, 8), MAT.marble, 0, 0.09, 0, 0, Math.PI / 8, 0);
    part(g, new THREE.CylinderGeometry(1.22, 1.36, 0.16, 8), MAT.marbleCap, 0, 0.26, 0, 0, Math.PI / 8, 0);
    part(g, new THREE.CylinderGeometry(1.00, 1.10, 0.14, 8), MAT.marble, 0, 0.41, 0, 0, Math.PI / 8, 0);
    part(goldG, new THREE.CylinderGeometry(0.86, 0.96, 0.18, 8), MAT.gold, 0, 0.57, 0, 0, Math.PI / 8, 0);
    part(goldG, new THREE.CylinderGeometry(0.80, 0.86, 0.06, 8), MAT.goldDark, 0, 0.69, 0, 0, Math.PI / 8, 0);
    part(g, rockGeo(0.55, 2.2, 1.0, 0.84, 0.92), MAT.stoneDark, 0, 0.92, 0);
    var glass = part(g, new THREE.CylinderGeometry(0.64, 0.64, 1.42, 8, 1, true, Math.PI / 8, Math.PI * 2), MAT.glass, 0, 1.47, 0);
    glass.castShadow = false;
    for (var k = 0; k < 8; k++) {
      var a = k * Math.PI / 4 + Math.PI / 8;
      var px = Math.cos(a) * 0.70, pz = Math.sin(a) * 0.70;
      part(goldG, new THREE.BoxGeometry(0.13, 0.09, 0.13), MAT.gold, px, 0.76, pz, 0, -a, 0);
      part(goldG, new THREE.CylinderGeometry(0.026, 0.034, 1.38, 10), MAT.gold, px, 1.46, pz);
      part(goldG, new THREE.TorusGeometry(0.042, 0.012, 5, 14), MAT.goldSoft, px, 1.00, pz, Math.PI / 2, 0, 0);
      part(goldG, new THREE.TorusGeometry(0.042, 0.012, 5, 14), MAT.goldSoft, px, 1.74, pz, Math.PI / 2, 0, 0);
      part(goldG, new THREE.BoxGeometry(0.11, 0.07, 0.11), MAT.gold, px, 2.13, pz, 0, -a, 0);
      part(goldG, new THREE.SphereGeometry(0.048, 10, 8), MAT.gold, px, 2.20, pz);
      /* a pointed gold arch between this post and the next */
      var am = a + Math.PI / 8, ar = 0.675;
      var arch = part(goldG, parchGeo(0.44, 0.36, 0.018), MAT.gold, Math.cos(am) * ar, 1.86, Math.sin(am) * ar);
      arch.rotation.y = Math.PI / 2 - am;
    }
    part(goldG, new THREE.TorusGeometry(0.70, 0.022, 6, 48), MAT.gold, 0, 0.86, 0, Math.PI / 2, 0, 0);
    part(goldG, new THREE.TorusGeometry(0.70, 0.016, 6, 48), MAT.gold, 0, 1.57, 0, Math.PI / 2, 0, 0);
    part(goldG, new THREE.TorusGeometry(0.70, 0.022, 6, 48), MAT.gold, 0, 2.20, 0, Math.PI / 2, 0, 0);
    part(goldG, new THREE.CylinderGeometry(0.80, 0.72, 0.15, 8), MAT.gold, 0, 2.29, 0, 0, Math.PI / 8, 0);
    part(goldG, new THREE.CylinderGeometry(0.84, 0.84, 0.035, 16), MAT.goldDark, 0, 2.365, 0);
    var cupola = part(goldG, new THREE.SphereGeometry(0.68, 32, 18, 0, Math.PI * 2, 0, Math.PI / 2), MAT.gold, 0, 2.32, 0);
    cupola.scale.y = 1.14;
    for (var q = 0; q < 4; q++) {
      var rib = part(goldG, new THREE.TorusGeometry(0.68, 0.016, 4, 28, Math.PI), MAT.goldDark, 0, 2.32, 0);
      rib.rotation.y = q * Math.PI / 4; rib.scale.y = 1.14;
    }
    part(goldG, new THREE.TorusGeometry(0.69, 0.028, 8, 48), MAT.gold, 0, 2.33, 0, Math.PI / 2, 0, 0);
    /* finial: neck, two knops, stem and crescent */
    part(goldG, new THREE.CylinderGeometry(0.08, 0.15, 0.18, 12), MAT.gold, 0, 3.13, 0);
    part(goldG, new THREE.CylinderGeometry(0.028, 0.055, 0.42, 12), MAT.gold, 0, 3.38, 0);
    part(goldG, new THREE.SphereGeometry(0.08, 14, 10), MAT.gold, 0, 3.46, 0);
    part(goldG, new THREE.SphereGeometry(0.055, 12, 8), MAT.gold, 0, 3.60, 0);
    part(goldG, new THREE.TorusGeometry(0.12, 0.018, 6, 20, Math.PI * 1.35), MAT.gold, 0, 3.80, 0, 0, 0, Math.PI * 0.82);
    bakeMetalGroup(goldG, 0.30, 1.25, 1.0);
    g.add(goldG);
    var aoL = aoPlane(0.46); aoL.scale.set(4.6, 4.6, 1); aoL.position.y = 0.108; g.add(aoL);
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
  var liveMatafE = new THREE.Mesh(new THREE.CircleGeometry(1, 64), new THREE.MeshStandardMaterial({ map: MATAF_EARLY, roughness: 0.94, metalness: 0.0, envMapIntensity: 0.05, transparent: true, opacity: 1 }));
  liveMatafE.rotation.x = -Math.PI / 2; liveMatafE.position.y = 0.098; liveMatafE.visible = false; scene.add(liveMatafE);
  var liveMatafL = new THREE.Mesh(new THREE.CircleGeometry(1, 96), new THREE.MeshPhysicalMaterial({ map: MATAF_LATE, roughness: 0.19, metalness: 0.0, clearcoat: 0.5, clearcoatRoughness: 0.14, envMapIntensity: 0.5, transparent: true, opacity: 0 }));
  liveMatafL.rotation.x = -Math.PI / 2; liveMatafL.position.y = 0.102; liveMatafL.visible = false; scene.add(liveMatafL);

  /* apply the live state to the meshes */
  var MIX_SIG = '', MU = TEXMID;
  function mixCloth() {
    var w = { pale: LIVE.cover.pale || 0, black: LIVE.cover.black || 0 };
    var order = ['pale', 'black'];
    var first = 'black', second = null, w1 = 0, w2 = 0;
    order.forEach(function (k) { var v = w[k] || 0; if (v >= w1) { second = first; w2 = w1; first = k; w1 = v; } else if (v > w2) { second = k; w2 = v; } });
    var sig = first + '|' + (second || '') + '|' + w2.toFixed(2);
    if (sig === MIX_SIG) return;
    MIX_SIG = sig;
    var defA = CLOTH_DEF[first], defB = CLOTH_DEF[second || first];
    var pure = !second || w2 < 0.02;
    if (pure) {
      COVER_SIDE.map = defA.map;
    } else {
      var tA = defA.map.__canvas, tB = defB.map.__canvas;
      MIX_CTX.clearRect(0, 0, MU, MU);
      if (tA) MIX_CTX.drawImage(tA, 0, 0, MU, MU);
      if (tB) { MIX_CTX.globalAlpha = Math.max(0, Math.min(1, w2)); MIX_CTX.drawImage(tB, 0, 0, MU, MU); MIX_CTX.globalAlpha = 1; }
      MIX_TEX.needsUpdate = true;
      COVER_SIDE.map = MIX_TEX;
    }
    COVER_SIDE.bumpMap = defA.bump; COVER_SIDE.bumpScale = defA.bumpScale;
    COVER_SIDE.roughnessMap = defA.rough;
    COVER_SIDE.roughness = 1.0;
    COVER_SIDE.metalness = 0.0;
    COVER_SIDE.envMapIntensity = defA.env * w1 + defB.env * w2;
    COVER_SIDE.needsUpdate = true;
    COVER_GOLD_SIDE.map = defA.map;
    COVER_GOLD_SIDE.alphaMap = defA.metal;
    COVER_GOLD_SIDE.bumpMap = defA.bump;
    COVER_GOLD_SIDE.bumpScale = 0.01;
    COVER_GOLD_SIDE.needsUpdate = true;
    /* the roof cloth: top colour and weave of the dominant cloth */
    var top = TOP_TEX[first] || TOP_TEX.black;
    LIVE_TOP.map = top.map; LIVE_TOP.bumpMap = top.bump; LIVE_TOP.bumpScale = 0.012;
    LIVE_TOP.roughnessMap = top.rough; LIVE_TOP.roughness = 1.0;
    LIVE_TOP.metalness = 0.0; LIVE_TOP.envMapIntensity = first === 'black' ? 0.3 : 0.08;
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
    L.contact.position.set(cx, 0.132, 0);
    L.contact.scale.set(w + 9, d + 9, 1);
    /* cloth — for the reported roofless enclosure (Ibrahim) there is no
       covering: the stone walls stand open to the sky, with an earth floor.
       In that one state the two opposite openings are true cut-outs through
       the nominal fieldstone, framed by dressed stone jambs and lintels. */
    var open = S.open > 0.5;
    var wm = null;
    if (open) {
      if (L.wallN.material !== OPEN_WALL_BOTH) {
        L.wallN.material = OPEN_WALL_BOTH; L.wallS.material = OPEN_WALL_BOTH;
        L.wallE.material = liveWallMats.field; L.wallW.material = liveWallMats.field;
      }
    } else {
      wm = (S.wallBasalt >= S.wallDressed && S.wallBasalt >= S.wallAlt ? liveWallMats.basalt
        : (S.wallField || 0) >= S.wallDressed && (S.wallField || 0) >= S.wallAlt ? liveWallMats.field
        : S.wallDressed >= S.wallAlt ? liveWallMats.dressed : liveWallMats.alternating);
      if (L.wallN.material !== wm) { L.wallN.material = wm; L.wallS.material = wm; L.wallE.material = wm; L.wallW.material = wm; }
    }
    L.cover.visible = !open;
    L.coverGold.visible = false;
    L.earth.visible = open;
    L.ibrTrim.visible = open;
    L.gap.visible = false; L.gap2.visible = false;
    var capM = open ? L.capOpenMat : L.capMat;
    [L.copN, L.copS, L.copE, L.copW].forEach(function (c) { if (c.material !== capM) c.material = capM; });
    if (open) {
      L.earth.scale.set(w - 1.8, 0.12, d - 1.8); L.earth.position.set(cx, 0.06, 0);
      L.capMat.color.copy(CAP_EARLY).lerp(CAP_LATE, S.late); L.capMat.roughness = 0.78 - 0.46 * S.late;
    } else {
      L.cover.scale.set(w + 0.14, H + 0.02, d + 0.14); L.cover.position.set(cx, (H + 0.02) / 2, 0);
      mixCloth();
      L.capMat.color.copy(CAP_EARLY).lerp(CAP_LATE, S.late);
      L.capMat.roughness = 0.78 - 0.46 * S.late;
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
      L.coverGold.visible = false;
    } else if (kv > 0.02) {
      L.cover.visible = true;
      L.cover.scale.set(w + 0.14, H + 0.02, d + 0.14); L.cover.position.set(cx, (H + 0.02) / 2, 0);
      L.coverGold.scale.set(w + 0.15, H + 0.02, d + 0.15); L.coverGold.position.set(cx, (H + 0.02) / 2, 0);
      L.coverGold.visible = ghost < 0.04;
      mixCloth();
      COVER_SIDE.opacity = kv * cop; LIVE_TOP.opacity = kv * cop;
      COVER_SIDE.depthWrite = ghost < 0.02; LIVE_TOP.depthWrite = ghost < 0.02;
      L.capMat.color.copy(CAP_EARLY).lerp(CAP_LATE, S.late);
      L.capMat.roughness = 0.78 - 0.46 * S.late;
    } else {
      L.cover.visible = false;
      L.coverGold.visible = false;
      L.capMat.color.copy(CAP_EARLY).lerp(CAP_LATE, S.late);
      L.capMat.roughness = 0.78 - 0.46 * S.late;
    }
    if (!open && wm) { wm.opacity = cop; wm.depthWrite = ghost < 0.02; }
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
    L.sitara.scale.set(siW, siH, 1);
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
      L.hijrMat.color.copy(HIJR_EARLY).lerp(HIJR_LATE, S.late);
      L.hijrMat.roughness = 0.68 - 0.32 * S.late; L.hijrMat.clearcoat = 0.04 + 0.24 * S.late;
      L.hijrMat.envMapIntensity = 0.14 + 0.36 * S.late;
      L.hijrCapMat.color.copy(HIJR_CAP_EARLY).lerp(HIJR_CAP_LATE, S.late);
      L.hijrCapMat.roughness = 0.6 - 0.26 * S.late;
      L.hijrFloorMat.color.copy(HIJR_FLOOR_EARLY).lerp(HIJR_FLOOR_LATE, S.late);
      L.hijrFloorMat.roughness = 0.82 - 0.28 * S.late;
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
    LIVE.wallField = easeVal(LIVE.wallField || 0, T.wallField || 0, k);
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
    sky.sun.position.set(-35 - 12 * k, 55 + 26 * k, 150 + 18 * k);
    sky.sun.intensity = 1.38 + 0.12 * k;
    sky.sun.color.setHex(k > 0.55 ? 0xffe8cd : 0xffd9b0);
    sky.hemi.intensity = 0.25 + 0.05 * k;
    sky.fill.intensity = 0.16 + 0.04 * k;
    sky.rim.intensity = 0.12 - 0.02 * k;
    scene.fog.color.setHex(k > 0.5 ? 0xd3be9f : 0xcbae88);
    scene.fog.near = 95 + E.i * 14;
    scene.fog.far = 620 + E.i * 34;
    renderer.toneMappingExposure = 0.76 + 0.02 * k;
  }
  function houseKeepOuts(E) {
    var S = E.state;
    var half = Math.max(Math.abs(S.xW), HOUSE.xE) * 0.76 + HOUSE.zN * 0.72 + 0.7;
    var out = [{ x0: -half, x1: half, z0: -half, z1: half, y0: -1, y1: S.h + 1.2 }];
    /* the rear Ḥijr box, reflected with the House: the raw plan's local box
       x −16.4..−5.2, z ±8.4 becomes this world AABB (see the header) */
    if (S.hatim > 0.5) out.push({ x0: -2.3, x1: 17.6, z0: -17.6, z1: 2.3, y0: -1, y1: 2.4 });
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
      en: 'reported tradition · roofless wall, about 9 cubits (4.4 m)', ur: 'منقول روایت · بے چھت دیوار، تقریباً ۴٫۴ میٹر' },
    { k: 'qzEra', at: [0, 11.6, 0], ph: [1], cls: 'is-event', tr: [0.02, 0.96], en: 'c. 605 CE · Quraysh rebuild the House', ur: 'تقریباً ۶۰۵ء · قریش نے گھر دوبارہ بنایا' },
    { k: 'zuEra', at: [0, 14.1, 0], ph: [2], cls: 'is-event', tr: [0.03, 0.96], en: '64 AH / 683 CE · Ibn al-Zubayr (RA) builds on the full foundation', ur: '۶۴ ہجری / ۶۸۳ء · ابن زبیر رضی اللہ عنہ نے پوری بنیاد پر تعمیر کی' },
    { k: 'hjEra', at: [0, 14.1, 0], ph: [3], cls: 'is-event', tr: [0.03, 0.96], en: '73–74 AH / 692–694 · al-Ḥajjāj restores the Quraysh line', ur: '۷۳–۷۴ ہجری / ۶۹۲–۶۹۴ · حجاج نے قریش والی بنیاد پر لوٹایا' },
    { k: 'otEra', at: [0, 14.1, 0], ph: [4], cls: 'is-event', tr: [0.03, 0.96], en: '1039–1040 AH / 1629–1631 · Sultan Murād IV rebuilds after the flood', ur: '۱۰۳۹–۱۰۴۰ ہجری / ۱۶۲۹–۱۶۳۱ · سیلاب کے بعد سلطان مراد چہارم کی تعمیر' },
    { k: 'saEra', at: [0, 14.1, 0], ph: [5], cls: 'is-event', tr: [0.03, 0.96], en: '1377 AH / 1957 · King Saʿūd restores the roof and the marble', ur: '۱۳۷۷ ہجری / ۱۹۵۷ · شاہ سعود نے چھت اور سنگ مرمر کی مرمت کی' },
    { k: 'prEra', at: [0, 14.1, 0], ph: [6], cls: 'is-event', tr: [0.03, 0.84], en: 'today · the largest precinct · thirteen minarets reported', ur: 'آج · سب سے بڑا حرم · تیرہ مینار منقول' }
  ];

  /* a hotspot on a wall face shows only when the camera is on that side of
     the House (the doorway and the Black Stone do not float through the
     back wall) */
  function facing(at, nx, nz) {
    return function (env) {
      if (LENS.reveal || LENS.inside) return false;
      var c = env.camera.position;
      /* the House is reflected in local x; at ROT = 45° that reflection
         swaps the world x/z components of any outward normal */
      return (c.x - at[0]) * nz + (c.z - at[2]) * nx > 0;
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
      en: ei === 0 ? 'Eastern Opening (reported)' : 'Bab ar-Rahmah (Main Door)',
      ur: ei === 0 ? 'مشرقی راستہ (منقول)' : 'باب الرحمہ (بڑا دروازہ)',
      ar: ei === 0 ? 'الفتحة الشرقية' : 'باب الرحمة', descEn: dEn, descUr: dUr });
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
      LABELS.push({ k: 'hsMizab_' + ei, ph: [ei], anchor: 'dot', at: lpw(xW - 0.4, H - 0.45, 0),
        en: 'Meezab-e-Rahmah', ur: 'میزابِ رحمت', ar: 'ميزاب الرحمة',
        descEn: gold ? 'The gilded roof spout draining rainwater toward the Ḥijr; the present gilded form belongs to the later rebuilding (KAA-019).' : 'The roof spout draining rainwater toward the Ḥijr, first added when Quraysh roofed the House (KAA-019).',
        descUr: gold ? 'سنہری میزاب جو چھت کا پانی حجر کی طرف بہاتا ہے؛ موجودہ سنہری شکل بعد کی تعمیر سے ہے (KAA-019)۔' : 'چھت کا میزاب جو پانی حجر کی طرف بہاتا ہے، قریش نے پہلی بار چھت بناتے وقت لگایا (KAA-019)۔' });
    }
    /* Western doorway — only while it was actually open (Ibn al-Zubayr).
       Al-Ḥajjāj walled it up (KAA-015): nothing is drawn or pinned there
       from that rebuilding onward, so it cannot read as a standing doorway. */
    if (S.west > 0.5) {
      var atWest = lpw(HOUSE.doorX, dY + 2.9, zS - 0.35);
      LABELS.push({ k: 'hsWest_' + ei, ph: [ei], anchor: 'dot', at: atWest, when: facing(atWest, -DIAG, -DIAG),
        en: 'Western Doorway', ur: 'مغربی دروازہ', ar: 'الباب الغربي',
        descEn: 'The western door at ground level, facing the eastern door (KAA-013).',
        descUr: 'زمین کی سطح پر مغربی دروازہ، مشرقی دروازے کے سامنے (KAA-013)۔' });
    }
    /* Maqam — always */
    LABELS.push({ k: 'hsMaqam_' + ei, ph: [ei], anchor: 'dot', at: [MAQAM[0], S.maqam === 2 ? 2.8 : 1.6, MAQAM[1]],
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
  LABELS.push({ k: 'revealWhole_2', at: mirrorPoint([-4.5, 11.4, 4.5]), ph: [2], cls: 'is-reveal', tr: null,
    en: 'full foundation · nothing is missing here: the House stands on the whole rectangle',
    ur: 'پوری بنیاد · یہاں کچھ غائب نہیں: گھر پورے مستطیل پر کھڑا ہے',
    when: function () { return LENS.reveal === true; } });
  /* the inside cutaway adds one note naming the three pillars */
  [3, 4, 5, 6].forEach(function (ei) {
    LABELS.push({ k: 'insideNote_' + ei, at: mirrorPoint([0.0, 5.2, 0.6]), ph: [ei], cls: 'is-reveal is-inside', tr: null,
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
  /* One considered vantage per era, with a deliberate portrait framing: the
     wide view stands inside the open court near eye level (so the arcade,
     Hijr, maqam and Black Stone sit in a real space, not a tabletop model);
     the tall phone view climbs inside the court so the whole plan reads,
     above the arcade roof and clear of the lens plate. The slow move is a
     breath, not a dolly. */
  function eraShot(p, l, pp, pl) {
    var out = [{
      t0: 0, t1: 1.001,
      p0: [p[0] + 0.9, p[1] + 0.35, p[2]], p1: p, l0: l, l1: l,
      portrait: {
        p0: [pp[0] + 0.55, pp[1] + 0.25, pp[2]], p1: pp, l0: pl, l1: pl
      }
    }];
    /* the whole field is reflected in local x; mirror every camera endpoint
       so the saved composition is the correct-hand view of the same shot */
    var shot = out[0], portrait = shot.portrait;
    shot.p0 = mirrorPoint(shot.p0); shot.p1 = mirrorPoint(shot.p1);
    shot.l0 = mirrorPoint(shot.l0); shot.l1 = mirrorPoint(shot.l1);
    portrait.p0 = mirrorPoint(portrait.p0); portrait.p1 = mirrorPoint(portrait.p1);
    portrait.l0 = mirrorPoint(portrait.l0); portrait.l1 = mirrorPoint(portrait.l1);
    return out;
  }
  var SHOTS = {
    ibrahim:  eraShot([25, 7.0, 19.5], [0, 2.8, 0], [44, 14.0, 38], [-1.9, 2.2, 1.9]),
    quraysh:  eraShot([26, 6.6, 21], [0, 4.0, 0], [42, 14.0, 36], [-1.4, 2.8, 1.2]),
    zubayr:   eraShot([31, 7.0, 24], [0, 5.5, 0], [45, 16.0, 39], [-1.9, 3.4, 1.9]),
    hajjaj:   eraShot([29, 6.5, 23], [0, 5.1, 0], [45, 15.0, 38], [-1.4, 3.0, 1.2]),
    ottoman:  eraShot([44, 28.0, 16], [0, 5.0, 0], [40, 20.0, 12], [0, 3.0, 0]),
    saudi:    eraShot([46, 32.0, 24], [0, 5.0, 0], [42, 22.0, 12], [0, 3.0, 0]),
    present:  eraShot([30, 4.5, 26.5], [0, 4.3, 0], [36, 25.0, 30], [-2.6, 2.6, 2.2])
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
