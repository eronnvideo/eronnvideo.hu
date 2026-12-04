/* =========================================================
   ERONNVIDEO.HU — script.js
   Cookie preferences + Facebook embeds + Formspree + Google Ads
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
  var FACEBOOK_CONSENT_KEY = 'eronnvideo_fb_consent';
  var ADS_CONSENT_KEY = 'eronnvideo_ads_consent';
  var GOOGLE_ADS_ID = 'AW-11565926237';
  var banner = document.getElementById('cookieBanner');
  var facebookInput = document.getElementById('cookieFacebook');
  var adsInput = document.getElementById('cookieAds');
  var preferencesBtn = document.getElementById('cookiePreferences');
  var acceptBtn = document.getElementById('cookieAccept');
  var declineBtn = document.getElementById('cookieDecline');
  var facebookConsent = getConsent(FACEBOOK_CONSENT_KEY);
  var adsConsent = getConsent(ADS_CONSENT_KEY);
  var adsAllowed = false;
  var googleTagStarted = false;
  var returnFocus = false;

  function getConsent(key) {
    try {
      var value = localStorage.getItem(key);
      return value === 'accepted' || value === 'declined' ? value : null;
    } catch (e) {
      return null;
    }
  }

  function setConsent(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (e) {
      /* ignore */
    }
  }

  function updateFacebookEmbeds() {
    document.querySelectorAll('.review-card').forEach(function (card) {
      var src = card.getAttribute('data-fb-src');
      if (!src) return;
      var placeholder = card.querySelector('.review-placeholder');
      var existingIframe = card.querySelector('.review-frame');
      var allowed = facebookConsent === 'accepted';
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

  function showBanner() {
    if (facebookInput) facebookInput.checked = facebookConsent === 'accepted';
    if (adsInput) adsInput.checked = adsConsent === 'accepted';
    if (banner) banner.classList.add('show');
  }

  function savePreferences(allowFacebook, allowAds) {
    facebookConsent = allowFacebook ? 'accepted' : 'declined';
    setConsent(FACEBOOK_CONSENT_KEY, facebookConsent);
    if (adsInput) {
      adsConsent = allowAds ? 'accepted' : 'declined';
      setConsent(ADS_CONSENT_KEY, adsConsent);
      updateAdsConsent();
    }
    updateFacebookEmbeds();
    if (banner) banner.classList.remove('show');
    if (returnFocus && preferencesBtn) preferencesBtn.focus({ preventScroll: true });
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
    var allowed = adsConsent === 'accepted';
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

  updateFacebookEmbeds();
  updateAdsConsent();
  if (!facebookConsent || (adsInput && !adsConsent)) showBanner();

  window.addEventListener('storage', function (e) {
    if (e.storageArea !== localStorage) return;
    if (e.key === FACEBOOK_CONSENT_KEY || e.key === null) {
      facebookConsent = getConsent(FACEBOOK_CONSENT_KEY);
      if (facebookInput) facebookInput.checked = facebookConsent === 'accepted';
      updateFacebookEmbeds();
    }
    if (e.key === ADS_CONSENT_KEY || e.key === null) {
      adsConsent = getConsent(ADS_CONSENT_KEY);
      if (adsInput) adsInput.checked = adsConsent === 'accepted';
      updateAdsConsent();
    }
  });

  if (preferencesBtn) {
    preferencesBtn.addEventListener('click', function () {
      returnFocus = true;
      showBanner();
      if (facebookInput) facebookInput.focus();
    });
  }

  if (acceptBtn) {
    acceptBtn.addEventListener('click', function () {
      savePreferences(!facebookInput || facebookInput.checked, adsInput && adsInput.checked);
    });
  }

  if (declineBtn) {
    declineBtn.addEventListener('click', function () {
      savePreferences(false, false);
    });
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
