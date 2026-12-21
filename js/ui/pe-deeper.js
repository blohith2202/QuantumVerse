/* pe-deeper.js - "Dive deeper" at the end of the Photoelectric Effect experiment.
   Three tabs: Concepts, Experiment 1 (quick practical), Experiment 2 (3D lab with missions and a quiz). */
import { IMAX, METALS, E as QE, calc, wlColor, band, freqFromNm } from '../data/pe-physics.js';

const $ = (s, r = document) => r.querySelector(s);
const H_TRUE = 6.62607015e-34;
const fmtF = (f) => (f / 1e14).toFixed(2) + ' &times; 10<sup>14</sup> Hz';

/* ===================== styles ===================== */
const st = document.createElement('style');
st.textContent = `
.pex-dive{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;padding:20px 22px;border-radius:20px;background:linear-gradient(135deg,#eaf6ff,#eef0ff);border:1px solid #cfe0ff}
.pex-dive b{color:#0b1b4a;font-size:1.1rem}.pex-dive p{margin:4px 0 0;color:#475569}
#dv-panel{margin-top:16px}
.dv-tabs{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px}
.dv-t{cursor:pointer;font:inherit;font-weight:700;font-size:.92rem;padding:11px 16px;border-radius:14px;color:#0b1b4a;background:#fff;border:1px solid #dbe3f5;transition:border-color .2s,background .2s}
.dv-t:hover{border-color:#3b82f6}.dv-t.on{background:#eaf1ff;border-color:#3b82f6;color:#1d4ed8}
.dv-view{animation:dv-up .4s ease both}
@keyframes dv-up{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.dv-def{padding:18px 20px;border-radius:18px;background:linear-gradient(135deg,#eaf6ff,#eef0ff);border:1px solid #cfe0ff;color:#0b1b4a;line-height:1.6;font-size:1.04rem}
.dv-h{margin:24px 0 10px;color:#0b1b4a;font-size:1.15rem}
.dv-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px}
.dv-card{padding:14px 16px;border-radius:16px;background:#fff;border:1px solid #dbe3f5;border-top:4px solid var(--c,#3b82f6)}
.dv-card b{display:block;color:#0b1b4a;margin-bottom:4px}.dv-card p{margin:0;color:#475569;font-size:.93rem;line-height:1.5}
.dv-eq{display:block;margin:6px 0;font:italic 600 1.45rem Georgia,"Times New Roman",serif;color:#0b1b4a}
.dv-ex{margin-top:12px;padding:14px 16px;border-radius:14px;background:#f6f8ff;border:1px solid #dbe3f5;color:#0b1b4a;line-height:1.6}
.dv-diag{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:12px}
.dv-diag svg{width:100%;height:auto;display:block;border-radius:16px;background:#f8fbff;border:1px solid #dbe3f5}
.dv-flow{animation:dv-dash 1s linear infinite}
@keyframes dv-dash{to{stroke-dashoffset:-28}}
.dv-two{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;margin-top:12px}
.dv-k{padding:16px 18px;border-radius:18px;border:1px solid #dbe3f5;background:#fff}
.dv-k b{display:block;color:#0b1b4a;margin-bottom:4px}.dv-k p{margin:0;color:#475569;line-height:1.5;font-size:.94rem}
.dv-k.a{border-left:5px solid #f59e0b}.dv-k.b{border-left:5px solid #22d3ee}
.dv-mu{color:#475569;line-height:1.55;margin:8px 0}
.dv-cta{margin-top:18px}
.dv-tasks{list-style:none;margin:14px 0 0;padding:0;display:grid;gap:10px}
.dv-task{display:flex;gap:14px;padding:16px;border-radius:18px;background:#fff;border:1px solid #dbe3f5;transition:border-color .3s,background .3s}
.dv-task.now{border-color:#3b82f6;box-shadow:0 0 0 3px rgba(59,130,246,.14)}.dv-task.done{background:#f0fdf9;border-color:#5eead4}
.dv-chk{flex:none;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;font-weight:800;color:#2563eb;background:#eaf1ff}
.dv-task.done .dv-chk{background:#14b8a6;color:#fff}
.dv-task b{color:#0b1b4a}.dv-task p{margin:3px 0 0;color:#475569;line-height:1.5;font-size:.94rem}
.dv-why{margin-top:8px!important;padding:10px 12px;border-radius:12px;background:#e6fbf4;color:#065f46!important}
.dv-bonus{margin-top:14px;padding:16px 18px;border-radius:18px;background:#fff7e6;border:1px solid #f5c26b;color:#5b3a05}
.dv-bonus p{margin:6px 0;color:#5b3a05;line-height:1.5}
.dv-row{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
.dv-gr{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px}
.dv-frame{width:100%;height:900px;border:0;border-radius:20px;display:block}
`;
document.head.appendChild(st);

