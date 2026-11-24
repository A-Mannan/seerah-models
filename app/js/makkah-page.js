/* Makkah · the page descriptor. Copy, sound cues and the build tag for the shell. */
window.BATTLE_PAGE = {
  key: 'makkah',
  build: 'build ar · Makkah on the shared engine',
  speeds: [0.5, 1, 1.5, 2],
  copy: {
    en: {
      play: 'play', pause: 'pause', replay: 'replay',
      soundOn: 'sound on', soundOff: 'sound off', lang: 'اردو', home: 'atlas',
      brand: 'makkah <em>· the opening</em>',
      legendM: '<b>the Muslims</b><span class="legend-detail"> · about 10,000</span>',
      legendQ: '<b>Makkah</b><span class="legend-detail"> · the city and the Ḥaram</span>',
      hint: 'drag to look around · scroll to zoom',
      phases: ['the city', 'the broken truce', 'the camp', 'the entry', 'al-Khandamah', 'the House', 'the call', 'the road']
    },
    ur: {
      play: 'چلائیں', pause: 'وقفہ', replay: 'دوبارہ',
      soundOn: 'آواز آن', soundOff: 'آواز آف', lang: 'EN', home: 'اطلس',
      brand: 'مکہ <em>· فتح مکہ</em>',
      legendM: '<b>مسلمان</b><span class="legend-detail"> · تقریباً ۱۰٬۰۰۰</span>',
      legendQ: '<b>مکہ</b><span class="legend-detail"> · شہر اور حرم</span>',
      hint: 'گھسیٹ کر دیکھیں · زوم کریں · موڑیں',
      phases: ['شہر', 'عہد کا ٹوٹنا', 'کیمپ', 'داخلہ', 'خندمہ', 'کعبہ', 'پکار', 'راستہ']
    }
  },
  /* the city, the broken truce, the camp, the entry, al-Khandamah, the House, the call, the road */
  cue: [
    { rumble: 0.08, time: 1.0, bed: { wind: 0.4 } },
    { rumble: 0.10, time: 1.2, bed: { wind: 0.5 } },
    /* the camp: a host around its fires, the fire bed under the murmur */
    { rumble: 0.42, time: 1.0, bed: { fire: 0.62, wind: 0.35 } },
    { rumble: 0.36, time: 1.0, bed: { wind: 0.5 } },
    { rumble: 0.34, time: 0.6, crack: true },
    { rumble: 0.18, time: 1.3, bed: { wind: 0.35 } },
    { rumble: 0.22, time: 1.3, bed: { wind: 0.3 } },
    { rumble: 0.08, time: 1.5, bed: { wind: 0.5 } }
  ],
  audio: {
    tick: function (c) {
      var i = c.info.i, t = c.info.t, now = performance.now();
      /* the only clash in the model: al-Khandamah, brief and at the lane */
      if (i === 4 && t > 0.14 && t < 0.62) {
        if (now - (c.B._clashT || 0) > 520 + Math.random() * 620) {
          c.S.play('clash'); c.B._clashT = now;
        }
      }
      /* the idols come down through the House phase: stone on stone, no voice */
      if (i === 5 && t > 0.14 && t < 0.62) {
        if (now - (c.B._idolT || 0) > 760 + Math.random() * 420) {
          c.S.play('thud'); c.B._idolT = now;
        }
      }
    }
  }
};
