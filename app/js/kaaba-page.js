/* The Kaaba · the House at the centre — the page descriptor. Copy and build tag. */
window.BATTLE_PAGE = {
  key: 'kaaba',
  build: 'build bg · The Kaaba on the shared engine',
  speeds: [0.5, 1, 1.5, 2],
  /* a model first, not a walk: the orbit and the phase cameras carry the
     story, so the field's walk control is left out */
  walk: { enabled: false },
  copy: {
    en: {
      play: 'play', pause: 'pause', replay: 'replay',
      lang: 'اردو',
      battles: 'fields', homeAria: 'The Seerah Atlas, all ten fields',
      orbit: 'orbit', orbitAria: 'turn the slow turntable on or off',
      brand: 'the kaaba <em>· the house through time</em>',
      legendM: '<b>the House</b><span class="legend-detail"> · nominal massing, approximate</span>',
      legendQ: '<b>the precinct</b><span class="legend-detail"> · grows era by era</span>',
      hint: 'drag to look around · scroll to zoom',
      lensGroup: 'view lenses',
      lensTitle: 'view',
      lensKiswah: 'kiswah',
      lensKiswahHint: 'the cloth covering',
      lensInside: 'inside',
      lensInsideHint: 'the interior cutaway',
      lensReveal: 'reveal',
      lensRevealHint: 'the missing strip',
      lensKiswahAria: 'show or hide the cloth covering',
      lensInsideAria: 'ghost the walls to show the reported interior',
      lensRevealAria: 'highlight the missing strip of the full foundation counted as the House',
      phases: ['the founding enclosure (reported)', 'the Quraysh rebuild',
        'Ibn al-Zubayr’s rebuild', 'al-Ḥajjāj’s reversion', 'the Ottoman rebuild',
        'the Saudi restoration', 'the present'],
      phasesShort: ['Ibrāhīm (reported)', 'Quraysh', 'Ibn al-Zubayr',
        'al-Ḥajjāj', 'Ottoman', 'Saudi', 'present']
    },
    ur: {
      play: 'چلائیں', pause: 'وقفہ', replay: 'دوبارہ',
      lang: 'EN',
      battles: 'میدان', homeAria: 'اطلسِ سیرت، دس میدان',
      orbit: 'گردش', orbitAria: 'دھیمی گردش کو آن یا آف کریں',
      brand: 'کعبہ <em>· وقت کے ساتھ گھر</em>',
      legendM: '<b>گھر</b><span class="legend-detail"> · اندازہ، ناپ تقریباً</span>',
      legendQ: '<b>حرم</b><span class="legend-detail"> · دور بہ دور بڑھتا ہے</span>',
      hint: 'گھسیٹ کر دیکھیں · زوم کریں · موڑیں',
      lensGroup: 'دیکھنے کے انداز',
      lensTitle: 'منظر',
      lensKiswah: 'غلاف',
      lensKiswahHint: 'کپڑے کا غلاف',
      lensInside: 'اندر',
      lensInsideHint: 'اندر کا نقشہ',
      lensReveal: 'بنیاد',
      lensRevealHint: 'گمشدہ پٹی',
      lensKiswahAria: 'غلاف دکھائیں یا چھپائیں',
      lensInsideAria: 'دیواروں کو شفاف کر کے اندر کی جھلک دکھائیں',
      lensRevealAria: 'پوری بنیاد کی گمشدہ پٹی دکھائیں جو گھر میں شمار ہوتی ہے',
      phases: ['بنیاد کا احاطہ (منقول)', 'قریش کی تعمیر', 'ابن زبیر کی تعمیر',
        'حجاج کا پلٹانا', 'عثمانی تعمیر', 'سعودی مرمت', 'آج'],
      phasesShort: ['ابراہیم (منقول)', 'قریش', 'ابن زبیر', 'حجاج', 'عثمانی', 'سعودی', 'آج']
    }
  }
};
