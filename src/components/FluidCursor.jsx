'use client';

import { useEffect, useRef } from 'react';
import { isDarkScheme, subscribeTheme } from '../utils/theme.js';

const DARK_PALETTE = [
  [1.0, 0.36, 0.38],
  [1.0, 0.76, 0.24],
];

const LIGHT_PALETTE = [
  [0.82, 0.14, 0.20],
  [0.76, 0.46, 0.04],
];

const SIM_RES = 128;
const DYE_RES = 256;
const PRESSURE_ITERS = 10;
const CURL_STRENGTH = 16.0;
const VEL_DISSIPATION = 1.8;
const DYE_DISSIPATION = 2.8;
const IDLE_TIMEOUT_MS = 2500;

const VERT = `#version 300 es
out vec2 vUv;
void main() {
  vec2 p = vec2((gl_VertexID == 1) ? 3.0 : -1.0, (gl_VertexID == 2) ? 3.0 : -1.0);
  vUv = p * 0.5 + 0.5;
  gl_Position = vec4(p, 0.0, 1.0);
}`;

const SPLAT_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTarget;
uniform float uAspect;
uniform vec2 uPoint;
uniform vec3 uValue;
uniform float uRadius;
out vec4 outColor;
void main() {
  vec2 p = vUv - uPoint;
  p.x *= uAspect;
  float splat = exp(-dot(p, p) / uRadius);
  vec3 base = texture(uTarget, vUv).xyz;
  outColor = vec4(base + splat * uValue, 1.0);
}`;

const CURL_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uVelocity;
uniform vec2 uTexelSize;
out vec4 outColor;
void main() {
  float L = texture(uVelocity, vUv - vec2(uTexelSize.x, 0.0)).y;
  float R = texture(uVelocity, vUv + vec2(uTexelSize.x, 0.0)).y;
  float T = texture(uVelocity, vUv + vec2(0.0, uTexelSize.y)).x;
  float B = texture(uVelocity, vUv - vec2(0.0, uTexelSize.y)).x;
  float vorticity = R - L - T + B;
  outColor = vec4(0.5 * vorticity, 0.0, 0.0, 1.0);
}`;

const VORTICITY_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uVelocity;
uniform sampler2D uCurl;
uniform vec2 uTexelSize;
uniform float uCurlStrength;
uniform float uDt;
out vec4 outColor;
void main() {
  float L = texture(uCurl, vUv - vec2(uTexelSize.x, 0.0)).x;
  float R = texture(uCurl, vUv + vec2(uTexelSize.x, 0.0)).x;
  float T = texture(uCurl, vUv + vec2(0.0, uTexelSize.y)).x;
  float B = texture(uCurl, vUv - vec2(0.0, uTexelSize.y)).x;
  float C = texture(uCurl, vUv).x;
  vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
  force /= length(force) + 0.0001;
  force *= uCurlStrength * C;
  force.y *= -1.0;
  vec2 vel = texture(uVelocity, vUv).xy;
  outColor = vec4(clamp(vel + force * uDt, -5.0, 5.0), 0.0, 1.0);
}`;

const DIVERGENCE_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uVelocity;
uniform vec2 uTexelSize;
out vec4 outColor;
void main() {
  vec2 C = texture(uVelocity, vUv).xy;
  float L = texture(uVelocity, vUv - vec2(uTexelSize.x, 0.0)).x;
  float R = texture(uVelocity, vUv + vec2(uTexelSize.x, 0.0)).x;
  float T = texture(uVelocity, vUv + vec2(0.0, uTexelSize.y)).y;
  float B = texture(uVelocity, vUv - vec2(0.0, uTexelSize.y)).y;
  if (vUv.x - uTexelSize.x < 0.0) L = -C.x;
  if (vUv.x + uTexelSize.x > 1.0) R = -C.x;
  if (vUv.y + uTexelSize.y > 1.0) T = -C.y;
  if (vUv.y - uTexelSize.y < 0.0) B = -C.y;
  float div = 0.5 * (R - L + T - B);
  outColor = vec4(div, 0.0, 0.0, 1.0);
}`;

