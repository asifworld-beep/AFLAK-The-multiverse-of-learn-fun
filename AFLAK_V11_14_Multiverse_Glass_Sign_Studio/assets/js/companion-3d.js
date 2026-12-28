/* AFLĀK V11.12 — fast synchronized wormhole + expressive same-face companion.
   Native WebGL 1.0 renderer: no Three.js CDN, no external runtime dependency.
   One shared progress curve drives portal and face opacity, scale, and depth in both directions. */
(() => {
  'use strict';

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  // Match the portal's apparent zoom to the portrait's WebGL perspective projection.
  // Both visuals use this exact curve so neither gets ahead of the other.
  function synchronizedZoom(progress) {
    const p = clamp(progress, 0, 1);
    // The supplied clip resolves from a small, defocused presence to a full-size face
    // in about one second. This power curve brings both portal and face forward sooner.
    return 0.047 + 0.953 * Math.pow(p, 0.64);
  }
  function synchronizedState(progress) {
    const p = clamp(progress, 0, 1);
    const depth = -9.15 + 8.10 * p;
    const distance = Math.max(0.2, 6.2 - depth - 0.155);
    const endDistance = 6.2 - (-1.05) - 0.155;
    const zoom = synchronizedZoom(p);
    const facePlaneScale = zoom * distance / endDistance;
    return {
      progress: p,
      portalOpacity: p,
      faceOpacity: p,
      portalZoom: zoom,
      faceZoom: zoom,
      faceDepth: depth,
      facePlaneScale
    };
  }
  const reducedMotion = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  // The reference video reaches the clear, fully emerged face in about one second.
  // Keep one shared sub-second timeline for the portal and the same portrait.
  const TRANSITION_MS = reducedMotion ? 420 : 760;
  const GL_VERT = `
    precision mediump float;
    attribute vec3 aPosition;
    attribute vec2 aUv;
    uniform float uTime;
    uniform float uDepth;
    uniform float uScale;
    uniform float uYaw;
    uniform float uTilt;
    uniform float uAspect;
    uniform float uFocal;
    uniform float uCenterY;
    uniform float uCenterX;
    varying vec2 vUv;
    varying float vBulge;
    void main() {
      vec3 p = aPosition;
      float radius = length(p.xy);
      float bulge = 1.0 - smoothstep(0.0, 1.95, radius);
      float breath = sin(uTime * 1.22) * 0.012;
      float waveA = sin(p.x * 2.9 + uTime * 0.27) * cos(p.y * 2.35 - uTime * 0.23);
      float waveB = sin(p.x * 5.2 - uTime * 0.18 + p.y * 1.3) * 0.003;
      p.z += bulge * (0.155 + breath) + waveA * 0.020 + waveB;
      float cy = cos(uYaw), sy = sin(uYaw);
      vec3 yawed = vec3(p.x * cy + p.z * sy, p.y, -p.x * sy + p.z * cy);
      float cx = cos(uTilt), sx = sin(uTilt);
      vec3 tilted = vec3(yawed.x, yawed.y * cx - yawed.z * sx, yawed.y * sx + yawed.z * cx);
      float worldZ = uDepth + tilted.z;
      float distanceToCamera = max(0.2, 6.2 - worldZ);
      float persp = uFocal / distanceToCamera;
      vec2 clip = vec2(tilted.x * uScale * persp / uAspect,
                       (tilted.y * uScale * persp) + uCenterY);
      clip.x += uCenterX;
      gl_Position = vec4(clip, 0.0, 1.0);
      vUv = aUv;
      vBulge = bulge;
    }
  `;

  const GL_FRAG = `
    precision mediump float;
    uniform sampler2D uFace;
    uniform float uReveal;
    uniform float uOpacity;
    uniform float uTime;
    uniform float uMouth;
    uniform float uBlink;
    uniform float uMood;
    uniform float uSmile;
    uniform float uRound;
    varying vec2 vUv;
    varying float vBulge;
    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }
    float noise(vec2 p) {
      vec2 i = floor(p), f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
                 mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
    }
    void main() {
      vec2 uv = vUv;
      float n1 = noise(uv * 19.0 + vec2(uTime * 0.045, -uTime * 0.031));
      // Keep the complete supplied face visible as one portrait: no circular wipe.
      // The same opacity and depth blur as the portal make both emerge together.
      float dissolve = 1.0;

      // Landmark coordinates are measured from the exact approved 820x700 AFLĀK portrait.
      // WebGL texture upload flips Y, so these UVs are the inverse of image-top coordinates.
      // Eye centres: approx. (40%,67%) and (62.5%,67%); brows: (40%,59%) and (63%,59%);
      // mouth centre: approx. (50.5%,91%). No replacement face or generated facial asset is used.
      vec2 sampleUv = uv;
      vec2 browL = vec2(0.398, 0.410), browR = vec2(0.625, 0.405);
      float browLMask = 1.0 - smoothstep(0.020, 0.061, length((uv - browL) * vec2(1.0, 2.55)));
      float browRMask = 1.0 - smoothstep(0.020, 0.061, length((uv - browR) * vec2(1.0, 2.55)));
      float browMask = max(browLMask, browRMask);
      float browLift = clamp(uMood, -0.8, 1.0);
      sampleUv.y -= browLift * 0.011 * browMask;

      // Natural blink: the eye region samples the same portrait's upper eyelid/skin pixels.
      vec2 eyeL = vec2(0.398, 0.334), eyeR = vec2(0.624, 0.326);
      float eyeLM = 1.0 - smoothstep(0.041, 0.086, length((uv - eyeL) * vec2(1.0, 2.35)));
      float eyeRM = 1.0 - smoothstep(0.041, 0.086, length((uv - eyeR) * vec2(1.0, 2.35)));
      float eyeMask = max(eyeLM, eyeRM);
      float eyeCenter = mix(eyeL.y, eyeR.y, step(0.5, uv.x));
      float curiousOpen = max(0.0, browLift) * 0.16;
      float empathyNarrow = max(0.0, -browLift) * 0.10;
      float eyeOpenScale = 1.0 + curiousOpen - empathyNarrow;
      sampleUv.y = eyeCenter + (sampleUv.y - eyeCenter) * eyeOpenScale;
      float blinkAmount = clamp(uBlink, 0.0, 1.0) * eyeMask;
      sampleUv.y = mix(sampleUv.y, eyeCenter + 0.043, blinkAmount);

      // The mouth is at the bottom of this portrait (not the nose/cheek area).
      // Audio amplitude controls opening; low-frequency formants bias rounded O/U shapes.
      vec2 mouthCenter = vec2(0.505, 0.090);
      vec2 mouthDelta = uv - mouthCenter;
      float mouthDist = length(mouthDelta * vec2(0.86, 2.45));
      float mouthMask = 1.0 - smoothstep(0.045, 0.105, mouthDist);
      float open = clamp(uMouth, 0.0, 0.88);
      float roundness = clamp(uRound, 0.0, 1.0);
      float mouthVertical = 1.0 / (1.0 + open * 1.18);
      float mouthHorizontal = 1.0 + roundness * 0.18 * smoothstep(0.12, 0.55, open);
      vec2 mouthWarp = vec2(
        mouthCenter.x + mouthDelta.x * mouthHorizontal,
        mouthCenter.y + mouthDelta.y * mouthVertical
      );
      sampleUv = mix(sampleUv, mouthWarp, mouthMask);

      // Smile subtly lifts only the corners while retaining the original portrait's identity.
      float cornerBand = smoothstep(0.035, 0.092, abs(mouthDelta.x)) * (1.0 - smoothstep(0.10, 0.145, abs(mouthDelta.x)));
      float cornerInfluence = cornerBand * (1.0 - smoothstep(0.035, 0.105, abs(mouthDelta.y)));
      sampleUv.y -= clamp(uSmile, -0.35, 0.9) * 0.010 * cornerInfluence;

      // A short depth-of-field trail makes the face resolve from the same deep blur
      // seen in the reference video. Blur falls away on the exact shared reveal curve.
      float depthBlur = (1.0 - clamp(uReveal, 0.0, 1.0)) * 0.010;
      vec4 face = texture2D(uFace, sampleUv) * 0.40;
      face += texture2D(uFace, sampleUv + vec2(depthBlur, 0.0)) * 0.15;
      face += texture2D(uFace, sampleUv - vec2(depthBlur, 0.0)) * 0.15;
      face += texture2D(uFace, sampleUv + vec2(0.0, depthBlur)) * 0.15;
      face += texture2D(uFace, sampleUv - vec2(0.0, depthBlur)) * 0.15;
      float neighbourAlpha = max(
        max(texture2D(uFace, sampleUv + vec2(0.007, 0.0)).a, texture2D(uFace, sampleUv - vec2(0.007, 0.0)).a),
        max(texture2D(uFace, sampleUv + vec2(0.0, 0.007)).a, texture2D(uFace, sampleUv - vec2(0.0, 0.007)).a)
      );
      float silhouetteRim = clamp((neighbourAlpha - face.a) * 2.6, 0.0, 1.0);
      float cavityWidth = mix(0.047, 0.034, roundness);
      float cavityHeight = 0.008 + open * 0.033;
      vec2 cavityUv = vec2(mouthDelta.x / cavityWidth, mouthDelta.y / cavityHeight);
      float cavityMask = (1.0 - smoothstep(0.72, 1.20, length(cavityUv))) * smoothstep(0.18, 0.48, open) * mouthMask;
      vec3 mouthShade = mix(vec3(0.15, 0.018, 0.052), vec3(0.075, 0.008, 0.030), roundness * 0.7);
      face.rgb = mix(face.rgb, mouthShade, cavityMask * 0.72);
      // A restrained wet highlight preserves the original lip colors while the mouth opens.
      float lowerLip = (1.0 - smoothstep(0.006, 0.018, abs(mouthDelta.y + cavityHeight * 0.56)))
                     * (1.0 - smoothstep(cavityWidth * 0.55, cavityWidth, abs(mouthDelta.x))) * open;
      face.rgb += vec3(0.20, 0.055, 0.105) * lowerLip * 0.18;

      vec3 portalTint = mix(vec3(0.18, 0.78, 1.0), vec3(0.70, 0.43, 1.0), smoothstep(0.18, 0.84, n1));
      float alpha = face.a * dissolve * uOpacity;
      vec3 colour = face.rgb * dissolve * uOpacity;
      colour += portalTint * silhouetteRim * dissolve * 0.13 * uOpacity;
      alpha = max(alpha, silhouetteRim * dissolve * 0.13 * uOpacity);
      if (alpha < 0.003) discard;
      gl_FragColor = vec4(colour, alpha);
    }
  `;

  let gl = null;
  let program = null;
  let faceTexture = null;
  let vertexBuffer = null;
  let indexBuffer = null;
  let indexCount = 0;
  let faceCanvas = null;
  let portalCanvas = null;
  let portalCtx = null;
  let portalImage = null;
  let portalImageReady = false;
  let fallbackImg = null;
  let face2dCtx = null;
  let rendererReady = false;
  let rendererFailed = false;
  let raf = 0;
  let lastTime = 0;
  let level = 0;
  let tweenFrom = 0;
  let tweenTo = 0;
  let tweenStart = 0;
  let tweenDuration = 0;
  let phase = 'hidden';
  let mode = 'idle';
  let mouthTarget = 0;
  let mouthCurrent = 0;
  let mouthRoundTarget = 0;
  let mouthRoundCurrent = 0;
  let smileTarget = 0.18;
  let smileCurrent = 0.18;
  let blinkValue = 0;
  let blinkStart = -1;
  let nextBlink = 2400;
  let doubleBlinkQueued = false;
  let moodValue = 0;
  let moodCurrent = 0;
  let viewWidth = 1;
  let viewHeight = 1;
  let dpr = 1;
  let timeSeconds = 0;
  let lastPortalDraw = 0;
  let textureReady = false;
  let contextLost = false;
  let fallbackTimer = 0;
  let pendingShowMode = null;

  const uniforms = {};

  function compileShader(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const message = gl.getShaderInfoLog(shader) || 'Unknown shader compile error';
      gl.deleteShader(shader);
      throw new Error(message);
    }
    return shader;
  }

  function createProgram() {
    const vs = compileShader(gl.VERTEX_SHADER, GL_VERT);
    const fs = compileShader(gl.FRAGMENT_SHADER, GL_FRAG);
    program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program) || 'Unable to link companion shader');
    }
    gl.useProgram(program);
    ['uTime', 'uDepth', 'uScale', 'uYaw', 'uTilt', 'uAspect', 'uFocal', 'uCenterY', 'uCenterX', 'uFace', 'uReveal', 'uOpacity', 'uMouth', 'uBlink', 'uMood', 'uSmile', 'uRound'].forEach((name) => {
      uniforms[name] = gl.getUniformLocation(program, name);
    });
    gl.uniform1i(uniforms.uFace, 0);
  }

  function createMesh() {
    const cols = 88;
    const rows = 88;
    const vertices = new Float32Array((cols + 1) * (rows + 1) * 5);
    let p = 0;
    for (let y = 0; y <= rows; y++) {
      const fy = y / rows;
      for (let x = 0; x <= cols; x++) {
        const fx = x / cols;
        vertices[p++] = (fx - 0.5) * 3.18;
        vertices[p++] = (0.5 - fy) * 2.72;
        vertices[p++] = 0;
        vertices[p++] = fx;
        vertices[p++] = 1.0 - fy;
      }
    }
    const indices = new Uint16Array(cols * rows * 6);
    let q = 0;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const a = y * (cols + 1) + x;
        const b = a + cols + 1;
        indices[q++] = a; indices[q++] = b; indices[q++] = a + 1;
        indices[q++] = a + 1; indices[q++] = b; indices[q++] = b + 1;
      }
    }
    vertexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
    indexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
    indexCount = indices.length;
    const aPosition = gl.getAttribLocation(program, 'aPosition');
    const aUv = gl.getAttribLocation(program, 'aUv');
    gl.enableVertexAttribArray(aPosition);
    gl.enableVertexAttribArray(aUv);
    gl.vertexAttribPointer(aPosition, 3, gl.FLOAT, false, 20, 0);
    gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 20, 12);
  }

  function loadFaceTexture(img) {
    textureReady = false;
    faceTexture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, faceTexture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    if (img.complete && img.naturalWidth) {
      try {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        textureReady = true;
      } catch (error) {
        useFallback(error);
      }
    } else {
      img.addEventListener('load', () => {
        if (!gl || contextLost) return;
        try {
          gl.bindTexture(gl.TEXTURE_2D, faceTexture);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
          textureReady = true;
          ensureLoop();
        } catch (error) { useFallback(error); }
      }, { once: true });
      img.addEventListener('error', () => useFallback(new Error('Companion portrait could not be loaded')), { once: true });
    }
    gl.bindTexture(gl.TEXTURE_2D, null);
  }

  function resize() {
    viewWidth = Math.max(1, window.innerWidth || document.documentElement.clientWidth || 1);
    viewHeight = Math.max(1, window.innerHeight || document.documentElement.clientHeight || 1);
    dpr = Math.min(window.devicePixelRatio || 1, 1.65);
    if (portalCanvas) {
      portalCanvas.width = Math.round(viewWidth * dpr);
      portalCanvas.height = Math.round(viewHeight * dpr);
      portalCanvas.style.width = `${viewWidth}px`;
      portalCanvas.style.height = `${viewHeight}px`;
      portalCtx = portalCanvas.getContext('2d', { alpha: true });
      portalCtx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    if (faceCanvas) {
      faceCanvas.width = Math.round(viewWidth * dpr);
      faceCanvas.height = Math.round(viewHeight * dpr);
      faceCanvas.style.width = `${viewWidth}px`;
      faceCanvas.style.height = `${viewHeight}px`;
      if (gl && !contextLost) gl.viewport(0, 0, faceCanvas.width, faceCanvas.height);
      if (face2dCtx) face2dCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  function initWebGL(canvas, img) {
    const attrs = { alpha: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: false, powerPreference: 'high-performance' };
    gl = canvas.getContext('webgl', attrs) || canvas.getContext('experimental-webgl', attrs);
    if (!gl) throw new Error('WebGL 1.0 is unavailable on this browser/device');
    createProgram();
    createMesh();
    loadFaceTexture(img);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.disable(gl.DEPTH_TEST);
    gl.clearColor(0, 0, 0, 0);
    rendererReady = true;
    rendererFailed = false;
    canvas.classList.remove('is-hidden');
    const layer = canvas.closest('#aflak-presence-layer');
    layer?.classList.remove('css-depth-fallback', 'webgl-unavailable');
    resize();
    canvas.addEventListener('webglcontextlost', (event) => {
      event.preventDefault();
      contextLost = true;
      rendererReady = false;
      useFallback(new Error('WebGL context was lost'));
    }, { passive: false });
  }

  function useFallback(error) {
    console.warn('AFLĀK companion using a transparent depth fallback:', error?.message || error);
    rendererFailed = true;
    rendererReady = false;
    const layer = faceCanvas?.closest('#aflak-presence-layer');
    layer?.classList.add('css-depth-fallback', 'webgl-unavailable');
    if (faceCanvas) {
      try {
        face2dCtx = faceCanvas.getContext('2d', { alpha: true });
      } catch (_) { face2dCtx = null; }
    }
    if (face2dCtx) {
      faceCanvas.classList.remove('is-hidden');
      face2dCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dpr = Math.min(window.devicePixelRatio || 1, 1.12);
      resize();
      face2dCtx = faceCanvas.getContext('2d', { alpha: true });
      face2dCtx?.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (fallbackImg) {
        fallbackImg.style.display = 'none';
        fallbackImg.addEventListener('load', ensureLoop, { once: true });
      }
    } else {
      if (faceCanvas) faceCanvas.classList.add('is-hidden');
      if (fallbackImg) {
        fallbackImg.style.display = 'block';
        fallbackImg.style.filter = 'drop-shadow(0 0 22px rgba(78,185,255,.32)) drop-shadow(0 0 42px rgba(145,84,255,.20))';
        fallbackImg.classList.add('aflak-fallback-live');
      }
    }
    ensureLoop();
  }

  function animateTo(target) {
    const now = performance.now();
    tweenFrom = level;
    tweenTo = target;
    tweenStart = now;
    tweenDuration = Math.max(220, TRANSITION_MS * Math.abs(tweenTo - tweenFrom));
    phase = target > 0 ? 'enter' : 'exit';
    if (target > 0) {
      if (fallbackImg) {
        fallbackImg.style.display = 'block';
        fallbackImg.classList.remove('aflak-fallback-exit', 'aflak-fallback-enter');
      }
      ensureLoop();
    }
  }

  function faceAssetReady() {
    return !!(fallbackImg && fallbackImg.complete && fallbackImg.naturalWidth > 0);
  }

  function show(nextMode = 'listening') {
    mode = nextMode || 'listening';
    // Never reveal an empty wormhole while the approved face asset is still loading.
    // The pending entrance begins from zero as soon as that exact portrait is ready.
    if (!faceAssetReady()) {
      pendingShowMode = mode;
      return;
    }
    pendingShowMode = null;
    if (phase === 'hidden' || phase === 'exit') animateTo(1);
    else ensureLoop();
  }

  function hide() {
    pendingShowMode = null;
    if (phase === 'hidden' || phase === 'exit') return;
    animateTo(0);
  }

  function setMouth(value = 0, roundness = 0) {
    mouthTarget = clamp(Number(value) || 0, 0, 1);
    mouthRoundTarget = clamp(Number(roundness) || 0, 0, 1);
    ensureLoop();
  }

  function setMood(value = 'calm') {
    const next = String(value || 'calm').toLowerCase();
    const expressions = {
      calm:      { brow: 0.10, smile: 0.20 },
      listening:{ brow: 0.22, smile: 0.16 },
      thinking: { brow: 0.72, smile: 0.08 },
      happy:    { brow: 0.28, smile: 0.72 },
      curious:  { brow: 0.92, smile: 0.15 },
      empathy:  { brow: -0.42, smile: 0.10 },
      speaking: { brow: 0.18, smile: 0.24 },
      attentive:{ brow: 0.34, smile: 0.18 }
    };
    const expression = expressions[next] || expressions.calm;
    moodValue = expression.brow;
    smileTarget = expression.smile;
    ensureLoop();
  }


  function updateLevel(now) {
    if (tweenDuration > 0) {
      const t = clamp((now - tweenStart) / tweenDuration, 0, 1);
      level = tweenFrom + (tweenTo - tweenFrom) * smooth(t);
      if (t >= 1) {
        level = tweenTo;
        tweenDuration = 0;
        phase = level > 0.999 ? 'shown' : 'hidden';
        if (phase === 'hidden' && fallbackImg) fallbackImg.style.display = 'none';
      }
    }
    // One timeline: wormhole and face begin at the same instant, zoom through
    // the same depth curve, share the same opacity, and reverse together on exit.
    const shared = clamp(level, 0, 1);
    return { portal: shared, face: shared, zoom: synchronizedZoom(shared) };
  }

  function updateBlink(now, dt) {
    if (reducedMotion) return 0;
    if (blinkStart < 0 && now >= nextBlink) blinkStart = now;
    if (blinkStart >= 0) {
      const t = clamp((now - blinkStart) / 185, 0, 1);
      blinkValue = Math.sin(t * Math.PI);
      if (t >= 1) {
        blinkValue = 0;
        blinkStart = -1;
        if (!doubleBlinkQueued && Math.random() < 0.10) { doubleBlinkQueued = true; nextBlink = now + 155; }
        else { doubleBlinkQueued = false; nextBlink = now + 2500 + Math.random() * 3300; }
      }
    }
    return blinkValue;
  }

  function drawPortal(now, portalLevel, sharedZoom = synchronizedZoom(portalLevel)) {
    if (!portalCtx || !portalCanvas) return;
    const ctx = portalCtx;
    ctx.clearRect(0, 0, viewWidth, viewHeight);
    if (portalLevel < 0.002) return;

    const compact = viewWidth < viewHeight;
    const unit = Math.min(viewWidth, viewHeight);
    // The reference is a broad, nearly circular nebula opening rather than an atom-like orbit diagram.
    const radius = compact
      ? Math.min(unit * 0.42, viewWidth * 0.42)
      : Math.min(unit * 0.455, viewWidth * 0.30);
    const cx = viewWidth * (compact ? 0.5 : 0.512);
    const cy = viewHeight * (viewWidth >= viewHeight ? 0.462 : 0.5);
    const t = now * (reducedMotion ? 0.000018 : 0.000075);
    const intensity = clamp(portalLevel, 0, 1);
    const zoom = clamp(sharedZoom, 0.045, 1);
    const breathe = 1 + Math.sin(t * 2.1) * 0.008 * intensity;

    // Use the dedicated AFLĀK wormhole texture as the main portal visual. It was created
    // specifically for this interface: no face, no text, feathered alpha and a clear event horizon.
    if (portalImageReady && portalImage) {
      const portalSize = radius * 0.98 * breathe;
      const rotation = -0.11 + Math.sin(t * .38) * .018 + t * .10;
      ctx.save();
      ctx.translate(cx, cy);
      // Zoom the entire wormhole from/to the same virtual depth as the face mesh.
      ctx.scale(zoom, zoom);
      ctx.rotate(rotation);
      ctx.scale(1 + Math.sin(t * 1.35) * .006 * intensity, 1 - Math.sin(t * 1.35) * .004 * intensity);
      ctx.globalCompositeOperation = 'screen';
      // Soft halo and main texture both begin defocused in the same depth, then
      // resolve together as the shared progress approaches 1.
      ctx.filter = `blur(${Math.max(2, radius * .055)}px) saturate(1.18)`;
      ctx.globalAlpha = intensity * .20;
      ctx.drawImage(portalImage, -portalSize * 1.035, -portalSize * 1.035, portalSize * 2.07, portalSize * 2.07);
      ctx.filter = `blur(${(1 - intensity) * radius * .035}px) saturate(1.18)`;
      ctx.globalAlpha = intensity * .80;
      ctx.drawImage(portalImage, -portalSize, -portalSize, portalSize * 2, portalSize * 2);
      ctx.filter = 'none';
      ctx.restore();

      // Fine dust drifts independently of the rotating nebula, giving the portal parallax.
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < 38; i++) {
        const a = i * 2.399963 + t * (i % 2 ? -.18 : .13);
        const r = radius * zoom * (.88 + ((i * 29) % 100) / 100 * .38);
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r * .78;
        const tw = .18 + .62 * (.5 + .5 * Math.sin(t * 8 + i * 1.9));
        ctx.beginPath(); ctx.arc(x, y, (i % 7 === 0 ? 1.35 : .62) * Math.max(.45, zoom), 0, Math.PI * 2);
        ctx.fillStyle = i % 6 === 0 ? `rgba(255,205,164,${tw * intensity})` : `rgba(139,218,255,${tw * .72 * intensity})`;
        ctx.fill();
      }
      ctx.restore();
      return;
    }

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(zoom, zoom);
    ctx.globalCompositeOperation = 'screen';

    // 1. Diffuse nebula volume: overlapping blue, violet, magenta and warm plasma clouds.
    // Large blurred gradients create a soft atmospheric depth, like the light around the supplied face.
    ctx.save();
    ctx.filter = `blur(${Math.max(18, radius * 0.105)}px)`;
    const clouds = [
      { x: -radius * .30, y: -radius * .26, sx: .86, sy: .78, c: '91,71,205', a: .23 },
      { x: radius * .34, y: -radius * .20, sx: .74, sy: .86, c: '49,142,230', a: .23 },
      { x: -radius * .38, y: radius * .22, sx: .72, sy: .63, c: '184,83,198', a: .17 },
      { x: radius * .28, y: radius * .31, sx: .84, sy: .66, c: '45,164,215', a: .16 },
      { x: -radius * .08, y: -radius * .46, sx: .78, sy: .44, c: '205,111,188', a: .14 },
      { x: radius * .03, y: radius * .45, sx: .90, sy: .40, c: '75,100,218', a: .14 },
      { x: -radius * .60, y: -.02 * radius, sx: .36, sy: .75, c: '255,160,103', a: .10 }
    ];
    for (let i = 0; i < clouds.length; i++) {
      const c = clouds[i];
      const sway = Math.sin(t * (1.05 + i * .08) + i * 1.7) * radius * .025;
      ctx.save();
      ctx.translate(c.x + sway, c.y - sway * .42);
      ctx.rotate(Math.sin(t * .42 + i) * .13 + (i - 3) * .045);
      ctx.scale(c.sx * breathe, c.sy * breathe);
      const g = ctx.createRadialGradient(0, 0, radius * .035, 0, 0, radius * .78);
      g.addColorStop(0, `rgba(${c.c},${c.a * intensity})`);
      g.addColorStop(.35, `rgba(${c.c},${c.a * .62 * intensity})`);
      g.addColorStop(.72, `rgba(${c.c},${c.a * .17 * intensity})`);
      g.addColorStop(1, `rgba(${c.c},0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * .77, radius * .66, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // 2. A soft rotating lens around the event horizon; the center remains transparent to the page.
    ctx.save();
    ctx.rotate(-.17 + Math.sin(t * .5) * .026);
    const halo = ctx.createRadialGradient(0, 0, radius * .22, 0, 0, radius * 1.12);
    halo.addColorStop(0, `rgba(10,14,45,${.04 * intensity})`);
    halo.addColorStop(.30, `rgba(48,57,145,${.08 * intensity})`);
    halo.addColorStop(.51, `rgba(108,76,205,${.20 * intensity})`);
    halo.addColorStop(.68, `rgba(55,153,221,${.16 * intensity})`);
    halo.addColorStop(.84, `rgba(180,101,199,${.10 * intensity})`);
    halo.addColorStop(1, 'rgba(45,115,210,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.ellipse(0, 0, radius * 1.10, radius * .91, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 3. The accretion band is thick, hazy and diagonal, not a set of thin intersecting orbits.
    ctx.save();
    ctx.rotate(-.19 + Math.sin(t * .32) * .014);
    const rx = radius * 1.02;
    const ry = radius * (compact ? .47 : .43);
    const band = ctx.createLinearGradient(-rx, -ry * .30, rx, ry * .30);
    band.addColorStop(0, `rgba(73,177,255,0)`);
    band.addColorStop(.16, `rgba(83,187,255,${.17 * intensity})`);
    band.addColorStop(.31, `rgba(132,104,255,${.25 * intensity})`);
    band.addColorStop(.47, `rgba(255,171,132,${.30 * intensity})`);
    band.addColorStop(.61, `rgba(181,111,244,${.27 * intensity})`);
    band.addColorStop(.79, `rgba(71,192,255,${.22 * intensity})`);
    band.addColorStop(1, `rgba(73,177,255,0)`);

    ctx.save();
    ctx.filter = `blur(${radius * .135}px)`;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, .03 * Math.PI, 1.97 * Math.PI);
    ctx.strokeStyle = band;
    ctx.lineWidth = radius * .225;
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.filter = `blur(${radius * .075}px)`;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx * .98, ry * .98, 0, .08 * Math.PI, 1.92 * Math.PI);
    ctx.strokeStyle = band;
    ctx.lineWidth = Math.max(8, radius * .075);
    ctx.stroke();
    ctx.restore();

    // The rim stays diffused; no thin orbit lines cross the companion's face.
    ctx.restore();

    // 4. Curved spiral wisps sweep into the center, suggesting a depth tunnel behind the face.
    const wisps = [
      { color: '111,205,255', alpha: .16, offset: -.44, width: .052 },
      { color: '167,112,255', alpha: .14, offset: .16, width: .045 },
      { color: '255,178,132', alpha: .12, offset: .72, width: .040 }
    ];
    wisps.forEach((w, i) => {
      ctx.save();
      ctx.rotate(w.offset + t * (i % 2 ? -.42 : .34));
      ctx.filter = `blur(${radius * .055}px)`;
      ctx.beginPath();
      ctx.moveTo(-radius * 1.02, -radius * (.12 + i * .045));
      ctx.bezierCurveTo(-radius * .72, -radius * (.72 - i * .05), radius * .06, -radius * (.80 + i * .025), radius * .62, -radius * .34);
      ctx.bezierCurveTo(radius * 1.00, -radius * .01, radius * .57, radius * .45, radius * .13, radius * .34);
      ctx.bezierCurveTo(-radius * .24, radius * .22, -radius * .30, -radius * .07, radius * .02, -radius * .17);
      ctx.strokeStyle = `rgba(${w.color},${w.alpha * intensity})`;
      ctx.lineWidth = radius * w.width;
      ctx.lineCap = 'round';
      ctx.shadowColor = `rgba(${w.color},${.75 * intensity})`;
      ctx.shadowBlur = radius * .12;
      ctx.stroke();
      ctx.restore();
    });

    // 5. Event-horizon depth: a restrained dark core gives the luminous face a place to emerge from.
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    const core = ctx.createRadialGradient(-radius * .025, -radius * .02, radius * .08, 0, 0, radius * .75);
    core.addColorStop(0, `rgba(3,5,22,${.23 * intensity})`);
    core.addColorStop(.34, `rgba(9,12,42,${.19 * intensity})`);
    core.addColorStop(.62, `rgba(31,34,91,${.10 * intensity})`);
    core.addColorStop(1, 'rgba(14,18,60,0)');
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.ellipse(0, 0, radius * .73, radius * .72, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 6. Sparse glints and fine dust orbit the portal softly; no emoji/star glyphs or hard starbursts.
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 66; i++) {
      const angle = i * 2.399963 + t * (i % 2 ? -.20 : .15);
      const radial = radius * (.68 + ((i * 41) % 100) / 100 * .55);
      const wobble = Math.sin(t * 2.1 + i * 1.37) * radius * .012;
      const x = Math.cos(angle) * radial + wobble;
      const y = Math.sin(angle) * radial * (compact ? .78 : .72);
      const twinkle = .20 + .58 * (.5 + .5 * Math.sin(t * 9 + i * 1.91));
      const size = i % 17 === 0 ? 1.55 : i % 5 === 0 ? .95 : .55;
      ctx.beginPath();
      ctx.arc(x, y, size * twinkle, 0, Math.PI * 2);
      ctx.fillStyle = i % 9 === 0
        ? `rgba(255,207,164,${twinkle * .66 * intensity})`
        : i % 3 === 0
          ? `rgba(191,160,255,${twinkle * .48 * intensity})`
          : `rgba(142,222,255,${twinkle * .52 * intensity})`;
      ctx.fill();
    }
    ctx.restore();

    ctx.restore();
  }

  function drawFallbackCanvas(faceLevel, portalLevel, now, blink = 0) {
    if (!face2dCtx || !faceCanvas || !fallbackImg?.complete || !fallbackImg.naturalWidth) return;
    const ctx = face2dCtx;
    ctx.clearRect(0, 0, viewWidth, viewHeight);
    if (faceLevel < 0.002) return;

    const compact = viewWidth < viewHeight;
    let width = compact ? Math.min(viewWidth * 0.60, 270) : Math.min(viewWidth * 0.34, 480);
    let height = width * fallbackImg.naturalHeight / fallbackImg.naturalWidth;
    const maxHeight = viewHeight * (compact ? 0.48 : 0.75);
    if (height > maxHeight) { width *= maxHeight / height; height = maxHeight; }
    const depthScale = synchronizedZoom(faceLevel);
    const faceW = width * depthScale;
    const faceH = height * depthScale;
    const centerX = viewWidth * (viewWidth >= viewHeight ? 0.512 : 0.5);
    const x = centerX - faceW * 0.5;
    const y = viewHeight * (viewWidth >= viewHeight ? 0.462 : 0.5) - faceH * 0.5;

    ctx.save();
    ctx.globalAlpha = faceLevel;
    ctx.filter = `blur(${(1 - faceLevel) * 7.5}px) saturate(${0.84 + faceLevel * 0.16})`;
    const idleFloat = reducedMotion ? 0 : Math.sin(now * 0.00105) * 2.0;
    const idleTilt = reducedMotion ? 0 : Math.sin(now * 0.00043) * 0.006;
    ctx.translate(centerX, y + faceH * 0.5 + idleFloat);
    ctx.rotate(idleTilt + (1 - faceLevel) * -0.045);
    ctx.translate(-centerX, -(y + faceH * 0.5 + idleFloat));
    ctx.drawImage(fallbackImg, x, y, faceW, faceH);
    ctx.filter = 'none';
    // A brief curved lid stroke gives the non-WebGL fallback a real blink cue.
    if (blink > 0.04) {
      const blinkAlpha = clamp((blink - 0.42) / 0.58, 0, 1) * faceLevel;
      const eyes = [{ x: 0.398, y: 0.667 }, { x: 0.624, y: 0.674 }];
      eyes.forEach((eye) => {
        const ex = x + eye.x * faceW;
        const ey = y + eye.y * faceH;
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(ex, ey, faceW * 0.052, faceH * 0.030, 0, 0, Math.PI * 2);
        ctx.clip();
        const sx = (eye.x - 0.052) * fallbackImg.naturalWidth;
        const sy = 0.606 * fallbackImg.naturalHeight;
        const sw = 0.104 * fallbackImg.naturalWidth;
        const sh = 0.038 * fallbackImg.naturalHeight;
        ctx.drawImage(fallbackImg, sx, sy, sw, sh, ex - faceW * 0.052, ey - faceH * 0.030, faceW * 0.104, faceH * 0.060);
        ctx.restore();
        ctx.beginPath();
        ctx.moveTo(ex - faceW * 0.047, ey);
        ctx.quadraticCurveTo(ex, ey + faceH * 0.018, ex + faceW * 0.047, ey);
        ctx.strokeStyle = `rgba(39,20,34,${0.72 * blinkAlpha})`;
        ctx.lineWidth = Math.max(1.2, faceW * 0.005);
        ctx.lineCap = 'round';
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(ex - faceW * 0.036, ey - faceH * 0.004);
        ctx.quadraticCurveTo(ex, ey + faceH * 0.010, ex + faceW * 0.036, ey - faceH * 0.004);
        ctx.strokeStyle = `rgba(247,174,151,${0.28 * blinkAlpha})`;
        ctx.lineWidth = Math.max(1, faceW * 0.004);
        ctx.stroke();
      });
    }
    // Audio-driven fallback mouth movement remains anchored to the same portrait.
    if (mouthCurrent > 0.12) {
      const mx = x + 0.505 * faceW;
      const my = y + 0.910 * faceH;
      const mouthOpen = clamp((mouthCurrent - 0.10) / 0.78, 0, 1);
      const mouthWidth = faceW * (0.044 - mouthRoundCurrent * 0.008);
      ctx.save();
      ctx.globalAlpha = 0.46 + mouthOpen * 0.48;
      ctx.beginPath();
      ctx.ellipse(mx, my, mouthWidth, faceH * (0.004 + mouthOpen * 0.030), 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(43,5,25,.92)';
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(mx, my + faceH * (0.010 + mouthOpen * 0.010), mouthWidth * 0.76, faceH * (0.003 + mouthOpen * 0.006), 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(225,94,132,.52)';
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  function applyFallback(faceLevel, portalLevel, t) {
    if (!fallbackImg) return;
    const z = -1050 + faceLevel * 1050;
    const cssPerspective = 1450 / Math.max(1, 1450 - z);
    // CSS fallback has already been sized for the target viewport; do not apply a
    // second responsive scale on top of the shared projected-depth zoom.
    const scale = synchronizedZoom(faceLevel) / cssPerspective;
    fallbackImg.style.display = faceLevel > 0.001 ? 'block' : 'none';
    fallbackImg.style.left = viewWidth >= viewHeight ? '51.2%' : '50%';
    fallbackImg.style.top = viewWidth >= viewHeight ? '46.2%' : '50%';
    fallbackImg.style.opacity = String(faceLevel);
    fallbackImg.style.filter = `drop-shadow(0 0 ${10 + faceLevel * 22}px rgba(72,190,255,.42)) blur(${(1 - faceLevel) * 7.5}px)`;
    fallbackImg.style.transform = `translate3d(-50%,-50%,${z}px) scale(${scale}) rotateY(${(1 - faceLevel) * -13}deg) rotateX(${(1 - faceLevel) * 4}deg)`;
    fallbackImg.style.setProperty('--aflak-portal-presence', String(portalLevel));
  }

  function ensureLoop() {
    if (!raf && (level > 0.001 || tweenDuration > 0 || phase === 'enter' || phase === 'exit')) {
      lastTime = 0;
      raf = requestAnimationFrame(frame);
    }
  }

  function frame(now) {
    raf = 0;
    const frameFloor = rendererReady ? 1000 / 60 : 1000 / 45;
    if (lastTime && now - lastTime < frameFloor) {
      raf = requestAnimationFrame(frame);
      return;
    }
    const dt = Math.min(0.05, (now - (lastTime || now)) / 1000 || 0.016);
    lastTime = now;
    timeSeconds = now * 0.001;
    const { portal, face, zoom } = updateLevel(now);
    const presenceLayer = document.getElementById('aflak-presence-layer');
    if (presenceLayer) {
      presenceLayer.style.setProperty('--aflak-presence-level', String(level));
      presenceLayer.style.setProperty('--aflak-presence-zoom', String(zoom));
    }
    mouthCurrent += (mouthTarget - mouthCurrent) * (1 - Math.exp(-dt * 19.0));
    mouthRoundCurrent += (mouthRoundTarget - mouthRoundCurrent) * (1 - Math.exp(-dt * 13.0));
    smileCurrent += (smileTarget - smileCurrent) * (1 - Math.exp(-dt * 4.8));
    moodCurrent += (moodValue - moodCurrent) * (1 - Math.exp(-dt * 3.8));
    const blink = updateBlink(now, dt);
    if (!lastPortalDraw || now - lastPortalDraw >= (rendererReady ? 1000 / 60 : 1000 / 45)) {
      if (faceAssetReady()) drawPortal(now, portal, zoom);
      else if (portalCtx) portalCtx.clearRect(0, 0, viewWidth, viewHeight);
      lastPortalDraw = now;
    }

    if (rendererReady && gl && !contextLost) {
      gl.viewport(0, 0, faceCanvas.width, faceCanvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (textureReady && face > 0.001) {
        if (fallbackImg) fallbackImg.style.display = 'none';
        gl.useProgram(program);
        gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, faceTexture);
        const aspect = viewWidth / Math.max(1, viewHeight);
        const fov = viewHeight > viewWidth ? 38 : 34;
        const focal = 1 / Math.tan((fov * Math.PI / 180) * 0.5);
        // Match the supplied vertical-phone clip: a clear head-and-hair silhouette at
        // about 60% of the screen width, with room around it for the portal glow.
        const screenScale = viewHeight > viewWidth ? clamp((aspect / 0.64) * 0.64, 0.40, 0.60) : 1;
        // Keep a generous but unclipped companion on wide desktop windows.
        const wideScreenCompensation = viewWidth >= viewHeight ? clamp(760 / Math.max(1, viewHeight), 0.75, 1.28) : 1;
        // Strong forward travel: begin far behind the event horizon, then move toward the camera.
        const depth = synchronizedState(face).faceDepth;
        const scale = synchronizedState(face).facePlaneScale * screenScale * wideScreenCompensation;
        const yaw = (1 - face) * -0.105 + (phase === 'shown' ? Math.sin(timeSeconds * 0.31) * 0.026 : 0);
        const tilt = (1 - face) * 0.075 + (phase === 'shown' ? Math.sin(timeSeconds * 0.43) * 0.016 : 0);
        const centerY = aspect > 2.0 ? 0.105 : 0.0;
        const centerX = aspect > 2.0 ? 0.023 : 0.0;
        gl.uniform1f(uniforms.uTime, timeSeconds);
        gl.uniform1f(uniforms.uDepth, depth);
        gl.uniform1f(uniforms.uScale, scale);
        gl.uniform1f(uniforms.uYaw, yaw);
        gl.uniform1f(uniforms.uTilt, tilt);
        gl.uniform1f(uniforms.uAspect, aspect);
        gl.uniform1f(uniforms.uFocal, focal);
        gl.uniform1f(uniforms.uCenterY, centerY);
        gl.uniform1f(uniforms.uCenterX, centerX);
        gl.uniform1f(uniforms.uReveal, face);
        gl.uniform1f(uniforms.uOpacity, face);
        gl.uniform1f(uniforms.uMouth, mouthCurrent);
        gl.uniform1f(uniforms.uBlink, blink);
        gl.uniform1f(uniforms.uMood, moodCurrent);
        gl.uniform1f(uniforms.uSmile, smileCurrent);
        gl.uniform1f(uniforms.uRound, mouthRoundCurrent);
        gl.drawElements(gl.TRIANGLES, indexCount, gl.UNSIGNED_SHORT, 0);
      } else if (face > 0.001) {
        // Never leave the portal on screen alone if the GPU texture upload is delayed or fails.
        applyFallback(face, portal, now);
      } else if (fallbackImg) {
        fallbackImg.style.display = 'none';
      }
    } else if (face2dCtx) {
      drawFallbackCanvas(face, portal, now, blink);
      if (fallbackImg) fallbackImg.style.display = 'none';
    } else {
      applyFallback(face, portal, now);
    }

    if (level > 0.001 || tweenDuration > 0 || phase === 'enter' || phase === 'exit') {
      raf = requestAnimationFrame(frame);
    } else {
      if (portalCtx) portalCtx.clearRect(0, 0, viewWidth, viewHeight);
      if (gl && rendererReady) gl.clear(gl.COLOR_BUFFER_BIT);
    }
  }

  function attach(canvas, portal, fallback) {
    if (!canvas || faceCanvas) return;
    faceCanvas = canvas;
    portalCanvas = portal;
    fallbackImg = fallback;
    if (fallbackImg) {
      fallbackImg.addEventListener('load', () => {
        if (pendingShowMode) {
          const requestedMode = pendingShowMode;
          pendingShowMode = null;
          show(requestedMode);
        } else ensureLoop();
      });
      fallbackImg.addEventListener('error', () => {
        pendingShowMode = null;
        console.error('AFLĀK companion portrait failed to load; keeping the portal hidden rather than showing an empty wormhole.');
      });
    }
    portalImage = new Image();
    portalImage.decoding = 'async';
    portalImage.onload = () => { portalImageReady = true; lastPortalDraw = 0; ensureLoop(); };
    portalImage.onerror = () => { portalImageReady = false; console.warn('AFLĀK wormhole texture unavailable; using procedural portal fallback.'); };
    portalImage.src = 'assets/images/aflak-wormhole-vfx.png';
    resize();
    try {
      initWebGL(canvas, fallback);
      const layer = canvas.closest('#aflak-presence-layer');
      layer?.classList.remove('webgl-unavailable', 'css-depth-fallback');
    } catch (error) {
      useFallback(error);
    }
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('orientationchange', () => setTimeout(resize, 120), { passive: true });
  }

  window.AFLAK3D = {
    get available() { return rendererReady && textureReady && !rendererFailed; },
    attach,
    show(nextMode = 'listening') { show(nextMode); },
    hide,
    setMouth,
    setMood,
    setExpression: setMood,
    transitionMs: TRANSITION_MS,
    get mode() { return phase; },
    get reducedMotion() { return reducedMotion; },
    get engine() { return rendererReady ? 'native-webgl' : face2dCtx ? 'canvas-2d-depth-fallback' : 'css-depth-fallback'; },
    get presence() { return level; },
    get synchronizedVisualState() { return synchronizedState(level); },
    debugVisualState: synchronizedState
  };
})();
