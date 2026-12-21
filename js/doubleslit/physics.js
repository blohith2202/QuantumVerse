/**
 * physics.js - pure maths for the Double-Slit lab (no DOM, no Three.js).
 *
 * Idealised far-field (Fraunhofer) model:
 *     I(y) ~ cos^2(pi d y / (lambda L)) * sinc^2(pi a y / (lambda L))
 *
 *   d = slit separation, a = slit width, lambda = wavelength,
 *   L = slit-to-screen distance, y = position on the screen.
 *
 * With which-path information the two alternatives no longer interfere:
 *     I(y) ~ sinc^2(pi a y / (lambda L)) * (1 + V cos(2 pi d y / (lambda L))) / 2   with V = 0
 */
export const PHYS = Object.freeze({
  L: 1000,    // slit-to-screen distance in mm (1 m)
  a: 0.05,    // slit width in mm
  YMAX: 15,   // half-width of the detection screen in mm
  NB: 200,    // number of histogram bins on the screen
});
export const LIMITS = Object.freeze({ d: [0.15, 0.45], lambda: [400, 700], speed: [1, 10] });
export const DEFAULTS = Object.freeze({ d: 0.25, lambda: 550, speed: 4 });

export const sinc = (x) => (Math.abs(x) < 1e-9 ? 1 : Math.sin(x) / x);
const kOf = (lambdaNm) => Math.PI / (lambdaNm * 1e-6 * PHYS.L);       // pi / (lambda L), lambda in nm -> mm

/** Spacing between neighbouring bright fringes in mm: dy = lambda L / d. */
export const fringeSpacing = (d, lambdaNm) => (lambdaNm * 1e-6 * PHYS.L) / d;
/** Position of the first zero of the single-slit envelope in mm: y = lambda L / a. */
export const diffractionZero = (lambdaNm) => (lambdaNm * 1e-6 * PHYS.L) / PHYS.a;

/** Relative intensity at screen position y (mm). p = { slitA, slitB, which, d, lambda }. */
export function intensity(y, p) {
  const k = kOf(p.lambda);
  const env = sinc(k * PHYS.a * y) ** 2;
  if (p.slitA && p.slitB) {
    const V = p.which ? 0 : 1;                       // fringe visibility
    return (env * (1 + V * Math.cos(2 * k * p.d * y))) / 2;
  }
  return p.slitA || p.slitB ? env : 0;
}

/** Tabulated cumulative distribution used for exact inverse-transform sampling. */
export function buildCdf(p, n = 3000) {
  const ys = new Float64Array(n + 1);
  const cdf = new Float64Array(n + 1);
  const step = (2 * PHYS.YMAX) / n;
  let acc = 0;
  let prev = intensity(-PHYS.YMAX, p);
  ys[0] = -PHYS.YMAX;
  for (let i = 1; i <= n; i++) {
    const y = -PHYS.YMAX + i * step;
    const v = intensity(y, p);
    acc += (prev + v) * 0.5 * step;
    ys[i] = y;
    cdf[i] = acc;
    prev = v;
  }
  if (!(acc > 0)) return null;
  for (let i = 0; i <= n; i++) cdf[i] /= acc;
  return { ys, cdf, n };
}

/** Draw one screen position (mm) from the distribution. u must be uniform in [0, 1). */
export function sampleY(table, u) {
  const { ys, cdf, n } = table;
  let lo = 0;
  let hi = n;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (cdf[mid] <= u) lo = mid; else hi = mid;
  }
  const span = cdf[hi] - cdf[lo];
  const f = span > 0 ? (u - cdf[lo]) / span : 0;
  return ys[lo] + f * (ys[hi] - ys[lo]);
}

/** Expected fraction of detections in each histogram bin (sums to 1). */
export function theoryBins(p, nb = PHYS.NB, sub = 10) {
  const w = new Float64Array(nb);
  const bw = (2 * PHYS.YMAX) / nb;
  let sum = 0;
  for (let i = 0; i < nb; i++) {
    let s = 0;
    for (let j = 0; j < sub; j++) s += intensity(-PHYS.YMAX + (i + (j + 0.5) / sub) * bw, p);
    w[i] = s;
    sum += s;
  }
  if (sum > 0) for (let i = 0; i < nb; i++) w[i] /= sum;
  return w;
}

export const binOf = (yMm, nb = PHYS.NB) =>
  Math.min(nb - 1, Math.max(0, Math.floor(((yMm + PHYS.YMAX) / (2 * PHYS.YMAX)) * nb)));

/** Approximate RGB (0..1) of a visible wavelength in nm. */
export function wavelengthToRGB(nm) {
  let r = 0, g = 0, b = 0;
  if (nm < 440) { r = -(nm - 440) / 60; b = 1; }
  else if (nm < 490) { g = (nm - 440) / 50; b = 1; }
  else if (nm < 510) { g = 1; b = -(nm - 510) / 20; }
  else if (nm < 580) { r = (nm - 510) / 70; g = 1; }
  else if (nm < 645) { r = 1; g = -(nm - 645) / 65; }
  else { r = 1; }
  let f = 1;
  if (nm < 420) f = 0.35 + (0.65 * (nm - 380)) / 40;
  else if (nm > 680) f = 0.35 + (0.65 * (750 - nm)) / 70;
  return [Math.max(0, r * f), Math.max(0, g * f), Math.max(0, b * f)];
}

/** Small seedable random number generator (mulberry32) so tests are repeatable. */
export function makeRng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}