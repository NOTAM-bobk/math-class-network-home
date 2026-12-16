// Pixel math symbols drift through the hero on a canvas. Each glyph is a
// 5 x 5 grid packed into a bitmask, so the block needs no images or libraries.
(() => {
  const root = document.getElementById("mcn");
  if (!root || root.dataset.boot) return;
  root.dataset.boot = "1";

  const year = new Date().getFullYear();
  root.querySelectorAll(".y").forEach((node) => {
    node.textContent = year;
  });
  root.querySelectorAll('a[href^="http"]').forEach((link) => {
    link.target = "_blank";
    link.rel = "noopener";
  });

  const canvas = root.querySelector(".cv");
  const hero = canvas.parentElement;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // One bit per square, left to right and top to bottom:
  // plus, minus, times, divide, equals, percent.
  const GLYPHS = [0x427c84, 0x7c00, 0x1151151, 0x407c04, 0xf83e0, 0x19d1173];
  const COLORS = ["#fbbf24", "#fbbf24", "#fcd34d", "#fafafa", "#a1a1aa", "#7dd3fc"];
  const SIZES = [2, 2, 3, 3, 3, 4, 4, 5, 6];
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const rnd = Math.random;
  const RAF = requestAnimationFrame;
  let width = 0;
  let height = 0;
  let dots = [];
  let raf = 0;
  let prev = 0;

  const pick = (list) => list[(rnd() * list.length) | 0];
  const span = (min, max) => min + rnd() * (max - min);

  function seed(dot, fresh) {
    dot.g = pick(GLYPHS);
    dot.s = pick(SIZES);
    dot.c = pick(COLORS);
    dot.x = span(0, width);
    dot.y = fresh ? span(0, height) : height + span(8, 60);
    dot.vx = span(-5, 5);
    dot.vy = (span(-16, -5) * dot.s) / 4;
    dot.a = span(0.12, 0.46);
    dot.t = span(0, 6.3);
    dot.f = span(0.5, 1.5);
    return dot;
  }

  function draw(seconds) {
    ctx.clearRect(0, 0, width, height);
    for (const p of dots) {
      ctx.globalAlpha = p.a * (0.72 + 0.28 * Math.sin(p.t + seconds * p.f));
      ctx.fillStyle = p.c;
      const glyph = p.g;
      const s = p.s;
      for (let i = 0; i < 25; i++) {
        if ((glyph >> i) & 1) {
          ctx.fillRect(
            Math.round(p.x + (i % 5) * s),
            Math.round(p.y + ((i / 5) | 0) * s),
            s,
            s
          );
        }
      }
    }
    ctx.globalAlpha = 1;
  }

  function tick(now) {
    raf = RAF(tick);
    const dt = Math.min(0.05, (now - prev) / 1000 || 0.016);
    prev = now;
    for (const p of dots) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.t += dt * 1.6;
      if (p.y < -p.s * 6 || p.x < -p.s * 7 || p.x > width + p.s * 2) seed(p, false);
    }
    draw(now / 1000);
  }

  function start() {
    if (raf || motion.matches) return;
    prev = performance.now();
    raf = RAF(tick);
  }

  function stop() {
    cancelAnimationFrame(raf);
    raf = 0;
  }

  function resize() {
    const box = hero.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 2);
    width = Math.max(1, Math.round(box.width));
    height = Math.max(1, Math.round(box.height));
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.max(12, Math.min(46, Math.round((width * height) / 14500)));
    dots = Array.from({ length: count }, () => seed({}, true));
    stop();
    if (motion.matches) draw(0);
    else start();
  }

  new ResizeObserver(resize).observe(hero);
  resize();
})();