/* ===================== Concepts ===================== */
function diagram(ok) {
  const col = ok ? '#2563eb' : '#ef4444';
  const ys = [55, 95, 135];
  const photons = ys.map((y) => '<line class="dv-flow" x1="20" y1="' + y + '" x2="182" y2="' + y + '" stroke="' + col + '" stroke-width="3" stroke-dasharray="9 5" stroke-linecap="round"/><circle cx="186" cy="' + y + '" r="5" fill="' + col + '"/>').join('');
  const out = ok
    ? ys.map((y) => '<circle cx="248" cy="' + y + '" r="6" fill="#0ea5e9"/><line x1="258" y1="' + y + '" x2="296" y2="' + y + '" stroke="#0ea5e9" stroke-width="3"/><path d="M296 ' + (y - 5) + ' l8 5 l-8 5z" fill="#0ea5e9"/>').join('')
    : '<text x="255" y="100" font-size="30" fill="#ef4444" text-anchor="middle">&times;</text>';
  return '<svg viewBox="0 0 320 200" role="img" aria-label="' + (ok ? 'Photon energy is larger than the work function: electrons escape' : 'Photon energy is smaller than the work function: nothing escapes') + '">'
    + photons + '<rect x="196" y="28" width="22" height="134" rx="5" fill="#d9b26f" stroke="#a97c2f"/>'
    + '<text x="207" y="20" font-size="12" text-anchor="middle" fill="#475569">Metal</text>' + out
    + '<text x="160" y="186" font-size="12" font-weight="700" text-anchor="middle" fill="' + (ok ? '#0f766e' : '#b91c1c') + '">'
    + (ok ? 'hf &gt; &phi;: electrons escape' : 'hf &lt; &phi;: nothing escapes') + '</text></svg>';
}

