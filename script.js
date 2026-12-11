/* =========================================================
   ERONNVIDEO.HU — script.js
   Cookie preferences, Formspree and Google Ads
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

  /* ---------- AVAILABILITY CALENDAR ---------- */
  var availability = document.querySelector('[data-availability]');
  if (availability && typeof weddingAvailability !== 'undefined') {
    var language = document.documentElement.lang === 'en' ? 'en-GB' : 'hu-HU';
    var marked = new Set(weddingAvailability.marked);
    var current = new Date();
    var month = new Date(Date.UTC(current.getFullYear(), current.getMonth(), 1));
    var monthFormat = new Intl.DateTimeFormat(language, { month: 'long', year: 'numeric', timeZone: 'UTC' });
    var dayFormat = new Intl.DateTimeFormat(language, { weekday: 'short', timeZone: 'UTC' });
    var dateFormat = new Intl.DateTimeFormat(language, { dateStyle: 'long', timeZone: 'UTC' });
    var days = availability.querySelector('[data-calendar-days]');
    var title = availability.querySelector('[data-calendar-month]');
    var updated = availability.querySelector('[data-calendar-date]');
    updated.dateTime = weddingAvailability.updated;
    updated.textContent = dateFormat.format(new Date(weddingAvailability.updated));

    function renderMonth() {
      var cells = document.createDocumentFragment();
      title.textContent = monthFormat.format(month);
      for (var weekday = 1; weekday <= 7; weekday += 1) {
        var name = document.createElement('span');
        name.className = 'availability-weekday';
        name.textContent = dayFormat.format(new Date(Date.UTC(2024, 0, weekday)));
        cells.appendChild(name);
      }
      var startColumn = (month.getUTCDay() + 6) % 7;
      for (var i = 0; i < startColumn; i += 1) {
        var spacer = document.createElement('span');
        spacer.setAttribute('aria-hidden', 'true');
        cells.appendChild(spacer);
      }
      var year = month.getUTCFullYear();
      var monthNumber = month.getUTCMonth();
      var length = new Date(Date.UTC(year, monthNumber + 1, 0)).getUTCDate();
      for (var day = 1; day <= length; day += 1) {
        var date = new Date(Date.UTC(year, monthNumber, day));
        var isoDate = date.toISOString().slice(0, 10);
        var cell = document.createElement('time');
        cell.dateTime = isoDate;
        cell.textContent = day;
        if (marked.has(isoDate)) {
          cell.className = 'availability-marked';
          cell.setAttribute('aria-label', dateFormat.format(date) + (language === 'hu-HU' ? ' – jelölt dátum' : ' – marked date'));
        }
        cells.appendChild(cell);
      }
      days.replaceChildren(cells);
    }

    availability.querySelector('[data-month-back]').addEventListener('click', function () {
      month.setUTCMonth(month.getUTCMonth() - 1);
      renderMonth();
    });
    availability.querySelector('[data-month-forward]').addEventListener('click', function () {
      month.setUTCMonth(month.getUTCMonth() + 1);
      renderMonth();
    });
    renderMonth();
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
