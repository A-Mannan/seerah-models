/* Masjid an-Nabawī · the page descriptor. Copy, sound cues and build tag. */
window.BATTLE_PAGE = {
  key: 'masjid',
  build: 'build aw · Masjid an-Nabawī on the shared engine',
  speeds: [0.5, 1, 1.5, 2],
  copy: {
    en: {
      play: 'play', pause: 'pause', replay: 'replay',
      soundOn: 'sound on', soundOff: 'sound off', lang: 'اردو', home: 'atlas',
      brand: 'masjid an-nabawī <em>· fourteen centuries</em>',
      legendM: '<b>the built fabric</b><span class="legend-detail"> · only what stood in its year</span>',
      legendQ: '<b>the earlier footprint</b><span class="legend-detail"> · traced on the floor</span>',
      hint: 'drag to look around · scroll to zoom',
      teardown: 'take apart', teardownOn: 'put back',
      phases: ['the first build', 'the turning', 'the enlargement', 'ʿUmar’s expansion',
        'ʿUthmān’s stone', 'the Umayyad mosque', 'the ʿAbbāsid enlargement', 'the dome',
        'the Ottoman mosque', 'the first Saudi', 'the present'],
      phasesShort: ['first build', 'turning', 'enlargement', 'ʿUmar', 'ʿUthmān',
        'Umayyad', 'ʿAbbāsid', 'dome', 'Ottoman', 'first Saudi', 'present']
    },
    ur: {
      play: 'چلائیں', pause: 'وقفہ', replay: 'دوبارہ',
      soundOn: 'آواز آن', soundOff: 'آواز آف', lang: 'EN', home: 'اطلس',
      brand: 'مسجد نبوی <em>· چودہ صدیاں</em>',
      legendM: '<b>عمارت</b><span class="legend-detail"> · ہر دور میں صرف وہی جو اس سال موجود تھا</span>',
      legendQ: '<b>پرانہ نقش</b><span class="legend-detail"> · فرش پر لکیر</span>',
      hint: 'گھسیٹ کر دیکھیں · زوم کریں · موڑیں',
      teardown: 'کھولیں', teardownOn: 'دوبارہ جوڑیں',
      phases: ['پہلی تعمیر', 'قبلہ کی تبدیلی', 'توسیع', 'عمر کی توسیع',
        'عثمان کا پتھر', 'اموی مسجد', 'عباسی توسیع', 'گنبد',
        'عثمانی مسجد', 'پہلی سعودی', 'آج'],
      phasesShort: ['پہلی تعمیر', 'قبلہ', 'توسیع', 'عمر', 'عثمان',
        'اموی', 'عباسی', 'گنبد', 'عثمانی', 'پہلی سعودی', 'آج']
    }
  },
  /* a building, not a battle: wind on the plain and the low murmur of a city
     that grows around the mosque. No clash, no invented impact. */
  cue: [
    { rumble: 0.00, time: 1.8, bed: { wind: 0.20 } },
    { rumble: 0.04, time: 1.4, bed: { wind: 0.17 } },
    { rumble: 0.07, time: 1.4, bed: { wind: 0.16 } },
    { rumble: 0.09, time: 1.4, bed: { wind: 0.15 } },
    { rumble: 0.11, time: 1.5, bed: { wind: 0.14 } },
    { rumble: 0.14, time: 1.6, bed: { wind: 0.13 } },
    { rumble: 0.12, time: 1.6, bed: { wind: 0.15 } },
    { rumble: 0.18, time: 1.7, bed: { wind: 0.14 } },
    { rumble: 0.24, time: 1.6, bed: { wind: 0.12 } },
    { rumble: 0.26, time: 2.0, bed: { wind: 0.11 } }
  ],
  audio: {
    tick: function () { /* no event sounds in a survey of built fabric */ }
  }
};
