/** pe-exp2.js - Experiment 2 (virtual lab) for the Photoelectric Effect, white theme, no page change.
 *  Order inside: 1 Understand (short concept), 2 Experiment (live lab + 3 graphs), 3 Tasks (5, with correct / wrong).
 *  Shown inside the Photoelectric hub card and inside the "Dive deeper" Experiment 2 tab.
 *  Values are illustrative simulation data, not real laboratory measurements. */
const CSS = `
.px2,.px2 *{box-sizing:border-box}
.px2{font-family:Inter,system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif;color:#0f1b3d;line-height:1.5;text-align:left;background:#fff;padding:2px 0 18px}
.px2:fullscreen{overflow:auto;padding:20px clamp(12px,3vw,44px)}
.px2 button{font:inherit;cursor:pointer;text-decoration:none}
.px2 h3,.px2 h4,.px2 h5,.px2 p{margin:0}
.px2-hide{display:none!important}
.px2-head{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:14px;padding:6px 0 14px}
.px2-back,.px2-fs{display:inline-flex;align-items:center;gap:8px;padding:9px 18px;border-radius:999px;border:1.5px solid #c9d8ef;background:#fff;color:#1d4ed8;font-weight:700;font-size:.92rem;box-shadow:0 2px 8px rgba(30,64,175,.1);transition:background .18s,border-color .18s}
.px2-back:hover,.px2-fs:hover{background:#eff6ff;border-color:#2563eb}
.px2-title h3{font-size:1.4rem;color:#0b1b4d;line-height:1.2}
.px2-title p{color:#5a6b8c;font-size:.92rem;margin-top:2px}
.px2-steps{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:20px;padding:8px;border-radius:999px;background:#f3f8ff;border:1px solid #dbe5f5;width:fit-content;max-width:100%}
.px2-steps button{display:inline-flex;align-items:center;gap:8px;padding:6px 16px 6px 6px;border-radius:999px;border:0;background:transparent;color:#1e3a8a;font-weight:650;font-size:.92rem}
.px2-steps button:hover{background:#fff;box-shadow:0 2px 8px rgba(30,64,175,.12)}
.px2-steps i,.px2-sh i{display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:linear-gradient(135deg,#2563eb,#4f46e5);color:#fff;font-style:normal;font-weight:800;font-size:.85rem}
.px2-steps em{font-style:normal;font-size:.78rem;padding:2px 8px;border-radius:999px;background:#dbeafe;color:#1d4ed8}
.px2-sec{margin-bottom:26px;scroll-margin-top:84px}
.px2-sh{display:flex;align-items:center;gap:12px;margin-bottom:14px}
.px2-sh i{width:36px;height:36px;font-size:1rem}
.px2-sh h4{font-size:1.25rem;color:#0b1b4d;line-height:1.2}
.px2-sh span{display:block;color:#5a6b8c;font-size:.9rem}
.px2-card{background:#fff;border:1px solid #dbe5f5;border-radius:18px;box-shadow:0 6px 22px rgba(30,64,175,.07);padding:16px}
.px2-lead{font-size:1.02rem;color:#334e7a;max-width:78ch;margin-bottom:14px}
.px2-rules{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.px2-rule{padding:14px 16px;border-radius:16px;background:#fff;border:1px solid #dbe5f5;border-top:4px solid var(--c);box-shadow:0 6px 18px rgba(30,64,175,.06)}
.px2-rule b{display:block;font-size:1rem;color:#0b1b4d;margin-bottom:4px}
.px2-rule span{font-size:.9rem;color:#4a5d82}
.px2-forms{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-top:14px}
.px2-form{padding:12px 14px;border-radius:14px;background:#eef4ff;border:1px solid #c7d8f5}
.px2-eq{display:block;font:800 1.2rem Georgia,'Times New Roman',serif;color:#1e3a8a}
.px2-form small{color:#4a5d82;font-size:.82rem}
.px2-lab{display:grid;grid-template-columns:minmax(0,1fr) 350px;gap:16px;align-items:start}
.px2-col{display:grid;gap:16px;min-width:0}
.px2-cv{display:block;width:100%;height:340px;border-radius:12px;background:linear-gradient(180deg,#fafcff,#eef5ff)}
.px2-status{margin-top:10px;padding:11px 14px;border-radius:12px;font-size:.94rem;border:1px solid #bfdbfe;background:#eff6ff;color:#1e3a8a}
.px2-status.is-no{border-color:#fcd34d;background:#fffbeb;color:#92400e}
.px2-status.is-ok{border-color:#6ee7b7;background:#ecfdf5;color:#065f46}
.px2-gtabs{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}
.px2-gtab{padding:7px 14px;border-radius:999px;border:1.5px solid #dbe5f5;background:#f6f9ff;color:#334e7a;font-weight:650;font-size:.85rem}
.px2-gtab:hover{border-color:#2563eb}
.px2-gtab.is-on{background:linear-gradient(135deg,#2563eb,#4f46e5);border-color:#2563eb;color:#fff}
.px2-graph{display:block;width:100%;height:260px;border-radius:12px;background:#f9fbff;border:1px solid #e3ebf8}
.px2-note{margin-top:8px;font-size:.85rem;color:#5a6b8c}
.px2-card h5{font-size:.78rem;text-transform:uppercase;letter-spacing:.06em;color:#5a6b8c;margin:14px 0 8px}
.px2-card h5:first-child{margin-top:0}
.px2-chips{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}
.px2-chip{display:flex;flex-direction:column;align-items:center;padding:8px 2px;border-radius:12px;border:1.5px solid #dbe5f5;background:#f6f9ff;color:#0f1b3d}
.px2-chip b{font-size:1rem}.px2-chip span{font-size:.7rem;color:#5a6b8c}
.px2-chip:hover{border-color:#2563eb;background:#eef5ff}
.px2-chip.is-on{border-color:#2563eb;background:#e0efff;box-shadow:inset 0 0 0 1px #2563eb}
.px2-sl{margin-bottom:10px}
.px2-sl label{display:flex;justify-content:space-between;align-items:center;font-size:.9rem;color:#334e7a;margin-bottom:4px}
.px2-sl output{font-weight:700;color:#0f1b3d;display:inline-flex;align-items:center;gap:6px}
.px2-sw{width:14px;height:14px;border-radius:50%;border:1px solid rgba(0,0,0,.2)}
.px2-sl input[type=range]{width:100%;height:22px;margin:0;background:transparent;-webkit-appearance:none;appearance:none}
.px2-sl input[type=range]::-webkit-slider-runnable-track{height:6px;border-radius:999px;background:linear-gradient(90deg,#2563eb var(--p,50%),#dbe5f5 var(--p,50%))}
.px2-sl input[type=range]::-moz-range-track{height:6px;border-radius:999px;background:#dbe5f5}
.px2-sl input[type=range]::-moz-range-progress{height:6px;border-radius:999px;background:#2563eb}
.px2-sl input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:18px;height:18px;margin-top:-6px;border-radius:50%;background:#fff;border:3px solid #2563eb;box-shadow:0 1px 4px rgba(15,27,61,.3)}
.px2-sl input[type=range]::-moz-range-thumb{width:14px;height:14px;border-radius:50%;background:#fff;border:3px solid #2563eb}
.px2-sl input.px2-rainbow::-webkit-slider-runnable-track{background:linear-gradient(90deg,#7c3aed,#8b5cf6 12%,#3b82f6 25%,#22d3ee 35%,#34d399 45%,#facc15 55%,#fb923c 68%,#ef4444 80%,#7f1d1d)}
.px2-sl input.px2-rainbow::-moz-range-track{background:linear-gradient(90deg,#7c3aed,#3b82f6,#22d3ee,#34d399,#facc15,#fb923c,#ef4444,#7f1d1d)}
.px2-btns{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.px2-btn{padding:9px 10px;border-radius:11px;border:1px solid #c9d8ef;background:#fff;color:#1e3a8a;font-weight:650;font-size:.85rem;box-shadow:0 2px 6px rgba(30,64,175,.06)}
.px2-btn:hover{background:#eff6ff;border-color:#2563eb}
.px2-btn--main{grid-column:1/-1;background:linear-gradient(135deg,#2563eb,#4f46e5);border-color:#2563eb;color:#fff;box-shadow:0 8px 20px rgba(37,99,235,.28)}
.px2-btn--main:hover{background:linear-gradient(135deg,#3b78f0,#5b54ea)}
.px2-btn--main.is-off{background:#fff;color:#b45309;border-color:#f59e0b;box-shadow:none}
.px2-read{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.px2-read div{padding:9px 11px;border-radius:12px;background:#f6f9ff;border:1px solid #e3ebf8;border-left:3px solid #38bdf8}
.px2-read span{display:block;font-size:.72rem;color:#5a6b8c}
.px2-read b{font-size:.98rem;color:#0f1b3d}
.px2-eb{margin-top:6px}
.px2-eb-track{position:relative;height:18px;border-radius:999px;background:#e8eef9;overflow:hidden}
.px2-eb-track i{position:absolute;top:0;bottom:0;left:0;transition:width .25s}
.px2-eb-phi{background:#94a3b8}
.px2-eb-k{background:#10b981}
.px2-eb-track.is-short .px2-eb-phi{background:#f59e0b}
.px2-eb-leg{display:flex;flex-wrap:wrap;gap:4px 14px;margin-top:6px;font-size:.78rem;color:#4a5d82}
.px2-eb-leg b{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px;vertical-align:-1px}
.px2-prog{display:flex;align-items:center;gap:12px;margin-bottom:14px;font-weight:650;color:#1e3a8a}
.px2-bar{flex:1;height:10px;border-radius:999px;background:#e2e8f5;overflow:hidden;max-width:360px}
.px2-bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#2563eb,#10b981);transition:width .35s}
.px2-tasks{display:grid;gap:14px}
.px2-task{padding:16px;border-radius:18px;border:1px solid #dbe5f5;background:#fff;box-shadow:0 6px 22px rgba(30,64,175,.07);border-left:5px solid #93c5fd}
.px2-task.is-correct{border-left-color:#10b981;background:#fbfffd}
.px2-task.is-wrong{border-left-color:#f59e0b}
.px2-th{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-bottom:6px}
.px2-th b{font-size:1.05rem;color:#0b1b4d}
.px2-tn{display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:#e0efff;color:#1d4ed8;font-weight:800;font-size:.9rem}
.px2-set{margin-left:auto;padding:7px 14px;border-radius:999px;border:1.5px solid #2563eb;background:#fff;color:#1d4ed8;font-weight:700;font-size:.82rem}
.px2-set:hover{background:#2563eb;color:#fff}
.px2-do{font-size:.9rem;color:#4a5d82;margin-bottom:8px}
.px2-q{font-weight:650;margin-bottom:10px}
.px2-opts{display:grid;gap:8px}
.px2-opt{display:flex;align-items:center;gap:10px;text-align:left;padding:11px 14px;border-radius:12px;border:1.5px solid #dbe5f5;background:#f9fbff;color:#0f1b3d;font-size:.94rem}
.px2-opt:hover:not(:disabled){border-color:#2563eb;background:#eef5ff}
.px2-opt:disabled{cursor:default}
.px2-opt.is-right{border-color:#10b981;background:#ecfdf5;color:#065f46;font-weight:650}
.px2-opt.is-bad{border-color:#f87171;background:#fef2f2;color:#991b1b}
.px2-mark{flex:none;display:grid;place-items:center;width:22px;height:22px;border-radius:50%;border:1.5px solid #b6c4da;font-size:.8rem;font-weight:800}
.px2-opt.is-right .px2-mark{background:#10b981;border-color:#10b981;color:#fff}
.px2-opt.is-bad .px2-mark{background:#ef4444;border-color:#ef4444;color:#fff}
.px2-fb{margin-top:10px;padding:10px 14px;border-radius:12px;font-size:.92rem}
.px2-fb.is-ok{background:#ecfdf5;border:1px solid #6ee7b7;color:#065f46}
.px2-fb.is-no{background:#fffbeb;border:1px solid #fcd34d;color:#92400e}
.px2-done{padding:16px 18px;border-radius:16px;background:linear-gradient(135deg,#ecfdf5,#eff6ff);border:1px solid #6ee7b7;color:#065f46;font-weight:650}
.px2-redo{margin-top:12px;padding:9px 18px;border-radius:999px;border:1.5px solid #c9d8ef;background:#fff;color:#1d4ed8;font-weight:700}
.px2-redo:hover{background:#eff6ff;border-color:#2563eb}
.px2-foot{margin-top:14px;font-size:.78rem;color:#7a89a8}
#dv-panel .dv-t[data-p2-on]{background:linear-gradient(135deg,#2563eb,#4f46e5)!important;color:#fff!important;border-color:#2563eb!important}
@media(max-width:980px){.px2-lab{grid-template-columns:minmax(0,1fr)}.px2-rules{grid-template-columns:minmax(0,1fr)}.px2-forms{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:620px){.px2-head{grid-template-columns:minmax(0,1fr) auto}.px2-title{grid-column:1/-1;order:3}.px2-cv{height:280px}.px2-steps{border-radius:18px}.px2-set{margin-left:0}}
@media(prefers-reduced-motion:reduce){.px2 *{transition:none!important}}
`;
if (!document.getElementById('px2-style')) {
  const st = document.createElement('style'); st.id = 'px2-style'; st.textContent = CSS; document.head.appendChild(st);
}
const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- physics (exact SI constants) ---------- */
const H = 6.62607015e-34, Q = 1.602176634e-19, C = 299792458, HC = (H * C / Q) * 1e9;
const METALS = [['cesium', 'Cesium', 'Cs', 2.14, '#d4a64a'], ['potassium', 'Potassium', 'K', 2.30, '#b9bccb'], ['sodium', 'Sodium', 'Na', 2.75, '#c9ccd6'], ['zinc', 'Zinc', 'Zn', 4.33, '#8f9bb0'], ['copper', 'Copper', 'Cu', 4.65, '#c9783e']];
const meta = (id) => METALS.find((m) => m[0] === id);
function calc(s) {
  const phi = meta(s.metal)[3], E = HC / s.nm, above = E >= phi * (1 - 1e-9), emits = s.on && above;
  return { phi, E, f: C / (s.nm * 1e-9) / 1e14, above, emits, kmax: above ? Math.max(0, E - phi) : 0, lam0: HC / phi };
}
const frac = (k, v) => { if (v >= 0) return 1; if (k <= 0) return 0; const r = -v / k; return r >= 1 ? 0 : (1 - r) ** 2; };
const sampleKE = (k) => k * (1 - Math.sqrt(1 - Math.random()));
function colour(nm) {
  if (nm < 380) return '#7c3aed'; if (nm > 740) return '#991b1b';
  let r = 0, g = 0, b = 0;
  if (nm < 440) { r = -(nm - 440) / 60; b = 1; } else if (nm < 490) { g = (nm - 440) / 50; b = 1; } else if (nm < 510) { g = 1; b = -(nm - 510) / 20; }
  else if (nm < 580) { r = (nm - 510) / 70; g = 1; } else if (nm < 645) { r = 1; g = -(nm - 645) / 65; } else { r = 1; }
  const k = (v) => Math.round(255 * Math.max(0, Math.min(1, v)) * 0.88);
  return `rgb(${k(r)},${k(g)},${k(b)})`;
}
const M = '\u2212';

