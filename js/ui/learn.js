/**
 * learn.js  -  the Learn page: collapsible lessons, live demos, progress and a quiz.
 * It only needs js/data/lessons.js. The Bloch sphere demo also uses js/render/sphereView.js
 * (loaded safely: if that file is missing, only that one demo shows a message).
 */
import { LESSONS, QUIZ_BANK } from '../data/lessons.js';

const $ = (id) => document.getElementById(id);
const DEG = Math.PI / 180;
const KEY = 'quantumverse-learn-v2';
const pct = (p, d = 1) => `${(p * 100).toFixed(d)}%`;
const fire = () => window.dispatchEvent(new window.Event('resize'));

/* ---------- tiny UI helpers ---------------------------------------------------- */
const ctl = (k, label, min, max, val, unit = '°', step = 1) =>
  `<label class="lq-ctrl"><span>${label}</span><input type="range" data-k="${k}" min="${min}" max="${max}" step="${step}" value="${val}"><output data-o="${k}">${val}${unit}</output></label>`;
function bind(root, k, fn, unit = '°') {
  const input = root.querySelector(`[data-k="${k}"]`), out = root.querySelector(`[data-o="${k}"]`);
  input.addEventListener('input', () => { out.textContent = `${input.value}${unit}`; fn(Number(input.value)); });
  return { get value() { return Number(input.value); }, set(v) { input.value = v; out.textContent = `${v}${unit}`; } };
}
const barRow = (label, cls = '') => `<div class="lq-bar ${cls}"><span class="lq-bar__l">${label}</span><div class="lq-bar__t"><div class="lq-bar__f"></div></div><span class="lq-bar__v"></span></div>`;
const setBar = (row, frac, text) => { row.querySelector('.lq-bar__f').style.width = `${Math.max(0, Math.min(1, frac)) * 100}%`; row.querySelector('.lq-bar__v').textContent = text; };
function canvas2d(cv, w, h) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = w * dpr; cv.height = h * dpr;
  const ctx = cv.getContext('2d'); ctx.scale(dpr, dpr); return ctx;
}
const FONT = '600 13px Inter, system-ui, sans-serif';
const sampleBit = (p0) => (Math.random() < p0 ? 0 : 1);

