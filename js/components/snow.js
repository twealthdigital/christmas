window.startSnow = function (canvas, count = 55, { speed = 1, size = 1, color = "rgba(255,255,255,.85)" } = {}) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const ctx = canvas.getContext("2d");
  let w, h, flakes;
  let amount = 1; // share of the flakes that are drawn

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    flakes = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: (Math.random() * 2.2 + 0.6) * size,
      v: Math.random() * 30 + 18,
      p: Math.random() * 6.28
    }));
  }

  let last = performance.now();
  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = color;
    const visible = Math.round(flakes.length * amount);
    for (let i = 0; i < visible; i++) {
      const f = flakes[i];
      f.y += f.v * (0.6 + f.r / 3) * speed * dt; // bigger flakes fall faster
      f.x += Math.sin(now / 900 + f.p) * 0.3;
      if (f.y > h + 4) { f.y = -4; f.x = Math.random() * w; }
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, 6.29);
      ctx.fill();
    }
    requestAnimationFrame(frame);
  }

  addEventListener("resize", resize);
  resize();
  requestAnimationFrame(frame);

  return { setAmount(value) { amount = value; } };
};