/* ---------- the 5 tasks ---------- */
const TASKS = [
  { t: 'Red light is too weak', set: { metal: 'cesium', nm: 650, inten: 100, volts: 0, on: true },
    go: 'Cesium, 650 nm (red), brightness 100%.',
    q: 'Does this very bright red light release electrons from Cesium?',
    opts: ['Yes, because the light is at full brightness', 'No, each red photon has less energy than the work function', 'Yes, but only a few electrons'], ans: 1,
    hint: 'Compare the photon energy hf with the work function \u03C6 in the readout.',
    why: 'A 650 nm photon carries 1.91 eV, which is less than \u03C6 = 2.14 eV. Brightness only adds more photons, and none of them can free an electron.' },
  { t: 'Brightness changes the current', set: { metal: 'cesium', nm: 400, inten: 30, volts: 0, on: true },
    go: 'Cesium, 400 nm, brightness 30%. Now raise the brightness to 90%.',
    q: 'You raise the brightness from 30% to 90%. What happens?',
    opts: ['The current rises, but the maximum kinetic energy stays the same', 'Both the current and the maximum kinetic energy rise', 'Only the maximum kinetic energy rises'], ans: 0,
    hint: 'Watch the photocurrent and the maximum kinetic energy while you move the brightness slider.',
    why: 'More photons mean more electrons per second, so the current grows. Each photon still has the same energy, so Kmax does not change.' },
  { t: 'Find the maximum energy', set: { metal: 'sodium', nm: 400, inten: 60, volts: 0, on: true },
    go: 'Sodium, 400 nm light.',
    q: 'Sodium has \u03C6 = 2.75 eV and the 400 nm photon has 3.10 eV. What is the maximum kinetic energy?',
    opts: ['3.10 eV', '2.75 eV', '0.35 eV', '5.85 eV'], ans: 2,
    hint: 'Use Kmax = hf ' + M + ' \u03C6.',
    why: 'Kmax = 3.10 ' + M + ' 2.75 = 0.35 eV. Part of the photon energy pays for escaping the metal, and only the rest is kinetic energy.' },
  { t: 'Stop the electrons', set: { metal: 'cesium', nm: 400, inten: 70, volts: 0, on: true },
    go: 'Cesium, 400 nm. Move the voltage to a negative value until the current becomes zero.',
    q: 'For Cesium at 400 nm, which collector voltage just stops the electrons?',
    opts: ['+0.96 V', '0 V', M + '2.14 V', M + '0.96 V'], ans: 3,
    hint: 'The reverse voltage must be negative, and its size equals Kmax in eV.',
    why: 'Kmax = 0.96 eV, so the stopping potential is 0.96 V applied in reverse, which is ' + M + '0.96 V on the collector.' },
  { t: 'Zinc needs ultraviolet', set: { metal: 'zinc', nm: 400, inten: 70, volts: 0, on: true },
    go: 'Zinc. Try 400 nm, then slide the wavelength down towards 200 nm.',
    q: 'Which light can free electrons from Zinc (\u03C6 = 4.33 eV)?',
    opts: ['650 nm red', '550 nm green', '250 nm ultraviolet', '400 nm violet'], ans: 2,
    hint: 'You need a photon with at least 4.33 eV. Shorter wavelength means more energy.',
    why: 'The threshold wavelength of Zinc is about 286 nm. Only light shorter than that, such as 250 nm ultraviolet, has enough energy.' },
];

