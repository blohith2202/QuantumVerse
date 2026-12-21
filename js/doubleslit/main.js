/**
 * main.js - Double-Slit Experiment page for QuantumVerse.
 * Views (hash routes): introduction, #concept, #lab, #summary.
 */
import '../../css/doubleslit.css';
import { Sim } from './sim.js';
import { PHYS, LIMITS, DEFAULTS, fringeSpacing, wavelengthToRGB, makeRng } from './physics.js';
import { DetectionScreen, Graph, SCREEN_W, SCREEN_H } from './screens.js';
import { FallbackView } from './fallback.js';
import * as C from './content.js';

const root = document.getElementById('ds-app');
const $ = (s, r = root) => r.querySelector(s);
const $$ = (s, r = root) => Array.from(r.querySelectorAll(s));
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- state ---------- */
const sim = new Sim(makeRng(((Date.now() ^ 0x9e3779b9) >>> 0)));
const screen = new DetectionScreen();
const KEY = 'qv-doubleslit-v1';
const fresh = () => ({ done: {}, singles: 0, dRuns: [], quizBest: null });
function loadStore() { try { return { ...fresh(), ...(JSON.parse(localStorage.getItem(KEY)) || {}) }; } catch { return fresh(); } }
function saveStore() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { /* storage blocked */ } }
let store = loadStore();
const sess = { mode: 'double', preds: {}, pinned: null, hovered: null, showTheory: true, showTrails: true, showLabels: true, completeShown: false };
let current = '', view = null, graph = null, dctx = null, raf = 0, last = 0, ro = null, toastTimer = 0;
let lastUi = 0, lastHits = -1, lastScreenVer = -1, lastExplain = '', readyShown = false, viewErrors = 0;

sim.cb.hit = (h) => { screen.hit(h.xMm, h.y); if (view) view.addHit(h); };
sim.cb.slit = (side) => { if (view) view.pulse(side); };
sim.cb.reset = () => { screen.clear(); if (view) view.clearTransient(); lastHits = -1; };
screen.setColor(wavelengthToRGB(sim.p.lambda));

const stateObj = () => ({
  mode: sess.mode, hits: sim.hits, A: sim.p.slitA, B: sim.p.slitB, which: sim.p.which, one: sim.oneAtATime,
  d: sim.p.d, lambda: sim.p.lambda, spacing: fringeSpacing(sim.p.d, sim.p.lambda),
});

/* ---------- small SVG helpers ---------- */
const ICONS = {
  wave: '<path d="M3 12q3-9 6 0t6 0 6 0"/>',
  dot: '<circle cx="12" cy="12" r="3.2" fill="currentColor"/><circle cx="12" cy="12" r="7.5"/>',
  dots: '<circle cx="6" cy="8" r="1.4" fill="currentColor"/><circle cx="12" cy="6" r="1.4" fill="currentColor"/><circle cx="18" cy="9" r="1.4" fill="currentColor"/><circle cx="9" cy="14" r="1.4" fill="currentColor"/><circle cx="15" cy="15" r="1.4" fill="currentColor"/><circle cx="12" cy="19" r="1.4" fill="currentColor"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
};
const icon = (n) => `<svg class="ds-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]}</svg>`;

