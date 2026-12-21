/** pe-exp1.js - new Experiment 1 (quick practical) for the Photoelectric Effect, white theme.
 *  Shown in the "Dive deeper" Experiment 1 tab and in the Photoelectric hub card. Self-contained.
 *  Values are illustrative simulation data, not real laboratory measurements. */
const CSS = `
.px1,.px1 *{box-sizing:border-box}
.px1{font-family:Inter,system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif;color:#0f1b3d;line-height:1.5;text-align:left;background:#fff;padding:4px 0 14px}
.px1 button{font:inherit;cursor:pointer;text-decoration:none}
.px1 h3,.px1 h4,.px1 p{margin:0}
.px1-hide{display:none!important}
#peh-v-exp1:has(.px1)>:not(.px1){display:none!important}
.px1-top{display:flex;flex-wrap:wrap;align-items:center;gap:10px 16px;margin-bottom:8px}
.px1-top h3{font-size:1.35rem;color:#0b1b4d}
.px1-back{display:inline-flex;align-items:center;gap:8px;padding:8px 16px;border-radius:999px;border:1.5px solid #c9d8ef;background:#fff;color:#1d4ed8;font-weight:700;font-size:.92rem;box-shadow:0 2px 6px rgba(30,64,175,.08);transition:background .18s,border-color .18s}
.px1-back:hover{background:#eff6ff;border-color:#2563eb}
.px1-lead{color:#4a5d82;margin-bottom:16px;max-width:70ch}
.px1-grid{display:grid;grid-template-columns:minmax(0,1fr) 330px;gap:16px;align-items:start}
.px1-stage,.px1-ctl,.px1-graphbox{background:#fff;border:1px solid #dbe5f5;border-radius:18px;box-shadow:0 6px 22px rgba(30,64,175,.07)}
.px1-stage{padding:12px}
.px1-cv{display:block;width:100%;height:310px;border-radius:12px;background:#f5f9ff}
.px1-status{margin-top:10px;padding:11px 14px;border-radius:12px;font-size:.95rem;border:1px solid #bfdbfe;background:#eff6ff;color:#1e3a8a}
.px1-status.is-no{border-color:#fcd34d;background:#fffbeb;color:#92400e}
.px1-status.is-ok{border-color:#6ee7b7;background:#ecfdf5;color:#065f46}
.px1-ctl{padding:16px;display:grid;gap:4px}
.px1-ctl h4{margin:10px 0 8px;font-size:.78rem;text-transform:uppercase;letter-spacing:.06em;color:#5a6b8c}
.px1-ctl h4:first-child{margin-top:0}
.px1-chips{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}
.px1-chip{display:flex;flex-direction:column;align-items:center;padding:8px 2px;border-radius:12px;border:1.5px solid #dbe5f5;background:#f6f9ff;color:#0f1b3d}
.px1-chip b{font-size:1rem}
.px1-chip span{font-size:.7rem;color:#5a6b8c}
.px1-chip:hover{border-color:#2563eb;background:#eef5ff}
.px1-chip.is-on{border-color:#2563eb;background:#e0efff;box-shadow:inset 0 0 0 1px #2563eb}
.px1-sl{margin-bottom:8px}
.px1-sl label{display:flex;justify-content:space-between;align-items:center;font-size:.9rem;color:#334e7a;margin-bottom:4px}
.px1-sl output{font-weight:700;color:#0f1b3d;display:inline-flex;align-items:center;gap:6px}
.px1-sw{width:14px;height:14px;border-radius:50%;border:1px solid rgba(0,0,0,.2)}
.px1-sl input[type=range]{width:100%;height:22px;margin:0;background:transparent;-webkit-appearance:none;appearance:none}
.px1-sl input[type=range]::-webkit-slider-runnable-track{height:6px;border-radius:999px;background:linear-gradient(90deg,#2563eb var(--p,50%),#dbe5f5 var(--p,50%))}
.px1-sl input[type=range]::-moz-range-track{height:6px;border-radius:999px;background:#dbe5f5}
.px1-sl input[type=range]::-moz-range-progress{height:6px;border-radius:999px;background:#2563eb}
.px1-sl input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:18px;height:18px;margin-top:-6px;border-radius:50%;background:#fff;border:3px solid #2563eb;box-shadow:0 1px 4px rgba(15,27,61,.3)}
.px1-sl input[type=range]::-moz-range-thumb{width:14px;height:14px;border-radius:50%;background:#fff;border:3px solid #2563eb}
.px1-sl input.px1-rainbow::-webkit-slider-runnable-track{background:linear-gradient(90deg,#7c3aed 0%,#8b5cf6 12%,#3b82f6 25%,#22d3ee 35%,#34d399 45%,#facc15 55%,#fb923c 68%,#ef4444 80%,#7f1d1d 100%)}
.px1-sl input.px1-rainbow::-moz-range-track{background:linear-gradient(90deg,#7c3aed,#3b82f6,#22d3ee,#34d399,#facc15,#fb923c,#ef4444,#7f1d1d)}
.px1-btns{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:4px}
.px1-btn{padding:9px 10px;border-radius:11px;border:1px solid #c9d8ef;background:#fff;color:#1e3a8a;font-weight:650;font-size:.85rem;box-shadow:0 2px 6px rgba(30,64,175,.06)}
.px1-btn:hover{background:#eff6ff;border-color:#2563eb}
.px1-btn--main{grid-column:1/-1;background:linear-gradient(135deg,#2563eb,#4f46e5);border-color:#2563eb;color:#fff;box-shadow:0 8px 20px rgba(37,99,235,.28)}
.px1-btn--main:hover{background:linear-gradient(135deg,#3b78f0,#5b54ea);color:#fff}
.px1-btn--main.is-off{background:#fff;color:#b45309;border-color:#f59e0b;box-shadow:none}
.px1-read{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin-top:16px}
.px1-read div{padding:10px 12px;border-radius:12px;background:#fff;border:1px solid #dbe5f5;border-left:3px solid #38bdf8;box-shadow:0 4px 12px rgba(30,64,175,.06)}
.px1-read span{display:block;font-size:.74rem;color:#5a6b8c}
.px1-read b{font-size:1rem;color:#0f1b3d}
.px1-graphbox{margin-top:16px;padding:14px}
.px1-graphbox h4{margin:0 0 8px;font-size:1rem;color:#0b1b4d}
.px1-graph{display:block;width:100%;height:250px;border-radius:12px;background:#f9fbff;border:1px solid #e3ebf8}
.px1-note{margin-top:8px;font-size:.85rem;color:#5a6b8c}
.px1-tips{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:16px}
.px1-tip{padding:12px 14px;border-radius:14px;background:#f3f8ff;border:1px solid #dbe5f5;font-size:.9rem;color:#334e7a}
.px1-tip b{display:block;color:#1d4ed8;margin-bottom:2px}
.px1-foot{margin-top:12px;font-size:.78rem;color:#7a89a8}
#dv-panel .dv-t[data-px-on]{background:linear-gradient(135deg,#2563eb,#4f46e5)!important;color:#fff!important;border-color:#2563eb!important}
@media(max-width:900px){.px1-grid{grid-template-columns:minmax(0,1fr)}.px1-tips{grid-template-columns:minmax(0,1fr)}}
@media(max-width:560px){.px1-cv{height:250px}.px1-chips{grid-template-columns:repeat(5,minmax(0,1fr))}}
@media(prefers-reduced-motion:reduce){.px1 *{transition:none!important}}
`;
if (!document.getElementById('px1-style')) {
  const st = document.createElement('style'); st.id = 'px1-style'; st.textContent = CSS; document.head.appendChild(st);
}

