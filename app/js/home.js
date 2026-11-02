/* seerah models · home page behaviour.
   Three enhancements, all progressive: the ring's caption swap, the row of
   moments, and the entrance pass. Without this file the page still reads. */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------ the ring: hover a frame, it names itself */
  var ring = document.getElementById('ring');
  var lede = document.getElementById('lede');
  if (ring && lede) {
    var base = lede.textContent;
    var frames = Array.prototype.slice.call(ring.querySelectorAll('.frame'));
    function hot(el) {
      ring.classList.add('is-hot');
      frames.forEach(function (f) { f.classList.toggle('is-on', f === el); });
      lede.textContent = el.getAttribute('data-cap') || base;
    }
    function cold() {
      ring.classList.remove('is-hot');
      frames.forEach(function (f) { f.classList.remove('is-on'); });
      lede.textContent = base;
    }
    frames.forEach(function (f) {
      f.addEventListener('pointerenter', function () { hot(f); });
      f.addEventListener('pointerleave', cold);
      f.addEventListener('focus', function () { hot(f); });
      f.addEventListener('blur', cold);
    });
  }

  /* ------------------------------ the row of moments: arrows and progress */
  var track = document.getElementById('track');
  var fill = document.getElementById('trackfill');
  if (track && fill) {
    var buttons = document.querySelectorAll('.how-nav button');
    function progress() {
      var max = track.scrollWidth - track.clientWidth;
      var p = max > 4 ? track.scrollLeft / max : 0;
      fill.style.width = (16 + p * 84).toFixed(1) + '%';
      buttons.forEach(function (b) {
        var dir = +b.getAttribute('data-dir');
        b.disabled = dir < 0 ? track.scrollLeft < 4 : track.scrollLeft > max - 4;
      });
    }
    track.addEventListener('scroll', progress, { passive: true });
    buttons.forEach(function (b) {
      b.addEventListener('click', function () {
        var col = track.querySelector('.col');
        var step = col ? col.getBoundingClientRect().width + 32 : 300;
        track.scrollBy({ left: step * (+b.getAttribute('data-dir')), behavior: reduce ? 'auto' : 'smooth' });
      });
    });
    window.addEventListener('resize', progress);
    progress();
  }

  /* ------------------------------ entrances: once, as each block arrives */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.15 });
    reveals.forEach(function (n) { io.observe(n); });
  } else {
    reveals.forEach(function (n) { n.classList.add('in'); });
  }

  /* ------------------------------ the board breathes with the scroll */
  var board = document.getElementById('board');
  if (board && !reduce) {
    var queued = false;
    var drift = function () {
      queued = false;
      var r = board.getBoundingClientRect();
      var vh = window.innerHeight;
      if (r.bottom < 0 || r.top > vh) return;
      var p = 1 - Math.min(1, Math.max(0, (r.top + r.height * 0.5) / vh));
      board.style.setProperty('--ss', (1 + p * 0.05).toFixed(4));
    };
    window.addEventListener('scroll', function () {
      if (!queued) { queued = true; requestAnimationFrame(drift); }
    }, { passive: true });
    drift();
  }
})();
