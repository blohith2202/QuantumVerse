/** pe-lab.js - photoelectric effect practical, added to the Experiments page. */
const H = 6.626e-34, E = 1.602e-19;
const METALS = { Cesium: 2.14, Sodium: 2.75, Zinc: 4.3 };
const S = { metal: 'Sodium', f: 4, I: 50, V: 1 };
const done = [false, false, false, false];
let sawZero = false, readings = [];

const sec = document.createElement('section');
sec.className = 'pel'; sec.id = 'photoelectric';
sec.innerHTML = `
<div class="pel-box">
  <h2>⚡ Photoelectric Effect</h2>
  <p>When light of high enough frequency falls on a metal, <b>electrons are ejected</b>. Light arrives in packets called photons, and <b>one photon gives all its energy to one electron</b>. If that energy is too small, nothing comes out, however bright the light is.</p>
  <div class="pel-grid">
    <div class="pel-def"><b>Photon</b>A packet of light energy.</div>
    <div class="pel-def"><b>Work function (φ)</b>Minimum energy needed to free an electron from the metal.</div>
    <div class="pel-def"><b>Threshold frequency (f₀)</b>Lowest frequency that can eject electrons.</div>
    <div class="pel-def"><b>Photocurrent</b>Current made by the ejected electrons.</div>
    <div class="pel-def"><b>Stopping potential (Vs)</b>Reverse voltage that stops even the fastest electron.</div>
  </div>
</div>
<div class="pel-box">
  <h3>Formulas</h3>
  <div class="pel-grid">
    <div class="pel-def"><span class="pel-f">E = hf</span><br>Photon energy. h = 6.626×10⁻³⁴ J·s</div>
    <div class="pel-def"><span class="pel-f">f₀ = φ / h</span><br>Threshold frequency</div>
    <div class="pel-def"><span class="pel-f">Kmax = hf − φ</span><br>Fastest electron's energy</div>
    <div class="pel-def"><span class="pel-f">eVs = Kmax</span><br>Stopping potential</div>
  </div>
  <p><b>Example:</b> cesium (φ = 2.14 eV) with f = 6×10¹⁴ Hz: E = 2.48 eV, so Kmax = 0.34 eV and Vs = 0.34 V.</p>
</div>
<div class="pel-box">
  <h3>Virtual lab</h3>
  <div class="pel-lab">
    <div>
      <canvas class="pel-stage" id="pel-cv" width="760" height="360" aria-label="Animation of light ejecting electrons"></canvas>
      <p class="pel-msg" id="pel-msg" aria-live="polite"></p>
      <div class="pel-read" id="pel-read"></div>
    </div>
    <div>
      <label>Metal<select id="pel-metal">${Object.keys(METALS).map((m) => `<option${m === S.metal ? ' selected' : ''}>${m}</option>`).join('')}</select></label>
      <label><span id="pel-fl"></span><input type="range" id="pel-f" min="4" max="15" step="0.1" value="${S.f}"></label>
      <label><span id="pel-il"></span><input type="range" id="pel-i" min="0" max="100" step="1" value="${S.I}"></label>
      <label><span id="pel-vl"></span><input type="range" id="pel-v" min="-5" max="3" step="0.02" value="${S.V}"></label>
      <p><small>Tip: click a slider, then use the ← → keys for fine steps.</small></p>
    </div>
  </div>
</div>
<div class="pel-box">
  <h3>Hands-on practical</h3>
  <ol class="pel-task" id="pel-task"></ol>
  <p>Bonus: measure Planck's constant. Stop the current, record, change the frequency by at least 2×10¹⁴ Hz, stop it again and record.</p>
  <button type="button" class="pel-btn" id="pel-rec">Record reading</button>
  <p id="pel-h" aria-live="polite"></p>
</div>`;

const main = document.querySelector('main'), finale = document.getElementById('finale');
main.insertBefore(sec, finale);
const jump = document.createElement('a');
jump.href = '#photoelectric'; jump.className = 'pel-btn pel-jump'; jump.textContent = '⚡ Photoelectric Effect practical ↓';
main.prepend(jump);

