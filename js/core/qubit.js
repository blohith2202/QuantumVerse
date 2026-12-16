/**
 * qubit.js
 * A qubit state is [a, b]:   |psi> = a|0> + b|1>,   |a|^2 + |b|^2 = 1.
 * Here we turn that state into things students can SEE:
 * Bloch coordinates, angles, probabilities and phase.
 */
import { complex as c, mul, conj, abs, abs2, format, round } from './complex.js';
import { DEG } from './gates.js';

export const KET_0 = [c(1), c(0)];
export const KET_1 = [c(0), c(1)];
export const KET_PLUS = [c(Math.SQRT1_2), c(Math.SQRT1_2)];

/** State from Bloch angles: |psi> = cos(t/2)|0> + e^{i phi} sin(t/2)|1>. */
export function fromAngles(thetaDeg, phiDeg) {
  const t = (thetaDeg * DEG) / 2;
  const p = phiDeg * DEG;
  return [c(Math.cos(t)), c(Math.sin(t) * Math.cos(p), Math.sin(t) * Math.sin(p))];
}

/**
 * Clean-up after every gate:
 *  1. make the length exactly 1 (removes tiny rounding drift)
 *  2. remove the GLOBAL phase so the first amplitude is real and >= 0.
 * A global phase cannot be measured, so removing it never changes physics,
 * and it stops us showing a "fake" change when only a global phase differs.
 */
export function normalize(state) {
  const length = Math.hypot(abs(state[0]), abs(state[1]));
  const ref = abs(state[0]) > 1e-9 ? state[0] : state[1];
  const m = abs(ref);
  const unit = [ref[0] / m, -ref[1] / m]; // conj(ref)/|ref|
  return state.map((z) => {
    const w = mul(unit, z);
    return [w[0] / length, w[1] / length];
  });
}

/** Bloch vector [x, y, z] of a state. Always has length 1 for a pure state. */
export function blochVector([a, b]) {
  const p = mul(conj(a), b); // a* b
  return [2 * p[0], 2 * p[1], abs2(a) - abs2(b)];
}

/** Polar angle theta in [0,180] and azimuth phi in [0,360), in degrees. */
export function anglesOf(v) {
  const z = Math.max(-1, Math.min(1, v[2]));
  const theta = Math.acos(z) / DEG;
  const onAxis = Math.hypot(v[0], v[1]) < 1e-9; // phi is undefined at the poles
  const phi = onAxis ? 0 : ((Math.atan2(v[1], v[0]) / DEG) + 360) % 360;
  return { theta, phi };
}

/** Measurement probabilities P(0), P(1). */
export function probabilities([a, b]) {
  return { p0: abs2(a), p1: abs2(b) };
}

/** Relative phase between |1> and |0> amplitudes, in degrees [0,360). */
export function relativePhase(state) {
  return anglesOf(blochVector(state)).phi;
}

const NAMED_POINTS = [
  { v: [0, 0, 1],  ket: '|0⟩',  where: '+Z axis (north pole)' },
  { v: [0, 0, -1], ket: '|1⟩',  where: '-Z axis (south pole)' },
  { v: [1, 0, 0],  ket: '|+⟩',  where: '+X axis' },
  { v: [-1, 0, 0], ket: '|−⟩',  where: '-X axis' },
  { v: [0, 1, 0],  ket: '|+i⟩', where: '+Y axis' },
  { v: [0, -1, 0], ket: '|−i⟩', where: '-Y axis' },
];

/** If the vector sits on a named point, return it (else null). */
export function namedPoint(v, tol = 1e-6) {
  return NAMED_POINTS.find((n) => Math.hypot(v[0] - n.v[0], v[1] - n.v[1], v[2] - n.v[2]) < tol) || null;
}

/** Text such as "0.707|0⟩ + 0.707|1⟩" or "0.707|0⟩ − 0.5i|1⟩". */
export function formatKet([a, b], digits = 3) {
  const wrap = (t) => (/[+-] /.test(t) ? `(${t})` : t);
  const ta = format(a, digits);
  let tb = format(b, digits);
  let sign = '+';
  if (tb.startsWith('-')) { sign = '−'; tb = tb.slice(1); }
  if (round(b[0], digits) === 0 && round(b[1], digits) === 0) return `${wrap(ta)}|0⟩`;
  if (round(a[0], digits) === 0 && round(a[1], digits) === 0) return `${sign === '−' ? '−' : ''}${wrap(tb)}|1⟩`;
  return `${wrap(ta)}|0⟩ ${sign} ${wrap(tb)}|1⟩`;
}