const TPL = () => `
<div class="px2-head">
  <button type="button" class="px2-back" data-a="back"><span aria-hidden="true">&larr;</span> Back to Concepts</button>
  <div class="px2-title"><h3>Experiment 2: Virtual lab</h3><p>Understand the idea, run the experiment, then test yourself.</p></div>
  <button type="button" class="px2-fs" data-a="fs">Full screen</button>
</div>
<nav class="px2-steps" aria-label="Sections">
  <button type="button" data-go="learn"><i>1</i>Understand</button>
  <button type="button" data-go="lab"><i>2</i>Experiment</button>
  <button type="button" data-go="tasks"><i>3</i>Tasks <em data-r="score">0/5</em></button>
</nav>

<section class="px2-sec" data-s="learn">
  <div class="px2-sh"><i>1</i><div><h4>Understand</h4><span>Read this first. It takes one minute.</span></div></div>
  <p class="px2-lead">Light is made of tiny packets of energy called <b>photons</b>. One photon can knock one electron out of a metal, but only if the photon has enough energy to pay the metal&rsquo;s <b>work function (&phi;)</b>.</p>
  <div class="px2-rules">
    <div class="px2-rule" style="--c:#7c3aed"><b>1. Colour decides if it happens</b><span>The photon energy hf must be at least &phi;. If it is smaller, no electron is released, even in very bright light.</span></div>
    <div class="px2-rule" style="--c:#2563eb"><b>2. Brightness decides how many</b><span>More photons free more electrons, so the current grows. Each electron still has the same maximum energy.</span></div>
    <div class="px2-rule" style="--c:#10b981"><b>3. Voltage decides who arrives</b><span>A reverse voltage turns electrons back. The voltage that stops the fastest ones is the stopping potential.</span></div>
  </div>
  <div class="px2-forms">
    <div class="px2-form"><span class="px2-eq">E = hf</span><small>Energy of one photon</small></div>
    <div class="px2-form"><span class="px2-eq">K<sub>max</sub> = hf &minus; &phi;</span><small>Fastest electron energy</small></div>
    <div class="px2-form"><span class="px2-eq">f<sub>0</sub> = &phi; / h</span><small>Threshold frequency</small></div>
    <div class="px2-form"><span class="px2-eq">eV<sub>s</sub> = K<sub>max</sub></span><small>Stopping potential</small></div>
  </div>
</section>

<section class="px2-sec" data-s="lab">
  <div class="px2-sh"><i>2</i><div><h4>Experiment</h4><span>Change the controls and watch the tube, the meters and the graphs.</span></div></div>
  <div class="px2-lab">
    <div class="px2-col">
      <div class="px2-card"><canvas class="px2-cv" data-r="stage" role="img" aria-label="A glass tube with a metal plate, a collector, a lamp and an ammeter"></canvas><p class="px2-status" data-r="status" role="status"></p></div>
      <div class="px2-card">
        <div class="px2-gtabs" role="tablist"><button type="button" class="px2-gtab" data-graph="iv">Current vs voltage</button><button type="button" class="px2-gtab" data-graph="ke">Energy vs frequency</button><button type="button" class="px2-gtab" data-graph="ii">Current vs brightness</button></div>
        <canvas class="px2-graph" data-r="graph" role="img" aria-label="Live graph of the experiment"></canvas>
        <p class="px2-note" data-r="gnote"></p>
      </div>
    </div>
    <aside class="px2-col" aria-label="Experiment controls">
      <div class="px2-card">
        <h5>Light</h5>
        <div class="px2-btns"><button type="button" class="px2-btn px2-btn--main" data-act="light">Light: ON</button></div>
        <div class="px2-sl" style="margin-top:10px"><label>Wavelength <output><i class="px2-sw" data-o="sw"></i><span data-o="nm"></span></output></label><input type="range" class="px2-rainbow" data-k="nm" min="200" max="800" step="5" aria-label="Wavelength in nanometres"></div>
        <div class="px2-sl"><label>Brightness <output data-o="inten"></output></label><input type="range" data-k="inten" min="0" max="100" step="1" aria-label="Brightness"></div>
        <h5>Metal plate</h5>
        <div class="px2-chips">${METALS.map((m) => `<button type="button" class="px2-chip" data-metal="${m[0]}" title="${m[1]}"><b>${m[2]}</b><span>${m[3].toFixed(2)} eV</span></button>`).join('')}</div>
        <h5>Collector voltage</h5>
        <div class="px2-sl"><label>Voltage <output data-o="volts"></output></label><input type="range" data-k="volts" min="-5" max="5" step="0.05" aria-label="Collector voltage"></div>
        <h5>Quick set-ups</h5>
        <div class="px2-btns">
          <button type="button" class="px2-btn" data-preset="below">Too weak</button>
          <button type="button" class="px2-btn" data-preset="above">Emission</button>
          <button type="button" class="px2-btn" data-preset="uv">UV on zinc</button>
          <button type="button" class="px2-btn" data-preset="stop">Stopping voltage</button>
        </div>
      </div>
      <div class="px2-card">
        <h5>Live readings</h5>
        <div class="px2-read">
          <div><span>Wavelength</span><b data-r="nm"></b></div><div><span>Frequency</span><b data-r="f"></b></div>
          <div><span>Photon energy hf</span><b data-r="E"></b></div><div><span>Work function &phi;</span><b data-r="phi"></b></div>
          <div><span>Max kinetic energy</span><b data-r="k"></b></div><div><span>Stopping potential</span><b data-r="vs"></b></div>
          <div style="grid-column:1/-1"><span>Photocurrent</span><b data-r="i"></b></div>
        </div>
        <h5>Energy budget of one photon</h5>
        <div class="px2-eb"><div class="px2-eb-track" data-r="ebt"><i class="px2-eb-phi" data-r="ebphi"></i><i class="px2-eb-k" data-r="ebk"></i></div>
          <div class="px2-eb-leg"><span><b style="background:#94a3b8"></b>Work function &phi;</span><span><b style="background:#10b981"></b>Kinetic energy</span></div></div>
      </div>
    </aside>
  </div>
</section>

<section class="px2-sec" data-s="tasks">
  <div class="px2-sh"><i>3</i><div><h4>Tasks</h4><span>Five short tasks. Use the lab, then pick the answer.</span></div></div>
  <div class="px2-prog"><span data-r="score2">0 of 5 correct</span><div class="px2-bar"><i data-r="bar"></i></div></div>
  <div class="px2-tasks" data-r="tasks"></div>
  <div data-r="final"></div>
</section>
<p class="px2-foot">Illustrative simulation data, not real laboratory measurements. Kmax = hf &minus; &phi;.</p>`;

