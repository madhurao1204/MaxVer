/**
 * F1 Circuit Telemetry & Scroll-Driven Track Animations for Max Verstappen (#03).
 * Renders both the floating pitwall scroll-synced minimap and the full interactive
 * 5-circuit animated racing line simulator (Zandvoort, Spa, Interlagos, Suzuka, Yas Marina).
 */

export const CIRCUITS = [
  {
    id: 'zandvoort',
    name: 'CIRCUIT ZANDVOORT',
    country: 'NETHERLANDS · HOME GP',
    length: '4.259 KM',
    laps: '72 LAPS',
    record: '1:11.097',
    highlights: ['TARZANBOCHT T1', 'HUGENHOLTZ BANKING', 'SCHEIVLAK', 'LUYENDYK 18° BANK'],
    // Closed stylized loop in 0..500 x 0..300 viewBox
    points: [
      [110, 232], [280, 235], [392, 224], [434, 186], [408, 134],
      [350, 144], [326, 108], [378, 66], [320, 44], [244, 70],
      [216, 128], [164, 118], [116, 62], [68, 92], [74, 178],
    ],
    drsZones: [[0.0, 0.2], [0.84, 0.98]],
    brakingZones: [0.22, 0.44, 0.72],
    corners: [
      { t: 0.23, name: 'TARZANBOCHT', speed: '98 KM/H', gear: 2 },
      { t: 0.46, name: 'HUGENHOLTZ', speed: '126 KM/H', gear: 3 },
      { t: 0.66, name: 'SCHEIVLAK', speed: '234 KM/H', gear: 6 },
      { t: 0.91, name: 'LUYENDYK BANK', speed: '312 KM/H', gear: 8 },
    ],
  },
  {
    id: 'spa',
    name: 'SPA-FRANCORCHAMPS',
    country: 'BELGIUM · BIRTHPLACE GP',
    length: '7.004 KM',
    laps: '44 LAPS',
    record: '1:44.701',
    highlights: ['LA SOURCE', 'EAU ROUGE / RAIDILLON', 'KEMMEL STRAIGHT', 'POUHON', 'BLANCHIMONT'],
    points: [
      [88, 224], [148, 242], [186, 228], [218, 174], [304, 102],
      [396, 60], [434, 86], [398, 126], [340, 124], [310, 166],
      [266, 206], [198, 176], [150, 198], [108, 196],
    ],
    drsZones: [[0.20, 0.36], [0.86, 0.98]],
    brakingZones: [0.06, 0.40, 0.78],
    corners: [
      { t: 0.08, name: 'LA SOURCE', speed: '68 KM/H', gear: 1 },
      { t: 0.22, name: 'EAU ROUGE', speed: '308 KM/H', gear: 8 },
      { t: 0.56, name: 'POUHON', speed: '245 KM/H', gear: 6 },
      { t: 0.88, name: 'BLANCHIMONT', speed: '321 KM/H', gear: 8 },
    ],
  },
  {
    id: 'interlagos',
    name: 'AUTÓDROMO INTERLAGOS',
    country: 'BRAZIL · 2024 P17→P1',
    length: '4.309 KM',
    laps: '71 LAPS',
    record: '1:10.540',
    highlights: ['SENNA S', 'CURVA DO SOL', 'FERRADURA', 'JUNÇÃO'],
    points: [
      [108, 234], [268, 238], [398, 216], [422, 166], [344, 152],
      [288, 114], [354, 72], [308, 44], [202, 74], [182, 134],
      [118, 116], [76, 146], [80, 198],
    ],
    drsZones: [[0.0, 0.18], [0.28, 0.42]],
    brakingZones: [0.21, 0.56, 0.84],
    corners: [
      { t: 0.22, name: 'SENNA S', speed: '112 KM/H', gear: 3 },
      { t: 0.48, name: 'FERRADURA', speed: '142 KM/H', gear: 4 },
      { t: 0.74, name: 'BICO DE PATO', speed: '88 KM/H', gear: 2 },
      { t: 0.90, name: 'SUBIDA DOS BOXES', speed: '326 KM/H', gear: 8 },
    ],
  },
  {
    id: 'suzuka',
    name: 'SUZUKA CIRCUIT',
    country: 'JAPAN · 2022 TITLE CLINCHER',
    length: '5.807 KM',
    laps: '53 LAPS',
    record: '1:30.983',
    highlights: ['FIRST CURVE', 'THE ESSES', 'DEGNER 1–2', 'SPOON', '130R'],
    points: [
      [88, 214], [234, 212], [336, 196], [398, 224], [434, 182],
      [388, 134], [330, 148], [282, 102], [230, 62], [154, 52],
      [104, 88], [156, 126], [220, 132], [148, 166], [84, 178],
    ],
    drsZones: [[0.0, 0.16]],
    brakingZones: [0.2, 0.52, 0.86],
    corners: [
      { t: 0.22, name: 'ESSES', speed: '218 KM/H', gear: 5 },
      { t: 0.48, name: 'HAIRPIN', speed: '72 KM/H', gear: 1 },
      { t: 0.68, name: 'SPOON CURVE', speed: '164 KM/H', gear: 4 },
      { t: 0.82, name: '130R', speed: '314 KM/H', gear: 8 },
    ],
  },
  {
    id: 'yasmarina',
    name: 'YAS MARINA CIRCUIT',
    country: 'ABU DHABI · 2021 CROWN',
    length: '5.281 KM',
    laps: '58 LAPS',
    record: '1:26.103',
    highlights: ['TURN 1', 'TURN 5 HAIRPIN', 'LONG BACK STRAIGHT', 'MARSA HOTEL'],
    points: [
      [88, 226], [236, 226], [282, 198], [272, 152], [358, 136],
      [426, 98], [404, 56], [308, 62], [218, 92], [134, 82],
      [90, 126], [122, 164], [84, 190],
    ],
    drsZones: [[0.36, 0.52], [0.62, 0.78]],
    brakingZones: [0.18, 0.54, 0.82],
    corners: [
      { t: 0.22, name: 'TURN 5 HAIRPIN', speed: '84 KM/H', gear: 2 },
      { t: 0.45, name: 'BACK STRAIGHT', speed: '334 KM/H', gear: 8 },
      { t: 0.74, name: 'HOTEL SECTION', speed: '138 KM/H', gear: 3 },
      { t: 0.94, name: 'FINAL CORNER', speed: '196 KM/H', gear: 5 },
    ],
  },
];

