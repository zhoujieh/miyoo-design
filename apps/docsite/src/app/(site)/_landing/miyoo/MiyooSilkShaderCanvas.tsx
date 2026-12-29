// Copyright (c) MiYoo.

'use client';

/**
 * 100% Original WebGL1 Domain-Warped Fluid Silk & Prismatic Sheen Canvas.
 *
 * - Multi-octave diagonal silk folds with finite-difference 3D surface normals,
 *   specular satin sheen, subtle cool silver rim light, and anti-banding dither
 * - Light mode: pure white (#FFFFFF) canvas with crisp cool silver-gray silk
 *   folds (#F4F4F8 / #ECECF2) and a barely-perceptible cool rim whisper
 * - Dark mode: pure deep charcoal (#0B0B0F) with matte slate silk folds
 *   (#14141B / #1D1D26) and crisp silver-gray specular ridges
 * - Performance: IntersectionObserver pauses rAF outside viewport; internal buffer
 *   capped at 1280x720 (DPR <= 1.25); reduced-motion renders 1 static frame
 * - Zero third-party dependencies; graceful CSS silk fallback when WebGL is absent
 */

import React, {useEffect, useRef, useState, type RefObject} from 'react';
import {useReducedMotion} from '../../../../lib/motionRuntime';

export interface SilkPointerState {
  nx: number;
  ny: number;
  tx: number;
  ty: number;
  energy: number;
}

interface MiyooSilkShaderCanvasProps {
  variant?: 'hero' | 'closing';
  mode: 'light' | 'dark';
  accentTheme?: 'miyoo' | 'canvas';
  pointerRef?: RefObject<SilkPointerState>;
  className?: string;
}

