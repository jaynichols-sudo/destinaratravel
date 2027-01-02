/* Retired January 2027. No page loads this file any more: forms are handled
   by /assets/js/site-forms.js and submit to /api/inquiry directly. It is kept
   only for copies of older pages still held in a browser or edge cache, whose
   forms pointed at the old third-party form service, and can be deleted later. */
(function () {
  function isDestinaraForm(form) {
    if (!form || !form.getAttribute) return false;
    var action = form.getAttribute('action') || '';
    return action.indexOf('formsubmit.co') !== -1;
  }

  function honeyFilled(form) {
    var honey = form.querySelector('[name="_honey"]');
    return !!(honey && String(honey.value || '').trim());
  }

  document.addEventListener('submit', function (event) {
    var form = event.target;
    if (!isDestinaraForm(form) || honeyFilled(form)) return;
    try {
      var data = new FormData(form);
      data.set('_backup_page', window.location.pathname || '');
      data.set('_backup_url', (window.location.origin || '') + (window.location.pathname || ''));
      data.set('_backup_time', new Date().toISOString());
      if (navigator.sendBeacon) {
        navigator.sendBeacon('/api/inquiry', data);
      } else {
        fetch('/api/inquiry', {
          method: 'POST',
          body: data,
          keepalive: true,
          credentials: 'same-origin'
        }).catch(function () {});
      }
    } catch (err) {}
  }, true);
})();
