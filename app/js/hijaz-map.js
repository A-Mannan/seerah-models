/* seerah-models · the Ḥijāz survey map.
   One hand-drawn sheet shared by the gate and the eight model pages that carry
   it: the Red Sea coast, the two holy cities, the caravan road north, and the
   nine fields of the series as brass markers. The Hijrah is drawn along the
   sea-shore road the guide took (HIJ-015, CERTAIN); bearings follow the
   country, distances are compressed, and Muʿtah, a thousand kilometres north,
   continues on its own Levant sheet, the way a survey carries what does not
   fit the frame.

   The sheet opens where you stand: each model page focuses its own field
   (a viewBox move, so a phone gets the same close framing as a desk), the
   other marks step back, and one control gives the whole road back. The map
   speaks for itself: no article, no cards, only the sheet. */
(function () {
  'use strict';

  var W = 940, H = 660;

  /* the fields: brass markers; Muʿtah lives on the Levant sheet.
     lx/ly is where each name sits, placed in clear ground and tied to its
     marker with a leader where the ground is crowded (a survey sets names in
     the open, never across a road). */
  var FIELDS = [
    { key: 'hijrah',  x: 200, y: 462, en: 'the Hijrah', ar: 'الهجرة', ur: 'ہجرت', route: true },
    { key: 'badr',    x: 168, y: 326, lx: 184, ly: 352, lead: 'M172,332 L180,347', en: 'Badr',    ar: 'بدر',    ur: 'بدر' },
    { key: 'uhud',    x: 270, y: 218, lx: 286, ly: 204, en: 'Uhud',    ar: 'أُحد',   ur: 'اُحد' },
    { key: 'khandaq', x: 244, y: 268, lx: 256, ly: 286, en: 'Khandaq', ar: 'الخندق', ur: 'خندق' },
    { key: 'khaybar', x: 300, y: 150, lx: 314, ly: 154, en: 'Khaybar', ar: 'خيبر',   ur: 'خیبر' },
    { key: 'masjid',  x: 262, y: 242, lx: 274, ly: 248, en: 'Masjid an-Nabawī', ar: 'المسجد النبوي', ur: 'مسجد نبوی',
      city: { en: 'Madinah', ur: 'مدینہ', x: 246, y: 232, anchor: 'end' }, hitW: 142 },
    { key: 'makkah',  x: 280, y: 492, lx: 292, ly: 530, lead: 'M282,496 L289,520', en: 'Makkah',  ar: 'مكة',    ur: 'مکہ' },
    { key: 'hunayn',  x: 312, y: 476, lx: 330, ly: 462, lead: 'M318,470 L326,464', en: 'Hunayn', ar: 'حنين', ur: 'حنین' },
    { key: 'kaaba',   x: 256, y: 500, lx: 176, ly: 502, lead: 'M248,500 L232,501', en: 'The Kaaba', ar: 'الكعبة', ur: 'کعبہ' },
    { key: 'mutah',   x: 790, y: 120, lx: 804, ly: 116, en: 'Muʿtah', ar: 'مؤتة',   ur: 'مؤتہ', inset: true }
  ];

  /* where each field's sheet opens: centre and zoom of the viewBox move */
  var FOCUS = {
    hijrah:  { cx: 212, cy: 386, s: 1.7 },
    badr:    { cx: 172, cy: 330, s: 2.3 },
    uhud:    { cx: 266, cy: 232, s: 2.5 },
    khandaq: { cx: 254, cy: 252, s: 2.6 },
    khaybar: { cx: 284, cy: 196, s: 2.2 },
    masjid:  { cx: 268, cy: 242, s: 2.3 },
    makkah:  { cx: 292, cy: 486, s: 2.4 },
    hunayn:  { cx: 300, cy: 482, s: 2.8 },
    kaaba:   { cx: 268, cy: 492, s: 2.7 },
    mutah:   { cx: 786, cy: 126, s: 2.7 }
  };

  var T = {
    en: {
      sea: 'the Red Sea', levant: 'to the Levant', road: 'the caravan road to the Levant',
      madinah: 'Madinah', taif: 'Taif', thawr: 'Thawr', levantSheet: 'the Levant sheet · distances compressed',
      keyRoute: 'the Hijrah · 1 AH', keyField: 'a field of the series', keyCity: 'a city', keyRoad: 'the caravan road',
      sheet: 'the Ḥijāz · a survey', ariaFocus: 'open the model',
      mapAria: 'The Ḥijāz survey: the Red Sea coast, Madinah and Makkah, and the nine fields of the series'
    },
    ur: {
      sea: 'بحیرہ احمر', levant: 'شام کی طرف', road: 'شام کا قافلہ راستہ',
      madinah: 'مدینہ', taif: 'طائف', thawr: 'غارِ ثور', levantSheet: 'شام کا شیٹ · فاصلے مختصر',
      keyRoute: 'ہجرت · ۱ ہجری', keyField: 'سلسلے کا ایک میدان', keyCity: 'ایک شہر', keyRoad: 'قافلہ راستہ',
      sheet: 'الحجاز · نقشہ', ariaFocus: 'نمونہ کھولیں',
      mapAria: 'الحجاز کا نقشہ: بحیرہ احمر کا ساحل، مدینہ اور مکہ، اور سلسلے کے نو میدان'
    }
  };

  function text(x, y, cls, en, ur, anchor) {
    return '<text class="' + cls + '" x="' + x + '" y="' + y + '"' +
      (anchor ? ' text-anchor="' + anchor + '"' : '') +
      ' data-en="' + en + '" data-ur="' + ur + '">' + en + '</text>';
  }

  /* every field but Badr and the Kaaba is locked while the lane is rebuilt */
  var LOCKED_FIELDS = ['hijrah', 'uhud', 'khandaq', 'khaybar', 'mutah', 'makkah', 'hunayn', 'masjid'];
  FIELDS.forEach(function (f) { f.locked = LOCKED_FIELDS.indexOf(f.key) >= 0; });

  function fieldMarker(f, link) {
    var lx = f.lx === undefined ? f.x + 13 : f.lx;
    var ly = f.ly === undefined ? f.y - 4 : f.ly;
    var glyph = 'M' + f.x + ',' + (f.y - 7.5) + 'L' + (f.x + 7) + ',' + f.y + 'L' + f.x + ',' + (f.y + 7.5) + 'L' + (f.x - 7) + ',' + f.y + 'Z';
    var hitW = f.hitW || 104;
    var hitTop = ly - 12;
    var hitH = 50;
    var spoken = (f.city ? f.city.en + ' · ' : '') + f.en;
    /* the whole name is the door, not just the 14 px diamond: the two clear
       pads are inert on a pointer device and take over on a phone */
    return '<g class="hmap-m hmap-field' + (f.locked ? ' is-locked' : '') + '" data-key="' + f.key + '">' +
      '<a class="hmap-hit" href="' + link + '" tabindex="0" role="link" draggable="false" aria-label="' + spoken + (f.locked ? ', under rebuild' : '') + ', ' + T.en.ariaFocus + '">' +
      (f.lead ? '<path class="hmap-leader" d="' + f.lead + '"/>' : '') +
      '<circle class="hmap-tap" cx="' + f.x + '" cy="' + f.y + '" r="18"/>' +
      '<path class="hmap-g" d="' + glyph + '"/>' +
      '<rect class="hmap-tap" x="' + (lx - 4) + '" y="' + (hitTop) + '" width="' + hitW + '" height="' + hitH + '" rx="2"/>' +
      (f.city ? '<rect class="hmap-tap" x="' + (f.city.x - 62) + '" y="' + (f.city.y - 14) + '" width="66" height="28" rx="2"/>' +
        text(f.city.x, f.city.y, 'hmap-tiny hmap-city-name', f.city.en, f.city.ur, f.city.anchor || 'start') : '') +
      text(lx, ly, 'hmap-en', f.en, f.ur, 'start') +
      '<text class="hmap-ar" x="' + lx + '" y="' + (ly + 15) + '"' +
      ' lang="ar" dir="rtl">' + f.ar + '</text>' +
      '</a>' +
      '</g>';
  }

  function svg(links) {
    var s = '';
    var i;
    for (i = 0; i < FIELDS.length; i++) {
      if (!FIELDS[i].route) s += fieldMarker(FIELDS[i], links[FIELDS[i].key] || '#');
    }
    /* the caravan road, drawn twice: once as the line, once as its label rail */
    var ROAD = 'M280,492 C238,466 196,438 164,410 C138,388 120,356 112,334 Q140,324 168,326 C202,306 236,274 262,242 C270,216 276,186 281,158 C286,124 290,90 292,58';
    var coast = 'M50,34 L46,66 L49,96 L58,132 L68,162 L76,190 L84,222 L88,252 L94,284 L101,310 L108,330 L116,352 L124,372 L130,394 L138,424 L146,458 L152,492 L160,528 L170,570 L180,616';
    /* water-lining: two inner echoes of the coast, the surveyor's hand */
    var lining = coast.replace(/L(\d+),/g, function (m, x) { return 'L' + (+x + 7) + ','; });
    var lining2 = coast.replace(/L(\d+),/g, function (m, x) { return 'L' + (+x + 16) + ','; });
    return (
    '<svg class="hmap-svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid meet" role="group" aria-label="' + T.en.mapAria + '">' +
      '<defs><path id="hmap-roadpath" d="' + ROAD + '" fill="none"/></defs>' +
      /* land, sea, the coast and its lining */
      '<rect class="hmap-land" x="0" y="0" width="' + W + '" height="' + H + '"/>' +
      '<path class="hmap-sea" d="M0,0 L70,0 C64,14 58,26 50,34 L46,66 L49,96 L58,132 L68,162 L76,190 L84,222 L88,252 L94,284 L101,310 L108,330 L116,352 L124,372 L130,394 L138,424 L146,458 L152,492 L160,528 L170,570 L180,616 L186,660 L0,660 Z"/>' +
      '<path class="hmap-coast" d="' + coast + '"/>' +
      '<path class="hmap-lining" d="' + lining + '"/>' +
      '<path class="hmap-lining hmap-lining2" d="' + lining2 + '"/>' +
      /* the dunes: a quiet hatch where nothing else is drawn */
      '<g class="hmap-dunes">' +
        /* the quarter east of Badr: the focus crop must not read as blank paper */
        '<path d="M340,318 h12 M364,312 h9 M350,338 h10"/>' +
        '<path d="M356,386 h11 M380,380 h9 M366,404 h10"/>' +
        '<path d="M344,262 h10 M368,256 h12 M352,280 h9"/>' +
        '<path d="M420,300 h11 M444,296 h9 M470,304 h12"/>' +
        '<path d="M520,430 h12 M546,424 h9 M510,446 h10"/>' +
        '<path d="M600,250 h10 M624,244 h12 M608,266 h9"/>' +
        '<path d="M470,540 h11 M494,534 h9 M520,546 h12"/>' +
        '<path d="M690,410 h10 M714,404 h12 M700,426 h9"/>' +
        '<path d="M520,120 h12 M546,114 h9 M560,132 h10"/>' +
        '<path d="M420,80 h11 M446,74 h9"/>' +
        '<path d="M740,300 h10 M764,294 h12"/>' +
      '</g>' +
      /* the sheet frame: hairline and corner ticks, like a drawn plate */
      '<g class="hmap-plate"><rect x="9" y="9" width="' + (W - 18) + '" height="' + (H - 18) + '"/>' +
        '<path d="M9,26 v-17 h17 M' + (W - 26) + ',9 h17 v17 M' + (W - 9) + ',' + (H - 26) + ' v17 h-17 M26,' + (H - 9) + ' h-17 v-17"/>' +
      '</g>' +
      /* the caravan road north, with the survey break where it leaves the sheet */
      '<path class="hmap-road" d="' + ROAD + '"/>' +
      '<path class="hmap-break" d="M285,66 l9,-5 M290,71 l9,-5"/>' +
      text(306, 50, 'hmap-road-t', T.en.road, T.ur.road, 'start') +
      /* the Khaybar spur */
      '<path class="hmap-spur" d="M281,158 Q290,152 300,150"/>' +
      /* the Hijrah: the shore road the guide took (HIJ-015) */
      '<path class="hmap-hijrah" d="M280,492 C284,502 288,509 290,514 C268,528 228,538 196,528 C174,520 162,506 166,494 C160,478 156,464 150,452 C146,438 148,426 150,414 C152,398 152,384 150,380 C152,368 156,356 168,338 C178,322 196,304 208,292 C218,280 228,268 242,254 C250,248 256,244 262,242"/>' +
      /* the road is itself a field: its label is the door and the focus mark */
      '<g class="hmap-m hmap-field hmap-route" data-key="hijrah">' +
        '<a class="hmap-hit" href="' + (links.hijrah || '#') + '" role="link" draggable="false" aria-label="the Hijrah, open the model">' +
          '<rect class="hmap-route-hit" x="184" y="438" width="116" height="52"/>' +
          '<text class="hmap-hijrah-t" x="200" y="462" data-en="the Hijrah · 1 AH" data-ur="ہجرت · ۱ ہجری">the Hijrah · 1 AH</text>' +
          '<text class="hmap-hijrah-ar" x="200" y="476" lang="ar" dir="rtl">الهجرة</text>' +
          '<path class="hmap-leader" d="M198,458 C182,454 170,450 160,446"/>' +
        '</a>' +
      '</g>' +
      '<g class="hmap-city">' +
      '<circle class="hmap-dot" cx="290" cy="514" r="2"/>' +
      '<path class="hmap-leader" d="M287,518 L264,540"/>' +
      text(260, 547, 'hmap-tiny', T.en.thawr, T.ur.thawr, 'end') +
      '</g>' +
      '<circle class="hmap-dot" cx="242" cy="254" r="1.8"/>' +
      /* the city of Taif; Madinah is the mosque field above */
      '<g class="hmap-city"><circle cx="352" cy="490" r="3.2"/>' +
      '<path class="hmap-leader" d="M356,494 L382,536"/>' +
      text(386, 544, 'hmap-en hmap-city-t', T.en.taif, T.ur.taif, 'start') +
      '<text class="hmap-ar" x="386" y="559" lang="ar" dir="rtl">الطائف</text></g>' +
      /* the hills: Uhud's massif and the Sarāt above Ṭāʾif */
      '<path class="hmap-hill" d="M320,198 l6,-6 l6,6 M330,204 l6,-6 l6,6"/>' +
      '<path class="hmap-hill" d="M392,508 l6,-6 l6,6 M402,514 l6,-6 l6,6"/>' +
      /* the sea's name, set the way charts set it */
      '<text class="hmap-sea-t" x="104" y="540" transform="rotate(-73 104 540)" data-en="' + T.en.sea + '" data-ur="' + T.ur.sea + '">' + T.en.sea + '</text>' +
      '<text class="hmap-sea-ar" x="88" y="540" transform="rotate(-73 88 540)" lang="ar" dir="rtl">البحر الأحمر</text>' +
      /* the key, set in the empty quarter: what the marks mean, once */
      '<g class="hmap-key">' +
        '<path class="hmap-hijrah" d="M662,438 h30"/>' +
        text(704, 442, 'hmap-key-t', T.en.keyRoute, T.ur.keyRoute, 'start') +
        '<path class="hmap-g" d="M677,464 l7,7 l-7,7 l-7,-7 z"/>' +
        text(704, 476, 'hmap-key-t', T.en.keyField, T.ur.keyField, 'start') +
        '<circle class="hmap-city-c" cx="677" cy="506" r="4.5"/>' +
        text(704, 510, 'hmap-key-t', T.en.keyCity, T.ur.keyCity, 'start') +
        '<path class="hmap-road" d="M662,536 h30"/>' +
        text(704, 540, 'hmap-key-t', T.en.keyRoad, T.ur.keyRoad, 'start') +
      '</g>' +
      /* the Levant sheet: Muʿtah is a thousand kilometres north */
      '<g class="hmap-inset">' +
        '<rect x="640" y="36" width="276" height="172"/>' +
        text(652, 57, 'hmap-tiny hmap-inset-t', T.en.levantSheet, T.ur.levantSheet, 'start') +
        '<path class="hmap-break" d="M643,124 l8,-6 M649,129 l8,-6"/>' +
        '<path class="hmap-road" d="M640,120 C672,118 692,116 708,114 C726,112 748,116 768,118 C776,119 783,120 790,120 C826,122 870,119 916,115"/>' +
        '<path class="hmap-wadi" d="M700,96 C716,102 730,108 744,113 M700,132 C716,126 730,120 744,115"/>' +
      '</g>' +
      /* north */
      '<path class="hmap-north" d="M880,606 L880,580 M875,588 L880,580 L885,588"/>' +
      text(880, 572, 'hmap-north-t', 'N', 'N', 'middle') +
      s +
    '</svg>');
  }

  function mount(root, opts) {
    opts = opts || {};
    var links = opts.links || {};
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    root.innerHTML = svg(links);
    var svgEl = root.querySelector('.hmap-svg');
    var inset = root.querySelector('.hmap-inset');
    root.setAttribute('lang', opts.lang || 'en');
    svgEl.setAttribute('lang', opts.lang || 'en');
    svgEl.setAttribute('aria-label', T[(opts.lang === 'ur') ? 'ur' : 'en'].mapAria);
    /* the sheet is dragged, not read as running text: a press must never paint
       a selection across every name on the plate */
    svgEl.addEventListener('selectstart', function (e) { e.preventDefault(); });
    svgEl.addEventListener('dragstart', function (e) { e.preventDefault(); });
    var mode = 'survey';
    var currentKey = opts.current || null;
    var raf = null;

    function eachField(fn) {
      var list = root.querySelectorAll('.hmap-field');
      for (var i = 0; i < list.length; i++) fn(list[i]);
    }

    function setCurrent(key) {
      currentKey = key || currentKey;
      eachField(function (g) {
        var here = g.getAttribute('data-key') === currentKey;
        g.classList.toggle('is-here', here);
        var a = g.querySelector('.hmap-hit');
        if (here) a.setAttribute('aria-current', 'page');
        else a.removeAttribute('aria-current');
      });
      inset.classList.toggle('is-here-host', !!currentKey && currentKey === 'mutah');
      root.classList.toggle('is-route', currentKey === 'hijrah');
      svgEl.classList.toggle('is-route', currentKey === 'hijrah');
    }
    if (opts.current) setCurrent(opts.current);

    /* the viewBox is the sheet's camera: it pans, it zooms, it travels */
    function clampBox(box) {
      /* keep the caller's aspect: a portrait crop is a legitimate sheet */
      var w = Math.max(70, Math.min(W, box[2]));
      var h = Math.max(70, Math.min(H, box[3]));
      var x = Math.max(0, Math.min(W - w, box[0]));
      var y = Math.max(0, Math.min(H - h, box[1]));
      return [x, y, w, h];
    }
    function frameAspect() {
      var r = svgEl.getBoundingClientRect();
      return (r.width > 0 && r.height > 0) ? r.width / r.height : W / H;
    }
    /* a phone holds a portrait sheet. The crop takes the frame's own aspect,
       so the drawing fills it instead of floating as a letterboxed strip;
       the viewBox is still a camera move, not a second drawing. */
    function portraitCrop(cx, cy, width) {
      var a = frameAspect();
      if (a >= 1) return null;
      var w = Math.max(70, Math.min(W, width));
      var h = w / a;
      if (h > H) { h = H; w = h * a; }
      return clampBox([cx - w / 2, cy - h / 2, w, h]);
    }
    function targetBox(key) {
      var f = FOCUS[key];
      if (!f) return [0, 0, W, H];
      var a = frameAspect();
      if (a < 1) {
        /* a portrait frame takes a portrait crop: 300 units on a phone (large
           names, one field), 408 on a tablet (the field and its neighbours) */
        var crop = portraitCrop(f.cx, f.cy, window.innerWidth <= 700 ? 300 : 408);
        if (crop) return crop;
      }
      return clampBox([f.cx - W / f.s / 2, f.cy - H / f.s / 2, W / f.s, H / f.s]);
    }
    function surveyBox() {
      var a = frameAspect();
      if (a < 1) {
        /* the west sheet: the shore road and every field except Muʿtah,
           whose Levant door is printed in the foot. The crop fills the frame;
           on a landscape screen the whole sheet still fits as an overview. */
        var crop = portraitCrop(260, H / 2, Math.max(300, H * a));
        if (crop) return crop;
      }
      return [0, 0, W, H];
    }
    function curBox() {
      var v = (svgEl.getAttribute('viewBox') || '0 0 ' + W + ' ' + H).split(/\s+/).map(Number);
      return v;
    }
    /* a survey never crops a name: labels that cross the frame edge step out
       whole, so the focus crop reads as drawn rather than clipped */
    function cullText() {
      var host = svgEl.getBoundingClientRect();
      var texts = svgEl.querySelectorAll('text');
      for (var i = 0; i < texts.length; i++) {
        var r = texts[i].getBoundingClientRect();
        var clipped = r.width > 0 && (r.left < host.left - 0.5 || r.right > host.right + 0.5 ||
          r.top < host.top - 0.5 || r.bottom > host.bottom + 0.5);
        texts[i].classList.toggle('is-clipped', clipped);
      }
      /* a marker keeps its name pair or none: half a bilingual label is worse
         than a bare brass mark */
      var groups = svgEl.querySelectorAll('.hmap-m, .hmap-city');
      for (var g = 0; g < groups.length; g++) {
        var gt = groups[g].querySelectorAll('text');
        var cut = false;
        for (var k = 0; k < gt.length; k++) if (gt[k].classList.contains('is-clipped')) cut = true;
        groups[g].classList.toggle('is-cropped', cut);
      }
    }
    function setBox(box) {
      var b = clampBox(box);
      svgEl.setAttribute('viewBox', b.map(function (n) { return n.toFixed(2); }).join(' '));
      /* a cropped view hides a mark whose name had to be culled, so the sheet
         never shows an unlabeled brass diamond */
      svgEl.classList.toggle('is-crop', b[2] < W - 1 || b[3] < H - 1);
      cullText();
    }
    function stop() { if (raf) { window.cancelAnimationFrame(raf); raf = null; } }
    function tweenBox(to) {
      stop();
      var from = curBox();
      var d = [to[0] - from[0], to[1] - from[1], to[2] - from[2], to[3] - from[3]];
      if (reduce || !d.some(function (x) { return Math.abs(x) > 0.5; })) {
        svgEl.setAttribute('viewBox', to.join(' '));
        cullText();
        return;
      }
      var t0 = performance.now(), dur = 760;
      function step(now) {
        var t = Math.min(1, (now - t0) / dur);
        var e = 1 - Math.pow(1 - t, 3);
        svgEl.setAttribute('viewBox',
          [from[0] + d[0] * e, from[1] + d[1] * e, from[2] + d[2] * e, from[3] + d[3] * e]
            .map(function (n) { return n.toFixed(2); }).join(' '));
        cullText();
        if (t < 1) raf = window.requestAnimationFrame(step);
        else raf = null;
      }
      raf = window.requestAnimationFrame(step);
    }

    /* the sheet is an instrument, not a picture: drag it, roll into it, and a
       double-click carries it home. Panning away hands it to you: the marks
       step back out, and the host is told so its caption follows. */
    function goFree() {
      if (mode === 'free') return;
      mode = 'free';
      root.classList.remove('is-focus');
      svgEl.classList.remove('has-focus');
      if (opts.onMode) opts.onMode('free');
    }
    var drag = null;
    var pinch = null;
    svgEl.addEventListener('pointerdown', function (e) {
      if (window.getSelection) {
        var sel = window.getSelection();
        if (sel && sel.rangeCount) sel.removeAllRanges();
      }
      if (e.target.closest && e.target.closest('.hmap-hit')) return;
      if (!drag) drag = { pts: {}, last: null, moved: 0 };
      drag.pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      drag.last = { x: e.clientX, y: e.clientY };
      if (Object.keys(drag.pts).length === 2) {
        var ids2 = Object.keys(drag.pts);
        var a = drag.pts[ids2[0]], b = drag.pts[ids2[1]];
        var rect0 = svgEl.getBoundingClientRect();
        var box0 = curBox();
        var rx0 = ((a.x + b.x) / 2 - rect0.left) / Math.max(1, rect0.width);
        var ry0 = ((a.y + b.y) / 2 - rect0.top) / Math.max(1, rect0.height);
        pinch = {
          d: Math.hypot(a.x - b.x, a.y - b.y),
          box: box0,
          /* the sheet point under the fingers when the pinch starts: it stays
             under them while they spread, so a phone zooms where it touches */
          ax: box0[0] + rx0 * box0[2],
          ay: box0[1] + ry0 * box0[3]
        };
      }
      stop();
      svgEl.classList.add('is-grabbing');
      svgEl.setPointerCapture(e.pointerId);
    });
    svgEl.addEventListener('pointermove', function (e) {
      if (!drag || !drag.pts[e.pointerId]) return;
      drag.pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      var ids = Object.keys(drag.pts);
      if (ids.length >= 2 && pinch) {
        var a = drag.pts[ids[0]], b = drag.pts[ids[1]];
        var d0 = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinch.d > 0 && d0 > 0) {
          var s = pinch.d / d0;
          var rect1 = svgEl.getBoundingClientRect();
          var rx1 = ((a.x + b.x) / 2 - rect1.left) / Math.max(1, rect1.width);
          var ry1 = ((a.y + b.y) / 2 - rect1.top) / Math.max(1, rect1.height);
          var nw = pinch.box[2] * s, nh = pinch.box[3] * s;
          setBox([pinch.ax - rx1 * nw, pinch.ay - ry1 * nh, nw, nh]);
          goFree();
        }
        return;
      }
      if (ids.length !== 1 || !drag.last) return;
      var box = curBox();
      var rect = svgEl.getBoundingClientRect();
      var sx = box[2] / Math.max(1, rect.width), sy = box[3] / Math.max(1, rect.height);
      drag.moved += Math.abs(e.clientX - drag.last.x) + Math.abs(e.clientY - drag.last.y);
      setBox([box[0] - (e.clientX - drag.last.x) * sx, box[1] - (e.clientY - drag.last.y) * sy, box[2], box[3]]);
      drag.last = { x: e.clientX, y: e.clientY };
      if (drag.moved > 7) goFree();
    });
    function endPointer(e) {
      if (drag && drag.pts) delete drag.pts[e.pointerId];
      if (!drag) return;
      var left = Object.keys(drag.pts);
      if (left.length === 1) {
        /* one finger lifted: the other keeps the sheet, but from its own
           current position, not from the lifted finger's last point */
        drag.last = drag.pts[left[0]];
        pinch = null;
        return;
      }
      if (left.length === 0) {
        drag = null;
        pinch = null;
        svgEl.classList.remove('is-grabbing');
      }
    }
    svgEl.addEventListener('pointerup', endPointer);
    svgEl.addEventListener('pointercancel', endPointer);
    svgEl.addEventListener('wheel', function (e) {
      e.preventDefault();
      stop();
      var box = curBox();
      var rect = svgEl.getBoundingClientRect();
      var wx = box[0] + ((e.clientX - rect.left) / Math.max(1, rect.width)) * box[2];
      var wy = box[1] + ((e.clientY - rect.top) / Math.max(1, rect.height)) * box[3];
      var dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 100 : 1);
      var f = Math.pow(1.13, dy > 0 ? 1 : -1);
      var w = Math.max(70, Math.min(W, box[2] * f));
      var s = w / box[2];
      setBox([wx - (wx - box[0]) * s, wy - (wy - box[1]) * s, w, box[3] * s]);
      goFree();
    }, { passive: false });
    svgEl.addEventListener('dblclick', function (e) {
      if (e.target.closest && e.target.closest('.hmap-hit')) return;
      if (currentKey) focus(currentKey);
      else survey();
    });

    function focus(key, instant) {
      mode = 'focus';
      root.classList.add('is-focus');
      svgEl.classList.add('has-focus');
      if (instant) { stop(); setBox(targetBox(key)); }
      else tweenBox(targetBox(key));
      if (opts.onMode) opts.onMode('focus');
    }
    function survey(instant) {
      mode = 'survey';
      root.classList.remove('is-focus');
      svgEl.classList.remove('has-focus');
      if (instant) { stop(); setBox(surveyBox()); }
      else tweenBox(surveyBox());
      if (opts.onMode) opts.onMode('survey');
    }

    function setLang(lang) {
      root.setAttribute('lang', lang === 'ur' ? 'ur' : 'en');
      svgEl.setAttribute('lang', lang === 'ur' ? 'ur' : 'en');
      var dict = T[lang === 'ur' ? 'ur' : 'en'];
      svgEl.setAttribute('aria-label', dict.mapAria);
      var texts = root.querySelectorAll('text[data-en]');
      for (var i = 0; i < texts.length; i++) {
        var t = texts[i];
        var tp = t.querySelector('textPath');
        var want = lang === 'ur' ? (t.getAttribute('data-ur') || t.getAttribute('data-en')) : t.getAttribute('data-en');
        if (tp) tp.textContent = want;
        else t.textContent = want;
      }
      eachField(function (g) {
        var a = g.querySelector('.hmap-hit');
        var f = null;
        for (var k = 0; k < FIELDS.length; k++) if (FIELDS[k].key === g.getAttribute('data-key')) f = FIELDS[k];
        if (a && f) {
          var nm = lang === 'ur' ? f.ur : f.en;
          if (f.city) nm = (lang === 'ur' ? f.city.ur : f.city.en) + ' · ' + nm;
          a.setAttribute('aria-label', nm + ', ' + dict.ariaFocus);
        }
      });
      return dict;
    }

    /* the sheet is measured when it becomes visible: a dialog that opens
       after mount gets the same label cull as a resize. If the frame's shape
       changes (phone rotation), a structured view refits; a free pan is the
       reader's and is left alone. */
    var lastAspect = 0;
    function handleResize() {
      cullText();
      var a = frameAspect();
      if (Math.abs(a - lastAspect) < 0.06) return;
      lastAspect = a;
      if (mode === 'focus') { stop(); setBox(targetBox(currentKey)); }
      else if (mode === 'survey') { stop(); setBox(surveyBox()); }
    }
    if (window.ResizeObserver) new ResizeObserver(handleResize).observe(svgEl);
    else window.addEventListener('resize', handleResize);

    return {
      setCurrent: setCurrent,
      setLang: setLang,
      focus: focus,
      survey: survey,
      mode: function () { return mode; }
    };
  }

  window.HIJAZ_MAP = { fields: FIELDS, mount: mount };
})();
