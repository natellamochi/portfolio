/* ============================================================
   CURSOR — shared behaviour for every page
   Dot (exact) + trailing ring (difference blend).
   Injects its own markup; desktop / fine-pointer only.
   ============================================================ */
(function () {
  'use strict';
  var mq = window.matchMedia('(min-width: 768px)');
  var root = document.documentElement;
  var dot, ring, raf = 0, running = false;
  var mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;

  function build() {
    if (document.getElementById('cursor-dot')) return;
    document.body.insertAdjacentHTML('afterbegin',
      '<div id="cursor-dot" aria-hidden="true"></div>' +
      '<div id="cursor-ring" aria-hidden="true"></div>' 
    );
    dot = document.getElementById('cursor-dot');
    ring = document.getElementById('cursor-ring');
  }

  function onMove(e) {
    mx = e.clientX; my = e.clientY;
    dot.style.left = mx + 'px';
    dot.style.top = my + 'px';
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
