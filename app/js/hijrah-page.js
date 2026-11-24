/* Hijrah · the page descriptor. Copy, sound cues and the build tag for the shell. */
window.BATTLE_PAGE = {
  key: 'hijrah',
  /* the pilot field: walking is bounded to the phase's safe station */
  walk: { enabled: true },
  build: 'build ar · the Hijrah on the shared engine',
  speeds: [0.5, 1, 1.5, 2],
  copy: {
    en: {
      play: 'play', pause: 'pause', replay: 'replay',
      soundOn: 'sound on', soundOff: 'sound off', lang: 'اردو', home: 'atlas',
      brand: 'hijrah <em>· the migration</em>',
      legendM: '<b>the two she-camels</b><span class="legend-detail"> · laden, in the lane</span>',
      legendQ: '<b>the pursuit</b><span class="legend-detail"> · Quraysh riders on the road</span>',
      hint: 'drag to look around · scroll to zoom',
      map: 'map',
      survey: '3D survey', surveyShort: '3D', surveyAria: '3D survey of the migration',
      surveyFolio: 'the migration · a survey', surveyTitle: 'Makkah to Madīnah',
      surveySub: 'the sea-shore road · Rabīʿ al-Awwal, 1 AH',
      surveyLegendRoute: 'the road', surveyLegendStop: 'a station', surveyLegendToken: 'the caravan',
      surveyFilm: 'return to the journey', surveySheet: 'the drawn sheet',
      surveyHint: 'drag to turn the sheet · scroll to zoom · choose a station',
      phases: ['the night', 'the cave', 'the road', 'Suraqah', 'the tent', 'Qubāʾ', 'the entry', 'Madīnah']
    },
    ur: {
      play: 'چلائیں', pause: 'وقفہ', replay: 'دوبارہ',
      soundOn: 'آواز آن', soundOff: 'آواز آف', lang: 'EN', home: 'اطلس',
      brand: 'ہجرت <em>· مدینہ کا سفر</em>',
      legendM: '<b>دو اونٹنیاں</b><span class="legend-detail"> · لدی ہوئی، گلی میں</span>',
      legendQ: '<b>تعاقب</b><span class="legend-detail"> · راستے پر قریش کے سوار</span>',
      hint: 'گھسیٹ کر دیکھیں · زوم کریں · موڑیں',
      map: 'نقشہ',
      survey: '3D نقشہ', surveyShort: '3D', surveyAria: 'ہجرت کا 3D نقشہ',
      surveyFolio: 'ہجرت · ایک نقشہ', surveyTitle: 'مکہ سے مدینہ',
      surveySub: 'ساحلی راستہ · ربیع الاول، ۱ ہجری',
      surveyLegendRoute: 'راستہ', surveyLegendStop: 'منزل', surveyLegendToken: 'قافلہ',
      surveyFilm: 'سفر پر واپس', surveySheet: 'کھلا نقشہ',
      surveyHint: 'شیٹ گھمانے کے لیے گھمائیں · زوم کے لیے اسکرول · منزل چنیں',
      phases: ['رات', 'غار', 'راستہ', 'سراقہ', 'خیمہ', 'قبا', 'داخلہ', 'مدینہ']
    }
  },
  /* the night, the cave, the road, Suraqah, the tent, Qubāʾ, the entry, Madīnah.
     A journey, not a battle: wind, fire and the crowd at the two welcomes, no clash. */
  cue: [
    { rumble: 0, time: 1.6, bed: { wind: 0.22 } },
    { rumble: 0, time: 1.2, bed: { wind: 0.46 } },
    { rumble: 0, time: 1.4, bed: { wind: 0.42 } },
    { rumble: 0, time: 0.8, bed: { wind: 0.28 }, sfx: 'thud' },
    { rumble: 0, time: 1.2, bed: { fire: 0.42, wind: 0.26 } },
    { rumble: 0.22, time: 1.4, bed: { wind: 0.18 } },
    { rumble: 0.5, time: 1.2, bed: { wind: 0.08, fire: 0 } },
    { rumble: 0.3, time: 1.6, bed: { fire: 0.26, wind: 0.24 } }
  ],
  audio: {
    tick: function (c) {
      var i = c.info.i, t = c.info.t;
      /* the pursuers below the ledge — hooves and halt, thin and far */
      if (i === 1 && t > 0.30 && t < 0.58) {
        if (performance.now() - (c.B._searchT || 0) > 2100) {
          c.S.play('thud'); c.B._searchT = performance.now();
        }
      }
      /* the horse's forelegs go deep, then the crested halt */
      if (i === 3 && t > 0.30 && t < 0.46) {
        if (performance.now() - (c.B._sinkT || 0) > 2600) {
          c.S.play('thud'); c.B._sinkT = performance.now();
        }
      }
      /* the welcome — a low swell of voices, never a cheer */
      if ((i === 5 && t > 0.42) || i === 6) {
        if (!c.B._welcome) { c.S.play('roar'); c.B._welcome = true; }
      } else if (i < 5) {
        c.B._welcome = false;
      }
    }
  }
};