const $ = (id) => document.getElementById('pel-' + id);
const calc = () => {
  const phi = METALS[S.metal], Eph = (H * S.f * 1e14) / E, K = Math.max(0, Eph - phi);
  const sat = K > 0 ? S.I / 10 : 0;
  const cur = S.V >= 0 ? sat : -S.V >= K ? 0 : sat * (1 + S.V / K) ** 2;
  return { phi, Eph, K, cur, emits: sat > 0, f0: (phi * E) / H / 1e14 };
};
const TASKS = [
  'With <b>Sodium</b>, raise the frequency until electrons appear (find f₀).',
  'While electrons are emitted, set intensity to <b>90% or more</b>. Current rises, Kmax does not.',
  'Raise the frequency to <b>10×10¹⁴ Hz or more</b>. Electrons move faster.',
  'Make the voltage <b>negative</b> until the current becomes zero (stopping potential).',
];
let d;
function update() {
  d = calc();
  if (S.metal === 'Sodium' && !d.emits && S.I > 0) sawZero = true;
  const checks = [S.metal === 'Sodium' && sawZero && d.emits, d.emits && S.I >= 90, d.emits && S.f >= 10, d.emits && S.V < 0 && d.cur === 0];
  checks.forEach((c, i) => { if (c) done[i] = true; });
  $('fl').textContent = `Frequency: ${S.f.toFixed(1)}×10¹⁴ Hz (${Math.round(3000 / S.f)} nm)`;
  $('il').textContent = `Intensity: ${S.I}%`;
  $('vl').textContent = `Voltage: ${S.V.toFixed(2)} V`;
  $('read').innerHTML = [['Photon energy', `${d.Eph.toFixed(2)} eV`], ['Work function', `${d.phi} eV`], ['Threshold f₀', `${d.f0.toFixed(2)}×10¹⁴`], ['Kmax', `${d.K.toFixed(2)} eV`], ['Current', `${d.cur.toFixed(2)} µA`]]
    .map(([a, b]) => `<div><small>${a}</small><b>${b}</b></div>`).join('');
  $('msg').textContent = S.I === 0 ? 'Light is off. Increase the intensity.'
    : !d.emits ? `No electrons: photon energy ${d.Eph.toFixed(2)} eV is not more than φ = ${d.phi} eV.`
    : d.cur === 0 ? 'Electrons leave the plate but are pushed back. Current is zero.'
    : `Electrons emitted: ${d.Eph.toFixed(2)} − ${d.phi} = ${d.K.toFixed(2)} eV of motion energy.`;
  $('task').innerHTML = TASKS.map((t, i) => `<li class="${done[i] ? 'ok' : ''}">${done[i] ? '✅' : '⬜'} ${t}</li>`).join('');
  $('rec').disabled = !(d.emits && S.V < 0 && d.cur === 0 && -S.V - d.K < 0.06);
}
['f', 'i', 'v'].forEach((k) => $(k).addEventListener('input', (e) => { S[k === 'f' ? 'f' : k === 'i' ? 'I' : 'V'] = Number(e.target.value); update(); }));
$('metal').addEventListener('change', (e) => { S.metal = e.target.value; readings = []; $('h').textContent = ''; update(); });
$('rec').addEventListener('click', () => {
  readings.push({ f: S.f, V: -S.V });
  const a = readings[0], b = readings[readings.length - 1];
  if (Math.abs(b.f - a.f) < 1.99) { $('h').textContent = `Saved: f = ${a.f.toFixed(1)}×10¹⁴ Hz, Vs ≈ ${a.V.toFixed(2)} V. Now change the frequency and record again.`; return; }
  const h = (E * (b.V - a.V)) / ((b.f - a.f) * 1e14);
  $('h').innerHTML = `Your Planck's constant: <b>${(h * 1e34).toFixed(2)}×10⁻³⁴ J·s</b> (accepted value 6.63×10⁻³⁴). Formula: h = e·ΔVs / Δf`;
  readings = [];
});

/* ---------- animation ---------- */
const cv = $('cv'), g = cv.getContext('2d'), XE = 130, XC = 640;
let photons = [], electrons = [], last = 0, acc = 0, visible = false;
const dot = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
function color() {
  const nm = 3000 / S.f;
  return nm < 380 ? '#c4a5ff' : nm < 450 ? '#8b5cf6' : nm < 495 ? '#3b82f6' : nm < 570 ? '#22c55e' : nm < 590 ? '#facc15' : nm < 620 ? '#fb923c' : '#ef4444';
}
function frame(t) {
  if (!visible) return;
  const dt = Math.min((t - last) / 1000, 0.05); last = t;
  g.clearRect(0, 0, 760, 360);
  g.strokeStyle = '#4b6cb7'; g.lineWidth = 2; g.strokeRect(70, 90, 630, 220);
  g.fillStyle = '#e8c77d'; g.fillRect(XE - 18, 120, 18, 160);
  g.fillStyle = '#60a5fa'; g.fillRect(XC, 120, 18, 160);
  g.fillStyle = '#e6efff'; g.font = '600 15px sans-serif'; g.textAlign = 'center';
  g.fillText(`${S.metal} plate`, XE, 338); g.fillText('Collector', XC, 338);
  g.fillText(`${S.V.toFixed(2)} V  ·  ${d.cur.toFixed(2)} µA`, 385, 338);
  g.fillStyle = color(); g.beginPath(); g.arc(340, 30, 18, 0, 7); g.fill();
  g.fillStyle = '#e6efff'; g.fillText('Light', 390, 35);

  acc += dt * S.I / 6;
  while (acc >= 1) { acc--; photons.push({ t: 0, y: 135 + Math.random() * 130 }); }
  g.strokeStyle = color(); g.lineWidth = 2.5;
  photons = photons.filter((p) => {
    p.t += dt * 1.2;
    if (p.t >= 1) {
      if (d.emits) electrons.push({ s: 0, dir: 1, y: p.y, K: d.K * Math.sqrt(Math.random()) });
      return false;
    }
    const x = 340 + (XE - 340) * p.t, y = 30 + (p.y - 30) * p.t, a = Math.atan2(p.y - 30, XE - 340);
    g.beginPath();
    for (let k = 0; k <= 30; k++) {
      const w = Math.sin(k * 0.8) * 5;
      g.lineTo(x - Math.cos(a) * k - Math.sin(a) * w, y - Math.sin(a) * k + Math.cos(a) * w);
    }
    g.stroke();
    return true;
  });
  electrons = electrons.filter((e) => {
    const K = e.K + S.V * e.s;
    if (K <= 0) e.dir = -1;
    e.s += e.dir * dt * (0.15 + 0.35 * Math.sqrt(Math.max(K, 0)));
    if (e.s >= 1 || e.s < 0) return false;
    const x = XE + 6 + e.s * (XC - XE - 12);
    dot(x, e.y, 7, '#22d3ee');
    g.fillStyle = '#04101f'; g.fillRect(x - 3.5, e.y - 1, 7, 2);
    return true;
  });
  requestAnimationFrame(frame);
}
update();
new IntersectionObserver(([en]) => {
  const was = visible; visible = en.isIntersecting;
  if (visible && !was) { last = performance.now(); requestAnimationFrame(frame); }
}).observe(cv);
import './pe-hub.js';
