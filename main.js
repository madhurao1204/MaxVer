import Lenis from './lenis/index.js'

const lenis = new Lenis({
  autoRaf: true,
  anchors: true,
  allowNestedScroll: 'smooth',
  lerp: 0.085,
  smoothWheel: true,
})

const hudReadout = document.getElementById('hud-readout')
const hudDot = document.getElementById('hud-dot')
const progressFill = document.getElementById('progress-fill')
const heroTitle = document.getElementById('hero-title')
const heroSub = document.getElementById('hero-sub')
const toggleBtn = document.getElementById('btn-toggle')
const topBtn = document.getElementById('btn-top')
const footerTopBtn = document.getElementById('footer-top')
const motionStatus = document.getElementById('motion-status')
const bgLayers = Array.from(document.querySelectorAll('.bg-layer'))

// Cache section vertical bounds on resize (no layout reads inside scroll callbacks)
let sectorRanges = []
let maxScrollable = 1
function measureSectors() {
  const scrollY = window.scrollY
  sectorRanges = Array.from(document.querySelectorAll('[data-sector]')).map((el) => {
    const rect = el.getBoundingClientRect()
    return {
      name: el.dataset.sector || 'PAGE',
      bgIndex: Number(el.dataset.bg ?? 0),
      top: rect.top + scrollY,
    }
  })
  maxScrollable = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
}

measureSectors()
const resizeObserver = new ResizeObserver(() => measureSectors())
resizeObserver.observe(document.body)

function currentSectorInfo(scroll) {
  let active = { name: 'HERO', bgIndex: 0 }
  const probe = scroll + 260
  for (let i = 0; i < sectorRanges.length; i++) {
    if (probe >= sectorRanges[i].top) {
      active = sectorRanges[i]
    }
  }
  return active
}

let activeBgIndex = -1
function setBackgroundLayer(index) {
  if (index === activeBgIndex) return
  activeBgIndex = index
  for (let i = 0; i < bgLayers.length; i++) {
    bgLayers[i].classList.toggle('is-active', i === index)
  }
}

let stopped = false

function updateTelemetry(instance) {
  const scroll = Math.round(instance.scroll)
  const progress = Math.min(1, Math.max(0, instance.progress ?? scroll / maxScrollable))
  const sector = currentSectorInfo(scroll)

  setBackgroundLayer(sector.bgIndex)

  if (progressFill) {
    progressFill.style.transform = `scaleX(${progress.toFixed(4)})`
  }

  // Subtle transform-only parallax on active background layer and hero text
  if (!instance.prefersReducedMotion) {
    const bgShiftY = (progress - 0.5) * -36
    const bgLayer = bgLayers[sector.bgIndex]
    if (bgLayer) {
      bgLayer.style.transform = `translate3d(0, ${bgShiftY.toFixed(1)}px, 0)`
    }

    if (heroTitle && heroSub) {
      const shift = Math.min(scroll * 0.18, 90)
      const fade = Math.max(0.25, 1 - scroll / 700)
      heroTitle.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`
      heroTitle.style.opacity = fade.toFixed(3)
      heroSub.style.transform = `translate3d(0, ${(shift * 0.65).toFixed(1)}px, 0)`
    }
  }

  if (hudDot) {
    hudDot.classList.toggle('scrolling', Boolean(instance.isScrolling))
  }

  if (hudReadout) {
    const bgLabel = bgLayers[sector.bgIndex]?.dataset.bgLabel || '2026 ABU DHABI · PORTRAIT'
    const state = stopped
      ? 'STOPPED'
      : instance.isScrolling
        ? String(instance.isScrolling).toUpperCase()
        : 'IDLE'

    hudReadout.textContent = [
      `SCROLL     ${scroll}`,
      `VELOCITY   ${instance.velocity.toFixed(2)}`,
      `PROGRESS   ${(progress * 100).toFixed(1)}%`,
      `SECTOR     ${sector.name}`,
      `BG FRAME   ${bgLabel}`,
      `STATE      ${state}`,
    ].join('\n')
  }
}

lenis.on('scroll', updateTelemetry)
updateTelemetry(lenis)

if (motionStatus) {
  motionStatus.textContent = lenis.prefersReducedMotion
    ? 'REDUCED MOTION: ACTIVE (1:1 NATIVE TRACKING)'
    : 'REDUCED MOTION: OFF (SMOOTH INTERPOLATION + KEN BURNS ACTIVE)'
}

toggleBtn?.addEventListener('click', () => {
  stopped = !stopped
  if (stopped) {
    lenis.stop()
    toggleBtn.textContent = 'START'
  } else {
    lenis.start()
    toggleBtn.textContent = 'STOP'
  }
  updateTelemetry(lenis)
})

function scrollToTop() {
  lenis.scrollTo(0, { duration: 1.2 })
}

topBtn?.addEventListener('click', scrollToTop)
footerTopBtn?.addEventListener('click', scrollToTop)
