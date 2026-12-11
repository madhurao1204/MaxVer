import Lenis from './lenis/index.js';
import { initHelmetReveal } from './js/helmet-reveal.js';
import { initPitwallMinimap, initCircuitLab } from './js/circuits.js';
import { initHeroTrack } from './js/hero-track.js';
import {
  initScrollVelocity,
  initDecryptedText,
  initCountUp,
  initTiltedCards,
  initTargetCursor,
  initClickSpark,
} from './js/fx-ui.js';

// Single RAF driver per Lenis best practices (autoRaf: false)
const lenis = new Lenis({
  autoRaf: false,
  anchors: true,
  allowNestedScroll: 'smooth',
  lerp: 0.085,
  smoothWheel: true,
});

const reducedMotion = Boolean(lenis.prefersReducedMotion);

const progressFill = document.getElementById('progress-fill');
const hudReadout = document.getElementById('hud-readout');
const hudDot = document.getElementById('hud-dot');
const toggleBtn = document.getElementById('btn-toggle');
const topBtn = document.getElementById('btn-top');
const footerTopBtn = document.getElementById('footer-top');
const visorBtn = document.getElementById('btn-visor');
const sceneBtn = document.getElementById('btn-scene');
const visorBadge = document.getElementById('visor-mode-label');
const sceneBadge = document.getElementById('scene-pair-label');
const motionStatus = document.getElementById('motion-status');
const heroStage = document.getElementById('helmet-stage');
const navLinks = Array.from(document.querySelectorAll('nav a[data-nav]'));

// Measure section offsets on resize (avoiding layout thrash during scroll)
let sectorRanges = [];
let stackCards = [];
let maxScrollable = 1;

function measureLayout() {
  const sy = window.scrollY;
  sectorRanges = Array.from(document.querySelectorAll('[data-sector]')).map((el) => ({
    name: el.dataset.sector || 'HERO',
    id: el.id || 'top',
    top: el.getBoundingClientRect().top + sy,
  }));
  stackCards = Array.from(document.querySelectorAll('[data-stack-card]')).map((el) => {
    const r = el.getBoundingClientRect();
    return { el, top: r.top + sy, height: Math.max(1, r.height) };
  });
  maxScrollable = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
}

measureLayout();
new ResizeObserver(measureLayout).observe(document.body);

// Pitwall minimap
const minimap = initPitwallMinimap({
  svgEl: document.getElementById('pitwall-map'),
  readoutEl: document.getElementById('pitwall-tel'),
});

// Ambient Hero F1 Hyperspeed Horizon Canvas
const heroTrack = initHeroTrack({
  canvasEl: document.getElementById('hero-track-canvas'),
  prefersReducedMotion: reducedMotion,
});

// Interactive 5-circuit simulator
const circuitLab = initCircuitLab({
  canvasEl: document.getElementById('circuit-canvas'),
  buttonsEl: document.getElementById('circuit-tabs'),
  titleEl: document.getElementById('circuit-name'),
  metaEl: document.getElementById('circuit-meta'),
  telemetryEl: document.getElementById('circuit-live-tel'),
  cornersEl: document.getElementById('circuit-corners'),
  prefersReducedMotion: reducedMotion,
});

// WebGL2 3D Holographic Collector Card Showcase (HoloCard from react-bits-main)
let helmetCtrl = null;
initHelmetReveal({
  stageEl: heroStage,
  canvasEl: document.getElementById('helmet-canvas'),
  prefersReducedMotion: reducedMotion,
  onModeChange: (preset) => {
    if (visorBadge && preset?.name) visorBadge.textContent = `${preset.name} // FACE CLEAR`;
  },
  onSceneChange: (scene) => {
    if (sceneBadge && scene?.tag) sceneBadge.textContent = scene.tag;
  },
}).then((ctrl) => {
  helmetCtrl = ctrl;
});

visorBtn?.addEventListener('click', () => {
  helmetCtrl?.toggleLock();
});

sceneBtn?.addEventListener('click', () => {
  helmetCtrl?.nextScene();
});

// React-Bits-inspired FX suite
const scrollVelocity = initScrollVelocity({
  tracks: document.querySelectorAll('[data-vel-track]'),
  prefersReducedMotion: reducedMotion,
});
initDecryptedText({ prefersReducedMotion: reducedMotion });
initCountUp({ prefersReducedMotion: reducedMotion });
initTiltedCards({ prefersReducedMotion: reducedMotion });

const targetCursor = initTargetCursor({
  cursorEl: document.getElementById('target-cursor'),
  labelEl: document.getElementById('target-cursor-label'),
  prefersReducedMotion: reducedMotion,
});

