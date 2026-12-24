/* ==========================================================================
   Style Attribute — shared behaviour (all pages)
   Content is visible by default; animation only enhances it, so a failed
   CDN load or reduced-motion preference never hides anything.
   ========================================================================== */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var header = document.querySelector('.site-header');

  /* ─── Footer year ─── */
  var yr = document.getElementById('year');
  if (yr) yr.textContent = new Date().getFullYear();

  /* ─── Sticky header condenses on scroll ─── */
  function onScroll() { header.classList.toggle('is-scrolled', window.scrollY > 24); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ─── Mobile nav: slide-in panel, Esc to close, focus trap ─── */
  var toggle = document.querySelector('.nav-toggle');
  var panel = document.getElementById('nav-panel');
  var backdrop = document.querySelector('.nav-backdrop');
  var mq = window.matchMedia('(max-width: 820px)');

  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    panel.classList.toggle('is-open', open);
    backdrop.classList.toggle('is-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) panel.querySelector('a').focus(); else if (mq.matches) toggle.focus();
  }
  function menuOpen() { return toggle.getAttribute('aria-expanded') === 'true'; }

  toggle.addEventListener('click', function () { setMenu(!menuOpen()); });
  backdrop.addEventListener('click', function () { setMenu(false); });
  panel.addEventListener('click', function (e) { if (e.target.closest('a') && menuOpen()) setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (!menuOpen()) return;
    if (e.key === 'Escape') { setMenu(false); return; }
    if (e.key !== 'Tab') return;
    var f = [toggle].concat([].slice.call(panel.querySelectorAll('a')));
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  mq.addEventListener('change', function (e) { if (!e.matches && menuOpen()) setMenu(false); });

  /* ─── Contact form (Formspree, unchanged endpoint) ─── */
  var form = document.getElementById('contactForm');
  if (form) {
    var status = document.getElementById('formStatus');
    var btn = form.querySelector('button[type="submit"]');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var label = btn.textContent;
      btn.disabled = true; btn.textContent = 'Sending…';
      status.className = 'form-status'; status.textContent = '';
      fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
        .then(function (res) {
          if (!res.ok) throw new Error('bad status');
          form.reset();
          status.classList.add('ok');
          status.textContent = 'Thanks! Your message has been sent. We’ll get back to you soon.';
        })
        .catch(function () {
          status.classList.add('err');
          status.textContent = 'Something went wrong. Please try again or email hello@styleattribute.com.';
        })
        .then(function () { btn.disabled = false; btn.textContent = label; });
    });
  }

  /* ─── Motion (GSAP + ScrollTrigger from CDN; skipped if blocked or reduced motion) ─── */
  var stats = [].slice.call(document.querySelectorAll('[data-count]'));
  function setCount(el, n) { el.textContent = n + (el.getAttribute('data-suffix') || ''); }

  if (reduceMotion || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  // Hero headline: line-by-line reveal, then the rest of the hero
  var tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  tl.from('.hero .badge', { y: 20, opacity: 0, duration: .6 })
    .from('.hero h1 .line', { yPercent: 40, opacity: 0, duration: .9, stagger: .12 }, '-=.3')
    .from('.hero-lead, .hero-actions', { y: 24, opacity: 0, duration: .7, stagger: .12 }, '-=.5')
    .from('.hero .stats > *', { y: 24, opacity: 0, duration: .6, stagger: .1 }, '-=.4');

  // Section reveals; groups marked data-stagger animate their children in sequence
  gsap.utils.toArray('[data-stagger]').forEach(function (group) {
    gsap.from(group.children, {
      y: 40, opacity: 0, duration: .8, stagger: .1, ease: 'power3.out', clearProps: 'transform,opacity',
      scrollTrigger: { trigger: group, start: 'top 85%', once: true }
    });
  });
  gsap.utils.toArray('[data-reveal]').forEach(function (el) {
    gsap.from(el, {
      y: 36, opacity: 0, duration: .8, ease: 'power3.out', clearProps: 'transform,opacity',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true }
    });
  });

  // Count-up numbers
  stats.forEach(function (el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    var o = { v: 0 };
    setCount(el, 0);
    ScrollTrigger.create({
      trigger: el, start: 'top 92%', once: true,
      onEnter: function () {
        gsap.to(o, { v: target, duration: 1.6, ease: 'power2.out', onUpdate: function () { setCount(el, Math.round(o.v)); }, onComplete: function () { setCount(el, target); } });
      }
    });
  });
})();
