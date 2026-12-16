// Home page scroll effects: stacking interest cards, sideways projects held in place.
(() => {
  const roomy = window.matchMedia('(min-height: 620px) and (prefers-reduced-motion: no-preference)');
  const root = document.documentElement;
  const cards = [...document.querySelectorAll('#interests .hobby-card')];
  const glide = document.querySelector('.sx-glide');
  const strip = glide && glide.querySelector('.project-grid');
  const stage = glide && glide.querySelector('.sx-glide-stage');
  const hold = document.querySelector('.sx-hold');
  const held = hold && hold.querySelector('.sx-hold-body');
  if (!glide || !strip || !stage || !held) return;
  // the text that should stay in view above and below the cards while they slide
  const above = held.querySelector('.stat-strip') || glide;
  const below = held.querySelector('#courses .section-head') || glide;

  const clamp = (v) => Math.min(1, Math.max(0, v));
  let distance = 0;
  let stick = 0; // the held block's sticky top: puts the projects centred on screen below the nav
  let queued = false;

  function update() {
    queued = false;
    if (!root.classList.contains('sx')) return;

    // each card shrinks a little as the next one slides over it
    cards.forEach((card, i) => {
      const next = cards[i + 1];
      if (!next) return;
      const gap = next.getBoundingClientRect().top - card.getBoundingClientRect().top;
      card.style.setProperty('--s', 1 - 0.06 * clamp(1 - gap / card.offsetHeight));
    });

    const top = hold.getBoundingClientRect().top;
    const x = Math.min(distance, Math.max(0, stick - top));
    // the coursework only peeks in while held, so fade it in then rather than waiting
    if (top <= stick + 1) held.querySelectorAll('.reveal:not(.in-view)').forEach((el) => el.classList.add('in-view'));
    strip.style.transform = `translateX(${-x}px)`;
  }

  function schedule() {
    if (!queued) { queued = true; requestAnimationFrame(update); }
  }

  function setup() {
    root.classList.toggle('sx', roomy.matches);
    hold.style.height = '';
    held.style.top = '';
    strip.style.transform = '';
    if (roomy.matches) {
      strip.querySelectorAll('img').forEach((img) => { img.loading = 'eager'; });
      distance = Math.max(0, strip.scrollWidth - root.clientWidth);
      // the whole block (about, projects, coursework) holds still while the projects
      // slide sideways. Size the card photos so the stats above and the coursework
      // heading below fit on screen with the cards, within 180-300px.
      const vh = window.innerHeight;
      const room = vh - 52 - 32;
      const photo = strip.querySelector('.card-photo-frame');
      const spare = () => room - (below.getBoundingClientRect().bottom - above.getBoundingClientRect().top - photo.offsetHeight);
      stage.style.removeProperty('--sx-photo');
      stage.classList.remove('sx-tight');
      let fit = spare();
      if (fit < 180) { stage.classList.add('sx-tight'); fit = spare(); } // drop the sub-headings for room
      stage.style.setProperty('--sx-photo', `${Math.round(Math.max(160, Math.min(300, fit)))}px`);
      const base = held.getBoundingClientRect().top;
      const g0 = above.getBoundingClientRect().top - base;
      const g1 = below.getBoundingClientRect().bottom - base;
      const s0 = stage.getBoundingClientRect().top - base;
      const sh = stage.offsetHeight;
      // centre stats-to-coursework on screen; if it can't all fit, keep the stats in
      // full view and let the coursework run off the bottom. The cards always stay on screen.
      const want = g1 - g0 <= room ? 52 + 16 + (room - (g1 - g0)) / 2 - g0 : 52 + 12 - g0;
      stick = Math.max(52 + 8 - s0, Math.min(vh - 8 - sh - s0, want));
      held.style.top = `${stick}px`;
      hold.style.height = `${held.offsetHeight + distance}px`;
    }
    schedule();
  }

  cards.forEach((card, i) => card.style.setProperty('--i', i));

  // keyboard users: bring a focused project card into view
  strip.addEventListener('focusin', (e) => {
    const card = e.target.closest('.project-card');
    if (!card || !root.classList.contains('sx') || !card.matches(':focus-visible')) return;
    glide.querySelector('.sx-glide-stage').scrollLeft = 0;
    const start = window.scrollY + hold.getBoundingClientRect().top - stick;
    const want = Math.min(distance, Math.max(0, card.offsetLeft - strip.firstElementChild.offsetLeft));
    window.scrollTo({ top: start + want, behavior: 'instant' });
  });

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', setup);
  window.addEventListener('load', setup);
  roomy.addEventListener('change', setup);
  setup();
})();