function setupSvg() {
  const bars = Array.from({ length: 17 }, (_, i) => {
    const o = (0.1 + 0.9 * Math.cos((i - 8) * 0.9) ** 2 * Math.exp(-((i - 8) ** 2) / 70)).toFixed(2);
    return `<rect x="562" y="${28 + i * 10.6}" width="36" height="9" rx="2" fill="#38bdf8" opacity="${o}"/>`;
  }).join('');
  const arcs = [30, 60, 90].map((r) => `<path d="M304 ${111 - r}A${r} ${r} 0 0 1 304 ${111 + r}"/><path d="M304 ${129 - r}A${r} ${r} 0 0 1 304 ${129 + r}"/>`).join('');
  const num = (n, x, y) => `<circle cx="${x}" cy="${y}" r="11" fill="#0b1d3d" stroke="#38bdf8"/><text x="${x}" y="${y + 4.5}" text-anchor="middle" font-size="13" font-weight="700" fill="#e8f0ff">${n}</text>`;
  return `<svg class="ds-diagram" viewBox="0 0 640 250" role="img" aria-label="Setup: a particle source, a barrier with two slits and a which-path detector, and a detection screen showing bright and dark fringes">
    <g stroke="#38bdf8" stroke-opacity=".28" fill="none" stroke-width="1.2">${arcs}</g>
    <path d="M80 120L300 111M80 120L300 129" stroke="#7dd3fc" stroke-opacity=".6" stroke-dasharray="4 5" fill="none"/>
    <rect x="26" y="98" width="52" height="44" rx="9" fill="#16315f" stroke="#38bdf8"/><circle cx="84" cy="120" r="5" fill="#bae6fd"/>
    <g fill="#274472"><rect x="298" y="24" width="12" height="82"/><rect x="298" y="116" width="12" height="8"/><rect x="298" y="134" width="12" height="92"/></g>
    <g fill="none" stroke="#ffa94d" stroke-width="2"><rect x="283" y="99" width="9" height="24" rx="2"/><rect x="283" y="117" width="9" height="24" rx="2"/></g>
    <rect x="548" y="24" width="9" height="202" rx="3" fill="#274472"/>${bars}
    ${num(1, 52, 168)}${num(2, 304, 242 - 8)}${num(3, 552, 242 - 8)}${num(4, 262, 82)}
  </svg>`;
}
function fringeArt() {
  const n = 41;
  const bars = Array.from({ length: n }, (_, i) => {
    const t = (i - 20) / 3.4, o = (0.06 + 0.94 * Math.cos(t * 2.1) ** 2 * Math.exp(-(t * t) / 9)).toFixed(2);
    return `<rect x="${i * 9}" y="0" width="8" height="160" rx="2" fill="#38bdf8" opacity="${o}"/>`;
  }).join('');
  return `<svg class="ds-art" viewBox="0 0 369 160" preserveAspectRatio="none" aria-hidden="true">${bars}</svg>`;
}

/* ---------- views ---------- */
function renderLanding() {
  return `<section class="ds-view ds-hero" aria-labelledby="ds-h1">
    <div class="ds-hero-copy">
      <p class="ds-tag">Quantum Physics</p>
      <h1 id="ds-h1">Double-Slit Experiment</h1>
      <p class="ds-lead">Discover one of the most fascinating experiments in quantum physics. Explore how individual particles create an interference pattern and discover the role of measurement.</p>
      <div class="ds-info">${C.INFO.map((i) => `<div class="ds-chip"><span>${esc(i.label)}</span><b>${esc(i.value)}</b></div>`).join('')}</div>
      <div class="ds-actions">
        <a class="ds-btn" href="#concept">Understand the Experiment</a>
        <a class="ds-btn ds-btn--primary" href="#lab">Enter Virtual Laboratory</a>
      </div>
      <a class="ds-back ds-back--quiet" href="experiments.html">Back to experiments</a>
    </div>
    <div class="ds-hero-art">${fringeArt()}<p>One detection at a time, a pattern appears.</p></div>
  </section>`;
}

function renderConcept() {
  return `<section class="ds-view ds-concept" aria-labelledby="ds-h1">
    <header class="ds-pagehead"><a class="ds-back" href="#">Back</a><h1 id="ds-h1">Understand the experiment</h1></header>
    <article class="ds-card"><h2>What is the double-slit experiment?</h2>
      <p>Particles such as electrons or photons are sent toward a barrier with two very narrow openings, called slits. A detection screen behind the barrier records where each particle arrives.</p></article>
    <article class="ds-card"><h2>Experimental setup</h2>
      ${setupSvg()}
      <ol class="ds-setup">${C.SETUP.map((s) => `<li><span class="ds-num">${s.n}</span><div><b>${esc(s.name)}</b><span>${esc(s.text)}</span></div></li>`).join('')}</ol></article>
    <article class="ds-card"><h2>What makes it fascinating?</h2>
      <div class="ds-grid4">${C.FASCINATING.map((f) => `<div class="ds-mini">${icon(f.icon)}<b>${esc(f.title)}</b><span>${esc(f.text)}</span></div>`).join('')}</div>
      <p class="ds-formula" aria-label="Intensity formula">I(y) \u221D cos\u00B2(\u03C0dy / \u03BBL) \u00D7 sinc\u00B2(\u03C0ay / \u03BBL)</p>
      <p class="ds-small">d is the slit separation, a the slit width, \u03BB the wavelength, L the distance to the screen and y the position on it.</p></article>
    <article class="ds-card"><h2>Learning objectives</h2>
      <ul class="ds-list">${C.OBJECTIVES.map((o) => `<li>${esc(o)}</li>`).join('')}</ul>
      <p>The experiment matters because it shows that quantum objects behave neither like everyday particles nor like everyday waves.</p></article>
    <div class="ds-actions"><a class="ds-btn ds-btn--primary ds-btn--lg" href="#lab">Start Experiment</a></div>
  </section>`;
}