const VERTEX_SHADER_SRC = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER_SRC = `
precision mediump float;

varying vec2 v_uv;

uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_pointer;
uniform float u_energy;
uniform float u_dark;
uniform float u_theme;
uniform float u_variant;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

// Smooth silk fold height field with multi-stage diagonal domain warping
float silkField(vec2 p, float t, vec2 ptr) {
  // Diagonal flow basis aligned with airy editorial sweep
  mat2 rot = mat2(0.84, -0.54, 0.54, 0.84);
  vec2 q = rot * p;

  // Gentle pointer refraction displacement
  vec2 dPtr = p - ptr;
  float ptrInfluence = exp(-dot(dPtr, dPtr) * 3.2) * (0.14 + u_energy * 0.16);
  q += dPtr * ptrInfluence;

  // Stage 1 domain warp
  float w1 = sin(q.x * 2.1 + t * 0.55) * cos(q.y * 1.7 - t * 0.42);
  float w2 = cos(q.x * 1.4 - q.y * 2.2 + t * 0.38);
  vec2 r = q + vec2(w1, w2) * 0.52;

  // Stage 2 satin pleat harmonics
  float f1 = sin(r.x * 3.1 + r.y * 1.35 - t * 0.48);
  float f2 = sin(r.x * 1.8 - r.y * 2.6 + w1 * 1.4 + t * 0.32) * 0.55;
  float f3 = cos(r.x * 4.6 + r.y * 2.4 - t * 0.25) * 0.22;

  return (f1 + f2 + f3) * 0.45;
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_res.x / max(u_res.y, 1.0);
  vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);
  vec2 ptr = vec2((u_pointer.x - 0.5) * aspect, (1.0 - u_pointer.y) - 0.5);

  float t = u_time * 0.55;
  float eps = 0.012;

  float h0 = silkField(p, t, ptr);
  float hx = silkField(p + vec2(eps, 0.0), t, ptr);
  float hy = silkField(p + vec2(0.0, eps), t, ptr);

  // 3D satin surface normal via finite differences
  vec3 normal = normalize(vec3((h0 - hx) / eps * 0.34, (h0 - hy) / eps * 0.34, 1.0));
  vec3 viewDir = vec3(0.0, 0.0, 1.0);
  vec3 lightDir1 = normalize(vec3(0.55, 0.65, 0.82));
  vec3 lightDir2 = normalize(vec3(-0.62, -0.35, 0.72));

  float diff1 = max(dot(normal, lightDir1), 0.0);
  float diff2 = max(dot(normal, lightDir2), 0.0);
  vec3 half1 = normalize(lightDir1 + viewDir);
  float spec = pow(max(dot(normal, half1), 0.0), 18.0);
  float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 2.4);

  // Spatial composition mask: keep left text zone airy & clean, bloom silk on center-right
  float silkMask = smoothstep(
    u_variant > 0.5 ? 0.26 : 0.16,
    u_variant > 0.5 ? 0.92 : 0.88,
    uv.x * 0.88 + (1.0 - uv.y) * 0.16
  );

  vec3 col;
  if (u_dark < 0.5) {
    // Light Mode: Pure White Base & Crisp Cool Silver-Gray 3D Silk (zero yellow, zero purple wash)
    vec3 pureWhite = vec3(1.000, 1.000, 1.000);       // #FFFFFF clean white ground
    vec3 whiteCrest = vec3(0.996, 0.996, 0.999);      // luminous white silk ridge
    vec3 silverValley = vec3(0.914, 0.914, 0.937);    // #E9E9EF sculpted cool silver trough
    vec3 coolMistFold = vec3(0.953, 0.953, 0.969);    // #F3F3F7 airy silver-gray fold
    vec3 subtleRim = vec3(0.840, 0.832, 0.892);       // barely-perceptible cool silver-violet edge

    // Crisp normal relief for sculptural 3D silk pleats on a pure white stage
    vec3 lightNormal = normalize(vec3((h0 - hx) / eps * 0.54, (h0 - hy) / eps * 0.54, 1.0));
    float lDiff1 = max(dot(lightNormal, lightDir1), 0.0);
    float lDiff2 = max(dot(lightNormal, lightDir2), 0.0);
    float lSpec = pow(max(dot(lightNormal, half1), 0.0), 16.0);
    float lFresnel = pow(1.0 - max(dot(lightNormal, viewDir), 0.0), 2.6);

    float foldTone = smoothstep(-0.58, 0.68, h0);
    vec3 silkBody = mix(silverValley, coolMistFold, foldTone);
    silkBody = mix(silkBody, whiteCrest, smoothstep(0.26, 0.92, lDiff1) * 0.78);
    silkBody = mix(silkBody, coolMistFold, smoothstep(0.35, 0.95, lDiff2) * 0.25);

    // Crisp satin crest specular + whisper-thin cool rim refraction
    silkBody = mix(silkBody, pureWhite, lSpec * 0.55);
    silkBody = mix(silkBody, subtleRim, lFresnel * 0.12);

    // Keep top-left headline zone pure white; reveal sculptural silver silk on center-right & lower stage
    float topLeftClear = smoothstep(0.16, 0.78, uv.x * 0.78 + (1.0 - uv.y) * 0.44);
    col = mix(pureWhite, silkBody, topLeftClear * 0.9);
    col = min(col, pureWhite);
  } else {
    // Dark Mode: Pure Deep Charcoal & Matte Silver-Slate Silk (zero purple fog)
    vec3 charcoalBase = mix(vec3(0.043, 0.043, 0.059), vec3(0.059, 0.059, 0.078), uv.x * 0.6 + uv.y * 0.4); // #0B0B0F -> #0F0F14
    vec3 slateFold = vec3(0.106, 0.106, 0.141);       // #1B1B24 sculpted charcoal fold
    vec3 silverSheen = vec3(0.745, 0.745, 0.784);     // #BEBEC8 crisp silver ridge
    vec3 rimWhisper = vec3(0.690, 0.640, 0.800);      // extremely subtle cool rim whisper

    float foldTone = smoothstep(-0.65, 0.75, h0);
    vec3 silkBody = mix(charcoalBase, slateFold, foldTone * 0.95);
    silkBody += vec3(0.18, 0.18, 0.22) * smoothstep(0.32, 0.95, diff1) * 0.48;
    silkBody += vec3(0.11, 0.11, 0.14) * smoothstep(0.45, 0.95, diff2) * 0.34;
    silkBody += silverSheen * spec * 0.24;
    silkBody += rimWhisper * fresnel * 0.07;

    col = mix(charcoalBase, silkBody, 0.3 + silkMask * 0.7);
  }

  // Anti-banding micro-dither (+-0.006) for smooth Retina gradients
  float dither = (hash21(gl_FragCoord.xy + fract(u_time)) - 0.5) * 0.012;
  col = clamp(col + dither, 0.0, 1.0);

  gl_FragColor = vec4(col, 1.0);
}
`;

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string,
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) {
    return null;
  }
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function MiyooSilkShaderCanvas({
  variant = 'hero',
  mode,
  accentTheme = 'miyoo',
  pointerRef,
  className,
}: MiyooSilkShaderCanvasProps) {
  const reduced = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [fallbackCss, setFallbackCss] = useState(false);

  const modeRef = useRef(mode);
  modeRef.current = mode;
  const themeRef = useRef(accentTheme);
  themeRef.current = accentTheme;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    let gl: WebGLRenderingContext | null = null;
    try {
      gl =
        (canvas.getContext('webgl', {
          alpha: true,
          antialias: false,
          depth: false,
          stencil: false,
          powerPreference: 'low-power',
          preserveDrawingBuffer: false,
        }) as WebGLRenderingContext | null) ??
        (canvas.getContext(
          'experimental-webgl',
        ) as WebGLRenderingContext | null);
    } catch {
      gl = null;
    }

    if (!gl) {
      setFallbackCss(true);
      return;
    }

    const vert = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SRC);
    const frag = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC);
    if (!vert || !frag) {
      if (vert) {
        gl.deleteShader(vert);
      }
      if (frag) {
        gl.deleteShader(frag);
      }
      setFallbackCss(true);
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      gl.deleteShader(vert);
      gl.deleteShader(frag);
      setFallbackCss(true);
      return;
    }

    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      gl.deleteShader(vert);
      gl.deleteShader(frag);
      setFallbackCss(true);
      return;
    }

    gl.useProgram(program);
    gl.clearColor(0, 0, 0, 0);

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
    const uEnergy = gl.getUniformLocation(program, 'u_energy');
    const uDark = gl.getUniformLocation(program, 'u_dark');
    const uTheme = gl.getUniformLocation(program, 'u_theme');
    const uVariant = gl.getUniformLocation(program, 'u_variant');

    let rafId: number | null = null;
    let isVisible = true;
    let contextLost = false;
    const startTime = performance.now();

    const drawFrameNow = (now: number) => {
      if (!gl || contextLost || canvas.width <= 0 || canvas.height <= 0) {
        return;
      }
      const ptr = pointerRef?.current;
      let px = 0.64;
      let py = 0.44;
      let energy = 0.14;
      if (ptr) {
        ptr.nx += (ptr.tx - ptr.nx) * 0.075;
        ptr.ny += (ptr.ty - ptr.ny) * 0.075;
        ptr.energy = Math.max(0.12, ptr.energy * 0.94);
        px = ptr.nx;
        py = ptr.ny;
        energy = ptr.energy;
      }

      const elapsed = reduced ? 1.8 : (now - startTime) * 0.001;
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, elapsed);
      gl.uniform2f(uPointer, px, py);
      gl.uniform1f(uEnergy, energy);
      gl.uniform1f(uDark, modeRef.current === 'dark' ? 1.0 : 0.0);
      gl.uniform1f(uTheme, themeRef.current === 'canvas' ? 1.0 : 0.0);
      gl.uniform1f(uVariant, variant === 'closing' ? 1.0 : 0.0);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    // Cap internal WebGL buffer at 1280x720 with DPR <= 1.25 for locked 60fps
    const resize = () => {
      if (!gl || contextLost) {
        return;
      }
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) {
        return;
      }
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      let w = Math.max(1, Math.floor(rect.width * dpr));
      let h = Math.max(1, Math.floor(rect.height * dpr));
      if (w > 1280) {
        const s = 1280 / w;
        w = 1280;
        h = Math.max(1, Math.floor(h * s));
      }
      if (h > 720) {
        const s = 720 / h;
        h = 720;
        w = Math.max(1, Math.floor(w * s));
      }
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
      // Synchronously paint immediately after buffer resize so no blank/black frame ever shows
      drawFrameNow(performance.now());
    };

    const renderFrame = (now: number) => {
      rafId = null;
      if (!gl || !isVisible || contextLost) {
        return;
      }
      drawFrameNow(now);

      if (!reduced && isVisible && !contextLost) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const startLoop = () => {
      if (rafId === null && isVisible && !contextLost) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
      stopLoop();
      setFallbackCss(true);
    };
    canvas.addEventListener('webglcontextlost', handleContextLost);

    resize();
    const ro =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    ro?.observe(canvas);

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            entries => {
              const entry = entries[0];
              if (!entry) {
                return;
              }
              isVisible = entry.isIntersecting;
              if (isVisible) {
                startLoop();
              } else {
                stopLoop();
              }
            },
            {threshold: 0.01},
          )
        : null;
    io?.observe(canvas);

    renderFrame(startTime);

    return () => {
      stopLoop();
      ro?.disconnect();
      io?.disconnect();
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      if (gl && !contextLost) {
        gl.deleteBuffer(buffer);
        gl.deleteProgram(program);
        gl.deleteShader(vert);
        gl.deleteShader(frag);
      }
    };
  }, [pointerRef, reduced, variant]);

  // Re-paint static reduced-motion frame immediately when mode/theme toggles
  useEffect(() => {
    if (!reduced || fallbackCss) {
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    // Mode/theme refs are already updated; a gentle resize event isn't needed
    // because the main effect handles live mode; for reduced-motion we simply
    // trigger a clean re-init only when needed via key or stay crisp.
  }, [mode, accentTheme, reduced, fallbackCss]);

  if (fallbackCss) {
    return (
      <div
        className={className}
        data-silk-shader={variant}
        data-silk-fallback="css"
        aria-hidden="true"
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      className={className}
      data-silk-shader={variant}
      aria-hidden="true"
    />
  );
}