const clickSpark = initClickSpark({
  canvasEl: document.getElementById('spark-canvas'),
  prefersReducedMotion: reducedMotion,
});

// IntersectionObserver for scroll reveal animations
const revealNodes = Array.from(document.querySelectorAll('[data-reveal]'));
if (revealNodes.length) {
  const revealIo = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealIo.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.14 }
  );
  revealNodes.forEach((n) => revealIo.observe(n));
}

// Vanta WebGL backdrops (lazy-mounted when scrolled near viewport so Hero renders immediately)
const vantaInstances = [];
if (!reducedMotion && window.VANTA && window.THREE) {
  const lazyVanta = (id, initFn) => {
    const el = document.getElementById(id);
    if (!el) return;
    let mounted = false;
    const mount = () => {
      if (mounted) return;
      mounted = true;
      try {
        const inst = initFn();
        if (inst) vantaInstances.push(inst);
      } catch (err) {
        console.warn(`[VANTA:${id}] Skipped WebGL backdrop:`, err);
      }
    };
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          mount();
        }
      },
      { rootMargin: '400px 0px' }
    );
    io.observe(el);
  };

  lazyVanta('vanta-telemetry', () =>
    (window.VANTA.GLOBE || window.VANTA.NET)?.({
      el: '#vanta-telemetry',
      mouseControls: true,
      touchControls: true,
      gyroControls: false,
      minHeight: 200,
      minWidth: 200,
      scale: 1,
      scaleMobile: 1.2,
      color: 0xd2ff00,
      color2: 0x38bdf8,
      backgroundColor: 0x050b1a,
      size: 1.05,
    })
  );

  lazyVanta('vanta-circuits', () =>
    window.VANTA.FOG?.({
      el: '#vanta-circuits',
      mouseControls: false,
      touchControls: false,
      gyroControls: false,
      scale: 1.5,
      scaleMobile: 2,
      highlightColor: 0xd2ff00,
      midtoneColor: 0xff2a00,
      lowlightColor: 0x161624,
      baseColor: 0x0a0a0e,
      blurFactor: 0.72,
      speed: 0.85,
      zoom: 1.05,
    })
  );
}

let stopped = false;

function currentSector(scroll) {
  let active = sectorRanges[0] || { name: 'HERO', id: 'top' };
  const probe = scroll + window.innerHeight * 0.35;
  for (let i = 0; i < sectorRanges.length; i++) {
    if (probe >= sectorRanges[i].top) active = sectorRanges[i];
  }
  return active;
}

