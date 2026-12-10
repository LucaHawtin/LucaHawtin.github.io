// Project pages: each photo swings in from the side as you scroll to it.
(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const figures = [...document.querySelectorAll('.report-article .inline-fig')];
  if (!figures.length) return;

  const clamp = (v) => Math.min(1, Math.max(0, v));
  const ease = (v) => v * v * (3 - 2 * v);
  // where an element sits in the page, ignoring the swing already applied to it
  const spot = (el) => {
    let top = 0;
    let left = 0;
    for (let e = el; e; e = e.offsetParent) { top += e.offsetTop; left += e.offsetLeft; }
    return { top, left };
  };
  let queued = false;

  function update() {
    queued = false;
    const vw = document.documentElement.clientWidth;
    const vh = window.innerHeight;
    const maxScroll = document.documentElement.scrollHeight - vh;
    const places = figures.map(spot);

    figures.forEach((figure, i) => {
      const { top, left } = places[i];
      const middle = left + figure.offsetWidth / 2;
      // from whichever side it sits on; centred photos take turns
      const side = Math.abs(middle - vw / 2) < 40 ? (i % 2 ? 1 : -1) : middle < vw / 2 ? -1 : 1;
      // photos near the very bottom still have to finish arriving
      const range = Math.max(1, Math.min(vh * 0.65, vh - (top - maxScroll)));
      const k = ease(clamp((window.scrollY + vh - top) / range));
      const away = 1 - k;
      figure.style.transform = away < 0.001 ? '' : `translateX(${side * away * vw * 0.6}px) rotate(${side * away * 14}deg)`;
      figure.style.opacity = away < 0.001 ? '' : k;
    });
  }

  function schedule() {
    if (!queued) { queued = true; requestAnimationFrame(update); }
  }

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  window.addEventListener('load', schedule);
  update();
})();
