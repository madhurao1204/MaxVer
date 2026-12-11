/**
 * WebGL2 ping-pong fluid blob mask revealing Max's helmet underneath his portrait,
 * adapted from React Bits HalftoneReveal FBO trail + OFF+BRAND liquid cursor mask.
 * Falls back cleanly to a 2D canvas radial blob trail if WebGL2 is unavailable.
 */

const VERTEX_SRC = `#version 300 es
in vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const MASK_FRAG_SRC = `#version 300 es
precision highp float;
uniform sampler2D uPrev;
uniform vec2 uTexSize;
uniform vec2 uView;
uniform vec2 uFrom;
uniform vec2 uTo;
uniform float uRadius;
uniform float uFade;
uniform float uStrength;
uniform float uTime;
out vec4 outColor;

float segDist(vec2 p, vec2 a, vec2 b) {
  vec2 ab = b - a;
  float h = clamp(dot(p - a, ab) / max(dot(ab, ab), 0.0001), 0.0, 1.0);
  return length(p - a - ab * h);
}

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

void main() {
  vec2 uv = gl_FragCoord.xy / uTexSize;
  vec2 p = vec2(uv.x, 1.0 - uv.y) * uView;

  // Gentle outward fluid diffusion + organic advection
  vec2 px = 1.0 / uTexSize;
  float c = texture(uPrev, uv).r;
  float n1 = texture(uPrev, uv + vec2(px.x, 0.0)).r;
  float n2 = texture(uPrev, uv - vec2(px.x, 0.0)).r;
  float n3 = texture(uPrev, uv + vec2(0.0, px.y)).r;
  float n4 = texture(uPrev, uv - vec2(0.0, px.y)).r;
  float blurred = c * 0.68 + (n1 + n2 + n3 + n4) * 0.08;
  float trail = max(blurred - uFade, 0.0);

  // Organic wobble along the brush edge so the reveal feels truly liquid
  float wobble = (noise(p * 0.018 + vec2(uTime * 0.7, -uTime * 0.5)) - 0.5) * uRadius * 0.42;
  float dist = segDist(p, uFrom, uTo) + wobble;
  float band = max(uRadius * 0.55, 8.0);
  float brush = clamp((uRadius - dist) / band, 0.0, 1.0);
  brush = brush * brush * (3.0 - 2.0 * brush);

  outColor = vec4(clamp(max(trail, brush * uStrength), 0.0, 1.0), 0.0, 0.0, 1.0);
}`;

const VIEW_FRAG_SRC = `#version 300 es
precision highp float;
uniform sampler2D uFace;
uniform sampler2D uHelmet;
uniform sampler2D uMask;
uniform vec2 uView;
uniform vec2 uFaceRes;
uniform vec2 uHelmetRes;
uniform float uTime;
uniform float uLockMix;
uniform vec2 uPointerNorm;
out vec4 outColor;

vec2 coverUv(vec2 uv, vec2 viewSize, vec2 texSize, vec2 focus) {
  float viewAspect = viewSize.x / max(viewSize.y, 1.0);
  float texAspect = texSize.x / max(texSize.y, 1.0);
  vec2 scale = vec2(1.0);
  if (viewAspect > texAspect) {
    scale.y = texAspect / viewAspect;
  } else {
    scale.x = viewAspect / texAspect;
  }
  return (uv - focus) * scale + focus;
}

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