function conceptsHTML() {
  const terms = [
    ['Photon', 'A tiny packet of light energy. Its energy is E = hf.', '#f59e0b'],
    ['Work function (&phi;)', 'The minimum energy an electron needs to escape the metal surface.', '#3b82f6'],
    ['Threshold frequency (f<sub>0</sub>)', 'The lowest frequency of light that can eject electrons from that metal.', '#14b8a6'],
    ['Photocurrent', 'The current made by the ejected electrons reaching the collector.', '#7c3aed'],
    ['Stopping potential (V<sub>s</sub>)', 'The reverse voltage that just stops even the fastest electron.', '#ef4444'],
  ];
  const forms = [
    ['Photon energy', 'E = hf', 'h = 6.626 &times; 10<sup>&minus;34</sup> J&middot;s. Higher frequency, more energy.'],
    ['Threshold frequency', 'f<sub>0</sub> = &phi; / h', 'Below f<sub>0</sub> no electrons come out, however bright the light.'],
    ["Einstein's equation", 'K<sub>max</sub> = hf &minus; &phi;', 'The photon pays &phi; to free the electron. The rest is motion.'],
    ['Stopping potential', 'eV<sub>s</sub> = K<sub>max</sub>', 'A reverse voltage V<sub>s</sub> stops the fastest electrons.'],
  ];
  const uses = [
    ['Solar panels', 'Photons free electrons inside a semiconductor to make electricity.'],
    ['Camera sensors', 'Each pixel turns light into an electric signal.'],
    ['Light sensors', 'Automatic street lights and door sensors switch on a current when light arrives.'],
    ['Photomultiplier tubes', 'Detect very faint light in medical scanners and astronomy.'],
  ];
  return '<div class="dv-def"><b>The photoelectric effect</b> is the release of electrons from a metal surface when light of high enough frequency shines on it. Light arrives in packets called <b>photons</b>, and <b>one photon gives all its energy to one electron</b>. If that energy is too small, nothing comes out, however bright the light is.</div>'
    + '<h4 class="dv-h">See the idea</h4><div class="dv-diag">' + diagram(false) + diagram(true) + '</div>'
    + '<h4 class="dv-h">Key words</h4><div class="dv-grid">' + terms.map((t) => '<div class="dv-card" style="--c:' + t[2] + '"><b>' + t[0] + '</b><p>' + t[1] + '</p></div>').join('') + '</div>'
    + '<h4 class="dv-h">The four formulas</h4><div class="dv-grid">' + forms.map((f) => '<div class="dv-card"><b>' + f[0] + '</b><span class="dv-eq">' + f[1] + '</span><p>' + f[2] + '</p></div>').join('') + '</div>'
    + '<div class="dv-ex"><b>Worked example.</b> Cesium has &phi; = 2.14 eV. Light of f = 6 &times; 10<sup>14</sup> Hz gives E = hf = 2.48 eV. So K<sub>max</sub> = 2.48 &minus; 2.14 = 0.34 eV, and the stopping potential is V<sub>s</sub> = 0.34 V.</div>'
    + '<h4 class="dv-h">Two rules to remember</h4><div class="dv-two"><div class="dv-k a"><b>Frequency (colour) sets the energy of each electron</b><p>Higher frequency means more energy per photon, so faster electrons. Below f<sub>0</sub> nothing happens.</p></div><div class="dv-k b"><b>Intensity (brightness) sets the number of electrons</b><p>Brighter light sends more photons per second, so a bigger current. Their speed stays the same.</p></div></div>'
    + '<h4 class="dv-h">Where it is used</h4><div class="dv-grid">' + uses.map((u) => '<div class="dv-card" style="--c:#0ea5e9"><b>' + u[0] + '</b><p>' + u[1] + '</p></div>').join('') + '</div>'
    + '<p class="dv-mu">Solar cells and camera sensors free electrons inside a semiconductor instead of from a metal in a vacuum, but the idea is the same: one photon, one electron.</p>'
    + '<div class="dv-ex"><b>Why it mattered.</b> Wave theory predicted that bright light of any colour should free electrons. Experiments showed that only light above a threshold frequency works. Einstein explained this with photons in 1905 and received the 1921 Nobel Prize in Physics.</div>'
    + '<div class="dv-cta"><button type="button" class="btn btn--primary" data-go="exp1">Try Experiment 1 &rarr;</button></div>';
}

/* ===================== Experiment 1: quick practical ===================== */
const DEF1 = { metal: 'Sodium', f: 4e14, I: 60, V: 0.5 };
const S1 = { ...DEF1 };
let D1 = calc(S1), built1 = false;
const T1 = [0, 1, 2, 3].map(() => ({ done: false, why: '' }));
let saw0 = false, ibase = null, fbase = null, readings = [];
const TASKS1 = [
  ['Switch the current on', 'The light starts too weak for sodium, so the current is zero. Raise the frequency until electrons appear.'],
  ['Brighter, same colour', 'With electrons flowing, raise the intensity by at least 30 points. Watch the current and the electron energy.'],
  ['Higher frequency', 'Raise the frequency by at least 2 &times; 10<sup>14</sup> Hz while the current flows. Watch the maximum kinetic energy.'],
  ['Stop the electrons', 'Drag the voltage negative until the current just reaches zero. That voltage is the stopping potential.'],
];
const TILES1 = [['eph', 'Photon energy'], ['phi', 'Work function'], ['k', 'Max kinetic energy'], ['vs', 'Stopping potential'], ['cur', 'Photocurrent']];
const sl1 = (id, label, min, max, step) => '<label class="pex-sl"><span>' + label + '</span><output id="e1-o-' + id + '"></output><input type="range" id="e1-c-' + id + '" min="' + min + '" max="' + max + '" step="' + step + '"></label>';