function updateOnScroll(instance) {
  const scroll = Math.round(instance.scroll);
  const progress = Math.min(1, Math.max(0, instance.progress ?? scroll / maxScrollable));
  const sector = currentSector(scroll);

  if (progressFill) {
    progressFill.style.transform = `scaleX(${progress.toFixed(4)})`;
  }

  navLinks.forEach((a) => {
    const href = a.getAttribute('href')?.replace('#', '');
    a.classList.toggle('active', href === sector.id);
  });

  minimap?.update(progress, instance.velocity);

  if (!reducedMotion) {
    // ScrollStack 3D depth effect on championship cards
    const vh = window.innerHeight || 900;
    for (let i = 0; i < stackCards.length; i++) {
      const card = stackCards[i];
      const rel = (scroll + vh * 0.5 - card.top) / Math.max(1, card.height);
      const clamped = Math.max(-1, Math.min(1.5, rel));
      const scale = clamped > 0.2 ? Math.max(0.92, 1 - (clamped - 0.2) * 0.055) : 1;
      const yShift = clamped > 0.2 ? (clamped - 0.2) * -14 : 0;
      card.el.style.transform = `translate3d(0, ${yShift.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
    }
  }

  if (hudDot) {
    hudDot.classList.toggle('scrolling', Boolean(instance.isScrolling));
  }

  if (hudReadout) {
    const state = stopped ? 'STOPPED' : instance.isScrolling ? String(instance.isScrolling).toUpperCase() : 'IDLE';
    hudReadout.textContent = [
      `SCROLL    ${scroll} PX`,
      `VELOCITY  ${instance.velocity.toFixed(2)}`,
      `PROGRESS  ${(progress * 100).toFixed(1)}%`,
      `SECTOR    ${sector.name}`,
      `STATE     ${state}`,
    ].join('\n');
  }
}

lenis.on('scroll', updateOnScroll);
updateOnScroll(lenis);

if (motionStatus) {
  motionStatus.textContent = reducedMotion
    ? 'REDUCED MOTION: ACTIVE (ACCESSIBLE 1:1 MODE)'
    : 'LENIS + WEBGL2 HELMET + VANTA + REACT BITS ACTIVE';
}

toggleBtn?.addEventListener('click', () => {
  stopped = !stopped;
  if (stopped) {
    lenis.stop();
    toggleBtn.textContent = 'START';
  } else {
    lenis.start();
    toggleBtn.textContent = 'STOP';
  }
  updateOnScroll(lenis);
});

const scrollToTop = () => lenis.scrollTo(0, { duration: 1.25 });
topBtn?.addEventListener('click', scrollToTop);
footerTopBtn?.addEventListener('click', scrollToTop);

// Horizontal nested carousel wheel-to-horizontal convenience
const carousel = document.getElementById('season-carousel');
carousel?.addEventListener(
  'wheel',
  (e) => {
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      const atStart = carousel.scrollLeft <= 1 && e.deltaY < 0;
      const atEnd = carousel.scrollLeft + carousel.clientWidth >= carousel.scrollWidth - 2 && e.deltaY > 0;
      if (!atStart && !atEnd) {
        carousel.scrollLeft += e.deltaY;
        e.preventDefault();
      }
    }
  },
  { passive: false }
);

// 07 / Interactive Helmet Photo Gallery + Lightbox
const galleryTiles = Array.from(document.querySelectorAll('[data-gal-idx]'));
const spotlightWrap = document.getElementById('gallery-spotlight');
const mainImg = document.getElementById('gallery-main-img');
const activeIdxEl = document.getElementById('gallery-active-idx');
const activeTitleEl = document.getElementById('gallery-active-title');
const activeNoteEl = document.getElementById('gallery-active-note');
const lightbox = document.getElementById('gallery-lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxCap = document.getElementById('lightbox-cap');
let galleryIdx = 0;

function selectHelmetPhoto(nextIdx) {
  if (!galleryTiles.length) return;
  galleryIdx = ((nextIdx % galleryTiles.length) + galleryTiles.length) % galleryTiles.length;
  const tile = galleryTiles[galleryIdx];
  galleryTiles.forEach((btn, idx) => btn.classList.toggle('is-active', idx === galleryIdx));

  const src = tile.dataset.src || '';
  const title = tile.dataset.title || '';
  const note = tile.dataset.note || '';

  if (spotlightWrap && mainImg && src) {
    spotlightWrap.classList.add('is-switching');
    setTimeout(() => {
      mainImg.src = src;
      mainImg.alt = title;
      if (activeIdxEl) activeIdxEl.textContent = `0${galleryIdx + 1} / 0${galleryTiles.length}`;
      if (activeTitleEl) activeTitleEl.textContent = title;
      if (activeNoteEl) activeNoteEl.textContent = note;
      if (lightboxImg) lightboxImg.src = src;
      if (lightboxCap) lightboxCap.textContent = title;
      spotlightWrap.classList.remove('is-switching');
    }, 120);
  }
}

galleryTiles.forEach((btn) => {
  btn.addEventListener('click', () => {
    const idx = Number(btn.dataset.galIdx);
    if (Number.isFinite(idx)) selectHelmetPhoto(idx);
  });
});

document.getElementById('gal-prev')?.addEventListener('click', () => selectHelmetPhoto(galleryIdx - 1));
document.getElementById('gal-next')?.addEventListener('click', () => selectHelmetPhoto(galleryIdx + 1));

const openLightbox = () => {
  if (!lightbox) return;
  const activeTile = galleryTiles[galleryIdx];
  if (lightboxImg && activeTile?.dataset.src) lightboxImg.src = activeTile.dataset.src;
  if (lightboxCap && activeTile?.dataset.title) lightboxCap.textContent = activeTile.dataset.title;
  lightbox.hidden = false;
};
const closeLightbox = () => {
  if (lightbox) lightbox.hidden = true;
};

spotlightWrap?.addEventListener('click', openLightbox);
document.getElementById('gal-zoom')?.addEventListener('click', openLightbox);
document.getElementById('lightbox-close')?.addEventListener('click', closeLightbox);
lightbox?.addEventListener('click', (e) => {
  if (e.target === lightbox) closeLightbox();
});
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && lightbox && !lightbox.hidden) closeLightbox();
});

// Unified 60fps animation loop (Lenis first, then WebGL & Canvas FX)
let lastTime = performance.now();
function raf(now) {
  const dt = now - lastTime;
  lastTime = now;

  lenis.raf(now);
  heroTrack?.step(dt, lenis.velocity);
  helmetCtrl?.step(now);
  circuitLab?.step(dt);
  scrollVelocity.step(dt, lenis.velocity);
  targetCursor?.step();
  clickSpark?.step(now);

  requestAnimationFrame(raf);
}
requestAnimationFrame(raf);

window.addEventListener('beforeunload', () => {
  vantaInstances.forEach((v) => v?.destroy?.());
  lenis.destroy();
});
