/**
 * math.test.js  -  run with:  node tests/math.test.js   (or: npm test)
 * Verifies every gate against known results AND against its Bloch rotation.
 */
import { GATE_NAMES, matrixOf, rotationOf, applyGate, rotateVector, isParametric } from '../js/core/gates.js';
import { KET_0, KET_1, KET_PLUS, fromAngles, normalize, blochVector, anglesOf, probabilities, namedPoint, formatKet } from '../js/core/qubit.js';
import { sampleShots, seededRandom } from '../js/core/measure.js';
import { History } from '../js/core/history.js';
import { abs2, conj, mul, add } from '../js/core/complex.js';

let failed = 0;
const near = (a, b, tol = 1e-9) => a.length === b.length && a.every((x, i) => Math.abs(x - b[i]) < tol);
function check(name, ok, detail = '') {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name} ${detail}`);
  if (!ok) failed++;
}
const after = (g, theta, state) => blochVector(normalize(applyGate(g, state, theta)));
const fmt = (v) => `(${v.map((x) => (Math.abs(x) < 5e-10 ? 0 : x).toFixed(3)).join(', ')})`;

// ---- Required checks ------------------------------------------------------
const cases = [
  ['X|0>',       'X',  0,   KET_0,    [0, 0, -1]],
  ['H|0>',       'H',  0,   KET_0,    [1, 0, 0]],
  ['Z|0>',       'Z',  0,   KET_0,    [0, 0, 1]],
  ['S|+>',       'S',  0,   KET_PLUS, [0, 1, 0]],
  ['T|+>',       'T',  0,   KET_PLUS, [Math.SQRT1_2, Math.SQRT1_2, 0]],
  ['RX(180)|0>', 'RX', 180, KET_0,    [0, 0, -1]],
  ['RY(90)|0>',  'RY', 90,  KET_0,    [1, 0, 0]],
  ['H|+> = |0>', 'H',  0,   KET_PLUS, [0, 0, 1]],
  ['X|1> = |0>', 'X',  0,   KET_1,    [0, 0, 1]],
];
for (const [name, g, t, s, expected] of cases) {
  const got = after(g, t, s);
  check(name, near(got, expected), fmt(got));
}

// ---- Bloch coordinates from angles -----------------------------------------
// x = sin(t)cos(p), y = sin(t)sin(p), z = cos(t)
const s60 = Math.sin(Math.PI / 3);
const refV = blochVector(fromAngles(60, 45));
check('theta=60, phi=45 -> (0.612, 0.612, 0.500)', near(refV, [s60 * Math.SQRT1_2, s60 * Math.SQRT1_2, 0.5]), fmt(refV));
const back = anglesOf(refV);
check('anglesOf recovers theta=60, phi=45', Math.abs(back.theta - 60) < 1e-9 && Math.abs(back.phi - 45) < 1e-9, `${back.theta.toFixed(2)}, ${back.phi.toFixed(2)}`);

// ---- Every gate is unitary and equals its Bloch rotation --------------------
const rnd = seededRandom(7);
let unitaryBad = 0, rotBad = 0;
for (let i = 0; i < 300; i++) {
  const s = normalize(fromAngles(rnd() * 180, rnd() * 360));
  for (const g of GATE_NAMES) {
    const t = isParametric(g) ? rnd() * 720 - 360 : 0;
    const out = applyGate(g, s, t);
    if (Math.abs(abs2(out[0]) + abs2(out[1]) - 1) > 1e-9) unitaryBad++;
    const { axis, angle } = rotationOf(g, t);
    if (!near(blochVector(normalize(out)), rotateVector(blochVector(s), axis, angle), 1e-9)) rotBad++;
  }
}
check('all gates preserve length (unitary)', unitaryBad === 0, `${unitaryBad} failures / 2700`);
check('matrix result == rotation about stated axis & angle', rotBad === 0, `${rotBad} failures / 2700`);

// U†U = I for every gate
let dagBad = 0;
for (const g of GATE_NAMES) {
  const M = matrixOf(g, 53);
  for (let r = 0; r < 2; r++) for (let q = 0; q < 2; q++) {
    let sum = [0, 0];
    for (let k = 0; k < 2; k++) sum = add(sum, mul(conj(M[k][r]), M[k][q]));
    if (Math.abs(sum[0] - (r === q ? 1 : 0)) > 1e-9 || Math.abs(sum[1]) > 1e-9) dagBad++;
  }
}
check('U†U = I for every gate', dagBad === 0);

// ---- Physics identities -----------------------------------------------------
const hzh = normalize(applyGate('H', applyGate('Z', applyGate('H', KET_0))));
check('H Z H |0> = X|0>', near(blochVector(hzh), [0, 0, -1]), fmt(blochVector(hzh)));
const ss = normalize(applyGate('S', applyGate('S', KET_PLUS)));
check('S S |+> = Z|+> = |->', near(blochVector(ss), [-1, 0, 0]), fmt(blochVector(ss)));
const tt = normalize(applyGate('T', applyGate('T', KET_PLUS)));
check('T T |+> = S|+>', near(blochVector(tt), [0, 1, 0]), fmt(blochVector(tt)));

// Global phase must not move the vector: RZ(t)|0> only changes global phase
for (const t of [30, 90, 180, 270]) {
  const v = after('RZ', t, KET_0);
  check(`RZ(${t})|0> stays at north pole (global phase only)`, near(v, [0, 0, 1]));
}
check('RZ(90)|+> = |+i>', near(after('RZ', 90, KET_PLUS), [0, 1, 0]));

// ---- Probabilities, naming, formatting -------------------------------------
const hp = probabilities(normalize(applyGate('H', KET_0)));
check('H|0> gives P(0)=P(1)=0.5', Math.abs(hp.p0 - 0.5) < 1e-12 && Math.abs(hp.p1 - 0.5) < 1e-12);
const xp = probabilities(applyGate('X', KET_0));
check('X|0> gives P(1)=1', Math.abs(xp.p1 - 1) < 1e-12);
check('namedPoint finds |+> on +X', namedPoint(after('H', 0, KET_0))?.ket === '|+⟩');
check('namedPoint is null for a general state', namedPoint(refV) === null);
check('formatKet H|0>', formatKet(normalize(applyGate('H', KET_0))) === '0.707|0⟩ + 0.707|1⟩', formatKet(normalize(applyGate('H', KET_0))));
check('formatKet Z|+>', formatKet(normalize(applyGate('Z', KET_PLUS))) === '0.707|0⟩ − 0.707|1⟩', formatKet(normalize(applyGate('Z', KET_PLUS))));
check('formatKet S|+>', formatKet(normalize(applyGate('S', KET_PLUS))) === '0.707|0⟩ + 0.707i|1⟩', formatKet(normalize(applyGate('S', KET_PLUS))));
check('formatKet X|0>', formatKet(normalize(applyGate('X', KET_0))) === '1|1⟩', formatKet(normalize(applyGate('X', KET_0))));

// ---- Measurement ------------------------------------------------------------
const run = sampleShots(0.5, 1024, seededRandom(42));
check('shots add up to 1024', run.counts[0] + run.counts[1] === 1024, JSON.stringify(run.counts));
check('50/50 shots are close to 512 (within 60)', Math.abs(run.counts[0] - 512) < 60);
check('p0=1 gives only zeros', sampleShots(1, 500).counts[1] === 0);
check('p0=0 gives only ones', sampleShots(0, 500).counts[0] === 0);

// ---- History (undo / redo) --------------------------------------------------
const h = new History(KET_0, 'Start');
h.push(KET_1, 'X'); h.push(KET_PLUS, 'H');
check('history log', h.log.join(',') === 'Start,X,H');
h.undo();
check('undo moves back', h.current.label === 'X' && h.canRedo && h.canUndo);
h.redo();
check('redo moves forward', h.current.label === 'H' && !h.canRedo);
h.undo(); h.undo(); h.push(KET_PLUS, 'H2');
check('new action after undo clears redo', !h.canRedo && h.log.join(',') === 'Start,H2');
h.undo(); h.undo();
check('cannot undo past the start', h.current.label === 'Start' && !h.canUndo);

console.log(failed ? `\n${failed} TEST(S) FAILED` : '\nALL TESTS PASSED');
process.exit(failed ? 1 : 0);