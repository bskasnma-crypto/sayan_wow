// utils.js — shared helpers used across the experience

export const clamp = (v, min, max) => Math.min(Math.max(v, min), max);

export const lerp = (a, b, t) => a + (b - a) * t;

export const mapRange = (value, inMin, inMax, outMin, outMax) => {
  const t = (value - inMin) / (inMax - inMin);
  return outMin + clamp(t, 0, 1) * (outMax - outMin);
};

export const damp = (current, target, lambda, dt) =>
  lerp(current, target, 1 - Math.exp(-lambda * dt));

export function debounce(fn, wait = 150) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), wait);
  };
}

export function throttle(fn, limit = 100) {
  let waiting = false;
  return (...args) => {
    if (!waiting) {
      fn(...args);
      waiting = true;
      setTimeout(() => (waiting = false), limit);
    }
  };
}

export const isTouchDevice = () =>
  window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;

export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const isMobileViewport = () => window.innerWidth < 900;

// Resolves `#include path/file.glsl` directives inside a shader source by
// fetching and inlining the referenced file. All shader partials live in
// /shaders, referenced by filename only (e.g. `#include noise.glsl`).
const shaderCache = new Map();

async function fetchText(url) {
  if (shaderCache.has(url)) return shaderCache.get(url);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to load shader: ${url}`);
  const text = await res.text();
  shaderCache.set(url, text);
  return text;
}

export async function loadShader(url) {
  let src = await fetchText(url);
  const includeRegex = /#include\s+([\w./]+)/g;
  const matches = [...src.matchAll(includeRegex)];
  for (const match of matches) {
    const includePath = `shaders/${match[1]}`;
    const includeSrc = await fetchText(includePath);
    src = src.replace(match[0], includeSrc);
  }
  return src;
}

export async function loadShaderPair(vertUrl, fragUrl) {
  const [vertexShader, fragmentShader] = await Promise.all([
    loadShader(vertUrl),
    loadShader(fragUrl),
  ]);
  return { vertexShader, fragmentShader };
}

// Simple seeded pseudo-random for deterministic particle layouts
export function makeRandom(seed = 1) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return function next() {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function formatNumber(n) {
  return n.toLocaleString('en-US');
}

// requestAnimationFrame-based counter used by the AI Statistics section
export function animateCount(el, target, duration = 1600, suffix = '') {
  const start = performance.now();
  const startVal = 0;
  function tick(now) {
    const t = clamp((now - start) / duration, 0, 1);
    const eased = 1 - Math.pow(1 - t, 3);
    const val = Math.round(lerp(startVal, target, eased));
    el.textContent = formatNumber(val) + suffix;
    if (t < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}
