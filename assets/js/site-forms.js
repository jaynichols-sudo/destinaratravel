/* Destinara Travel site forms.

   1. Inquiry forms (form[data-inquiry]: homepage inquiry, consultation, gift
      cards) are sent once to the site's own /api/inquiry endpoint, then the
      visitor goes to the thank-you page. If sending fails, a short message
      with the phone number and email appears under the form.
      Without JavaScript the form posts natively to the same endpoint, which
      redirects to the thank-you page itself.

   2. Newsletter buttons (a[data-newsletter-popup]) open the Typeform signup
      form in a popup. The Typeform script loads only on the first click. The
      button is a plain link to the form, so it still works if the popup
      cannot load. */
(function () {
  'use strict';

  var ENDPOINT = '/api/inquiry';
  var THANK_YOU = '/thank-you';
  var SEND_TIMEOUT_MS = 20000;
  var TYPEFORM_ID = 'Zdxq4pOs';
  var TYPEFORM_SCRIPT = 'https://embed.typeform.com/next/embed.js';
  var TYPEFORM_STYLE = 'https://embed.typeform.com/next/css/popup.css';

  /* ---------- Inquiry forms ---------- */

  function newId() {
    try {
      if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    } catch (err) {}
    return String(Date.now()) + '-' + Math.random().toString(36).slice(2, 12);
  }

  function submitButton(form) {
    return form.querySelector('button[type="submit"], input[type="submit"]');
  }

  function setBusy(form, busy) {
    var button = submitButton(form);
    if (!button) return;
    if (busy) {
      if (!button.hasAttribute('data-label')) button.setAttribute('data-label', button.innerHTML);
      button.disabled = true;
      button.setAttribute('aria-busy', 'true');
      button.textContent = 'Sending...';
    } else {
      button.disabled = false;
      button.removeAttribute('aria-busy');
      if (button.hasAttribute('data-label')) button.innerHTML = button.getAttribute('data-label');
    }
  }

  function clearFailure(form) {
    var old = form.querySelector('[data-inquiry-error]');
    if (old) old.parentNode.removeChild(old);
  }

  function showFailure(form) {
    clearFailure(form);
    var box = document.createElement('p');
    box.setAttribute('data-inquiry-error', '');
    box.setAttribute('role', 'alert');
    box.style.cssText = 'margin:16px 0 0;padding:14px 16px;border-radius:10px;background:#fdf1ef;border:1px solid #e3b5ad;color:#7a1f14;font-size:.95rem;line-height:1.5;text-align:left';
    box.appendChild(document.createTextNode('Sorry, we could not send your request. Please call '));
    var tel = document.createElement('a');
    tel.href = 'tel:+19193486268';
    tel.textContent = '(919) 348-6268';
    tel.style.cssText = 'color:#0D5C5C;font-weight:600';
    box.appendChild(tel);
    box.appendChild(document.createTextNode(' or email '));
    var mail = document.createElement('a');
    mail.href = 'mailto:info@destinaratravel.com';
    mail.textContent = 'info@destinaratravel.com';
    mail.style.cssText = 'color:#0D5C5C;font-weight:600';
    box.appendChild(mail);
    box.appendChild(document.createTextNode(', or try again in a moment.'));
    var button = submitButton(form);
    if (button && button.parentNode) {
      button.parentNode.insertBefore(box, button.nextSibling);
    } else {
      form.appendChild(box);
    }
    try { box.scrollIntoView({ block: 'nearest' }); } catch (err) {}
  }

  function honeyFilled(form) {
    var honey = form.querySelector('[name="_honey"]');
    return !!(honey && String(honey.value || '').trim());
  }

  function sendInquiry(form) {
    // One send at a time, and none after a success: an entry is sent once.
    if (form.getAttribute('data-inquiry-state')) return;
    form.setAttribute('data-inquiry-state', 'sending');
    clearFailure(form);
    setBusy(form, true);

    // A filled spam trap is dropped here; the sender sees the same result.
    if (honeyFilled(form)) {
      form.setAttribute('data-inquiry-state', 'sent');
      window.location.assign(THANK_YOU);
      return;
    }

    var data = new FormData(form);
    // The same id is reused if the visitor retries after a failure, so the
    // receiving side can tell a retry from a new entry.
    if (!form.getAttribute('data-submission-id')) form.setAttribute('data-submission-id', newId());
    data.set('_submission_id', form.getAttribute('data-submission-id'));
    data.set('_backup_page', window.location.pathname || '');
    data.set('_backup_url', (window.location.origin || '') + (window.location.pathname || ''));
    data.set('_backup_time', new Date().toISOString());

    var controller = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, SEND_TIMEOUT_MS) : null;

    function fail() {
      if (timer) clearTimeout(timer);
      form.removeAttribute('data-inquiry-state');
      setBusy(form, false);
      showFailure(form);
    }

    fetch(ENDPOINT, {
      method: 'POST',
      body: data,
      headers: { 'Accept': 'application/json' },
      credentials: 'same-origin',
      signal: controller ? controller.signal : undefined
    }).then(function (res) {
      if (res.status === 204) return { ok: true };
      if (!res.ok) throw new Error('inquiry failed: ' + res.status);
      return res.json();
    }).then(function (body) {
      if (!body || body.ok !== true) throw new Error('inquiry not accepted');
      if (timer) clearTimeout(timer);
      form.setAttribute('data-inquiry-state', 'sent');
      window.location.assign(THANK_YOU);
    }).catch(fail);
  }

  document.addEventListener('submit', function (event) {
    var form = event.target;
    if (!form || !form.hasAttribute || !form.hasAttribute('data-inquiry')) return;
    if (typeof fetch !== 'function' || typeof FormData !== 'function') return; // native post
    event.preventDefault();
    sendInquiry(form);
  });

  // Coming back to the page from the thank-you page (back button) restores it
  // from the browser's cache: make the form usable again.
  window.addEventListener('pageshow', function (event) {
    if (!event.persisted) return;
    var forms = document.querySelectorAll('form[data-inquiry]');
    for (var i = 0; i < forms.length; i++) {
      forms[i].removeAttribute('data-inquiry-state');
      forms[i].removeAttribute('data-submission-id');
      setBusy(forms[i], false);
    }
  });

  /* ---------- Newsletter popup (Typeform) ---------- */

  var popup = null;
  var scriptState = ''; // '', 'loading', 'ready', 'failed'
  var waiting = [];

  function loadTypeform(done) {
    if (scriptState === 'ready') return done(true);
    if (scriptState === 'failed') return done(false);
    waiting.push(done);
    if (scriptState === 'loading') return;
    scriptState = 'loading';
    function finish(ok) {
      scriptState = ok ? 'ready' : 'failed';
      var list = waiting;
      waiting = [];
      for (var i = 0; i < list.length; i++) list[i](ok);
    }
    // The popup needs both Typeform's script and its stylesheet. If either
    // fails to load, the plain link is used instead.
    var pending = 2;
    function part(ok) {
      if (scriptState !== 'loading') return;
      if (!ok) return finish(false);
      pending -= 1;
      if (pending === 0) finish(!!(window.tf && typeof window.tf.createPopup === 'function'));
    }
    var style = document.createElement('link');
    style.rel = 'stylesheet';
    style.href = TYPEFORM_STYLE;
    style.onload = function () { part(true); };
    style.onerror = function () { part(false); };
    document.head.appendChild(style);
    var script = document.createElement('script');
    script.src = TYPEFORM_SCRIPT;
    script.async = true;
    script.onload = function () { part(true); };
    script.onerror = function () { part(false); };
    document.head.appendChild(script);
    setTimeout(function () { if (scriptState === 'loading') finish(false); }, 8000);
  }

  document.addEventListener('click', function (event) {
    var link = event.target && event.target.closest ? event.target.closest('a[data-newsletter-popup]') : null;
    if (!link) return;
    // Let modified clicks (new tab, new window) behave as a normal link.
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (scriptState === 'failed') return; // plain link takes over
    event.preventDefault();
    var href = link.href;
    loadTypeform(function (ok) {
      if (!ok) {
        window.location.assign(href);
        return;
      }
      try {
        if (!popup) {
          popup = window.tf.createPopup(TYPEFORM_ID, {
            size: 90,
            onSubmit: function () {
              if (typeof gtag === 'function') {
                try { gtag('event', 'sign_up', { method: 'newsletter' }); } catch (err) {}
              }
            }
          });
        }
        popup.open();
      } catch (err) {
        window.location.assign(href);
      }
    });
  });
})();