function make(host, onBack) {
  host.innerHTML = TPL();
  const s = { metal: 'cesium', nm: 450, inten: 60, volts: 0, on: true, graph: 'iv' };
  const q = (x) => host.querySelector(x), qa = (x) => [...host.querySelectorAll(x)];
  const cv = q('[data-r=stage]'), gv = q('[data-r=graph]'), cx = cv.getContext('2d'), gx = gv.getContext('2d');
  let photons = [], elec = [], acc = 0, raf = 0, last = performance.now(), alive = true, gdirty = true, G = null;
  const res = TASKS.map(() => ({ ok: false, bad: [] }));
  const fsb = q('[data-a=fs]');

  const fit = (c) => {
    const r = c.getBoundingClientRect(); if (!r.width || !r.height) return null;
    const d = Math.min(window.devicePixelRatio || 1, 2), w = Math.round(r.width * d), h = Math.round(r.height * d);
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    return { W: r.width, H: r.height, d };
  };
  const sgn = (v) => (v > 0 ? '+' : v < 0 ? M : '') + Math.abs(v).toFixed(2) + ' V';

  /* ----- readings, status, controls ----- */
  function ui() {
    const c = calc(s), fmt = (v, n = 2) => v.toFixed(n);
    const I = c.emits ? s.inten * frac(c.kmax, s.volts) : 0;
    const set = (k, v) => { const e = q(`[data-r=${k}]`); if (e) e.textContent = v; };
    set('nm', `${s.nm} nm`); set('f', `${fmt(c.f)} \u00D7 10\u00B9\u2074 Hz`); set('E', `${fmt(c.E)} eV`); set('phi', `${fmt(c.phi)} eV`);
    set('k', c.emits ? `${fmt(c.kmax)} eV` : '0 eV'); set('vs', c.emits ? `${fmt(c.kmax)} V` : '\u2013'); set('i', c.emits ? `${fmt(I, 1)} units` : '0 units');
    q('[data-o=nm]').textContent = `${s.nm} nm`;
    q('[data-o=sw]').style.background = colour(s.nm);
    q('[data-o=inten]').textContent = `${s.inten}%`;
    q('[data-o=volts]').textContent = sgn(s.volts);
    qa('[data-k]').forEach((e) => { e.value = s[e.dataset.k]; e.style.setProperty('--p', `${((e.value - e.min) / (e.max - e.min)) * 100}%`); });
    qa('[data-metal]').forEach((b) => b.classList.toggle('is-on', b.dataset.metal === s.metal));
    qa('[data-graph]').forEach((b) => { b.classList.toggle('is-on', b.dataset.graph === s.graph); b.setAttribute('aria-selected', String(b.dataset.graph === s.graph)); });
    const lb = q('[data-act=light]'); lb.textContent = `Light: ${s.on ? 'ON' : 'OFF'}`; lb.classList.toggle('is-off', !s.on);
    // energy budget bar (scale 0 to 6.3 eV)
    const sc = 6.3, tr = q('[data-r=ebt]');
    q('[data-r=ebphi]').style.width = `${(Math.min(c.E, c.phi) / sc) * 100}%`;
    const kb = q('[data-r=ebk]'); kb.style.left = `${(Math.min(c.E, c.phi) / sc) * 100}%`; kb.style.width = `${(c.above ? c.kmax / sc : 0) * 100}%`;
    tr.classList.toggle('is-short', !c.above);
    const st = q('[data-r=status]'); let msg, cls = '';
    if (!s.on) msg = 'The light is off, so no electrons are released.';
    else if (!c.above) { msg = `Each photon carries ${fmt(c.E)} eV, which is less than the work function ${fmt(c.phi)} eV. No electrons are released, however bright the light. The threshold wavelength is ${fmt(c.lam0, 0)} nm.`; cls = 'is-no'; }
    else if (s.inten === 0) msg = 'The brightness is zero, so no photons arrive.';
    else {
      msg = `Each photon carries ${fmt(c.E)} eV. ${fmt(c.phi)} eV frees an electron and the other ${fmt(c.kmax)} eV is its maximum kinetic energy.`;
      if (s.volts < 0) msg += I <= 0.05 ? ' The reverse voltage now stops every electron, so the current is zero.' : ` The reverse voltage turns back the slower electrons. The stopping potential is ${fmt(c.kmax)} V.`;
      cls = 'is-ok';
    }
    st.textContent = msg; st.className = `px2-status ${cls}`;
    set('gnote', s.graph === 'iv' ? 'The dot is your present voltage. The dashed line marks the stopping potential, where the current reaches zero.'
      : s.graph === 'ke' ? 'The line starts at the threshold frequency f\u2080. Below it no electron is released. The dot is your present light.'
      : 'More brightness gives a proportional current. The maximum energy does not depend on brightness.');
    gdirty = true;
  }

  /* ----- animation ----- */
  const geo = (W, H) => ({ W, H, tl: W * 0.08, tr: W * 0.92, tt: H * 0.24, tb: H * 0.68, px: W * 0.22, cxp: W * 0.78, pt: H * 0.30, pb: H * 0.62, lx: W * 0.40, ly: H * 0.09, wy: H * 0.87 });
  function step(dt) {
    if (!G) return;
    const c = calc(s), g = G, yc = (g.pt + g.pb) / 2;
    if (s.on && s.inten > 0) {
      acc += (0.6 + s.inten * 0.16) * dt;
      while (acc >= 1) { acc -= 1; if (photons.length < 90) photons.push({ t: 0, ty: g.pt + 8 + Math.random() * (g.pb - g.pt - 16) }); }
    } else acc = 0;
    photons = photons.filter((p) => {
      p.t += dt * 1.5;
      if (p.t >= 1) { if (c.emits && Math.random() < 0.95 && elec.length < 170) elec.push({ x: g.px + 7, y: p.ty, k0: sampleKE(c.kmax), dir: 1, vy: (Math.random() - 0.5) * 16 }); return false; }
      return true;
    });
    const x0 = g.px + 7, x1 = g.cxp - 5;
    elec = elec.filter((e) => {
      const sf = Math.min(1, Math.max(0, (e.x - x0) / (x1 - x0))), K = e.k0 + s.volts * sf;
      if (e.dir > 0 && K < 0) e.dir = -1;
      const sp = g.W * 0.16 * Math.sqrt(Math.max(K, 0) + 0.12);
      e.x += e.dir * sp * dt; e.y = Math.min(g.pb, Math.max(g.pt, e.y + e.vy * dt * (e.dir > 0 ? 1 : 0.3)));
      if (e.dir > 0 && e.x >= x1) return false;
      if (e.dir < 0 && e.x <= x0) return false;
      return true;
    });
  }

  function drawStage() {
    const f = fit(cv); if (!f) { G = null; return; }
    const g = G = geo(f.W, f.H), c = calc(s), yc = (g.pt + g.pb) / 2, I = c.emits ? s.inten * frac(c.kmax, s.volts) : 0;
    cx.setTransform(f.d, 0, 0, f.d, 0, 0); cx.clearRect(0, 0, g.W, g.H);
    cx.font = '600 12px system-ui,sans-serif'; cx.textAlign = 'center';
    const col = colour(s.nm), lit = s.on && s.inten > 0;
    // glass tube
    cx.fillStyle = 'rgba(186,219,255,.28)'; cx.strokeStyle = '#93c5fd'; cx.lineWidth = 2.5;
    cx.beginPath(); cx.roundRect(g.tl, g.tt, g.tr - g.tl, g.tb - g.tt, 26); cx.fill(); cx.stroke();
    cx.strokeStyle = 'rgba(255,255,255,.9)'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(g.tl + 26, g.tt + 8); cx.lineTo(g.tr - 40, g.tt + 8); cx.stroke();
    // light beam and lamp
    const ang = Math.atan2(yc - g.ly, g.px - g.lx);
    if (lit) {
      cx.globalAlpha = 0.10 + 0.14 * (s.inten / 100); cx.fillStyle = col;
      cx.beginPath(); cx.moveTo(g.lx + 8, g.ly); cx.lineTo(g.px + 5, g.pt); cx.lineTo(g.px + 5, g.pb); cx.closePath(); cx.fill(); cx.globalAlpha = 1;
    }
    cx.save(); cx.translate(g.lx, g.ly); cx.rotate(ang);
    cx.fillStyle = '#334e7a'; cx.beginPath(); cx.roundRect(-38, -13, 38, 26, 7); cx.fill();
    cx.fillStyle = '#1e3a8a'; cx.beginPath(); cx.moveTo(0, -13); cx.lineTo(14, -9); cx.lineTo(14, 9); cx.lineTo(0, 13); cx.closePath(); cx.fill();
    cx.fillStyle = s.on ? col : '#9ca3af'; cx.beginPath(); cx.arc(14, 0, 6, 0, 6.2832); cx.fill();
    cx.restore();
    // plates
    cx.save();
    if (c.emits && s.inten > 0) { cx.shadowColor = 'rgba(37,99,235,.55)'; cx.shadowBlur = 12; }
    cx.fillStyle = meta(s.metal)[4]; cx.fillRect(g.px - 5, g.pt, 10, g.pb - g.pt);
    cx.restore();
    cx.fillStyle = '#60a5fa'; cx.fillRect(g.cxp - 5, g.pt, 10, g.pb - g.pt);
    cx.fillStyle = '#334e7a'; cx.fillText(`Metal plate (${meta(s.metal)[2]})`, g.px, g.tt - 8); cx.fillText('Collector', g.cxp, g.tt - 8);
    // photons and electrons
    photons.forEach((p) => {
      const x = g.lx + 8 + (g.px + 5 - g.lx - 8) * p.t, y = g.ly + (p.ty - g.ly) * p.t;
      cx.fillStyle = col; cx.globalAlpha = 0.35; cx.beginPath(); cx.arc(x, y, 7, 0, 6.2832); cx.fill(); cx.globalAlpha = 1; cx.beginPath(); cx.arc(x, y, 3.2, 0, 6.2832); cx.fill();
    });
    cx.fillStyle = '#2563eb';
    elec.forEach((e) => { cx.beginPath(); cx.arc(e.x, e.y, 3.8, 0, 6.2832); cx.fill(); });
    if (!c.above && s.on) { cx.fillStyle = '#b45309'; cx.fillText('Photon energy too low: no electrons', g.W * 0.5, g.tb - 12); }
    // circuit
    const wy = g.wy, gxm = g.W * 0.64, bx = g.W * 0.36;
    cx.strokeStyle = '#64748b'; cx.lineWidth = 1.8; cx.beginPath();
    cx.moveTo(g.px, g.tb); cx.lineTo(g.px, wy); cx.lineTo(bx - 40, wy); cx.moveTo(bx + 40, wy); cx.lineTo(gxm - 26, wy); cx.moveTo(gxm + 26, wy); cx.lineTo(g.cxp, wy); cx.lineTo(g.cxp, g.tb); cx.stroke();
    cx.fillStyle = '#fff'; cx.strokeStyle = '#2563eb'; cx.lineWidth = 1.6; cx.beginPath(); cx.roundRect(bx - 40, wy - 13, 80, 26, 7); cx.fill(); cx.stroke();
    cx.fillStyle = '#1d4ed8'; cx.fillText(sgn(s.volts), bx, wy + 4);
    cx.fillStyle = '#5a6b8c'; cx.fillText('Voltage source', bx, wy + 28);
    // ammeter gauge
    cx.fillStyle = '#fff'; cx.strokeStyle = '#334e7a'; cx.lineWidth = 1.8; cx.beginPath(); cx.arc(gxm, wy, 26, 0, 6.2832); cx.fill(); cx.stroke();
    cx.strokeStyle = '#cbd5e1'; cx.lineWidth = 3; cx.beginPath(); cx.arc(gxm, wy + 6, 17, Math.PI * 1.15, Math.PI * 1.85); cx.stroke();
    const na = Math.PI * 1.15 + (Math.min(I, 100) / 100) * Math.PI * 0.7;
    cx.strokeStyle = '#dc2626'; cx.lineWidth = 2.2; cx.beginPath(); cx.moveTo(gxm, wy + 6); cx.lineTo(gxm + Math.cos(na) * 20, wy + 6 + Math.sin(na) * 20); cx.stroke();
    cx.fillStyle = '#334e7a'; cx.fillText('A', gxm, wy + 19);
    cx.fillStyle = '#5a6b8c'; cx.fillText('Ammeter', gxm, wy + 28 + 12 - 12);
  }

  /* ----- graphs ----- */
  function drawGraph() {
    const f = fit(gv); if (!f) return; gdirty = false;
    const { W, H } = f, c = calc(s); gx.setTransform(f.d, 0, 0, f.d, 0, 0); gx.clearRect(0, 0, W, H);
    const L = 52, R = 16, T = 16, B = 42, pw = W - L - R, ph = H - T - B;
    let x0, x1, y1, xt, yt, fn, mx, my, xl, yl, extra = null;
    if (s.graph === 'ke') {
      x0 = 3.5; x1 = 15.5; y1 = 5; xl = 'Frequency (\u00D710\u00B9\u2074 Hz)'; yl = 'Max kinetic energy (eV)';
      xt = [4, 6, 8, 10, 12, 14]; yt = [0, 1, 2, 3, 4, 5];
      fn = (x) => Math.max(0, (H_EV() * x) - c.phi); mx = c.f; my = c.kmax; extra = c.phi / H_EV();
    } else if (s.graph === 'ii') {
      x0 = 0; x1 = 100; y1 = 100; xl = 'Brightness (%)'; yl = 'Current (relative units)'; xt = [0, 25, 50, 75, 100]; yt = [0, 25, 50, 75, 100];
      fn = (x) => (c.emits ? x * frac(c.kmax, s.volts) : 0); mx = s.inten; my = fn(s.inten);
    } else {
      x0 = -5; x1 = 5; y1 = 100; xl = 'Voltage (V)'; yl = 'Current (relative units)'; xt = [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5]; yt = [0, 25, 50, 75, 100];
      fn = (v) => (c.emits ? s.inten * frac(c.kmax, v) : 0); mx = s.volts; my = fn(s.volts);
    }
    const X = (v) => L + ((v - x0) / (x1 - x0)) * pw, Y = (v) => T + ph - (v / y1) * ph;
    gx.font = '11px system-ui,sans-serif'; gx.lineWidth = 1; gx.strokeStyle = '#e3ebf8'; gx.fillStyle = '#5a6b8c'; gx.textAlign = 'center';
    xt.forEach((v) => { gx.beginPath(); gx.moveTo(X(v) + 0.5, T); gx.lineTo(X(v) + 0.5, T + ph); gx.stroke(); gx.fillText(String(v), X(v), T + ph + 15); });
    gx.textAlign = 'right';
    yt.forEach((v) => { gx.beginPath(); gx.moveTo(L, Y(v) + 0.5); gx.lineTo(L + pw, Y(v) + 0.5); gx.stroke(); gx.fillText(String(v), L - 6, Y(v) + 4); });
    gx.strokeStyle = '#94a3b8'; gx.beginPath(); gx.moveTo(L + 0.5, T); gx.lineTo(L + 0.5, T + ph); gx.lineTo(L + pw, T + ph + 0.5); gx.stroke();
    if (s.graph === 'iv') { gx.beginPath(); gx.moveTo(X(0) + 0.5, T); gx.lineTo(X(0) + 0.5, T + ph); gx.stroke(); }
    gx.fillStyle = '#334e7a'; gx.textAlign = 'center'; gx.fillText(xl, L + pw / 2, H - 6);
    gx.save(); gx.translate(12, T + ph / 2); gx.rotate(-Math.PI / 2); gx.fillText(yl, 0, 0); gx.restore();
    const N = 240, pts = [];
    for (let i = 0; i <= N; i++) { const v = x0 + ((x1 - x0) * i) / N; pts.push([v, fn(v)]); }
    if (extra !== null && extra > x0 && extra < x1) { pts.push([extra, 0]); pts.sort((a, b) => a[0] - b[0]); }
    gx.beginPath(); gx.moveTo(X(pts[0][0]), Y(0)); pts.forEach((p) => gx.lineTo(X(p[0]), Y(Math.min(p[1], y1)))); gx.lineTo(X(x1), Y(0)); gx.closePath(); gx.fillStyle = 'rgba(37,99,235,.10)'; gx.fill();
    gx.beginPath(); pts.forEach((p, i) => { const px = X(p[0]), py = Y(Math.min(p[1], y1)); if (i) gx.lineTo(px, py); else gx.moveTo(px, py); });
    gx.strokeStyle = '#2563eb'; gx.lineWidth = 2.4; gx.stroke();
    if (s.graph === 'iv' && c.emits && c.kmax > 0 && c.kmax <= 5) {
      gx.setLineDash([5, 4]); gx.strokeStyle = '#dc2626'; gx.lineWidth = 1.4; gx.beginPath(); gx.moveTo(X(-c.kmax), T); gx.lineTo(X(-c.kmax), T + ph); gx.stroke(); gx.setLineDash([]);
      gx.fillStyle = '#b91c1c'; gx.textAlign = 'left'; gx.fillText(`${M}Vs = ${M}${c.kmax.toFixed(2)} V`, Math.min(X(-c.kmax) + 6, L + pw - 90), T + 12);
    }
    if (s.graph === 'ke' && extra > x0 && extra < x1) {
      gx.setLineDash([5, 4]); gx.strokeStyle = '#7c3aed'; gx.lineWidth = 1.4; gx.beginPath(); gx.moveTo(X(extra), T); gx.lineTo(X(extra), T + ph); gx.stroke(); gx.setLineDash([]);
      gx.fillStyle = '#6d28d9'; gx.textAlign = 'left'; gx.fillText(`f\u2080 = ${extra.toFixed(2)}`, X(extra) + 6, T + 12);
    }
    if (s.graph !== 'ke' && !c.emits) { gx.fillStyle = '#b45309'; gx.textAlign = 'center'; gx.fillText(s.on ? 'No emission, so no current' : 'Light is off', L + pw / 2, T + ph / 2 - 8); }
    gx.fillStyle = '#fff'; gx.strokeStyle = '#2563eb'; gx.lineWidth = 3; gx.beginPath(); gx.arc(X(mx), Y(Math.min(my, y1)), 6, 0, 6.2832); gx.fill(); gx.stroke();
  }
  const H_EV = () => (H / Q) * 1e14;

  function frame(now) {
    if (!alive || !host.isConnected) { alive = false; return; }
    raf = requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.05); last = now;
    if (!host.offsetParent && document.fullscreenElement !== host) return;
    drawStage(); step(dt);
    if (gdirty) drawGraph();
  }

  /* ----- tasks ----- */
  function renderTasks() {
    const n = res.filter((r) => r.ok).length;
    q('[data-r=tasks]').innerHTML = TASKS.map((t, i) => {
      const r = res[i], st = r.ok ? 'is-correct' : r.bad.length ? 'is-wrong' : '';
      const opts = t.opts.map((o, k) => {
        const right = r.ok && k === t.ans, bad = r.bad.includes(k);
        return `<button type="button" class="px2-opt${right ? ' is-right' : ''}${bad ? ' is-bad' : ''}" data-t="${i}" data-o="${k}"${r.ok || bad ? ' disabled' : ''}><span class="px2-mark" aria-hidden="true">${right ? '\u2713' : bad ? '\u2717' : String.fromCharCode(65 + k)}</span><span>${o}</span></button>`;
      }).join('');
      const fb = r.ok ? `<p class="px2-fb is-ok" role="status"><b>Correct.</b> ${t.why}</p>` : r.bad.length ? `<p class="px2-fb is-no" role="status"><b>Not quite.</b> ${t.hint} Try another answer.</p>` : '';
      return `<article class="px2-task ${st}"><div class="px2-th"><span class="px2-tn">${i + 1}</span><b>${t.t}</b><button type="button" class="px2-set" data-setup="${i}">Set up the lab</button></div>
        <p class="px2-do">${t.go || 'Use the lab above if you want to check.'}</p><p class="px2-q">${t.q}</p><div class="px2-opts">${opts}</div>${fb}</article>`;
    }).join('');
    q('[data-r=score]').textContent = `${n}/5`; q('[data-r=score2]').textContent = `${n} of 5 correct`; q('[data-r=bar]').style.width = `${(n / 5) * 100}%`;
    q('[data-r=final]').innerHTML = n === 5 ? '<div class="px2-done" role="status">All 5 tasks are correct. Well done, you now understand the photoelectric effect.</div><button type="button" class="px2-redo" data-act="redo">Try the tasks again</button>' : (n ? '<button type="button" class="px2-redo" data-act="redo">Reset the tasks</button>' : '');
  }
  const goTo = (name) => { const el = q(`[data-s=${name}]`); if (el) el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); };

  const fsChange = () => { fsb.textContent = document.fullscreenElement === host ? 'Exit full screen' : 'Full screen'; };
  if (!document.fullscreenEnabled) fsb.hidden = true;
  document.addEventListener('fullscreenchange', fsChange);

  host.addEventListener('click', (e) => {
    const t = e.target.closest('button'); if (!t || !host.contains(t)) return;
    const d = t.dataset;
    if (d.a === 'back') return onBack && onBack();
    if (d.a === 'fs') { if (document.fullscreenElement === host) document.exitFullscreen().catch(() => {}); else host.requestFullscreen && host.requestFullscreen().catch(() => {}); return; }
    if (d.go) return goTo(d.go);
    if (d.metal) { s.metal = d.metal; photons = []; elec = []; return ui(); }
    if (d.graph) { s.graph = d.graph; return ui(); }
    if (d.act === 'light') { s.on = !s.on; return ui(); }
    if (d.act === 'redo') { res.forEach((r) => { r.ok = false; r.bad = []; }); return renderTasks(); }
    if (d.setup !== undefined) { Object.assign(s, TASKS[+d.setup].set); photons = []; elec = []; ui(); return goTo('lab'); }
    if (d.t !== undefined) { const i = +d.t, k = +d.o, r = res[i]; if (r.ok) return; if (k === TASKS[i].ans) r.ok = true; else if (!r.bad.includes(k)) r.bad.push(k); return renderTasks(); }
    if (d.preset) {
      const p = d.preset;
      if (p === 'below') Object.assign(s, { metal: 'cesium', nm: 650, inten: 70, volts: 0, on: true });
      else if (p === 'above') Object.assign(s, { metal: 'cesium', nm: 400, inten: 70, volts: 0, on: true });
      else if (p === 'uv') Object.assign(s, { metal: 'zinc', nm: 250, inten: 70, volts: 0, on: true });
      else if (p === 'stop') { Object.assign(s, { metal: 'cesium', nm: 400, inten: 70, on: true }); s.volts = -Math.round(calc(s).kmax * 20) / 20; }
      photons = []; elec = []; ui();
    }
  });
  host.addEventListener('input', (e) => {
    const t = e.target; if (!(t instanceof HTMLInputElement) || !t.dataset.k) return;
    s[t.dataset.k] = parseFloat(t.value); ui();
  });
  const ro = new ResizeObserver(() => { gdirty = true; });
  ro.observe(gv); ro.observe(cv);
  ui(); renderTasks(); raf = requestAnimationFrame(frame);
  return { destroy() { alive = false; cancelAnimationFrame(raf); ro.disconnect(); document.removeEventListener('fullscreenchange', fsChange); } };
}