const sw = (id, label, on) => `<label class="ds-switch"><input type="checkbox" id="${id}"${on ? ' checked' : ''}><span class="ds-knob" aria-hidden="true"></span><span>${label}</span></label>`;
const slider = (id, label, min, max, step, val, unit) => `<div class="ds-slider"><label for="${id}">${label}<output id="${id}-out" for="${id}"></output></label><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}" data-unit="${unit}"></div>`;

function renderLab() {
  return `<section class="ds-view ds-lab" aria-label="Virtual laboratory">
    <header class="ds-labbar">
      <a class="ds-back" href="#concept">Introduction</a>
      <h1>Double-slit laboratory</h1>
      <div class="ds-prog" aria-label="Mission progress"><span id="ds-progtext"></span><div class="ds-progbar"><i id="ds-progfill"></i></div></div>
      <a class="ds-btn ds-btn--ghost" href="#summary" id="ds-finish">Summary and quiz</a>
    </header>
    <div class="ds-modes" role="tablist" aria-label="Experiment mode">
      ${C.MODE_ORDER.map((id) => `<button type="button" role="tab" class="ds-mode" data-mode="${id}"><b>${esc(C.MODES[id].name)}</b><span>${esc(C.MODES[id].hint)}</span></button>`).join('')}
    </div>
    <div class="ds-grid">
      <div class="ds-stage">
        <div class="ds-viewport" id="ds-viewport">
          <div class="ds-vp-tools" role="toolbar" aria-label="Camera">
            <button type="button" data-cam="perspective">Reset camera</button>
            <button type="button" data-cam="top">Top</button>
            <button type="button" data-cam="side">Side</button>
            <button type="button" data-cam="screen">Screen</button>
          </div>
          <div class="ds-infocard" id="ds-infocard" hidden></div>
          <div class="ds-vp-msg" id="ds-3dstate" role="status">Loading the 3D laboratory\u2026</div>
          <div class="ds-toast" id="ds-toast" role="status" aria-live="polite"></div>
          <p class="ds-vp-hint">Drag to rotate. Scroll to zoom. Click a component to learn about it.</p>
        </div>
        <div class="ds-readout">
          <div><span>Detected</span><b id="ro-hits">0</b></div>
          <div><span>In flight</span><b id="ro-flight">0</b></div>
          <div><span>Fringe spacing</span><b id="ro-spacing"></b></div>
          <div><span>Pattern</span><b id="ro-pattern"></b></div>
        </div>
        <section class="ds-panel" id="ds-explain" aria-live="polite" aria-label="What is happening"></section>
      </div>
      <aside class="ds-panel ds-controls" aria-label="Experiment controls">
        <section><h3>Particle emission</h3>
          <div class="ds-row ds-row--4">${[1, 10, 100, 1000].map((n) => `<button type="button" class="ds-btn ds-btn--sm" data-fire="${n}">Fire ${n.toLocaleString('en-US')}</button>`).join('')}</div>
          <div class="ds-row ds-row--3">
            <button type="button" class="ds-btn ds-btn--sm" id="ds-cont" aria-pressed="false">Continuous</button>
            <button type="button" class="ds-btn ds-btn--sm" id="ds-pause" aria-pressed="false">Pause</button>
            <button type="button" class="ds-btn ds-btn--sm ds-btn--danger" id="ds-reset">Reset</button>
          </div></section>
        <section><h3>Slits</h3>
          ${sw('ds-slitA', 'Slit A open', sim.p.slitA)}${sw('ds-slitB', 'Slit B open', sim.p.slitB)}
          <div class="ds-row ds-row--2"><button type="button" class="ds-btn ds-btn--sm" data-slits="both">Both open</button><button type="button" class="ds-btn ds-btn--sm" data-slits="none">Both closed</button></div></section>
        <section><h3>Experiment conditions</h3>
          ${sw('ds-which', 'Which-path detector', sim.p.which)}${sw('ds-one', 'One particle at a time', sim.oneAtATime)}
          ${slider('ds-d', 'Slit separation d', LIMITS.d[0], LIMITS.d[1], 0.01, sim.p.d, 'mm')}
          ${slider('ds-lam', 'Wavelength \u03BB', LIMITS.lambda[0], LIMITS.lambda[1], 5, sim.p.lambda, 'nm')}
          ${slider('ds-spd', 'Emission speed', LIMITS.speed[0], LIMITS.speed[1], 1, sim.speed, '')}</section>
        <section><h3>Display</h3>
          ${sw('ds-theory', 'Theory curve', sess.showTheory)}${sw('ds-trails', 'Trajectories', sess.showTrails)}${sw('ds-labels', 'Labels', sess.showLabels)}</section>
      </aside>
    </div>
    <div class="ds-grid ds-grid--b">
      <section class="ds-panel ds-detect" aria-label="Live detection screen">
        <h3>Live detection screen</h3>
        <canvas id="ds-screen2d" class="ds-screen2d" aria-label="Detection screen: each dot is one detected particle"></canvas>
        <h3>Probability graph</h3>
        <canvas id="ds-graph" class="ds-graph" aria-label="Histogram of detections with the predicted probability curve"></canvas>
        <p class="ds-small">Bars show detections. The white curve is the predicted probability. The strip below marks predicted bright and dark fringes.</p>
      </section>
      <div class="ds-side">
        <section class="ds-panel" id="ds-predict" aria-label="Prediction challenge"></section>
        <section class="ds-panel" id="ds-missions" aria-label="Missions"></section>
      </div>
    </div>
    <p class="ds-note">Educational model: an ideal far-field (Fraunhofer) calculation with L = ${PHYS.L / 1000} m and slit width a = ${PHYS.a} mm. It is not a full simulation of a real quantum measurement apparatus, and the slits are drawn larger than their real size.</p>
    <div class="ds-modal" id="ds-complete" hidden role="dialog" aria-modal="true" aria-labelledby="ds-ch">
      <div class="ds-modal-box"><h2 id="ds-ch">Experiment complete</h2>
        <p>You finished all five missions. Review what you discovered and test yourself with a short quiz.</p>
        <div class="ds-badges" id="ds-cbadges"></div>
        <div class="ds-actions"><button type="button" class="ds-btn" data-act="keep">Keep exploring</button><a class="ds-btn ds-btn--primary" href="#summary">See summary and quiz</a></div></div></div>
  </section>`;
}