/* ---------- the demos ------------------------------------------------------------ */
const DEMOS = {
  /* 1. classical vs quantum search ------------------------------------------------ */
  search(root) {
    root.innerHTML = `<h4>Find one entry in a phone book of N items</h4>${ctl('e', 'Size: N = 10^e', 2, 12, 6, '')}
      <div class="lq-big" data-r="n"></div>
      <div>${barRow('Classical', 'lq-bar--c')}${barRow('Quantum', 'lq-bar--q')}</div>
      <p class="lq-note">Bars use a log scale: each step to the right is 10× more steps.</p>
      <p class="lq-note" data-r="txt"></p>`;
    const rows = root.querySelectorAll('.lq-bar'), n = root.querySelector('[data-r="n"]'), txt = root.querySelector('[data-r="txt"]');
    const upd = (e) => {
      const N = 10 ** e, c = N / 2, q = Math.round((Math.PI / 4) * Math.sqrt(N));
      n.innerHTML = `N = <b>${N.toLocaleString('en-US')}</b>`;
      setBar(rows[0], Math.log10(c) / 12, `${c.toLocaleString('en-US')} steps`);
      setBar(rows[1], Math.log10(q) / 12, `${q.toLocaleString('en-US')} steps`);
      txt.textContent = `The quantum search needs about ${Math.round(c / q).toLocaleString('en-US')} times fewer steps. (Classical = N/2 on average, quantum = (π/4)·√N.)`;
    };
    bind(root, 'e', upd, ''); upd(6);
  },

  /* 2. double slit ---------------------------------------------------------------- */
  doubleslit(root) {
    root.innerHTML = `<h4>Fire particles one at a time at a double slit</h4>
      <canvas class="lq-canvas" aria-label="Double-slit simulation"></canvas>
      <div class="lq-btns"><button class="btn btn--primary btn--small" data-a="run">▶ Run</button>
        <button class="btn btn--outline btn--small" data-n="1">+1</button><button class="btn btn--outline btn--small" data-n="100">+100</button>
        <button class="btn btn--outline btn--small" data-n="1000">+1000</button><button class="btn btn--ghost btn--small" data-a="clear">Clear</button></div>
      <label class="lq-check"><input type="checkbox" data-k="which"> Put a detector at the slits (record which slit each particle used)</label>
      <p class="lq-note" data-r="txt"></p>`;
    const cv = root.querySelector('canvas'), W = 720, H = 380, bins = 72;
    const ctx = canvas2d(cv, W, H);
    const chk = root.querySelector('[data-k="which"]'), txt = root.querySelector('[data-r="txt"]'), runBtn = root.querySelector('[data-a="run"]');
    let hits = [], counts = new Array(bins).fill(0), timer = null, pdf = [];
    const sinc2 = (s) => (s === 0 ? 1 : (Math.sin(s) / s) ** 2);
    const f = (x) => (chk.checked ? sinc2(4 * x) : sinc2(4 * x) * Math.cos(20 * x) ** 2);
    const buildPdf = () => { pdf = Array.from({ length: bins }, (_, i) => f(((i + 0.5) / bins) * 2 - 1)); const s = pdf.reduce((a, b) => a + b, 0); pdf = pdf.map((v) => v / s); };
    const sample = () => { for (;;) { const x = Math.random() * 2 - 1; if (Math.random() < f(x)) return x; } };
    const add = (n) => { for (let i = 0; i < n; i++) { const x = sample(); hits.push([x, Math.random()]); counts[Math.min(bins - 1, Math.floor(((x + 1) / 2) * bins))]++; } draw(); };
    function draw() {
      ctx.clearRect(0, 0, W, H);
      const px = 20, pw = W - 40, sy = 30, sh = 150;
      ctx.fillStyle = '#0f1f4d'; ctx.fillRect(px, sy, pw, sh);
      ctx.fillStyle = 'rgba(125,211,252,0.9)';
      for (const [x, y] of hits) ctx.fillRect(px + ((x + 1) / 2) * pw, sy + 6 + y * (sh - 12), 2, 2);
      ctx.fillStyle = '#42527a'; ctx.font = FONT; ctx.textAlign = 'left';
      ctx.fillText('Screen: each dot is one particle', px, 20);
      const base = H - 30, hh = 130, bw = pw / bins, total = hits.length;
      const ymax = Math.max(1, ...counts, total * Math.max(...pdf)) * 1.15;
      ctx.fillStyle = '#bfdbfe';
      counts.forEach((c, i) => { const bh = (c / ymax) * hh; ctx.fillRect(px + i * bw, base - bh, bw - 1, bh); });
      ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 2.5; ctx.beginPath();
      pdf.forEach((p, i) => { const x = px + (i + 0.5) * bw, y = base - ((total * p) / ymax) * hh; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
      ctx.stroke();
      ctx.strokeStyle = '#c9d6f5'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(px, base); ctx.lineTo(px + pw, base); ctx.stroke();
      ctx.fillStyle = '#42527a'; ctx.fillText('Hits per position (bars) · orange line = what quantum theory predicts', px, H - 10);
      txt.textContent = !total ? 'Press Run or +100 to start firing particles.'
        : total < 40 ? `${total} particles so far. Each one landed at a single point and the pattern looks random.`
        : chk.checked ? `${total} particles. With the detector on, only one smooth hump appears: the paths are recorded, so the two amplitudes cannot add and the fringes vanish.`
        : `${total} particles. Bright and dark fringes have appeared: each particle behaved like a wave that went through both slits and interfered with itself.`;
    }
    const clear = () => { hits = []; counts = new Array(bins).fill(0); buildPdf(); draw(); };
    const stop = () => { clearInterval(timer); timer = null; runBtn.textContent = '▶ Run'; };
    root.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.n) add(Number(b.dataset.n));
      else if (b.dataset.a === 'clear') { stop(); clear(); }
      else if (b.dataset.a === 'run') {
        if (timer) return stop();
        runBtn.textContent = '⏸ Pause';
        timer = setInterval(() => { add(4); if (hits.length >= 8000) stop(); }, 30);
      }
    });
    chk.addEventListener('change', () => { stop(); clear(); });
    clear();
  },

  /* 3. Bloch sphere --------------------------------------------------------------- */
  bloch(root) {
    const presets = [['|0⟩', 0, 0], ['|1⟩', 180, 0], ['|+⟩', 90, 0], ['|−⟩', 90, 180], ['|+i⟩', 90, 90], ['|−i⟩', 90, 270]];
    root.innerHTML = `<div class="lq-grid2"><div class="lq-sphere"><canvas aria-label="Interactive Bloch sphere"></canvas><p class="lq-note">Drag to rotate · scroll or pinch to zoom</p></div>
      <div>${ctl('t', 'θ (polar angle)', 0, 180, 60)}${ctl('p', 'φ (phase angle)', 0, 360, 45)}
        <div class="lq-btns">${presets.map(([k, t, p]) => `<button class="btn btn--ghost btn--small" data-t="${t}" data-p="${p}">${k}</button>`).join('')}</div>
        <div class="lq-ket" data-r="ket"></div>
        <div>${barRow('P(0)')}${barRow('P(1)', 'lq-bar--1')}</div>
        <div class="lq-btns"><button class="btn btn--primary btn--small" data-a="measure">Measure the qubit</button></div>
        <p class="lq-note" data-r="txt"></p></div></div>`;
    const cv = root.querySelector('canvas'), rows = root.querySelectorAll('.lq-bar'), ket = root.querySelector('[data-r="ket"]'), txt = root.querySelector('[data-r="txt"]');
    let sv = null;
    const th = bind(root, 't', () => upd()), ph = bind(root, 'p', () => upd());
    function upd(msg) {
      const t = th.value, p = ph.value, c = Math.cos((t * DEG) / 2), s = Math.sin((t * DEG) / 2);
      ket.innerHTML = `|ψ⟩ = ${c.toFixed(3)}|0⟩ + ${s.toFixed(3)}·e<sup>i${p}°</sup>|1⟩`;
      setBar(rows[0], c * c, pct(c * c)); setBar(rows[1], s * s, pct(s * s));
      if (sv) sv.setVector([Math.sin(t * DEG) * Math.cos(p * DEG), Math.sin(t * DEG) * Math.sin(p * DEG), Math.cos(t * DEG)]);
      txt.textContent = msg || `Bloch vector (x, y, z) = (${(Math.sin(t * DEG) * Math.cos(p * DEG)).toFixed(2)}, ${(Math.sin(t * DEG) * Math.sin(p * DEG)).toFixed(2)}, ${Math.cos(t * DEG).toFixed(2)})`;
    }
    root.querySelectorAll('[data-t]').forEach((b) => b.addEventListener('click', () => { th.set(b.dataset.t); ph.set(b.dataset.p); upd(); }));
    root.querySelector('[data-a="measure"]').addEventListener('click', () => {
      const r = sampleBit(Math.cos((th.value * DEG) / 2) ** 2);
      th.set(r === 0 ? 0 : 180); ph.set(0);
      upd(`You measured ${r}. The superposition collapsed to |${r}⟩ (a pole). Move the sliders to prepare a new state.`);
    });
    import('../render/sphereView.js').then((m) => { sv = m.createSphereView(cv); upd(); })
      .catch(() => { cv.replaceWith(Object.assign(document.createElement('p'), { className: 'lq-note', textContent: 'The sphere needs js/render/sphereView.js. The numbers on the right still work.' })); });
    upd();
  },

  /* 4. shots ---------------------------------------------------------------------- */
  shots(root) {
    root.innerHTML = `${ctl('t', 'θ (sets P(0) = cos²(θ/2))', 0, 180, 60)}
      <div class="lq-btns"><button class="btn btn--primary btn--small" data-n="1">Shoot ×1</button><button class="btn btn--outline btn--small" data-n="10">×10</button>
        <button class="btn btn--outline btn--small" data-n="100">×100</button><button class="btn btn--outline btn--small" data-n="1024">×1024</button>
        <button class="btn btn--ghost btn--small" data-n="0">Reset tally</button></div>
      <div class="lq-two"><div><h5>Exact probabilities</h5>${barRow('0')}${barRow('1', 'lq-bar--1')}</div><div><h5>Measured counts</h5>${barRow('0')}${barRow('1', 'lq-bar--1')}</div></div>
      <p class="lq-note" data-r="txt"></p>`;
    const rows = root.querySelectorAll('.lq-bar'), txt = root.querySelector('[data-r="txt"]');
    let c = [0, 0];
    const p0 = () => Math.cos((th.value * DEG) / 2) ** 2;
    function upd() {
      const p = p0(), n = c[0] + c[1];
      setBar(rows[0], p, pct(p)); setBar(rows[1], 1 - p, pct(1 - p));
      setBar(rows[2], n ? c[0] / n : 0, `${c[0]} · ${n ? pct(c[0] / n) : '–'}`); setBar(rows[3], n ? c[1] / n : 0, `${c[1]} · ${n ? pct(c[1] / n) : '–'}`);
      const sd = n ? Math.sqrt((p * (1 - p)) / n) : 0;
      txt.textContent = n ? `${n} shots. Measured P(0) = ${pct(c[0] / n)}, exact ${pct(p)}, typical wobble ±${(sd * 100).toFixed(1)} points. More shots, smaller wobble.` : 'Shoot the qubit and watch the counts approach the exact bars.';
    }
    const th = bind(root, 't', () => { c = [0, 0]; upd(); });
    root.addEventListener('click', (e) => {
      const b = e.target.closest('[data-n]'); if (!b) return;
      const n = Number(b.dataset.n);
      if (!n) c = [0, 0]; else { const p = p0(); for (let i = 0; i < n; i++) c[sampleBit(p)]++; }
      upd();
    });
    upd();
  },

  /* 5. interference --------------------------------------------------------------- */
  interference(root) {
    root.innerHTML = `${ctl('d', 'Phase φ (wave shift δ = φ)', 0, 360, 0)}
      <div class="lq-btns">${[0, 90, 180, 270].map((v) => `<button class="btn btn--ghost btn--small" data-v="${v}">${v}°</button>`).join('')}</div>
      <h5>Two waves and their sum</h5><canvas class="lq-canvas" data-c="w"></canvas>
      <h5>The same maths in a qubit: |0⟩ → H → phase φ → H → measure</h5>
      <div class="lq-two"><canvas class="lq-canvas" data-c="f"></canvas><div>${barRow('P(0)')}${barRow('P(1)', 'lq-bar--1')}<p class="lq-note" data-r="txt"></p></div></div>`;
    const wc = canvas2d(root.querySelector('[data-c="w"]'), 720, 220), fc = canvas2d(root.querySelector('[data-c="f"]'), 420, 220);
    const rows = root.querySelectorAll('.lq-bar'), txt = root.querySelector('[data-r="txt"]');
    const d = bind(root, 'd', () => upd());
    function upd() {
      const phi = d.value, dl = phi * DEG, A = 34, k = (2 * Math.PI) / 160;
      wc.clearRect(0, 0, 720, 220);
      wc.strokeStyle = '#e3e9f7'; wc.lineWidth = 1; wc.beginPath(); wc.moveTo(0, 110); wc.lineTo(720, 110); wc.stroke();
      const line = (fn, col, w) => { wc.strokeStyle = col; wc.lineWidth = w; wc.beginPath(); for (let x = 0; x <= 720; x += 3) { const y = 110 - fn(x); x ? wc.lineTo(x, y) : wc.moveTo(x, y); } wc.stroke(); };
      line((x) => A * Math.sin(k * x), '#2563eb', 2); line((x) => A * Math.sin(k * x + dl), '#7c3aed', 2);
      line((x) => A * Math.sin(k * x) + A * Math.sin(k * x + dl), '#f59e0b', 3.5);
      wc.font = FONT; wc.textAlign = 'left';
      [['Wave 1', '#2563eb'], ['Wave 2 (shifted)', '#7c3aed'], ['Sum', '#f59e0b']].forEach(([t, c], i) => { wc.fillStyle = c; wc.fillText(t, 12 + i * 130, 16); });
      // fringe plot
      const x0 = 46, x1 = 400, y0 = 24, y1 = 170, P = (a) => Math.cos((a * DEG) / 2) ** 2;
      fc.clearRect(0, 0, 420, 220); fc.strokeStyle = '#c9d6f5'; fc.lineWidth = 1; fc.beginPath(); fc.moveTo(x0, y0); fc.lineTo(x0, y1); fc.lineTo(x1, y1); fc.stroke();
      fc.fillStyle = '#42527a'; fc.font = '600 11px Inter, system-ui, sans-serif'; fc.textAlign = 'center';
      [0, 90, 180, 270, 360].forEach((a) => fc.fillText(`${a}°`, x0 + ((x1 - x0) * a) / 360, y1 + 16));
      fc.textAlign = 'right'; fc.fillText('100%', x0 - 6, y0 + 4); fc.fillText('0%', x0 - 6, y1 + 4);
      fc.textAlign = 'center'; fc.fillText('P(0) versus φ', (x0 + x1) / 2, 14);
      fc.strokeStyle = '#2563eb'; fc.lineWidth = 2.5; fc.beginPath();
      for (let a = 0; a <= 360; a += 4) { const x = x0 + ((x1 - x0) * a) / 360, y = y1 - (y1 - y0) * P(a); a ? fc.lineTo(x, y) : fc.moveTo(x, y); }
      fc.stroke();
      const mx = x0 + ((x1 - x0) * phi) / 360, my = y1 - (y1 - y0) * P(phi);
      fc.fillStyle = '#f59e0b'; fc.beginPath(); fc.arc(mx, my, 6, 0, Math.PI * 2); fc.fill();
      const p0 = P(phi);
      setBar(rows[0], p0, pct(p0)); setBar(rows[1], 1 - p0, pct(1 - p0));
      txt.textContent = p0 > 0.97 ? 'Constructive: the paths to |0⟩ add up. The qubit always ends in |0⟩.'
        : p0 < 0.03 ? 'Destructive: the paths to |0⟩ cancel. The qubit always ends in |1⟩.' : 'Partial interference: a mix of both outcomes.';
    }
    root.querySelectorAll('[data-v]').forEach((b) => b.addEventListener('click', () => { d.set(b.dataset.v); upd(); }));
    upd();
  },

  /* 6. entanglement --------------------------------------------------------------- */
  bell(root) {
    const labels = ['00', '01', '10', '11'];
    root.innerHTML = `<h4>A. Measure both qubits</h4>
      <div class="lq-btns"><label class="lq-check"><input type="radio" name="bs" value="bell" checked> Entangled: (|00⟩ + |11⟩)/√2</label>
        <label class="lq-check"><input type="radio" name="bs" value="prod"> Independent: |+⟩|+⟩</label></div>
      <div class="lq-btns"><button class="btn btn--primary btn--small" data-n="1">Measure once</button><button class="btn btn--outline btn--small" data-n="1000">Measure 1000 times</button><button class="btn btn--ghost btn--small" data-n="0">Reset</button></div>
      <div class="lq-pair" data-r="pair">Last result: –</div>
      <div>${labels.map((l) => barRow(l)).join('')}</div>
      <p class="lq-note" data-r="txt"></p>
      <h4>B. Correlation when Alice and Bob measure along different directions</h4>
      ${ctl('a', 'Angle between their measurement axes', 0, 180, 0)}
      <canvas class="lq-canvas" data-c="c"></canvas><p class="lq-note" data-r="txt2"></p>`;
    const rows = root.querySelectorAll('.lq-bar'), txt = root.querySelector('[data-r="txt"]'), pair = root.querySelector('[data-r="pair"]');
    let c = [0, 0, 0, 0];
    const probs = () => (root.querySelector('input[name="bs"]:checked').value === 'bell' ? [0.5, 0, 0, 0.5] : [0.25, 0.25, 0.25, 0.25]);
    const one = () => { let r = Math.random(), i = 0; const p = probs(); while (i < 3 && r >= p[i]) { r -= p[i]; i++; } return i; };
    function upd() {
      const n = c.reduce((a, b) => a + b, 0);
      rows.forEach((r, i) => setBar(r, n ? c[i] / n : 0, `${c[i]} · ${n ? pct(c[i] / n) : '–'}`));
      txt.textContent = n ? `${n} measurements: both qubits agreed ${pct((c[0] + c[3]) / n)} of the time. ${probs()[1] === 0 ? 'The entangled pair NEVER disagrees, yet each qubit alone looks like a fair coin.' : 'Independent qubits agree only about half of the time.'}` : 'Press Measure to see how the two qubits behave.';
    }
    root.addEventListener('click', (e) => {
      const b = e.target.closest('[data-n]'); if (!b) return;
      const n = Number(b.dataset.n);
      if (!n) { c = [0, 0, 0, 0]; pair.textContent = 'Last result: –'; } else { let last = 0; for (let i = 0; i < n; i++) { last = one(); c[last]++; } pair.innerHTML = `Last result: Alice <span class="lq-dot lq-dot--${labels[last][0]}">${labels[last][0]}</span> Bob <span class="lq-dot lq-dot--${labels[last][1]}">${labels[last][1]}</span>`; }
      upd();
    });
    root.querySelectorAll('input[name="bs"]').forEach((r) => r.addEventListener('change', () => { c = [0, 0, 0, 0]; pair.textContent = 'Last result: –'; upd(); }));
    // correlation plot
    const cc = canvas2d(root.querySelector('[data-c="c"]'), 720, 240), txt2 = root.querySelector('[data-r="txt2"]');
    const a = bind(root, 'a', () => plot());
    function plot() {
      const x0 = 56, x1 = 690, y0 = 20, y1 = 200, X = (d) => x0 + ((x1 - x0) * d) / 180, Y = (e) => y1 - ((y1 - y0) * (e + 1)) / 2;
      cc.clearRect(0, 0, 720, 240); cc.strokeStyle = '#c9d6f5'; cc.lineWidth = 1; cc.beginPath(); cc.moveTo(x0, y0); cc.lineTo(x0, y1); cc.moveTo(x0, Y(0)); cc.lineTo(x1, Y(0)); cc.stroke();
      cc.fillStyle = '#42527a'; cc.font = '600 11px Inter, system-ui, sans-serif'; cc.textAlign = 'center';
      [0, 45, 90, 135, 180].forEach((d) => cc.fillText(`${d}°`, X(d), y1 + 36));
      cc.textAlign = 'right'; [[1, '+1'], [0, '0'], [-1, '−1']].forEach(([e, t]) => cc.fillText(t, x0 - 8, Y(e) + 4));
      cc.setLineDash([6, 5]); cc.strokeStyle = '#94a3b8'; cc.lineWidth = 2; cc.beginPath(); cc.moveTo(X(0), Y(1)); cc.lineTo(X(180), Y(-1)); cc.stroke(); cc.setLineDash([]);
      cc.strokeStyle = '#2563eb'; cc.lineWidth = 3; cc.beginPath();
      for (let d = 0; d <= 180; d += 2) { const x = X(d), y = Y(Math.cos(d * DEG)); d ? cc.lineTo(x, y) : cc.moveTo(x, y); }
      cc.stroke();
      cc.textAlign = 'left'; cc.fillStyle = '#2563eb'; cc.fillText('Quantum: E = cos(angle)', X(105), Y(0.6)); cc.fillStyle = '#64748b'; cc.fillText('Straight line: a simple classical (hidden-variable) model', X(8), Y(-0.9));
      const e = Math.cos(a.value * DEG); cc.fillStyle = '#f59e0b'; cc.beginPath(); cc.arc(X(a.value), Y(e), 7, 0, Math.PI * 2); cc.fill();
      txt2.textContent = `Angle ${a.value}°: the results agree ${pct(Math.cos((a.value * DEG) / 2) ** 2)} of the time and the correlation is E = ${e.toFixed(2)}. The quantum curve bulges beyond the classical line, and the CHSH test uses exactly that gap (S = 2.83 instead of at most 2).`;
    }
    upd(); plot();
  },

  /* 7. no-cloning ----------------------------------------------------------------- */
  nocloning(root) {
    root.innerHTML = `<p>Input qubit: |ψ⟩ = cos(θ/2)|0⟩ + e<sup>iφ</sup> sin(θ/2)|1⟩. A CNOT with a fresh |0⟩ qubit tries to copy it.</p>${ctl('t', 'θ', 0, 180, 90)}${ctl('p', 'φ', 0, 360, 0)}
      <div class="lq-two"><div><h5>A perfect copy |ψ⟩|ψ⟩ would give</h5>${['00', '01', '10', '11'].map((l) => barRow(l)).join('')}</div>
      <div><h5>The CNOT "copier" actually gives</h5>${['00', '01', '10', '11'].map((l) => barRow(l, 'lq-bar--1')).join('')}</div></div>
      <div class="lq-meter"><span>Copy quality (fidelity)</span><div class="lq-bar__t"><div class="lq-bar__f lq-meter__f"></div></div><b data-r="fid"></b></div>
      <p class="lq-note" data-r="txt"></p>`;
    const rows = root.querySelectorAll('.lq-bar'), fid = root.querySelector('[data-r="fid"]'), fill = root.querySelector('.lq-meter__f'), txt = root.querySelector('[data-r="txt"]');
    function upd() {
      const c = Math.cos((t.value * DEG) / 2), s = Math.sin((t.value * DEG) / 2);
      const ideal = [c ** 4, c * c * s * s, c * c * s * s, s ** 4], got = [c * c, 0, 0, s * s];
      ideal.forEach((v, i) => setBar(rows[i], v, pct(v))); got.forEach((v, i) => setBar(rows[4 + i], v, pct(v)));
      const F = c ** 6 + s ** 6 + 2 * c ** 3 * s ** 3 * Math.cos(p.value * DEG);
      fill.style.width = `${F * 100}%`; fid.textContent = pct(F, 0);
      txt.textContent = F > 0.999 ? 'A basis state (|0⟩ or |1⟩): the copy is perfect. That is classical information.'
        : `The copier makes an entangled pair (the 01 and 10 outcomes never occur) instead of two independent copies. Only |0⟩ and |1⟩ are copied perfectly.`;
    }
    const t = bind(root, 't', upd), p = bind(root, 'p', upd);
    upd();
  },

  /* 9. scaling -------------------------------------------------------------------- */
  scaling(root) {
    root.innerHTML = `${ctl('n', 'Number of qubits n', 1, 80, 20, '')}
      <div class="lq-big" data-r="amp"></div><div class="lq-big lq-big--b" data-r="mem"></div>
      <div class="lq-bar"><span class="lq-bar__l">Memory</span><div class="lq-bar__t"><div class="lq-bar__f"></div></div><span class="lq-bar__v"></span></div>
      <p class="lq-note" data-r="txt"></p>`;
    const amp = root.querySelector('[data-r="amp"]'), mem = root.querySelector('[data-r="mem"]'), row = root.querySelector('.lq-bar'), txt = root.querySelector('[data-r="txt"]');
    const units = ['B', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];
    function upd(n) {
      const a = 2 ** n, bytes = a * 16;
      let u = 0, v = bytes; while (v >= 1000 && u < units.length - 1) { v /= 1000; u++; }
      amp.innerHTML = `2<sup>${n}</sup> amplitudes = <b>${n <= 50 ? a.toLocaleString('en-US') : a.toExponential(2).replace('e+', ' × 10^')}</b>`;
      mem.innerHTML = `Memory to store them: <b>${v.toFixed(v < 10 ? 2 : 1)} ${units[u]}</b>`;
      setBar(row, Math.log10(bytes) / 26, units[u]);
      txt.textContent = n <= 29 ? 'Fits in the memory of an ordinary laptop (16 GB).'
        : n <= 40 ? 'Needs a big server.' : n <= 50 ? 'Supercomputer scale: this is the limit of brute-force simulation.' : 'More memory than any computer on Earth has today, yet a quantum computer only needs n qubits.';
    }
    bind(root, 'n', upd, ''); upd(20);
  },
};