/* ---------- 1) Photoelectric hub card on the Experiments page ---------- */
let hubWrap = null, hubInst = null;
const hubBtn = () => document.querySelector('#pe-hub [data-peh="exp2"]');
function ensureHub() {
  const views = document.getElementById('peh-views'); if (!views) return null;
  if (!hubWrap) {
    hubWrap = document.createElement('div'); hubWrap.className = 'peh-view'; hubWrap.id = 'peh-v-exp2'; hubWrap.hidden = true; views.appendChild(hubWrap);
    const host = document.createElement('section'); host.className = 'px2'; hubWrap.appendChild(host);
    hubInst = make(host, () => { hideHub(); const b = document.querySelector('#pe-hub [data-peh="concepts"]'); if (b) b.click(); });
  }
  return hubWrap;
}
function hideHub() {
  if (hubWrap) hubWrap.hidden = true;
  const b = hubBtn(); if (b) b.classList.remove('is-on');
}
function showHub(instant) {
  const w = ensureHub(); if (!w) return;
  ['concepts', 'exp1'].forEach((v) => { const e = document.getElementById(`peh-v-${v}`); if (e) e.hidden = true; });
  w.hidden = false;
  document.querySelectorAll('#pe-hub .peh-choice').forEach((b) => {
    b.classList.toggle('is-on', b.dataset.peh === 'exp2');
    if (b.hasAttribute('aria-pressed')) b.setAttribute('aria-pressed', 'false');
  });
  window.dispatchEvent(new Event('resize'));
  const v = document.getElementById('peh-views');
  setTimeout(() => v.scrollIntoView({ behavior: instant || reduce ? 'auto' : 'smooth', block: 'start' }), instant ? 300 : 0);
}
function tweakHub() {
  const b = hubBtn(); if (!b) return;
  const sm = b.querySelector('small'), go = b.querySelector('.peh-go'), bd = b.querySelector('.peh-badge');
  const txt = 'Guided virtual lab with live graphs and 5 tasks';
  if (sm && sm.textContent !== txt) sm.textContent = txt;
  const g = 'Open the lab \u2192';
  if (go && !b.classList.contains('is-loading') && go.textContent !== g) go.textContent = g;
  if (bd && bd.textContent !== 'Guided') bd.textContent = 'Guided';
}
document.addEventListener('click', (e) => {
  const t = e.target.closest('#pe-hub [data-peh]'); if (!t) return;
  if (t.dataset.peh === 'exp2') { e.preventDefault(); e.stopPropagation(); showHub(); return; }
  hideHub();
}, true);
function openFromHash() {
  if (location.hash !== '#pe-exp2') return;
  let n = 0;
  const iv = setInterval(() => {
    const tg = document.getElementById('peh-toggle');
    if (tg && document.getElementById('peh-views')) {
      clearInterval(iv);
      if (tg.getAttribute('aria-expanded') !== 'true') tg.click();
      setTimeout(() => showHub(true), 60);
    } else if (++n > 60) clearInterval(iv);
  }, 150);
}

