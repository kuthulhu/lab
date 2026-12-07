import { useEffect, useRef } from "react";

const MAX_RENDER_DIM = 2400;
const TILE_PX = 52;
const EYE = 1.15;
const INTRO_START = 0.16;
const INTRO_SECONDS = 1.15;

export type HoloMosaicSpectrum = "full" | "warm" | "cool" | "pearl";

export interface HoloMosaicProps {
  color?: string;
  metalColor?: string;
  spectrum?: HoloMosaicSpectrum;
  tileSize?: number;
  gap?: number;
  roundness?: number;
  bevel?: number;
  rotation?: number;
  scatter?: number;
  tilt?: number;
  swirl?: number;
  ripple?: number;
  bands?: number;
  softness?: number;
  intensity?: number;
  saturation?: number;
  glitter?: number;
  sheen?: number;
  grain?: number;
  speed?: number;
  variation?: number;
  fade?: number;
  opacity?: number;
  intro?: boolean;
  lightMode?: boolean;
  className?: string;
}

type Job = { program: WebGLProgram; vertex: WebGLShader; fragment: WebGLShader };
type Surface = { program: WebGLProgram; uniforms: Record<string, WebGLUniformLocation | null> };

const SPECTRUMS: Record<HoloMosaicSpectrum, [number, number, number]> = {
  full: [400, 700, 0],
  warm: [565, 700, 0],
  cool: [405, 565, 0],
  pearl: [420, 690, 0.55],
};

