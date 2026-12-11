/**
 * React-Bits-inspired vanilla UI animation suite for Max Verstappen (#03):
 * - ScrollVelocity kinetic marquees synced to Lenis scroll velocity
 * - DecryptedText cipher scramble reveal
 * - CountUp eased career telemetry counters
 * - TiltedCard 3D spring perspective + glare
 * - TargetCursor telemetry locking bracket reticle
 * - ClickSpark titanium/volt/crimson spark bursts
 */

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#/+*';

/** ScrollVelocity kinetic ribbons driven by Lenis velocity. */
export function initScrollVelocity({ tracks, prefersReducedMotion = false }) {
  const items = Array.from(tracks || []).map((el, idx) => ({
    el,
    dir: idx % 2 === 0 ? -1 : 1,
    baseSpeed: Number(el.dataset.speed || 48),
    x: 0,
    skew: 0,
  }));

  return {
    step(dtMs, velocity = 0) {
      if (prefersReducedMotion || !items.length) return;
      const dt = Math.min(dtMs, 50) * 0.001;
      const clampedVel = Math.max(-45, Math.min(45, velocity));
      const targetSkew = Math.max(-8, Math.min(8, clampedVel * 0.25));

      for (const item of items) {
        const halfWidth = item.el.scrollWidth * 0.5;
        if (halfWidth <= 0) continue;
        const speedBoost = Math.abs(clampedVel) * 9;
        const velDir = Math.abs(clampedVel) > 0.35 ? Math.sign(clampedVel) : 1;
        item.x += item.dir * velDir * (item.baseSpeed + speedBoost) * dt;
        if (item.x <= -halfWidth) item.x += halfWidth;
        if (item.x >= 0) item.x -= halfWidth;
        item.skew += (targetSkew - item.skew) * 0.14;
        item.el.style.transform = `translate3d(${item.x.toFixed(1)}px, 0, 0) skewX(${item.skew.toFixed(2)}deg)`;
      }
    },
  };
}

/** DecryptedText scramble reveal on scroll-into-view and hover. */
export function initDecryptedText({ prefersReducedMotion = false } = {}) {
  const nodes = Array.from(document.querySelectorAll('[data-decrypt]'));
  if (!nodes.length || prefersReducedMotion) return;

  const scramble = (el) => {
    const target = el.dataset.decryptText || el.textContent || '';
    el.dataset.decryptText = target;
    if (el.dataset.scrambling === '1') return;
    el.dataset.scrambling = '1';

    let iter = 0;
    const len = target.length;
    const stepMs = 26;
    const timer = setInterval(() => {
      iter += Math.max(0.45, len / 18);
      el.textContent = target
        .split('')
        .map((ch, idx) => {
          if (ch === ' ' || ch === '\n') return ch;
          if (idx < iter) return ch;
          return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        })
        .join('');
      if (iter >= len) {
        clearInterval(timer);
        el.textContent = target;
        el.dataset.scrambling = '0';
      }
    }, stepMs);
  };

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          scramble(entry.target);
          io.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.25 }
  );

  nodes.forEach((el) => {
    io.observe(el);
    el.addEventListener('pointerenter', () => scramble(el));
  });
}

/** CountUp numeric animations on viewport entry. */
export function initCountUp({ prefersReducedMotion = false } = {}) {
  const nodes = Array.from(document.querySelectorAll('[data-count]'));
  if (!nodes.length || prefersReducedMotion) return;

  const animate = (el) => {
    const raw = el.dataset.count || '0';
    const target = Number(raw.replace(/,/g, ''));
    const decimals = (raw.split('.')[1] || '').length;
    const padZero = raw.startsWith('0') && target < 10;
    const duration = 1150;
    const t0 = performance.now();

    const tick = (now) => {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      const current = target * eased;
      let formatted = decimals > 0 ? current.toFixed(decimals) : Math.round(current).toString();
      if (raw.includes(',')) {
        const parts = formatted.split('.');
        parts[0] = Number(parts[0]).toLocaleString('en-US');
        formatted = parts.join('.');
      }
      if (padZero && formatted.length < 2) formatted = '0' + formatted;
      el.textContent = formatted;
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = raw;
    };
    requestAnimationFrame(tick);
  };

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          animate(entry.target);
          io.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.35 }
  );
  nodes.forEach((el) => io.observe(el));
}

