// Home page scroll effects: stacking interest cards, sideways projects.
(() => {
  const roomy = window.matchMedia('(min-height: 620px) and (prefers-reduced-motion: no-preference)');
  const root = document.documentElement;
  const cards = [...document.querySelectorAll('#interests .hobby-card')];
  const glide = document.querySelector('.sx-glide');
  const strip = glide && glide.querySelector('.project-grid');
  if (!glide || !strip) return;

  const clamp = (v) => Math.min(1, Math.max(0, v));
  let distance = 0;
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

    const top = glide.getBoundingClientRect().top;
    const x = Math.min(distance, Math.max(0, 52 - top));
    strip.style.transform = `translateX(${-x}px)`;
  }

  function schedule() {
    if (!queued) { queued = true; requestAnimationFrame(update); }
  }

  function setup() {
    root.classList.toggle('sx', roomy.matches);
    glide.style.height = '';
    strip.style.transform = '';
    if (roomy.matches) {
      strip.querySelectorAll('img').forEach((img) => { img.loading = 'eager'; });
      distance = Math.max(0, strip.scrollWidth - root.clientWidth);
      glide.style.height = `${window.innerHeight - 52 + distance}px`;
    }
    schedule();
  }

  cards.forEach((card, i) => card.style.setProperty('--i', i));

  // keyboard users: bring a focused project card into view
  strip.addEventListener('focusin', (e) => {
    const card = e.target.closest('.project-card');
    if (!card || !root.classList.contains('sx') || !card.matches(':focus-visible')) return;
    glide.querySelector('.sx-glide-stage').scrollLeft = 0;
    const start = window.scrollY + glide.getBoundingClientRect().top - 52;
    const want = Math.min(distance, Math.max(0, card.offsetLeft - strip.firstElementChild.offsetLeft));
    window.scrollTo({ top: start + want, behavior: 'instant' });
  });

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', setup);
  roomy.addEventListener('change', setup);
  setup();
})();
