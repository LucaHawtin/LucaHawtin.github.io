// EMTH271 page: steps through the mesh refinement plots (4x3 up to 100x75) as the page scrolls.
(() => {
  const fig = document.querySelector('.mesh-fig');
  if (!fig || !window.matchMedia('(min-height: 500px) and (prefers-reduced-motion: no-preference)').matches) return;

  const row = fig.closest('.mesh-row');
  const stage = fig.querySelector('.mesh-stage');
  const canvas = fig.querySelector('.mesh-canvas');
  const readout = fig.querySelector('.mesh-readout');
  row.classList.add('mesh-on');

  const first = new Image();
  first.src = fig.dataset.first; // shown while the other frames load
  let frames = [first];
  let labels = [[4, 3, 55, 729.9]];
  let shown = 0;
  let drawn = '';
  let running = false;

  const data = document.createElement('script');
  data.src = fig.dataset.frames;
  data.onload = () => {
    frames = window.MESH_FRAMES.map((src) => { const img = new Image(); img.src = src; return img; });
    labels = window.MESH_LABELS;
    drawn = '';
  };
  document.body.appendChild(data);

  function draw() {
    const rect = fig.getBoundingClientRect();
    const progress = Math.min(1, Math.max(0, (52 - rect.top) / Math.max(1, rect.height - stage.clientHeight)));
    const target = Math.min(1, Math.max(0, (progress - 0.04) / 0.86)) * (frames.length - 1);
    shown += (target - shown) * 0.2;
    const n = Math.min(frames.length - 1, Math.round(shown));
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const img = frames[n];
    const key = `${frames.length}-${n}-${w}-${h}`;

    if (key !== drawn && img.complete && img.naturalWidth) {
      drawn = key;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      const scale = Math.min(w / img.naturalWidth, h / img.naturalHeight);
      const iw = img.naturalWidth * scale;
      const ih = img.naturalHeight * scale;
      const context = canvas.getContext('2d');
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.imageSmoothingQuality = 'high';
      context.drawImage(img, (w - iw) / 2, (h - ih) / 2, iw, ih);

      const [m, k, iters, tmax] = labels[Math.min(n, labels.length - 1)];
      if (readout) readout.innerHTML = `<b>${m} × ${k}</b> mesh<span>${iters.toLocaleString('en-NZ')} iterations · max ${tmax.toFixed(1)} °C</span>`;
    }

    if (running) requestAnimationFrame(draw);
  }

  // only animate while the plot is on screen
  new IntersectionObserver(([entry]) => {
    const was = running;
    running = entry.isIntersecting;
    if (running && !was) requestAnimationFrame(draw);
  }).observe(fig);
})();