const PRESSURE_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uPressure;
uniform sampler2D uDivergence;
uniform vec2 uTexelSize;
out vec4 outColor;
void main() {
  float L = texture(uPressure, vUv - vec2(uTexelSize.x, 0.0)).x;
  float R = texture(uPressure, vUv + vec2(uTexelSize.x, 0.0)).x;
  float T = texture(uPressure, vUv + vec2(0.0, uTexelSize.y)).x;
  float B = texture(uPressure, vUv - vec2(0.0, uTexelSize.y)).x;
  float div = texture(uDivergence, vUv).x;
  float p = (L + R + B + T - div) * 0.25;
  outColor = vec4(p, 0.0, 0.0, 1.0);
}`;

const CLEAR_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTexture;
uniform float uValue;
out vec4 outColor;
void main() {
  outColor = uValue * texture(uTexture, vUv);
}`;

const GRADIENT_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uPressure;
uniform sampler2D uVelocity;
uniform vec2 uTexelSize;
out vec4 outColor;
void main() {
  float L = texture(uPressure, vUv - vec2(uTexelSize.x, 0.0)).x;
  float R = texture(uPressure, vUv + vec2(uTexelSize.x, 0.0)).x;
  float T = texture(uPressure, vUv + vec2(0.0, uTexelSize.y)).x;
  float B = texture(uPressure, vUv - vec2(0.0, uTexelSize.y)).x;
  vec2 vel = texture(uVelocity, vUv).xy;
  vel -= vec2(R - L, T - B) * 0.5;
  outColor = vec4(vel, 0.0, 1.0);
}`;

const ADVECT_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uVelocity;
uniform sampler2D uSource;
uniform float uDt;
uniform float uDissipation;
out vec4 outColor;
void main() {
  vec2 coord = vUv - uDt * texture(uVelocity, vUv).xy;
  outColor = texture(uSource, coord) / (1.0 + uDissipation * uDt);
}`;