function plot(id, o) {
  const cv = $('#' + id); if (!cv) return;
  const dpr = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth || 300, h = cv.clientHeight || 180;
  if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
  const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
  const L = 40, R = 10, T = 10, B = 28, X = (x) => L + ((x - o.x0) / (o.x1 - o.x0)) * (w - L - R), Y = (y) => h - B - ((y - o.y0) / (o.y1 - o.y0)) * (h - T - B);
  g.font = '600 11px Inter, system-ui, sans-serif'; g.fillStyle = '#93a8cf'; g.strokeStyle = 'rgba(120,170,255,.2)'; g.lineWidth = 1;
  for (let k = 0; k <= 4; k++) {
    const yv = o.y0 + ((o.y1 - o.y0) * k) / 4, xv = o.x0 + ((o.x1 - o.x0) * k) / 4;
    g.beginPath(); g.moveTo(L, Y(yv)); g.lineTo(w - R, Y(yv)); g.stroke();
    g.textAlign = 'right'; g.fillText(yv.toFixed(0), L - 6, Y(yv) + 4);
    g.textAlign = 'center'; g.fillText(xv.toFixed(0), X(xv), h - 12);
  }
  g.textAlign = 'right'; g.fillStyle = '#7f95bf'; g.fillText(o.xl, w - R, h - 1);
  g.save(); g.translate(10, T + 4); g.rotate(-Math.PI / 2); g.fillText(o.yl, 0, 0); g.restore();
  if (o.vx != null && o.vx > o.x0 && o.vx < o.x1) { g.setLineDash([5, 4]); g.strokeStyle = 'rgba(245,158,11,.85)'; g.beginPath(); g.moveTo(X(o.vx), T); g.lineTo(X(o.vx), h - B); g.stroke(); g.setLineDash([]); g.fillStyle = '#f59e0b'; g.textAlign = 'left'; g.fillText(o.vl, X(o.vx) + 4, T + 12); }
  g.strokeStyle = '#22d3ee'; g.lineWidth = 2.5; g.beginPath();
  for (let k = 0; k <= 120; k++) { const x = o.x0 + ((o.x1 - o.x0) * k) / 120, y = Math.min(o.y1, o.fn(x)); k ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)); }
  g.stroke(); g.fillStyle = '#fbbf24'; g.beginPath(); g.arc(X(o.mx), Y(Math.min(o.y1, o.my)), 6, 0, 7); g.fill();
}

function buildExp1() {
  built1 = true;
  $('#dv-v-exp1').innerHTML =
    '<div class="dv-def"><b>Experiment 1: quick practical.</b> Change the light, the metal and the voltage, and watch the current. Complete the four tasks, then try the bonus: measure Planck\'s constant.</div>'
    + '<div class="pex-labwrap" style="margin-top:14px"><div class="pex-lab"><div>'
    + '<div class="dv-gr"><div class="pex-box"><h4>Current vs voltage</h4><canvas id="e1-g1"></canvas></div><div class="pex-box"><h4>Max kinetic energy vs frequency</h4><canvas id="e1-g2"></canvas></div></div>'
    + '<div class="pex-status" id="e1-status" aria-live="polite"></div>'
    + '<div class="pex-tiles" style="margin-top:10px">' + TILES1.map((t) => '<div class="pex-tile" id="e1-t-' + t[0] + '"><small>' + t[1] + '</small><b>-</b></div>').join('') + '</div>'
    + '<div class="pex-legend"><span>Illustrative values, not real measurements. The dashed line marks f<sub>0</sub> or &minus;V<sub>s</sub>.</span></div></div>'
    + '<div class="pex-ctrl"><h4>Metal</h4><div class="pex-row" id="e1-metals">' + Object.keys(METALS).map((m) => '<button type="button" class="pex-chip" data-m="' + m + '">' + m + '</button>').join('') + '</div>'
    + '<h4>Light</h4>' + sl1('f', 'Frequency', 3, 18, 0.05) + '<div class="pex-note" id="e1-wl"></div>'
    + '<div class="pex-row" id="e1-presets" style="margin-top:6px">' + [['Red', 700], ['Green', 530], ['Blue', 450], ['UV', 250]].map((p) => '<button type="button" class="pex-chip" data-nm="' + p[1] + '">' + p[0] + '</button>').join('') + '</div>'
    + sl1('I', 'Intensity', 0, 100, 1) + '<h4>Voltage</h4>' + sl1('V', 'Applied voltage', -6, 6, 0.05)
    + '<button type="button" class="pex-chip pex-reset" id="e1-reset">&#8634; Reset practical</button></div></div></div>'
    + '<h4 class="dv-h">Hands-on tasks</h4><ol class="dv-tasks" id="e1-tasks">' + TASKS1.map((t, i) => '<li class="dv-task" id="e1-task-' + i + '"><span class="dv-chk">' + (i + 1) + '</span><div><b>' + t[0] + '</b><p>' + t[1] + '</p><p class="dv-why" hidden></p></div></li>').join('') + '</ol>'
    + '<div class="dv-bonus"><b>Bonus: measure Planck\'s constant</b><p>Stop the current, press <i>Record reading</i>, change the frequency by at least 2 &times; 10<sup>14</sup> Hz, stop the current again and record. Since eV<sub>s</sub> = hf &minus; &phi;, the slope gives h = e&Delta;V<sub>s</sub> / &Delta;f.</p>'
    + '<div class="dv-row"><button type="button" class="btn btn--primary btn--small" id="e1-rec" disabled>Record reading</button><button type="button" class="btn btn--outline btn--small" id="e1-clr">Clear readings</button></div><p id="e1-read" aria-live="polite"></p></div>';
  bind1(); refresh1();
}

