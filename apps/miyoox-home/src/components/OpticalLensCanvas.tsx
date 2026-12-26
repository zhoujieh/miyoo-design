// Copyright (c) Meta Platforms, Inc. and affiliates.

import {useEffect, useRef, useState} from 'react';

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

// Signed distance for a Plus-Jakarta-like "o" ring (slightly thicker vertical walls)
float sdOOAnnulus(vec2 p, vec2 outerR, vec2 innerR) {
  float dOut = (length(p / outerR) - 1.0) * min(outerR.x, outerR.y);
  float dIn = (length(p / innerR) - 1.0) * min(innerR.x, innerR.y);
  return max(dOut, -dIn);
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

// Analytical Swiss architectural coordinate grid + micron ticks
float evalGrid(vec2 p, float pixelSize) {
  float majorStep = 0.24;
  float minorStep = 0.06;

  vec2 gMajor = abs(fract(p / majorStep + 0.5) - 0.5) * majorStep;
  float majorLine = 1.0 - smoothstep(pixelSize * 0.65, pixelSize * 1.45, min(gMajor.x, gMajor.y));

  vec2 gMinor = abs(fract(p / minorStep + 0.5) - 0.5) * minorStep;
  float minorLine = 1.0 - smoothstep(pixelSize * 0.55, pixelSize * 1.25, min(gMinor.x, gMinor.y));

  // Micron crosshairs at major intersections
  vec2 cell = mod(p + majorStep * 0.5, majorStep) - majorStep * 0.5;
  float crossH = step(abs(cell.x), 0.018) * (1.0 - smoothstep(pixelSize * 0.7, pixelSize * 1.5, abs(cell.y)));
  float crossV = step(abs(cell.y), 0.018) * (1.0 - smoothstep(pixelSize * 0.7, pixelSize * 1.5, abs(cell.x)));
  float crossMark = max(crossH, crossV);

  return clamp(minorLine * 0.34 + majorLine * 0.68 + crossMark * 0.9, 0.0, 1.0);
}

void main() {
  float aspect = u_res.x / max(u_res.y, 1.0);
  vec2 p = (v_uv - 0.5) * vec2(aspect, 1.0);
  float px = 1.0 / max(u_res.y, 1.0);

  // Base surface palette (90% warm paper / obsidian dark plum)
  vec3 bgLight = vec3(0.9686, 0.9529, 0.9333); // #F7F3EE
  vec3 bgDark  = vec3(0.0667, 0.0549, 0.0824); // #110E15
  vec3 bg = mix(bgLight, bgDark, u_dark);

  vec3 inkLight = vec3(0.1882, 0.1569, 0.2000); // #302833
  vec3 inkDark  = vec3(0.9686, 0.9529, 0.9333); // #F7F3EE
  vec3 ink = mix(inkLight, inkDark, u_dark);

  vec3 irisLight = vec3(0.4627, 0.3098, 0.8196); // #764FD1
  vec3 irisDark  = vec3(0.6902, 0.5686, 0.8863); // #B091E2
  vec3 iris = mix(irisLight, irisDark, u_dark);

  // Subtle paper micro-grain
  float grain = (hash21(gl_FragCoord.xy + fract(u_time * 0.07)) - 0.5) * mix(0.014, 0.018, u_dark);

  // Pointer offset in aspect-corrected space
  vec2 ptr = (u_pointer - 0.5) * vec2(aspect, 1.0);
  vec2 centerShift = ptr * 0.14;

  // Radial ripple wave on click
  vec2 ripOrigin = (u_ripplePos - 0.5) * vec2(aspect, 1.0);
  float ripDist = length(p - ripOrigin);
  float ripWave = 0.0;
  vec2 ripDisplace = vec2(0.0);
  if (u_rippleAge >= 0.0 && u_rippleAge < 1.8) {
    float radius = u_rippleAge * 0.78;
    float env = exp(-u_rippleAge * 2.15) * exp(-pow((ripDist - radius) * 14.0, 2.0));
    ripWave = sin((ripDist - radius) * 44.0) * env;
    vec2 dir = normalize(p - ripOrigin + vec2(1e-5));
    ripDisplace = dir * ripWave * 0.022;
  }

  // Twin "oó" lens centers with velocity-driven spring spacing
  float halfGap = 0.215 + u_spread * 0.028;
  vec2 c1 = vec2(-halfGap, -0.02) + centerShift;
  vec2 c2 = vec2( halfGap, -0.02) + centerShift * 1.08;

  vec2 outerR = vec2(0.195, 0.195);
  vec2 innerR = vec2(0.102, 0.114);

  float d1 = sdOOAnnulus(p - c1, outerR, innerR);
  float d2 = sdOOAnnulus(p - c2, outerR, innerR);
  float dLens = min(d1, d2);

  // Analytical gradient for smooth Snell curvature inside glass ring
  vec2 activeCenter = (d1 < d2) ? c1 : c2;
  vec2 rel = p - activeCenter;
  float rNorm = length(rel);
  vec2 radDir = rel / max(rNorm, 1e-4);

  // Glass mask & rim
  float lensMask = 1.0 - smoothstep(-px * 1.4, px * 1.4, dLens);
  float rimOuter = exp(-abs(dLens) * 78.0);

  // Curvature profile across the annulus wall (peaks in middle of ring wall)
  float wallProfile = clamp(-dLens / 0.045, 0.0, 1.0);
  float curvature = sin(wallProfile * 3.14159) * lensMask;

  // Snell refraction displacement + restrained chromatic dispersion
  vec2 refractBase = -radDir * (0.042 * curvature + 0.012 * lensMask) + ripDisplace;
  vec2 dispDelta = radDir * (0.0042 * (rimOuter + curvature * 0.55));

  float gridR = evalGrid(p + refractBase + dispDelta, px);
  float gridG = evalGrid(p + refractBase, px);
  float gridB = evalGrid(p + refractBase - dispDelta, px);

  float baseGridAlpha = mix(0.085, 0.095, u_dark);
  vec3 baseCol = bg + grain;
  vec3 gridTint = mix(baseCol, ink, baseGridAlpha);

  // Chromatic refracted grid inside glass & ripple
  vec3 refractedGrid = vec3(
    mix(baseCol.r, ink.r, baseGridAlpha * mix(1.0, 1.85, lensMask) * gridR),
    mix(baseCol.g, ink.g, baseGridAlpha * mix(1.0, 1.85, lensMask) * gridG),
    mix(baseCol.b, ink.b, baseGridAlpha * mix(1.0, 1.85, lensMask) * gridB)
  );

  // Outside glass: normal grid with ripple distortion
  float plainGrid = evalGrid(p + ripDisplace, px);
  vec3 col = mix(baseCol, gridTint, plainGrid);

  // Inside glass: optical clarity + subtle tonal glass body + Fresnel rim
  vec3 glassTint = mix(vec3(1.0, 0.996, 0.99), vec3(0.15, 0.125, 0.19), u_dark);
  vec3 glassCol = mix(refractedGrid, glassTint, mix(0.28, 0.22, u_dark));

  // Subtle directional specular highlight on top-left curve of each ring
  vec2 lightDir = normalize(vec2(-0.65, 0.76));
  float fresnel = pow(1.0 - wallProfile, 2.2) * lensMask;
  float spec = pow(max(dot(radDir, lightDir), 0.0), 4.0) * fresnel;
  vec3 rimChrom = vec3(
    spec * 0.42 + rimOuter * 0.14,
    spec * 0.36 + rimOuter * 0.11,
    spec * 0.52 + rimOuter * 0.18
  );

  glassCol += mix(rimChrom * 0.55, rimChrom * 0.72, u_dark);
  col = mix(col, glassCol, lensMask);

  // Crisp 1px optical hairline edge around glass rings
  float edgeLine = 1.0 - smoothstep(0.0, px * 1.9, abs(dLens));
  col = mix(col, ink, edgeLine * mix(0.24, 0.34, u_dark));

  // Subtle iris shimmer on ripple crest
  col = mix(col, iris, abs(ripWave) * 0.22);

  // 40-deg Iris accent prism positioned above the right "o" ring
  vec2 accentPos = c2 + vec2(0.072, 0.265);
  float dAccent = sdParallelogram(p - accentPos, 0.044, 0.046, 0.056);
  float accentMask = 1.0 - smoothstep(-px * 1.4, px * 1.4, dAccent);
  float accentSpec = (1.0 - smoothstep(0.0, px * 3.0, abs(dAccent))) * 0.32;
  vec3 accentColor = mix(iris, vec3(1.0), accentSpec * (1.0 - u_dark * 0.35));
  col = mix(col, accentColor, accentMask);

  gl_FragColor = vec4(col, 1.0);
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
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const darkRef = useRef(isDark ? 1 : 0);
  const [fallbackSvg, setFallbackSvg] = useState(false);

  useEffect(() => {
    darkRef.current = isDark ? 1 : 0;
  }, [isDark]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) {
      return;
    }

    const gl = canvas.getContext('webgl', {
      alpha: false,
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

      // Spring-damped pointer tracking
      const stiffness = 68;
      const damping = 12;
      const ax = (targetX - curX) * stiffness - velX * damping;
      const ay = (targetY - curY) * stiffness - velY * damping;
      velX += ax * dt;
      velY += ay * dt;
      curX += velX * dt;
      curY += velY * dt;

      // Velocity-driven twin-ring spring spacing
      const speed = Math.min(1.6, Math.hypot(velX, velY) * 0.55);
      const spreadAcc = (speed - spread) * 55 - spreadVel * 9.5;
      spreadVel += spreadAcc * dt;
      spread = Math.max(-0.2, Math.min(1.2, spread + spreadVel * dt));

      // Smooth theme color interpolation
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

      gl.drawArrays(gl.TRIANGLES, 0, 6);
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

  // Re-render single static frame when reduced-motion user switches theme
  useEffect(() => {
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const wrap = wrapRef.current;
    if (wrap) {
      wrap.dispatchEvent(new Event('resize'));
    }
  }, [isDark]);

  return (
    <div
      ref={wrapRef}
      className="hero-optical-stage"
      data-cursor="TRY"
      aria-label="MiYoo oó 双环光学折射透镜交互画布">
      {fallbackSvg ? (
        <svg
          className="hero-optical-canvas"
          viewBox="0 0 400 300"
          role="img"
          aria-label="MiYoo oó 光学符号">
          <g transform="translate(80, 46) scale(1.0)">
            <path
              fill="currentColor"
              fillOpacity="0.16"
              fillRule="nonzero"
              d="M60.7 190Q45 190 32.1 182.7Q19.1 175.4 11.5 162.8Q4 150.2 4 134Q4 117.8 11.5 105.2Q19.1 92.6 32 85.3Q44.8 78 60.7 78Q76.3 78 89.1 85.3Q102 92.6 109.6 105.2Q117.3 117.8 117.3 134Q117.3 150.2 109.6 162.9Q102 175.6 89.1 182.8Q76.3 190 60.7 190M60.7 166.3Q69.2 166.3 75.9 162.2Q82.6 158.1 86.5 150.8Q90.3 143.5 90.3 134Q90.3 124.7 86.5 117.4Q82.6 110.1 75.9 105.9Q69.2 101.7 60.7 101.7Q51.9 101.7 45.2 105.9Q38.5 110.1 34.6 117.4Q30.8 124.7 30.8 134Q30.8 143.5 34.6 150.8Q38.5 158.1 45.2 162.2Q51.9 166.3 60.7 166.3ZM179.5 190Q163.7 190 150.8 182.7Q137.8 175.4 130.3 162.8Q122.7 150.2 122.7 134Q122.7 117.8 130.3 105.2Q137.8 92.6 150.7 85.3Q163.5 78 179.5 78Q195 78 207.8 85.3Q220.7 92.6 228.4 105.2Q236 117.8 236 134Q236 150.2 228.4 162.9Q220.7 175.6 207.8 182.8Q195 190 179.5 190M179.5 166.3Q187.9 166.3 194.6 162.2Q201.3 158.1 205.2 150.8Q209 143.5 209 134Q209 124.7 205.2 117.4Q201.3 110.1 194.6 105.9Q187.9 101.7 179.5 101.7Q170.6 101.7 163.9 105.9Q157.2 110.1 153.3 117.4Q149.5 124.7 149.5 134Q149.5 143.5 153.3 150.8Q157.2 158.1 163.9 162.2Q170.6 166.3 179.5 166.3Z"
            />
            <path fill="var(--iris)" d="M190 65 L166 65 L198 38 L222 38 Z" />
          </g>
        </svg>
      ) : (
        <canvas ref={canvasRef} className="hero-optical-canvas" />
      )}
      <div className="hero-optical-caption">
        <span>oó / OPTICS · 40° PRISM</span>
        <span>移动折射 · 点击激起波纹</span>
      </div>
    </div>
  );
}
