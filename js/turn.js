// Draws one frame of the turntable render per scroll position.
(() => {
  const section = document.querySelector('.turn');
  if (!section || !window.matchMedia('(min-height: 500px) and (prefers-reduced-motion: no-preference)').matches) return;

  const canvas = section.querySelector('.turn-canvas');
  const stage = section.querySelector('.turn-stage');
  const caption = section.querySelector('.turn-caption');
  section.classList.add('turn-on');

  const first = new Image();
  first.src = section.dataset.first; // shown while the other frames load
  let frames = [first];
  let shown = 0;
  let drawn = '';
  let running = false;
  // three captions, shown in turn as the scroll goes through
  const captions = (section.dataset.captions || 'Designed in SolidWorks|FDM 3D printed|Ready to ride').split('|');

  const data = document.createElement('script');
  data.src = section.dataset.frames;
  data.onload = () => {
    frames = (window.TURN_FRAMES || window.MOUNT_FRAMES).map((src) => { const img = new Image(); img.src = src; return img; });
    drawn = '';
  };
  document.body.appendChild(data);

  function draw() {
    const rect = section.getBoundingClientRect();
    const progress = Math.min(1, Math.max(0, (52 - rect.top) / Math.max(1, rect.height - stage.clientHeight)));
    const target = Math.min(1, Math.max(0, (progress - 0.03) / 0.87)) * (frames.length - 1);
    shown += (target - shown) * 0.18;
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
      const scale = Math.min((w * (w < 600 ? Number(section.dataset.narrow || 1.08) : 0.94)) / img.naturalWidth, (h * 0.78) / img.naturalHeight);
      const iw = img.naturalWidth * scale;
      const ih = img.naturalHeight * scale;
      const context = canvas.getContext('2d');
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.imageSmoothingQuality = 'high';
      context.drawImage(img, (w - iw) / 2, (h - ih) / 2 - h * Number(section.dataset.lift ?? 0.04), iw, ih);
    }

    const part = frames.length > 1 ? n / (frames.length - 1) : 0;
    const text = captions[part < 0.38 ? 0 : part < 0.77 ? 1 : 2];
    if (caption && caption.textContent !== text) caption.textContent = text;
    if (running) requestAnimationFrame(draw);
  }

  // only animate while the section is on screen
  new IntersectionObserver(([entry]) => {
    const was = running;
    running = entry.isIntersecting;
    if (running && !was) requestAnimationFrame(draw);
  }).observe(section);
})();
