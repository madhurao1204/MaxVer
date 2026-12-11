/**
 * Ambient F1 Hyperspeed & Perspective Telemetry Horizon Canvas behind the Hero,
 * inspired by React Bits Hyperspeed & GridScan. Reacts subtly to Lenis scroll velocity.
 */

export function initHeroTrack({ canvasEl, prefersReducedMotion = false }) {
  if (!canvasEl) return null;
  const ctx = canvasEl.getContext('2d');
  if (!ctx) return null;

  let w = 1280;
  let h = 720;
  let dpr = 1;

  const streaks = Array.from({ length: 26 }, (_, i) => ({
    lane: (i / 26) * 2 - 1,
    z: Math.random(),
    speed: 0.25 + Math.random() * 0.45,
    len: 0.08 + Math.random() * 0.14,
    color: i % 3 === 0 ? '#D2FF00' : i % 3 === 1 ? '#FF2A00' : '#00F0FF',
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

  let gridPhase = 0;

  return {
    step(dtMs, velocity = 0) {
      const dt = Math.min(dtMs, 50) * 0.001;
      const boost = 1 + Math.min(3.5, Math.abs(velocity) * 0.12);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const horizonY = h * 0.48;
      const vanishX = w * 0.52;

      // Perspective F1 floor grid lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
      ctx.lineWidth = 1;
      for (let i = -8; i <= 8; i++) {
        ctx.beginPath();
        ctx.moveTo(vanishX + i * 24, horizonY);
        ctx.lineTo(vanishX + i * 210, h);
        ctx.stroke();
      }

      if (!prefersReducedMotion) {
        gridPhase = (gridPhase + dt * 0.55 * boost) % 1;
      }

      for (let r = 0; r < 9; r++) {
        const t = (r + gridPhase) / 9;
        const y = horizonY + Math.pow(t, 2.2) * (h - horizonY);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.strokeStyle = `rgba(255, 255, 255, ${(0.015 + t * 0.045).toFixed(3)})`;
        ctx.stroke();
      }

      // Hyperspeed light streaks radiating from horizon
      for (const s of streaks) {
        if (!prefersReducedMotion) {
          s.z = (s.z + dt * s.speed * boost) % 1;
        }
        const z0 = Math.max(0.02, s.z);
        const z1 = Math.min(1, s.z + s.len);
        const p0 = Math.pow(z0, 1.9);
        const p1 = Math.pow(z1, 1.9);

        const x0 = vanishX + s.lane * w * 0.72 * p0;
        const y0 = horizonY + (h - horizonY) * 0.95 * p0;
        const x1 = vanishX + s.lane * w * 0.72 * p1;
        const y1 = horizonY + (h - horizonY) * 0.95 * p1;

        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.strokeStyle = s.color;
        ctx.globalAlpha = 0.08 + p1 * 0.28;
        ctx.lineWidth = 1 + p1 * 2.2;
        ctx.lineCap = 'round';
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    },
  };
}