/* ---------- 2) the Experiment 2 tab inside "Dive deeper" ---------- */
let deep = null, hidden = [];
const panel = () => document.getElementById('dv-panel');
const tabs = () => { const p = panel(); return p ? [...p.querySelectorAll('.dv-t')] : []; };
function markTab(on) {
  const ts = tabs(), me = ts.find((t) => t.dataset.v === 'exp2'); if (!me) return;
  ts.forEach((t) => t.removeAttribute('data-p2-on'));
  if (!on) return;
  const count = {}; ts.forEach((t) => [...t.classList].forEach((c) => { count[c] = (count[c] || 0) + 1; }));
  ts.forEach((t) => { if (t !== me) [...t.classList].forEach((c) => { if (count[c] === 1) t.classList.remove(c); }); t.setAttribute('aria-selected', String(t === me)); });
  me.setAttribute('data-p2-on', '1');
}
function blankFrames() { const p = panel(); if (!p) return; p.querySelectorAll('iframe').forEach((f) => { if (f.getAttribute('src') !== 'about:blank') f.src = 'about:blank'; }); }
function mountDeep() {
  const p = panel(), ts = tabs(); if (!p || !ts.length || (deep && deep.host.isConnected)) return;
  const bar = ts[0].parentElement; let top = bar;
  while (top.parentElement && top.parentElement !== p) top = top.parentElement;
  const host = document.createElement('section'); host.className = 'px2 px2--deep';
  top.after(host);
  for (let n = bar; n && n !== p; n = n.parentElement) {
    for (let sib = n.nextElementSibling; sib; sib = sib.nextElementSibling) if (sib !== host) { sib.classList.add('px2-hide'); hidden.push(sib); }
  }
  const inst = make(host, () => { const c = tabs().find((t) => t.dataset.v === 'concepts') || tabs()[0]; if (c) c.click(); p.scrollTop = 0; });
  deep = { host, inst };
  blankFrames(); setTimeout(blankFrames, 400);
  markTab(true); p.scrollTop = 0;
}
function unmountDeep() {
  if (!deep) return;
  hidden.forEach((e) => e.classList.remove('px2-hide')); hidden = [];
  deep.inst.destroy(); deep.host.remove(); deep = null; markTab(false);
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('#dv-panel .dv-t, #dv-panel [data-go]'); if (!b || b.closest('.px2')) return;
  const v = b.dataset.v || b.dataset.go;
  setTimeout(() => (v === 'exp2' ? mountDeep() : unmountDeep()), 0);
});
let queued = false;
new MutationObserver(() => {
  if (queued) return; queued = true;
  requestAnimationFrame(() => {
    queued = false; tweakHub();
    const p = panel(); if (deep && (!p || p.hidden)) unmountDeep();
  });
}).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
tweakHub();
openFromHash();