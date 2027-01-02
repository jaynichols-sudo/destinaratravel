/* Homepage, phones only. Pairs with assets/css/home-mobile.css.
   Collapses reference sections behind a tap and labels swipe rows.
   Without this script every section simply stays open. */
(function () {
  'use strict';
  var mq = window.matchMedia('(max-width: 768px)');
  var built = false;

  var SECTIONS = [
    { id: 'more-services', show: 'Show all services', hide: 'Hide services' },
    { id: 'calendar', show: 'Show the travel calendar', hide: 'Hide the calendar' },
    { id: 'travel-tools', show: 'Show planning tools', hide: 'Hide planning tools' },
    { id: 'travel-protection', show: 'Show protection options', hide: 'Hide protection options' },
    { id: 'faq', show: 'Show questions', hide: 'Hide questions' }
  ];

  var SWIPE_ROWS = [
    '.hiw-grid',
    '.services-grid',
    '#why-book .container > div[style*="grid"]',
    '#deals .container > div[style*="grid"]',
    '#whats-hot > div[style*="grid"]',
    '#blog .container > div[style*="grid"]'
  ];

  function setOpen(section, btn, cfg, open) {
    section.classList.toggle('m-collapsed', !open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.textContent = open ? cfg.hide : cfg.show;
  }

  function openById(id) {
    var section = document.getElementById(id);
    if (!section || !section.classList.contains('m-collapsed')) return;
    var btn = section.querySelector('.m-toggle');
    if (btn && btn._cfg) setOpen(section, btn, btn._cfg, true);
  }

  function openForHash(hash) {
    if (!hash || hash.length < 2) return;
    var target;
    try { target = document.getElementById(decodeURIComponent(hash.slice(1))); } catch (e) { return; }
    if (!target) return;
    var section = target.closest ? target.closest('.m-collapsible') : null;
    if (section && section.id) openById(section.id);
  }

  function build() {
    if (built || !mq.matches) return;
    built = true;

    SECTIONS.forEach(function (cfg) {
      var section = document.getElementById(cfg.id);
      if (!section) return;
      var heading = section.querySelector('.container > h2');
      if (!heading) return;
      var wrap = document.createElement('div');
      wrap.className = 'm-toggle-wrap';
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'm-toggle';
      btn._cfg = cfg;
      wrap.appendChild(btn);
      heading.parentNode.insertBefore(wrap, heading.nextSibling);
      section.classList.add('m-collapsible');
      setOpen(section, btn, cfg, false);
      btn.addEventListener('click', function () {
        setOpen(section, btn, cfg, section.classList.contains('m-collapsed'));
      });
    });

    SWIPE_ROWS.forEach(function (sel) {
      var rows = document.querySelectorAll(sel);
      Array.prototype.forEach.call(rows, function (row) {
        if (row.children.length < 2) return;
        var hint = document.createElement('p');
        hint.className = 'm-swipe-hint';
        hint.setAttribute('aria-hidden', 'true');
        hint.textContent = 'Swipe for more →';
        row.parentNode.insertBefore(hint, row.nextSibling);
      });
    });
    var destGrid = document.querySelector('#destinations .dest-cards-grid');
    if (destGrid) {
      var panels = document.querySelectorAll('#destinations .dest-cards-grid');
      var last = panels[panels.length - 1];
      var destHint = document.createElement('p');
      destHint.className = 'm-swipe-hint';
      destHint.setAttribute('aria-hidden', 'true');
      destHint.textContent = 'Swipe for more →';
      last.parentNode.insertBefore(destHint, last.nextSibling);
    }

    // A link to something inside a closed section opens it first.
    openForHash(window.location.hash);
    window.addEventListener('hashchange', function () { openForHash(window.location.hash); });
    document.addEventListener('click', function (e) {
      var link = e.target.closest ? e.target.closest('a[href*="#"]') : null;
      if (!link) return;
      var href = link.getAttribute('href') || '';
      var hash = href.slice(href.indexOf('#'));
      openForHash(hash);
    }, true);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', build);
  } else {
    build();
  }
  if (mq.addEventListener) mq.addEventListener('change', build);
})();
