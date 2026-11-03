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
  var plateTimer = null;

  var FIELDS = {
    hijrah: { year: '1 AH', name: 'Hijrah', place: 'the migration' },
    badr: { year: '2 AH', name: 'Badr', place: 'the wells' },
    uhud: { year: '3 AH', name: 'Uhud', place: 'the archers’ hill' },
    khandaq: { year: '5 AH', name: 'Khandaq', place: 'the trench' },
    khaybar: { year: '7 AH', name: 'Khaybar', place: 'the forts' },
    mutah: { year: '8 AH', name: 'Muʿtah', place: 'the wādī' },
    makkah: { year: '8 AH', name: 'Makkah', place: 'the opened city' },
    hunayn: { year: '8 AH', name: 'Ḥunayn', place: 'the valley' },
    masjid: { year: '1 AH – today', name: 'Masjid an-Nabawī', place: 'fourteen centuries' }
  };

  var active = 'badr';
  var frame = 2;
  var timer = null;

  function isReduced() {
    return !!(reduce && reduce.matches);
  }

  function paintPlate(name) {
    var field = FIELDS[name] || FIELDS.badr;
    if (plate) plate.setAttribute('data-field', FIELDS[name] ? name : 'badr');
    if (!plate || !plateYear || !plateName) return;
    plateYear.textContent = field.year;
    plateName.textContent = field.name;
    var place = document.createElement('span');
    place.className = 'field-plate-place';
    place.textContent = '· ' + field.place;
    plateName.appendChild(place);
  }

  function setPlate(name) {
    if (!plate) return;
    window.clearTimeout(plateTimer);
    if (isReduced() || !plateYear) { paintPlate(name); return; }
    plate.classList.add('is-swapping');
    plateTimer = window.setTimeout(function () {
      paintPlate(name);
      plate.classList.remove('is-swapping');
    }, 150);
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
    setPlate(name);
    schedule();
  }

  /* On a narrow screen the field is a gallery you swipe; the plate rides with it.
     The register below still enters on one tap, so this is an enhancement. */
  var track = document.getElementById('stageTrack');
  var layers = track ? Array.prototype.slice.call(track.querySelectorAll('.stage-layer')) : [];
  var order = layers.map(function (layer) { return layer.getAttribute('data-field'); });
  var trackTick = false;

  function syncTrack() {
    trackTick = false;
    if (!track || !order.length) return;
    var width = track.clientWidth;
    if (!width || track.scrollWidth <= width + 4) return;
    var index = Math.round(track.scrollLeft / width);
    index = Math.max(0, Math.min(order.length - 1, index));
    if (order[index]) setBattle(order[index]);
  }

  function revealField(name) {
    if (!track || !order.length) return;
    var width = track.clientWidth;
    var index = order.indexOf(name);
    if (!width || index < 0 || track.scrollWidth <= width + 4) return;
    var left = index * width;
    if (Math.abs(track.scrollLeft - left) > 1) track.scrollLeft = left;
  }

  if (track) {
    track.addEventListener('scroll', function () {
      if (trackTick) return;
      trackTick = true;
      window.requestAnimationFrame(syncTrack);
    }, { passive: true });

    var resizeTick = false;
    window.addEventListener('resize', function () {
      if (resizeTick) return;
      resizeTick = true;
      window.requestAnimationFrame(function () {
        resizeTick = false;
        revealField(active);
      });
    }, { passive: true });
  }

  if (doors) {
    /* A mouse or pen previews the field its door opens; a finger follows the link. */
    doors.addEventListener('pointerover', function (event) {
      if (event.pointerType && event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
      var door = event.target.closest ? event.target.closest('[data-door]') : null;
      if (!door) return;
      setBattle(door.getAttribute('data-door'));
      revealField(door.getAttribute('data-door'));
    });

    /* keyboard travel is a preview too */
    doors.addEventListener('focusin', function (event) {
      var door = event.target.closest ? event.target.closest('[data-door]') : null;
      if (!door) return;
      setBattle(door.getAttribute('data-door'));
      revealField(door.getAttribute('data-door'));
    });
  }

  document.addEventListener('visibilitychange', schedule);
  if (reduce && reduce.addEventListener) reduce.addEventListener('change', schedule);

  paintPlate(active);
  schedule();

  /* The last register keeps its separator; if it begins a new line, the dot would
     read as a bullet, so drop it there. */
  var ahead = document.querySelector('.ahead');
  var aheadLine = ahead ? ahead.querySelector('.ahead-line') : null;
  var aheadTail = ahead ? ahead.querySelector('.ahead-tail') : null;
  var mapBtn = document.getElementById('mapBtn');

  function fitAhead() {
    var orphan = false;
    if (aheadLine && aheadTail) {
      var line = aheadLine.getBoundingClientRect();
      var tail = aheadTail.getBoundingClientRect();
      orphan = tail.left - line.left < 12;
    }
    /* the map button is part of the same line: hide the separator if it wraps */
    if (aheadLine && mapBtn) {
      var lb = aheadLine.getBoundingClientRect();
      var bb = mapBtn.getBoundingClientRect();
      if (bb.left - lb.left < 12) orphan = true;
    }
    if (ahead) ahead.classList.toggle('ahead--orphan', orphan);
  }

  fitAhead();
  window.addEventListener('resize', fitAhead, { passive: true });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitAhead);

  /* ------------------------------ the survey map.
     The same Ḥijāz sheet the model pages carry, opened from the register.
     It opens on the field the gate is showing, framed and lit; the doors' own
     hrefs are the markers' targets, so the map can never drift from the doors
     it stands beside. One control gives the whole road back. */
  if (mapBtn && window.HIJAZ_MAP) {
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
    kicker.className = 'hmap-kicker';
    kicker.innerHTML = '<svg viewBox="0 0 20 22" aria-hidden="true" focusable="false"><rect x="8.6" y="1" width="1.8" height="20" fill="currentColor"/><rect x="10.4" y="3" width="8.6" height="6" fill="currentColor"/></svg><span>the seerah atlas</span>';
    var title = document.createElement('h2');
    title.className = 'hmap-title';
    title.id = 'hmapTitle';
    title.textContent = 'the eight fields · a survey';
    var note = document.createElement('p');
    note.className = 'hmap-note';
    note.textContent = 'bearings true to the country · distances compressed · Muʿtah continues on the Levant sheet';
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
    modeBtn.setAttribute('aria-pressed', 'false');
    modeBtn.textContent = 'the whole road';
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
    var mapMode = 'focus';
    function paintHead() {
      var field = FIELDS[mapMode === 'focus' ? active : 'badr'];
      if (mapMode === 'focus' && field) {
        hereYear.textContent = field.year;
        hereName.textContent = field.name;
        herePlace.textContent = '· ' + field.place;
        here.style.display = '';
        modeBtn.textContent = 'the whole road';
        modeBtn.setAttribute('aria-pressed', 'false');
      } else {
        here.style.display = 'none';
        modeBtn.textContent = 'your field';
        modeBtn.setAttribute('aria-pressed', 'true');
      }
    }
    function setMode(mode, instant) {
      mapMode = mode;
      if (mode === 'focus') map.focus(active, instant);
      else map.survey(instant);
      paintHead();
    }
    mapBtn.addEventListener('click', function () {
      setMode('focus', true);
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
      sheet.focus({ preventScroll: true });
    });
    modeBtn.addEventListener('click', function () {
      setMode(mapMode === 'focus' ? 'survey' : 'focus', false);
    });
    close.addEventListener('click', function () {
      if (typeof dialog.close === 'function') dialog.close();
      else dialog.removeAttribute('open');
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