/* ---------- physics (exact SI constants) ---------- */
const H = 6.62607015e-34, Q = 1.602176634e-19, C = 299792458, HC = (H * C / Q) * 1e9;
const METALS = [['cesium', 'Cesium', 'Cs', 2.14], ['potassium', 'Potassium', 'K', 2.30], ['sodium', 'Sodium', 'Na', 2.75], ['zinc', 'Zinc', 'Zn', 4.33], ['copper', 'Copper', 'Cu', 4.65]];
const phiOf = (id) => METALS.find((m) => m[0] === id)[3];
function calc(s) {
  const phi = phiOf(s.metal), E = HC / s.nm, above = E >= phi * (1 - 1e-9), emits = s.on && above;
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

const TPL = () => `
<div class="px1-top"><button type="button" class="px1-back" data-px="back"><span aria-hidden="true">&larr;</span> Back to Concepts</button><h3>Experiment 1: Quick practical</h3></div>
<p class="px1-lead">Shine light on a metal plate and see whether electrons are released. Change the metal, the colour and brightness of the light, and the voltage.</p>
<div class="px1-grid">
  <div class="px1-stage"><canvas class="px1-cv" data-r="stage" role="img" aria-label="Light hits a metal plate and electrons travel to a collector"></canvas><p class="px1-status" data-r="status" role="status"></p></div>
  <aside class="px1-ctl" aria-label="Experiment controls">
    <h4>Metal plate</h4>
    <div class="px1-chips">${METALS.map((m) => `<button type="button" class="px1-chip" data-metal="${m[0]}" title="${m[1]}"><b>${m[2]}</b><span>${m[3].toFixed(2)} eV</span></button>`).join('')}</div>
    <h4>Light</h4>
    <div class="px1-sl"><label>Wavelength <output><i class="px1-sw" data-o="sw"></i><span data-o="nm"></span></output></label><input type="range" class="px1-rainbow" data-k="nm" min="200" max="800" step="5"></div>
    <div class="px1-sl"><label>Brightness <output data-o="inten"></output></label><input type="range" data-k="inten" min="0" max="100" step="1"></div>
    <h4>Voltage on the collector</h4>
    <div class="px1-sl"><label>Voltage <output data-o="volts"></output></label><input type="range" data-k="volts" min="-5" max="5" step="0.05"></div>
    <div class="px1-btns">
      <button type="button" class="px1-btn px1-btn--main" data-act="light">Light: ON</button>
      <button type="button" class="px1-btn" data-preset="below">No emission</button>
      <button type="button" class="px1-btn" data-preset="above">Emission</button>
      <button type="button" class="px1-btn" data-preset="uv">UV on zinc</button>
      <button type="button" class="px1-btn" data-preset="stop">Stopping voltage</button>
    </div>
  </aside>
</div>
<div class="px1-read">
  <div><span>Wavelength</span><b data-r="nm"></b></div><div><span>Frequency</span><b data-r="f"></b></div>
  <div><span>Photon energy hf</span><b data-r="E"></b></div><div><span>Work function &phi;</span><b data-r="phi"></b></div>
  <div><span>Max kinetic energy</span><b data-r="k"></b></div><div><span>Stopping potential</span><b data-r="vs"></b></div>
  <div><span>Photocurrent</span><b data-r="i"></b></div>
</div>
<div class="px1-graphbox"><h4>Current against voltage</h4><canvas class="px1-graph" data-r="graph" role="img" aria-label="Photocurrent against collector voltage"></canvas>
  <p class="px1-note">The dot is your present voltage. The dashed line marks the stopping potential, where the current reaches zero.</p></div>
<div class="px1-tips">
  <div class="px1-tip"><b>Try this 1</b>Use Cesium at 650 nm and raise the brightness. Nothing is emitted, because each photon is too weak.</div>
  <div class="px1-tip"><b>Try this 2</b>Use 400 nm and raise the brightness. The current grows, but the maximum energy stays the same.</div>
  <div class="px1-tip"><b>Try this 3</b>Make the voltage negative until the current drops to zero. That voltage is the stopping potential.</div>
</div>
<p class="px1-foot">Illustrative simulation data, not real laboratory measurements. Kmax = hf &minus; &phi;.</p>`;

function make(host, onBack) {
  host.innerHTML = TPL();
  const s = { metal: 'cesium', nm: 400, inten: 60, volts: 0, on: true };
  const q = (x) => host.querySelector(x), qa = (x) => [...host.querySelectorAll(x)];
  const cv = q('[data-r=stage]'), gv = q('[data-r=graph]'), cx = cv.getContext('2d'), gx = gv.getContext('2d');
  let photons = [], elec = [], acc = 0, raf = 0, last = performance.now(), alive = true, gdirty = true, G = null;

  const fit = (c) => {
    const r = c.getBoundingClientRect(); if (!r.width || !r.height) return null;
    const d = Math.min(window.devicePixelRatio || 1, 2), w = Math.round(r.width * d), h = Math.round(r.height * d);
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    return { W: r.width, H: r.height, d };
  };
  const geo = (W, H) => ({ W, H, sx: W * 0.09, px: W * 0.40, cx: W * 0.82, yc: H * 0.44, ph: H * 0.56 });

  function ui() {
    const c = calc(s), fmt = (v, n = 2) => v.toFixed(n);
    const I = c.emits ? s.inten * frac(c.kmax, s.volts) : 0;
    const set = (k, v) => { const e = q(`[data-r=${k}]`); if (e) e.textContent = v; };
    set('nm', `${s.nm} nm`); set('f', `${fmt(c.f)} \u00D7 10\u00B9\u2074 Hz`); set('E', `${fmt(c.E)} eV`); set('phi', `${fmt(c.phi)} eV`);
    set('k', c.emits ? `${fmt(c.kmax)} eV` : '0 eV'); set('vs', c.emits ? `${fmt(c.kmax)} V` : '\u2013'); set('i', c.emits ? `${fmt(I, 1)} units` : '0 units');
    qa('[data-o=nm]').forEach((e) => { e.textContent = `${s.nm} nm`; });
    const sw = q('[data-o=sw]'); if (sw) sw.style.background = colour(s.nm);
    q('[data-o=inten]').textContent = `${s.inten}%`;
    q('[data-o=volts]').textContent = `${s.volts > 0 ? '+' : s.volts < 0 ? '\u2212' : ''}${Math.abs(s.volts).toFixed(2)} V`;
    qa('[data-k]').forEach((e) => { e.value = s[e.dataset.k]; e.style.setProperty('--p', `${((e.value - e.min) / (e.max - e.min)) * 100}%`); });
    qa('[data-metal]').forEach((b) => b.classList.toggle('is-on', b.dataset.metal === s.metal));
    const lb = q('[data-act=light]'); lb.textContent = `Light: ${s.on ? 'ON' : 'OFF'}`; lb.classList.toggle('is-off', !s.on);
    const st = q('[data-r=status]'); let msg, cls = '';
    if (!s.on) msg = 'The light is off, so no electrons are released.';
    else if (!c.above) { msg = `Each photon carries ${fmt(c.E)} eV, which is less than the work function ${fmt(c.phi)} eV. No electrons are released, however bright the light. The threshold wavelength is ${fmt(c.lam0, 0)} nm.`; cls = 'is-no'; }
    else if (s.inten === 0) msg = 'The brightness is zero, so no photons arrive.';
    else {
      msg = `Each photon carries ${fmt(c.E)} eV. ${fmt(c.phi)} eV frees an electron and the other ${fmt(c.kmax)} eV is its maximum kinetic energy.`;
      if (s.volts < 0) msg += I <= 0.05 ? ' The reverse voltage now stops every electron, so the current is zero.' : ` The reverse voltage turns back the slower electrons, and the stopping potential is ${fmt(c.kmax)} V.`;
      cls = 'is-ok';
    }
    st.textContent = msg; st.className = `px1-status ${cls}`;
    gdirty = true;
  }

  function step(dt) {
    if (!G) return;
    const c = calc(s), g = G;
    if (s.on && s.inten > 0) {
      acc += (0.5 + s.inten * 0.17) * dt;
      while (acc >= 1) { acc -= 1; if (photons.length < 80) photons.push({ x: g.sx + 34, y: g.yc + (Math.random() - 0.5) * g.ph * 0.8 }); }
    } else acc = 0;
    const pv = g.W * 0.34, x0 = g.px + 7, x1 = g.cx - 5;
    photons = photons.filter((p) => {
      p.x += pv * dt;
      if (p.x >= g.px - 3) { if (c.emits && Math.random() < 0.95 && elec.length < 160) elec.push({ x: x0, y: p.y, k0: sampleKE(c.kmax), dir: 1, vy: (Math.random() - 0.5) * 14 }); return false; }
      return true;
    });
    elec = elec.filter((e) => {
      const sf = Math.min(1, Math.max(0, (e.x - x0) / (x1 - x0))), K = e.k0 + s.volts * sf;
      if (e.dir > 0 && K < 0) e.dir = -1;
      const sp = g.W * 0.16 * Math.sqrt(Math.max(K, 0) + 0.08);
      e.x += e.dir * sp * dt; e.y += e.vy * dt * (e.dir > 0 ? 1 : 0.3);
      if (e.dir > 0 && e.x >= x1) return false;
      if (e.dir < 0 && e.x <= x0) return false;
      return true;
    });
  }

  function drawStage() {
    const f = fit(cv); if (!f) { G = null; return; }
    const g = G = geo(f.W, f.H), c = calc(s);
    cx.setTransform(f.d, 0, 0, f.d, 0, 0); cx.clearRect(0, 0, g.W, g.H);
    cx.font = '600 12px system-ui,sans-serif'; cx.textAlign = 'center';
    const top = g.yc - g.ph / 2, bot = g.yc + g.ph / 2;
    // source
    cx.fillStyle = s.on ? '#fde68a' : '#e5e7eb'; cx.strokeStyle = '#94a3b8'; cx.lineWidth = 1.5;
    cx.beginPath(); cx.roundRect(g.sx - 22, g.yc - 26, 44, 52, 10); cx.fill(); cx.stroke();
    cx.fillStyle = s.on ? colour(s.nm) : '#9ca3af'; cx.beginPath(); cx.arc(g.sx + 14, g.yc, 7, 0, 6.2832); cx.fill();
    cx.fillStyle = '#334e7a'; cx.fillText('Light', g.sx, g.yc + 46);
    // plates
    cx.fillStyle = '#94a3b8'; cx.fillRect(g.px - 5, top, 10, g.ph); cx.fillStyle = '#60a5fa'; cx.fillRect(g.cx - 5, top, 10, g.ph);
    cx.fillStyle = '#334e7a'; cx.fillText(`Metal (${METALS.find((m) => m[0] === s.metal)[2]})`, g.px, bot + 18); cx.fillText('Collector', g.cx, bot + 18);
    // circuit
    const wy = g.H - 18; cx.strokeStyle = '#64748b'; cx.lineWidth = 1.6;
    cx.beginPath(); cx.moveTo(g.px, bot + 24); cx.lineTo(g.px, wy); cx.lineTo(g.W * 0.5 - 38, wy); cx.moveTo(g.W * 0.5 + 38, wy); cx.lineTo(g.cx, wy); cx.lineTo(g.cx, bot + 24); cx.stroke();
    cx.fillStyle = '#fff'; cx.strokeStyle = '#2563eb'; cx.beginPath(); cx.roundRect(g.W * 0.5 - 38, wy - 11, 76, 22, 6); cx.fill(); cx.stroke();
    cx.fillStyle = '#1d4ed8'; cx.fillText(`${s.volts > 0 ? '+' : s.volts < 0 ? '\u2212' : ''}${Math.abs(s.volts).toFixed(2)} V`, g.W * 0.5, wy + 4);
    // photons and electrons
    const pc = colour(s.nm);
    photons.forEach((p) => { cx.fillStyle = pc; cx.globalAlpha = 0.35; cx.beginPath(); cx.arc(p.x, p.y, 7, 0, 6.2832); cx.fill(); cx.globalAlpha = 1; cx.beginPath(); cx.arc(p.x, p.y, 3.2, 0, 6.2832); cx.fill(); });
    cx.fillStyle = '#2563eb';
    elec.forEach((e) => { cx.beginPath(); cx.arc(e.x, e.y, 3.6, 0, 6.2832); cx.fill(); });
    if (!c.above && s.on) { cx.fillStyle = '#b45309'; cx.fillText('Photon energy too low: no electrons', g.W * 0.5, 18); }
  }

  function drawGraph() {
    const f = fit(gv); if (!f) return; gdirty = false;
    const { W, H } = f, c = calc(s); gx.setTransform(f.d, 0, 0, f.d, 0, 0); gx.clearRect(0, 0, W, H);
    const L = 46, R = 16, T = 14, B = 38, pw = W - L - R, ph = H - T - B, X = (v) => L + ((v + 5) / 10) * pw, Y = (i) => T + ph - (i / 100) * ph;
    gx.font = '11px system-ui,sans-serif'; gx.lineWidth = 1; gx.fillStyle = '#5a6b8c'; gx.strokeStyle = '#e3ebf8'; gx.textAlign = 'center';
    for (let v = -5; v <= 5; v++) { gx.beginPath(); gx.moveTo(X(v) + 0.5, T); gx.lineTo(X(v) + 0.5, T + ph); gx.stroke(); gx.fillText(String(v), X(v), T + ph + 15); }
    gx.textAlign = 'right';
    for (let i = 0; i <= 100; i += 25) { gx.beginPath(); gx.moveTo(L, Y(i) + 0.5); gx.lineTo(L + pw, Y(i) + 0.5); gx.stroke(); gx.fillText(String(i), L - 6, Y(i) + 4); }
    gx.strokeStyle = '#94a3b8'; gx.beginPath(); gx.moveTo(X(0) + 0.5, T); gx.lineTo(X(0) + 0.5, T + ph); gx.moveTo(L, Y(0) + 0.5); gx.lineTo(L + pw, Y(0) + 0.5); gx.stroke();
    gx.fillStyle = '#334e7a'; gx.textAlign = 'center'; gx.fillText('Voltage (V)', L + pw / 2, H - 6);
    gx.save(); gx.translate(12, T + ph / 2); gx.rotate(-Math.PI / 2); gx.fillText('Current (relative units)', 0, 0); gx.restore();
    const val = (v) => (c.emits ? s.inten * frac(c.kmax, v) : 0);
    gx.beginPath(); gx.moveTo(X(-5), Y(0));
    for (let i = 0; i <= 200; i++) { const v = -5 + (10 * i) / 200; gx.lineTo(X(v), Y(val(v))); }
    gx.lineTo(X(5), Y(0)); gx.closePath(); gx.fillStyle = 'rgba(37,99,235,.10)'; gx.fill();
    gx.beginPath(); for (let i = 0; i <= 200; i++) { const v = -5 + (10 * i) / 200; if (i) gx.lineTo(X(v), Y(val(v))); else gx.moveTo(X(v), Y(val(v))); }
    gx.strokeStyle = '#2563eb'; gx.lineWidth = 2.4; gx.stroke();
    if (c.emits && c.kmax > 0 && c.kmax <= 5) {
      gx.setLineDash([5, 4]); gx.strokeStyle = '#dc2626'; gx.lineWidth = 1.4; gx.beginPath(); gx.moveTo(X(-c.kmax), T); gx.lineTo(X(-c.kmax), T + ph); gx.stroke(); gx.setLineDash([]);
      gx.fillStyle = '#b91c1c'; gx.textAlign = 'left'; gx.fillText(`\u2212Vs = \u2212${c.kmax.toFixed(2)} V`, Math.min(X(-c.kmax) + 6, L + pw - 90), T + 12);
    }
    if (!c.emits) { gx.fillStyle = '#b45309'; gx.textAlign = 'center'; gx.fillText(s.on ? 'No emission, so no current' : 'Light is off', L + pw / 2, T + ph / 2 - 8); }
    gx.fillStyle = '#fff'; gx.strokeStyle = '#2563eb'; gx.lineWidth = 3; gx.beginPath(); gx.arc(X(s.volts), Y(val(s.volts)), 6, 0, 6.2832); gx.fill(); gx.stroke();
  }

  function frame(now) {
    if (!alive || !host.isConnected) { alive = false; return; }
    raf = requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.05); last = now;
    if (!host.offsetParent) return;
    drawStage(); step(dt);
    if (gdirty) drawGraph();
  }

  host.addEventListener('click', (e) => {
    const t = e.target.closest('button'); if (!t || !host.contains(t)) return;
    if (t.dataset.px === 'back') return onBack && onBack();
    if (t.dataset.metal) { s.metal = t.dataset.metal; photons = []; elec = []; return ui(); }
    if (t.dataset.act === 'light') { s.on = !s.on; return ui(); }
    if (t.dataset.preset) {
      const p = t.dataset.preset;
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
  ui(); raf = requestAnimationFrame(frame);
  return { destroy() { alive = false; cancelAnimationFrame(raf); ro.disconnect(); } };
}

/* ---------- 1) the Photoelectric hub card on the Experiments page ---------- */
let hubInst = null;
function mountHub() {
  const box = document.getElementById('peh-v-exp1');
  if (!box || box.querySelector('.px1')) return;
  const host = document.createElement('section'); host.className = 'px1';
  box.appendChild(host);
  hubInst = make(host, () => { const b = document.querySelector('[data-peh="concepts"]'); if (b) b.click(); });
}

/* ---------- 2) the Experiment 1 tab inside "Dive deeper" ---------- */
let deep = null, hidden = [];
const panel = () => document.getElementById('dv-panel');
const tabs = () => { const p = panel(); return p ? [...p.querySelectorAll('.dv-t')] : []; };
function markTab(on) {
  const ts = tabs(), me = ts.find((t) => t.dataset.v === 'exp1'); if (!me) return;
  ts.forEach((t) => t.removeAttribute('data-px-on'));
  if (!on) return;
  const count = {}; ts.forEach((t) => [...t.classList].forEach((c) => { count[c] = (count[c] || 0) + 1; }));
  ts.forEach((t) => { if (t !== me) [...t.classList].forEach((c) => { if (count[c] === 1) t.classList.remove(c); }); t.setAttribute('aria-selected', String(t === me)); });
  me.setAttribute('data-px-on', '1');
}
function mountDeep() {
  const p = panel(), ts = tabs(); if (!p || !ts.length || (deep && deep.host.isConnected)) return;
  const bar = ts[0].parentElement; let top = bar;
  while (top.parentElement && top.parentElement !== p) top = top.parentElement;
  const host = document.createElement('section'); host.className = 'px1 px1--deep';
  top.after(host);
  for (let n = bar; n && n !== p; n = n.parentElement) {
    for (let sib = n.nextElementSibling; sib; sib = sib.nextElementSibling) if (sib !== host) { sib.classList.add('px1-hide'); hidden.push(sib); }
  }
  const inst = make(host, () => { const c = tabs().find((t) => t.dataset.v === 'concepts') || tabs()[0]; if (c) c.click(); p.scrollTop = 0; });
  deep = { host, inst };
  markTab(true); p.scrollTop = 0;
}
function unmountDeep() {
  if (!deep) return;
  hidden.forEach((e) => e.classList.remove('px1-hide')); hidden = [];
  deep.inst.destroy(); deep.host.remove(); deep = null; markTab(false);
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('#dv-panel .dv-t, #dv-panel [data-go]'); if (!b) return;
  const v = b.dataset.v || b.dataset.go;
  setTimeout(() => (v === 'exp1' ? mountDeep() : unmountDeep()), 0);
});
new MutationObserver(() => {
  mountHub();
  const p = panel(); if (deep && (!p || p.hidden)) unmountDeep();
}).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
mountHub();