function renderSummary() {
  const done = C.MISSIONS.filter((m) => store.done[m.id]);
  const saw = done.length ? `<ul class="ds-list">${done.map((m) => `<li>${esc(m.saw)}</li>`).join('')}</ul>` : '<p class="ds-small">Complete missions in the laboratory and your observations will appear here.</p>';
  return `<section class="ds-view ds-summary" aria-labelledby="ds-h1">
    <header class="ds-pagehead"><a class="ds-back" href="#lab">Back to laboratory</a><h1 id="ds-h1">Experiment summary</h1></header>
    <div class="ds-grid2">
      <article class="ds-card"><h2>What did you observe?</h2>${saw}<div class="ds-badges">${done.map((m) => `<span class="ds-badge">${esc(m.badge)}</span>`).join('')}</div></article>
      <article class="ds-card"><h2>What changed between the modes?</h2>
        <div class="ds-tablewrap"><table class="ds-table"><thead><tr><th>Mode</th><th>Paths</th><th>Pattern</th></tr></thead><tbody>${C.COMPARE.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></article>
    </div>
    <article class="ds-card"><h2>Three key takeaways</h2><ol class="ds-list ds-list--num">${C.TAKEAWAYS.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>
      <p class="ds-small">Rule used: I(y) \u221D cos\u00B2(\u03C0dy/\u03BBL) \u00D7 sinc\u00B2(\u03C0ay/\u03BBL). Fringe spacing \u0394y = \u03BBL/d.</p></article>
    <article class="ds-card"><h2>Check what you learned</h2>
      <form id="ds-quiz" novalidate>${C.QUIZ.map((q, i) => `<fieldset class="ds-q"><legend>${i + 1}. ${esc(q.q)}</legend>${q.options.map((o, k) => `<label class="ds-opt"><input type="radio" name="q${i}" value="${k}"><span>${esc(o)}</span></label>`).join('')}<p class="ds-why" id="why${i}" hidden></p></fieldset>`).join('')}
        <div class="ds-actions"><button type="submit" class="ds-btn ds-btn--primary">Check answers</button><button type="button" class="ds-btn" data-act="retry-quiz">Clear answers</button></div>
        <p class="ds-score" id="ds-score" role="status"></p></form>
      <div class="ds-actions"><button type="button" class="ds-btn" data-act="repeat">Repeat Experiment</button></div></article>
  </section>`;
}
/* ---------- routing ---------- */
function teardownLab() {
  stopLoop();
  if (ro) { ro.disconnect(); ro = null; }
  if (view) { view.dispose(); view = null; }
  graph = null; dctx = null; readyShown = false; sim.continuous = false;
}

