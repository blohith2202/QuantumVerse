// Tests for the Double-Slit lab: node tests/doubleslit.test.js
import { PHYS, intensity, fringeSpacing, diffractionZero, buildCdf, sampleY, theoryBins, binOf, makeRng, wavelengthToRGB, sinc } from '../js/doubleslit/physics.js';
import { Sim, GEOM, POOL } from '../js/doubleslit/sim.js';

let failed = 0;
const ok = (name, cond, extra = '') => { console.log(`${cond ? 'PASS' : 'FAIL'}  ${name} ${extra}`); if (!cond) failed++; };
const near = (a, b, tol) => Math.abs(a - b) <= tol;

const both = { slitA: true, slitB: true, which: false, d: 0.25, lambda: 550 };
const one = { ...both, slitB: false };
const path = { ...both, which: true };

// ---- formulas ----
ok('sinc(0) = 1', sinc(0) === 1);
ok('fringe spacing = lambda L / d (550 nm, 0.25 mm -> 2.2 mm)', near(fringeSpacing(0.25, 550), 2.2, 1e-9), String(fringeSpacing(0.25, 550)));
ok('single-slit first zero = lambda L / a (11 mm)', near(diffractionZero(550), 11, 1e-9));
ok('double slit: bright centre I(0) = 1', near(intensity(0, both), 1, 1e-12));
const dy = fringeSpacing(both.d, both.lambda);
ok('double slit: bright fringe at one fringe spacing', intensity(dy, both) / (sinc(Math.PI * PHYS.a * dy / (550e-6 * PHYS.L)) ** 2) > 0.999);
ok('double slit: dark fringe halfway between bright fringes', intensity(dy / 2, both) < 1e-6, String(intensity(dy / 2, both)));
ok('single slit: zero at lambda L / a', intensity(diffractionZero(550), one) < 1e-9);
ok('single slit: broad band, no fine fringes', intensity(dy / 2, one) > 0.9);
ok('single slit A or B gives the same far-field pattern', near(intensity(3.3, one), intensity(3.3, { ...both, slitA: false }), 1e-12));
ok('both closed: no intensity', intensity(0, { ...both, slitA: false, slitB: false }) === 0);
const env = (y) => sinc((Math.PI * PHYS.a * y) / (550e-6 * PHYS.L)) ** 2;
ok('which-path: fringes vanish (I = envelope / 2)', near(intensity(dy / 2, path), env(dy / 2) / 2, 1e-12) && near(intensity(dy, path), env(dy) / 2, 1e-12));
ok('larger d -> closer fringes', fringeSpacing(0.4, 550) < fringeSpacing(0.2, 550));
ok('larger wavelength -> wider fringes', fringeSpacing(0.25, 700) > fringeSpacing(0.25, 400));

// ---- sampling ----
const rng = makeRng(12345);
const N = 200000;
function histogram(p) {
  const t = buildCdf(p);
  const h = new Float64Array(PHYS.NB);
  for (let i = 0; i < N; i++) h[binOf(sampleY(t, rng()))]++;
  return h;
}
const hBoth = histogram(both);
const wBoth = theoryBins(both);
let maxRel = 0;
for (let i = 0; i < PHYS.NB; i++) if (wBoth[i] > 0.004) maxRel = Math.max(maxRel, Math.abs(hBoth[i] / N - wBoth[i]) / wBoth[i]);
ok('double-slit samples follow the theory (bins above 0.4%)', maxRel < 0.12, `max relative error ${(maxRel * 100).toFixed(1)}%`);
const c0 = binOf(0), cDark = binOf(dy / 2);
ok('double-slit samples: centre bin far brighter than dark-fringe bin', hBoth[c0] > 8 * hBoth[cDark], `${hBoth[c0]} vs ${hBoth[cDark]}`);
const hPath = histogram(path);
const ratio = hPath[binOf(0.0)] / Math.max(1, hPath[binOf(dy / 2)]);
ok('which-path samples: no fringes (centre ~ same as between-fringe position)', ratio > 0.8 && ratio < 1.25, `ratio ${ratio.toFixed(2)}`);
const hOne = histogram(one);
let mean = 0; for (let i = 0; i < PHYS.NB; i++) mean += hOne[i] * (-PHYS.YMAX + (i + 0.5) * (2 * PHYS.YMAX / PHYS.NB)); mean /= N;
ok('single-slit samples are centred', Math.abs(mean) < 0.05, mean.toFixed(3));
ok('theory bins sum to 1', near(wBoth.reduce((a, b) => a + b, 0), 1, 1e-9));
ok('wavelength colour is valid', [400, 450, 500, 550, 600, 650, 700].every((n) => wavelengthToRGB(n).every((c) => c >= 0 && c <= 1)));

// ---- simulation ----
function run(sim, seconds) { const dt = 1 / 60; let maxActive = 0; for (let t = 0; t < seconds; t += dt) { sim.update(dt); maxActive = Math.max(maxActive, sim.activeCount); } return maxActive; }

let s = new Sim(makeRng(1));
let hitEvents = 0; s.cb.hit = () => hitEvents++;
s.fire(100); run(s, 15);
ok('fire 100: exactly 100 detections', s.hits === 100 && hitEvents === 100, `${s.hits}`);
ok('fire 100: bins add up, nothing left in flight', s.bins.reduce((a, b) => a + b, 0) === 100 && s.activeCount === 0);

s = new Sim(makeRng(2)); s.fire(1000); const peak = run(s, 40);
ok('fire 1000: all detected within 40 s, pool never exceeded', s.hits === 1000 && peak <= POOL, `hits ${s.hits}, peak ${peak}`);

s = new Sim(makeRng(3)); s.setParams({ slitA: false, slitB: false }); s.fire(50); run(s, 10);
ok('both slits closed: all blocked, none detected', s.blocked === 50 && s.hits === 0);

s = new Sim(makeRng(4)); s.setParams({ oneAtATime: true }); s.fire(10); let maxA = 0, t = 0;
while (t < 30) { s.update(1 / 60); maxA = Math.max(maxA, s.activeCount); t += 1 / 60; }
ok('one at a time: never more than one particle in flight', maxA === 1 && s.hits === 10, `max ${maxA}, hits ${s.hits}`);

s = new Sim(makeRng(5)); s.fire(30); run(s, 3); const before = s.hits;
const changed = s.setParams({ d: 0.3 });
ok('changing the slit separation clears the screen', changed && s.hits === 0 && before > 0 && s.activeCount === 0);
ok('changing only the speed keeps the screen', !s.setParams({ speed: 8 }));

s = new Sim(makeRng(6)); let slitClicks = 0; s.cb.slit = () => slitClicks++;
s.setParams({ which: true }); s.fire(40); run(s, 10);
ok('which-path detector clicks once per particle', slitClicks === 40, String(slitClicks));
s = new Sim(makeRng(7)); slitClicks = 0; s.cb.slit = () => slitClicks++; s.fire(40); run(s, 10);
ok('no detector clicks without the detector', slitClicks === 0);

s = new Sim(makeRng(8)); s.fire(5); s.paused = true; run(s, 2);
ok('pause freezes the experiment', s.hits === 0 && s.queue === 5);

const o = {};
s = new Sim(makeRng(9)); s.fire(1); s.update(0.02);
const i = s.act.indexOf(1); s.state(i, o);
ok('particle starts at the source and flies toward the barrier', o.z < GEOM.zSrc && o.z > GEOM.zBar);

console.log(failed ? `\n${failed} TEST(S) FAILED` : '\nALL DOUBLE-SLIT TESTS PASSED');
process.exit(failed ? 1 : 0);