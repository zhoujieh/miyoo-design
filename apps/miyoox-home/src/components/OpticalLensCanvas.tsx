// Copyright (c) Meta Platforms, Inc. and affiliates.

import {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {useLocale} from '../i18n/LocaleContext';

interface OpticalLensCanvasProps {
  isDark: boolean;
}

const VERTEX_SHADER = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision highp float;

varying vec2 v_uv;

uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_pointer;
uniform float u_spread;
uniform vec2 u_ripplePos;
uniform float u_rippleAge;
uniform float u_dark;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

// Smooth Plus-Jakarta-like "o" ring SDF (upright inner oval aperture)
float sdOOAnnulus(vec2 p, vec2 outerR, vec2 innerR) {
  float dOut = (length(p / outerR) - 1.0) * min(outerR.x, outerR.y);
  float dIn = (length(p / innerR) - 1.0) * min(innerR.x, innerR.y);
  return max(dOut, -dIn);
}

// Smooth minimum so twin lenses never create a sharp normal discontinuity
float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

// Signed distance for 40-deg parallelogram accent prism
float sdParallelogram(vec2 p, float wi, float he, float sk) {
  vec2 e = vec2(sk, he);
  p = (p.y < 0.0) ? -p : p;
  vec2 w = p - e;
  w.x -= clamp(w.x, -wi, wi);
  vec2 d = vec2(dot(w, w), -w.y);
  float s = p.x * e.y - p.y * e.x;
  p = (s < 0.0) ? -p : p;
  vec2 v = p - vec2(wi, 0.0);
  v -= e * clamp(dot(v, e) / dot(e, e), -1.0, 1.0);
  d = min(d, vec2(dot(v, v), wi * he - abs(s)));
  return sqrt(d.x) * sign(-d.y);
}

// Analytical Swiss coordinate grid + subtle crosshairs
float evalGrid(vec2 p, float pixelSize) {
  float majorStep = 0.24;
  float minorStep = 0.06;

  vec2 gMajor = abs(fract(p / majorStep + 0.5) - 0.5) * majorStep;
  float majorLine = 1.0 - smoothstep(pixelSize * 0.7, pixelSize * 1.6, min(gMajor.x, gMajor.y));

  vec2 gMinor = abs(fract(p / minorStep + 0.5) - 0.5) * minorStep;
  float minorLine = 1.0 - smoothstep(pixelSize * 0.6, pixelSize * 1.4, min(gMinor.x, gMinor.y));

  vec2 cell = mod(p + majorStep * 0.5, majorStep) - majorStep * 0.5;
  float crossH = step(abs(cell.x), 0.016) * (1.0 - smoothstep(pixelSize * 0.7, pixelSize * 1.5, abs(cell.y)));
  float crossV = step(abs(cell.y), 0.016) * (1.0 - smoothstep(pixelSize * 0.7, pixelSize * 1.5, abs(cell.x)));
  float crossMark = max(crossH, crossV);

  return clamp(minorLine * 0.30 + majorLine * 0.62 + crossMark * 0.85, 0.0, 1.0);
}

// Continuous dome height field for one glass ring so refraction is C1-smooth everywhere
float ringDome(vec2 p, vec2 outerR, vec2 innerR) {
  float d = sdOOAnnulus(p, outerR, innerR);
  // Half-width of annulus wall is ~0.045; smooth parabolic profile drops to 0 at both edges
  float t = clamp(-d / 0.046, 0.0, 1.0);
  return smoothstep(0.0, 1.0, t) * (1.0 - 0.18 * t);
}

void main() {
  float aspect = u_res.x / max(u_res.y, 1.0);
  vec2 p = (v_uv - 0.5) * vec2(aspect, 1.0);
  float px = 1.0 / max(u_res.y, 1.0);

  // Seamless 4-edge fade mask so the background grid dissolves into page surface with zero box edge
  float edgeX = smoothstep(0.0, 0.18, v_uv.x) * smoothstep(1.0, 0.82, v_uv.x);
  float edgeY = smoothstep(0.0, 0.18, v_uv.y) * smoothstep(1.0, 0.82, v_uv.y);
  float canvasFade = edgeX * edgeY;

  // Base surface palette (exact match to #F8F8FA / #0A0A0D)
  vec3 bgLight = vec3(0.972549, 0.972549, 0.980392);
  vec3 bgDark  = vec3(0.039216, 0.039216, 0.050980);
  vec3 bg = mix(bgLight, bgDark, u_dark);

  vec3 inkLight = vec3(0.078431, 0.074510, 0.094118);
  vec3 inkDark  = vec3(0.960784, 0.960784, 0.968627);
  vec3 ink = mix(inkLight, inkDark, u_dark);

  vec3 irisLight = vec3(0.462745, 0.309804, 0.819608);
  vec3 irisDark  = vec3(0.690196, 0.568627, 0.886275);
  vec3 iris = mix(irisLight, irisDark, u_dark);

  // Subtle grain feathered out at canvas edges so boundary is 100% invisible
  float grain = (hash21(gl_FragCoord.xy + fract(u_time * 0.06)) - 0.5) * mix(0.011, 0.014, u_dark) * canvasFade;

  // Pointer offset in aspect-corrected space
  vec2 ptr = (u_pointer - 0.5) * vec2(aspect, 1.0);
  vec2 centerShift = ptr * 0.12;

  // Radial ripple wave on click (also feathered by canvasFade)
  vec2 ripOrigin = (u_ripplePos - 0.5) * vec2(aspect, 1.0);
  float ripDist = length(p - ripOrigin);
  float ripWave = 0.0;
  vec2 ripDisplace = vec2(0.0);
  if (u_rippleAge >= 0.0 && u_rippleAge < 1.8) {
    float radius = u_rippleAge * 0.72;
    float env = exp(-u_rippleAge * 2.2) * exp(-pow((ripDist - radius) * 13.0, 2.0)) * canvasFade;
    ripWave = sin((ripDist - radius) * 38.0) * env;
    vec2 dir = normalize(p - ripOrigin + vec2(1e-5));
    ripDisplace = dir * ripWave * 0.018;
  }

  // Twin "oó" lens centers with velocity-driven spring spacing
  float halfGap = 0.215 + u_spread * 0.026;
  vec2 c1 = vec2(-halfGap, -0.025) + centerShift;
  vec2 c2 = vec2( halfGap, -0.025) + centerShift * 1.07;

  vec2 outerR = vec2(0.195, 0.195);
  vec2 innerR = vec2(0.102, 0.114);

  float d1 = sdOOAnnulus(p - c1, outerR, innerR);
  float d2 = sdOOAnnulus(p - c2, outerR, innerR);
  float dLens = smin(d1, d2, 0.012);

  // Compute C1-continuous surface gradient via finite differences on the smooth dome height
  float eps = 0.004;
  float hC = max(ringDome(p - c1, outerR, innerR), ringDome(p - c2, outerR, innerR));
  float hX = max(ringDome(p + vec2(eps, 0.0) - c1, outerR, innerR), ringDome(p + vec2(eps, 0.0) - c2, outerR, innerR));
  float hY = max(ringDome(p + vec2(0.0, eps) - c1, outerR, innerR), ringDome(p + vec2(0.0, eps) - c2, outerR, innerR));
  vec2 surfGrad = vec2(hX - hC, hY - hC) / eps;

  float lensMask = 1.0 - smoothstep(-px * 1.5, px * 1.5, dLens);
  float rimSoft = exp(-abs(dLens) * 72.0);

  // Smooth Snell curvature displacement (zero abrupt kink at edges)
  vec2 refractBase = -surfGrad * 0.0028 * lensMask + ripDisplace;
  vec2 dispDelta = surfGrad * 0.00038 * lensMask;

  float gridR = evalGrid(p + refractBase + dispDelta, px) * canvasFade;
  float gridG = evalGrid(p + refractBase, px) * canvasFade;
  float gridB = evalGrid(p + refractBase - dispDelta, px) * canvasFade;

  float baseGridAlpha = mix(0.08, 0.09, u_dark);
  vec3 baseCol = bg + grain;
  vec3 gridTint = mix(baseCol, ink, baseGridAlpha);

  // Chromatic refracted grid inside glass
  float lensBoost = mix(1.0, 1.55, lensMask);
  vec3 refractedGrid = vec3(
    mix(baseCol.r, ink.r, baseGridAlpha * lensBoost * gridR),
    mix(baseCol.g, ink.g, baseGridAlpha * lensBoost * gridG),
    mix(baseCol.b, ink.b, baseGridAlpha * lensBoost * gridB)
  );

  float plainGrid = evalGrid(p + ripDisplace, px) * canvasFade;
  vec3 col = mix(baseCol, gridTint, plainGrid);

  // Subtle tonal glass body + smooth directional Fresnel highlight
  vec3 glassTint = mix(vec3(1.0, 0.996, 0.99), vec3(0.14, 0.115, 0.18), u_dark);
  vec3 glassCol = mix(refractedGrid, glassTint, mix(0.24, 0.20, u_dark));

  vec2 norm2d = normalize(surfGrad + vec2(1e-5));
  vec2 lightDir = normalize(vec2(-0.62, 0.78));
  float slopeMag = clamp(length(surfGrad) * 0.06, 0.0, 1.0);
  float spec = pow(max(dot(norm2d, lightDir), 0.0), 3.0) * slopeMag * lensMask;
  vec3 rimChrom = vec3(
    spec * 0.34 + rimSoft * 0.10,
    spec * 0.30 + rimSoft * 0.09,
    spec * 0.44 + rimSoft * 0.14
  );

  glassCol += mix(rimChrom * 0.52, rimChrom * 0.68, u_dark);
  col = mix(col, glassCol, lensMask);

  // Crisp optical hairline edge around glass rings
  float edgeLine = 1.0 - smoothstep(0.0, px * 1.9, abs(dLens));
  col = mix(col, ink, edgeLine * mix(0.22, 0.30, u_dark));

  // Subtle iris shimmer on ripple crest
  col = mix(col, iris, abs(ripWave) * 0.22);

  // 40-deg Iris accent prism — SINGLE GEOMETRIC SSOT across all MiYoó marks.
  // Relative to right "o" bbox (D = 2 * 0.195 = 0.390):
  //   centerX = cx + 0.1846W (+0.072), bottomY = maxY + 0.0615H (+0.024 gap),
  //   height = 0.2359H (h = 0.092), w/h = 0.088/0.092, dx/h = 0.112/0.092 (39.4° ≈ 40°).
  vec2 accentPos = c2 + vec2(0.072, 0.265);
  float dAccent = sdParallelogram(p - accentPos, 0.044, 0.046, 0.056);
  float accentMask = 1.0 - smoothstep(-px * 1.4, px * 1.4, dAccent);
  float accentSpec = (1.0 - smoothstep(0.0, px * 3.0, abs(dAccent))) * 0.28;
  vec3 accentColor = mix(iris, vec3(1.0), accentSpec * (1.0 - u_dark * 0.35));
  col = mix(col, accentColor, accentMask);

  // Premultiplied transparent dissolution: let volumetric LightRays shine
  // directly behind the Swiss grid while keeping frosted glass rings opaque-rich.
  float bgPresence = clamp(plainGrid * baseGridAlpha * 3.2 * canvasFade + abs(ripWave) * 0.35 * canvasFade, 0.0, 0.55);
  float glassPresence = clamp(lensMask * 0.94 + edgeLine * 0.72 + accentMask, 0.0, 1.0);
  float finalAlpha = clamp(max(bgPresence, glassPresence) * max(canvasFade, max(lensMask, accentMask)), 0.0, 1.0);
  vec3 outCol = mix(ink, col, clamp(lensMask + accentMask + edgeLine * 0.5, 0.0, 1.0));
  gl_FragColor = vec4(outCol * finalAlpha, finalAlpha);
}
`;

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  src: string,
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) {
    return null;
  }
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function OpticalLensCanvas({isDark}: OpticalLensCanvasProps) {
  const {isZh} = useLocale();
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const darkRef = useRef(isDark ? 1 : 0);
  const syncThemeDrawRef = useRef<((darkVal: number) => void) | null>(null);
  const [fallbackSvg, setFallbackSvg] = useState(false);

  useLayoutEffect(() => {
    const nextDark = isDark ? 1 : 0;
    darkRef.current = nextDark;
    syncThemeDrawRef.current?.(nextDark);
  }, [isDark]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) {
      return;
    }

    const gl = canvas.getContext('webgl', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: true,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
    });

    if (!gl) {
      setFallbackSvg(true);
      return;
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) {
      setFallbackSvg(true);
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      setFallbackSvg(true);
      return;
    }
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      setFallbackSvg(true);
      return;
    }

    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );

    const posLoc = gl.getAttribLocation(program, 'a_pos');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(program, 'u_res');
    const uTime = gl.getUniformLocation(program, 'u_time');
    const uPointer = gl.getUniformLocation(program, 'u_pointer');
    const uSpread = gl.getUniformLocation(program, 'u_spread');
    const uRipplePos = gl.getUniformLocation(program, 'u_ripplePos');
    const uRippleAge = gl.getUniformLocation(program, 'u_rippleAge');
    const uDark = gl.getUniformLocation(program, 'u_dark');

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    let width = 1;
    let height = 1;
    let targetX = 0.5;
    let targetY = 0.5;
    let curX = 0.5;
    let curY = 0.5;
    let velX = 0;
    let velY = 0;
    let spread = 0;
    let spreadVel = 0;
    let rippleX = 0.5;
    let rippleY = 0.5;
    let rippleStart = -10;
    let darkSmooth = darkRef.current;
    let visible = true;
    let rafId = 0;
    let lastTs = performance.now();

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(1, Math.round(rect.width * dpr));
      height = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, width, height);
    };

    const drawFrame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      const stiffness = 64;
      const damping = 12;
      const ax = (targetX - curX) * stiffness - velX * damping;
      const ay = (targetY - curY) * stiffness - velY * damping;
      velX += ax * dt;
      velY += ay * dt;
      curX += velX * dt;
      curY += velY * dt;

      const speed = Math.min(1.5, Math.hypot(velX, velY) * 0.5);
      const spreadAcc = (speed - spread) * 52 - spreadVel * 9.5;
      spreadVel += spreadAcc * dt;
      spread = Math.max(-0.2, Math.min(1.1, spread + spreadVel * dt));

      darkSmooth += (darkRef.current - darkSmooth) * Math.min(1, dt * 10);

      const timeSec = now * 0.001;
      const rippleAge = rippleStart > 0 ? timeSec - rippleStart : -1.0;

      gl.uniform2f(uRes, width, height);
      gl.uniform1f(uTime, timeSec);
      gl.uniform2f(uPointer, curX, curY);
      gl.uniform1f(uSpread, spread);
      gl.uniform2f(uRipplePos, rippleX, rippleY);
      gl.uniform1f(uRippleAge, rippleAge);
      gl.uniform1f(uDark, reducedMotion ? darkRef.current : darkSmooth);

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    syncThemeDrawRef.current = (darkVal: number) => {
      darkSmooth = darkVal;
      drawFrame(performance.now());
    };

    const loop = (now: number) => {
      rafId = 0;
      if (!visible) {
        return;
      }
      drawFrame(now);
      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(loop);
      }
    };

    const startLoop = () => {
      if (reducedMotion) {
        drawFrame(performance.now());
        return;
      }
      if (!rafId && visible) {
        lastTs = performance.now();
        rafId = window.requestAnimationFrame(loop);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (reducedMotion) {
        return;
      }
      const rect = wrap.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) {
        return;
      }
      targetX = Math.max(
        0,
        Math.min(1, (event.clientX - rect.left) / rect.width),
      );
      targetY = Math.max(
        0,
        Math.min(1, 1 - (event.clientY - rect.top) / rect.height),
      );
    };

    const onPointerLeave = () => {
      targetX = 0.5;
      targetY = 0.5;
    };

    const onPointerDown = (event: PointerEvent) => {
      if (reducedMotion) {
        return;
      }
      const rect = wrap.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) {
        return;
      }
      rippleX = Math.max(
        0,
        Math.min(1, (event.clientX - rect.left) / rect.width),
      );
      rippleY = Math.max(
        0,
        Math.min(1, 1 - (event.clientY - rect.top) / rect.height),
      );
      rippleStart = performance.now() * 0.001;
    };

    const observer = new IntersectionObserver(
      entries => {
        visible = Boolean(entries[0]?.isIntersecting);
        if (visible) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      {threshold: 0.02},
    );

    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (reducedMotion) {
        drawFrame(performance.now());
      }
    });

    resize();
    observer.observe(wrap);
    resizeObserver.observe(wrap);
    wrap.addEventListener('pointermove', onPointerMove, {passive: true});
    wrap.addEventListener('pointerleave', onPointerLeave, {passive: true});
    wrap.addEventListener('pointerdown', onPointerDown, {passive: true});
    startLoop();

    return () => {
      syncThemeDrawRef.current = null;
      stopLoop();
      observer.disconnect();
      resizeObserver.disconnect();
      wrap.removeEventListener('pointermove', onPointerMove);
      wrap.removeEventListener('pointerleave', onPointerLeave);
      wrap.removeEventListener('pointerdown', onPointerDown);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      className="hero-optical-stage"
      data-cursor="TRY"
      aria-label={
        isZh
          ? 'MiYoo oó 双环光学折射透镜交互画布'
          : 'MiYoo oó optical lens canvas'
      }>
      {fallbackSvg ? (
        <svg
          className="hero-optical-canvas"
          viewBox="0 0 400 300"
          role="img"
          aria-label={isZh ? 'MiYoo oó 光学符号' : 'MiYoo oó optical symbol'}>
          <g transform="translate(80, 46) scale(1.0)">
            <path
              fill="currentColor"
              fillOpacity="0.16"
              fillRule="nonzero"
              d="M60.7 190Q45 190 32.1 182.7Q19.1 175.4 11.5 162.8Q4 150.2 4 134Q4 117.8 11.5 105.2Q19.1 92.6 32 85.3Q44.8 78 60.7 78Q76.3 78 89.1 85.3Q102 92.6 109.6 105.2Q117.3 117.8 117.3 134Q117.3 150.2 109.6 162.9Q102 175.6 89.1 182.8Q76.3 190 60.7 190M60.7 166.3Q69.2 166.3 75.9 162.2Q82.6 158.1 86.5 150.8Q90.3 143.5 90.3 134Q90.3 124.7 86.5 117.4Q82.6 110.1 75.9 105.9Q69.2 101.7 60.7 101.7Q51.9 101.7 45.2 105.9Q38.5 110.1 34.6 117.4Q30.8 124.7 30.8 134Q30.8 143.5 34.6 150.8Q38.5 158.1 45.2 162.2Q51.9 166.3 60.7 166.3ZM179.5 190Q163.7 190 150.8 182.7Q137.8 175.4 130.3 162.8Q122.7 150.2 122.7 134Q122.7 117.8 130.3 105.2Q137.8 92.6 150.7 85.3Q163.5 78 179.5 78Q195 78 207.8 85.3Q220.7 92.6 228.4 105.2Q236 117.8 236 134Q236 150.2 228.4 162.9Q220.7 175.6 207.8 182.8Q195 190 179.5 190M179.5 166.3Q187.9 166.3 194.6 162.2Q201.3 158.1 205.2 150.8Q209 143.5 209 134Q209 124.7 205.2 117.4Q201.3 110.1 194.6 105.9Q187.9 101.7 179.5 101.7Q170.6 101.7 163.9 105.9Q157.2 110.1 153.3 117.4Q149.5 124.7 149.5 134Q149.5 143.5 153.3 150.8Q157.2 158.1 163.9 162.2Q170.6 166.3 179.5 166.3Z"
            />
            <path
              fill="var(--iris)"
              d="M196.82 71.11 L171.55 71.11 L203.71 44.69 L228.98 44.69 Z"
            />
          </g>
        </svg>
      ) : (
        <canvas ref={canvasRef} className="hero-optical-canvas" />
      )}
    </div>
  );
}
