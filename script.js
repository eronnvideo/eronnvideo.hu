/* =========================================================
   ERONNVIDEO.HU — script.js
   Cookie preferences, external embeds, Formspree and Google Ads
   ========================================================= */

(function () {
  'use strict';

  /* ---------- SMOOTH SCROLL on nav ---------- */
  document.querySelectorAll('.nav-link').forEach(function (link) {
    link.addEventListener('click', function (e) {
      var href = link.getAttribute('href');
      if (href && href.startsWith('#')) {
        var target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          var nav = document.querySelector('.topnav');
          var navOffset = (nav ? nav.offsetHeight : 70) + 18;
          var top = target.getBoundingClientRect().top + window.pageYOffset - navOffset;
          window.scrollTo({ top: top, behavior: 'smooth' });
        }
      }
    });
  });

  /* ---------- COOKIE CONSENT ---------- */
  var CONSENT_KEY = 'eronnvideo_consent_v2';
  var GOOGLE_ADS_ID = 'AW-11565926237';
  var banner = document.getElementById('cookieBanner');
  var consentInputs = Array.from(document.querySelectorAll('[data-cookie-category]'));
  var consent = readConsent();
  var preferencesTrigger = null;
  var adsAllowed = false;
  var googleTagStarted = false;
  var map = null;

  function readConsent() {
    try {
      var saved = JSON.parse(localStorage.getItem(CONSENT_KEY));
      return saved && typeof saved.savedAt === 'string' && saved.choices &&
        consentInputs.every(function (input) {
          return typeof saved.choices[input.dataset.cookieCategory] === 'boolean';
        }) ? saved : null;
    } catch (e) {
      return null;
    }
  }

  function hasConsent(category) {
    return !!consent && consent.choices[category] === true;
  }

  function updateFacebookEmbeds() {
    var allowed = hasConsent('facebook');
    document.querySelectorAll('.review-card').forEach(function (card) {
      var src = card.getAttribute('data-fb-src');
      if (!src) return;
      var placeholder = card.querySelector('.review-placeholder');
      var existingIframe = card.querySelector('.review-frame');
      if (placeholder) placeholder.hidden = allowed;
      if (!allowed) {
        if (existingIframe) existingIframe.remove();
        return;
      }
      if (existingIframe) return;

      var iframe = document.createElement('iframe');
      iframe.className = 'review-frame';
      iframe.setAttribute('src', src);
      iframe.setAttribute('scrolling', 'no');
      iframe.setAttribute('loading', 'lazy');
      iframe.setAttribute('frameborder', '0');
      iframe.setAttribute(
        'allow',
        'autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share'
      );
      card.appendChild(iframe);
    });
  }

  function updateOptionalEmbeds() {
    document.querySelectorAll('[data-optional-embed]').forEach(function (container) {
      var allowed = hasConsent(container.dataset.optionalEmbed);
      var preview = container.querySelector('button[data-cookie-settings]');
      var iframe = container.querySelector('iframe');

      preview.hidden = allowed;
      if (allowed && !iframe) {
        container.appendChild(container.querySelector('template').content.cloneNode(true));
      }
      if (!allowed && iframe) iframe.remove();
    });
  }

  function updateMap() {
    var surface = document.getElementById('wedding-map-surface');
    if (!surface || !window.L || typeof window.createWeddingMap !== 'function') return;

    var preview = document.getElementById('wedding-map-preview');
    var allowed = hasConsent('map');
    preview.hidden = allowed;
    surface.hidden = !allowed;
    if (allowed && !map) map = window.createWeddingMap(surface);
    if (!allowed && map) {
      map.remove();
      map = null;
    }
  }

  function applyPreferences() {
    updateAdsConsent();
    updateFacebookEmbeds();
    updateOptionalEmbeds();
    updateMap();
  }

  function showBanner() {
    consentInputs.forEach(function (input) {
      input.checked = hasConsent(input.dataset.cookieCategory);
    });
    banner.classList.add('show');
  }

  function savePreferences(rejectAll) {
    var choices = {};
    consentInputs.forEach(function (input) {
      choices[input.dataset.cookieCategory] = !rejectAll && input.checked;
    });
    consent = { choices: choices, savedAt: new Date().toISOString() };
    try {
      localStorage.setItem(CONSENT_KEY, JSON.stringify(consent));
    } catch (e) {
      // The preference still applies for this page if browser storage is unavailable.
    }
    applyPreferences();
    banner.classList.remove('show');
    if (preferencesTrigger) {
      var target = preferencesTrigger;
      if (target.hidden) {
        target = target.parentElement.querySelector('iframe, #wedding-map-surface');
      }
      if (target) target.focus({ preventScroll: true });
      preferencesTrigger = null;
    }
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
    var allowed = hasConsent('ads');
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
    applyPreferences();
    if (!consent || window.location.hash === '#cookiePreferences') showBanner();

    document.querySelectorAll('[data-cookie-settings]').forEach(function (button) {
      button.addEventListener('click', function () {
        preferencesTrigger = button;
        showBanner();
        var input = consentInputs.find(function (item) {
          return item.dataset.cookieCategory === button.dataset.cookieSettings;
        });
        (input || consentInputs[0]).focus();
      });
    });
    document.getElementById('cookieAccept').addEventListener('click', function () {
      savePreferences(false);
    });
    document.getElementById('cookieDecline').addEventListener('click', function () {
      savePreferences(true);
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
    applyPreferences();
    if (!consent || banner.classList.contains('show')) showBanner();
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

  /* ---------- MOBILE NAV STICKY LOCK ---------- */
  var topnav = document.querySelector('.topnav');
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
    var shouldStick = window.matchMedia('(max-width: 760px)').matches &&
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