function status1() {
  const d = D1;
  if (d.Eph < d.phi) return 'Each photon has ' + d.Eph.toFixed(2) + ' eV, less than the ' + d.phi.toFixed(2) + ' eV that ' + S1.metal + ' needs, so <b>no electrons</b> are emitted. Try a higher frequency.';
  if (S1.V < 0 && d.cur === 0) return '<b>Stopping potential reached.</b> At V = ' + S1.V.toFixed(2) + ' V even the fastest electrons (' + d.K.toFixed(2) + ' eV) are turned back.';
  if (S1.V < 0) return 'The reverse voltage slows the electrons. The current falls to zero at &minus;' + d.Vs.toFixed(2) + ' V.';
  return 'K<sub>max</sub> = ' + d.Eph.toFixed(2) + ' &minus; ' + d.phi.toFixed(2) + ' = <b>' + d.K.toFixed(2) + ' eV</b>. Photocurrent: <b>' + d.cur.toFixed(2) + ' &micro;A</b>.';
}
function tile1(id, html, hot) { const t = $('#e1-t-' + id); t.querySelector('b').innerHTML = html; t.classList.toggle('hot', !!hot); }

function refresh1() {
  if (!built1) return;
  const d = (D1 = calc(S1));
  $('#e1-o-f').innerHTML = fmtF(S1.f); $('#e1-o-I').textContent = S1.I + ' %'; $('#e1-o-V').textContent = (S1.V > 0 ? '+' : '') + S1.V.toFixed(2) + ' V';
  $('#e1-c-f').value = S1.f / 1e14; $('#e1-c-I').value = S1.I; $('#e1-c-V').value = S1.V;
  const wl = $('#e1-wl'); wl.textContent = d.lambda.toFixed(0) + ' nm - ' + band(d.lambda) + (d.lambda < 380 ? ' (invisible)' : ''); wl.style.color = wlColor(d.lambda);
  document.querySelectorAll('#e1-metals button').forEach((b) => b.classList.toggle('on', b.dataset.m === S1.metal));
  tile1('eph', d.Eph.toFixed(2) + ' eV', d.Eph > d.phi); tile1('phi', d.phi.toFixed(2) + ' eV'); tile1('k', d.K.toFixed(2) + ' eV', d.K > 0);
  tile1('vs', d.Vs.toFixed(2) + ' V'); tile1('cur', d.cur.toFixed(2) + ' &micro;A', d.cur > 0);
  $('#e1-status').innerHTML = status1();
  const phi = METALS[S1.metal];
  plot('e1-g1', { x0: -6, x1: 6, y0: 0, y1: IMAX, xl: 'Voltage (V)', yl: 'Current (uA)', fn: (x) => calc({ metal: S1.metal, f: S1.f, I: S1.I, V: x }).cur, mx: S1.V, my: d.cur, vx: d.K > 0 ? -d.Vs : null, vl: '-Vs' });
  plot('e1-g2', { x0: 3, x1: 18, y0: 0, y1: 6, xl: 'f (x10^14 Hz)', yl: 'Kmax (eV)', fn: (x) => Math.max(0, 4.135667696e-15 * x * 1e14 - phi), mx: S1.f / 1e14, my: d.K, vx: d.f0 / 1e14, vl: 'f0' });
  check1(); planckBtn();
}

