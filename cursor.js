/* ============================================================
   CURSOR — shared behaviour for every page
   Dot (exact) + trailing ring (difference blend) + rotating name ring.
   Injects its own markup; desktop / fine-pointer only.
   ============================================================ */
(function () {
  'use strict';
  var mq = window.matchMedia('(min-width: 768px)');
  var root = document.documentElement;
  var dot, ring, svg, raf = 0, running = false;
  var mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my, angle = 0;

  function build() {
    if (document.getElementById('cursor-dot')) return;
    document.body.insertAdjacentHTML('afterbegin',
      '<div id="cursor-dot" aria-hidden="true"></div>' +
      '<div id="cursor-ring" aria-hidden="true"></div>' +
      '<svg id="scroll-svg" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<defs><path id="circlePath" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0"/></defs>' +
        '<circle cx="60" cy="60" r="44" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="1"/>' +
        '<circle cx="60" cy="60" r="10" fill="white"/>' +
        '<text fill="white" font-size="10" font-family="Helvetica Neue,sans-serif" letter-spacing="3.5">' +
          '<textPath href="#circlePath">DIANA MAAROF \u00B7 DIANA MAAROF \u00B7 </textPath></text>' +
      '</svg>');
    dot = document.getElementById('cursor-dot');
    ring = document.getElementById('cursor-ring');
    svg = document.getElementById('scroll-svg');
  }

  function onMove(e) {
    mx = e.clientX; my = e.clientY;
    dot.style.left = mx + 'px';
    dot.style.top = my + 'px';
    svg.style.left = (mx - 60) + 'px';
    svg.style.top = (my - 60) + 'px';
    if (!root.classList.contains('cursor-live')) {
      rx = mx; ry = my;
      root.classList.add('cursor-live');
    }
  }
  function tick() {
    rx += (mx - rx) * 0.12;
    ry += (my - ry) * 0.12;
    ring.style.left = rx + 'px';
    ring.style.top = ry + 'px';
    angle += 0.45;
    svg.style.transform = 'rotate(' + angle + 'deg)';
    raf = requestAnimationFrame(tick);
  }
  function setExpanded(on) {
    dot.classList.toggle('expanded', on);
    ring.classList.toggle('expanded', on);
  }
  function onOver(e) { if (e.target.closest && e.target.closest('a, button')) setExpanded(true); }
  function onOut(e) { if (e.target.closest && e.target.closest('a, button')) setExpanded(false); }

  function start() {
    if (running) return;
    build();
    running = true;
    root.classList.add('has-cursor');
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseover', onOver);
    document.addEventListener('mouseout', onOut);
    tick();
  }
  function stop() {
    if (!running) return;
    running = false;
    cancelAnimationFrame(raf);
    root.classList.remove('has-cursor', 'cursor-live');
    document.removeEventListener('mousemove', onMove);
    document.removeEventListener('mouseover', onOver);
    document.removeEventListener('mouseout', onOut);
  }
  function sync() { mq.matches ? start() : stop(); }

  function init() {
    sync();
    (mq.addEventListener ? mq.addEventListener('change', sync) : mq.addListener(sync));
  }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
})();
