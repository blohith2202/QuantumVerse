// QuantumVerse Entanglement engine. Convention: index i = |q1 q2>, q1 is the MOST significant bit.
export const S2 = Math.SQRT1_2;
export const C = (re, im = 0) => ({ re, im });
const mul = (a, b) => ({ re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re });
const add = (a, b) => ({ re: a.re + b.re, im: a.im + b.im });
const sub = (a, b) => ({ re: a.re - b.re, im: a.im - b.im });

export const GATES = {
  H: [[C(S2), C(S2)], [C(S2), C(-S2)]],
  X: [[C(0), C(1)], [C(1), C(0)]],
  Y: [[C(0), C(0, -1)], [C(0, 1), C(0)]],
  Z: [[C(1), C(0)], [C(0), C(-1)]],
};
export const zero = () => [C(1), C(0), C(0), C(0)];

export function apply1(s, g, q) {            // q: 0 = qubit 1, 1 = qubit 2
  const out = s.map(() => C(0));
  for (let i = 0; i < 4; i++) {
    const bit = q === 0 ? (i >> 1) & 1 : i & 1;
    for (let nb = 0; nb < 2; nb++) {
      const j = q === 0 ? (nb << 1) | (i & 1) : (i & 2) | nb;
      out[j] = add(out[j], mul(g[nb][bit], s[i]));
    }
  }
  return out;
}
export function cnot(s, c, t) {
  const out = s.map(() => C(0));
  for (let i = 0; i < 4; i++) {
    const ctrl = c === 0 ? (i >> 1) & 1 : i & 1;
    out[ctrl ? i ^ (t === 0 ? 2 : 1) : i] = s[i];
  }
  return out;
}
export function swap(s) {
  const out = s.map(() => C(0));
  for (let i = 0; i < 4; i++) out[((i & 1) << 1) | ((i >> 1) & 1)] = s[i];
  return out;
}
export const probs = s => s.map(a => a.re * a.re + a.im * a.im);
export const norm = s => probs(s).reduce((x, y) => x + y, 0);

export function fmtAmp(a) {
  const f = x => (Math.abs(x) < 1e-12 ? 0 : x).toFixed(4);
  if (Math.abs(a.im) < 1e-12) return f(a.re);
  if (Math.abs(a.re) < 1e-12) return f(a.im) + 'i';
  return `${f(a.re)}${a.im < 0 ? '-' : '+'}${f(Math.abs(a.im))}i`;
}
// Concurrence of a pure two-qubit state: 2|c00*c11 - c01*c10|. 0 = separable, 1 = maximally entangled.
export const concurrence = s => { const d = sub(mul(s[0], s[3]), mul(s[1], s[2])); return 2 * Math.hypot(d.re, d.im); };

// Seeded RNG (mulberry32) so experiments are repeatable
export function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function sample(p, r) { const x = r(); let c = 0; for (let i = 0; i < p.length; i++) { c += p[i]; if (x < c) return i; } return p.length - 1; }
export function shots(s, n, r) { const p = probs(s), cnt = [0, 0, 0, 0]; for (let k = 0; k < n; k++) cnt[sample(p, r)]++; return cnt; }

export function bell(name) {
  let s = cnot(apply1(zero(), GATES.H, 0), 0, 1);               // Phi+
  if (name === 'phi-') s = apply1(s, GATES.Z, 0);
  if (name === 'psi+') s = apply1(s, GATES.X, 1);
  if (name === 'psi-') s = apply1(apply1(s, GATES.X, 1), GATES.Z, 0);
  return s;
}
// Real observable cos(t)Z + sin(t)X (measurement direction in the X-Z plane)
export const obs = t => [[C(Math.cos(t)), C(Math.sin(t))], [C(Math.sin(t)), C(-Math.cos(t))]];
export function expect(s, A, B) {                              // <psi| A (x) B |psi>
  const o = apply1(apply1(s, A, 0), B, 1);
  return s.reduce((acc, a, i) => acc + a.re * o[i].re + a.im * o[i].im, 0);
}
export function chsh(s, a, a2, b, b2) {
  const E = (x, y) => expect(s, obs(x), obs(y));
  const e1 = E(a, b), e2 = E(a, b2), e3 = E(a2, b), e4 = E(a2, b2);
  return { e1, e2, e3, e4, S: e1 + e2 + e3 - e4 };
}

export function runTests() {
  const t = [], ok = (n, c) => t.push([n, !!c]), close = (a, b) => Math.abs(a - b) < 1e-9;
  ok('Initial state is normalised', close(norm(zero()), 1));
  let s = apply1(zero(), GATES.H, 0);
  ok('Hadamard gives 50/50 on qubit 1', close(probs(s)[0], .5) && close(probs(s)[2], .5));
  ok('Hadamard preserves normalisation', close(norm(s), 1));
  const x = apply1(zero(), GATES.X, 0);
  ok('CNOT flips target when control=1', close(probs(cnot(x, 0, 1))[3], 1));
  s = cnot(s, 0, 1);
  ok('H then CNOT creates Φ+', close(probs(s)[0], .5) && close(probs(s)[3], .5) && close(probs(s)[1], 0));
  ok('Φ+ concurrence = 1', close(concurrence(s), 1));
  ok('Product state concurrence = 0', close(concurrence(apply1(zero(), GATES.H, 0)), 0));
  ok('Φ+ correlation E(0,0) = +1', close(expect(bell('phi+'), obs(0), obs(0)), 1));
  ok('Ψ− correlation E(0,0) = −1', close(expect(bell('psi-'), obs(0), obs(0)), -1));
  ok('CHSH |S| = 2√2 at optimal angles', close(Math.abs(chsh(bell('phi+'), 0, Math.PI / 2, Math.PI / 4, -Math.PI / 4).S), 2 * Math.SQRT2));
  const c = shots(bell('phi+'), 20000, rng(7));
  ok('Sampling P(00) ≈ 0.5 over 20000 seeded shots', Math.abs(c[0] / 20000 - .5) < .02 && c[1] + c[2] === 0);
  return t;
}

