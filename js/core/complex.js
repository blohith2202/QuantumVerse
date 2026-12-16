/**
 * complex.js
 * Tiny complex-number helpers. A complex number is a plain array [re, im].
 * Keeping it this simple makes the maths easy to read and explain.
 */

export const complex = (re = 0, im = 0) => [re, im];
export const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
export const mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
export const conj = (a) => [a[0], -a[1]];
export const scale = (a, k) => [a[0] * k, a[1] * k];
export const abs2 = (a) => a[0] * a[0] + a[1] * a[1]; // |a|^2  (a probability)
export const abs = (a) => Math.hypot(a[0], a[1]);
export const arg = (a) => Math.atan2(a[1], a[0]);
export const fromPolar = (r, theta) => [r * Math.cos(theta), r * Math.sin(theta)];

/** Round without ever returning "-0". */
export function round(x, digits = 3) {
  const v = Number(x.toFixed(digits));
  return Object.is(v, -0) ? 0 : v;
}

/** Human-readable text, e.g. "0.707", "0.5i", "0.5 + 0.5i". */
export function format(z, digits = 3) {
  const re = round(z[0], digits);
  const im = round(z[1], digits);
  if (im === 0) return String(re);
  if (re === 0) return `${im}i`;
  return `${re} ${im < 0 ? '-' : '+'} ${Math.abs(im)}i`;
}