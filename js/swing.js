// Project pages: photos arrive as you scroll to them, with a movement chosen by layout.
//   photo beside text (.fig-row)   -> swing in from its side, tilting as it comes
//   pair or trio (.inline-pair)    -> converge: outer photos slide in from opposite sides,
//                                     the middle photo of a trio rises
//   wide shot (.inline-fig--wide)  -> tilt up, like a print standing up to face you
//   anything else                  -> rise from below
// Everything is tied to scroll position, so it plays in reverse when scrolling back up.
(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const figures = [...document.querySelectorAll('.report-article .inline-fig')];
  if (!figures.length) return;

  const clamp = (v) => Math.min(1, Math.max(0, v));
  const ease = (v) => v * v * (3 - 2 * v);
  // where an element sits in the page, ignoring the movement already applied to it
  const spot = (el) => {
    let top = 0;
    let left = 0;
    for (let e = el; e; e = e.offsetParent) { top += e.offsetTop; left += e.offsetLeft; }
    return { top, left };
  };

  // pick each figure's movement once
  const kinds = figures.map((figure) => {
    const pair = figure.closest('.inline-pair');
    if (pair) {
      const sibs = [...pair.children].filter((c) => c.classList.contains('inline-fig'));
      const i = sibs.indexOf(figure);
      if (sibs.length > 2 && i > 0 && i < sibs.length - 1) return { fx: 'rise' };
      return { fx: 'converge', side: i === 0 ? -1 : 1 };
    }
    if (figure.classList.contains('inline-fig--wide')) return { fx: 'tilt' };
    if (figure.closest('.fig-row')) return { fx: 'swing' };
    return { fx: 'rise' };
  });

  const moves = {
    swing: (f, away, side, vw) => {
      f.style.transform = `translateX(${side * away * vw * 0.6}px) rotate(${side * away * 14}deg)`;
    },
    converge: (f, away, side, vw) => {
      f.style.transform = `translateX(${side * away * vw * 0.5}px)`;
    },
    rise: (f, away) => {
      f.style.transform = `translateY(${away * 140}px) scale(${1 - away * 0.12})`;
    },
    tilt: (f, away) => {
      f.style.transformOrigin = '50% 100%';
      f.style.transform = `perspective(1000px) translateY(${away * 60}px) rotateX(${away * 70}deg)`;
    },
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
      const kind = kinds[i];
      let side = kind.side;
      if (kind.fx === 'swing') {
        // from whichever side it sits on; centred photos take turns
        const middle = left + figure.offsetWidth / 2;
        side = Math.abs(middle - vw / 2) < 40 ? (i % 2 ? 1 : -1) : middle < vw / 2 ? -1 : 1;
      }
      // photos near the very bottom still have to finish arriving
      const range = Math.max(1, Math.min(vh * 0.65, vh - (top - maxScroll)));
      const k = ease(clamp((window.scrollY + vh - top) / range));
      const away = 1 - k;
      if (away < 0.001) {
        figure.style.transform = '';
        figure.style.transformOrigin = '';
        figure.style.opacity = '';
        return;
      }
      moves[kind.fx](figure, away, side, vw);
      figure.style.opacity = kind.fx === 'tilt' ? Math.min(1, k * 1.5) : k;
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