/* ---------- build the lessons ---------------------------------------------------- */
const TAGS = { idea: 'Idea', math: 'Maths', try: 'Try it', deep: 'Go deeper' };
const load = () => { try { return new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch { return new Set(); } };
const save = (s) => { try { localStorage.setItem(KEY, JSON.stringify([...s])); } catch { /* private mode */ } };
const done = load();

function progress() {
  $('lq-progress-text').textContent = `${done.size} of ${LESSONS.length} lessons understood`;
  $('lq-progress-fill').style.width = `${(done.size / LESSONS.length) * 100}%`;
  document.querySelectorAll('.lq-chip').forEach((c) => c.classList.toggle('is-done', done.has(c.dataset.id)));
  document.querySelectorAll('.lq-done').forEach((b) => {
    const d = done.has(b.dataset.id);
    b.textContent = d ? '✓ Understood' : 'Mark as understood';
    b.classList.toggle('btn--primary', d); b.classList.toggle('btn--ghost', !d);
  });
}

const CHEV = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
const lessonCards = () => [...document.querySelectorAll('#lessons .lq-lesson')];

function setLesson(el, open) {
  el.classList.toggle('is-open', open);
  el.querySelector('.qv-chev').setAttribute('aria-expanded', String(open));
  el.querySelector('.qv-body').inert = !open;
  if (open) setTimeout(fire, 480);                 // redraw the Bloch sphere once visible
}
function syncToolbar() {
  const all = lessonCards(), n = all.filter((l) => l.classList.contains('is-open')).length;
  $('lq-expand').classList.toggle('qv-on', all.length > 0 && n === all.length);
  $('lq-collapse').classList.toggle('qv-on', n === 0);
}
function openFromHash() {
  const id = decodeURIComponent(location.hash.slice(1));
  if (!id) return;
  const t = document.getElementById(id), l = t && t.closest('#lessons .lq-lesson');
  if (!l) return;
  setLesson(l, true); syncToolbar();
  setTimeout(() => l.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120);
}

function renderLessons() {
  $('lq-chapters').innerHTML = LESSONS.map((l, i) => `<a class="lq-chip" data-id="${l.id}" href="#${l.id}"><span>${i + 1}</span>${l.title.split(':')[0]}</a>`).join('');
  $('lessons').innerHTML = LESSONS.map((l, i) => `
    <article class="card lq-lesson" id="${l.id}">
      <header class="lq-lesson__head qv-head" data-lesson>
        <span class="card__num">${i + 1}</span>
        <div class="qv-head__t"><h2>${l.title}</h2><p class="lq-goal">Goal: ${l.goal}</p></div>
        <button type="button" class="qv-chev" aria-expanded="false" aria-controls="${l.id}-body" aria-label="Show or hide lesson ${i + 1}">${CHEV}</button>
      </header>
      <div class="qv-body" id="${l.id}-body" inert><div class="qv-body__inner">
        ${l.sections.map((s) => `
          <details class="lq-acc lq-acc--${s.k}">
            <summary><span class="lq-tag">${TAGS[s.k]}</span><span class="lq-acc__t">${s.title}</span></summary>
            <div class="lq-acc__body">${s.html || ''}${s.demo ? `<div class="lq-demo" data-demo="${s.demo}"></div>` : ''}</div>
          </details>`).join('')}
        <footer class="lq-lesson__foot"><button type="button" class="btn btn--ghost btn--small lq-done" data-id="${l.id}"></button>
          ${i < LESSONS.length - 1 ? `<a class="lq-next" href="#${LESSONS[i + 1].id}">Next lesson ↓</a>` : '<a class="lq-next" href="#quiz-card">Take the quiz ↓</a>'}</footer>
      </div></div>
    </article>`).join('');

  document.querySelectorAll('[data-demo]').forEach((el) => {
    try { DEMOS[el.dataset.demo](el); } catch (err) { console.error(err); el.innerHTML = `<p class="lq-note">This demo could not start: ${err.message}</p>`; }
  });

  $('lessons').addEventListener('click', (e) => {
    const head = e.target.closest('[data-lesson]');
    if (head && !e.target.closest('a')) {
      const l = head.closest('.lq-lesson');
      setLesson(l, !l.classList.contains('is-open')); syncToolbar();
      return;
    }
    const b = e.target.closest('.lq-done'); if (!b) return;
    done.has(b.dataset.id) ? done.delete(b.dataset.id) : done.add(b.dataset.id);
    save(done); progress();
  });

  // chips and "Next lesson" links open the lesson they point to
  document.addEventListener('click', (e) => {
    const a = e.target.closest('#lq-chapters a, .lq-next'); if (!a) return;
    const l = document.getElementById((a.getAttribute('href') || '').slice(1));
    if (l && l.classList.contains('lq-lesson')) { setLesson(l, true); syncToolbar(); }
  });
  window.addEventListener('hashchange', openFromHash);

  document.addEventListener('toggle', fire, true);       // redraw the sphere when a section opens
  $('lq-expand').addEventListener('click', () => {
    lessonCards().forEach((l) => setLesson(l, true));
    document.querySelectorAll('.lq-acc').forEach((d) => { d.open = true; });
    syncToolbar(); fire();
  });
  $('lq-collapse').addEventListener('click', () => {
    lessonCards().forEach((l) => setLesson(l, false));
    document.querySelectorAll('.lq-acc').forEach((d) => { d.open = false; });
    syncToolbar();
  });
  progress(); syncToolbar(); openFromHash();
}
/* ---------- quiz -------------------------------------------------------------------- */
const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
let level = null, qs = [], qi = 0, score = 0, locked = false;
const QUIZ_BEST_KEY = 'quantumverse-learn-quiz-best';
function loadQuizBest() {
  try { return JSON.parse(localStorage.getItem(QUIZ_BEST_KEY) || '{}'); }
  catch { return {}; }
}
function saveQuizBest(l, value) {
  const best = loadQuizBest();
  if (!Number.isFinite(best[l]) || value > best[l]) {
    best[l] = value;
    try { localStorage.setItem(QUIZ_BEST_KEY, JSON.stringify(best)); } catch { /* private mode */ }
  }
}

function quizMenu() {
  const best = loadQuizBest();
  $('quiz').innerHTML = `<div class="lq-levels">${Object.keys(QUIZ_BANK).map((l) =>
    `<button type="button" class="lq-level" data-l="${l}"><b>${l}</b><small>${l === 'Easy' ? 'Ideas and vocabulary' : l === 'Medium' ? 'Reading amplitudes and circuits' : 'Proofs, numbers and history'}${Number.isFinite(best[l]) ? ` · Best: ${best[l]}/${QUIZ_BANK[l].length}` : ''}</small></button>`).join('')}</div>`;
}
function startQuiz(l) {
  level = l; qi = 0; score = 0;
  qs = shuffle(QUIZ_BANK[l]).slice(0, 10).map(([q, o, a, w]) => { const idx = shuffle(o.map((_, i) => i)); return { q, o: idx.map((i) => o[i]), a: idx.indexOf(a), w }; });
  showQ();
}
function showQ() {
  locked = false; const q = qs[qi];
  $('quiz').innerHTML = `<div class="lq-qhead"><b>${level}</b><span>Question ${qi + 1} of ${qs.length}</span><span>Score ${score}</span></div>
    <div class="lq-progress"><div style="width:${(qi / qs.length) * 100}%"></div></div>
    <p class="lq-q">${q.q}</p><div class="lq-opts">${q.o.map((t, i) => `<button type="button" class="lq-opt" data-i="${i}">${t}</button>`).join('')}</div>
    <p class="lq-why" hidden></p><div class="lq-btns"><button type="button" class="btn btn--primary btn--small" id="lq-nextq" hidden>${qi === qs.length - 1 ? 'See result' : 'Next question →'}</button></div>`;
}
function endQuiz() {
  saveQuizBest(level, score);
  const best = loadQuizBest()[level];
  const msg = score >= 9 ? 'Excellent! You understand the core ideas.' : score >= 7 ? 'Good work. Review the lessons you missed.' : 'Keep going: re-read the lessons and try again.';
  $('quiz').innerHTML = `<div class="lq-result"><div class="lq-score">${score}<small>/ ${qs.length}</small></div><p><b>${level}</b>: ${msg}</p><p>Best score: ${best}/${qs.length}</p>
    <div class="lq-btns"><button type="button" class="btn btn--primary btn--small" data-again="1">Try ${level} again</button><button type="button" class="btn btn--outline btn--small" data-menu="1">Choose another level</button></div></div>`;
}
function setupQuiz() {
  quizMenu();
  $('quiz').addEventListener('click', (e) => {
    const t = e.target;
    const lv = t.closest('[data-l]'); if (lv) return startQuiz(lv.dataset.l);
    if (t.closest('[data-again]')) return startQuiz(level);
    if (t.closest('[data-menu]')) return quizMenu();
    if (t.closest('#lq-nextq')) { qi++; return qi >= qs.length ? endQuiz() : showQ(); }
    const opt = t.closest('.lq-opt');
    if (opt && !locked) {
      locked = true; const q = qs[qi], i = Number(opt.dataset.i);
      document.querySelectorAll('.lq-opt').forEach((b, k) => { b.disabled = true; if (k === q.a) b.classList.add('is-right'); });
      if (i === q.a) score++; else opt.classList.add('is-wrong');
      const why = document.querySelector('.lq-why'); why.hidden = false; why.innerHTML = `<b>${i === q.a ? '✓ Correct.' : '✗ Not quite.'}</b> ${q.w}`;
      $('lq-nextq').hidden = false;
    }
  });
}

/* ---------- start ------------------------------------------------------------------------- */
try { renderLessons(); setupQuiz(); }
catch (err) {
  console.error(err);
  $('lessons').innerHTML = `<div class="card"><b>The Learn page hit an error:</b> ${err.message}. Open the browser console (F12) for details.</div>`;
}