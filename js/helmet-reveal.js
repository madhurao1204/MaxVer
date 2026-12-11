/**
 * WebGL2 3D Optical Glass & Editorial Color-Grade Auto-Cycling Showcase Card
 * (adapted from react-bits-main GlareHover, ReflectiveCard & HoloCard spring physics).
 * Automatically cycles through the 4 photo editions with a silky optical glass cross-dissolve,
 * clean editorial photo grades, swept studio glare beam, and clear facial tone preservation.
 */

const VERTEX_SRC = `#version 300 es
const vec2 corners[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
out vec2 vUv;
void main() {
  vUv = corners[gl_VertexID] * 0.5 + 0.5;
  gl_Position = vec4(corners[gl_VertexID], 0.0, 1.0);
}`;

const CARD_FRAG = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 outColor;

uniform sampler2D uArt;
uniform sampler2D uArtNext;
uniform vec2 uSize;
uniform vec2 uTexSize;
uniform vec2 uFocus;
uniform float uZoom;
uniform vec2 uFaceCenter;
uniform vec2 uFaceRadii;
uniform vec2 uNextTexSize;
uniform vec2 uNextFocus;
uniform float uNextZoom;
uniform vec2 uNextFaceCenter;
uniform vec2 uNextFaceRadii;
uniform float uBlend;
uniform float uAspect;
uniform vec2 uTilt;
uniform vec2 uLight;
uniform int uPreset;
uniform float uFrame;
uniform float uRadius;
uniform vec3 uRimColor;
uniform float uTime;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

vec2 coverUv(vec2 uv, vec2 viewSize, vec2 texSize, vec2 focus, float zoom) {
  float viewAspect = viewSize.x / max(viewSize.y, 1.0);
  float texAspect = texSize.x / max(texSize.y, 1.0);
  vec2 scale = vec2(1.0);
  if (viewAspect > texAspect) {
    scale.y = texAspect / viewAspect;
  } else {
    scale.x = viewAspect / texAspect;
  }
  return (uv - focus) * (scale / zoom) + focus;
}

vec3 sCurve(vec3 c, float strength) {
  return mix(c, c * c * (3.0 - 2.0 * c), strength);
}

float faceMask(vec2 imgUv, vec2 fc, vec2 fr) {
  if (fr.x <= 0.01) return 0.0;
  return 1.0 - smoothstep(0.72, 1.40, length((imgUv - fc) / fr));
}

