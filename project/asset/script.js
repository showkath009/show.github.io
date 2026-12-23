/* ==========================================================================
   Showkath K — 3D Portfolio
   script.js — Interface behaviour
   Navigation, scroll progress, reveal animations, 3D tilt, rotating headline,
   cursor glow and the contact form. No dependencies.
   ========================================================================== */
(function () {
  'use strict';

  var docEl = document.documentElement;
  docEl.classList.add('js');

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  var header = document.getElementById('site-header');
  var links = document.getElementById('links');
  var menu = document.getElementById('menu');
  var progress = document.getElementById('scroll-progress');
  var topBtn = document.getElementById('top');
  var sections = Array.prototype.slice.call(document.querySelectorAll('main section[id]'));
  var navLinks = Array.prototype.slice.call(links.querySelectorAll('a[href^="#"]:not(.btn)'));

  /* ------------------------------------------------------------ mobile menu */
  function setMenu(open) {
    links.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', open ? 'true' : 'false');
    menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    header.classList.toggle('menu-open', open);
  }

  menu.addEventListener('click', function () {
    setMenu(!links.classList.contains('open'));
  });

  links.addEventListener('click', function (e) {
    if (e.target.closest('a')) setMenu(false);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && links.classList.contains('open')) {
      setMenu(false);
      menu.focus();
    }
  });

  document.addEventListener('click', function (e) {
    if (links.classList.contains('open') && !e.target.closest('.nav')) setMenu(false);
  });

  window.addEventListener('resize', function () {
    if (window.innerWidth > 980) setMenu(false);
  }, { passive: true });

  /* -------------------------------------- header state, progress, active nav */
  function updateOnScroll() {
    var y = window.scrollY || window.pageYOffset || 0;
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;

    header.classList.toggle('scrolled', y > 24);
    docEl.classList.toggle('past-hero', y > window.innerHeight * 0.78);
    if (progress) {
      progress.style.width = (max > 0 ? Math.min(100, Math.max(0, (y / max) * 100)) : 0) + '%';
    }
    if (topBtn) topBtn.hidden = y < 600;

    var current = 'home';
    var line = window.innerHeight * 0.38;
    sections.forEach(function (s) {
      if (s.getBoundingClientRect().top <= line) current = s.id;
    });
    if (max > 0 && y + window.innerHeight >= doc.scrollHeight - 4) current = 'contact';

    navLinks.forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('href') === '#' + current);
    });
  }

  var scrollTicking = false;
  function onScroll() {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(function () {
      scrollTicking = false;
      updateOnScroll();
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  updateOnScroll();

  /* ---------------------------------------------------------- scroll reveal */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window && !reduceMotion) {
    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in-view'); });
  }

  /* --------------------------------------------------------------- 3D tilt */
  if (finePointer && !reduceMotion) {
    var tiltEls = Array.prototype.slice.call(document.querySelectorAll('[data-tilt]'));
    tiltEls.forEach(function (el) {
      var max = parseFloat(el.getAttribute('data-tilt-max')) || 6;
      var frame = 0;
      var px = 0.5;
      var py = 0.5;

      function applyTilt() {
        frame = 0;
        el.style.setProperty('--rx', ((0.5 - py) * max).toFixed(2) + 'deg');
        el.style.setProperty('--ry', ((px - 0.5) * max).toFixed(2) + 'deg');
        el.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
        el.style.setProperty('--my', (py * 100).toFixed(1) + '%');
      }

      el.addEventListener('pointerenter', function (e) {
        if (e.pointerType === 'touch') return;
        el.classList.add('is-tilting');
      });

      el.addEventListener('pointermove', function (e) {
        if (e.pointerType === 'touch') return;
        var r = el.getBoundingClientRect();
        if (!r.width || !r.height) return;
        px = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
        py = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
        if (!frame) frame = window.requestAnimationFrame(applyTilt);
      });

      function resetTilt() {
        if (frame) {
          window.cancelAnimationFrame(frame);
          frame = 0;
        }
        el.classList.remove('is-tilting');
        el.style.setProperty('--rx', '0deg');
        el.style.setProperty('--ry', '0deg');
        el.style.setProperty('--mx', '50%');
        el.style.setProperty('--my', '50%');
      }

      el.addEventListener('pointerleave', resetTilt);
      el.addEventListener('pointercancel', resetTilt);
    });
  }

  /* ------------------------------------------------------------ cursor glow */
  if (finePointer && !reduceMotion) {
    var glow = document.querySelector('.cursor-glow');
    if (glow) {
      var glowX = -999;
      var glowY = -999;
      var glowFrame = 0;

      function applyGlow() {
        glowFrame = 0;
        glow.style.transform = 'translate3d(' + glowX + 'px, ' + glowY + 'px, 0)';
      }

      window.addEventListener('pointermove', function (e) {
        if (e.pointerType === 'touch') return;
        glowX = e.clientX;
        glowY = e.clientY;
        if (!docEl.classList.contains('has-cursor')) docEl.classList.add('has-cursor');
        if (!glowFrame) glowFrame = window.requestAnimationFrame(applyGlow);
      }, { passive: true });
    }
  }

  /* ------------------------------------------------------ rotating headline */
  var roleEl = document.getElementById('role-text');
  if (roleEl) {
    var phrases = [
      'MCA student seeking an entry-level IT role',
      'building with Python, HTML, CSS & MySQL',
      'ready to learn, contribute and grow'
    ];

    if (reduceMotion) {
      roleEl.textContent = phrases[0];
    } else {
      var rotator = roleEl.parentElement;
      var phraseIndex = 0;
      roleEl.textContent = phrases[0];

      var rotatePhrase = function () {
        if (document.hidden) {
          window.setTimeout(rotatePhrase, 1200);
          return;
        }
        rotator.classList.add('is-out');
        window.setTimeout(function () {
          phraseIndex = (phraseIndex + 1) % phrases.length;
          roleEl.textContent = phrases[phraseIndex];
          rotator.classList.remove('is-out');
          window.setTimeout(rotatePhrase, 3500);
        }, 320);
      };

      window.setTimeout(rotatePhrase, 3500);
    }
  }

  /* ----------------------------------------------------------- contact form */
  var form = document.getElementById('form');
  if (form) {
    var fields = Array.prototype.slice.call(form.querySelectorAll('input, textarea'));
    var status = document.getElementById('status');

    var setStatus = function (message, isError) {
      if (!status) return;
      status.textContent = message;
      status.classList.toggle('is-error', !!isError);
    };

    fields.forEach(function (field) {
      field.addEventListener('input', function () {
        if (field.getAttribute('aria-invalid') === 'true') {
          var bad = !field.value.trim() || !field.checkValidity();
          field.setAttribute('aria-invalid', bad ? 'true' : 'false');
        }
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var firstBad = null;
      fields.forEach(function (field) {
        var bad = !field.value.trim() || !field.checkValidity();
        field.setAttribute('aria-invalid', bad ? 'true' : 'false');
        if (bad && !firstBad) firstBad = field;
      });

      if (firstBad) {
        setStatus('Fill in all fields with a valid email address.', true);
        firstBad.focus();
        return;
      }

      var d = new FormData(form);
      var body = d.get('message') + '\n\nFrom: ' + d.get('name') + ' (' + d.get('email') + ')';
      setStatus('Opening your email draft…', false);
      window.location.href = 'mailto:kshowkath007@gmail.com'
        + '?subject=' + encodeURIComponent(d.get('subject'))
        + '&body=' + encodeURIComponent(body);
      setStatus('If your email app did not open, write to kshowkath007@gmail.com.', false);
    });
  }

  /* ------------------------------------------------------------------- year */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* Keep hero reveal from being missed if the page loads from cache */
  window.addEventListener('pageshow', function () {
    updateOnScroll();
  });
})();
