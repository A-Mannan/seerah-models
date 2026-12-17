/* Hijrah · the page descriptor. Copy, sound cues and the build tag for the shell. */
window.BATTLE_PAGE = {
  key: 'hijrah',
  /* the pilot field: walking is bounded to the phase's safe station */
  walk: { enabled: true },
  build: 'build bc · the Hijrah on the shared engine',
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
};
