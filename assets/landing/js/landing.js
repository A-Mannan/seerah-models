/* The Seerah Atlas · the gate.
   The field keeps its own slow day; the doors choose which field is shown.
   No behaviour here is required to reach a model. */
(function () {
  'use strict';

  var gate = document.getElementById('gate');
  if (!gate) return;

  var doors = document.getElementById('doors');
  var frames = Array.prototype.slice.call(gate.querySelectorAll('.day-frame'));
  var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

  var plate = document.getElementById('fieldPlate');
  var plateYear = document.getElementById('fieldYear');
  var plateName = document.getElementById('fieldName');
  var platePlace = document.getElementById('fieldPlace');
  var plateAr = document.getElementById('fieldAr');
  var plateMark = document.getElementById('plateMark');
  var enterField = document.getElementById('fieldEnter');

  var FIELDS = {
    hijrah: { year: '1 AH', name: 'Hijrah', place: 'the migration', ar: 'الهجرة' },
    badr: { year: '2 AH', name: 'Badr', place: 'the wells', ar: 'بدر' },
    uhud: { year: '3 AH', name: 'Uhud', place: 'the archers’ hill', ar: 'أحد' },
    khandaq: { year: '5 AH', name: 'Khandaq', place: 'the trench', ar: 'الخندق' },
    khaybar: { year: '7 AH', name: 'Khaybar', place: 'the forts', ar: 'خيبر' },
    mutah: { year: '8 AH', name: 'Muʿtah', place: 'the wādī', ar: 'مؤتة' },
    makkah: { year: '8 AH', name: 'Makkah', place: 'the opened city', ar: 'مكة' },
    hunayn: { year: '8 AH', name: 'Ḥunayn', place: 'the valley', ar: 'حنين' },
    masjid: { year: '1 AH – today', name: 'Masjid an-Nabawī', place: 'fourteen centuries', ar: 'المسجد النبوي' },
    kaaba: { year: 'reported – today', name: 'The Kaaba', place: 'the House through time', ar: 'الكعبة' }
  };

  var active = 'badr';
  var surveyMap = null;
  var frame = 2;
  var timer = null;

  function isReduced() {
    return !!(reduce && reduce.matches);
  }

  function paintPlate(name, quiet) {
    var key = FIELDS[name] ? name : 'badr';
    var field = FIELDS[key];
    if (plate) plate.setAttribute('data-field', key);
    if (enterField) {
      enterField.href = key + '/index.html';
      enterField.setAttribute('aria-label', 'Enter the ' + field.name + ' model');
    }
    if (!plate || !plateYear || !plateName) return;
    plateYear.textContent = field.year;
    plateName.textContent = field.name;
    if (platePlace) platePlace.textContent = field.place;
    if (plateAr) plateAr.textContent = field.ar;
    if (plateMark) plateMark.textContent = field.name + ' · ' + field.year;
    if (!quiet) stamp();
  }

  /* the plate is pressed, not faded: a short settle on the caption only */
  var stampTimer = null;
  function stamp() {
    if (!plate || isReduced()) return;
    window.clearTimeout(stampTimer);
    plate.classList.remove('is-stamped');
    /* force the animation to restart when a new field is chosen mid-settle */
    void plate.offsetWidth;
    plate.classList.add('is-stamped');
    stampTimer = window.setTimeout(function () {
      plate.classList.remove('is-stamped');
    }, 360);
  }

  function setPlate(name) {
    paintPlate(name);
  }

  function advance() {
    if (!frames.length) return;
    frame = (frame + 1) % frames.length;
    frames.forEach(function (item, index) {
      item.classList.toggle('is-on', index === frame);
    });
  }

  function schedule() {
    window.clearTimeout(timer);
    if (!frames.length || isReduced() || document.hidden || active !== 'badr') return;
    timer = window.setTimeout(function () {
      advance();
      schedule();
    }, 7000);
  }

  function setBattle(name) {
    if (!name || !FIELDS[name] || name === active) return;
    active = name;
    gate.setAttribute('data-battle', name);
    if (surveyMap) surveyMap.setCurrent(name);
    /* the visible action follows the selection immediately, even when the
       caption is still settling */
    if (enterField) {
      enterField.href = name + '/index.html';
      enterField.setAttribute('aria-label', 'Enter the ' + FIELDS[name].name + ' model');
    }
    Array.prototype.forEach.call(document.querySelectorAll('a[data-door]'), function (a) {
      if (a.getAttribute('data-door') === name) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
    setPlate(name);
    schedule();
  }

  /* Hovering or tabbing the register previews the field. A finger follows the
     link straight into the model, which is the better action on a phone. */
  if (doors) {
    doors.addEventListener('pointerover', function (event) {
      if (event.pointerType && event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
      var door = event.target.closest ? event.target.closest('[data-door]') : null;
      if (!door) return;
      setBattle(door.getAttribute('data-door'));
    });

    /* keyboard travel is a preview too */
    doors.addEventListener('focusin', function (event) {
      var door = event.target.closest ? event.target.closest('[data-door]') : null;
      if (!door) return;
      setBattle(door.getAttribute('data-door'));
    });
  }

  document.addEventListener('visibilitychange', schedule);
  if (reduce && reduce.addEventListener) reduce.addEventListener('change', schedule);

  paintPlate(active, true);
  Array.prototype.forEach.call(document.querySelectorAll('a[data-door]'), function (a) {
    if (a.getAttribute('data-door') === active) a.setAttribute('aria-current', 'true');
  });
  schedule();

  var mapBtn = document.getElementById('mapBtn');

  /* ------------------------------ the survey map.
     The same Ḥijāz sheet the model pages carry, opened from the register.
     It opens on the field the gate is showing, framed and lit; the doors' own
     hrefs are the markers' targets, so the map can never drift from the doors
     it stands beside. One control gives the whole road back. */
  if (mapBtn && window.HIJAZ_MAP) {
    var GLYPH_WHOLE = '<svg viewBox="0 0 18 18" aria-hidden="true" focusable="false"><path d="M2 6V2h4M12 2h4v4M16 12v4h-4M6 16H2v-4" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var GLYPH_FIELD = '<svg viewBox="0 0 18 18" aria-hidden="true" focusable="false"><path d="M9 3.8l5.2 5.2L9 14.2 3.8 9z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><circle cx="9" cy="9" r="1.3" fill="currentColor"/></svg>';
    var links = {};
    Array.prototype.forEach.call(document.querySelectorAll('a[data-door]'), function (a) {
      links[a.getAttribute('data-door')] = a.getAttribute('href');
    });
    var dialog = document.createElement('dialog');
    dialog.className = 'hmap';
    dialog.id = 'hmapDialog';
    dialog.setAttribute('aria-labelledby', 'hmapTitle');
    var sheet = document.createElement('div');
    sheet.className = 'hmap-sheet';
    sheet.setAttribute('tabindex', '-1');
    var head = document.createElement('div');
    head.className = 'hmap-head';
    var heading = document.createElement('div');
    heading.className = 'hmap-heading';
    var kicker = document.createElement('p');
    kicker.className = 'hmap-folio';
    kicker.innerHTML = '<svg viewBox="0 0 20 22" aria-hidden="true" focusable="false"><rect x="8.6" y="1" width="1.8" height="20" fill="currentColor"/><rect x="10.4" y="3" width="8.6" height="6" fill="currentColor"/></svg><span>the seerah atlas</span>';
    var title = document.createElement('h2');
    title.className = 'hmap-title';
    title.id = 'hmapTitle';
    title.innerHTML = 'the Ḥijāz <span class="hmap-title-kind">a survey</span>';
    var note = document.createElement('p');
    note.className = 'hmap-note';
    note.innerHTML = '<span class="hmap-note-item">bearings true to the country</span><i class="hmap-note-sep" aria-hidden="true"></i><span class="hmap-note-item">distances compressed</span><i class="hmap-note-sep" aria-hidden="true"></i><span class="hmap-note-item">Muʿtah continues on the Levant sheet</span>';
    var here = document.createElement('p');
    here.className = 'hmap-here';
    var hereYear = document.createElement('span');
    hereYear.className = 'hmap-here-year';
    var hereName = document.createElement('span');
    hereName.className = 'hmap-here-name';
    var herePlace = document.createElement('span');
    herePlace.className = 'hmap-here-place';
    here.appendChild(hereYear);
    here.appendChild(hereName);
    here.appendChild(herePlace);
    heading.appendChild(kicker);
    heading.appendChild(title);
    heading.appendChild(note);
    heading.appendChild(here);
    var actions = document.createElement('div');
    actions.className = 'hmap-head-actions';
    var modeBtn = document.createElement('button');
    modeBtn.className = 'hmap-mode';
    modeBtn.type = 'button';
    modeBtn.innerHTML = '<span class="hmap-mode-glyph"></span><span class="hmap-mode-label">the whole road</span>';
    var close = document.createElement('button');
    close.className = 'hmap-close';
    close.type = 'button';
    close.setAttribute('aria-label', 'close');
    close.innerHTML = '<svg viewBox="0 0 14 14" aria-hidden="true" focusable="false"><path d="M1 1l12 12M13 1L1 13" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>';
    actions.appendChild(modeBtn);
    actions.appendChild(close);
    head.appendChild(heading);
    head.appendChild(actions);
    var frame = document.createElement('div');
    frame.className = 'hmap-frame';
    var foot = document.createElement('div');
    foot.className = 'hmap-foot';
    var footP = document.createElement('p');
    footP.textContent = 'the Hijrah follows the sea-shore road the guide took (HIJ-015) · every ledger on this map awaits owner review';
    foot.appendChild(footP);
    var levant = document.createElement('a');
    levant.className = 'hmap-levant';
    levant.href = links.mutah || 'mutah/';
    levant.innerHTML = '<span>Muʿtah · the Levant sheet</span><svg viewBox="0 0 26 14" aria-hidden="true" focusable="false"><path d="M0 7h23M17 1l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';
    foot.appendChild(levant);
    sheet.appendChild(head);
    sheet.appendChild(frame);
    sheet.appendChild(foot);
    dialog.appendChild(sheet);
    document.body.appendChild(dialog);
    var map = window.HIJAZ_MAP.mount(frame, {
      links: links,
      current: active,
      lang: 'en',
      onMode: function (m) {
        mapMode = m;
        paintHead();
      }
    });
    surveyMap = map;
    var mapMode = 'focus';
    function paintHead() {
      var field = FIELDS[mapMode === 'focus' ? active : 'badr'];
      if (mapMode === 'focus' && field) {
        hereYear.textContent = field.year;
        hereName.textContent = field.name;
        herePlace.textContent = '· ' + field.place;
        here.style.display = '';
      } else {
        here.style.display = 'none';
      }
      var back = mapMode !== 'focus';
      var label = back ? 'your field' : 'the whole road';
      modeBtn.querySelector('.hmap-mode-glyph').innerHTML = back ? GLYPH_FIELD : GLYPH_WHOLE;
      modeBtn.querySelector('.hmap-mode-label').textContent = label;
      modeBtn.setAttribute('aria-label', label);
    }
    function setMode(mode, instant) {
      mapMode = mode;
      if (mode === 'focus') map.focus(active, instant);
      else map.survey(instant);
      paintHead();
    }
    mapBtn.addEventListener('click', function () {
      /* the survey is the gate's normal screen; a field is a zoom, not the
         first thing the surveyor sees */
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
      setMode('survey', true);
      mapBtn.setAttribute('aria-expanded', 'true');
      sheet.focus({ preventScroll: true });
    });
    modeBtn.addEventListener('click', function () {
      setMode(mapMode === 'focus' ? 'survey' : 'focus', false);
    });
    close.addEventListener('click', function () {
      if (typeof dialog.close === 'function') dialog.close();
      else dialog.removeAttribute('open');
    });
    dialog.addEventListener('close', function () {
      mapBtn.setAttribute('aria-expanded', 'false');
      mapBtn.focus({ preventScroll: true });
    });
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog) close.click();
    });
  }

  /* Warm the alternate fields once the page is quiet, so a door never opens onto black. */
  function warm() {
    var pictures = Array.prototype.slice.call(gate.querySelectorAll('.stage-layer img'));
    pictures.forEach(function (picture) {
      picture.loading = 'eager';
      if (picture.decode) picture.decode().catch(function () {});
    });
  }

  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(warm, { timeout: 2400 });
  } else {
    window.setTimeout(warm, 1400);
  }
})();