function fin1(i, why) { if (!T1[i].done) { T1[i].done = true; T1[i].why = why; } }
function check1() {
  const d = D1;
  if (d.cur === 0 && d.K <= 0) saw0 = true;
  if (saw0 && d.emits) fin1(0, 'Electrons appeared once each photon\'s energy (' + d.Eph.toFixed(2) + ' eV) passed the work function (' + d.phi.toFixed(2) + ' eV). For ' + S1.metal + ' the threshold is f<sub>0</sub> = &phi;/h = ' + fmtF(d.f0) + '.');
  if (d.emits) {
    if (!ibase || ibase.f !== S1.f || ibase.metal !== S1.metal) ibase = { f: S1.f, metal: S1.metal, I: S1.I, cur: d.Is };
    else if (S1.I - ibase.I >= 30) fin1(1, 'The current rose from ' + ibase.cur.toFixed(1) + ' to ' + d.Is.toFixed(1) + ' &micro;A, but K<sub>max</sub> stayed ' + d.K.toFixed(2) + ' eV. Intensity changes how many electrons leave, not how energetic they are.');
    if (!fbase || fbase.metal !== S1.metal) fbase = { f: S1.f, metal: S1.metal };
    else if (S1.f - fbase.f >= 2e14) fin1(2, 'K<sub>max</sub> grew to ' + d.K.toFixed(2) + ' eV because K<sub>max</sub> = hf &minus; &phi;. A higher frequency gives each photon more energy.');
  } else { ibase = null; fbase = null; }
  if (d.K > 0 && S1.V < 0 && d.cur === 0 && -S1.V - d.Vs < 0.3) fin1(3, 'The current is zero at V = ' + S1.V.toFixed(2) + ' V. The stopping potential is V<sub>s</sub> = ' + d.Vs.toFixed(2) + ' V, because eV<sub>s</sub> = K<sub>max</sub> = ' + d.K.toFixed(2) + ' eV.');
  const now = T1.findIndex((t) => !t.done);
  T1.forEach((t, i) => {
    const li = $('#e1-task-' + i); if (!li) return;
    li.classList.toggle('done', t.done); li.classList.toggle('now', i === now);
    li.querySelector('.dv-chk').innerHTML = t.done ? '&#10003;' : String(i + 1);
    const w = li.querySelector('.dv-why'); w.hidden = !t.done; if (t.done) w.innerHTML = t.why;
  });
}

function planckBtn() {
  const d = D1, b = $('#e1-rec'); if (!b) return;
  b.disabled = !(d.K > 0 && S1.V < 0 && d.cur === 0 && -S1.V - d.Vs < 0.12);
}
function showReadings() {
  const el = $('#e1-read'); if (!el) return;
  let t = readings.map((r, i) => 'Reading ' + (i + 1) + ': f = ' + (r.f / 1e14).toFixed(2) + ' x 10^14 Hz, V<sub>s</sub> = ' + r.v.toFixed(2) + ' V').join('<br>');
  if (readings.length >= 2) {
    const a = readings[0], c = readings[readings.length - 1];
    if (Math.abs(c.f - a.f) < 2e14) t += '<br>Change the frequency by at least 2 &times; 10<sup>14</sup> Hz from your first reading.';
    else {
      const h = (QE * (c.v - a.v)) / (c.f - a.f), err = (Math.abs(h - H_TRUE) / H_TRUE) * 100;
      t += '<br><b>h &asymp; ' + (h / 1e-34).toFixed(2) + ' &times; 10<sup>&minus;34</sup> J&middot;s</b> (accepted value 6.63 &times; 10<sup>&minus;34</sup>), error ' + err.toFixed(1) + ' %. Within about 10 % is a good result for slider precision.';
    }
  }
  el.innerHTML = t;
}

function bind1() {
  const p = $('#dv-v-exp1');
  p.addEventListener('input', (e) => {
    const id = e.target.id, v = Number(e.target.value);
    if (id === 'e1-c-f') S1.f = v * 1e14; else if (id === 'e1-c-I') S1.I = v; else if (id === 'e1-c-V') S1.V = v; else return;
    refresh1();
  });
  p.addEventListener('click', (e) => {
    const t = e.target;
    const m = t.closest('[data-m]'); if (m && m.closest('#e1-metals')) { S1.metal = m.dataset.m; return refresh1(); }
    const n = t.closest('[data-nm]'); if (n) { S1.f = freqFromNm(Number(n.dataset.nm)); return refresh1(); }
    if (t.closest('#e1-reset')) { Object.assign(S1, DEF1); saw0 = false; ibase = null; fbase = null; return refresh1(); }
    if (t.closest('#e1-rec')) {
      const last = readings[readings.length - 1];
      if (last && Math.abs(last.f - S1.f) < 0.2e14) { $('#e1-read').innerHTML += '<br>Change the frequency first.'; return; }
      if (readings.length >= 2) readings = [readings[0]];
      readings.push({ f: S1.f, v: -S1.V }); return showReadings();
    }
    if (t.closest('#e1-clr')) { readings = []; return showReadings(); }
  });
  addEventListener('resize', () => { if (!p.hidden) refresh1(); });
}

