/**
 * content.test.js - run with: node tests/content.test.js
 * Checks that every experiment is solvable by its listed solution,
 * that gate tables compute, and that the content is complete.
 */
import { GATE_NAMES, applyGate } from '../js/core/gates.js';
import { fromAngles, normalize, blochVector } from '../js/core/qubit.js';
import { GATES, truthTable, describeStep, numericMatrixCells } from '../js/data/gateInfo.js';
import { EXPERIMENTS } from '../js/data/experiments.js';
import { LESSONS, QUIZ_BANK } from '../js/data/lessons.js';

let failed = 0;
const check = (name, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name} ${d}`); if (!ok) failed++; };

for (const e of EXPERIMENTS) {
  let s = normalize(fromAngles(...e.start));
  for (const [g, a = 0] of e.solution) {
    check(`${e.id}: gate ${g} is allowed`, !e.allowed || e.allowed.includes(g));
    s = normalize(applyGate(g, s, a));
  }
  const v = blochVector(s), t = blochVector(fromAngles(...e.goal));
  const d = Math.hypot(v[0] - t[0], v[1] - t[1], v[2] - t[2]);
  check(`experiment "${e.id}" solution reaches the goal`, d < 1e-9, `distance ${d.toExponential(1)}`);
  const sameStart = Math.hypot(...blochVector(fromAngles(...e.start)).map((x, i) => x - t[i])) > 0.1;
  check(`experiment "${e.id}" does not start on the goal`, sameStart);
}
check('experiment ids are unique', new Set(EXPERIMENTS.map((e) => e.id)).size === EXPERIMENTS.length);

for (const g of GATE_NAMES) {
  const info = GATES[g];
  check(`gate ${g} has all text fields`, ['title', 'short', 'family', 'axis', 'angle', 'tagline', 'plain', 'picture', 'remember', 'uses'].every((k) => info[k]) && info.pretty.length === 4);
  const rows = truthTable(g, 90);
  check(`gate ${g} truth table has 6 rows that sum to 1`, rows.length === 6 && rows.every((r) => Math.abs(r.p0 + r.p1 - 1) < 1e-9));
  check(`gate ${g} numeric matrix has 4 cells`, numericMatrixCells(g, 90).length === 4);
  const s = normalize(fromAngles(60, 45));
  check(`gate ${g} describeStep returns text`, describeStep(g, 90, s, normalize(applyGate(g, s, 90))).length > 40);
}
const t = (g, d) => truthTable(g, d).map((r) => r.output).join(' ');
check('X table', t('X') === '|1⟩ |0⟩ |+⟩ |−⟩ |−i⟩ |+i⟩', t('X'));
check('H table', t('H') === '|+⟩ |−⟩ |0⟩ |1⟩ |−i⟩ |+i⟩', t('H'));
check('Z table', t('Z') === '|0⟩ |1⟩ |−⟩ |+⟩ |−i⟩ |+i⟩', t('Z'));
check('S table', t('S') === '|0⟩ |1⟩ |+i⟩ |−i⟩ |−⟩ |+⟩', t('S'));

const DEMOS = ['search', 'doubleslit', 'bloch', 'shots', 'interference', 'bell', 'nocloning', 'scaling'];
check('9 lessons with id, title, goal and sections', LESSONS.length === 9 && LESSONS.every((l) => l.id && l.title && l.goal && l.sections.length >= 2));
check('lesson ids are unique', new Set(LESSONS.map((l) => l.id)).size === LESSONS.length);
check('every section has a valid kind and content or demo', LESSONS.every((l) => l.sections.every((s) => ['idea', 'math', 'try', 'deep'].includes(s.k) && s.title && (s.html || s.demo))));
check('every demo name exists in learn.js', LESSONS.every((l) => l.sections.every((s) => !s.demo || DEMOS.includes(s.demo))));
for (const level of ['Easy', 'Medium', 'Hard']) {
  const bank = QUIZ_BANK[level] || [];
  check(`${level} quiz has at least 10 questions`, bank.length >= 10, `${bank.length}`);
  check(`${level} quiz answers are valid`, bank.every(([q, o, a, w]) => q && o.length >= 3 && a >= 0 && a < o.length && w));
}
console.log(failed ? `\n${failed} TEST(S) FAILED` : '\nALL CONTENT TESTS PASSED');
process.exit(failed ? 1 : 0);