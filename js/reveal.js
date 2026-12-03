/*
  Scroll reveal for Rasa Karya.
  Adds .reveal to a fixed set of selectors, then flips .is-visible once each
  element enters the viewport. Unobserves after firing: one-way, no flicker.
  ponytail: one observer for the whole site instead of per-page scroll logic.
*/
(function () {
  var SELECTORS = [
    '.bake-schedule',
    '.section-head',
    '.products > *',
    '.stats > *',
    '.story-copy',
    '.story img',
    '.partner dl',
    '.partner-inner > *',
    '.about-origin-copy',
    '.about-origin-photo',
    '.about-section-heading',
    '.about-timeline > li',
    '.values-heading',
    '.about-values > .value-card',
    '.about-facilities-copy',
    '.about-facilities-photo',
    '.gateway-card',
    '.collection-grid > *',
    '.service-cards > *',
    '.form-container',
    '.sidebar-contact',
    '.partner-logos-grid > *',
    '.info-card',
    '.map-card'
  ];

  var RIGHT = ['.story img', '.about-origin-photo', '.about-facilities-photo', '.map-card'];

  if (!('IntersectionObserver' in window)) return;

  var targets = [];
  SELECTORS.forEach(function (sel) {
    document.querySelectorAll(sel).forEach(function (el) {
      // Group members stagger by their index within the group.
      var siblings = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      el.classList.add('reveal');
      if (RIGHT.indexOf(sel) !== -1) el.classList.add('reveal--right');
      if (siblings > 0) el.style.setProperty('--delay', Math.min(siblings, 3) * 70 + 'ms');
      targets.push(el);
    });
  });

  var observerFired = false;
  var pending = [];

  function inView(el) {
    var box = el.getBoundingClientRect();
    return box.top < window.innerHeight * 0.9 && box.bottom > 0;
  }

  function show(el) {
    el.classList.add('is-visible');
    observer.unobserve(el);
  }

  // Reveal whatever is on screen right now, drop it from the pending list.
  function revealInView() {
    for (var i = pending.length - 1; i >= 0; i--) {
      if (inView(pending[i])) {
        show(pending[i]);
        pending.splice(i, 1);
      }
    }
  }

  var observer = new IntersectionObserver(
    function (entries) {
      observerFired = true;
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        show(entry.target);
        var i = pending.indexOf(entry.target);
        if (i !== -1) pending.splice(i, 1);
      });
    },
    { rootMargin: '0px 0px -10% 0px', threshold: 0.01 }
  );

  targets.forEach(function (el) {
    // Anything already on screen at load shows immediately, no hidden flash.
    if (inView(el)) {
      show(el);
    } else {
      observer.observe(el);
      pending.push(el);
    }
  });

  // Fallback sweep. Di HP (momentum scroll, tab di-throttle, in-app browser)
  // callback observer kadang baru jalan setelah scroll benar-benar berhenti;
  // tanpa sweep ini konten bisa tertahan opacity 0. Cek ulang sekali per frame.
  var ticking = false;
  function onScroll() {
    if (ticking || !pending.length) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      ticking = false;
      revealInView();
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });

  // Safety net: if the observer never reports a single entry (dead observer,
  // hidden tab, print, snapshot tooling) nothing would ever appear. Only then
  // reveal everything; a healthy observer keeps the staggered scroll entrance.
  window.addEventListener('beforeprint', function () {
    pending.forEach(function (el) { el.classList.add('is-visible'); });
  });
  window.setTimeout(function () {
    if (!observerFired) {
      pending.forEach(function (el) { el.classList.add('is-visible'); });
      pending = [];
    } else {
      revealInView();
    }
  }, 1200);
})();
