/* seerah-models · the battle shell.
   One instrument for every battle page: play, timeline, scrub, speed, restart,
   language (English / Urdu, right-to-left), sound, the phase caption and the
   four-field index. The page supplies window.BATTLE_PAGE; the battle module
   supplies window.BATTLE. Nothing here knows which battle it is on. */
(function () {
  'use strict';
  var page = window.BATTLE_PAGE || {};
  var B = window.BATTLE;
  var booted = false;

  function $(s) { return document.querySelector(s); }
  function el(tag, cls, txt) {
    var d = document.createElement(tag);
    if (cls) d.className = cls;
    if (txt !== undefined) d.textContent = txt;
    return d;
  }

  var ARROW = '<svg viewBox="0 0 30 16" aria-hidden="true" focusable="false"><path d="M0 8h27M20 1l7 7-7 7" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
  var SIGIL = '<svg viewBox="0 0 20 22" aria-hidden="true" focusable="false"><rect x="8.6" y="1" width="1.8" height="20" fill="currentColor"/><rect x="10.4" y="3" width="8.6" height="6" fill="currentColor"/></svg>';

  /* the seven live fields: the only shared content in the shell */
  var ATLAS = [
    {
      key: 'hijrah', href: '../hijrah/index.html', ar: 'الهجرة',
      year: { en: '1 AH', ur: '۱ ہجری' },
      name: { en: 'Hijrah', ur: 'ہجرت' },
      place: { en: 'the migration', ur: 'ہجرت' }
    },
    {
      key: 'badr', href: '../badr/index.html', ar: 'بدر',
      year: { en: '2 AH', ur: '۲ ہجری' },
      name: { en: 'Badr', ur: 'بدر' },
      place: { en: 'the wells', ur: 'کنویں' }
    },
    {
      key: 'uhud', href: '../uhud/index.html', ar: 'أُحد',
      year: { en: '3 AH', ur: '۳ ہجری' },
      name: { en: 'Uhud', ur: 'اُحد' },
      place: { en: 'the archers’ hill', ur: 'تیر اندازوں کی پہاڑی' }
    },
    {
      key: 'khandaq', href: '../khandaq/index.html', ar: 'الخندق',
      year: { en: '5 AH', ur: '۵ ہجری' },
      name: { en: 'Khandaq', ur: 'خندق' },
      place: { en: 'the trench', ur: 'دفاعی خندق' }
    },
    {
      key: 'khaybar', href: '../khaybar/index.html', ar: 'خيبر',
      year: { en: '7 AH', ur: '۷ ہجری' },
      name: { en: 'Khaybar', ur: 'خیبر' },
      place: { en: 'the forts', ur: 'قلعے' }
    },
    {
      key: 'mutah', href: '../mutah/index.html', ar: 'مؤتة',
      year: { en: '8 AH', ur: '۸ ہجری' },
      name: { en: 'Muʿtah', ur: 'مؤتہ' },
      place: { en: 'the dry wādī', ur: 'خشک وادی' }
    },
    {
      key: 'makkah', href: '../makkah/index.html', ar: 'مكة',
      year: { en: '8 AH', ur: '۸ ہجری' },
      name: { en: 'Makkah', ur: 'مکہ' },
      place: { en: 'the opened city', ur: 'شہرِ فتح' }
    },
    {
      key: 'hunayn', href: '../hunayn/index.html', ar: 'حنين',
      year: { en: '8 AH', ur: '۸ ہجری' },
      name: { en: 'Ḥunayn', ur: 'حنین' },
      place: { en: 'the narrow valley', ur: 'تنگ وادی' }
    },
    {
      key: 'masjid', href: '../masjid/index.html', ar: 'المسجد النبوي',
      year: { en: '1 AH – today', ur: '۱ ہجری – آج' },
      name: { en: 'Masjid an-Nabawī', ur: 'مسجد نبوی' },
      place: { en: 'fourteen centuries', ur: 'چودہ صدیاں' }
    }
  ];

  var TEXT = {
    en: {
      play: 'play', pause: 'pause', replay: 'replay',
      soundOn: 'sound on', soundOff: 'sound off',
      sound: 'sound', lang: 'اردو', battles: 'battles',
      restart: 'restart', speed: 'playback speed',
      walk: 'walk', orbit: 'orbit', walkAria: 'walk through the field', orbitAria: 'return to the model view',
      walkHint: 'WASD or arrows to walk · move the pointer or drag to look · Q/E turn · esc to return',
      walkHintDead: 'WASD to walk · Q/E turn · R/F look up/down · drag to look',
      walkLock: 'click the field to capture the mouse',
      walkHintTouch: 'left thumb to walk · drag the field to look',
      walkExit: 'leave',
      walkTurn: 'turn upright for the full field',
      close: 'close', here: 'here',
      homeAria: 'The Seerah Atlas, all nine fields',
      fieldKey: 'field key', tools: 'experience tools',
      timeline: 'battle timeline: drag to scrub',
      hint: 'drag to look · pinch or scroll to zoom · twist to turn',
      atlasKicker: 'the seerah atlas',
      atlasTitle: 'the nine fields',
      atlasNote: '1 AH – today · nine models, one engine',
      map: 'map',
      map3d: '3D survey',
      mapKicker: 'the seerah atlas',
      mapTitle: 'the Ḥijāz · a survey',
      mapNote: 'bearings true to the country · distances compressed · Mutah continues on the Levant sheet',
      mapWhole: 'the whole road',
      mapHere: 'your field',
      mapRoute: 'the route',
      mapFoot: 'the Hijrah follows the sea-shore road the guide took (HIJ-015) · every ledger on this map awaits owner review',
      ethic: 'Faceless figures throughout; the Prophet <span class="hon" lang="ar">ﷺ</span> is never depicted.',
      keys: '<b>space</b> play · <b>← →</b> scrub · <b>b</b> battles · <b>m</b> map · <b>esc</b> close',
      brand: 'badr <em>· the battle</em>',
      legendM: '<b>Muslims</b><span class="legend-detail"> · lightly equipped</span>',
      legendQ: '<b>Quraysh</b><span class="legend-detail"> · fully equipped</span>',
      phases: []
    },
    ur: {
      play: 'چلائیں', pause: 'وقفہ', replay: 'دوبارہ',
      soundOn: 'آواز چالو', soundOff: 'آواز بند',
      sound: 'آواز', lang: 'EN', battles: 'معرکے',
      restart: 'دوبارہ شروع', speed: 'رفتار',
      walk: 'چلیں', orbit: 'گردش', walkAria: 'میدان میں چل کر دیکھیں', orbitAria: 'نمونے کے منظر پر واپس',
      walkHint: 'چلنے کے لیے WASD یا تیر · دیکھنے کے لیے پوائنٹر یا گھسیٹیں · مڑنے کے لیے Q/E · واپسی کے لیے esc',
      walkHintDead: 'چلنے کے لیے WASD · مڑنے کے لیے Q/E · اوپر نیچے دیکھنے کے لیے R/F · گھسیٹ کر دیکھیں',
      walkLock: 'ماؤس پکڑنے کے لیے میدان پر کلک کریں',
      walkHintTouch: 'بائیں انگوٹھے سے چلیں · دیکھنے کے لیے گھسیٹیں',
      walkExit: 'واپس',
      walkTurn: 'پورا میدان: فون سیدھا رکھیں',
      close: 'بند کریں', here: 'یہاں',
      homeAria: 'اطلسِ سیرت، نو میدان',
      fieldKey: 'میدان کی علامات', tools: 'تجربے کے اختیارات',
      timeline: 'میدان کی ٹائم لائن: گھسیٹ کر آگے پیچھے کریں',
      hint: 'گھسیٹ کر دیکھیں · زوم کریں · موڑیں',
      atlasKicker: 'اطلسِ سیرت',
      atlasTitle: 'نو میدان',
      atlasNote: '۱ ہجری – آج · نو نمونے، ایک انجن',
      map: 'نقشہ',
      map3d: '3D نقشہ',
      mapKicker: 'اطلسِ سیرت',
      mapTitle: 'الحجاز، نقشہ',
      mapNote: 'سمتیں ملک کے مطابق · فاصلے مختصر کیے گئے ہیں · مؤتہ شام کے شیٹ پر جاری ہے',
      mapWhole: 'پورا نقشہ',
      mapHere: 'آپ کا میدان',
      mapRoute: 'راہ',
      mapFoot: 'ہجرت اُسی ساحل کے راستے پر ہے جو رہنما نے اختیار کیا (HIJ-015) · رجسٹر جائزۂِ مالک کے منتظر ہیں',
      ethic: 'تمام شکلیں بے چہرہ ہیں؛ نبی <span class="hon" lang="ar">ﷺ</span> کو کبھی نہیں دکھایا گیا۔',
      keys: '<b>اسپیس</b> چلائیں · <b>← →</b> آگے پیچھے · <b>b</b> معرکے · <b>m</b> نقشہ · <b>esc</b> بند',
      brand: 'بدر <em>· معرکۂ بدر</em>',
      legendM: '<b>مسلمان</b><span class="legend-detail"> · ہلکے اسلحے سے</span>',
      legendQ: '<b>قریش</b><span class="legend-detail"> · مکمل اسلحے سے</span>',
      phases: []
    }
  };

  var UR_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  function urNum(n) {
    return String(n).split('').map(function (d) { return UR_DIGITS[+d] || d; }).join('');
  }

  /* bounded boot: a scene script that never arrives must not leave a blank
     field pretending to be loading */
  var bootWatch = setTimeout(function () {
    if (window.BATTLE) return;
    var banner = document.getElementById('errBanner');
    if (banner) {
      banner.hidden = false;
      banner.setAttribute('role', 'alert');
      banner.textContent = 'the model did not finish loading · نمونہ لوڈ نہیں ہو سکا';
    }
    var deck = document.getElementById('deck');
    if (deck) deck.setAttribute('aria-hidden', 'true');
    var fail = document.createElement('div');
    fail.className = 'boot-fail';
    fail.setAttribute('role', 'alert');
    fail.innerHTML = '<p class="boot-fail-title">the model could not load</p>' +
      '<p class="boot-fail-line" lang="ur" dir="rtl">نمونہ لوڈ نہیں ہو سکا</p>' +
      '<button class="boot-fail-retry" type="button">reload · دوبارہ کھولیں</button>';
    fail.querySelector('.boot-fail-retry').addEventListener('click', function () { location.reload(); });
    document.body.appendChild(fail);
  }, 6000);

  function run() {
    if (booted) return;
    B = window.BATTLE;
    if (!B) return;
    booted = true;
    clearTimeout(bootWatch);

    var copy = page.copy || {};
    var lang = 'en';
    var storeKey = (page.key || 'battle');
    try { lang = window.localStorage.getItem(storeKey + '-lang') === 'ur' ? 'ur' : 'en'; } catch (e) { lang = 'en'; }

    function T() {
      var base = TEXT[lang] || TEXT.en;
      var own = copy[lang] || {};
      var out = {}, k;
      for (k in base) out[k] = base[k];
      for (k in own) out[k] = own[k];
      return out;
    }

    var playBtn = $('#playBtn');
    var playTxt = playBtn ? playBtn.querySelector('.txt') : null;
    var resetBtn = $('#resetBtn');
    var speedBtn = $('#speedBtn');
    var speedVal = speedBtn ? speedBtn.querySelector('.speed-val') : null;
    var speedMenu = $('#speedMenu');
    var speedWrap = speedBtn ? speedBtn.closest('.speed') : null;
    var timeline = $('#timeline');
    var scrubHead = $('#scrubHead');
    var segsEl = $('#segs');
    var deckPhase = $('#deckPhase');
    var deckTime = $('#deckTime');
    var timeNow = deckTime ? deckTime.querySelector('.t-now') : null;
    var timeTotal = deckTime ? deckTime.querySelector('.t-total') : null;
    var langBtn = $('#langBtn');
    var soundBtn = $('#soundBtn');
    var soundLabel = soundBtn ? soundBtn.querySelector('.sound-label') : null;
    var battlesBtn = $('#battlesBtn');
    var canvasEl = document.getElementById('gl');
    var nameEls = [];
    var segEls = [];
    var dismissed = false;
    var lastPhase = -1;
    var lastTime = '';
    var lastCaption = '';

    /* ------------------------------ the four-field index */
    var atlas = el('dialog', 'atlas');
    atlas.id = 'atlasDialog';
    atlas.setAttribute('aria-labelledby', 'atlasTitle');

    var sheet = el('div', 'atlas-sheet');
    /* focusable only as a landing target: showModal() would otherwise put the
       keyboard ring on the close button the moment the sheet opens */
    sheet.setAttribute('tabindex', '-1');
    var head = el('div', 'atlas-head');
    var headText = el('div', 'atlas-heading');
    var atlasTitle = el('h2', 'atlas-title');
    atlasTitle.id = 'atlasTitle';
    var atlasNote = el('p', 'atlas-note');
    headText.appendChild(atlasTitle);
    headText.appendChild(atlasNote);

    var closeBtn = el('button', 'atlas-close');
    closeBtn.type = 'button';
    closeBtn.innerHTML = '<svg viewBox="0 0 14 14" aria-hidden="true" focusable="false"><path d="M1 1l12 12M13 1L1 13" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>';
    head.appendChild(headText);
    head.appendChild(closeBtn);

    /* the field's Arabic name is a parallel title, exactly as on the gate */
    var hereEntry = null;
    for (var bi = 0; bi < ATLAS.length; bi++) if (ATLAS[bi].key === (page.key || 'badr')) hereEntry = ATLAS[bi];
    var brandAr = null;

    var list = el('nav', 'atlas-list');
    ATLAS.forEach(function (b) {
      var row, here = null;
      if (b.key === (page.key || 'badr')) {
        row = el('div', 'atlas-row is-here');
        row.setAttribute('aria-current', 'page');
      } else {
        row = el('a', 'atlas-row');
        row.href = b.href;
      }
      row.setAttribute('data-battle', b.key);

      var year = el('span', 'atlas-year');
      var name = el('span', 'atlas-name');
      var nm = el('span', 'atlas-nm');
      var ar = el('span', 'atlas-ar');
      ar.lang = 'ar';
      ar.dir = 'rtl';
      ar.textContent = b.ar;
      name.appendChild(nm);
      name.appendChild(ar);
      var place = el('span', 'atlas-place');
      var flag = el('span', 'atlas-flag');
      if (row.tagName === 'DIV') {
        here = el('span', 'atlas-here');
        flag.appendChild(here);
      } else {
        flag.innerHTML = ARROW;
      }

      row.appendChild(year);
      row.appendChild(name);
      row.appendChild(place);
      row.appendChild(flag);
      list.appendChild(row);
      b._els = { year: year, name: nm, place: place, here: here };
    });

    var foot = el('div', 'atlas-foot');
    var ethic = el('p', 'atlas-ethic');
    var keys = el('p', 'atlas-keys');
    foot.appendChild(ethic);
    foot.appendChild(keys);

    sheet.appendChild(head);
    sheet.appendChild(list);
    sheet.appendChild(foot);
    atlas.appendChild(sheet);
    document.body.appendChild(atlas);

    function openAtlas() {
      if (atlas.open) return;
      closeSpeed();
      if (B.isPlaying()) { B.pause(); setPlayState(false); }
      if (battlesBtn) battlesBtn.setAttribute('aria-expanded', 'true');
      if (typeof atlas.showModal === 'function') atlas.showModal();
      else atlas.setAttribute('open', '');
      sheet.focus({ preventScroll: true });
    }
    function closeAtlas() {
      if (!atlas.open) return;
      if (typeof atlas.close === 'function') atlas.close();
      else atlas.removeAttribute('open');
    }
    if (battlesBtn) {
      battlesBtn.addEventListener('click', function () {
        if (atlas.open) closeAtlas();
        else openAtlas();
      });
    }
    closeBtn.addEventListener('click', closeAtlas);
    atlas.addEventListener('close', function () {
      if (battlesBtn) {
        battlesBtn.setAttribute('aria-expanded', 'false');
        battlesBtn.focus({ preventScroll: true });
      }
    });
    atlas.addEventListener('click', function (e) {
      if (e.target === atlas) closeAtlas();
    });

    /* ------------------------------ the survey map.
       The sheet itself is the shared module (hijaz-map.js): the Ḥijāz drawn
       once. It opens where you stand: the current field framed and lit, the
       head saying so like a plate caption. One control gives the whole
       road back. Every other marker is a door. */
    var mapBtn = $('#mapBtn');
    var mapApi = null;
    var openMapFn = null;
    var paintMapHeadFn = null;
    var mapMode = 'focus';
    if (mapBtn && window.HIJAZ_MAP) {
      var mapDialog = el('dialog', 'hmap');
      mapDialog.id = 'hmapDialog';
      mapDialog.setAttribute('aria-labelledby', 'hmapTitle');
      var mapSheet = el('div', 'hmap-sheet');
      mapSheet.setAttribute('tabindex', '-1');
      var mapHead = el('div', 'hmap-head');
      var mapHeading = el('div', 'hmap-heading');
      var mapKicker = el('p', 'hmap-folio');
      mapKicker.innerHTML = SIGIL + '<span class="hmap-folio-txt"></span>';
      var mapTitleEl = el('h2', 'hmap-title');
      mapTitleEl.id = 'hmapTitle';
      var mapNote = el('p', 'hmap-note');
      /* the field you stand on: year, name, arabic, place — the page's own */
      var mapHere = el('p', 'hmap-here');
      var hereYear = el('span', 'hmap-here-year');
      var hereName = el('span', 'hmap-here-name');
      var herePlace = el('span', 'hmap-here-place');
      mapHere.appendChild(hereYear);
      mapHere.appendChild(hereName);
      mapHere.appendChild(herePlace);
      mapHeading.appendChild(mapKicker);
      mapHeading.appendChild(mapTitleEl);
      mapHeading.appendChild(mapNote);
      mapHeading.appendChild(mapHere);
      var mapActions = el('div', 'hmap-head-actions');
      /* the Hijrah is the one field with a second map: the sheet is the drawing,
         the survey is the model. The door between them sits in this head. */
      var map3d = null;
      if ((page.key || 'badr') === 'hijrah' && window.BATTLE && BATTLE.setMap) {
        map3d = el('button', 'hmap-mode hmap-3d');
        map3d.type = 'button';
        mapActions.appendChild(map3d);
      }
      var mapModeBtn = el('button', 'hmap-mode');
      mapModeBtn.type = 'button';
      mapModeBtn.setAttribute('aria-pressed', 'false');
      var mapClose = el('button', 'hmap-close');
      mapClose.type = 'button';
      mapClose.innerHTML = '<svg viewBox="0 0 14 14" aria-hidden="true" focusable="false"><path d="M1 1l12 12M13 1L1 13" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>';
      mapActions.appendChild(mapModeBtn);
      mapActions.appendChild(mapClose);
      mapHead.appendChild(mapHeading);
      mapHead.appendChild(mapActions);
      var mapFrame = el('div', 'hmap-frame');
      var mapFoot = el('div', 'hmap-foot');
      var mapFootP = el('p', 'hmap-foot-note');
      mapFoot.appendChild(mapFootP);
      mapSheet.appendChild(mapHead);
      mapSheet.appendChild(mapFrame);
      mapSheet.appendChild(mapFoot);
      mapDialog.appendChild(mapSheet);
      document.body.appendChild(mapDialog);

      var links = {};
      ATLAS.forEach(function (b) { links[b.key] = b.href; });
      mapApi = window.HIJAZ_MAP.mount(mapFrame, {
        links: links,
        current: page.key || 'badr',
        lang: lang,
        onMode: function (m) {
          mapMode = m;
          if (paintMapHeadFn) paintMapHeadFn();
        }
      });

      var hereMeta = null;
      ATLAS.forEach(function (b) { if (b.key === (page.key || 'badr')) hereMeta = b; });

      function paintMapHead() {
        var t = T();
        if (mapMode === 'focus' && hereMeta) {
          mapTitleEl.textContent = t.mapTitle;
          mapNote.textContent = t.mapNote;
          hereYear.textContent = hereMeta.year[lang];
          hereName.textContent = hereMeta.name[lang];
          herePlace.textContent = '· ' + hereMeta.place[lang];
          mapHere.style.display = '';
          mapModeBtn.textContent = t.mapWhole;
          mapModeBtn.setAttribute('aria-pressed', 'false');
        } else {
          mapTitleEl.textContent = t.mapTitle;
          mapNote.textContent = t.mapNote;
          mapHere.style.display = 'none';
          mapModeBtn.textContent = (page.key === 'hijrah') ? t.mapRoute : t.mapHere;
          mapModeBtn.setAttribute('aria-pressed', 'true');
        }
        mapFootP.textContent = t.mapFoot;
      }
      function setMapMode(mode, instant) {
        mapMode = mode;
        if (!mapApi) return;
        if (mode === 'focus') mapApi.focus(page.key || 'badr', instant);
        else mapApi.survey(instant);
        paintMapHead();
      }
      function openMap() {
        if (mapDialog.open) return;
        closeSpeed();
        if (battlesBtn) battlesBtn.setAttribute('aria-expanded', 'false');
        closeAtlas();
        if (mapBtn) mapBtn.setAttribute('aria-expanded', 'true');
        if (typeof mapDialog.showModal === 'function') mapDialog.showModal();
        else mapDialog.setAttribute('open', '');
        /* the Hijrah is a road, not a point: on a desk its sheet opens on the
           whole road; on a phone the portrait route crop fills the frame.
           The frame exists before the camera is set, so the label cull can
           measure the sheet. */
        setMapMode((page.key === 'hijrah' && window.innerWidth > 700) ? 'survey' : 'focus', true);
        mapSheet.focus({ preventScroll: true });
      }
      function closeMap() {
        if (!mapDialog.open) return;
        if (typeof mapDialog.close === 'function') mapDialog.close();
        else mapDialog.removeAttribute('open');
      }
      openMapFn = openMap;
      paintMapHeadFn = paintMapHead;
      if (mapBtn) {
        mapBtn.addEventListener('click', function () {
          if (mapDialog.open) closeMap();
          else openMap();
        });
      }
      mapModeBtn.addEventListener('click', function () {
        setMapMode(mapMode === 'focus' ? 'survey' : 'focus', false);
      });
      if (map3d) {
        map3d.addEventListener('click', function () {
          closeMap();
          if (window.BATTLE && BATTLE.setMap) BATTLE.setMap(true);
          /* the dialog's close event returns focus to the map button; give it a
             beat, then put focus on the survey that has just opened */
          window.setTimeout(function () {
            var vb = document.getElementById('viewBtn');
            if (vb) vb.focus({ preventScroll: true });
          }, 0);
        });
      }
      mapClose.addEventListener('click', closeMap);
      mapDialog.addEventListener('close', function () {
        if (mapBtn) {
          mapBtn.setAttribute('aria-expanded', 'false');
          mapBtn.focus({ preventScroll: true });
        }
      });
      mapDialog.addEventListener('click', function (e) {
        if (e.target === mapDialog) closeMap();
      });
    }

    /* ------------------------------ timeline */
    (B.phases || []).forEach(function (ph, idx) {
      var s = el('button', 'seg');
      s.type = 'button';
      s.style.setProperty('--w', String(ph.dur));
      s.setAttribute('aria-label', ph.name);
      var nm = el('span', 'name', ph.name);
      s.appendChild(nm);
      nameEls.push(nm);
      s.addEventListener('click', function () {
        var acc = 0;
        for (var k = 0; k < B.phases.length; k++) {
          if (k === idx) break;
          acc += B.phases[k].dur;
        }
        B.seek(acc / B.total + 0.001);
        dismissHint();
      });
      segsEl.appendChild(s);
      segEls.push(s);
    });
    /* a dense reel (ten phases or more) cannot print ten names in a cell; the
       sheet relaxes to a bare scrubber on tablet and stays one on the phone */
    segsEl.setAttribute('data-dense', B.phases.length >= 10 ? '1' : '0');

    function phaseName(i) {
      var names = T().phases || [];
      return names[i] || (B.phases[i] && B.phases[i].name) || '';
    }
    /* the timeline is a ruler, the deck is the caption: a long era name can
       ellipsise in an eleventh-of-the-track cell, so a short label is allowed */
    function phaseShort(i) {
      var s = T().phasesShort || [];
      return s[i] || phaseName(i);
    }
    /* a scale label may be shortened, never cut: if the full short name does
       not fit its cell, drop the article, then any qualifier. The aria-label
       still carries the whole phase name. */
    function fitSegNames() {
      /* a scale sets all its labels one way. If the full names overflow, every
         label drops its article together; only then does a straggler shorten.
         The aria-label always keeps the whole phase name. */
      var shorts = [], i, n, full, tight = false, tighter = false;
      for (i = 0; i < nameEls.length; i++) {
        n = nameEls[i];
        if (!n.clientWidth) return;    /* not laid out yet: measure later */
        shorts.push(phaseShort(i));
      }
      for (i = 0; i < nameEls.length; i++) {
        n = nameEls[i];
        n.textContent = shorts[i];
        if (n.scrollWidth > n.clientWidth) tight = true;
      }
      if (!tight) return;
      for (i = 0; i < nameEls.length; i++) {
        n = nameEls[i];
        n.textContent = shorts[i].replace(/^the\s+/i, '');
        if (n.scrollWidth > n.clientWidth) tighter = true;
      }
      if (!tighter) return;
      for (i = 0; i < nameEls.length; i++) {
        n = nameEls[i];
        full = shorts[i].replace(/^the\s+/i, '');
        if (n.scrollWidth > n.clientWidth) n.textContent = full.split(/\s·\s|[,(]/)[0].trim();
      }
    }

    /* ------------------------------ language */
    function applyLang() {
      var t = T();
      lastCaption = '';
      lastTime = '';
      document.documentElement.lang = lang;
      document.documentElement.dir = lang === 'ur' ? 'rtl' : 'ltr';
      document.body.classList.toggle('is-ur', lang === 'ur');
      if (langBtn) {
        langBtn.textContent = t.lang;
        langBtn.setAttribute('lang', lang === 'ur' ? 'en' : 'ur');
        langBtn.setAttribute('aria-pressed', lang === 'ur' ? 'true' : 'false');
      }
      document.querySelectorAll('[data-i18n]').forEach(function (n) {
        if (t[n.dataset.i18n] !== undefined) n.innerHTML = t[n.dataset.i18n];
      });
      document.querySelectorAll('[data-i18n-aria]').forEach(function (n) {
        if (t[n.dataset.i18nAria]) n.setAttribute('aria-label', t[n.dataset.i18nAria]);
      });
      /* the wordmark and its kind on one line, the Arabic as the caption
         beneath them: a plate lockup, and the only arrangement that survives
         a 390 px masthead without the tools riding over the Arabic. */
      var brandName = document.querySelector('.brand-name');
      if (brandName && hereEntry) {
        if (!brandAr) {
          brandAr = el('span', 'brand-ar');
          brandAr.lang = 'ar';
          brandAr.dir = 'rtl';
          brandAr.textContent = hereEntry.ar;
        }
        var brandEn = brandName.querySelector('.brand-en');
        if (!brandEn) {
          brandEn = el('span', 'brand-en');
          while (brandName.firstChild) brandEn.appendChild(brandName.firstChild);
          brandName.appendChild(brandEn);
        }
        /* the Arabic name rides beside the wordmark, before its kind */
        if (brandAr.parentNode !== brandEn) {
          var kindEm = brandEn.querySelector('em');
          if (kindEm) brandEn.insertBefore(brandAr, kindEm);
          else brandEn.appendChild(brandAr);
        }
      }
      if (soundBtn) soundBtn.setAttribute('aria-label', soundOn ? t.soundOn : t.soundOff);
      if (soundLabel) soundLabel.textContent = soundOn ? t.soundOn : t.soundOff;
      if (speedBtn) speedBtn.setAttribute('aria-label', t.speed);
      if (resetBtn) resetBtn.setAttribute('aria-label', t.restart);
      if (timeline) timeline.setAttribute('aria-label', t.timeline);
      if (walkBtn) paintWalk();

      fitSegNames();
      segEls.forEach(function (s, i) { s.setAttribute('aria-label', phaseName(i)); });

      atlasTitle.textContent = t.atlasTitle;
      atlasNote.textContent = t.atlasNote;
      ethic.innerHTML = t.ethic;
      keys.innerHTML = t.keys;
      closeBtn.setAttribute('aria-label', t.close);
      list.setAttribute('aria-label', t.battles);
      ATLAS.forEach(function (b) {
        b._els.year.textContent = b.year[lang];
        b._els.name.textContent = b.name[lang];
        b._els.place.textContent = b.place[lang];
        if (b._els.here) b._els.here.textContent = t.here;
      });
      if (mapApi) {
        var mk = document.querySelector('.hmap-folio-txt');
        if (mk) mk.textContent = t.mapKicker;
        if (mapClose) mapClose.setAttribute('aria-label', t.close);
        if (map3d) map3d.textContent = t.map3d;
        mapApi.setLang(lang);
        if (paintMapHeadFn) paintMapHeadFn();
      }

      if (playTxt) playTxt.textContent = B.isPlaying() ? t.pause : (B.frac() >= 1 ? t.replay : t.play);
      renderSpeed();
      updateCaption(B.phaseInfo(B.frac()));
      setScrub(B.frac());
      setTime(B.frac());
      syncReserved();
      if (B.setLang) B.setLang(lang);
    }
    if (langBtn) {
      langBtn.addEventListener('click', function () {
        lang = lang === 'en' ? 'ur' : 'en';
        try { window.localStorage.setItem(storeKey + '-lang', lang); } catch (e) { /* private mode */ }
        applyLang();
      });
    }

    /* ------------------------------ sound */
    var S = window.SOUND || {
      start: function () { return false; }, setOn: function () {}, cue: function () {},
      melee: function () {}, volley: function () {}, isOn: function () { return false; }
    };
    var soundOn = false, soundSet = false;
    try {
      /* the sound layer was rebuilt (build ab): a choice made under the old
         synth does not describe what the visitor wants for real recordings.
         Clear it once, so the first play press turns sound on. */
      if (!window.localStorage.getItem(storeKey + '-sound-reset-ab')) {
        window.localStorage.removeItem(storeKey + '-sound');
        window.localStorage.setItem(storeKey + '-sound-reset-ab', '1');
      }
      var sv = window.localStorage.getItem(storeKey + '-sound');
      soundSet = sv !== null;
      soundOn = sv === '1';
    } catch (e) { soundOn = false; }
    /* the first play press is a real user gesture: if the visitor never chose,
       sound comes on with it instead of the model playing mute */
    function ensureSoundChosen() {
      if (soundSet) return;
      soundSet = true;
      soundOn = true;
      try { window.localStorage.setItem(storeKey + '-sound', '1'); } catch (e) { /* private mode */ }
    }
    function applySound() {
      if (!soundBtn) return;
      soundBtn.setAttribute('aria-pressed', soundOn ? 'true' : 'false');
      soundBtn.setAttribute('aria-label', soundOn ? T().soundOn : T().soundOff);
      if (soundLabel) soundLabel.textContent = soundOn ? T().soundOn : T().soundOff;
      S.setOn(soundOn);
    }
    if (soundBtn) {
      soundBtn.addEventListener('click', function () {
        soundOn = !soundOn;
        try { window.localStorage.setItem(storeKey + '-sound', soundOn ? '1' : '0'); } catch (e) { /* private mode */ }
        if (soundOn) S.start();
        applySound();
      });
    }

    /* ------------------------------ speed */
    var SPEEDS = page.speeds || [0.5, 1, 1.5, 2];
    var speedIdx = 1;
    try {
      var savedSpeed = parseFloat(window.localStorage.getItem(storeKey + '-speed'));
      var savedIdx = SPEEDS.indexOf(savedSpeed);
      if (savedIdx !== -1) speedIdx = savedIdx;
    } catch (e) { /* private mode */ }
    if (!SPEEDS[speedIdx]) speedIdx = 0;

    function speedText(x) {
      var s = x === Math.floor(x) ? String(x) : x.toFixed(1);
      return (lang === 'ur' ? urNum(s) : s) + '×';
    }
    function renderSpeed() {
      if (speedVal) speedVal.textContent = speedText(SPEEDS[speedIdx]);
      if (!speedMenu) return;
      Array.prototype.forEach.call(speedMenu.querySelectorAll('button'), function (b, i) {
        b.textContent = speedText(SPEEDS[i]);
        b.setAttribute('aria-checked', i === speedIdx ? 'true' : 'false');
      });
    }
    function setSpeed(i) {
      speedIdx = (i + SPEEDS.length) % SPEEDS.length;
      if (B.setSpeed) B.setSpeed(SPEEDS[speedIdx]);
      try { window.localStorage.setItem(storeKey + '-speed', String(SPEEDS[speedIdx])); } catch (e) { /* private mode */ }
      renderSpeed();
    }
    function openSpeed() {
      if (!speedMenu || !speedMenu.hidden) return;
      speedMenu.hidden = false;
      speedBtn.setAttribute('aria-expanded', 'true');
    }
    function closeSpeed(focus) {
      if (!speedMenu || speedMenu.hidden) return;
      speedMenu.hidden = true;
      speedBtn.setAttribute('aria-expanded', 'false');
      if (focus) speedBtn.focus({ preventScroll: true });
    }
    if (speedMenu) {
      SPEEDS.forEach(function (x, i) {
        var b = el('button');
        b.type = 'button';
        b.setAttribute('role', 'menuitemradio');
        b.setAttribute('aria-checked', i === speedIdx ? 'true' : 'false');
        b.textContent = speedText(x);
        b.addEventListener('click', function () {
          setSpeed(i);
          closeSpeed(true);
        });
        speedMenu.appendChild(b);
      });
      speedMenu.addEventListener('keydown', function (e) {
        var items = Array.prototype.slice.call(speedMenu.querySelectorAll('button'));
        var at = items.indexOf(document.activeElement);
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
          e.preventDefault();
          items[(at + 1) % items.length].focus();
        } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
          e.preventDefault();
          items[(at - 1 + items.length) % items.length].focus();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          closeSpeed(true);
        } else if (e.key === 'Tab') {
          closeSpeed(false);
        }
      });
    }
    if (speedBtn) {
      speedBtn.addEventListener('click', function () {
        if (speedMenu && speedMenu.hidden) openSpeed();
        else closeSpeed(false);
      });
      speedBtn.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          openSpeed();
          window.requestAnimationFrame(function () {
            var items = speedMenu.querySelectorAll('button');
            if (items[speedIdx]) items[speedIdx].focus();
          });
        }
      });
    }
    document.addEventListener('pointerdown', function (e) {
      if (speedWrap && !speedWrap.contains(e.target)) closeSpeed(false);
    });

    /* ------------------------------ play */
    function setPlayState(playing) {
      if (!playBtn) return;
      playBtn.setAttribute('aria-pressed', playing ? 'true' : 'false');
      if (playTxt) playTxt.textContent = playing ? T().pause : (B.frac() >= 1 ? T().replay : T().play);
      if (canvasEl) canvasEl.classList.toggle('is-playing', playing);
      if (playing) dismissHint();
    }
    function dismissHint() {
      if (dismissed) return;
      dismissed = true;
      updateCaption(B.phaseInfo(B.frac()));
    }
    if (canvasEl) {
      canvasEl.addEventListener('pointerdown', dismissHint, { once: true });
      canvasEl.addEventListener('wheel', dismissHint, { once: true, passive: true });
    }
    function togglePlay() {
      if (window.MODEL_WALK && window.MODEL_WALK.isActive()) window.MODEL_WALK.exit();
      if (B.isPlaying()) { B.pause(); setPlayState(false); return; }
      if (B.frac() >= 1) B.seek(0);
      ensureSoundChosen();
      B.play();
      setPlayState(true);
      if (soundOn) S.start();
      applySound();
    }
    /* touch fires pointerup then a synthesized click: dedupe so play never double-toggles */
    var lastPlayTap = 0;
    function requestToggle() {
      var t = Date.now();
      if (t - lastPlayTap < 900) return;
      lastPlayTap = t;
      togglePlay();
    }
    if (playBtn) {
      playBtn.addEventListener('pointerup', function (e) {
        if (e.isPrimary === false) return;
        if (e.button !== undefined && e.button !== 0) return;
        if (e.pointerType) requestToggle();
      });
      playBtn.addEventListener('click', function (e) {
        if (!e.pointerType) requestToggle();
      });
    }
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        ensureSoundChosen();
        B.seek(0);
        B.play();
        setPlayState(true);
        if (soundOn) S.start();
        applySound();
      });
    }

    /* ------------------------------ scrub */
    var scrubbing = false;
    function setScrub(frac) {
      /* the track keeps one physical direction in both languages: the head
         always runs left to right, so a language flip never reverses it */
      if (scrubHead) scrubHead.style.left = (frac * 100).toFixed(2) + '%';
    }
    function fracFromEvent(e) {
      var r = timeline.getBoundingClientRect();
      return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    }
    if (timeline) {
      timeline.addEventListener('pointerdown', function (e) {
        scrubbing = true;
        timeline.setPointerCapture(e.pointerId);
        if (B.isPlaying()) { B.pause(); setPlayState(false); }
        dismissHint();
        B.seek(fracFromEvent(e));
      });
      timeline.addEventListener('pointermove', function (e) {
        if (scrubbing) B.seek(fracFromEvent(e));
      });
      ['pointerup', 'pointercancel'].forEach(function (ev) {
        timeline.addEventListener(ev, function () { scrubbing = false; });
      });
    }

    /* ------------------------------ caption + clock */
    /* the width at which the ruler stops carrying phase names: below it the
       caption is the only place the era can be named, so the hint yields */
    function narrowSheet() { return window.matchMedia('(max-width: 900px)').matches; }
    function updateCaption(info) {
      if (!deckPhase) return;
      /* a phone has no wheel: the hint would be wrong there, and the caption
         is the only place the era's name can appear once the track is a
         scrubber with no names under it */
      var hint = !dismissed && !narrowSheet();
      var key = (hint ? 'h' : 'p') + info.i + lang;
      if (key === lastCaption) return;
      lastCaption = key;
      var t = T();
      deckPhase.classList.toggle('is-hint', hint);
      deckPhase.textContent = hint ? t.hint : phaseName(info.i);
    }
    function clockText(sec) {
      var s = Math.max(0, Math.round(sec));
      var m = Math.floor(s / 60);
      var r = s % 60;
      var str = m + ':' + (r < 10 ? '0' : '') + r;
      return lang === 'ur' ? urNum(str) : str;
    }
    function setTime(frac) {
      if (!timeNow || !timeTotal) return;
      var total = B.total || 0;
      var now = clockText(frac * total);
      var all = clockText(total);
      var key = now + '/' + all;
      if (key === lastTime) return;
      lastTime = key;
      timeNow.textContent = now;
      timeTotal.textContent = all;
    }

    /* ------------------------------ keyboard */
    document.addEventListener('keydown', function (e) {
      if (atlas.open) return;
      if (speedMenu && !speedMenu.hidden && e.key === 'Escape') {
        e.preventDefault();
        closeSpeed(true);
        return;
      }
      if (!e.target || !/BODY/.test(e.target.tagName)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.code === 'Space') { e.preventDefault(); togglePlay(); return; }
      if (e.code === 'KeyB') { e.preventDefault(); openAtlas(); return; }
      if (e.code === 'KeyM' && openMapFn) { e.preventDefault(); openMapFn(); return; }
      var back = 'ArrowLeft';
      var fwd = 'ArrowRight';
      if (e.code === fwd) B.seek(Math.min(1, B.frac() + 0.02));
      if (e.code === back) B.seek(Math.max(0, B.frac() - 0.02));
    });

    /* ------------------------------ tick */
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    B.onTick(function (frac, info) {
      setScrub(frac);
      setTime(frac);
      updateCaption(info);
      segEls.forEach(function (s, k) {
        s.classList.toggle('is-today', k === info.i);
        s.classList.toggle('is-past', k < info.i);
      });
      if (info.i !== lastPhase) {
        lastPhase = info.i;
        S.cue(info.i, page.cue);
      }
      if (page.audio && page.audio.tick && B.isPlaying() && !reduce) page.audio.tick({ B: B, info: info, S: S, reduce: reduce });
      if (!B.isPlaying() && playBtn && playBtn.getAttribute('aria-pressed') === 'true') setPlayState(false);
    });

    /* ------------------------------ reserved screen areas */
    /* the bar, the key and the deck own their edges; world labels stay out of them */
    function syncReserved() {
      if (!window.ENGINE || !window.ENGINE.labels) return;
      var rects = [];
      ['.bar', '.legend', '.deck'].forEach(function (sel) {
        var n = document.querySelector(sel);
        if (!n) return;
        var b = n.getBoundingClientRect();
        if (b.width && b.height) rects.push([b.left - 8, b.top - 8, b.right + 8, b.bottom + 8]);
      });
      window.ENGINE.labels.reserved = rects;
    }
    window.addEventListener('resize', function () {
      syncReserved();
      requestAnimationFrame(fitSegNames);
      lastCaption = '';
      updateCaption(B.phaseInfo(B.frac()));
    });
    requestAnimationFrame(fitSegNames);
    window.addEventListener('load', syncReserved);
    if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
      document.fonts.ready.then(syncReserved).catch(function () {});
    }

    /* ------------------------------ boot */
    if (page.build && window.console) console.log('[' + (page.key || 'battle') + '] ' + page.build);
    if (page.build && /[?&]debug=1/.test(location.search)) {
      var dbg = document.createElement('div');
      dbg.className = 'debug-build';
      dbg.textContent = page.build;
      document.body.appendChild(dbg);
      /* the audio state, where the owner can see it: ?debug=1&sound=1 then play */
      setTimeout(function () {
        var d = (window.SOUND && window.SOUND.debug) ? window.SOUND.debug() : null;
        if (d) dbg.textContent += ' · sound ' + (d.mode || '?') + (d.booted ? ' booted' : ' NOT booted') + ' beds ' + d.bedsStarted;
      }, 6000);
    }
    /* ------------------------------ ground walking.
       A viewer state, not a character. The field keeps its phase and labels;
       the walker owns the camera until the visitor returns to the model. */
    var walkBtn = null, walkHintEl = null, walkPad = null, walkPadKnob = null;
    var walkSpawn = { x: 0, z: 0 }, walkYaw = 0;
    var walker = null;

    var walkDebugTimer = null, walkDebugEl = null, debugThisWalk = false;
    var debugPanelDismissed = false;
    /* A debug panel, not the hint. The hint fades after four seconds by design,
       which made a live readout impossible to read; this one stays exactly as
       long as the walk does and never shares an element with the copy. */
    function ensureWalkDebug() {
      if (walkDebugEl) return walkDebugEl;
      var wrap = el('div', 'walk-debug');
      wrap.hidden = true;
      var pre = el('pre', 'walk-debug-pre');
      wrap.appendChild(pre);
      var copy = el('button', 'walk-debug-copy', 'copy');
      copy.type = 'button';
      wrap.appendChild(copy);
      function copyReport() {
        var text = pre.textContent;
        copy.textContent = 'copy';
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () {
            copy.textContent = 'copied'; setTimeout(function () { copy.textContent = 'copy'; }, 1600);
          }, function () { copy.textContent = 'select it'; });
        } else { copy.textContent = 'select it'; }
      }
      copy.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); copyReport(); });
      var close = el('button', 'walk-debug-copy', 'close');
      close.type = 'button';
      close.style.marginLeft = '6px';
      close.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        debugPanelDismissed = true;
        walkDebugEl.hidden = true;
      });
      wrap.appendChild(close);
      /* Ctrl+C / Cmd+C with the panel focused, and a plain C while walking:
         a capture holds the pointer, so the button can be unreachable */
      document.addEventListener('keydown', function (e) {
        if (!walkDebugEl || walkDebugEl.hidden) return;
        var isCopy = (e.ctrlKey || e.metaKey) && (e.key === 'c' || e.key === 'C');
        if (isCopy || (!e.ctrlKey && !e.metaKey && (e.key === 'c' || e.key === 'C'))) {
          copyReport();
        }
      }, true);
      document.body.appendChild(wrap);
      walkDebugEl = wrap;
      return wrap;
    }
    function paintWalkDebug() {
      var box = ensureWalkDebug();
      if (!walker) { box.hidden = true; return; }
      /* keep the last report on screen after the walk ends: it is the thing
         the player is being asked to send, and it used to vanish the moment
         they reached for the copy button */
      if (!walker.isActive()) return;
      var i = walker.info();
      var st = walker.stats ? walker.stats() : {};
      /* mm    = motion events the browser delivered
         mmKey = those delivered while a movement key was down
         If mm climbs and mmKey does not, the device and the page are fine and
         the key state is not reaching us. If both climb and the view still
         does not turn, the handler is dropping them. */
      /* One plain sentence, about the last two seconds rather than the whole
         walk. A verdict built from lifetime counters said "arrives" forever
         after one lucky event, which is worse than no verdict. */
      var rc = st.recent || { moves: 0, keyMoves: 0, blocked: 0, yaw: 0 };
      var pt = st.ptr || {};
      var kd = st.keysDown && st.keysDown !== '-' ? st.keysDown : '';
      var verdict;
      if (!rc.moves && !rc.blocked && kd && !st.locked) {
        /* Keys held first, then no pointer at all, and no capture involved: the
           desktop is withholding the touchpad. GNOME's "disable touchpad while
           typing" does exactly this, and libinput exempts modifier keys, so it
           looks like Shift magically cures it. */
        verdict = 'OS withholds the touchpad while a key is held';
      } else if (pt.edge) verdict = 'cursor is at the ' + pt.edge + ' edge';
      else if (!rc.moves && !rc.blocked) verdict = 'no pointer motion in 2 s';
      else if (rc.keyMoves) verdict = 'look arrives WHILE walking';
      else if (rc.blocked) verdict = 'motion ignored (over a control)';
      else verdict = 'look does NOT arrive while a key is held';
      var pre = box.querySelector('.walk-debug-pre') || box;
      pre.textContent =
        'rev      ' + i.rev + '\n' +
        'VERDICT  ' + verdict + '\n' +
        'keys     ' + (st.keysDown || '-') + '\n' +
        'last 2s  ' + rc.moves + ' moves, ' + rc.keyMoves + ' while key, ' +
          rc.blocked + ' ignored, yaw ' + rc.yaw + '\n' +
        'last dx  ' + (st.dx || 0) + '  dy ' + (st.dy || 0) + '\n' +
        'lock     ' + (st.locked ? 'LOCKED' : 'free') +
          '  dead ' + (st.dead ? 'yes' : 'no') + '  drag ' + (st.look ? 'yes' : 'no') +
          '  cap ' + (st.cap === false ? 'OFF' : st.cap === true ? 'ok' : '?') + '\n' +
        'pointer  ' + (pt.x === null || pt.x === undefined ? '-' : (pt.x + ',' + pt.y)) +
          ' of ' + pt.w + 'x' + pt.h + (pt.edge ? '  AT EDGE' : '') + '\n' +
        'yaw      ' + i.yaw.toFixed(2) + '  pitch ' + i.pitch.toFixed(2) + '\n' +
        'pos      ' + i.p[0].toFixed(1) + ', ' + i.p[2].toFixed(1) + '\n' +
        'blocked  ' + i.blocked + '  escapes ' + i.escapes + '  detraps ' + (i.detraps || 0);
      box.hidden = false;
    }
    function walkCopy() {
      var t = T();
      return { walk: t.walk, orbit: t.orbit, walkAria: t.walkAria,
        orbitAria: t.orbitAria, lock: t.walkLock, exit: t.walkExit, turn: t.walkTurn,
        hintDead: t.walkHintDead,
        hint: (matchMedia('(pointer: coarse)').matches ? t.walkHintTouch : t.walkHint) };
    }
    var walkQuietTimer = null, walkTurnDismissed = false;
    /* the hint is a first-time nudge: it goes quiet once the player has moved,
       and it never comes back in this visit unless they ask for it */
    function hushWalkHint(after) {
      if (!walkHintEl) return;
      walkHintEl.classList.remove('is-quiet');
      if (walkQuietTimer) { clearTimeout(walkQuietTimer); walkQuietTimer = null; }
      if (after) walkQuietTimer = setTimeout(function () {
        walkHintEl.classList.add('is-quiet');
        walkQuietTimer = null;
      }, after);
    }
    /* This model is composed for the upright phone: a field laid out in a
       landscape slot loses its framing, so the phone held sideways is the one
       case worth interrupting, exactly as a game asks you to turn the device
       before it starts. The invitation belongs to the page, not to the walk: a
       visitor arriving sideways is told once, and the same tap is the way to
       the whole screen. */
    function paintTurn() {
      var turn = document.querySelector('.walk-turn');
      if (!turn) return;
      turn.querySelector('span').textContent = walkCopy().turn;
      var phone = matchMedia('(pointer: coarse)').matches;
      var sideways = window.innerWidth > window.innerHeight;
      turn.hidden = !(phone && sideways) || walkTurnDismissed;
    }
    function paintWalk() {
      if (!walkBtn) return;
      var c = walkCopy(), on = walker && walker.isActive();
      var held = walker && walker.locked && walker.locked();
      var touchOnly = matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches;
      walkBtn.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><circle cx="8.4" cy="3.1" r="1.6"/><path d="M7.2 5.4l-1 3.1 2.1 1.2.8 3.6M7.4 5.5l2.7 1.4 1.7-.9M6.2 8.5l-2.4 1.2" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/></svg><span>' + (on ? c.orbit : c.walk) + '</span>';
      walkBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      walkBtn.setAttribute('aria-label', on ? c.orbitAria : c.walkAria);
      document.body.classList.toggle('is-walking', !!on);
      if (walkHintEl) {
        /* a device whose capture produced no motion (a touchpad in a virtual
           machine, an absolute-position device) cannot be told to click and
           capture: the walk already fell back to pointer motion, so the hint
           must stop asking for something that will not help */
        var st = walker && walker.stats ? walker.stats() : {};
        var deadLock = !!(st && st.dead);
        var hint = c.hint;
        if (deadLock && !touchOnly) hint = c.hintDead;
        walkHintEl.textContent = on ? hint + (held || touchOnly || deadLock ? '' : ' · ' + c.lock) : '';
        walkHintEl.hidden = !on;
        /* a fresh entry gets the hint, and it lets go by itself: a game does
           not leave a control legend across the player's view */
        if (on) hushWalkHint(12000); else if (walkQuietTimer) { clearTimeout(walkQuietTimer); walkQuietTimer = null; }
        /* with ?debug=1 the hint carries a live readout: pointer events seen,
           current heading, and which movement keys are down. One glance tells
         us whether the mouse is reaching the page at all. */
        /* The panel is on by default for the first walk of a visit: the owner
           asked twice where it was, which means a diagnostic behind a URL
           parameter is not a diagnostic. It can be turned off again with
           ?debug=0, and it stops after the first walk so it never becomes
           part of the experience. */
        if (on && debugThisWalk) {
          if (debugPanelDismissed && walkDebugEl) walkDebugEl.hidden = true;
          else if (!walkDebugTimer) walkDebugTimer = setInterval(paintWalkDebug, 150);
        } else if (walkDebugTimer) {
          /* stop sampling, but leave the last report on screen: the player is
             being asked to copy it, and it used to disappear the instant they
             left the walk to reach the mouse */
          clearInterval(walkDebugTimer); walkDebugTimer = null;
        }
      }
      if (walkPad) walkPad.hidden = !on;
      var ex = document.querySelector('.walk-exit');
      if (ex) {
        ex.querySelector('span').textContent = on ? c.exit : '';
        ex.setAttribute('aria-label', c.orbitAria);
        ex.hidden = !on;
      }
      paintTurn();
    }
    function leaveWalk() {
      if (walker && walker.isActive()) walker.exit();
    }
    function enterWalk() {
      if (!walker) return;
      /* decided once per walk: paintWalk runs again on every lock change, and
         re-deciding there hid the panel the moment it first appeared. The panel
         is a diagnostic now, not part of the experience: ?debug=1 opens it. */
      debugThisWalk = /(\?|&)debug=1/.test(location.search);
      var cam = B.camInfo();
      var tgt = cam.tgt || [0, 0, 0];
      var p = cam.p || [0, 20, 30];
      var dx = tgt[0] - p[0], dz = tgt[2] - p[2];
      var len = Math.hypot(dx, dz) || 1;
      /* you arrive where the film stood, a few paces short of its subject,
         so the first view is the shot you were already watching */
      var back = Math.min(7, Math.max(2.5, len * 0.12));
      walkSpawn = { x: tgt[0] - (dx / len) * back, z: tgt[2] - (dz / len) * back };
      walkYaw = Math.atan2(tgt[0] - walkSpawn.x, tgt[2] - walkSpawn.z);
      B.pause();
      setPlayState(false);
      /* hand the walker the retreat direction so it can find clear ground */
      walker.enter({ yaw: walkYaw, back: [dx / len, dz / len] });
      paintWalk();
    }
    (function initWalk() {
      if (!window.ENGINE || !ENGINE.walk || !B.createWalk) return;
      /* every field walks; a page can still opt out with walk.enabled:false */
      if (page.walk && page.walk.enabled === false) return;
      var tools = document.querySelector('.bar-tools');
      if (!tools) return;
      walkBtn = el('button', 'tool tool-walk');
      walkBtn.type = 'button';
      walkBtn.setAttribute('aria-pressed', 'false');
      var before = tools.querySelector('#soundBtn') || tools.querySelector('#langBtn');
      tools.insertBefore(walkBtn, before);
      walkBtn.addEventListener('click', function () {
        if (walker.isActive()) leaveWalk(); else enterWalk();
      });
      walker = B.createWalk({
        spawn: function () { return walkSpawn; },
        /* no bounds here: the engine reads the walkable reach off the field's
           own masses instead of a fixed box round one station */
        onExit: function () { paintWalk(); },
        onLock: function () { paintWalk(); }
      });
      window.MODEL_WALK = walker;
      /* warm the pilot colliders in idle time so the first entry does not
         freeze on a half-second scan */
      function warm() {
        if (!walker || walker.isActive()) return;
        var cam = B.camInfo(), tgt = cam.tgt || [0,0,0], r = 70;
        walker.prepare({ x0:tgt[0]-r, x1:tgt[0]+r, z0:tgt[2]-r, z1:tgt[2]+r });
      }
      paintTurn();
      window.addEventListener('resize', paintTurn);
      window.addEventListener('orientationchange', function () { setTimeout(paintTurn, 120); });
      if (window.requestIdleCallback) requestIdleCallback(warm, { timeout: 4000 });
      else setTimeout(warm, 2200);
      walkHintEl = el('p', 'walk-hint');
      walkHintEl.hidden = true;
      walkHintEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(walkHintEl);
      /* the way out. On a phone the bar is hidden while walking, so the exit
         has to be its own control rather than a tool that just left the
         screen. */
      var walkExitBtn = el('button', 'walk-exit');
      walkExitBtn.type = 'button';
      walkExitBtn.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M9.6 3.2 4.8 8l4.8 4.8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M4.9 8h8.3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg><span></span>';
      document.body.appendChild(walkExitBtn);
      walkExitBtn.addEventListener('click', function () { leaveWalk(); });
      /* the phone held upright sees a slot of a wide field; ask for the turn
         once, and let the request itself be the button */
      var walkTurn = el('button', 'walk-turn');
      walkTurn.type = 'button';
      walkTurn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="7.5" y="3" width="9" height="18" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M19 8.5a8 8 0 0 1 0 7" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><path d="M21.4 10.4 19 8.5l-2.4 1.9" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg><span></span>';
      document.body.appendChild(walkTurn);
      walkTurn.addEventListener('click', function () {
        /* the browser cannot force the rotation; a fullscreen request is the
           honest version of "give me the whole screen", and it is only made
           from this deliberate tap */
        var root = document.documentElement;
        var req = root.requestFullscreen || root.webkitRequestFullscreen;
        if (req) { try { req.call(root); } catch (e) {} }
        walkTurn.hidden = true;
        walkTurnDismissed = true;
      });
      walkPad = el('div', 'walk-pad');
      walkPad.hidden = true;
      walkPad.setAttribute('aria-hidden', 'true');
      /* the compass rose: four cardinal ticks long, four diagonal short */
      for (var ti = 0; ti < 8; ti++) {
        var tick = el('span', 'walk-tick' + (ti % 2 === 0 ? ' is-major' : ''));
        walkPad.appendChild(tick);
        (function (t, i) {
          var deg = i * 45;
          t.style.transform = 'rotate(' + deg + 'deg) translateY(-46px)';
        })(tick, ti);
      }
      walkPadKnob = el('span', 'walk-knob');
      walkPad.appendChild(walkPadKnob);
      document.body.appendChild(walkPad);
      var walkDot = el('span', 'walk-dot');
      walkDot.setAttribute('aria-hidden', 'true');
      document.body.appendChild(walkDot);
      /* the first real input retires the hint, the way a game's prompt goes
         once you do the thing it asks for — not on a stopwatch */
      function onFirstInput(e) {
        if (!walker || !walker.isActive()) return;
        if (e && e.type === 'keydown' && ['ShiftLeft','ShiftRight','Escape','Space'].indexOf(e.code) >= 0) return;
        hushWalkHint(700);
      }
      document.addEventListener('keydown', onFirstInput, true);
      document.addEventListener('mousemove', onFirstInput, true);
      var padPointer = null;
      var knobTravel = 30;
      /* a stick is a position, not a delta: the knob follows the thumb exactly
         while it is inside the ring, and the vector is the offset from the
         ring's centre. The ring is 104-118 px but the touch target is padded
         to 48 px beyond it, so the thumb can land a little wide. */
      function padMove(e) {
        if (!walker.isActive()) return;
        var r = walkPad.getBoundingClientRect();
        var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        var dx = e.clientX - cx, dy = e.clientY - cy;
        var lim = r.width * 0.42;
        var d = Math.hypot(dx, dy) || 1;
        var k = Math.min(1, lim / d);
        var x = (dx * k) / lim, y = (dy * k) / lim;
        walker.setPad(x, y);
        knobTravel = r.width * 0.30;
        walkPadKnob.style.transform = 'translate(' + (x * knobTravel).toFixed(1) + 'px,' + (y * knobTravel).toFixed(1) + 'px)';
        if (Math.hypot(x, y) > 0.28) hushWalkHint(1200);
      }
      function padStart(e) {
        padPointer = e.pointerId;
        walkPad.classList.add('is-live');
        padMove(e);
        try { walkPad.setPointerCapture(e.pointerId); } catch (err) {}
        e.preventDefault();
      }
      walkPad.addEventListener('pointerdown', padStart);
      walkPad.addEventListener('pointermove', function (e) {
        if (padPointer === e.pointerId) { padMove(e); e.preventDefault(); }
      });
      ['pointerup', 'pointercancel'].forEach(function (n) {
        walkPad.addEventListener(n, function (e) {
          if (padPointer !== e.pointerId) return;
          padPointer = null; walker.setPad(0, 0);
          walkPad.classList.remove('is-live');
          walkPadKnob.style.transform = 'translate(0,0)';
        });
      });
      paintWalk();
    })();

    /* a phase or era change relocates the walker before the new geometry */
    var walkPhase = -1;
    B.onTick(function (frac, info) {
      if (info.i !== walkPhase) {
        walkPhase = info.i;
        if (walker && walker.isActive()) {
          var cam = B.camInfo();
          var tgt = cam.tgt || [0, 0, 0];
          var keepYaw = walker.info().yaw;
          walkSpawn = { x: tgt[0], z: tgt[2] };
          walker.enter({ yaw: keepYaw });
        }
      }
    });

    B.setSpeed(SPEEDS[speedIdx]);
    setPlayState(false);
    setScrub(B.frac());
    setTime(B.frac());
    updateCaption(B.phaseInfo(B.frac()));
    if (segEls[0]) segEls[0].classList.add('is-today');
    applySound();
    applyLang();

    /* deep link: a frame on the home page opens the model on that phase */
    try {
      var want = new URLSearchParams(location.search).get('phase');
      if (want) {
        var acc = 0, found = false;
        for (var pk = 0; pk < B.phases.length; pk++) {
          if (B.phases[pk].id === want) { found = true; break; }
          acc += B.phases[pk].dur;
        }
        if (found) {
          dismissed = true;
          B.seek(acc / B.total + 0.001);
          B.snapCam();
          updateCaption(B.phaseInfo(B.frac()));
          setScrub(B.frac());
          setTime(B.frac());
        }
      }
    } catch (e) { /* no query string */ }
  }

  if (window.BATTLE) run();
  else document.addEventListener('battle:ready', run, { once: true });
})();
