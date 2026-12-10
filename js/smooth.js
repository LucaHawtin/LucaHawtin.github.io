// Eased mouse-wheel scrolling: the page speeds up, then glides to a stop.
// Trackpads and touch screens already do this, so they are left alone.
(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce), (pointer: coarse)').matches) return;

  const STIFFNESS = 9; // higher = snappier, lower = floatier
  let pos = 0;
  let target = 0;
  let speed = 0;
  let last = 0;
  let frame = 0;
  let wheelUntil = 0;

  const stop = () => { cancelAnimationFrame(frame); frame = 0; };

  // true if the wheel is over something that scrolls by itself (or a pop-up)
  const ownScroll = (el) => {
    for (; el && el !== document.body && el !== document.documentElement; el = el.parentElement) {
      if (el.matches('.lightbox, .is-open, dialog')) return true;
      if (el.scrollHeight > el.clientHeight + 1 && /(auto|scroll)/.test(getComputedStyle(el).overflowY)) return true;
    }
    return false;
  };

  const step = (now) => {
    // something else moved the page (scrollbar, link, keyboard): let it
    if (Math.abs(window.scrollY - pos) > 3) { stop(); return; }
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    // critically damped spring: no bounce, eases in and out
    const gap = pos - target;
    const push = (speed + STIFFNESS * gap) * dt;
    const decay = Math.exp(-STIFFNESS * dt);
    speed = (speed - STIFFNESS * push) * decay;
    pos = target + (gap + push) * decay;
    const done = Math.abs(pos - target) < 0.5 && Math.abs(speed) < 8;
    if (done) pos = target;
    window.scrollTo({ top: pos, behavior: 'instant' });
    pos = Math.abs(window.scrollY - pos) <= 1 ? pos : window.scrollY;
    frame = done ? 0 : requestAnimationFrame(step);
  };

  window.addEventListener('wheel', (e) => {
    if (e.defaultPrevented || e.ctrlKey || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    const delta = e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? window.innerHeight : 1);
    // small steps come from a trackpad, unless they follow a wheel notch
    const now = performance.now();
    if (Math.abs(delta) < 50 && now > wheelUntil) { stop(); return; }
    if (ownScroll(e.target)) return;
    wheelUntil = now + 200;
    e.preventDefault();

    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (!frame) { pos = target = window.scrollY; speed = 0; last = now; }
    target = Math.min(max, Math.max(0, target + delta));
    if (!frame) frame = requestAnimationFrame(step);
  }, { passive: false });

  ['mousedown', 'keydown', 'touchstart'].forEach((type) => window.addEventListener(type, stop, { passive: true }));
})();