void main() {
  vec2 uv = vec2(gl_FragCoord.x / uView.x, 1.0 - gl_FragCoord.y / uView.y);
  vec2 maskUv = vec2(uv.x, 1.0 - uv.y);

  // Sample liquid trail and add subtle ambient organic breathing pulse
  float rawMask = texture(uMask, maskUv).r;
  float ambientField = noise(uv * 5.0 + vec2(uTime * 0.25, -uTime * 0.18));
  float liquid = clamp(rawMask + (ambientField - 0.5) * 0.14 * step(0.02, rawMask), 0.0, 1.0);

  // Thresholded liquid metaball cut with crisp molten edge
  float reveal = smoothstep(0.24, 0.52, max(liquid, uLockMix));
  float rim = smoothstep(0.18, 0.34, liquid) * (1.0 - smoothstep(0.38, 0.58, liquid));
  rim *= (1.0 - uLockMix);

  // Subtle parallax depth shift between portrait & helmet
  vec2 parallax = (uPointerNorm - 0.5) * 0.018;
  vec2 faceUv = coverUv(uv + parallax * 0.6, uView, uFaceRes, vec2(0.48, 0.28));
  vec2 helmetUv = coverUv(uv - parallax * 1.1, uView, uHelmetRes, vec2(0.54, 0.48));

  // Chromatic aberration shimmer right along the liquid rim
  vec2 aberr = vec2(0.0055, 0.002) * rim;
  vec3 faceCol = texture(uFace, clamp(faceUv, 0.001, 0.999)).rgb;
  float hr = texture(uHelmet, clamp(helmetUv + aberr, 0.001, 0.999)).r;
  float hg = texture(uHelmet, clamp(helmetUv, 0.001, 0.999)).g;
  float hb = texture(uHelmet, clamp(helmetUv - aberr, 0.001, 0.999)).b;
  vec3 helmetCol = vec3(hr, hg, hb);

  vec3 col = mix(faceCol, helmetCol, reveal);

  // Electric Papaya-Crimson -> Hyper Volt boundary energy (signature F1 glow)
  vec3 rimColor = mix(vec3(1.0, 0.16, 0.0), vec3(0.82, 1.0, 0.0), 0.45 + 0.45 * sin(uTime * 2.2 + uv.x * 6.0));
  col += rimColor * rim * 0.65;

  // Subtle topographic grid shimmer inside helmet reveal
  float scan = sin(gl_FragCoord.y * 0.35 + uTime * 3.0) * 0.015 * reveal;
  col += scan;

  outColor = vec4(col, 1.0);
}`;

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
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
    throw new Error(err || 'Shader compile failed');
  }
  return sh;
}

function createProgram(gl, vSrc, fSrc) {
  const prog = gl.createProgram();
  const vs = compileShader(gl, gl.VERTEX_SHADER, vSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fSrc);
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(prog) || 'Program link failed');
  }
  return prog;
}

function createTarget(gl, w, h) {
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);

  const fbo = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  gl.clearColor(0, 0, 0, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);
  return { tex, fbo, w, h };
}

function createImageTexture(gl, img) {
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  gl.generateMipmap(gl.TEXTURE_2D);
  return tex;
}

/**
 * Mounts the interactive Face-to-Helmet fluid blob reveal on `stageEl`.
 * Returns a controller with `step(timeMs)`, `toggleLock()`, and `setMode(mode)`.
 */
export async function initHelmetReveal({
  stageEl,
  canvasEl,
  faceSrc,
  helmetSrc,
  onModeChange,
  prefersReducedMotion = false,
}) {
  if (!stageEl || !canvasEl) return null;

  const [faceImg, helmetImg] = await Promise.all([loadImage(faceSrc), loadImage(helmetSrc)]);
  const gl = canvasEl.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'high-performance' });

  const state = {
    locked: false,
    lockMix: 0,
    width: 1,
    height: 1,
    dpr: 1,
    pointerX: 0.5,
    pointerY: 0.45,
    prevX: 0.5,
    prevY: 0.45,
    targetX: 0.5,
    targetY: 0.45,
    hovering: false,
    strength: 0,
    idleAngle: 0,
  };

  const updatePointer = (clientX, clientY) => {
    const rect = stageEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    state.targetX = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    state.targetY = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
    state.hovering = true;
    state.strength = 1;
  };

  stageEl.addEventListener('pointerenter', (e) => updatePointer(e.clientX, e.clientY));
  stageEl.addEventListener('pointermove', (e) => updatePointer(e.clientX, e.clientY));
  stageEl.addEventListener('pointerdown', (e) => {
    updatePointer(e.clientX, e.clientY);
    state.strength = 1;
  });
  stageEl.addEventListener('pointerleave', () => {
    state.hovering = false;
  });

  if (!gl) {
    // 2D fallback: radial spotlight mask
    const ctx = canvasEl.getContext('2d');
    const resize2d = () => {
      const rect = stageEl.getBoundingClientRect();
      state.dpr = Math.min(window.devicePixelRatio || 1, 2);
      state.width = Math.max(1, rect.width);
      state.height = Math.max(1, rect.height);
      canvasEl.width = Math.round(state.width * state.dpr);
      canvasEl.height = Math.round(state.height * state.dpr);
    };
    resize2d();
    new ResizeObserver(resize2d).observe(stageEl);

    return {
      toggleLock() {
        state.locked = !state.locked;
        onModeChange?.(state.locked);
        return state.locked;
      },
      step() {
        if (!ctx) return;
        state.lockMix += ((state.locked ? 1 : 0) - state.lockMix) * 0.1;
        state.pointerX += (state.targetX - state.pointerX) * 0.16;
        state.pointerY += (state.targetY - state.pointerY) * 0.16;
        const w = canvasEl.width;
        const h = canvasEl.height;
        ctx.clearRect(0, 0, w, h);
        ctx.drawImage(faceImg, 0, 0, w, h);
        ctx.save();
        ctx.beginPath();
        if (state.locked) {
          ctx.rect(0, 0, w, h);
        } else {
          ctx.arc(state.pointerX * w, state.pointerY * h, Math.min(w, h) * 0.24, 0, Math.PI * 2);
        }
        ctx.clip();
        ctx.drawImage(helmetImg, 0, 0, w, h);
        ctx.restore();
      },
    };
  }

  const maskProg = createProgram(gl, VERTEX_SRC, MASK_FRAG_SRC);
  const viewProg = createProgram(gl, VERTEX_SRC, VIEW_FRAG_SRC);

  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

  const faceTex = createImageTexture(gl, faceImg);
  const helmetTex = createImageTexture(gl, helmetImg);

  let targetA = null;
  let targetB = null;

  const resize = () => {
    const rect = stageEl.getBoundingClientRect();
    state.dpr = Math.min(window.devicePixelRatio || 1, 2);
    state.width = Math.max(1, Math.round(rect.width));
    state.height = Math.max(1, Math.round(rect.height));
    canvasEl.width = Math.round(state.width * state.dpr);
    canvasEl.height = Math.round(state.height * state.dpr);

    const mw = Math.max(160, Math.round(state.width * 0.5));
    const mh = Math.max(160, Math.round(state.height * 0.5));
    if (targetA) {
      gl.deleteTexture(targetA.tex);
      gl.deleteFramebuffer(targetA.fbo);
      gl.deleteTexture(targetB.tex);
      gl.deleteFramebuffer(targetB.fbo);
    }
    targetA = createTarget(gl, mw, mh);
    targetB = createTarget(gl, mw, mh);
  };

  resize();
  new ResizeObserver(resize).observe(stageEl);

  const uMask = {
    prev: gl.getUniformLocation(maskProg, 'uPrev'),
    texSize: gl.getUniformLocation(maskProg, 'uTexSize'),
    view: gl.getUniformLocation(maskProg, 'uView'),
    from: gl.getUniformLocation(maskProg, 'uFrom'),
    to: gl.getUniformLocation(maskProg, 'uTo'),
    radius: gl.getUniformLocation(maskProg, 'uRadius'),
    fade: gl.getUniformLocation(maskProg, 'uFade'),
    strength: gl.getUniformLocation(maskProg, 'uStrength'),
    time: gl.getUniformLocation(maskProg, 'uTime'),
  };

  const uView = {
    face: gl.getUniformLocation(viewProg, 'uFace'),
    helmet: gl.getUniformLocation(viewProg, 'uHelmet'),
    mask: gl.getUniformLocation(viewProg, 'uMask'),
    view: gl.getUniformLocation(viewProg, 'uView'),
    faceRes: gl.getUniformLocation(viewProg, 'uFaceRes'),
    helmetRes: gl.getUniformLocation(viewProg, 'uHelmetRes'),
    time: gl.getUniformLocation(viewProg, 'uTime'),
    lockMix: gl.getUniformLocation(viewProg, 'uLockMix'),
    pointerNorm: gl.getUniformLocation(viewProg, 'uPointerNorm'),
  };

  const bindQuad = (prog) => {
    const loc = gl.getAttribLocation(prog, 'aPos');
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  };

  return {
    toggleLock() {
      state.locked = !state.locked;
      onModeChange?.(state.locked);
      return state.locked;
    },
    setLocked(next) {
      state.locked = Boolean(next);
      onModeChange?.(state.locked);
    },
    step(timeMs) {
      if (!targetA || !targetB) return;
      const t = timeMs * 0.001;

      state.lockMix += ((state.locked ? 1 : 0) - state.lockMix) * (prefersReducedMotion ? 1 : 0.12);

      // Gentle ambient figure-eight whisper around visor region when idle so visitors immediately discover the effect
      if (!state.hovering && !prefersReducedMotion) {
        state.idleAngle += 0.018;
        state.targetX = 0.52 + Math.cos(state.idleAngle) * 0.11;
        state.targetY = 0.36 + Math.sin(state.idleAngle * 1.5) * 0.07;
        state.strength = 0.55;
      } else {
        state.strength += ((state.hovering ? 1 : 0) - state.strength) * 0.08;
      }

      state.prevX = state.pointerX;
      state.prevY = state.pointerY;
      state.pointerX += (state.targetX - state.pointerX) * 0.22;
      state.pointerY += (state.targetY - state.pointerY) * 0.22;

      const radius = Math.min(state.width, state.height) * (state.hovering ? 0.21 : 0.13);

      // Pass 1: update liquid blob ping-pong trail buffer
      gl.bindFramebuffer(gl.FRAMEBUFFER, targetB.fbo);
      gl.viewport(0, 0, targetB.w, targetB.h);
      gl.useProgram(maskProg);
      bindQuad(maskProg);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, targetA.tex);
      gl.uniform1i(uMask.prev, 0);
      gl.uniform2f(uMask.texSize, targetB.w, targetB.h);
      gl.uniform2f(uMask.view, state.width, state.height);
      gl.uniform2f(uMask.from, state.prevX * state.width, state.prevY * state.height);
      gl.uniform2f(uMask.to, state.pointerX * state.width, state.pointerY * state.height);
      gl.uniform1f(uMask.radius, radius);
      gl.uniform1f(uMask.fade, state.hovering ? 0.011 : 0.018);
      gl.uniform1f(uMask.strength, prefersReducedMotion ? 0 : state.strength);
      gl.uniform1f(uMask.time, t);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      // Swap ping-pong buffers
      const tmp = targetA;
      targetA = targetB;
      targetB = tmp;

      // Pass 2: composite Portrait <-> Helmet through liquid mask + rim energy
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvasEl.width, canvasEl.height);
      gl.useProgram(viewProg);
      bindQuad(viewProg);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, faceTex);
      gl.uniform1i(uView.face, 0);

      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, helmetTex);
      gl.uniform1i(uView.helmet, 1);

      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, targetA.tex);
      gl.uniform1i(uView.mask, 2);

      gl.uniform2f(uView.view, canvasEl.width, canvasEl.height);
      gl.uniform2f(uView.faceRes, faceImg.naturalWidth || 1600, faceImg.naturalHeight || 1066);
      gl.uniform2f(uView.helmetRes, helmetImg.naturalWidth || 1600, helmetImg.naturalHeight || 1066);
      gl.uniform1f(uView.time, t);
      gl.uniform1f(uView.lockMix, state.lockMix);
      gl.uniform2f(uView.pointerNorm, state.pointerX, state.pointerY);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      // Gentle 3D tilt on stage container itself
      if (!prefersReducedMotion) {
        const tiltY = (state.pointerX - 0.5) * 7;
        const tiltX = (0.5 - state.pointerY) * 6;
        stageEl.style.transform = `perspective(1200px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg)`;
      }
    },
  };
}
