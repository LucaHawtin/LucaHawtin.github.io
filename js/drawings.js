// Aluminium page: one sheet lifts up to face you; four sheets deal out into a grid.
(() => {
  const sections = [...document.querySelectorAll('.draw')];
  if (!sections.length) return;

  // Mark the shared lightbox when a sheet is opened, so the zoomed sheet keeps
  // square corners too; any other photo on the page opens it as normal.
  const lightbox = document.getElementById('lightbox');
  if (lightbox) {
    document.querySelectorAll('.gallery-item').forEach((item) => {
      item.addEventListener('click', () => lightbox.classList.toggle('lightbox--sheet', item.classList.contains('draw-sheet')));
    });
  }

  if (!window.matchMedia('(min-height: 500px) and (prefers-reduced-motion: no-preference)').matches) return;
  sections.forEach((s) => s.classList.add('draw-on'));

  const clamp = (v) => Math.min(1, Math.max(0, v));
  const ease = (v) => v * v * (3 - 2 * v);
  let queued = false;

  function update() {
    queued = false;
    sections.forEach((section) => {
      const stage = section.querySelector('.draw-stage');
      const p = clamp((52 - section.getBoundingClientRect().top) / Math.max(1, section.offsetHeight - stage.offsetHeight));
      const sheets = section.querySelectorAll('.draw-sheet');

      if (section.classList.contains('draw--lift')) {
        const k = ease(clamp((p - 0.05) / 0.7));
        sheets[0].style.transform = `rotateX(${62 * (1 - k)}deg) rotateZ(${-14 * (1 - k)}deg) scale(${0.82 + 0.18 * k})`;
        return;
      }
      const k = ease(clamp((p - 0.08) / 0.7));
      sheets.forEach((sheet, i) => {
        // first sheet in the page ends top left and starts on top of the pile
        const x = (i % 2 ? 1 : -1) * 25.5 * k;
        const y = (i < 2 ? -1 : 1) * 25.5 * k;
        sheet.style.zIndex = sheets.length - i;
        sheet.style.transform = `translate(${x}%, ${y}%) rotate(${(1 - k) * (i - 1.5) * 5}deg) scale(${0.82 - 0.33 * k})`;
      });
    });
  }

  function schedule() {
    if (!queued) { queued = true; requestAnimationFrame(update); }
  }

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  update();
})();