const DISPLAY_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uDye;
uniform vec2 uTexelSize;
uniform float uDark;
out vec4 outColor;
void main() {
  vec3 c = max(texture(uDye, vUv).rgb, 0.0);
  float lC = length(c);
  float L = length(max(texture(uDye, vUv - vec2(uTexelSize.x, 0.0)).rgb, 0.0));
  float R = length(max(texture(uDye, vUv + vec2(uTexelSize.x, 0.0)).rgb, 0.0));
  float T = length(max(texture(uDye, vUv + vec2(0.0, uTexelSize.y)).rgb, 0.0));
  float B = length(max(texture(uDye, vUv - vec2(0.0, uTexelSize.y)).rgb, 0.0));
  vec2 grad = vec2(R - L, T - B);
  vec3 normal = normalize(vec3(-grad.x, -grad.y, 0.35));
  float spec = pow(max(dot(normal, normalize(vec3(0.35, 0.65, 1.0))), 0.0), 8.0);
  float edge = smoothstep(0.015, 0.25, length(grad));

  float intensity = max(c.r, max(c.g, c.b));
  vec3 hue = c / max(intensity, 0.0001);
  vec3 glass = uDark > 0.5
    ? mix(hue * 0.90, vec3(0.98, 0.96, 0.95), spec * 0.35 + edge * 0.22)
    : mix(hue * 0.68, vec3(0.22, 0.20, 0.20), edge * 0.20) + vec3(0.16) * spec;

  float bodyAlpha = intensity * (uDark > 0.5 ? 0.46 : 0.54);
  float rimAlpha = (edge * 0.22 + spec * (uDark > 0.5 ? 0.14 : 0.10)) * smoothstep(0.015, 0.16, lC);
  float alpha = clamp(bodyAlpha + rimAlpha, 0.0, uDark > 0.5 ? 0.50 : 0.56);
  outColor = vec4(glass, alpha);
}`;

function samplePalette(palette, t) {
  const n = palette.length;
  const wrapped = ((t % n) + n) % n;
  const i0 = Math.floor(wrapped);
  const i1 = (i0 + 1) % n;
  const f = wrapped - i0;
  const a = palette[i0];
  const b = palette[i1];
  return [
    a[0] + (b[0] - a[0]) * f,
    a[1] + (b[1] - a[1]) * f,
    a[2] + (b[2] - a[2]) * f,
  ];
}

function createWebGLFluid(canvas) {
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    premultipliedAlpha: false,
    preserveDrawingBuffer: false,
  });
  if (!gl) return null;

  const hasFloat =
    gl.getExtension('EXT_color_buffer_float') ||
    gl.getExtension('EXT_color_buffer_half_float');
  if (!hasFloat) return null;

  const compile = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      gl.deleteShader(s);
      return null;
    }
    return s;
  };

  const link = (fragSrc) => {
    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, fragSrc);
    if (!vs || !fs) return null;
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog);
      return null;
    }
    const uniforms = {};
    const count = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < count; i++) {
      const info = gl.getActiveUniform(prog, i);
      uniforms[info.name] = gl.getUniformLocation(prog, info.name);
    }
    return { prog, uniforms };
  };

  const programs = {
    splat: link(SPLAT_FRAG),
    clear: link(CLEAR_FRAG),
    curl: link(CURL_FRAG),
    vorticity: link(VORTICITY_FRAG),
    divergence: link(DIVERGENCE_FRAG),
    pressure: link(PRESSURE_FRAG),
    gradient: link(GRADIENT_FRAG),
    advect: link(ADVECT_FRAG),
    display: link(DISPLAY_FRAG),
  };
  if (Object.values(programs).some((p) => !p)) return null;

  const createFBO = (w, h, filter) => {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);

    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
      return null;
    }
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    return {
      tex,
      fbo,
      w,
      h,
      texelX: 1 / w,
      texelY: 1 / h,
      attach(unit) {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        return unit;
      },
    };
  };

  const createDoubleFBO = (w, h, filter) => {
    const fbo1 = createFBO(w, h, filter);
    const fbo2 = createFBO(w, h, filter);
    if (!fbo1 || !fbo2) return null;
    return {
      read: fbo1,
      write: fbo2,
      w,
      h,
      texelX: fbo1.texelX,
      texelY: fbo1.texelY,
      swap() {
        const tmp = this.read;
        this.read = this.write;
        this.write = tmp;
      },
    };
  };

  const aspect = Math.max(1, canvas.width) / Math.max(1, canvas.height);
  const simW = aspect >= 1 ? Math.round(SIM_RES * aspect) : SIM_RES;
  const simH = aspect >= 1 ? SIM_RES : Math.round(SIM_RES / aspect);
  const dyeW = aspect >= 1 ? Math.round(DYE_RES * aspect) : DYE_RES;
  const dyeH = aspect >= 1 ? DYE_RES : Math.round(DYE_RES / aspect);

  const velocity = createDoubleFBO(simW, simH, gl.LINEAR);
  const dye = createDoubleFBO(dyeW, dyeH, gl.LINEAR);
  const divergence = createFBO(simW, simH, gl.NEAREST);
  const curl = createFBO(simW, simH, gl.NEAREST);
  const pressure = createDoubleFBO(simW, simH, gl.NEAREST);
  if (!velocity || !dye || !divergence || !curl || !pressure) return null;

  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);

  const blit = (target) => {
    if (target) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
      gl.viewport(0, 0, target.w, target.h);
    } else {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const clearAll = () => {
    for (const f of [velocity.read, velocity.write, dye.read, dye.write, pressure.read, pressure.write, curl, divergence]) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, f.fbo);
      gl.viewport(0, 0, f.w, f.h);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT);
  };

  const splat = (px, py, dx, dy, color) => {
    const p = programs.splat;
    const ratio = canvas.width / Math.max(1, canvas.height);
    gl.useProgram(p.prog);
    gl.uniform1f(p.uniforms.uAspect, ratio);
    gl.uniform2f(p.uniforms.uPoint, px, py);

    gl.uniform1i(p.uniforms.uTarget, velocity.read.attach(0));
    gl.uniform3f(p.uniforms.uValue, dx, dy, 0.0);
    gl.uniform1f(p.uniforms.uRadius, 0.0002);
    blit(velocity.write);
    velocity.swap();

    gl.uniform1i(p.uniforms.uTarget, dye.read.attach(0));
    gl.uniform3f(p.uniforms.uValue, color[0], color[1], color[2]);
    gl.uniform1f(p.uniforms.uRadius, 0.0005);
    blit(dye.write);
    dye.swap();
  };

  const step = (dt, isDark) => {
    gl.disable(gl.BLEND);

    let p = programs.curl;
    gl.useProgram(p.prog);
    gl.uniform2f(p.uniforms.uTexelSize, velocity.texelX, velocity.texelY);
    gl.uniform1i(p.uniforms.uVelocity, velocity.read.attach(0));
    blit(curl);

    p = programs.vorticity;
    gl.useProgram(p.prog);
    gl.uniform2f(p.uniforms.uTexelSize, velocity.texelX, velocity.texelY);
    gl.uniform1i(p.uniforms.uVelocity, velocity.read.attach(0));
    gl.uniform1i(p.uniforms.uCurl, curl.attach(1));
    gl.uniform1f(p.uniforms.uCurlStrength, CURL_STRENGTH);
    gl.uniform1f(p.uniforms.uDt, dt);
    blit(velocity.write);
    velocity.swap();

    p = programs.divergence;
    gl.useProgram(p.prog);
    gl.uniform2f(p.uniforms.uTexelSize, velocity.texelX, velocity.texelY);
    gl.uniform1i(p.uniforms.uVelocity, velocity.read.attach(0));
    blit(divergence);

    p = programs.clear;
    gl.useProgram(p.prog);
    gl.uniform1i(p.uniforms.uTexture, pressure.read.attach(0));
    gl.uniform1f(p.uniforms.uValue, 0.8);
    blit(pressure.write);
    pressure.swap();

    p = programs.pressure;
    gl.useProgram(p.prog);
    gl.uniform2f(p.uniforms.uTexelSize, velocity.texelX, velocity.texelY);
    gl.uniform1i(p.uniforms.uDivergence, divergence.attach(0));
    for (let i = 0; i < PRESSURE_ITERS; i++) {
      gl.uniform1i(p.uniforms.uPressure, pressure.read.attach(1));
      blit(pressure.write);
      pressure.swap();
    }

    p = programs.gradient;
    gl.useProgram(p.prog);
    gl.uniform2f(p.uniforms.uTexelSize, velocity.texelX, velocity.texelY);
    gl.uniform1i(p.uniforms.uPressure, pressure.read.attach(0));
    gl.uniform1i(p.uniforms.uVelocity, velocity.read.attach(1));
    blit(velocity.write);
    velocity.swap();

    p = programs.advect;
    gl.useProgram(p.prog);
    gl.uniform1i(p.uniforms.uVelocity, velocity.read.attach(0));
    gl.uniform1i(p.uniforms.uSource, velocity.read.attach(0));
    gl.uniform1f(p.uniforms.uDt, dt);
    gl.uniform1f(p.uniforms.uDissipation, VEL_DISSIPATION);
    blit(velocity.write);
    velocity.swap();

    gl.uniform1i(p.uniforms.uVelocity, velocity.read.attach(0));
    gl.uniform1i(p.uniforms.uSource, dye.read.attach(1));
    gl.uniform1f(p.uniforms.uDissipation, DYE_DISSIPATION);
    blit(dye.write);
    dye.swap();

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    p = programs.display;
    gl.useProgram(p.prog);
    gl.uniform1i(p.uniforms.uDye, dye.read.attach(0));
    gl.uniform2f(p.uniforms.uTexelSize, dye.texelX, dye.texelY);
    gl.uniform1f(p.uniforms.uDark, isDark ? 1.0 : 0.0);
    blit(null);
  };

  const destroy = () => {
    for (const f of [velocity.read, velocity.write, dye.read, dye.write, pressure.read, pressure.write, curl, divergence]) {
      gl.deleteTexture(f.tex);
      gl.deleteFramebuffer(f.fbo);
    }
    for (const p of Object.values(programs)) gl.deleteProgram(p.prog);
    gl.deleteVertexArray(vao);
  };

  return { splat, step, clearAll, destroy };
}

function create2DFallback(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const points = [];

  const splat = (px, py, dx, dy, color) => {
    points.push({
      x: px * canvas.width,
      y: (1 - py) * canvas.height,
      vx: dx * 160,
      vy: -dy * 160,
      r: Math.round(color[0] * 255),
      g: Math.round(color[1] * 255),
      b: Math.round(color[2] * 255),
      life: 1,
    });
    if (points.length > 56) points.shift();
  };

  const step = (dt, isDark) => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.filter = 'blur(24px)';
    for (let i = points.length - 1; i >= 0; i--) {
      const pt = points[i];
      pt.life -= dt * 1.8;
      if (pt.life <= 0) {
        points.splice(i, 1);
        continue;
      }
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= 0.96;
      pt.vy *= 0.96;
      const alpha = pt.life * (isDark ? 0.22 : 0.28);
      ctx.fillStyle = `rgba(${pt.r}, ${pt.g}, ${pt.b}, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 38 * (1.2 - pt.life * 0.3), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  const clearAll = () => {
    points.length = 0;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  return { splat, step, clearAll, destroy: clearAll };
}

export default function FluidCursor() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const pointerQuery = window.matchMedia('(pointer: fine)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: no-preference)');

    let engine = null;
    let rafId = 0;
    let lastTime = 0;
    let lastMoveTime = 0;
    let prevPointer = null;
    let colorPhase = 0;
    let isDark = isDarkScheme();
    let active = false;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(window.innerWidth * dpr));
      canvas.height = Math.max(1, Math.floor(window.innerHeight * dpr));
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const loop = (now) => {
      if (!engine || document.hidden) {
        rafId = 0;
        return;
      }
      const dt = Math.min((now - (lastTime || now)) / 1000, 0.0166);
      lastTime = now;

      if (now - lastMoveTime > IDLE_TIMEOUT_MS) {
        engine.clearAll();
        rafId = 0;
        return;
      }

      engine.step(dt, isDark);
      rafId = requestAnimationFrame(loop);
    };

    const wake = () => {
      lastMoveTime = performance.now();
      if (!rafId && !document.hidden && engine) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(loop);
      }
    };

    const onPointerMove = (e) => {
      if (!active || !engine) return;
      const x = e.clientX / Math.max(1, window.innerWidth);
      const y = 1 - e.clientY / Math.max(1, window.innerHeight);

      if (!prevPointer) {
        prevPointer = { x, y };
        wake();
        return;
      }

      const dx = x - prevPointer.x;
      const dy = y - prevPointer.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 0.0005) return;

      const steps = Math.max(1, Math.min(18, Math.ceil(dist / 0.012)));
      const palette = isDark ? DARK_PALETTE : LIGHT_PALETTE;
      const vx = Math.max(-3.5, Math.min(3.5, dx * 26));
      const vy = Math.max(-3.5, Math.min(3.5, dy * 26));
      const dyeScale = 0.72 / Math.sqrt(steps);

      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        const sx = prevPointer.x + dx * t;
        const sy = prevPointer.y + dy * t;
        colorPhase += 0.035;
        const baseCol = samplePalette(palette, colorPhase);
        engine.splat(sx, sy, vx, vy, [
          baseCol[0] * dyeScale,
          baseCol[1] * dyeScale,
          baseCol[2] * dyeScale,
        ]);
      }

      prevPointer = { x, y };
      wake();
    };

    const onThemeChange = () => {
      const next = isDarkScheme();
      if (next !== isDark) {
        isDark = next;
        engine?.clearAll();
      }
    };

    const onVisibility = () => {
      if (document.hidden) {
        stopLoop();
      } else if (performance.now() - lastMoveTime <= IDLE_TIMEOUT_MS) {
        wake();
      }
    };

    const start = () => {
      if (active) return;
      if (!pointerQuery.matches || !motionQuery.matches) return;
      resize();
      engine = createWebGLFluid(canvas) || create2DFallback(canvas);
      if (!engine) return;
      active = true;
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('resize', resize, { passive: true });
      document.addEventListener('visibilitychange', onVisibility);
    };

    const stop = () => {
      if (!active) return;
      active = false;
      stopLoop();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
      engine?.destroy();
      engine = null;
      prevPointer = null;
    };

    const onCapabilityChange = () => {
      if (pointerQuery.matches && motionQuery.matches) {
        start();
      } else {
        stop();
      }
    };

    let idleHandle = 0;
    let idleTimeoutHandle = 0;
    if (typeof window.requestIdleCallback === 'function') {
      idleHandle = window.requestIdleCallback(start, { timeout: 600 });
    } else {
      idleTimeoutHandle = window.setTimeout(start, 180);
    }

    pointerQuery.addEventListener('change', onCapabilityChange);
    motionQuery.addEventListener('change', onCapabilityChange);
    const unsubTheme = subscribeTheme(onThemeChange);

    return () => {
      if (idleHandle && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleHandle);
      }
      if (idleTimeoutHandle) {
        clearTimeout(idleTimeoutHandle);
      }
      stop();
      pointerQuery.removeEventListener('change', onCapabilityChange);
      motionQuery.removeEventListener('change', onCapabilityChange);
      unsubTheme();
    };
  }, []);

  return <canvas ref={canvasRef} className="fluid-canvas" aria-hidden="true" />;
}