function show(name) {
  if (current === 'lab' && name !== 'lab') teardownLab();
  current = name;
  root.innerHTML = name === 'concept' ? renderConcept() : name === 'lab' ? renderLab() : name === 'summary' ? renderSummary() : renderLanding();
  window.scrollTo({ top: 0 });
  document.title = `${name === 'lab' ? 'Double-Slit Laboratory' : 'Double-Slit Experiment'} - QuantumVerse`;
  if (name === 'lab') initLab();
  const h1 = $('h1'); if (h1) { h1.setAttribute('tabindex', '-1'); }
}

function route() {
  const h = (location.hash || '').replace('#', '');
  show(['concept', 'lab', 'summary'].includes(h) ? h : 'landing');
}

/* ---------- laboratory ---------- */
async function initLab() {
  const disp = $('#ds-screen2d');
  disp.width = SCREEN_W; disp.height = SCREEN_H; dctx = disp.getContext('2d');
  graph = new Graph($('#ds-graph'));
  ro = new ResizeObserver(() => { if (graph) { graph.resize(); drawGraph(); } });
  ro.observe($('#ds-graph'));
  const vp = $('#ds-viewport');
  try {
    if (!webglOK()) throw new Error('WebGL is not available');
    const { LabView } = await import('./view3d.js');
    if (current !== 'lab' || vp !== $('#ds-viewport')) return;           // the student already left
    view = new LabView({ container: vp, sim, screen, onHover: (p) => { sess.hovered = p; showInfo(); }, onSelect: (p) => { sess.pinned = p; showInfo(); }, onLost: () => setStateMsg('The 3D view was interrupted by the browser. Reload the page to restore it. The controls and detection screen still work.') });
    view.setLabels(sess.showLabels); view.setTrails(sess.showTrails);
  } catch (err) {
    console.warn('[double-slit] WebGL unavailable, using the 2D top view.', err);
    view = new FallbackView({ container: vp, sim }); vp.classList.add('is-2d');
    setStateMsg('3D is not available on this device, so a 2D top view is shown. All controls work.', true);
  }
  syncControls(); applyModeUI(); renderMissions(); updateProgress(); updateReadout(); drawGraph();
  lastScreenVer = -1; if (dctx) dctx.drawImage(screen.canvas, 0, 0);
  startLoop();
}

function webglOK() {
  try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch { return false; }
}

function setStateMsg(msg, keep) {
  const el = $('#ds-3dstate'); if (!el) return;
  el.textContent = msg; el.hidden = !msg;
  if (keep && msg) setTimeout(() => { const e = $('#ds-3dstate'); if (e) e.hidden = true; }, 6000);
}

function toast(msg) {
  const el = $('#ds-toast'); if (!el) return;
  el.textContent = msg; el.classList.add('is-on');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('is-on'), 2800);
}

function showInfo() {
  const el = $('#ds-infocard'); if (!el) return;
  const part = sess.pinned || sess.hovered;
  if (!part || !C.PARTS[part]) { el.hidden = true; return; }
  el.hidden = false;
  el.innerHTML = `<b>${esc(C.PARTS[part].title)}</b><span>${esc(C.PARTS[part].text)}</span>`;
}

function syncControls() {
  const set = (id, v) => { const e = $(id); if (e) e.checked = v; };
  set('#ds-slitA', sim.p.slitA); set('#ds-slitB', sim.p.slitB); set('#ds-which', sim.p.which); set('#ds-one', sim.oneAtATime);
  set('#ds-theory', sess.showTheory); set('#ds-trails', sess.showTrails); set('#ds-labels', sess.showLabels);
  for (const [id, v] of [['#ds-d', sim.p.d], ['#ds-lam', sim.p.lambda], ['#ds-spd', sim.speed]]) {
    const e = $(id); if (!e) continue;
    e.value = v;
    const out = $(`${id}-out`); const unit = e.dataset.unit;
    out.textContent = ` ${id === '#ds-d' ? v.toFixed(2) : v}${unit ? ' ' + unit : ''}`;
    const pct = ((v - e.min) / (e.max - e.min)) * 100; e.style.setProperty('--p', `${pct}%`);
  }
  const cont = $('#ds-cont'); if (cont) { cont.setAttribute('aria-pressed', String(sim.continuous)); cont.classList.toggle('is-on', sim.continuous); }
  const pa = $('#ds-pause'); if (pa) { pa.setAttribute('aria-pressed', String(sim.paused)); pa.textContent = sim.paused ? 'Resume' : 'Pause'; pa.classList.toggle('is-on', sim.paused); }
  screen.setColor(wavelengthToRGB(sim.p.lambda));
}

