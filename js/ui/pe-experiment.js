/** pe-experiment.js - Experiment library + Photoelectric Effect, added to the Experiments page. */
import { IMAX, METALS, METAL_COLOR, calc, freqFromNm, wlColor, band } from '../data/pe-physics.js';

const $ = (s, r = document) => r.querySelector(s);
const main = $('main'), head = $('.page-head');
if (main && head) init();

function init() {
  /* ---------- library ---------- */
  const hub = document.createElement('section');
  hub.id = 'exp-hub'; hub.className = 'pex';
  hub.innerHTML = `<div class="pex-cards" id="pex-cards">
    <article class="pex-card"><div class="pex-ico" aria-hidden="true">☀️</div><h3>Photoelectric Effect</h3>
      <p>Discover how light releases electrons from a metal surface.</p>
      <div class="pex-meta"><span>Beginner</span><span>5–10 min</span><span>Concept + lab</span></div>
      <button type="button" class="btn btn--primary" id="pex-open">Open experiment →</button></article>
    <article class="pex-card pex-card--alt"><div class="pex-ico" aria-hidden="true">🎯</div><h3>Bloch Sphere Challenges</h3>
      <p>Steer a qubit to a target state using as few gates as you can.</p>
      <div class="pex-meta"><span>9 challenges</span><span>Beginner to Advanced</span></div>
      <button type="button" class="btn btn--outline" id="pex-goto">Go to challenges ↓</button></article>
  </div><div id="pex-stage" hidden></div>`;
  head.after(hub);

  /* ---------- state ---------- */
  const DEF = { metal: 'Sodium', f: 4.5e14, I: 60, V: 0, on: true };
  const S = { ...DEF };
  let D = null, built = false, opened = false;
  const T = [{ done: false, why: '' }, { done: false, why: '' }, { done: false, why: '' }];
  let base = null, arrived = 0;
  const derive = () => (D = calc({ metal: S.metal, f: S.f, I: S.on ? S.I : 0, V: S.V }));
  const f14 = (f) => `${(f / 1e14).toFixed(2)} ×10¹⁴ Hz`;

  /* ---------- open / close ---------- */
  const others = () => [...main.children].filter((el) => el !== head && el !== hub);
  function openExp() {
    opened = true;
    if (!built) build();
    others().forEach((el) => { el.dataset.pexD = el.style.display; el.style.display = 'none'; });
    $('#pex-cards').style.display = 'none'; $('#pex-stage').hidden = false;
    refresh(); startLoop(); hub.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function closeExp() {
    opened = false; stopLoop();
    others().forEach((el) => { el.style.display = el.dataset.pexD || ''; });
    $('#pex-cards').style.display = ''; $('#pex-stage').hidden = true;
    hub.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  $('#pex-open').addEventListener('click', openExp);
  $('#pex-goto').addEventListener('click', () => { const t = others()[0]; if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); });

  /* ---------- markup ---------- */
  const sl = (id, label, min, max, step) => `<label class="pex-sl"><span>${label}</span><output id="o-${id}"></output><input type="range" id="c-${id}" min="${min}" max="${max}" step="${step}"></label>`;
  const TILES = [['eph', 'Photon energy hf'], ['phi', 'Work function φ'], ['f0', 'Threshold f₀'], ['k', 'Max kinetic energy'], ['vs', 'Stopping potential'], ['cur', 'Photocurrent']];
  const TASKS = [
    ['Make electrons appear', 'The light starts too weak. Change the colour (frequency) until electrons leave the metal.'],
    ['Brighter light, same colour', 'With electrons flowing, raise the Intensity by about 30 %. Watch the current and the electron energy.'],
    ['Stop the electrons', 'Drag the voltage negative until the current drops to zero. That voltage is the stopping potential.'],
  ];

  function build() {
    built = true;
    $('#pex-stage').innerHTML = `
    <div class="pex">
    <div class="pex-top"><div><h2>Photoelectric Effect</h2><div class="pex-meta"><span>Beginner</span><span>5–10 min</span></div></div>
      <button type="button" class="btn btn--outline btn--small" id="pex-close">← All experiments</button></div>

    <section class="pex-sec"><h3><i>1</i> Understand the idea</h3>
      <div class="pex-def"><b>The photoelectric effect</b> is the release of electrons from a metal surface when light of high enough frequency shines on it. Light behaves like a stream of tiny packets of energy called <b>photons</b>. One photon can free one electron, but only if it carries enough energy.</div>
      <div class="pex-formulas">
        <div class="pex-f"><small>1 · Photon energy</small><span class="eq">E = hf</span><p>Each photon's energy depends on its frequency <i>f</i> (its colour). <i>h</i> is Planck's constant, 6.63×10⁻³⁴ J·s.</p></div>
        <div class="pex-f"><small>2 · Threshold frequency</small><span class="eq">f₀ = φ / h</span><p>The work function <i>φ</i> is the energy an electron needs to escape the metal. Below <i>f₀</i>, no electrons come out.</p></div>
        <div class="pex-f"><small>3 · Einstein's equation</small><span class="eq">K<sub>max</sub> = hf − φ</span><p>The photon pays <i>φ</i> to free the electron. Whatever is left becomes its kinetic energy.</p></div>
        <div class="pex-f"><small>4 · Stopping potential</small><span class="eq">eV<sub>s</sub> = K<sub>max</sub></span><p>A reverse voltage <i>V<sub>s</sub></i> that just stops even the fastest electrons from reaching the collector.</p></div>
      </div>
      <div class="pex-two">
        <div class="pex-k pex-k--a"><b>Frequency (colour) → energy of each electron</b><p>Higher frequency means more energy per photon, so faster electrons. Below <i>f₀</i> nothing happens, however bright the light.</p></div>
        <div class="pex-k pex-k--b"><b>Intensity (brightness) → number of electrons</b><p>Brighter light sends more photons per second, so more electrons and a bigger current. Their speed stays the same.</p></div>
      </div>
      <p class="pex-hist">Why it mattered: classical wave theory predicted that bright enough light of any colour should free electrons. Experiments showed otherwise. Einstein explained it with photons in 1905 and won the 1921 Nobel Prize in Physics for it.</p>
    </section>

    <section class="pex-sec"><h3><i>2</i> See it happen</h3>
      <div class="pex-labwrap">
        <div class="pex-lab">
          <div class="pex-view"><canvas id="pex-cv" aria-label="Photoelectric effect animation"></canvas>
            <div class="pex-status" id="pex-status" aria-live="polite"></div>
            <div class="pex-legend"><span><i style="background:#fff"></i>Photon</span><span><i style="background:#22d3ee"></i>Electron</span><span>Values are illustrative, not real measurements.</span></div></div>
          <div class="pex-ctrl">
            <button type="button" class="pex-sw on" id="c-on">💡 Light ON</button>
            <h4>Light</h4>
            ${sl('f', 'Frequency', 3, 18, 0.05)}
            <div class="pex-row" id="presets">${[['Red', 700], ['Green', 530], ['Blue', 450], ['UV', 250]].map(([n, nm]) => `<button type="button" class="pex-chip" data-nm="${nm}">${n}</button>`).join('')}</div>
            ${sl('I', 'Intensity', 0, 100, 1)}
            <h4>Metal</h4><div class="pex-row" id="metals">${Object.keys(METALS).map((m) => `<button type="button" class="pex-chip" data-m="${m}">${m}</button>`).join('')}</div>
            <h4>Voltage</h4>${sl('V', 'Applied voltage', -7, 7, 0.05)}
            <p class="pex-note" id="v-note"></p>
            <button type="button" class="pex-chip pex-reset" id="c-reset">↺ Reset</button>
          </div>
        </div>
        <div class="pex-read">
          <div><div class="pex-tiles">${TILES.map(([id, l]) => `<div class="pex-tile" id="t-${id}"><small>${l}</small><b>–</b></div>`).join('')}</div>
            <div class="pex-box" style="margin-top:10px"><h4>Where does the photon's energy go?</h4>
              <div class="pex-etrack"><div class="pex-efill" id="ef"><i class="phi" id="ef-phi"></i><i class="k" id="ef-k"></i></div><div class="pex-emark" id="ef-mark"><span>φ</span></div></div>
              <div class="pex-leg"><span><b class="phi"></b>Pays the work function φ</span><span><b class="k"></b>Left over: K<sub>max</sub></span></div></div></div>
          <div class="pex-box"><h4>Max kinetic energy vs frequency</h4><canvas id="pex-g"></canvas><p class="pex-note">The dashed line marks the threshold f₀. The dot is you.</p></div>
        </div>
      </div>
    </section>

    <section class="pex-sec"><h3><i>3</i> Try it yourself</h3>
      <ol class="pex-tasks" id="pex-tasks">${TASKS.map(([t, g], i) => `<li class="pex-task" id="task-${i}"><span class="pex-chk">${i + 1}</span><div><b>${t}</b><p>${g}</p><p class="pex-why" hidden></p></div></li>`).join('')}</ol>
      <div id="pex-win"></div>
    </section></div>`;

    bind();
    initCanvas();
  }

  /* ---------- UI ---------- */
  function tile(id, html, hot) { const t = $('#t-' + id); t.querySelector('b').innerHTML = html; t.classList.toggle('hot', !!hot); }
  function status() {
    const d = D;
    if (!S.on) return 'The light is <b>off</b>. Switch it on to send photons to the metal.';
    if (d.Eph < d.phi) return `Each photon has only <b>${d.Eph.toFixed(2)} eV</b>, less than the <b>${d.phi.toFixed(2)} eV</b> that ${S.metal} needs. <b>No electrons</b> escape, even if you make the light brighter. Try a higher frequency.`;
    if (S.V < 0 && d.cur === 0) return `<b>Stopping potential reached.</b> The reverse voltage pushes every electron back, even the fastest one (K<sub>max</sub> = ${d.K.toFixed(2)} eV).`;
    return `Photon ${d.Eph.toFixed(2)} eV − work function ${d.phi.toFixed(2)} eV = <b>${d.K.toFixed(2)} eV</b> of motion for the fastest electron. Photocurrent: <b>${d.cur.toFixed(2)} µA</b>.`;
  }
  function plotG() {
    const cv = $('#pex-g'); if (!cv) return;
    const dpr = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth || 300, h = cv.clientHeight || 180;
    if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
    const L = 40, R = 8, Tp = 8, B = 26, x0 = 3, x1 = 18, y0 = 0, y1 = 6, phi = METALS[S.metal];
    const X = (x) => L + ((x - x0) / (x1 - x0)) * (w - L - R), Y = (y) => h - B - ((y - y0) / (y1 - y0)) * (h - Tp - B);
    g.font = '600 11px Inter, system-ui, sans-serif'; g.fillStyle = '#93a8cf'; g.strokeStyle = 'rgba(120,170,255,.2)'; g.lineWidth = 1;
    for (let k = 0; k <= 3; k++) { const y = (y1 * k) / 3; g.beginPath(); g.moveTo(L, Y(y)); g.lineTo(w - R, Y(y)); g.stroke(); g.textAlign = 'right'; g.fillText(y.toFixed(0), L - 6, Y(y) + 4); }
    [3, 8, 13, 18].forEach((x) => { g.textAlign = 'center'; g.fillText(x, X(x), h - 10); });
    g.textAlign = 'right'; g.fillText('f (×10¹⁴ Hz)', w - R, h - 0); g.save(); g.translate(10, Tp + 4); g.rotate(-Math.PI / 2); g.fillText('Kmax (eV)', 0, 0); g.restore();
    const kf = (x) => Math.max(0, 4.135667696e-15 * x * 1e14 - phi), f0 = D.f0 / 1e14;
    g.setLineDash([5, 4]); g.strokeStyle = 'rgba(245,158,11,.85)'; g.beginPath(); g.moveTo(X(f0), Tp); g.lineTo(X(f0), h - B); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#f59e0b'; g.textAlign = 'left'; g.fillText('f₀', X(f0) + 4, Tp + 12);
    g.strokeStyle = '#22d3ee'; g.lineWidth = 2.5; g.beginPath();
    for (let k = 0; k <= 100; k++) { const x = x0 + ((x1 - x0) * k) / 100, y = Math.min(y1, kf(x)); k ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)); }
    g.stroke(); g.fillStyle = '#fbbf24'; g.beginPath(); g.arc(X(S.f / 1e14), Y(Math.min(y1, D.K)), 6, 0, 7); g.fill();
  }
  function refresh() {
    if (!built) return;
    const d = derive();
    $('#o-f').textContent = `${f14(S.f)} · ${d.lambda.toFixed(0)} nm · ${band(d.lambda)}${d.lambda < 380 ? ' (invisible)' : ''}`;
    $('#o-I').textContent = `${S.I} %`; $('#o-V').textContent = `${S.V > 0 ? '+' : ''}${S.V.toFixed(2)} V`;
    $('#c-f').value = S.f / 1e14; $('#c-I').value = S.I; $('#c-V').value = S.V;
    const on = $('#c-on'); on.classList.toggle('on', S.on); on.textContent = S.on ? '💡 Light ON' : '🌑 Light OFF';
    document.querySelectorAll('#metals button').forEach((b) => b.classList.toggle('on', b.dataset.m === S.metal));
    $('#v-note').textContent = S.V > 0 ? 'Positive: pulls electrons toward the collector.' : S.V < 0 ? `Negative: pushes electrons back.${d.K > 0 ? ` Stopping potential here: −${d.Vs.toFixed(2)} V.` : ''}` : 'No voltage between the plates.';
    tile('eph', `${d.Eph.toFixed(2)} eV`, d.Eph > d.phi); tile('phi', `${d.phi.toFixed(2)} eV`); tile('f0', f14(d.f0));
    tile('k', `${d.K.toFixed(2)} eV`, d.K > 0); tile('vs', `${d.Vs.toFixed(2)} V`); tile('cur', `${d.cur.toFixed(2)} µA`, d.cur > 0);
    const sc = 8, tot = Math.min(d.Eph, sc), used = Math.min(d.phi, d.Eph);
    $('#ef').style.width = `${(tot / sc) * 100}%`; $('#ef').style.background = d.Eph > 0 ? '' : 'none';
    $('#ef-phi').style.flexBasis = `${(used / d.Eph) * 100}%`; $('#ef-k').style.flexBasis = `${(d.K / d.Eph) * 100}%`;
    $('#ef-mark').style.left = `${Math.min(100, (d.phi / sc) * 100)}%`;
    $('#pex-status').innerHTML = status();
    plotG(); checkTasks();
  }

  /* ---------- tasks ---------- */
  function finish(i, why) { if (T[i].done) return; T[i].done = true; T[i].why = why; }
  function checkTasks() {
    const d = D;
    if (S.on && d.emits) {
      finish(0, `Electrons appeared once each photon's energy (${d.Eph.toFixed(2)} eV) passed the work function (${d.phi.toFixed(2)} eV). For ${S.metal} the threshold is f₀ = φ/h = ${f14(d.f0)}.`);
      if (!base || base.f !== S.f || base.metal !== S.metal) base = { f: S.f, metal: S.metal, I: S.I, cur: d.Is };
      else if (S.I - base.I >= 30) finish(1, `The current rose from ${base.cur.toFixed(1)} to ${d.Is.toFixed(1)} µA, but K<sub>max</sub> stayed ${d.K.toFixed(2)} eV. Intensity changes how many electrons leave, not how energetic they are.`);
    } else base = null;
    if (S.on && d.emits && S.V < 0 && d.cur === 0) finish(2, `The current is zero at V = ${S.V.toFixed(2)} V. The stopping potential is V<sub>s</sub> = ${d.Vs.toFixed(2)} V, because eV<sub>s</sub> = K<sub>max</sub> = ${d.K.toFixed(2)} eV.`);
    const now = T.findIndex((t) => !t.done);
    T.forEach((t, i) => {
      const li = $('#task-' + i); li.classList.toggle('done', t.done); li.classList.toggle('now', i === now);
      li.querySelector('.pex-chk').textContent = t.done ? '✓' : i + 1;
      const w = li.querySelector('.pex-why'); w.hidden = !t.done; if (t.done) w.innerHTML = t.why;
    });
    const all = now === -1, box = $('#pex-win');
    if (all && !box.firstChild) { box.innerHTML = `<div class="pex-win"><h3>🎉 You've got it!</h3><p>Frequency sets each electron's energy. Intensity sets how many electrons. Below the threshold, nothing escapes.</p><button type="button" class="btn btn--small" id="pex-again" style="background:#fff;color:#0b1b4a">↺ Try again</button></div>`; }
    if (!all) box.innerHTML = '';
  }

  function bind() {
    $('#pex-close').addEventListener('click', closeExp);
    $('#c-f').addEventListener('input', (e) => { S.f = Number(e.target.value) * 1e14; refresh(); });
    $('#c-I').addEventListener('input', (e) => { S.I = Number(e.target.value); refresh(); });
    $('#c-V').addEventListener('input', (e) => { S.V = Number(e.target.value); refresh(); });
    $('#c-on').addEventListener('click', () => { S.on = !S.on; refresh(); });
    $('#metals').addEventListener('click', (e) => { const b = e.target.closest('[data-m]'); if (b) { S.metal = b.dataset.m; refresh(); } });
    $('#presets').addEventListener('click', (e) => { const b = e.target.closest('[data-nm]'); if (b) { S.f = freqFromNm(Number(b.dataset.nm)); refresh(); } });
    $('#c-reset').addEventListener('click', () => { Object.assign(S, DEF); els = []; ph = []; refresh(); });
    $('#pex-win').addEventListener('click', (e) => { if (e.target.closest('#pex-again')) { T.forEach((t) => { t.done = false; t.why = ''; }); base = null; Object.assign(S, DEF); els = []; ph = []; $('#pex-win').innerHTML = ''; refresh(); } });
    addEventListener('resize', () => opened && plotG());
  }

  /* ---------- animation (2D canvas) ---------- */
  const W = 900, H = 420, XP = 306, XC = 734, GAP = XC - XP, PY = 185, LAMP = [70, 62];
  let cv, g, raf = 0, last = 0, acc = 0, ph = [], els = [], fx = [], needleV = 0, flow = 0;
  const dirv = (() => { const dx = 298 - LAMP[0], dy = PY - LAMP[1], n = Math.hypot(dx, dy); return [dx / n, dy / n]; })();
  const P0 = [LAMP[0] + dirv[0] * 52, LAMP[1] + dirv[1] * 52];

  function initCanvas() { cv = $('#pex-cv'); const dpr = Math.min(devicePixelRatio || 1, 2); cv.width = W * dpr; cv.height = H * dpr; g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); cv._dpr = dpr; }
  function startLoop() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } }
  function stopLoop() { cancelAnimationFrame(raf); raf = 0; }
  document.addEventListener('visibilitychange', () => { if (opened) (document.hidden ? stopLoop() : startLoop()); });
  function loop(now) { raf = requestAnimationFrame(loop); const dt = Math.min((now - last) / 1000, 0.05); last = now; step(dt); draw(now / 1000); }

  function step(dt) {
    const d = D;
    if (S.on && S.I > 0) { acc += dt * (1.2 + S.I * 0.12); while (acc >= 1) { acc--; if (ph.length < 40) ph.push({ t: 0, u: (Math.random() * 2 - 1) * 45, sp: 0.85 + Math.random() * 0.2 }); } }
    ph.forEach((p) => { p.t += dt * p.sp; });
    ph = ph.filter((p) => {
      if (p.t < 1) return true;
      const y = PY + p.u;
      if (d.emits && Math.random() < 0.9) { if (els.length < 70) els.push({ s: 0, dir: 1, K0: d.K * (0.3 + 0.7 * Math.random()), y, vy: (Math.random() - 0.5) * 14 }); fx.push({ x: XP, y, t: 0, c: '#22d3ee', r: 16 }); }
      else fx.push({ x: XP - 4, y, t: 0, c: '#94a3b8', r: 11 });
      return false;
    });
    els = els.filter((e) => {
      const Kx = e.K0 + S.V * e.s, sp = 90 + 110 * Math.sqrt(Math.max(Kx, 0));
      e.s += (e.dir * sp * dt) / GAP; e.y += e.vy * dt; if (e.y < 135 || e.y > 235) e.vy *= -1;
      if (e.dir > 0 && e.K0 + S.V * e.s <= 0) e.dir = -1;
      if (e.s >= 1) { if (e.K0 + S.V > 0) { fx.push({ x: XC, y: e.y, t: 0, c: '#60a5fa', r: 14 }); arrived++; return false; } e.s = 1; e.dir = -1; }
      return e.s > 0;
    });
    fx.forEach((f) => { f.t += dt * 2.2; }); fx = fx.filter((f) => f.t < 1);
    if (d.cur > 0.01 && S.on) flow += dt * (40 + 260 * (d.cur / IMAX));
    needleV += ((S.on ? d.cur / IMAX : 0) - needleV) * Math.min(1, dt * 6);
  }

  const rr = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  const WIRE = [[XC, 240], [XC, 340], [XP, 340], [XP, 240]];
  const wireAt = (d) => { const segs = WIRE.slice(1).map((p, i) => Math.hypot(p[0] - WIRE[i][0], p[1] - WIRE[i][1])), tot = segs.reduce((a, b) => a + b, 0); d = ((d % tot) + tot) % tot; for (let i = 0; i < segs.length; i++) { if (d <= segs[i]) { const t = d / segs[i]; return [WIRE[i][0] + (WIRE[i + 1][0] - WIRE[i][0]) * t, WIRE[i][1] + (WIRE[i + 1][1] - WIRE[i][1]) * t]; } d -= segs[i]; } return WIRE[0]; };
  const label = (t, x, y) => { g.fillStyle = '#9db2da'; g.font = '600 13px Inter, system-ui, sans-serif'; g.textAlign = 'center'; g.fillText(t, x, y); };

  function draw(time) {
    const d = D, col = wlColor(d.lambda), dpr = cv._dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    // beam
    if (S.on) { g.globalAlpha = 0.05 + 0.0012 * S.I; g.fillStyle = col; g.beginPath(); g.moveTo(P0[0] - dirv[1] * 8, P0[1] + dirv[0] * 8); g.lineTo(P0[0] + dirv[1] * 8, P0[1] - dirv[0] * 8); g.lineTo(298, PY - 50); g.lineTo(298, PY + 50); g.closePath(); g.fill(); g.globalAlpha = 1; }
    // wire
    g.strokeStyle = '#cbd5e1'; g.lineWidth = 4; g.lineJoin = 'round'; g.beginPath(); WIRE.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke();
    // tube
    g.fillStyle = 'rgba(127,216,255,.07)'; g.strokeStyle = 'rgba(127,216,255,.55)'; g.lineWidth = 2; rr(250, 100, 540, 170, 40); g.fill(); g.stroke();
    label('Vacuum tube', 520, 258);
    // plates
    const mc = METAL_COLOR[S.metal]; g.fillStyle = mc; g.shadowColor = d.emits && S.on ? '#22d3ee' : 'transparent'; g.shadowBlur = 16; g.fillRect(294, 130, 12, 110); g.shadowBlur = 0;
    g.fillStyle = '#60a5fa'; g.fillRect(734, 130, 12, 110);
    label('Metal plate', 300, 122); label('Collector', 740, 122);
    // lamp
    g.save(); g.translate(LAMP[0], LAMP[1]); g.rotate(Math.atan2(dirv[1], dirv[0]));
    g.fillStyle = '#1e3a8a'; g.strokeStyle = '#3b82f6'; g.lineWidth = 2; rr(-14, -22, 58, 44, 10); g.fill(); g.stroke();
    if (S.on) { const gr = g.createRadialGradient(46, 0, 2, 46, 0, 34); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(46, 0, 34, 0, 7); g.fill(); }
    g.fillStyle = S.on ? col : '#334155'; g.beginPath(); g.arc(46, 0, 11, 0, 7); g.fill(); g.restore();
    label('Light source', LAMP[0], 118);
    // photons
    ph.forEach((p) => {
      const ex = 298, ey = PY + p.u, sx = P0[0], sy = P0[1] + p.u * 0.8, x = sx + (ex - sx) * p.t, y = sy + (ey - sy) * p.t;
      const dx = ex - sx, dy = ey - sy, n = Math.hypot(dx, dy), ux = dx / n, uy = dy / n;
      g.strokeStyle = col; g.lineWidth = 2; g.globalAlpha = 0.85; g.beginPath();
      for (let k = 0; k <= 10; k++) { const w = Math.sin(k * 1.3 + time * 18) * 3.2; g.lineTo(x - ux * k * 3.4 - uy * w, y - uy * k * 3.4 + ux * w); }
      g.stroke(); g.globalAlpha = 1; g.fillStyle = '#fff'; g.shadowColor = col; g.shadowBlur = 12; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); g.shadowBlur = 0;
    });
    // electrons
    g.shadowColor = '#22d3ee'; g.shadowBlur = 12; g.fillStyle = '#67e8f9';
    els.forEach((e) => { g.beginPath(); g.arc(XP + 6 + e.s * (GAP - 12), e.y, 4.6, 0, 7); g.fill(); });
    g.shadowBlur = 0;
    // flashes
    fx.forEach((f) => { g.globalAlpha = 1 - f.t; g.strokeStyle = f.c; g.lineWidth = 2; g.beginPath(); g.arc(f.x, f.y, 4 + f.r * f.t, 0, 7); g.stroke(); g.globalAlpha = 1; });
    // battery
    g.fillStyle = '#0d1d42'; g.fillRect(398, 318, 90, 44);
    const pos = S.V >= 0 ? 466 : 420, neg = S.V >= 0 ? 420 : 466;
    g.strokeStyle = '#e6efff'; g.lineWidth = 3; g.beginPath(); g.moveTo(pos, 322); g.lineTo(pos, 358); g.moveTo(neg, 331); g.lineTo(neg, 349); g.stroke();
    g.fillStyle = '#f59e0b'; g.font = '700 15px Inter, sans-serif'; g.textAlign = 'center'; g.fillText('+', pos + (pos > neg ? 12 : -12), 332);
    g.fillStyle = '#9db2da'; g.fillText('−', neg + (pos > neg ? -12 : 12), 346);
    label(`Battery ${S.V > 0 ? '+' : ''}${S.V.toFixed(2)} V`, 443, 384);
    // ammeter
    const ax = 640, ay = 340; g.fillStyle = '#f4f8ff'; g.strokeStyle = '#3b82f6'; g.lineWidth = 3; g.beginPath(); g.arc(ax, ay, 38, 0, 7); g.fill(); g.stroke();
    g.strokeStyle = '#0b1b4a'; g.lineWidth = 2; for (let k = 0; k <= 10; k++) { const a = ((-60 + 12 * k) * Math.PI) / 180; g.beginPath(); g.moveTo(ax + 26 * Math.sin(a), ay + 12 - 26 * Math.cos(a)); g.lineTo(ax + 32 * Math.sin(a), ay + 12 - 32 * Math.cos(a)); g.stroke(); }
    const na = ((-60 + 120 * Math.min(1, needleV)) * Math.PI) / 180; g.strokeStyle = '#dc2626'; g.lineWidth = 3; g.beginPath(); g.moveTo(ax, ay + 12); g.lineTo(ax + 28 * Math.sin(na), ay + 12 - 28 * Math.cos(na)); g.stroke();
    g.fillStyle = '#0b1b4a'; g.font = '700 12px Inter, sans-serif'; g.textAlign = 'center'; g.fillText('µA', ax, ay + 30);
    label(`Ammeter ${d.cur.toFixed(1)} µA`, ax, 396);
    // electron flow in the wire
    if (d.cur > 0.01 && S.on) { g.fillStyle = '#67e8f9'; g.shadowColor = '#22d3ee'; g.shadowBlur = 8; for (let i = 0; i < 16; i++) { const p = wireAt(flow + i * 46); if (p[0] > 398 && p[0] < 488 && p[1] > 330) continue; if (Math.hypot(p[0] - ax, p[1] - ay) < 40) continue; g.beginPath(); g.arc(p[0], p[1], 3.4, 0, 7); g.fill(); } g.shadowBlur = 0; }
  }
}