/* ==========================================================================
   Style Attribute — shared behaviour (all pages)
   Content is visible by default; animation only enhances it, so a failed
   CDN load or a reduced-motion preference never hides anything.
   ========================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var header = document.querySelector('.site-header');

  /* ─── Cookie consent + Google Analytics (loads only after "Accept") ─── */
  var GA_ID = 'G-ECK92HPFKV', CKEY = 'sa-consent', gaLoaded = false;
  function getConsent() { try { return localStorage.getItem(CKEY); } catch (e) { return null; } }
  function setConsent(v) { try { localStorage.setItem(CKEY, v); } catch (e) { /* private mode */ } }
  function loadGA() {
    if (gaLoaded) return; gaLoaded = true;
    window['ga-disable-' + GA_ID] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    var s = document.createElement('script');
    s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
    window.gtag('js', new Date()); window.gtag('config', GA_ID);
  }
  function clearGA() {
    window['ga-disable-' + GA_ID] = true;
    document.cookie.split(';').forEach(function (c) {
      var n = c.split('=')[0].trim();
      if (n.indexOf('_ga') !== 0) return;
      ['', '; domain=' + location.hostname, '; domain=.' + location.hostname.replace(/^www\./, '')].forEach(function (d) {
        document.cookie = n + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d;
      });
    });
  }
  var cookieBox = document.createElement('div');
  cookieBox.className = 'cookie'; cookieBox.hidden = true;
  cookieBox.setAttribute('role', 'dialog'); cookieBox.setAttribute('aria-labelledby', 'cookie-title');
  cookieBox.innerHTML = '<h2 id="cookie-title">Cookies</h2><p>We use Google Analytics cookies to understand how this site is used. They are only set if you accept. See our <a href="privacy-policy.html">Privacy Policy</a>.</p><div class="cookie-actions"><button type="button" class="btn btn--ghost btn--sm" data-cookie="denied">Decline</button><button type="button" class="btn btn--primary btn--sm" data-cookie="granted">Accept</button></div>';
  document.body.appendChild(cookieBox);
  cookieBox.addEventListener('click', function (e) {
    var b = e.target.closest('[data-cookie]'); if (!b) return;
    var v = b.getAttribute('data-cookie');
    setConsent(v); cookieBox.hidden = true;
    if (v === 'granted') loadGA(); else clearGA();
  });
  [].slice.call(document.querySelectorAll('[data-cookie-settings]')).forEach(function (el) {
    el.addEventListener('click', function () { cookieBox.hidden = false; cookieBox.querySelector('[data-cookie="granted"]').focus(); });
  });
  var consent = getConsent();
  if (consent === 'granted') loadGA(); else if (consent !== 'denied') cookieBox.hidden = false;

  /* ─── Pricing buttons pre-fill the contact form ─── */
  [].slice.call(document.querySelectorAll('[data-plan]')).forEach(function (a) {
    a.addEventListener('click', function () {
      var sel = document.getElementById('f-service'), msg = document.getElementById('f-msg');
      if (sel) sel.value = a.getAttribute('data-service');
      if (msg && (!msg.value || msg.getAttribute('data-auto') === '1')) { msg.value = a.getAttribute('data-msg') + ' '; msg.setAttribute('data-auto', '1'); }
    });
  });
  var msgBox = document.getElementById('f-msg');
  if (msgBox) msgBox.addEventListener('input', function () { msgBox.removeAttribute('data-auto'); });

  /* ─── Footer year ─── */
  var yr = document.getElementById('year');
  if (yr) yr.textContent = new Date().getFullYear();

  /* ─── Theme toggle (light by default; choice saved in localStorage) ─── */
  var themeBtn = document.querySelector('.theme-toggle');
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  function applyThemeUi() {
    var dark = root.getAttribute('data-theme') === 'dark';
    if (themeBtn) themeBtn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    if (themeMeta) themeMeta.setAttribute('content', dark ? '#0a0f1e' : '#ffffff');
  }
  applyThemeUi();
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.classList.add('theme-anim');                       // brief colour fade
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('sa-theme', next); } catch (e) { /* private mode */ }
      applyThemeUi();
      setTimeout(function () { root.classList.remove('theme-anim'); }, 450);
    });
  }

  /* ─── Scroll: header condense, progress bar, back-to-top ─── */
  var bar = document.querySelector('.progress');
  var toTop = document.querySelector('.to-top');
  var ticking = false;
  function onScroll() {
    var y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 24);
    if (bar) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';
    }
    if (toTop) toTop.classList.toggle('is-visible', y > 700);
    ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
  if (toTop) toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }); });

  /* ─── Highlight the nav link of the section in view (homepage) ─── */
  var navLinks = [].slice.call(document.querySelectorAll('.nav-links a[href^="#"]:not(.btn)'));
  if (navLinks.length && 'IntersectionObserver' in window) {
    var map = {};
    navLinks.forEach(function (a) { var s = document.querySelector(a.getAttribute('href')); if (s) map[s.id] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (a) { a.classList.remove('is-active'); });
        if (map[en.target.id]) map[en.target.id].classList.add('is-active');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function (id) { spy.observe(document.getElementById(id)); });
  }

  /* ─── Mobile nav: slide-in panel, Esc to close, focus trap ─── */
  var toggle = document.querySelector('.nav-toggle');
  var panel = document.getElementById('nav-panel');
  var backdrop = document.querySelector('.nav-backdrop');
  var mq = window.matchMedia('(max-width: 860px)');

  function menuOpen() { return toggle.getAttribute('aria-expanded') === 'true'; }
  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    panel.classList.toggle('is-open', open);
    backdrop.classList.toggle('is-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) panel.querySelector('a').focus(); else if (mq.matches) toggle.focus();
  }
  toggle.addEventListener('click', function () { setMenu(!menuOpen()); });
  backdrop.addEventListener('click', function () { setMenu(false); });
  panel.addEventListener('click', function (e) { if (e.target.closest('a') && menuOpen()) setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (!menuOpen()) return;
    if (e.key === 'Escape') { setMenu(false); return; }
    if (e.key !== 'Tab') return;
    var f = [].slice.call(panel.querySelectorAll('a')).concat([toggle]);
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  mq.addEventListener('change', function (e) { if (!e.matches && menuOpen()) setMenu(false); });

  /* ─── Card spotlight follows the cursor ─── */
  if (finePointer) {
    document.addEventListener('pointermove', function (e) {
      var card = e.target.closest && e.target.closest('.card');
      if (!card) return;
      var r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }, { passive: true });
  }

  /* ─── Hero mockup tilts toward the cursor ─── */
  var mockWrap = document.querySelector('.mock-wrap');
  if (mockWrap && finePointer && !reduceMotion) {
    var mock = mockWrap.querySelector('.mock');
    mockWrap.addEventListener('pointermove', function (e) {
      var r = mockWrap.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      mock.style.setProperty('--ry', (x * 10).toFixed(2) + 'deg');
      mock.style.setProperty('--rx', (-y * 8).toFixed(2) + 'deg');
    });
    mockWrap.addEventListener('pointerleave', function () { mock.style.setProperty('--rx', '0deg'); mock.style.setProperty('--ry', '0deg'); });
  }

  /* ─── Process stepper: accessible tabs, auto-advances until the visitor interacts ─── */
  var stepper = document.querySelector('.stepper');
  if (stepper) {
    var tabs = [].slice.call(stepper.querySelectorAll('[role="tab"]'));
    var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });
    var STEP_MS = 6000, current = 0, timer = null, userTook = false;
    stepper.style.setProperty('--step-ms', STEP_MS + 'ms');

    var select = function (i, focus) {
      current = i;
      tabs.forEach(function (t, n) {
        var on = n === i;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        t.classList.remove('is-timing');
        panels[n].hidden = !on;
      });
      if (focus) tabs[i].focus();
      if (!userTook && !reduceMotion) {
        void tabs[i].offsetWidth;                        // restart the progress animation
        tabs[i].classList.add('is-timing');
        clearTimeout(timer);
        timer = setTimeout(function () { select((current + 1) % tabs.length); }, STEP_MS);
      }
    };
    var stop = function () { userTook = true; clearTimeout(timer); tabs.forEach(function (t) { t.classList.remove('is-timing'); }); };

    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { stop(); select(i); });
      t.addEventListener('keydown', function (e) {
        var k = e.key, n = null;
        if (k === 'ArrowDown' || k === 'ArrowRight') n = (i + 1) % tabs.length;
        else if (k === 'ArrowUp' || k === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
        else if (k === 'Home') n = 0; else if (k === 'End') n = tabs.length - 1;
        if (n !== null) { e.preventDefault(); stop(); select(n, true); }
      });
    });
    // autoplay only while the stepper is on screen
    if (!reduceMotion && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        if (userTook) return;
        if (en[0].isIntersecting) select(current); else { clearTimeout(timer); tabs[current].classList.remove('is-timing'); }
      }, { threshold: .4 }).observe(stepper);
    }
  }

  /* ─── FAQ accordion ─── */
  [].slice.call(document.querySelectorAll('.faq-q')).forEach(function (q) {
    q.addEventListener('click', function () {
      var open = q.getAttribute('aria-expanded') !== 'true';
      q.setAttribute('aria-expanded', String(open));
      q.closest('.faq-item').classList.toggle('open', open);
    });
  });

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
          if (msgBox) msgBox.removeAttribute('data-auto');
          status.classList.add('ok');
          status.textContent = 'Thanks! Your message has been sent. We’ll reply by email or phone, usually within one business day.';
        })
        .catch(function () {
          status.classList.add('err');
          status.textContent = 'Something went wrong. Please try again or email hello@styleattribute.com.';
        })
        .then(function () { btn.disabled = false; btn.textContent = label; });
    });
  }

  /* ─── Motion (GSAP + ScrollTrigger from CDN; skipped if blocked or reduced motion) ─── */
  var counters = [].slice.call(document.querySelectorAll('[data-count]'));
  function setCount(el, n) { el.textContent = n + (el.getAttribute('data-suffix') || ''); }

  if (reduceMotion || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  if (document.querySelector('.hero h1')) {
    var tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.from('.hero .badge', { y: 20, opacity: 0, duration: .6, clearProps: 'transform,opacity' })
      .from('.hero h1 .line', { yPercent: 40, opacity: 0, duration: .9, stagger: .12, clearProps: 'transform,opacity' }, '-=.3')
      .from('.hero-lead, .hero-actions', { y: 24, opacity: 0, duration: .7, stagger: .12, clearProps: 'transform,opacity' }, '-=.5')
      .from('.hero .stats > *', { y: 24, opacity: 0, duration: .6, stagger: .1, clearProps: 'transform,opacity' }, '-=.4')
      .from('.mock', { x: 60, opacity: 0, duration: 1, clearProps: 'transform,opacity' }, 0.3);
  }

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

  counters.forEach(function (el) {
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
