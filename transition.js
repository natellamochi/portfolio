/* ============================================================
   PAGE TRANSITIONS — home → case study, and back
   Home:   project title + images slide UP out of the page while the
           background, header and navigation fade. The case study then
           rises from the bottom (see "pt-enter" in project.css, kept in
           CSS so it applies before first paint).
   Case study → home: content eases down and fades.
   Skipped for modified clicks, new tabs and reduced motion.
   ============================================================ */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;
  var EASE = 'cubic-bezier(.76,0,.24,1)';

  var css = [
    /* ── leaving the home page ── */
    'html.pt-leaving .content-parent-1{translate:0 -120vh;transition:translate .9s ' + EASE + ' .06s}',
    'html.pt-leaving .scroll-wrapper-p{translate:0 -110vh;transition:translate .85s ' + EASE + '}',
    'html.pt-leaving .nav-bar,html.pt-leaving .menu-overlay,html.pt-leaving .bg-text-parent,html.pt-leaving .scroll-bar-parent-1,',
    'html.pt-leaving .footer-parent,html.pt-leaving #projects-aside,html.pt-leaving .mobile-hero,',
    'html.pt-leaving .mobile-projects-header,html.pt-leaving .mobile-project-card:not(.pt-mover),',
    'html.pt-leaving .mobile-footer{opacity:0!important;transition:opacity .5s ease}',
    'html.pt-leaving .mobile-project-card.pt-mover{translate:0 var(--pt-up,-100vh);transition:translate .85s ' + EASE + ';position:relative;z-index:5}',
    /* ── leaving a case study ── */
    'html.pt-leaving-back .p-hero,html.pt-leaving-back .p-marquee,html.pt-leaving-back main,html.pt-leaving-back .p-wide,html.pt-leaving-back .p-footer{',
    '  opacity:0;translate:0 6vh;transition:opacity .45s ease,translate .5s ' + EASE + '}',
    'html.pt-leaving-back .p-nav{opacity:0;transition:opacity .4s ease}'
  ].join('\n');
  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  function isHome() {
    var p = location.pathname;
    return /(^|\/)(index(-dark)?\.html)?$/.test(p);
  }

  document.addEventListener('click', function (e) {
    if (reduce || e.defaultPrevented || e.button !== 0) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
    var url;
    try { url = new URL(a.href, location.href); } catch (_) { return; }
    if (url.origin !== location.origin || !/\.html$/.test(url.pathname)) return;
    if (url.pathname === location.pathname) return;

    e.preventDefault();
    var home = isHome();
    var wait;
    if (home) {
      var card = a.closest('.mobile-project-card');
      if (card) {
        card.classList.add('pt-mover');
        var r = card.getBoundingClientRect();
        root.style.setProperty('--pt-up', -(r.bottom + 60) + 'px');
      }
      try { sessionStorage.setItem('pt', 'up'); } catch (_) {}
      root.classList.add('pt-leaving');
      wait = 900;
    } else {
      root.classList.add('pt-leaving-back');
      wait = 480;
    }
    setTimeout(function () { location.href = url.href; }, wait);
  });

  /* Back/forward cache: undo the "leaving" state when the page is restored */
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) root.classList.remove('pt-leaving', 'pt-leaving-back');
  });
})();