void main() {
  vec2 uv = vec2(vUv.x, 1.0 - vUv.y);
  vec2 p = vec2(uv.x, uv.y * uAspect);
  vec2 center = vec2(0.5, 0.5 * uAspect);
  vec2 q = abs(p - center) - center + uRadius;
  float outside = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRadius;
  float pixel = 1.0 / max(uSize.x, 1.0);
  float alpha = clamp(0.5 - outside / pixel, 0.0, 1.0);
  if (alpha <= 0.001) {
    outColor = vec4(0.0);
    return;
  }

  vec2 imgUvA = coverUv(uv, uSize, uTexSize, uFocus, uZoom);
  vec2 imgUvB = coverUv(uv, uSize, uNextTexSize, uNextFocus, uNextZoom);

  vec3 artA = pow(texture(uArt, clamp(imgUvA, 0.001, 0.999)).rgb, vec3(2.2));
  vec3 artB = pow(texture(uArtNext, clamp(imgUvB, 0.001, 0.999)).rgb, vec3(2.2));

  // Smooth optical wipe + crossfade across the card
  float wipeCoord = uv.x * 0.65 + uv.y * 0.35;
  float edgePos = mix(-0.35, 1.35, clamp(uBlend, 0.0, 1.0));
  float wipe = 1.0 - smoothstep(edgePos - 0.35, edgePos + 0.08, wipeCoord);
  float mixAmt = mix(uBlend, wipe, 0.45);
  vec3 art = mix(artA, artB, mixAmt);

  // Protect natural facial skin tones & detail on both incoming and outgoing frames
  float faceProtect = mix(
    faceMask(imgUvA, uFaceCenter, uFaceRadii),
    faceMask(imgUvB, uNextFaceCenter, uNextFaceRadii),
    mixAmt
  );

  // 3D directional lighting from mouse / spring tilt
  mat3 rx = mat3(1.0, 0.0, 0.0, 0.0, cos(uTilt.x), sin(uTilt.x), 0.0, -sin(uTilt.x), cos(uTilt.x));
  mat3 ry = mat3(cos(uTilt.y), 0.0, -sin(uTilt.y), 0.0, 1.0, 0.0, sin(uTilt.y), 0.0, cos(uTilt.y));
  mat3 turn = rx * ry;
  vec3 world = turn * vec3(p - center, 0.0);
  vec3 view = normalize(transpose(turn) * (vec3(0.0, 0.0, 2.3) - world));
  vec3 lamp = vec3((uLight - 0.5) * vec2(1.25, 1.25 * uAspect), 0.95);
  vec3 light = normalize(transpose(turn) * (lamp - world));
  vec3 halfway = normalize(light + view);

  float border = 1.0 - smoothstep(uFrame - pixel, uFrame + pixel, -outside);
  float edgeGlowZone = smoothstep(0.32, 0.0, -outside);
  float vig = smoothstep(0.95, 0.25, length((uv - 0.5) * vec2(1.05, 0.92)));

  vec3 graded = art;
  if (uPreset == 0) {
    vec3 shadowCool = mix(vec3(0.01, 0.02, 0.04), vec3(0.0), smoothstep(0.02, 0.35, dot(art, vec3(0.299, 0.587, 0.114))));
    graded = sCurve(art, 0.42) + shadowCool * (1.0 - faceProtect);
    graded *= mix(0.84, 1.04, mix(vig, 1.0, faceProtect));
  } else if (uPreset == 1) {
    float luma = dot(art, vec3(0.2126, 0.7152, 0.0722));
    vec3 coolGrade = mix(vec3(luma * 0.86, luma * 0.98, luma * 1.12), art, 0.45);
    graded = mix(sCurve(coolGrade, 0.38), sCurve(art, 0.25), faceProtect);
    graded *= mix(0.82, 1.02, mix(vig, 1.0, faceProtect));
  } else if (uPreset == 2) {
    float luma = dot(art, vec3(0.2126, 0.7152, 0.0722));
    vec3 mono = vec3(pow(clamp(luma, 0.0, 1.0), 1.15) * 0.92);
    graded = mix(mono, sCurve(art, 0.22), clamp(faceProtect * 1.15 + 0.12, 0.0, 1.0));
    graded *= mix(0.76, 1.03, mix(vig, 1.0, faceProtect));
  } else {
    vec3 warmTone = vec3(art.r * 1.12, art.g * 1.03, art.b * 0.86);
    graded = mix(sCurve(warmTone, 0.35), sCurve(art, 0.22), faceProtect);
    graded *= mix(0.82, 1.04, mix(vig, 1.0, faceProtect));
  }

  // Swept studio glare beam + subtle transition shimmer
  vec2 beamDir = normalize(vec2(0.78, -0.62));
  float beamCoord = dot(uv - uLight, beamDir);
  float sweepBeam = exp(-beamCoord * beamCoord * 22.0) * 0.16;
  float transSheen = exp(-pow(wipeCoord - edgePos, 2.0) * 45.0) * sin(clamp(uBlend, 0.0, 1.0) * 3.14159) * 0.14;
  float softSpec = pow(max(halfway.z, 0.0), 14.0) * 0.08 + pow(max(halfway.z, 0.0), 64.0) * 0.14;
  float glassFactor = 1.0 - faceProtect * 0.85;

  vec3 col = graded;
  col += uRimColor * edgeGlowZone * (0.025 + 0.045 * pow(max(halfway.z, 0.0), 4.0)) * (1.0 - faceProtect);
  col += vec3(0.96, 0.99, 1.0) * (sweepBeam + softSpec + transSheen) * glassFactor;

  float grain = (hash(uv * uSize + fract(uTime * 17.0)) - 0.5) * 0.018 * (1.0 - faceProtect * 0.7);
  col += grain;

  float rimCatch = 0.26 + 0.74 * pow(max(dot(normalize(vec3((uv - 0.5) * 1.6, 0.65)), light), 0.0), 5.0);
  col = mix(col, uRimColor * rimCatch, border * 0.92);

  col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
  outColor = vec4(col * alpha, alpha);
}`;

const FILTER_PRESETS = [
  { id: 0, name: 'ANAMORPHIC CHROME', rimColor: [0.82, 1.0, 0.08] },
  { id: 1, name: 'TITANIUM CYAN', rimColor: [0.22, 0.90, 1.0] },
  { id: 2, name: 'CARBON NOIR SELECT', rimColor: [0.85, 1.0, 0.14] },
  { id: 3, name: 'CHAMPION GOLD', rimColor: [1.0, 0.74, 0.22] },
];

export const HERO_SCENES = [
  {
    id: 'sp-podium',
    tag: '01 / SILVERSTONE PODIUM TROPHY',
    label: '01 / PODIUM TROPHY',
    src: './assets/sp-podium-2026.jpg',
    focus: [0.46, 0.45],
    zoom: 1.12,
    faceCenter: [0.54, 0.56],
    faceRadii: [0.13, 0.16],
  },
  {
    id: 'ad-trophy',
    tag: '02 / ABU DHABI STAIRWELL TROPHY',
    label: '02 / ABU DHABI TROPHY',
    src: './assets/ad-trophy-2026.jpg',
    focus: [0.48, 0.36],
    zoom: 1.28,
    faceCenter: [0.49, 0.31],
    faceRadii: [0.09, 0.12],
  },
  {
    id: 'cockpit-helmet',
    tag: '03 / RB22 #03 HELMET COCKPIT',
    label: '03 / #03 HELMET',
    src: './assets/ad-portrait-2026.jpg',
    focus: [0.56, 0.47],
    zoom: 1.12,
    faceCenter: [0.5, 0.5],
    faceRadii: [0.0, 0.0],
  },
  {
    id: 'paddock-portrait',
    tag: '04 / PADDOCK CAP PORTRAIT',
    label: '04 / PADDOCK PORTRAIT',
    src: './assets/lv-helmet-2026.jpg',
    focus: [0.44, 0.45],
    zoom: 1.09,
    faceCenter: [0.43, 0.46],
    faceRadii: [0.20, 0.24],
  },
];

const AUTO_SWITCH_MS = 2800;
const TRANSITION_SEC = 0.75;

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = async () => {
      try { if (img.decode) await img.decode(); } catch {}
      resolve(img);
    };
    img.onerror = reject;
    img.src = src;
  });
}

function compileShader(gl, type, src) {
  const sh = gl.createShader(type);
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    const err = gl.getShaderInfoLog(sh);
    gl.deleteShader(sh);
    throw new Error(err || 'Card shader compile error');
  }
  return sh;
}

/**
 * Mounts the auto-cycling 3D Optical Photo-Grade Showcase Card inside the right hero box.
 */
export async function initHelmetReveal({
  stageEl,
  canvasEl,
  scenes = HERO_SCENES,
  onModeChange,
  onSceneChange,
  prefersReducedMotion = false,
}) {
  if (!stageEl || !canvasEl) return null;

  const state = {
    currIdx: 0,
    nextIdx: 0,
    transitioning: false,
    blend: 0,
    lastSwitchAt: performance.now(),
    presetIdx: 0,
    hovering: false,
    px: 0.5,
    py: 0.5,
    tiltX: 0,
    tiltY: 0,
    velX: 0,
    velY: 0,
    lightX: 0.5,
    lightY: 0.42,
    lightVx: 0,
    lightVy: 0,
    idlePhase: 0,
    width: 1,
    height: 1,
    dpr: 1,
  };

  const rotorEl = stageEl.querySelector('#hero-card-rotor') || stageEl;
  const deckBtns = Array.from(stageEl.querySelectorAll('[data-card-idx]'));

  const resize = () => {
    const rect = canvasEl.getBoundingClientRect();
    state.dpr = Math.min(window.devicePixelRatio || 1, 2);
    state.width = Math.max(1, Math.round(rect.width));
    state.height = Math.max(1, Math.round(rect.height));
    canvasEl.width = Math.round(state.width * state.dpr);
    canvasEl.height = Math.round(state.height * state.dpr);
  };
  resize();
  new ResizeObserver(resize).observe(stageEl);

  const onPointer = (e) => {
    const rect = stageEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    state.px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    state.py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    state.hovering = true;
  };
  stageEl.addEventListener('pointerenter', onPointer);
  stageEl.addEventListener('pointermove', onPointer);
  stageEl.addEventListener('pointerleave', () => {
    state.hovering = false;
  });

  const gl = canvasEl.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true });

  const makeTextureFromImage = (img) => {
    if (!gl || !img) return null;
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.generateMipmap(gl.TEXTURE_2D);
    return t;
  };

  let prog = null;
  let u = {};
  let vao = null;

  if (gl) {
    prog = gl.createProgram();
    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, CARD_FRAG);
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);

    const names = [
      'uArt', 'uArtNext', 'uSize',
      'uTexSize', 'uFocus', 'uZoom', 'uFaceCenter', 'uFaceRadii',
      'uNextTexSize', 'uNextFocus', 'uNextZoom', 'uNextFaceCenter', 'uNextFaceRadii',
      'uBlend', 'uAspect', 'uTilt', 'uLight', 'uPreset', 'uFrame', 'uRadius', 'uRimColor', 'uTime',
    ];
    names.forEach((n) => { u[n] = gl.getUniformLocation(prog, n); });
    vao = gl.createVertexArray();
  }

  const loaded = [];
  const firstImg = await loadImage(scenes[0].src);
  loaded.push({ ...scenes[0], img: firstImg, tex: makeTextureFromImage(firstImg) });
  state.lastSwitchAt = performance.now();

  // Load remaining scenes sequentially in background so Scene 2 is ready immediately
  (async () => {
    for (const sc of scenes.slice(1)) {
      try {
        const img = await loadImage(sc.src);
        loaded.push({ ...sc, img, tex: makeTextureFromImage(img) });
      } catch (err) {
        console.warn('[Card] Skipped extra scene:', sc.src, err);
      }
    }
  })();

  const syncDeckUi = (activeIdx) => {
    const sc = loaded[activeIdx] || scenes[0];
    deckBtns.forEach((btn, idx) => btn.classList.toggle('is-active', idx === activeIdx));
    onSceneChange?.(sc);
  };

  const transitionTo = (targetIdx) => {
    if (loaded.length < 2) return loaded[0];
    const resolved = ((targetIdx % loaded.length) + loaded.length) % loaded.length;
    if (state.transitioning) {
      state.currIdx = state.nextIdx;
    }
    if (resolved === state.currIdx) {
      state.lastSwitchAt = performance.now();
      return loaded[resolved];
    }
    state.nextIdx = resolved;
    state.transitioning = true;
    state.blend = 0;
    state.lastSwitchAt = performance.now();
    syncDeckUi(resolved);
    return loaded[resolved];
  };

  syncDeckUi(0);
  onModeChange?.(FILTER_PRESETS[state.presetIdx]);

  // Keep auto-cycle responsive even if rAF cadence fluctuates
  const autoTimer = setInterval(() => {
    if (document.hidden) return;
    if (!state.transitioning && loaded.length > 1 && performance.now() - state.lastSwitchAt >= AUTO_SWITCH_MS) {
      transitionTo(state.currIdx + 1);
    }
  }, 250);
  window.addEventListener('beforeunload', () => clearInterval(autoTimer), { once: true });

  deckBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.cardIdx);
      if (Number.isFinite(idx) && idx < loaded.length) transitionTo(idx);
    });
  });

  let prevMs = performance.now();

  return {
    toggleLock() {
      state.presetIdx = (state.presetIdx + 1) % FILTER_PRESETS.length;
      const preset = FILTER_PRESETS[state.presetIdx];
      onModeChange?.(preset);
      return preset;
    },
    nextScene() {
      const base = state.transitioning ? state.nextIdx : state.currIdx;
      return transitionTo(base + 1);
    },
    step(timeMs) {
      const dt = Math.min(0.033, Math.max(0.008, (timeMs - prevMs) * 0.001));
      prevMs = timeMs;

      // Auto-advance to the next photo smoothly
      if (!state.transitioning && loaded.length > 1 && timeMs - state.lastSwitchAt >= AUTO_SWITCH_MS) {
        transitionTo(state.currIdx + 1);
      }

      if (state.transitioning) {
        const stepSpeed = prefersReducedMotion ? 1 : dt / TRANSITION_SEC;
        state.blend = Math.min(1, state.blend + stepSpeed);
        if (state.blend >= 1) {
          state.currIdx = state.nextIdx;
          state.transitioning = false;
          state.blend = 0;
          state.lastSwitchAt = timeMs;
        }
      }

      const scA = loaded[state.currIdx] || loaded[0];
      const scB = (state.transitioning ? loaded[state.nextIdx] : scA) || scA;
      const preset = FILTER_PRESETS[state.presetIdx];

      let targetTiltX = 0;
      let targetTiltY = 0;
      let targetLightX = 0.5;
      let targetLightY = 0.42;

      if (state.hovering) {
        const nx = (state.px - 0.5) * 2;
        const ny = (state.py - 0.5) * 2;
        const maxDeg = 10 * (Math.PI / 180);
        targetTiltX = -ny * maxDeg;
        targetTiltY = nx * maxDeg;
        targetLightX = state.px;
        targetLightY = state.py;
      } else if (!prefersReducedMotion) {
        state.idlePhase += dt * 1.1;
        const maxIdle = 3.8 * (Math.PI / 180);
        targetTiltX = Math.sin(state.idlePhase * 0.85) * maxIdle;
        targetTiltY = Math.cos(state.idlePhase * 0.68) * maxIdle;
        targetLightX = 0.5 + Math.cos(state.idlePhase * 0.82) * 0.36;
        targetLightY = 0.44 + Math.sin(state.idlePhase * 1.05) * 0.28;
      }

      const stiffness = 140;
      const damping = 18;
      state.velX += ((targetTiltX - state.tiltX) * stiffness - state.velX * damping) * dt;
      state.velY += ((targetTiltY - state.tiltY) * stiffness - state.velY * damping) * dt;
      state.tiltX += state.velX * dt;
      state.tiltY += state.velY * dt;

      state.lightVx += ((targetLightX - state.lightX) * stiffness - state.lightVx * damping) * dt;
      state.lightVy += ((targetLightY - state.lightY) * stiffness - state.lightVy * damping) * dt;
      state.lightX += state.lightVx * dt;
      state.lightY += state.lightVy * dt;

      if (rotorEl && rotorEl !== stageEl && !prefersReducedMotion) {
        const degX = (state.tiltX * 180) / Math.PI;
        const degY = (state.tiltY * 180) / Math.PI;
        const scale = state.hovering ? 1.025 : 1.0;
        rotorEl.style.transform = `perspective(1100px) rotateX(${degX.toFixed(2)}deg) rotateY(${degY.toFixed(2)}deg) scale(${scale})`;
      }

      if (!gl || !prog || !scA?.tex || !scB?.tex) return;
      const easedBlend = state.transitioning
        ? state.blend * state.blend * (3 - 2 * state.blend)
        : 0;

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvasEl.width, canvasEl.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.useProgram(prog);
      gl.bindVertexArray(vao);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, scA.tex);
      gl.uniform1i(u.uArt, 0);

      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, scB.tex);
      gl.uniform1i(u.uArtNext, 1);

      gl.uniform2f(u.uSize, canvasEl.width, canvasEl.height);

      gl.uniform2f(u.uTexSize, scA.img.naturalWidth || 935, scA.img.naturalHeight || 623);
      gl.uniform2f(u.uFocus, scA.focus[0], scA.focus[1]);
      gl.uniform1f(u.uZoom, scA.zoom);
      gl.uniform2f(u.uFaceCenter, scA.faceCenter[0], scA.faceCenter[1]);
      gl.uniform2f(u.uFaceRadii, scA.faceRadii[0], scA.faceRadii[1]);

      gl.uniform2f(u.uNextTexSize, scB.img.naturalWidth || 935, scB.img.naturalHeight || 623);
      gl.uniform2f(u.uNextFocus, scB.focus[0], scB.focus[1]);
      gl.uniform1f(u.uNextZoom, scB.zoom);
      gl.uniform2f(u.uNextFaceCenter, scB.faceCenter[0], scB.faceCenter[1]);
      gl.uniform2f(u.uNextFaceRadii, scB.faceRadii[0], scB.faceRadii[1]);

      gl.uniform1f(u.uBlend, easedBlend);
      gl.uniform1f(u.uAspect, canvasEl.height / Math.max(canvasEl.width, 1));
      gl.uniform2f(u.uTilt, state.tiltX, state.tiltY);
      gl.uniform2f(u.uLight, state.lightX, state.lightY);
      gl.uniform1i(u.uPreset, preset.id);
      gl.uniform1f(u.uFrame, 0.016);
      gl.uniform1f(u.uRadius, 0.042);
      gl.uniform3f(u.uRimColor, preset.rimColor[0], preset.rimColor[1], preset.rimColor[2]);
      gl.uniform1f(u.uTime, timeMs * 0.001);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