/** Catmull-Rom closed spline sampler for smooth F1 racing lines. */
function sampleClosedSpline(pts, steps = 280) {
  const n = pts.length;
  const out = [];
  for (let i = 0; i < steps; i++) {
    const u = (i / steps) * n;
    const seg = Math.floor(u) % n;
    const t = u - Math.floor(u);
    const p0 = pts[(seg - 1 + n) % n];
    const p1 = pts[seg];
    const p2 = pts[(seg + 1) % n];
    const p3 = pts[(seg + 2) % n];
    const t2 = t * t;
    const t3 = t2 * t;
    const x =
      0.5 *
      (2 * p1[0] +
        (-p0[0] + p2[0]) * t +
        (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
        (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
    const y =
      0.5 *
      (2 * p1[1] +
        (-p0[1] + p2[1]) * t +
        (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
        (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
    out.push([x, y]);
  }
  return out;
}

function pointAtProgress(samples, progress) {
  const n = samples.length;
  const wrapped = ((progress % 1) + 1) % 1;
  const idx = wrapped * n;
  const i0 = Math.floor(idx) % n;
  const i1 = (i0 + 1) % n;
  const frac = idx - Math.floor(idx);
  const a = samples[i0];
  const b = samples[i1];
  return [a[0] + (b[0] - a[0]) * frac, a[1] + (b[1] - a[1]) * frac];
}

function computeTelemetryAt(circuit, progress) {
  const wrapped = ((progress % 1) + 1) % 1;
  let speed = 262 + Math.sin(wrapped * Math.PI * 6) * 48;
  let drs = false;
  for (const [a, b] of circuit.drsZones) {
    if (wrapped >= a && wrapped <= b) {
      speed = 328 + Math.sin(wrapped * 40) * 8;
      drs = true;
    }
  }
  for (const bz of circuit.brakingZones) {
    const dist = Math.min(Math.abs(wrapped - bz), 1 - Math.abs(wrapped - bz));
    if (dist < 0.055) {
      const k = 1 - dist / 0.055;
      speed = Math.max(74, speed - k * 195);
    }
  }
  const s = Math.round(speed);
  const gear = s > 305 ? 8 : s > 268 ? 7 : s > 225 ? 6 : s > 185 ? 5 : s > 145 ? 4 : s > 110 ? 3 : s > 82 ? 2 : 1;
  const sector = wrapped < 0.333 ? 'S1' : wrapped < 0.666 ? 'S2' : 'S3';
  return { speed: s, gear, sector, drs };
}

/**
 * Scroll-driven Pitwall Minimap HUD (Car #03 races around Zandvoort as you scroll).
 */
export function initPitwallMinimap({ svgEl, readoutEl }) {
  if (!svgEl) return null;
  const circuit = CIRCUITS[0];
  const samples = sampleClosedSpline(circuit.points, 240);

  const pathStr = samples.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ') + ' Z';
  const trackBg = svgEl.querySelector('[data-map-bg]');
  const trackProg = svgEl.querySelector('[data-map-prog]');
  const carDot = svgEl.querySelector('[data-map-car]');
  const carHalo = svgEl.querySelector('[data-map-halo]');

  if (trackBg) trackBg.setAttribute('d', pathStr);
  if (trackProg) {
    trackProg.setAttribute('d', pathStr);
    const len = trackProg.getTotalLength?.() || 1200;
    trackProg.style.strokeDasharray = `${len}`;
    trackProg.style.strokeDashoffset = `${len}`;
    trackProg.dataset.len = String(len);
  }

  return {
    update(progress, velocity) {
      const p = Math.max(0, Math.min(1, progress));
      const [x, y] = pointAtProgress(samples, p);
      if (carDot) {
        carDot.setAttribute('cx', x.toFixed(1));
        carDot.setAttribute('cy', y.toFixed(1));
      }
      if (carHalo) {
        carHalo.setAttribute('cx', x.toFixed(1));
        carHalo.setAttribute('cy', y.toFixed(1));
      }
      if (trackProg) {
        const len = Number(trackProg.dataset.len || 1200);
        trackProg.style.strokeDashoffset = `${(len * (1 - p)).toFixed(1)}`;
      }
      if (readoutEl) {
        const tel = computeTelemetryAt(circuit, p);
        const boost = Math.min(28, Math.round(Math.abs(velocity) * 2.4));
        readoutEl.textContent = `${tel.sector} · ${tel.speed + boost} KM/H · G${tel.gear}${tel.drs ? ' · DRS' : ''}`;
      }
    },
  };
}

/**
 * Interactive 5-Circuit F1 Telemetry Canvas Simulator.
 */
export function initCircuitLab({
  canvasEl,
  buttonsEl,
  titleEl,
  metaEl,
  telemetryEl,
  cornersEl,
  prefersReducedMotion = false,
}) {
  if (!canvasEl) return null;
  const ctx = canvasEl.getContext('2d');
  if (!ctx) return null;

  let activeIdx = 0;
  let lapProgress = 0;
  let samples = sampleClosedSpline(CIRCUITS[0].points, 360);
  let width = 800;
  let height = 460;
  let dpr = 1;

  const syncLabels = () => {
    const c = CIRCUITS[activeIdx];
    if (titleEl) titleEl.textContent = c.name;
    if (metaEl) metaEl.textContent = `${c.country} // ${c.length} · ${c.laps} · LAP RECORD ${c.record}`;
    if (cornersEl) {
      cornersEl.innerHTML = c.corners
        .map(
          (cn) => `
          <div class="corner-chip">
            <span class="corner-name">${cn.name}</span>
            <span class="corner-stat">${cn.speed} · G${cn.gear}</span>
          </div>`
        )
        .join('');
    }
    if (buttonsEl) {
      Array.from(buttonsEl.querySelectorAll('button')).forEach((btn, idx) => {
        btn.classList.toggle('is-active', idx === activeIdx);
      });
    }
  };

  if (buttonsEl) {
    buttonsEl.innerHTML = CIRCUITS.map(
      (c, i) => `<button type="button" class="circuit-btn ${i === 0 ? 'is-active' : ''}" data-circuit-idx="${i}" data-cursor="TRACK">${c.id.toUpperCase()}</button>`
    ).join('');
    buttonsEl.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-circuit-idx]');
      if (!btn) return;
      activeIdx = Number(btn.dataset.circuitIdx) || 0;
      samples = sampleClosedSpline(CIRCUITS[activeIdx].points, 360);
      lapProgress = 0;
      syncLabels();
    });
  }

  const resize = () => {
    const rect = canvasEl.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(300, rect.width);
    height = Math.max(240, rect.height);
    canvasEl.width = Math.round(width * dpr);
    canvasEl.height = Math.round(height * dpr);
  };

  resize();
  new ResizeObserver(resize).observe(canvasEl);
  syncLabels();

  const project = (pt) => {
    const padX = width * 0.08;
    const padY = height * 0.1;
    const sx = (width - padX * 2) / 500;
    const sy = (height - padY * 2) / 300;
    const scale = Math.min(sx, sy);
    const ox = (width - 500 * scale) * 0.5;
    const oy = (height - 300 * scale) * 0.5;
    return [ox + pt[0] * scale, oy + pt[1] * scale];
  };

  return {
    step(dtMs) {
      const circuit = CIRCUITS[activeIdx];
      if (!prefersReducedMotion) {
        lapProgress = (lapProgress + dtMs * 0.00014) % 1;
      } else {
        lapProgress = 0.24;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // Subtle telemetry dot-matrix + radar rings (React Bits DotGrid / Radar style)
      ctx.fillStyle = 'rgba(255, 255, 255, 0.09)';
      for (let x = 24; x < width; x += 36) {
        for (let y = 24; y < height; y += 36) {
          ctx.fillRect(x, y, 1.5, 1.5);
        }
      }
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
      ctx.lineWidth = 1;
      [0.24, 0.42, 0.6].forEach((r) => {
        ctx.beginPath();
        ctx.arc(width * 0.5, height * 0.5, Math.min(width, height) * r, 0, Math.PI * 2);
        ctx.stroke();
      });

      // Outer asphalt track ribbon
      ctx.beginPath();
      samples.forEach((pt, idx) => {
        const [px, py] = project(pt);
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.closePath();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
      ctx.lineWidth = 14;
      ctx.lineJoin = 'round';
      ctx.stroke();

      // Inner racing line
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // DRS neon volt segments
      circuit.drsZones.forEach(([start, end]) => {
        ctx.beginPath();
        const count = 40;
        for (let i = 0; i <= count; i++) {
          const t = start + ((end - start) * i) / count;
          const [px, py] = project(pointAtProgress(samples, t));
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = '#D2FF00';
        ctx.lineWidth = 4;
        ctx.stroke();
      });

      // Glowing trailing telemetry wake behind Car #03
      const trailSteps = 44;
      for (let i = 0; i < trailSteps; i++) {
        const t0 = lapProgress - (i / trailSteps) * 0.16;
        const t1 = lapProgress - ((i + 1) / trailSteps) * 0.16;
        const [x0, y0] = project(pointAtProgress(samples, t0));
        const [x1, y1] = project(pointAtProgress(samples, t1));
        const alpha = (1 - i / trailSteps) * 0.92;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.strokeStyle = `rgba(255, 42, 0, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 5 * (1 - i / trailSteps) + 1.5;
        ctx.lineCap = 'round';
        ctx.stroke();
      }

      // Braking zone beacons
      circuit.brakingZones.forEach((bz) => {
        const [bx, by] = project(pointAtProgress(samples, bz));
        ctx.beginPath();
        ctx.arc(bx, by, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#FF2A00';
        ctx.fill();
      });

      // Car #03 live dot + halo
      const [cx, cy] = project(pointAtProgress(samples, lapProgress));
      const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, 26);
      grad.addColorStop(0, 'rgba(210, 255, 0, 0.95)');
      grad.addColorStop(0.45, 'rgba(255, 42, 0, 0.45)');
      grad.addColorStop(1, 'rgba(255, 42, 0, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, 26, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(cx, cy, 6.5, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#FF2A00';
      ctx.stroke();

      // Car tag
      ctx.font = '700 11px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
      ctx.fillStyle = '#D2FF00';
      ctx.fillText('VER #03', cx + 14, cy - 10);

      if (telemetryEl) {
        const tel = computeTelemetryAt(circuit, lapProgress);
        telemetryEl.textContent = `SECTOR ${tel.sector}  ·  SPEED ${tel.speed} KM/H  ·  GEAR ${tel.gear}  ·  ${tel.drs ? 'DRS OPEN' : 'FULL DOWNFORCE'}`;
      }
    },
  };
}