function applyParams(patch) {
  const changed = sim.setParams(patch);
  if (changed) toast('Settings changed. The screen was cleared.');
  syncControls(); lastUi = 0; updateReadout();
}

function applyMode(id) {
  sess.mode = id;
  const pr = C.MODES[id].preset;
  sim.continuous = false; sim.paused = false;
  sim.setParams({ slitA: pr.slitA, slitB: pr.slitB, which: pr.which, oneAtATime: pr.oneAtATime, ...(pr.speed ? { speed: pr.speed } : {}) });
  sim.reset();
  syncControls(); applyModeUI(); lastUi = 0; updateReadout();
}

function applyModeUI() {
  $$('.ds-mode').forEach((b) => { const on = b.dataset.mode === sess.mode; b.classList.toggle('is-on', on); b.setAttribute('aria-selected', String(on)); });
  renderPredict(); renderExplain(true);
}

/* ----- prediction challenge ----- */
function renderPredict() {
  const el = $('#ds-predict'); if (!el) return;
  const m = C.MODES[sess.mode], pd = sess.preds[sess.mode] || (sess.preds[sess.mode] = { choice: null, revealed: false });
  const pq = m.predict;
  let verdict = '';
  if (pd.revealed) {
    const ok = pd.choice === pq.correct;
    verdict = `<div class="ds-verdict ${pd.choice === null ? '' : ok ? 'is-ok' : 'is-no'}"><b>${pd.choice === null ? 'Result' : ok ? 'Your prediction was right' : 'Not quite'}</b><span>${esc(pq.result)}</span></div>`;
  }
  el.innerHTML = `<h3>Prediction challenge</h3><p class="ds-q-text">${esc(pq.q)}</p>
    <div class="ds-preds" role="radiogroup" aria-label="Your prediction">${pq.options.map((o, i) => `<button type="button" role="radio" aria-checked="${pd.choice === i}" class="ds-pred${pd.choice === i ? ' is-on' : ''}${pd.revealed && i === pq.correct ? ' is-right' : ''}" data-pred="${i}"${pd.revealed ? ' disabled' : ''}>${esc(o)}</button>`).join('')}</div>
    ${verdict || `<p class="ds-small">${pd.choice === null ? 'Pick an answer, then run the experiment.' : `Run the experiment to test your prediction. The result appears after ${m.revealAt} detections.`}</p>`}`;
}

function checkReveal() {
  const m = C.MODES[sess.mode], pd = sess.preds[sess.mode];
  if (!pd || pd.revealed) return;
  if (m.match(stateObj()) && sim.hits >= m.revealAt) { pd.revealed = true; renderPredict(); toast('Result ready. See the prediction panel.'); }
}

/* ----- explanation ----- */
function renderExplain(force) {
  const el = $('#ds-explain'); if (!el) return;
  const e = C.explain(stateObj());
  const key = e.title + e.text;
  if (!force && key === lastExplain) return;
  lastExplain = key;
  el.innerHTML = `<h3>What is happening</h3><p class="ds-ex-title">${esc(e.title)}</p><p>${esc(e.text)}</p>`;
}

/* ----- missions ----- */
function renderMissions() {
  const el = $('#ds-missions'); if (!el) return;
  const n = C.MISSIONS.filter((m) => store.done[m.id]).length;
  el.innerHTML = `<h3>Missions <span class="ds-count">${n} of ${C.MISSIONS.length}</span></h3>
    <ul class="ds-missions">${C.MISSIONS.map((m) => `<li class="${store.done[m.id] ? 'is-done' : ''}"><span class="ds-check" aria-hidden="true"></span><div><b>${esc(m.title)}</b><span>${esc(m.how)}</span></div><span class="ds-sr">${store.done[m.id] ? 'Completed' : 'Not completed'}</span></li>`).join('')}</ul>
    <div class="ds-badges">${C.MISSIONS.filter((m) => store.done[m.id]).map((m) => `<span class="ds-badge">${esc(m.badge)}</span>`).join('')}</div>`;
}