/* ===================== Experiment 2: 3D lab ===================== */
function openLab(box) {
  if (box.dataset.ready) return;
  box.dataset.ready = '1';
  box.innerHTML = '<p class="dv-mu dev-note">Loading the 3D lab...</p>';
  const fr = document.createElement('iframe');
  fr.className = 'dv-frame'; fr.title = 'Photoelectric Effect 3D virtual laboratory'; fr.src = 'photoelectric.html'; fr.style.display = 'none';
  fr.addEventListener('load', () => {
    let doc = null;
    try { doc = fr.contentDocument; } catch (e) { doc = null; }
    if (!doc) return;
    const s = doc.createElement('style');
    s.textContent = '#site-header,#site-footer,.page-head{display:none!important}main{padding-top:0!important;padding-bottom:0!important}body{background:transparent!important}';
    doc.head.appendChild(s);
    const n = box.querySelector('.dev-note'); if (n) n.remove();
    fr.style.display = 'block';
    const fit = () => { fr.style.height = Math.max(600, doc.documentElement.scrollHeight) + 'px'; };
    fit(); new ResizeObserver(fit).observe(doc.documentElement);
  });
  box.appendChild(fr);
}

/* ===================== tabs + mount ===================== */
function buildPanel() {
  $('#dv-panel').innerHTML =
    '<div class="dv-tabs" role="tablist">'
    + '<button type="button" class="dv-t on" data-v="concepts" role="tab">&#128214; Concepts</button>'
    + '<button type="button" class="dv-t" data-v="exp1" role="tab">&#128300; Experiment 1: Quick practical</button>'
    + '<button type="button" class="dv-t" data-v="exp2" role="tab">&#129514; Experiment 2: 3D lab</button></div>'
    + '<div class="dv-view" id="dv-v-concepts">' + conceptsHTML() + '</div>'
    + '<div class="dv-view" id="dv-v-exp1" hidden></div>'
    + '<div class="dv-view" id="dv-v-exp2" hidden></div>';
  $('#dv-panel').addEventListener('click', (e) => {
    const t = e.target.closest('.dv-t, [data-go]'); if (!t) return;
    show(t.dataset.v || t.dataset.go);
  });
}
function show(v) {
  document.querySelectorAll('#dv-panel .dv-t').forEach((b) => b.classList.toggle('on', b.dataset.v === v));
  ['concepts', 'exp1', 'exp2'].forEach((k) => { $('#dv-v-' + k).hidden = k !== v; });
  if (v === 'exp1') { if (!built1) buildExp1(); else refresh1(); }
  if (v === 'exp2') openLab($('#dv-v-exp2'));
  $('#dv-panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function mount() {
  if ($('#pex-deeper')) return;
  const win = $('#pex-win'); if (!win) return;
  const sec = win.closest('section'); if (!sec) return;
  const box = document.createElement('section');
  box.id = 'pex-deeper'; box.className = 'pex-sec';
  box.innerHTML = '<h3><i>4</i> Go deeper</h3><div class="pex-dive"><div><b>Ready for more?</b><p>The complete concept, a quick practical and a 3D virtual lab with missions and a quiz.</p></div><button type="button" class="btn btn--primary" id="dv-open" aria-expanded="false">Dive deeper &rarr;</button></div><div id="dv-panel" hidden></div>';
  sec.after(box);
  const btn = $('#dv-open'), panel = $('#dv-panel');
  btn.addEventListener('click', () => {
    const open = panel.hidden;
    panel.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    btn.innerHTML = open ? 'Hide &uarr;' : 'Dive deeper &rarr;';
    if (open) {
      if (!panel.dataset.built) { panel.dataset.built = '1'; buildPanel(); }
      setTimeout(() => panel.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
    }
  });
}

let q = 0;
const tick = () => { q = 0; mount(); };
new MutationObserver(() => { if (!q) q = requestAnimationFrame(tick); }).observe(document.body, { childList: true, subtree: true });
tick();