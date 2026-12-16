/**
 * measure.js
 * Simulated measurement, like running a circuit many times ("shots") on IBM Quantum.
 * Each shot gives 0 with probability p0, otherwise 1.
 */

/** Small seeded random generator so tests are repeatable. */
export function seededRandom(seed = 1) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Run `shots` measurements. Returns { shots, counts: {'0': n0, '1': n1} }. */
export function sampleShots(p0, shots = 1024, random = Math.random) {
  let zeros = 0;
  for (let i = 0; i < shots; i++) if (random() < p0) zeros++;
  return { shots, counts: { 0: zeros, 1: shots - zeros } };
}