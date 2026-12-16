/**
 * gates.js
 * The nine single-qubit gates used in QuantumVerse.
 *
 * Every gate is a 2x2 unitary matrix. On the Bloch sphere every such gate is a
 * ROTATION about some axis by some angle, so for each gate we also provide that
 * axis and angle. The animation uses them; the maths uses the matrix.
 */
import { complex as c, add, mul } from './complex.js';

export const DEG = Math.PI / 180;
const R = Math.SQRT1_2; // 1/sqrt(2)

export const GATE_NAMES = ['X', 'Y', 'Z', 'H', 'S', 'T', 'RX', 'RY', 'RZ'];
export const isParametric = (name) => name === 'RX' || name === 'RY' || name === 'RZ';

/** 2x2 matrix of a gate: [[m00, m01], [m10, m11]] with complex entries. */
export function matrixOf(name, thetaDeg = 0) {
  const half = (thetaDeg * DEG) / 2;
  const co = Math.cos(half);
  const si = Math.sin(half);
  switch (name) {
    case 'X':  return [[c(0), c(1)], [c(1), c(0)]];
    case 'Y':  return [[c(0), c(0, -1)], [c(0, 1), c(0)]];
    case 'Z':  return [[c(1), c(0)], [c(0), c(-1)]];
    case 'H':  return [[c(R), c(R)], [c(R), c(-R)]];
    case 'S':  return [[c(1), c(0)], [c(0), c(0, 1)]];
    case 'T':  return [[c(1), c(0)], [c(0), c(R, R)]];             // e^{i pi/4}
    case 'RX': return [[c(co), c(0, -si)], [c(0, -si), c(co)]];
    case 'RY': return [[c(co), c(-si)], [c(si), c(co)]];
    case 'RZ': return [[c(co, -si), c(0)], [c(0), c(co, si)]];     // e^{-i t/2}, e^{+i t/2}
    default: throw new Error(`Unknown gate: ${name}`);
  }
}

/** The Bloch-sphere rotation a gate performs: { axis: [x,y,z], angle: radians }. */
export function rotationOf(name, thetaDeg = 0) {
  switch (name) {
    case 'X':  return { axis: [1, 0, 0], angle: Math.PI };
    case 'Y':  return { axis: [0, 1, 0], angle: Math.PI };
    case 'Z':  return { axis: [0, 0, 1], angle: Math.PI };
    case 'H':  return { axis: [R, 0, R], angle: Math.PI };         // halfway between X and Z
    case 'S':  return { axis: [0, 0, 1], angle: Math.PI / 2 };
    case 'T':  return { axis: [0, 0, 1], angle: Math.PI / 4 };
    case 'RX': return { axis: [1, 0, 0], angle: thetaDeg * DEG };
    case 'RY': return { axis: [0, 1, 0], angle: thetaDeg * DEG };
    case 'RZ': return { axis: [0, 0, 1], angle: thetaDeg * DEG };
    default: throw new Error(`Unknown gate: ${name}`);
  }
}

/** Multiply a 2x2 matrix by a state [a, b]. */
export function applyMatrix(M, [a, b]) {
  return [add(mul(M[0][0], a), mul(M[0][1], b)), add(mul(M[1][0], a), mul(M[1][1], b))];
}

/** Apply a named gate to a state (returns a new state, does not normalise). */
export function applyGate(name, state, thetaDeg = 0) {
  return applyMatrix(matrixOf(name, thetaDeg), state);
}

/** Short label for buttons / history, e.g. "H" or "RX(90°)". */
export const gateLabel = (name, thetaDeg = 0) =>
  isParametric(name) ? `${name}(${thetaDeg}°)` : name;

/**
 * Rotate a 3D vector about a unit axis (Rodrigues' formula).
 * Used to animate the Bloch vector along the correct circular path.
 */
export function rotateVector(v, axis, angle) {
  const co = Math.cos(angle);
  const si = Math.sin(angle);
  const dot = axis[0] * v[0] + axis[1] * v[1] + axis[2] * v[2];
  const cross = [
    axis[1] * v[2] - axis[2] * v[1],
    axis[2] * v[0] - axis[0] * v[2],
    axis[0] * v[1] - axis[1] * v[0],
  ];
  return v.map((_, i) => v[i] * co + cross[i] * si + axis[i] * dot * (1 - co));
}