const VERTEX = `#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uPixel;
uniform float uTime;
uniform float uTile;
uniform vec2 uRot;
uniform float uGap;
uniform float uRound;
uniform float uBevel;
uniform float uScatter;
uniform float uTilt;
uniform float uSwirl;
uniform float uRipple;
uniform float uBands;
uniform float uSoft;
uniform float uIntensity;
uniform float uSaturation;
uniform vec3 uSpectrum;
uniform float uGlitter;
uniform float uSheen;
uniform float uGrain;
uniform vec3 uColor;
uniform vec3 uMetal;
uniform vec2 uLight;
uniform vec4 uIntro;
uniform float uFade;
uniform float uOpacity;
uniform float uLightMode;
uniform float uSeed;
uniform float uFrame;
out vec4 outColor;

float h21(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float h31(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.x + p.y) * p.z);
}

float vn3(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(h31(i), h31(i + vec3(1, 0, 0)), f.x), mix(h31(i + vec3(0, 1, 0)), h31(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(h31(i + vec3(0, 0, 1)), h31(i + vec3(1, 0, 1)), f.x), mix(h31(i + vec3(0, 1, 1)), h31(i + vec3(1, 1, 1)), f.x), f.y),
    f.z
  );
}

vec3 bump3y(vec3 x, vec3 yo) {
  return clamp(1.0 - x * x - yo, 0.0, 1.0);
}

vec3 spectral(float w) {
  float x = clamp((w - 400.0) / 300.0, 0.0, 1.0);
  vec3 c1 = vec3(3.54585104, 2.93225262, 2.41593945);
  vec3 x1 = vec3(0.69549072, 0.49228336, 0.27699880);
  vec3 y1 = vec3(0.02312639, 0.15225084, 0.52607955);
  vec3 c2 = vec3(3.90307140, 3.21182957, 3.96587128);
  vec3 x2 = vec3(0.11748627, 0.86755042, 0.66077860);
  vec3 y2 = vec3(0.84897130, 0.88445281, 0.73949448);
  return bump3y(c1 * (x - x1), y1) + bump3y(c2 * (x - x2), y2);
}

vec3 band(float lam) {
  float window = smoothstep(380.0, 425.0, lam) * (1.0 - smoothstep(680.0, 780.0, lam));
  if (window <= 0.0) return vec3(0.0);
  return spectral(mix(uSpectrum.x, uSpectrum.y, clamp((lam - 380.0) / 400.0, 0.0, 1.0))) * window;
}

float boxDist(vec2 p, float b, float r, out vec2 grad) {
  vec2 q = abs(p) - b + r;
  vec2 m = max(q, 0.0);
  float outside = length(m);
  vec2 sg = vec2(p.x < 0.0 ? -1.0 : 1.0, p.y < 0.0 ? -1.0 : 1.0);
  grad = outside > 0.0 ? sg * m / outside : sg * (q.x > q.y ? vec2(1.0, 0.0) : vec2(0.0, 1.0));
  return outside + min(max(q.x, q.y), 0.0) - r;
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 c = frag - 0.5 * uRes;
  vec2 s = c / uRes.y;
  vec2 g = vec2(uRot.x * c.x + uRot.y * c.y, uRot.x * c.y - uRot.y * c.x) / uTile;
  vec2 id = floor(g);
  vec2 f = g - id - 0.5;
  vec2 gc = (id + 0.5) * uTile;
  vec2 cell = vec2(uRot.x * gc.x - uRot.y * gc.y, uRot.y * gc.x + uRot.x * gc.y) / uRes.y;
  vec2 seed = vec2(uSeed * 17.13, uSeed * 31.71);
  float h1 = h21(id + seed);
  float h2 = h21(id + seed + 19.7);
  float h3 = h21(id + seed + 41.3);

  float flip = 0.0;
  float presence = 1.0;
  if (uIntro.w > 0.0) {
    float k = clamp((uIntro.z - length(cell - uIntro.xy) * 0.36 - h1 * 0.14) / 0.44, 0.0, 1.0);
    float e = k * k * k * (k * (k * 6.0 - 15.0) + 10.0);
    flip = (1.0 - e) * 1.5707963;
    presence = e;
  }

  float ca = cos(flip);
  float sa = sin(flip);
  float squash = max(abs(ca), 0.02);
  float half_ = 0.5 - 0.5 * uGap;
  vec2 grad;
  float d = boxDist(vec2(f.x / squash, f.y), half_, uRound * half_, grad);
  float aa = 1.2 / uTile;
  float aaD = mix(aa, aa / squash, abs(grad.x));
  float cover = (1.0 - smoothstep(-aaD, aaD, d)) * smoothstep(0.02, 0.08, abs(ca));
  float alpha = cover * uOpacity;
  if (uFade > 0.0) {
    vec2 uv = frag / uRes;
    vec2 m = clamp(min(uv, 1.0 - uv) / max(uFade * 0.5, 1e-4), 0.0, 1.0);
    m = m * m * m * (m * (m * 6.0 - 15.0) + 10.0);
    alpha *= m.x * m.y;
  }
  if (alpha <= 0.002) {
    outColor = vec4(0.0);
    return;
  }

  float edge = smoothstep(-0.02 - 0.07 * uBevel, 0.0, d) * uBevel;
  float inner = smoothstep(0.0, -0.09, d);
  vec3 n = normalize(vec3((vec2(h2, h3) - 0.5) * (0.5 * uTilt) + grad * edge * 0.55, 1.0));
  n = vec3(n.x * ca + n.z * sa, n.y, abs(n.z * ca - n.x * sa));
  vec3 N = vec3(uRot.x * n.x - uRot.y * n.y, uRot.y * n.x + uRot.x * n.y, n.z);
  float turn = abs(sin(flip));

  float t = uTime;
  float flow = vn3(vec3(s * (1.4 * uSwirl) + seed * 0.013, t * 0.05));
  vec2 rc = vec2(0.15 + 0.22 * sin(t * 0.07), -0.05 + 0.16 * cos(t * 0.053));
  float rip = sin(length(s - rc) * 26.0 - t * 1.2) * 0.5 + 0.5;
  float phi = 6.2831853 * mix(flow, h1, uScatter) + uRipple * 0.9 * rip;
  vec3 T = vec3(cos(phi), sin(phi), 0.0);
  T = normalize(T - dot(T, N) * N);
  vec3 V = normalize(vec3(-s, ${EYE.toFixed(1)}));
  vec3 L = normalize(vec3(uLight, 1.0));
  float D = 1450.0 * uBands;
  vec3 sh = vec3(0.0);
  for (int k = 0; k < 3; k++) {
    float a = float(k) * 2.39996 + 0.7;
    vec3 Lk = normalize(vec3(uLight + vec2(cos(a), sin(a)) * sqrt((float(k) + 0.5) / 3.0) * uSoft, 1.0));
    float x = abs(dot(Lk + V, T)) * D;
    sh += band(x) + 0.6 * band(x * 0.5);
  }
  sh *= presence * (0.62 + 0.38 * inner) / 3.0;
  float lum = dot(sh, vec3(0.2126, 0.7152, 0.0722));
  sh = mix(vec3(lum), sh, uSaturation);
  sh = mix(sh, vec3(lum * 1.15 + 0.08 * presence), uSpectrum.z * 0.6);

  vec3 H = normalize(L + V);
  float ndh = max(dot(N, H), 0.0);
  float wide = pow(ndh, 34.0);
  float tight = pow(ndh, 700.0);
  vec2 spot = uLight * ${EYE.toFixed(1)};
  float pool = pow(max(1.0 - length(s - spot) * 2.1, 0.0), 2.5) * uSheen;

  float spark = 0.0;
  vec3 sparkColor = vec3(1.0);
  if (uGlitter > 0.0) {
    vec2 gq = frag / (uPixel * 6.0);
    vec2 gid = floor(gq) + seed;
    float gh = h21(gid + 3.7);
    if (gh < 0.05 + 0.25 * uGlitter) {
      vec2 off = vec2(h21(gid + 1.3), h21(gid + 5.9)) - 0.5;
      float r = length(fract(gq) - 0.5 - off * 0.45);
      vec3 gn = normalize(vec3((vec2(h21(gid + 9.1), h21(gid + 2.2)) - 0.5) * 0.7 + N.xy, 1.0));
      float twinkle = 0.55 + 0.45 * sin(t * (2.0 + 5.0 * gh) + gh * 70.0);
      spark = smoothstep(0.991, 0.9995, dot(gn, H)) * (1.0 - smoothstep(0.07, 0.24, r)) * twinkle * presence * uGlitter;
      sparkColor = spectral(420.0 + 260.0 * h21(gid + 7.7));
    }
  }

  float grainNoise = h31(vec3(floor(frag / uPixel), uFrame)) - 0.5;
  vec3 col;
  if (uLightMode > 0.5) {
    float ink = max(max(sh.r, sh.g), sh.b) * uIntensity;
    float top = max(max(sh.r, sh.g), sh.b);
    vec3 hue = sh / max(top, 1e-3);
    float chroma = (top - min(min(sh.r, sh.g), sh.b)) / max(top, 1e-3);
    hue = clamp(mix(vec3(dot(hue, vec3(0.2126, 0.7152, 0.0722))), hue, 1.35) * 0.92, 0.0, 1.0);
    hue = mix(uMetal * 0.85, hue, smoothstep(0.08, 0.45, chroma));
    float density = 0.86 * smoothstep(0.0, 0.85, ink);
    vec3 paper = uColor * (1.0 - 0.035 * (1.0 - wide) - 0.05 * edge) + uMetal * (0.08 * tight);
    col = mix(paper, hue * mix(vec3(1.0), uColor, 0.15), density);
    col = mix(col, sparkColor * 0.9, min(spark * 1.4, 0.9));
    col -= abs(grainNoise) * uGrain * 0.35 * clamp(density * 1.6 + spark, 0.0, 1.0);
    col = mix(col, uColor, 0.12 * (1.0 - wide) * (1.0 - density) * pool);
  } else {
    vec3 base = uColor + vec3(0.018, 0.018, 0.024);
    col = base + uMetal * (0.025 + 0.07 * wide + 1.1 * tight + 0.2 * pool + 0.55 * turn * turn) * (0.75 + 0.25 * inner);
    col += sh * (1.65 * uIntensity);
    col += mix(sparkColor, vec3(1.0), 0.45) * spark * 2.4;
    col = col * (1.0 + col / 5.0) / (1.0 + col * 0.55);
    col += grainNoise * uGrain * 0.24;
  }
  col = clamp(col, 0.0, 1.0);
  outColor = vec4(col * alpha, alpha);
}`;