function updateProgress() {
  const n = C.MISSIONS.filter((m) => store.done[m.id]).length;
  const t = $('#ds-progtext'), f = $('#ds-progfill'), b = $('#ds-finish');
  if (t) t.textContent = `${n} of ${C.MISSIONS.length} missions`;
  if (f) f.style.width = `${(n / C.MISSIONS.length) * 100}%`;
  if (b) b.classList.toggle('ds-btn--primary', n === C.MISSIONS.length);
}

function complete(id) {
  if (store.done[id]) return;
  store.done[id] = true; saveStore();
  const m = C.MISSIONS.find((x) => x.id === id);
  toast(`Mission complete: ${m.title}`);
  renderMissions(); updateProgress();
  if (C.MISSIONS.every((x) => store.done[x.id]) && !sess.completeShown) {
    sess.completeShown = true;
    const box = $('#ds-complete'); if (box) { $('#ds-cbadges').innerHTML = C.MISSIONS.map((x) => `<span class="ds-badge">${esc(x.badge)}</span>`).join(''); box.hidden = false; $('a.ds-btn--primary', box).focus(); }
  }
}

function checkMissions() {
  const A = sim.p.slitA, B = sim.p.slitB, w = sim.p.which, n = sim.hits;
  if (A !== B && n >= 100) complete('m1');
  if (A && B && !w && n >= 200) complete('m2');
  if (A && B && !w && (store.singles >= 10 || (sim.oneAtATime && n >= 25))) complete('m3');
  if (A && B && w && n >= 100) complete('m4');
  if (A && B && !w && n >= 100) {
    const d = Math.round(sim.p.d * 100) / 100;
    if (!store.dRuns.includes(d)) { store.dRuns.push(d); saveStore(); }
    if (Math.max(...store.dRuns) - Math.min(...store.dRuns) >= 0.049) complete('m5');
  }
}

/* ----- readout and graph ----- */
function updateReadout() {
  const s = stateObj();
  const set = (id, v) => { const e = $(id); if (e && e.textContent !== v) e.textContent = v; };
  set('#ro-hits', sim.hits.toLocaleString('en-US') + (sim.blocked ? ` (${sim.blocked} blocked)` : ''));
  set('#ro-flight', String(sim.activeCount));
  set('#ro-spacing', s.A && s.B && !s.which ? `${s.spacing.toFixed(2)} mm` : 'no fringes');
  set('#ro-pattern', !s.A && !s.B ? 'No slit open' : s.A !== s.B ? 'Single-slit diffraction' : s.which ? 'Path known, no interference' : 'Two-slit interference');
}
function drawGraph() { if (graph) graph.draw({ bins: sim.bins, hits: sim.hits, p: sim.p, rgb: screen.rgb, showTheory: sess.showTheory }); }

function refresh(now) {
  if (sim.hits !== lastHits || now - lastUi > 250) {
    lastUi = now;
    if (sim.hits !== lastHits) { lastHits = sim.hits; checkMissions(); checkReveal(); }
    updateReadout(); renderExplain(); drawGraph();
  }
  if (screen.ver !== lastScreenVer && dctx) { lastScreenVer = screen.ver; dctx.drawImage(screen.canvas, 0, 0); }
}

/* ---------- animation loop ---------- */
function startLoop() { if (raf || current !== 'lab' || document.hidden) return; last = performance.now(); raf = requestAnimationFrame(frame); }
function stopLoop() { cancelAnimationFrame(raf); raf = 0; }
function useFallback() {
  const vp = $('#ds-viewport'); if (!vp) return;
  if (view) { view.dispose(); view = null; }
  view = new FallbackView({ container: vp, sim }); vp.classList.add('is-2d');
  setStateMsg('The 3D view hit a problem, so a 2D top view is shown. All controls still work.', true);
}
function frame(now) {
  raf = requestAnimationFrame(frame);
  const dt = Math.min((now - last) / 1000, 0.1); last = now;
  sim.update(dt);
  if (view) {
    try { view.update(dt); } catch (err) { console.error('[double-slit] render error', err); if (++viewErrors >= 3 && !view.isFallback) { viewErrors = 0; useFallback(); } }
    if (view && view.ready && !readyShown) { readyShown = true; setStateMsg(''); }
  }
  refresh(now);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) stopLoop(); else startLoop(); });
