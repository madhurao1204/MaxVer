/**
 * Ambient F1 Aerodynamic Flow & Hyperspeed Particle Streamlines behind the Hero,
 * inspired by React Bits Hyperspeed & Threads. Reacts smoothly to Lenis scroll velocity.
 */

export function initHeroTrack({ canvasEl, prefersReducedMotion = false }) {
  if (!canvasEl) return null;
  const ctx = canvasEl.getContext('2d');
  if (!ctx) return null;

  let w = 1280;
  let h = 720;
  let dpr = 1;

  const ribbons = Array.from({ length: 10 }, (_, i) => ({
    yBase: 0.22 + (i / 10) * 0.65,
    amp: 14 + (i % 4) * 10,
    freq: 0.0022 + (i % 3) * 0.0008,
    phase: i * 0.9,
    speed: 0.7 + (i % 5) * 0.25,
    color: i % 3 === 0 ? '#D2FF00' : i % 3 === 1 ? '#FF2A00' : '#00F0FF',
    alpha: 0.05 + (i % 3) * 0.025,
  }));

  const resize = () => {
    const rect = canvasEl.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = Math.max(320, rect.width);
    h = Math.max(320, rect.height);
    canvasEl.width = Math.round(w * dpr);
    canvasEl.height = Math.round(h * dpr);
  };

  resize();
  new ResizeObserver(resize).observe(canvasEl);

  let flowTime = 0;

  return {
    step(dtMs, velocity = 0) {
      const dt = Math.min(dtMs, 50) * 0.001;
      const boost = 1 + Math.min(3.5, Math.abs(velocity) * 0.14);
      if (!prefersReducedMotion) flowTime += dt * boost;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // Sweeping aerodynamic wind-tunnel streamlines (zero boxy grid lines)
      for (const r of ribbons) {
        ctx.beginPath();
        const y0 = r.yBase * h;
        for (let x = 0; x <= w; x += 28) {
          const y = y0 + Math.sin(x * r.freq + flowTime * r.speed + r.phase) * r.amp;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = r.color;
        ctx.globalAlpha = r.alpha;
        ctx.lineWidth = 1.35;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    },
  };
}
