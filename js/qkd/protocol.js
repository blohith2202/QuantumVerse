/* BB84 protocol logic: pure functions, no DOM, no animation. Playback speed never enters here. */
export const THRESHOLD = 11; // illustrative abort threshold (%)
export const ANGLE = { '+0': 0, '+1': 90, x0: 45, x1: 135 };
function hash(s) { let h = 1779033703 ^ s.length; for (let i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); } h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return (h ^ (h >>> 16)) >>> 0; }
export function rng(seed, label = '') { let a = hash(seed + '|' + label); return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const h2 = (p) => (p <= 0 || p >= 1 ? 0 : -p * Math.log2(p) - (1 - p) * Math.log2(1 - p));
/* P(outcome 0) for a linearly polarized photon measured in a basis: cos^2(theta - phi) */
export function probZero(state, basis) {
  const d = ((ANGLE[state.basis + state.bit] - (basis === '+' ? 0 : 45)) * Math.PI) / 180, p = Math.cos(d) ** 2;
  return p < 1e-9 ? 0 : p > 1 - 1e-9 ? 1 : p;
}
/* u is a uniform random number in [0,1). Returns the post-measurement state (collapsed into the measured basis). */
export function measure(state, basis, u) { return { basis, bit: u < probZero(state, basis) ? 0 : 1 }; }
function shuffle(a, r) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
/* Cascade-style error correction: block parities + bisection, 3 passes. Counts every disclosed parity bit. */
function cascade(ka, kb, r) {
  const n = ka.length, b = kb.slice(); let leaked = 0;
  const par = (a, idx) => idx.reduce((s, i) => s ^ a[i], 0);
  const bisect = (idx) => { let lo = idx; while (lo.length > 1) { const h = lo.slice(0, Math.ceil(lo.length / 2)); leaked++; lo = par(ka, h) !== par(b, h) ? h : lo.slice(h.length); } b[lo[0]] ^= 1; };
  for (const bs of [8, 16, 32]) {
    const perm = shuffle([...Array(n).keys()], r);
    for (let s = 0; s < n; s += bs) { const idx = perm.slice(s, s + bs); leaked++; if (par(ka, idx) !== par(b, idx)) bisect(idx); }
  }
  return { kb: b, leaked };
}
/* Privacy amplification with a random binary (Hankel/Toeplitz-type) universal hash */
function hashKey(k, m, r) {
  if (m <= 0) return [];
  const t = Array.from({ length: k.length + m - 1 }, () => (r() < 0.5 ? 1 : 0));
  return Array.from({ length: m }, (_, i) => { let s = 0; for (let j = 0; j < k.length; j++) s ^= t[i + j] & k[j]; return s; });
}
/* cfg: n, seed, eveRate 0..1, eveBasis 'random'|'+'|'x', noise 0..1, loss 0..1, bits (optional array), sampleFrac */
export function runBB84(c = {}) {
  const cfg = { n: 64, seed: 'qv', eveRate: 0, eveBasis: 'random', noise: 0, loss: 0, bits: null, sampleFrac: 0.5, ...c };
  const n = cfg.bits ? cfg.bits.length : cfg.n, S = String(cfg.seed), r = (l) => rng(S, l);
  const rAbit = r('abit'), rAbas = r('abas'), rBbas = r('bbas'), rEbas = r('ebas'), rEu = r('eu'), rEm = r('em'), rBm = r('bm'), rNoise = r('noise'), rLoss = r('loss');
  const A = [], E = [], B = [];
  for (let i = 0; i < n; i++) { // every stream is consumed once per photon, so changing one setting never reshuffles the others
    const rb = rAbit(), a = { bit: cfg.bits ? cfg.bits[i] : rb < 0.5 ? 0 : 1, basis: rAbas() < 0.5 ? '+' : 'x' };
    const hit = rEu() < cfg.eveRate, rb2 = rEbas(), eb = cfg.eveBasis === 'random' ? (rb2 < 0.5 ? '+' : 'x') : cfg.eveBasis, eu = rEm();
    let photon = a, e = null;
    if (hit) { const m = measure(a, eb, eu); e = { basis: eb, bit: m.bit, wrong: eb !== a.basis }; photon = m; } // intercept-resend
    const lost = rLoss() < cfg.loss, bb = rBbas() < 0.5 ? '+' : 'x', m2 = measure(photon, bb, rBm()), flip = rNoise() < cfg.noise;
    A.push(a); E.push(e); B.push({ basis: bb, bit: flip ? 1 - m2.bit : m2.bit, flip, lost });
  }
  const detected = B.filter((b) => !b.lost).length;
  const sifted = []; for (let i = 0; i < n; i++) if (!B[i].lost && A[i].basis === B[i].basis) sifted.push(i);
  const bad = (i) => A[i].bit !== B[i].bit;
  const tn = sifted.length ? Math.max(1, Math.round(sifted.length * cfg.sampleFrac)) : 0;
  const test = new Set(shuffle(sifted.slice(), r('sample')).slice(0, tn));
  const errors = [...test].filter(bad).length, qber = tn ? (errors / tn) * 100 : null;
  const errAll = sifted.filter(bad).length, fullQber = sifted.length ? (errAll / sifted.length) * 100 : null;
  const abort = qber === null || qber > THRESHOLD;
  const rest = sifted.filter((i) => !test.has(i)), ka = rest.map((i) => A[i].bit), kb = rest.map((i) => B[i].bit);
  const rawErr = ka.reduce((s, b, i) => s + (b !== kb[i] ? 1 : 0), 0);
  let kb2 = kb, leaked = 0, remaining = rawErr, verified = false, h = 0, final = [], finalB = [];
  if (!abort && ka.length) {
    const ec = cascade(ka, kb, r('ec')); kb2 = ec.kb; leaked = ec.leaked;
    remaining = ka.reduce((s, b, i) => s + (b !== kb2[i] ? 1 : 0), 0); verified = remaining === 0;
    h = h2(qber / 100); // educational estimate: m = L - leak_EC - L*h2(QBER) - 8 (not a rigorous finite-key bound)
    const m = verified ? Math.max(0, Math.floor(ka.length - leaked - ka.length * h - 8)) : 0;
    final = hashKey(ka, m, r('pa')); finalB = hashKey(kb2, m, r('pa'));
  }
  const fp = hash(JSON.stringify([A.map((a) => a.bit + a.basis), B.map((b) => (b.lost ? 'L' : b.bit) + b.basis), final])).toString(16).padStart(8, '0');
  return { cfg, n, A, E, B, detected, lostCount: n - detected, sifted, test, errors, qber, errAll, fullQber, abort, rest, ka, kb, kb2, rawErr, leaked, remaining, verified, h, final, finalB, m: final.length, eveHits: E.filter(Boolean).length, fp };
}
export function compareRates(cfg, rates = [0, 0.25, 0.5, 0.75, 1]) {
  return rates.map((f) => { const x = runBB84({ ...cfg, eveRate: f }); return { rate: f, qber: x.qber, full: x.fullQber, theory: f * 25, abort: x.abort }; });
}