window.addEventListener('pagehide', () => { if (current === 'lab') teardownLab(); });

/* ---------- events (delegated, bound once) ---------- */
root.addEventListener('click', (e) => {
  const t = e.target.closest('button, a');
  if (!t || !root.contains(t)) return;
  const d = t.dataset;
  if (d.mode) return applyMode(d.mode);
  if (d.fire) {
    const n = +d.fire;
    if (sim.paused) { sim.paused = false; syncControls(); }
    sim.fire(n);
    if (n === 1 && sim.p.slitA && sim.p.slitB && !sim.p.which) { store.singles++; saveStore(); }
    return;
  }
  if (d.pred !== undefined) { const pd = sess.preds[sess.mode]; if (pd && !pd.revealed) { pd.choice = +d.pred; renderPredict(); } return; }
  if (d.cam && view) return view.setView(d.cam);
  if (d.slits) return applyParams(d.slits === 'both' ? { slitA: true, slitB: true } : { slitA: false, slitB: false });
  if (t.id === 'ds-cont') { sim.continuous = !sim.continuous; if (sim.continuous && sim.paused) sim.paused = false; return syncControls(); }
  if (t.id === 'ds-pause') { sim.paused = !sim.paused; return syncControls(); }
  if (t.id === 'ds-reset') { sim.continuous = false; sim.paused = false; sim.reset(); return syncControls(); }
  if (d.act === 'keep') { $('#ds-complete').hidden = true; return; }
  if (d.act === 'repeat') {
    store = fresh(); saveStore(); sess.preds = {}; sess.completeShown = false; sim.reset();
    if (location.hash === '#lab') route(); else location.hash = '#lab';
    return;
  }
  if (d.act === 'retry-quiz') { const f = $('#ds-quiz'); f.reset(); $$('.ds-why', f).forEach((p) => { p.hidden = true; }); $$('.ds-q', f).forEach((q) => q.classList.remove('is-ok', 'is-no')); $('#ds-score').textContent = ''; return; }
});

root.addEventListener('change', (e) => {
  const t = e.target;
  if (!(t instanceof HTMLInputElement)) return;
  if (t.id === 'ds-slitA') return applyParams({ slitA: t.checked });
  if (t.id === 'ds-slitB') return applyParams({ slitB: t.checked });
  if (t.id === 'ds-which') return applyParams({ which: t.checked });
  if (t.id === 'ds-one') { sim.setParams({ oneAtATime: t.checked }); return syncControls(); }
  if (t.id === 'ds-theory') { sess.showTheory = t.checked; return drawGraph(); }
  if (t.id === 'ds-trails') { sess.showTrails = t.checked; if (view) view.setTrails(t.checked); return; }
  if (t.id === 'ds-labels') { sess.showLabels = t.checked; if (view) view.setLabels(t.checked); return; }
});

root.addEventListener('input', (e) => {
  const t = e.target;
  if (!(t instanceof HTMLInputElement) || t.type !== 'range') return;
  const v = parseFloat(t.value);
  if (t.id === 'ds-d') applyParams({ d: Math.round(v * 100) / 100 });
  else if (t.id === 'ds-lam') applyParams({ lambda: v });
  else if (t.id === 'ds-spd') { sim.setParams({ speed: v }); syncControls(); }
});

root.addEventListener('submit', (e) => {
  if (e.target.id !== 'ds-quiz') return;
  e.preventDefault();
  let score = 0, answered = 0;
  C.QUIZ.forEach((q, i) => {
    const sel = $(`input[name="q${i}"]:checked`, e.target), box = $$('.ds-q', e.target)[i], why = $(`#why${i}`);
    box.classList.remove('is-ok', 'is-no');
    if (!sel) { why.hidden = false; why.textContent = 'Not answered. ' + q.why; box.classList.add('is-no'); return; }
    answered++;
    if (+sel.value === q.correct) { score++; box.classList.add('is-ok'); why.hidden = true; }
    else { box.classList.add('is-no'); why.hidden = false; why.textContent = `Correct answer: ${q.options[q.correct]}. ${q.why}`; }
  });
  $('#ds-score').textContent = `You scored ${score} out of ${C.QUIZ.length}.${answered < C.QUIZ.length ? ' Some questions were not answered.' : ''}${score === C.QUIZ.length ? ' Excellent work.' : ''}`;
  if (store.quizBest === null || score > store.quizBest) { store.quizBest = score; saveStore(); }
});

window.addEventListener('hashchange', route);
route();