const UNIFORMS = [
  "uRes",
  "uPixel",
  "uTime",
  "uTile",
  "uRot",
  "uGap",
  "uRound",
  "uBevel",
  "uScatter",
  "uTilt",
  "uSwirl",
  "uRipple",
  "uBands",
  "uSoft",
  "uIntensity",
  "uSaturation",
  "uSpectrum",
  "uGlitter",
  "uSheen",
  "uGrain",
  "uColor",
  "uMetal",
  "uLight",
  "uIntro",
  "uFade",
  "uOpacity",
  "uLightMode",
  "uSeed",
  "uFrame",
];

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function compileShader(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return shader;
}

function startProgram(gl: WebGL2RenderingContext): Job | null {
  const vertex = compileShader(gl, gl.VERTEX_SHADER, VERTEX);
  const fragment = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT);
  const program = vertex && fragment ? gl.createProgram() : null;
  if (!vertex || !fragment || !program) {
    if (vertex) gl.deleteShader(vertex);
    if (fragment) gl.deleteShader(fragment);
    return null;
  }
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  return { program, vertex, fragment };
}

function finishProgram(gl: WebGL2RenderingContext, job: Job): Surface | null {
  const { program, vertex, fragment } = job;
  const linked = gl.getProgramParameter(program, gl.LINK_STATUS);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!linked) {
    gl.deleteProgram(program);
    return null;
  }
  const uniforms: Record<string, WebGLUniformLocation | null> = {};
  for (const name of UNIFORMS) uniforms[name] = gl.getUniformLocation(program, name);
  return { program, uniforms };
}

