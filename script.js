/* =========================================================
   ERONNVIDEO.HU — script.js
   Cookie preferences, Formspree and Google Ads
   ========================================================= */

(function () {
  'use strict';

  /* The full set of links remains available if JavaScript is unavailable. */
  var topnav = document.querySelector('.topnav');
  var menuButton = document.querySelector('.nav-toggle');
  var mobileLayout = window.matchMedia('(max-width: 760px)');

  function closeMenu() {
    if (menuButton) menuButton.setAttribute('aria-expanded', 'false');
  }

  if (topnav && menuButton) {
    topnav.classList.add('nav-ready');
    menuButton.addEventListener('click', function () {
      var opening = menuButton.getAttribute('aria-expanded') !== 'true';
      menuButton.setAttribute('aria-expanded', String(opening));
      if (opening && topnav.querySelector('.nav-more').getBoundingClientRect().bottom > window.innerHeight) {
        topnav.scrollIntoView({ block: 'start', behavior: 'instant' });
      }
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
        closeMenu();
        menuButton.focus({ preventScroll: true });
      }
    });
    function dismissOutside(event) {
      if (!topnav.contains(event.target)) closeMenu();
    }
    document.addEventListener('pointerdown', dismissOutside);
    document.addEventListener('focusin', dismissOutside);
    if (mobileLayout.addEventListener) mobileLayout.addEventListener('change', closeMenu);
  }

  document.querySelectorAll('.nav-link').forEach(function (link) {
    link.addEventListener('click', function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      var href = link.getAttribute('href');
      if (href && href.startsWith('#')) {
        var target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          closeMenu();
          var navOffset = (topnav ? topnav.offsetHeight : 70) + 18;
          var top = target.getBoundingClientRect().top + window.pageYOffset - navOffset;
          window.scrollTo({ top: top, behavior: 'auto' });
          if (e.detail === 0) {
            target.setAttribute('tabindex', '-1');
            target.focus({ preventScroll: true });
          }
        }
      }
    });
  });

  /* ---------- PORTFOLIO PLAYER ---------- */
  var player = document.querySelector('.film-dialog');
  if (player && typeof player.showModal === 'function') {
    var stage = player.querySelector('.film-stage');
    var filmTitle = player.querySelector('#film-title');
    var externalLink = player.querySelector('.film-external');
    var lastPreview;

    document.querySelectorAll('.embed-video-preview').forEach(function (preview) {
      preview.setAttribute('aria-haspopup', 'dialog');
      preview.addEventListener('click', function (event) {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        var id = new URL(preview.href).searchParams.get('v');
        if (!/^[\w-]{11}$/.test(id)) return;
        event.preventDefault();
        if (player.open) return;
        lastPreview = preview;
        filmTitle.textContent = preview.closest('.pf-card').querySelector('.pf-name').textContent;
        externalLink.href = preview.href;
        var frame = document.createElement('iframe');
        frame.title = filmTitle.textContent + ' – YouTube';
        frame.referrerPolicy = 'strict-origin-when-cross-origin';
        frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
        frame.allowFullscreen = true;
        frame.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&playsinline=1&rel=0';
        player.showModal();
        document.documentElement.classList.add('film-open');
        stage.replaceChildren(frame);
      });
    });

    player.querySelector('.film-close').addEventListener('click', function () {
      player.close();
    });
    player.addEventListener('click', function (event) {
      if (event.target === player) player.close();
    });
    player.addEventListener('close', function () {
      if (player.open) return;
      stage.replaceChildren();
      document.documentElement.classList.remove('film-open');
      if (lastPreview) lastPreview.focus({ preventScroll: true });
    });
  }

  /* ---------- PACKAGE ENQUIRIES ---------- */
  var packageField = document.getElementById('contact-package');
  if (packageField) {
    document.querySelectorAll('.package-quote').forEach(function (link) {
      link.addEventListener('click', function (event) {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        packageField.value = link.dataset.package;
      });
    });
  }

  /* ---------- COOKIE CONSENT ---------- */
  var CONSENT_KEY = 'eronnvideo_consent_v2';
  var GOOGLE_ADS_ID = 'AW-11565926237';
  var banner = document.getElementById('cookieBanner');
  var preferencesButton = document.getElementById('cookiePreferences');
  var consent = readConsent();
  var returnFocus = false;
  var adsAllowed = false;
  var googleTagStarted = false;

  function readConsent() {
    try {
      var saved = JSON.parse(localStorage.getItem(CONSENT_KEY));
      return saved && typeof saved.savedAt === 'string' && saved.choices &&
        typeof saved.choices.ads === 'boolean' ? saved : null;
    } catch (e) {
      return null;
    }
  }

  function showBanner() {
    banner.classList.add('show');
  }

  function savePreferences(allowed) {
    consent = { choices: { ads: allowed }, savedAt: new Date().toISOString() };
    try {
      localStorage.setItem(CONSENT_KEY, JSON.stringify(consent));
    } catch (e) {
      // The preference still applies for this page if browser storage is unavailable.
    }
    updateAdsConsent();
    banner.classList.remove('show');
    if (returnFocus) preferencesButton.focus({ preventScroll: true });
    returnFocus = false;
  }

  /* ---------- GOOGLE ADS (BASIC CONSENT MODE V2) ---------- */
  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  window.gtag = gtag;
  gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied'
  });

  function updateAdsConsent() {
    var allowed = !!consent && consent.choices.ads;
    if (adsAllowed === allowed) return;
    adsAllowed = allowed;
    gtag('consent', 'update', {
      ad_storage: allowed ? 'granted' : 'denied',
      ad_user_data: allowed ? 'granted' : 'denied',
      ad_personalization: 'denied',
      analytics_storage: 'denied'
    });
    if (!allowed || googleTagStarted) return;

    googleTagStarted = true;
    gtag('set', 'allow_ad_personalization_signals', false);
    gtag('set', 'ads_data_redaction', true);
    gtag('js', new Date());
    gtag('config', GOOGLE_ADS_ID, { send_page_view: false });

    var tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + GOOGLE_ADS_ID;
    document.head.appendChild(tag);
  }

  function trackConfirmedSubmission(response) {
    response.json().then(function (result) {
      if (adsAllowed && result && !result.error && !result.errors && result.ok !== false &&
          (result.ok === true || typeof result.next === 'string')) {
        gtag('event', 'conversion', { send_to: 'AW-11565926237/hxqhCMzWtMIdEN2OiIsr' });
      }
    }).catch(function () {
      // Tracking must never affect the form's success or error messages.
    });
  }

  if (banner) {
    updateAdsConsent();
    if (!consent || window.location.hash === '#cookiePreferences') showBanner();

    var declineButton = document.getElementById('cookieDecline');
    preferencesButton.addEventListener('click', function () {
      returnFocus = true;
      showBanner();
      declineButton.focus();
    });
    document.getElementById('cookieAccept').addEventListener('click', function () {
      savePreferences(true);
    });
    declineButton.addEventListener('click', function () {
      savePreferences(false);
    });
    window.addEventListener('storage', function (event) {
      if (event.storageArea === localStorage && (event.key === CONSENT_KEY || event.key === null)) {
        refreshPreferences();
      }
    });
    window.addEventListener('pageshow', function (event) {
      if (event.persisted) refreshPreferences();
    });
  }

  function refreshPreferences() {
    consent = readConsent();
    updateAdsConsent();
    if (!consent) showBanner();
  }

  /* ---------- FORMSPREE SUBMIT ---------- */
  var form = document.getElementById('contactForm');
  var submitting = false;
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (submitting) return;
      var status = document.getElementById('formStatus');
      var submitBtn = form.querySelector('.form-submit');
      var data = new FormData(form);
      var canTrackSubmission = adsAllowed;
      submitting = true;

      if (status) {
        status.textContent = 'Küldés folyamatban…';
        status.className = 'form-status';
      }
      if (submitBtn) submitBtn.disabled = true;

      fetch(form.action, {
        method: 'POST',
        body: data,
        headers: { Accept: 'application/json' }
      })
        .then(function (response) {
          if (response.ok) {
            form.reset();
            if (status) {
              status.textContent =
                'Köszönöm az üzenetet! Hamarosan jelentkezem.';
              status.className = 'form-status success';
            }
            if (canTrackSubmission && adsAllowed) trackConfirmedSubmission(response);
          } else {
            return response.json().then(function (data) {
              throw new Error(
                (data && data.errors && data.errors[0] && data.errors[0].message) ||
                  'Hiba történt a küldés során.'
              );
            });
          }
        })
        .catch(function (err) {
          if (status) {
            status.textContent =
              'Hiba: ' + (err.message || 'A küldés sikertelen volt.') +
              ' Próbáld meg e-mailen: eronnvideo@gmail.com';
            status.className = 'form-status error';
          }
        })
        .finally(function () {
          submitting = false;
          if (submitBtn) submitBtn.disabled = false;
        });
    });
  }

  /* ---------- FAQ ACCORDION ---------- */
  document.querySelectorAll('.faq-question').forEach(function (button) {
    button.addEventListener('click', function () {
      var answerId = button.getAttribute('aria-controls');
      var answer = answerId ? document.getElementById(answerId) : null;
      if (!answer) return;

      var isOpen = button.getAttribute('aria-expanded') === 'true';
      var item = button.closest('.faq-item');

      if (!isOpen) {
        document.querySelectorAll('.faq-question[aria-expanded="true"]').forEach(function (openButton) {
          var openAnswerId = openButton.getAttribute('aria-controls');
          var openAnswer = openAnswerId ? document.getElementById(openAnswerId) : null;
          var openItem = openButton.closest('.faq-item');
          openButton.setAttribute('aria-expanded', 'false');
          if (openAnswer) openAnswer.setAttribute('aria-hidden', 'true');
          if (openItem) openItem.classList.remove('is-open');
        });
      }

      button.setAttribute('aria-expanded', String(!isOpen));
      answer.setAttribute('aria-hidden', String(isOpen));
      if (item) item.classList.toggle('is-open', !isOpen);
    });
  });

  /* Keep the floating action clear of the review toggle, package links and form. */
  var mobileQuote = document.querySelector('.mobile-quote');
  if (mobileQuote && 'IntersectionObserver' in window) {
    var visibleActions = new Set();
    var quoteObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.target.matches('.highlights-player')) {
          mobileQuote.classList.toggle('video-in-view', entry.isIntersecting);
          return;
        }
        if (entry.isIntersecting) visibleActions.add(entry.target);
        else visibleActions.delete(entry.target);
      });
      mobileQuote.hidden = visibleActions.size > 0;
    });
    document.querySelectorAll('.reviews-more summary, .package-quote, .contact-section, .highlights-player').forEach(function (element) {
      quoteObserver.observe(element);
    });
  }

  /* ---------- MOBILE NAV STICKY LOCK ---------- */
  var mobileNavStart = 0;

  function updateMobileNavMetrics() {
    if (!topnav) return;
    document.documentElement.style.setProperty(
      '--mobile-nav-height',
      topnav.offsetHeight + 'px'
    );
    document.body.classList.remove('nav-is-stuck');
    mobileNavStart = topnav.getBoundingClientRect().top + window.pageYOffset;
    updateMobileNavState();
  }

  function updateMobileNavState() {
    if (!topnav) return;
    var shouldStick = mobileLayout.matches &&
      window.pageYOffset >= mobileNavStart;
    document.body.classList.toggle('nav-is-stuck', shouldStick);
  }

  if (topnav) {
    updateMobileNavMetrics();
    window.addEventListener('resize', updateMobileNavMetrics);
    window.addEventListener('orientationchange', updateMobileNavMetrics);
    window.addEventListener('scroll', updateMobileNavState, { passive: true });
  }
})();
