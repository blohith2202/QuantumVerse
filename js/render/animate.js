/**
 * animate.js
 * Moves the Bloch vector along the TRUE rotation path of a gate:
 * it rotates the starting vector about the gate's axis by a growing fraction
 * of the gate's angle. If the vector lies on the axis, nothing moves.
 */
import { rotateVector } from '../core/gates.js';

const easeInOut = (u) => (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);

/**
 * @returns { promise, finish, cancel }
 *   promise resolves true when the end is reached, false if cancelled
 *   finish() jumps to the end now   cancel() stops where it is
 */
export function animateRotation({ from, axis, angle, onFrame, duration }) {
  const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ms = reduce ? 0 : duration ?? Math.max(500, Math.min(1500, Math.abs(angle) * 420));
  let raf = 0, done = false, resolve;
  const promise = new Promise((r) => { resolve = r; });
  const end = (ok) => { if (done) return; done = true; cancelAnimationFrame(raf); resolve(ok); };

  const t0 = performance.now();
  const tick = (now) => {
    if (done) return;
    const u = ms === 0 ? 1 : Math.min(1, (now - t0) / ms);
    onFrame(rotateVector(from, axis, angle * easeInOut(u)));
    if (u < 1) raf = requestAnimationFrame(tick); else end(true);
  };
  raf = requestAnimationFrame(tick);

  return {
    promise,
    finish() { if (!done) { onFrame(rotateVector(from, axis, angle)); end(true); } },
    cancel() { end(false); },
  };
}