export function HoloMosaic({
  color = "#e4e4e7",
  metalColor = "#d4d4d8",
  spectrum = "full",
  tileSize = 0.34,
  gap = 0.08,
  roundness = 0.16,
  bevel = 0.35,
  rotation = 0,
  scatter = 0.3,
  tilt = 0.35,
  swirl = 1,
  ripple = 0.6,
  bands = 1.3,
  softness = 0.5,
  intensity = 0.95,
  saturation = 0.45,
  glitter = 0.85,
  sheen = 0.8,
  grain = 0.06,
  speed = 0.45,
  variation = 0,
  fade = 0,
  opacity = 1,
  intro = true,
  lightMode = true,
  className = "",
}: HoloMosaicProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const releaseRef = useRef(0);

  const settings = {
    color,
    metalColor,
    spectrum: SPECTRUMS[spectrum] ?? SPECTRUMS.full,
    tileSize: clamp(tileSize, 0.2, 6),
    gap: clamp(gap, 0, 0.6),
    roundness: clamp(roundness, 0, 1),
    bevel: clamp(bevel, 0, 1),
    rotation: (rotation * Math.PI) / 180,
    scatter: clamp(scatter, 0, 1),
    tilt: clamp(tilt, 0, 2),
    swirl: clamp(swirl, 0, 5),
    ripple: clamp(ripple, 0, 3),
    bands: clamp(bands, 0.3, 3),
    softness: clamp(softness, 0, 1),
    intensity: Math.max(0, intensity),
    saturation: clamp(saturation, 0, 1.5),
    glitter: clamp(glitter, 0, 1),
    sheen: clamp(sheen, 0, 2),
    grain: clamp(grain, 0, 1),
    speed: Math.max(0, speed),
    variation,
    fade: clamp(fade, 0, 1),
    opacity: clamp(opacity, 0, 1),
    intro,
    lightMode,
  };
  const settingsRef = useRef(settings);
  useEffect(() => {
    settingsRef.current = settings;
  });

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    cancelAnimationFrame(releaseRef.current);
    releaseRef.current = 0;

    const gl = canvas.getContext("webgl2", {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "default",
    });
    if (!gl || gl.isContextLost()) return;

    const job = startProgram(gl);
    if (!job) return;
    const surface = finishProgram(gl, job);
    if (!surface) return;

    const vao = gl.createVertexArray();
    const probe = document.createElement("canvas");
    probe.width = 1;
    probe.height = 1;
    const probeContext = probe.getContext("2d", { willReadFrequently: true });
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

    const state = {
      time: 17 + (settingsRef.current.variation % 97) * 3.1,
      frame: 0,
      intro: settingsRef.current.intro && !reduce ? INTRO_START : INTRO_SECONDS,
      started: false,
      width: 1,
      height: 1,
      ratio: 1,
      colorKey: "",
      color: [0.89, 0.89, 0.91],
      metal: [0.83, 0.83, 0.85],
    };

    let raf = 0;
    let last = 0;
    let alive = true;
    let lost = false;

    const resolveCssColor = (value: string): string => {
      const trimmed = value.trim();
      const varMatch = /^var\(\s*(--[^,\s)]+)/.exec(trimmed);
      if (varMatch) {
        const resolved = getComputedStyle(container).getPropertyValue(varMatch[1]).trim();
        if (resolved) return resolved;
      }
      return trimmed;
    };

    const toRgb = (value: string, fallback: number[]): number[] => {
      if (!probeContext || !value) return fallback;
      const resolved = resolveCssColor(value);
      const css = /^[0-9a-f]{3,8}$/i.test(resolved) ? `#${resolved}` : resolved;
      probeContext.clearRect(0, 0, 1, 1);
      probeContext.fillStyle = "#000000";
      probeContext.fillStyle = css;
      probeContext.fillRect(0, 0, 1, 1);
      const [r, g, b] = probeContext.getImageData(0, 0, 1, 1).data;
      return [r / 255, g / 255, b / 255];
    };

    const resolveColors = (s: typeof settings) => {
      const key = `${s.color}|${s.metalColor}|${s.lightMode}`;
      if (key === state.colorKey) return;
      state.colorKey = key;
      state.color = toRgb(s.color, [0.89, 0.89, 0.91]);
      state.metal = toRgb(s.metalColor, [0.83, 0.83, 0.85]);
    };

    const aspect = () => state.width / Math.max(state.height, 1);

    const wander = () => {
      const t = state.time;
      return {
        x: 0.46 * aspect() * Math.cos(t * 0.29 + 0.4),
        y: 0.36 * Math.sin(t * 0.41 + 1.1),
      };
    };

    const render = () => {
      if (!surface || lost) return;
      const s = settingsRef.current;
      resolveColors(s);
      const u = surface.uniforms;
      const light = wander();
      const introLive = state.intro < INTRO_SECONDS;

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.disable(gl.BLEND);
      gl.useProgram(surface.program);
      gl.bindVertexArray(vao);
      gl.uniform2f(u.uRes, canvas.width, canvas.height);
      gl.uniform1f(u.uPixel, state.ratio);
      gl.uniform1f(u.uTime, state.time);
      gl.uniform1f(u.uTile, TILE_PX * s.tileSize * state.ratio);
      gl.uniform2f(u.uRot, Math.cos(s.rotation), Math.sin(s.rotation));
      gl.uniform1f(u.uGap, s.gap);
      gl.uniform1f(u.uRound, s.roundness);
      gl.uniform1f(u.uBevel, s.bevel);
      gl.uniform1f(u.uScatter, s.scatter);
      gl.uniform1f(u.uTilt, s.tilt);
      gl.uniform1f(u.uSwirl, s.swirl);
      gl.uniform1f(u.uRipple, s.ripple);
      gl.uniform1f(u.uBands, s.bands);
      gl.uniform1f(u.uSoft, 0.02 + 0.2 * s.softness);
      gl.uniform1f(u.uIntensity, s.intensity);
      gl.uniform1f(u.uSaturation, s.saturation);
      gl.uniform3f(u.uSpectrum, s.spectrum[0], s.spectrum[1], s.spectrum[2]);
      gl.uniform1f(u.uGlitter, s.glitter);
      gl.uniform1f(u.uSheen, s.sheen);
      gl.uniform1f(u.uGrain, s.grain);
      gl.uniform3f(u.uColor, state.color[0], state.color[1], state.color[2]);
      gl.uniform3f(u.uMetal, state.metal[0], state.metal[1], state.metal[2]);
      gl.uniform2f(u.uLight, light.x / EYE, light.y / EYE);
      gl.uniform4f(u.uIntro, 0, 0, state.intro, introLive ? 1 : 0);
      gl.uniform1f(u.uFade, s.fade);
      gl.uniform1f(u.uOpacity, s.opacity);
      gl.uniform1f(u.uLightMode, s.lightMode ? 1 : 0);
      gl.uniform1f(u.uSeed, (s.variation % 1000) * 0.618);
      gl.uniform1f(u.uFrame, state.frame % 613);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindVertexArray(null);
    };

    const resize = () => {
      const width = Math.max(1, container.clientWidth);
      const height = Math.max(1, container.clientHeight);
      const base = Math.min(window.devicePixelRatio || 1, 2);
      const longest = Math.max(width, height) * base;
      const ratio = longest > MAX_RENDER_DIM ? (base * MAX_RENDER_DIM) / longest : base;
      const pixelWidth = Math.max(1, Math.round(width * ratio));
      const pixelHeight = Math.max(1, Math.round(height * ratio));
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }
      state.width = width;
      state.height = height;
      state.ratio = pixelHeight / height;
      render();
    };

    const frame = (now: number) => {
      raf = 0;
      if (!alive || document.hidden || lost) return;
      const s = settingsRef.current;
      const dt = last && state.started ? Math.min(0.05, (now - last) / 1000) : 0.016;
      last = now;
      state.started = true;
      if (!reduce) {
        state.frame += 1;
        state.intro = Math.min(INTRO_SECONDS, state.intro + dt);
        state.time += dt * s.speed;
      } else {
        state.intro = INTRO_SECONDS;
      }
      render();
      if (!reduce && (s.speed > 0 || state.intro < INTRO_SECONDS)) {
        raf = requestAnimationFrame(frame);
      }
    };

    const onLost = (event: Event) => {
      event.preventDefault();
      lost = true;
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    canvas.addEventListener("webglcontextlost", onLost);
    resize();
    raf = requestAnimationFrame(frame);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      canvas.removeEventListener("webglcontextlost", onLost);
      if (!gl.isContextLost()) {
        gl.deleteVertexArray(vao);
        gl.deleteProgram(surface.program);
      }
      const free = () => {
        releaseRef.current = 0;
        if (!canvas.isConnected && !gl.isContextLost()) {
          gl.getExtension("WEBGL_lose_context")?.loseContext();
        }
      };
      if (canvas.isConnected) releaseRef.current = requestAnimationFrame(free);
      else free();
    };
  }, []);

  return (
    <div ref={containerRef} className={className} aria-hidden="true">
      <canvas ref={canvasRef} style={{ position: "absolute", inset: 0, display: "block", width: "100%", height: "100%" }} />
    </div>
  );
}