/** TiltedCard 3D perspective tilt + specular glare sheen. */
export function initTiltedCards({ prefersReducedMotion = false } = {}) {
  if (prefersReducedMotion) return;
  const cards = Array.from(document.querySelectorAll('[data-tilt]'));
  for (const card of cards) {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      const rx = (-ny * 10).toFixed(2);
      const ry = (nx * 12).toFixed(2);
      card.style.transform = `perspective(950px) rotateX(${rx}deg) rotateY(${ry}deg) scale3d(1.015, 1.015, 1.015)`;
      card.style.setProperty('--glare-x', `${((nx + 0.5) * 100).toFixed(1)}%`);
      card.style.setProperty('--glare-y', `${((ny + 0.5) * 100).toFixed(1)}%`);
    });
    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
    });
  }
}

/** TargetCursor telemetry locking bracket reticle for fine pointers. */
export function initTargetCursor({ cursorEl, labelEl, prefersReducedMotion = false }) {
  if (!cursorEl || prefersReducedMotion) return null;
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return null;

  const s = {
    x: -200,
    y: -200,
    tx: -200,
    ty: -200,
    w: 32,
    h: 32,
    tw: 32,
    th: 32,
    locked: false,
    visible: false,
  };

  window.addEventListener('pointermove', (e) => {
    s.visible = true;
    const target = e.target.closest('a, button, [data-cursor]');
    if (target) {
      const r = target.getBoundingClientRect();
      s.tx = r.left + r.width * 0.5;
      s.ty = r.top + r.height * 0.5;
      s.tw = r.width + 12;
      s.th = r.height + 10;
      s.locked = true;
      if (labelEl) labelEl.textContent = target.dataset.cursor || 'LOCK';
    } else {
      s.tx = e.clientX;
      s.ty = e.clientY;
      s.tw = 30;
      s.th = 30;
      s.locked = false;
      if (labelEl) labelEl.textContent = `${Math.round(e.clientX)}:${Math.round(e.clientY)}`;
    }
  });

  document.addEventListener('mouseleave', () => {
    s.visible = false;
    cursorEl.style.opacity = '0';
  });

  return {
    step() {
      if (!s.visible) return;
      s.x += (s.tx - s.x) * 0.24;
      s.y += (s.ty - s.y) * 0.24;
      s.w += (s.tw - s.w) * 0.22;
      s.h += (s.th - s.h) * 0.22;
      cursorEl.style.opacity = '1';
      cursorEl.classList.toggle('is-locked', s.locked);
      cursorEl.style.width = `${s.w.toFixed(1)}px`;
      cursorEl.style.height = `${s.h.toFixed(1)}px`;
      cursorEl.style.transform = `translate3d(${(s.x - s.w * 0.5).toFixed(1)}px, ${(s.y - s.h * 0.5).toFixed(1)}px, 0)`;
    },
  };
}

/** ClickSpark titanium/volt/crimson bursts on pointer down. */
export function initClickSpark({ canvasEl, prefersReducedMotion = false }) {
  if (!canvasEl || prefersReducedMotion) return null;
  const ctx = canvasEl.getContext('2d');
  if (!ctx) return null;

  const bursts = [];
  const colors = ['#D2FF00', '#FF2A00', '#FFFFFF', '#00F0FF'];
  let dpr = 1;

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvasEl.width = Math.round(window.innerWidth * dpr);
    canvasEl.height = Math.round(window.innerHeight * dpr);
  };
  resize();
  window.addEventListener('resize', resize);

  window.addEventListener('pointerdown', (e) => {
    const count = 10;
    const sparks = [];
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
      sparks.push({
        ang,
        dist: 24 + Math.random() * 26,
        color: colors[i % colors.length],
      });
    }
    bursts.push({ x: e.clientX, y: e.clientY, start: performance.now(), sparks });
    if (bursts.length > 16) bursts.shift();
  });

  return {
    step(now) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        const p = (now - b.start) / 420;
        if (p >= 1) {
          bursts.splice(i, 1);
          continue;
        }
        const ease = 1 - Math.pow(1 - p, 3);
        const alpha = 1 - p;
        for (const sp of b.sparks) {
          const r0 = sp.dist * ease * 0.45;
          const r1 = sp.dist * ease;
          ctx.beginPath();
          ctx.moveTo(b.x + Math.cos(sp.ang) * r0, b.y + Math.sin(sp.ang) * r0);
          ctx.lineTo(b.x + Math.cos(sp.ang) * r1, b.y + Math.sin(sp.ang) * r1);
          ctx.strokeStyle = sp.color;
          ctx.globalAlpha = alpha;
          ctx.lineWidth = 2;
          ctx.lineCap = 'round';
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    },
  };
}
