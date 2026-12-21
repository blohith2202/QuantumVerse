/** photoelectric.js - 3D Photoelectric Effect laboratory. A new page: no existing experiment is touched. */
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { mountLayout } from '../components/layout.js';
import { IMAX, METALS, METAL_COLOR, calc, freqFromNm, wlColor, band } from '../data/pe-physics.js';
import { MODES, MISSIONS, QUIZ } from '../data/pe-content.js';

mountLayout();
const $ = (s, r = document) => r.querySelector(s);
const KEY = 'quantumverse-pe-v1';
const DEF = { metal: 'Cesium', f: 6e14, I: 60, V: 1, on: true };
const S = { ...DEF, status: 'idle', mode: -1 };
const M = { i: null, ans: null, running: false, sawZero: false, start: null, done: new Set(), res: {} };
const Q = { i: -1, score: 0, locked: false, best: 0 };
let D = null, scene3d = null, ready = false;

try { const v = JSON.parse(localStorage.getItem(KEY) || '{}'); (v.done || []).forEach((n) => M.done.add(n)); Q.best = v.best || 0; } catch { /* ignore */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ done: [...M.done], best: Q.best })); } catch { /* private mode */ } };

const x14 = (f) => `${(f / 1e14).toFixed(2)}×10<sup>14</sup>`;
const derive = () => { D = calc({ metal: S.metal, f: S.f, I: S.on ? S.I : 0, V: S.V }); return D; };
derive();

/* ================= markup ================= */
const sl = (id, label, min, max, step) => `<label class="pe-sl"><span>${label}</span><output id="o-${id}"></output><input type="range" id="c-${id}" min="${min}" max="${max}" step="${step}"></label>`;
const TILES = [['metal', 'Metal'], ['phi', 'Work function φ'], ['f', 'Frequency'], ['lam', 'Wavelength'], ['eph', 'Photon energy'], ['f0', 'Threshold f₀'], ['k', 'Max kinetic energy'], ['vs', 'Stopping potential'], ['v', 'Applied voltage'], ['i', 'Photocurrent']];
const PRESETS = [['Red', 700], ['Green', 530], ['Blue', 450], ['Violet', 400], ['UV', 250]];

$('#pe-root').innerHTML = `<div class="pe-shell">
<section id="pe-intro" class="pe-intro">
  <span class="pe-badge">Beginner · 5–10 minutes</span>
  <h2>Release electrons with light</h2>
  <p class="pe-lead">Discover how light releases electrons from a metal surface and understand how photon frequency and intensity affect electron emission.</p>
  <div class="pe-chips">${['Photon energy', 'Work function', 'Threshold frequency', 'Electron emission', 'Stopping potential'].map((c) => `<span>${c}</span>`).join('')}</div>
  <div class="pe-actions"><button class="pe-btn pe-btn--ghost" id="b-understand">Understand Experiment</button><button class="pe-btn" id="b-enter">Enter Virtual Laboratory →</button></div>
  <div class="pe-explain" id="pe-explain" hidden>
    <div><b>1. Light comes in packets.</b> One photon carries energy E = hf. Higher frequency means more energy per photon.</div>
    <div><b>2. One photon, one electron.</b> An electron escapes only if a single photon has more energy than the metal's work function φ.</div>
    <div><b>3. Extra energy becomes motion.</b> Kmax = hf − φ. Brighter light only sends more photons, so it changes the current, not the speed.</div>
  </div>
</section>
<section id="pe-lab" hidden>
  <div class="pe-grid">
    <div class="pe-stage" id="pe-stage">
      <canvas id="pe-cv" aria-label="3D photoelectric effect apparatus"></canvas>
      <div class="pe-fb" id="pe-fb" hidden>The 3D view needs WebGL, which this browser or device has turned off. All controls, the dashboard and the graphs still work.</div>
      <div class="pe-hud"><span id="h-status"></span><span id="h-energy"></span></div>
      <div class="pe-tip" id="pe-tip" hidden></div>
      <div class="pe-hint">Drag to rotate · scroll or pinch to zoom · hover a part</div>
      <button class="pe-mini" id="b-cam" type="button">⟲ Reset camera</button>
    </div>
    <aside class="pe-panel">
      <div class="pe-run"><button class="pe-btn" id="b-start">▶ Start</button><button class="pe-btn pe-btn--ghost" id="b-pause">⏸ Pause</button><button class="pe-btn pe-btn--ghost" id="b-resume">⏵ Resume</button><button class="pe-btn pe-btn--ghost" id="b-reset">↺ Reset</button></div>
      <h4>Light</h4>
      <label class="pe-sw"><input type="checkbox" id="c-on"><span>Light ON</span></label>
      ${sl('f', 'Frequency', 3, 18, 0.05)}
      <div class="pe-wl"><i id="wl-sw"></i><span id="wl-txt"></span></div>
      <div class="pe-row" id="presets">${PRESETS.map(([n, nm]) => `<button type="button" class="pe-chipbtn" data-nm="${nm}">${n}</button>`).join('')}</div>
      ${sl('I', 'Intensity', 0, 100, 1)}
      <h4>Metal</h4>
      <div class="pe-row" id="metals">${Object.keys(METALS).map((m) => `<button type="button" class="pe-chipbtn" data-m="${m}">${m}</button>`).join('')}</div>
      <h4>Voltage</h4>
      ${sl('V', 'Applied voltage', -7, 7, 0.05)}
      <p class="pe-note" id="v-note"></p>
      <h4>Experiment modes</h4>
      <div class="pe-modes" id="modes">${MODES.map((m, i) => `<button type="button" class="pe-chipbtn" data-i="${i}">${m.name}</button>`).join('')}</div>
      <p class="pe-modetxt" id="mode-txt">Pick a mode to load a ready-made setup, then explore.</p>
    </aside>
  </div>
  <div class="pe-sechead"><h3>Live dashboard</h3><span>Illustrative simulation values, not real measurements</span></div>
  <div class="pe-dash">${TILES.map(([id, l]) => `<div class="pe-tile" id="t-${id}"><small>${l}</small><b>–</b></div>`).join('')}</div>
  <div class="pe-sechead"><h3>Live graphs</h3><span>The dot shows where you are now</span></div>
  <div class="pe-graphs">
    <div class="pe-gcard"><h4>Photocurrent vs intensity</h4><canvas id="g1"></canvas></div>
    <div class="pe-gcard"><h4>Max kinetic energy vs frequency</h4><canvas id="g2"></canvas></div>
    <div class="pe-gcard"><h4>Photocurrent vs applied voltage</h4><canvas id="g3"></canvas></div>
  </div>
  <p class="pe-note">Work functions are approximate textbook values. The photocurrent scale (100 % intensity = ${IMAX} µA) and the shape of the current–voltage curve are illustrative. The formulas E = hf, f₀ = φ/h, Kmax = hf − φ and eVs = Kmax are exact.</p>
  <div id="pe-mis"></div>
  <div id="pe-quiz"></div>
</section></div>`;

/* ================= graphs ================= */
function plot(id, o) {
  const cv = $('#' + id), dpr = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth || 300, h = cv.clientHeight || 190;
  if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
  const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
  const L = 42, R = 10, T = 10, B = 28, X = (x) => L + ((x - o.x0) / (o.x1 - o.x0)) * (w - L - R), Y = (y) => h - B - ((y - o.y0) / (o.y1 - o.y0)) * (h - T - B);
  g.font = '600 11px Inter, system-ui, sans-serif'; g.fillStyle = '#93a8cf'; g.strokeStyle = 'rgba(120,170,255,.2)'; g.lineWidth = 1;
  for (let k = 0; k <= 4; k++) {
    const yv = o.y0 + ((o.y1 - o.y0) * k) / 4, xv = o.x0 + ((o.x1 - o.x0) * k) / 4;
    g.beginPath(); g.moveTo(L, Y(yv)); g.lineTo(w - R, Y(yv)); g.stroke();
    g.textAlign = 'right'; g.fillText(yv.toFixed(o.y1 > 9 ? 0 : 1), L - 6, Y(yv) + 4);
    g.textAlign = 'center'; g.fillText(xv.toFixed(o.x1 > 9 ? 0 : 1), X(xv), h - 12);
  }
  g.fillStyle = '#7f95bf'; g.textAlign = 'right'; g.fillText(o.xl, w - R, h - 1);
  g.save(); g.translate(10, T + 4); g.rotate(-Math.PI / 2); g.textAlign = 'right'; g.fillText(o.yl, 0, 0); g.restore();
  if (o.vx != null && o.vx > o.x0 && o.vx < o.x1) { g.setLineDash([5, 4]); g.strokeStyle = 'rgba(245,158,11,.8)'; g.beginPath(); g.moveTo(X(o.vx), T); g.lineTo(X(o.vx), h - B); g.stroke(); g.setLineDash([]); }
  g.strokeStyle = '#22d3ee'; g.lineWidth = 2.5; g.beginPath();
  for (let k = 0; k <= 120; k++) { const x = o.x0 + ((o.x1 - o.x0) * k) / 120, y = o.fn(x); k ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)); }
  g.stroke();
  g.fillStyle = '#fbbf24'; g.beginPath(); g.arc(X(o.mx), Y(o.my), 6, 0, 7); g.fill();
}
function graphs() {
  const base = { metal: S.metal, f: S.f, V: S.V };
  plot('g1', { x0: 0, x1: 100, y0: 0, y1: IMAX, xl: 'Intensity (%)', yl: 'Current (µA)', fn: (x) => calc({ ...base, I: x }).cur, mx: S.on ? S.I : 0, my: D.cur });
  const phi = METALS[S.metal], kf = (x) => Math.max(0, (6.62607015e-34 * x * 1e14) / 1.602176634e-19 - phi);
  plot('g2', { x0: 3, x1: 18, y0: 0, y1: Math.max(1, kf(18)), xl: 'Frequency (×10¹⁴ Hz)', yl: 'Kmax (eV)', fn: kf, mx: S.f / 1e14, my: D.K, vx: D.f0 / 1e14 });
  plot('g3', { x0: -7, x1: 7, y0: 0, y1: IMAX, xl: 'Voltage (V)', yl: 'Current (µA)', fn: (x) => calc({ ...base, I: S.on ? S.I : 0, V: x }).cur, mx: S.V, my: D.cur, vx: D.K > 0 ? -D.Vs : null });
}

/* ================= UI sync ================= */
function setTile(id, html, hot) { const t = $('#t-' + id); t.querySelector('b').innerHTML = html; t.classList.toggle('hot', !!hot); }
function syncUI() {
  $('#c-on').checked = S.on;
  $('#c-f').value = S.f / 1e14; $('#o-f').innerHTML = `${x14(S.f)} Hz`;
  $('#c-I').value = S.I; $('#o-I').textContent = `${S.I} %`;
  $('#c-V').value = S.V; $('#o-V').textContent = `${S.V > 0 ? '+' : ''}${S.V.toFixed(2)} V`;
  document.querySelectorAll('#metals button').forEach((b) => b.classList.toggle('on', b.dataset.m === S.metal));
  document.querySelectorAll('#modes button').forEach((b) => b.classList.toggle('on', Number(b.dataset.i) === S.mode));
  $('#b-start').disabled = S.status !== 'idle'; $('#b-pause').disabled = S.status !== 'running'; $('#b-resume').disabled = S.status !== 'paused';
}
function refresh() {
  derive();
  const d = D, col = wlColor(d.lambda);
  $('#o-f').innerHTML = `${x14(S.f)} Hz`; $('#o-I').textContent = `${S.I} %`; $('#o-V').textContent = `${S.V > 0 ? '+' : ''}${S.V.toFixed(2)} V`;
  $('#wl-sw').style.background = col; $('#wl-sw').style.color = col;
  $('#wl-txt').textContent = `${d.lambda.toFixed(0)} nm · ${band(d.lambda)}${d.lambda < 380 ? ' (invisible)' : ''}`;
  $('#v-note').textContent = S.V > 0 ? 'Accelerating: the collector is positive and pulls electrons in.' : S.V < 0 ? `Retarding: the collector is negative and pushes electrons back.${d.K > 0 ? ` Stopping potential here: −${d.Vs.toFixed(2)} V.` : ''}` : 'No voltage between the plates.';
  setTile('metal', S.metal); setTile('phi', `${d.phi.toFixed(2)} eV`); setTile('f', `${x14(d.f)} Hz`); setTile('lam', `${d.lambda.toFixed(0)} nm`);
  setTile('eph', `${d.Eph.toFixed(2)} eV`, d.Eph > d.phi); setTile('f0', `${x14(d.f0)} Hz`); setTile('k', `${d.K.toFixed(2)} eV`, d.K > 0);
  setTile('vs', `${d.Vs.toFixed(2)} V`); setTile('v', `${S.V > 0 ? '+' : ''}${S.V.toFixed(2)} V`); setTile('i', `${d.cur.toFixed(2)} µA`, d.cur > 0);
  $('#h-status').textContent = S.status === 'idle' ? 'Ready: press Start' : S.status === 'paused' ? 'Paused' : S.on ? 'Running' : 'Running · light off';
  $('#h-energy').textContent = `Photon ${d.Eph.toFixed(2)} eV ${d.Eph > d.phi ? '>' : '≤'} φ ${d.phi.toFixed(2)} eV · ${d.emits ? 'electrons emitted' : 'no emission'}`;
  syncUI(); graphs(); scene3d && scene3d.sync(); checkMission();
}

/* ================= 3D scene ================= */
function build3D() {
  const cv = $('#pe-cv'), stage = $('#pe-stage');
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); if (!renderer.getContext()) throw new Error('no gl'); }
  catch { $('#pe-fb').hidden = false; return null; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  const controls = new OrbitControls(camera, cv);
  controls.enableDamping = true; controls.minDistance = 5; controls.maxDistance = 40; controls.maxPolarAngle = Math.PI * 0.6;
  const TGT = new THREE.Vector3(-0.8, -0.7, 0), HDIR = new THREE.Vector3(0.2, 0.2, 1).normalize();
  const home = () => { const k = Math.max(1, 1.45 / camera.aspect); camera.position.copy(TGT).addScaledVector(HDIR, 13 * k); controls.target.copy(TGT); controls.update(); };

  scene.add(new THREE.AmbientLight(0x9bbcff, 0.75));
  const dl = new THREE.DirectionalLight(0xffffff, 1.1); dl.position.set(4, 8, 7); scene.add(dl);
  const lampLight = new THREE.PointLight(0xffffff, 0, 16); scene.add(lampLight);
  const grid = new THREE.GridHelper(24, 24, 0x2b4a8a, 0x1a2f60); grid.position.y = -4.3; scene.add(grid);

  const XE = -2.2, XC = 2.4, L = XC - XE, pickables = [], TUBE = 'Evacuated glass tube: no air inside, so electrons travel freely.';
  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, metalness: 0.5, roughness: 0.4, ...o });
  const add = (geo, mat, x, y, z, tip) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); scene.add(m); if (tip) { m.userData.tip = tip; pickables.push(m); } return m; };

  // glass tube
  const tube = add(new THREE.CylinderGeometry(1.15, 1.15, 6.6, 40, 1, true), new THREE.MeshPhysicalMaterial({ color: 0x7fd8ff, transparent: true, opacity: 0.13, roughness: 0.1, side: THREE.DoubleSide, depthWrite: false }), 0.1, 0, 0, TUBE);
  tube.rotation.z = Math.PI / 2;
  [-3.2, 3.4].forEach((x) => { const r = add(new THREE.TorusGeometry(1.15, 0.06, 10, 40), std(0x3b82f6), x, 0, 0); r.rotation.y = Math.PI / 2; });
  // plates
  const emitter = add(new THREE.BoxGeometry(0.14, 1.7, 1.5), std(METAL_COLOR[S.metal], { metalness: 0.9, roughness: 0.25 }), XE, 0, 0, 'Metal plate (emitter): electrons leave it only when one photon has more energy than the work function φ.');
  add(new THREE.BoxGeometry(0.14, 1.7, 1.5), std(0x5aa9ff, { metalness: 0.9, roughness: 0.3 }), XC, 0, 0, 'Collector plate: electrons that reach it make the photocurrent.');

  // lamp + beam
  const LP = new THREE.Vector3(-5.2, 2.6, 0), TG = new THREE.Vector3(XE + 0.08, 0.1, 0);
  const dir = TG.clone().sub(LP).normalize(), right = new THREE.Vector3(0, 0, 1), up = new THREE.Vector3().crossVectors(dir, right).normalize();
  const lamp = new THREE.Group(); lamp.position.copy(LP); lamp.lookAt(TG); scene.add(lamp);
  const lampBody = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.52, 1, 24).rotateX(Math.PI / 2), std(0x1e3a8a)); lampBody.userData.tip = 'Light source: sends photons with the frequency and intensity you choose.'; lamp.add(lampBody); pickables.push(lampBody);
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffffff }); const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.26, 20, 20), bulbMat); bulb.position.z = 0.55; bulb.userData.tip = lampBody.userData.tip; lamp.add(bulb); pickables.push(bulb);
  const P0 = LP.clone().addScaledVector(dir, 0.7), Lb = P0.distanceTo(TG);
  const beamGrp = new THREE.Group(); beamGrp.position.copy(P0); beamGrp.lookAt(TG); scene.add(beamGrp);
  const beamMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.08, Lb, 24, 1, true).rotateX(Math.PI / 2).translate(0, 0, Lb / 2), beamMat);
  beam.userData.tip = 'Photon beam: each photon carries E = hf. Intensity sets how many arrive per second.'; beamGrp.add(beam); pickables.push(beam);

  // circuit: emitter -> battery -> ammeter -> collector
  const wm = std(0xcbd5e1, { metalness: 0.8, roughness: 0.3 });
  const seg = (a, b) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), m = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, A.distanceTo(B), 8), wm); m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); scene.add(m); };
  seg([XC, -0.85, 0], [XC, -3, 0]); seg([XC, -3, 0], [1.65, -3, 0]); seg([0.35, -3, 0], [-0.4, -3, 0]); seg([-1.4, -3, 0], [XE, -3, 0]); seg([XE, -3, 0], [XE, -0.85, 0]);
  add(new THREE.BoxGeometry(1, 0.8, 0.5), std(0x1e3a8a), -0.9, -3, 0, 'Battery: sets the voltage between the plates. Positive speeds electrons up, negative slows them down.');
  add(new THREE.BoxGeometry(0.1, 0.4, 0.3), std(0xef4444), -0.35, -3, 0); add(new THREE.BoxGeometry(0.1, 0.4, 0.3), std(0x60a5fa), -1.45, -3, 0);
  add(new THREE.BoxGeometry(1.3, 1.3, 0.5), std(0x0f2557), 1.0, -3, 0, 'Ammeter: measures the photocurrent in µA (illustrative scale).');
  const dial = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#f4f8ff'; g.fillRect(0, 0, 256, 256); g.strokeStyle = g.fillStyle = '#0b1b4a'; g.lineWidth = 3;
    for (let k = 0; k <= 10; k++) { const a = ((-60 + 12 * k) * Math.PI) / 180, r1 = k % 5 ? 92 : 84; g.beginPath(); g.moveTo(128 + r1 * Math.sin(a), 190 - r1 * Math.cos(a)); g.lineTo(128 + 104 * Math.sin(a), 190 - 104 * Math.cos(a)); g.stroke(); }
    g.font = '700 30px Inter, sans-serif'; g.textAlign = 'center'; g.fillText('µA', 128, 236); return new THREE.CanvasTexture(c); })();
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), new THREE.MeshBasicMaterial({ map: dial })); face.position.set(1.0, -3, 0.26); scene.add(face);
  const needle = new THREE.Group(); needle.position.set(1.0, -3 - 0.266, 0.28); scene.add(needle);
  needle.add(new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.45, 0.02).translate(0, 0.225, 0), new THREE.MeshBasicMaterial({ color: 0xdc2626 })));

  function label(txt, w = 2.3) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 96; const tex = new THREE.CanvasTexture(c);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false })); sp.scale.set(w, (w * 96) / 512, 1); sp.renderOrder = 10;
    sp.set = (t) => { const g = c.getContext('2d'); g.clearRect(0, 0, 512, 96); g.fillStyle = 'rgba(8,20,50,.78)'; g.beginPath(); g.roundRect(4, 12, 504, 72, 20); g.fill(); g.strokeStyle = 'rgba(34,211,238,.6)'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#e6efff'; g.font = '600 36px Inter, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 256, 49); tex.needsUpdate = true; };
    sp.set(txt); scene.add(sp); return sp;
  }
  label('Light source').position.set(-5.2, 3.7, 0); label('Metal plate').position.set(XE, 1.6, 0); label('Collector').position.set(XC, 1.6, 0); label('Ammeter').position.set(1.0, -2.1, 0.3);
  const batLabel = label('Battery', 2.7); batLabel.position.set(-0.9, -3.9, 0.3);

  // particles
  const dot = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(0.4, 'rgba(255,255,255,.8)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const points = (n, size, color) => { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3).fill(9999), 3)); const p = new THREE.Points(geo, new THREE.PointsMaterial({ size, map: dot, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); p.frustumCulled = false; scene.add(p); return p; };
  const phPts = points(90, 0.2, 0xffffff), elPts = points(220, 0.26, 0x22d3ee), flowPts = points(40, 0.16, 0x22d3ee);
  const ph = Array.from({ length: 90 }, () => ({ a: false, t: 0, ox: 0, oy: 0 })), els = Array.from({ length: 220 }, () => ({ a: false, s: 0, dir: 1, K0: 0, y: 0, z: 0, vy: 0, vz: 0 }));
  const setP = (p, i, x, y, z) => { const a = p.geometry.attributes.position.array; a[i * 3] = x; a[i * 3 + 1] = y; a[i * 3 + 2] = z; };
  const PATH = [[XC, -0.85], [XC, -3], [XE, -3], [XE, -0.85]], SEG = PATH.slice(1).map((p, i) => Math.hypot(p[0] - PATH[i][0], p[1] - PATH[i][1])), TOT = SEG.reduce((a, b) => a + b, 0);
  const pathAt = (d) => { d %= TOT; for (let i = 0; i < SEG.length; i++) { if (d <= SEG[i]) { const t = d / SEG[i]; return [PATH[i][0] + (PATH[i + 1][0] - PATH[i][0]) * t, PATH[i][1] + (PATH[i + 1][1] - PATH[i][1]) * t]; } d -= SEG[i]; } return PATH[0]; };

  // hover / tap tooltips
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(), tip = $('#pe-tip');
  function pick(ev) {
    const r = cv.getBoundingClientRect(); ptr.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ptr, camera);
    const hits = ray.intersectObjects(pickables, false), h = hits.find((x) => x.object.userData.tip !== TUBE) || hits[0];
    if (!h) { tip.hidden = true; return; }
    tip.textContent = h.object.userData.tip; tip.style.left = `${Math.max(8, Math.min(ev.clientX - r.left + 14, r.width - 232))}px`; tip.style.top = `${Math.max(40, Math.min(ev.clientY - r.top + 14, r.height - 90))}px`; tip.hidden = false;
  }
  const hide = () => { tip.hidden = true; };
  cv.addEventListener('pointermove', pick); cv.addEventListener('pointerdown', pick); cv.addEventListener('pointerleave', hide);

  function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  const ro = new ResizeObserver(() => { const first = !ro.ready; resize(); if (first) { ro.ready = true; home(); } graphs(); }); ro.observe(stage);

  let raf = 0, last = performance.now(), acc = 0, needleV = 0, flowOff = 0;
  const tmp = new THREE.Vector3();
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.05); last = now;
    const run = S.status === 'running', d = D;
    if (run) {
      if (S.on && S.I > 0) { acc += dt * (3 + 0.45 * S.I); while (acc >= 1) { acc--; const p = ph.find((x) => !x.a); if (!p) break; const r = Math.sqrt(Math.random()) * 0.5, a = Math.random() * 6.283; p.a = true; p.t = 0; p.ox = r * Math.cos(a); p.oy = r * Math.sin(a); } }
      ph.forEach((p, i) => {
        if (!p.a) return;
        p.t += dt * 1.1;
        if (p.t >= 1) {
          p.a = false; setP(phPts, i, 9999, 9999, 9999);
          if (d.emits && Math.random() < 0.6) { const e = els.find((x) => !x.a); if (e) { tmp.copy(TG).addScaledVector(right, p.ox).addScaledVector(up, p.oy); Object.assign(e, { a: true, s: 0, dir: 1, K0: d.K * Math.sqrt(Math.random()), y: THREE.MathUtils.clamp(tmp.y, -0.8, 0.8), z: THREE.MathUtils.clamp(tmp.z, -0.7, 0.7), vy: (Math.random() - 0.5) * 0.5, vz: (Math.random() - 0.5) * 0.5 }); } }
          return;
        }
        tmp.copy(P0).lerp(TG, p.t).addScaledVector(right, p.ox * p.t).addScaledVector(up, p.oy * p.t); setP(phPts, i, tmp.x, tmp.y, tmp.z);
      });
      els.forEach((e, i) => {
        if (!e.a) return;
        const K = e.K0 + S.V * e.s;
        if (e.dir > 0 && S.V < 0 && K <= 0) e.dir = -1;          // turned back by the retarding field
        e.s += (e.dir * (1.1 + 2.2 * Math.sqrt(Math.abs(K))) * dt) / L;
        e.y += e.vy * dt; e.z += e.vz * dt;
        if (Math.abs(e.y) > 0.85) e.vy *= -1; if (Math.abs(e.z) > 0.8) e.vz *= -1;
        if (e.s >= 1 || e.s <= 0) { e.a = false; setP(elPts, i, 9999, 9999, 9999); return; }
        setP(elPts, i, XE + 0.1 + e.s * (L - 0.2), e.y, e.z);
      });
      flowOff += dt * (0.6 + 3 * (d.cur / IMAX));
      for (let i = 0; i < 40; i++) { const p = pathAt(flowOff + (i * TOT) / 40); setP(flowPts, i, p[0], p[1], 0.03); }
      flowPts.visible = d.cur > 0.01;
      phPts.geometry.attributes.position.needsUpdate = elPts.geometry.attributes.position.needsUpdate = flowPts.geometry.attributes.position.needsUpdate = true;
    }
    needleV += ((run ? d.cur / IMAX : 0) - needleV) * Math.min(1, dt * 6);
    needle.rotation.z = ((60 - 120 * Math.min(1, needleV)) * Math.PI) / 180;
    controls.update(); renderer.render(scene, camera);
  }
  function sync() {
    const c = new THREE.Color(wlColor(D.lambda));
    beamMat.color.copy(c); phPts.material.color.copy(c); bulbMat.color.copy(S.on ? c : new THREE.Color(0x334155));
    beamMat.opacity = S.on ? 0.05 + 0.0032 * S.I : 0; lampLight.color.copy(c); lampLight.intensity = S.on ? 0.6 + S.I * 0.05 : 0; lampLight.position.copy(P0);
    emitter.material.color.set(METAL_COLOR[S.metal]); emitter.material.emissive.set(D.emits && S.status === 'running' ? 0x0e7490 : 0x000000);
    batLabel.set(`${S.V > 0 ? '+' : ''}${S.V.toFixed(2)} V ${S.V > 0 ? '(speeds up)' : S.V < 0 ? '(slows down)' : ''}`.trim());
  }
  function clear() { [phPts, elPts].forEach((p) => { p.geometry.attributes.position.array.fill(9999); p.geometry.attributes.position.needsUpdate = true; }); ph.forEach((p) => (p.a = false)); els.forEach((e) => (e.a = false)); flowPts.visible = false; }
  function dispose() {
    cancelAnimationFrame(raf); ro.disconnect(); cv.removeEventListener('pointermove', pick); cv.removeEventListener('pointerdown', pick); cv.removeEventListener('pointerleave', hide); controls.dispose();
    scene.traverse((o) => { o.geometry && o.geometry.dispose(); if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => { m.map && m.map.dispose(); m.dispose(); }); });
    renderer.dispose();
  }
  resize(); home(); raf = requestAnimationFrame(frame);
  return { sync, clear, home, dispose };
}

/* ================= missions + quiz ================= */
function missionBody() {
  if (M.i == null) return '<p class="pe-mu">Pick a mission to begin. Each one starts with a quick prediction.</p>';
  const m = MISSIONS[M.i], done = M.done.has(M.i);
  let h = `<p class="pe-q"><b>Prediction:</b> ${m.q}</p><div class="pe-opts">${m.opts.map((o, k) => `<button type="button" class="pe-opt${M.ans != null && k === m.a ? ' ok' : ''}${M.ans === k && k !== m.a ? ' bad' : ''}" data-a="${k}"${M.ans != null ? ' disabled' : ''}>${o}</button>`).join('')}</div>`;
  if (M.ans != null) h += `<p class="pe-mu">${M.ans === m.a ? '✓ Good thinking. ' : 'Not quite. '}${m.why}</p>`;
  if (M.ans != null && !M.running && !done) h += '<button type="button" class="pe-btn" data-run="1">Run the experiment →</button>';
  if (M.running) h += `<p class="pe-goal">🎯 ${m.goal}</p>`;
  if (done) h += `<div class="pe-res">🏅 <b>${m.badge} earned.</b> ${M.res[M.i] || 'Completed earlier.'}</div>`;
  return h;
}
function renderMis() {
  const n = M.done.size;
  $('#pe-mis').innerHTML = `<div class="pe-sechead"><h3>Missions</h3><span>${n} of 5 complete</span></div><div class="pe-bar"><i style="width:${n * 20}%"></i></div>
    <div class="pe-mtabs">${MISSIONS.map((m, i) => `<button type="button" class="pe-mtab${M.i === i ? ' on' : ''}${M.done.has(i) ? ' done' : ''}" data-i="${i}">${M.done.has(i) ? '✓' : i + 1} ${m.title}</button>`).join('')}</div>
    <div class="pe-mbody">${missionBody()}</div>
    <div class="pe-badges">${MISSIONS.map((m, i) => `<span class="pe-bdg${M.done.has(i) ? ' on' : ''}">${m.badge}</span>`).join('')}</div>`;
}
function checkMission() {
  if (M.i == null || !M.running || M.done.has(M.i)) return;
  if (D.cur === 0) M.sawZero = true;
  const m = MISSIONS[M.i];
  if (m.goalFn(D, S, M)) { M.done.add(M.i); M.res[M.i] = m.result(D, S, M); M.running = false; save(); renderMis(); }
}
function runMission() {
  const m = MISSIONS[M.i]; Object.assign(S, m.set, { on: true, status: 'running', mode: -1 });
  derive(); M.start = { f: S.f, K: D.K, cur: D.cur, I: S.I }; M.running = true; M.sawZero = false;
  scene3d && scene3d.clear(); renderMis(); refresh();
}
function renderQuiz() {
  const el = $('#pe-quiz'), head = '<div class="pe-sechead"><h3>Final quiz</h3><span>5 questions</span></div>';
  if (Q.i < 0) { el.innerHTML = `${head}<div class="pe-qbox"><p class="pe-mu">Test what you learned. Best score: ${Q.best} / ${QUIZ.length}.</p><button type="button" class="pe-btn" data-q="start">Start final quiz</button></div>`; return; }
  if (Q.i >= QUIZ.length) {
    el.innerHTML = `${head}<div class="pe-qbox" style="text-align:center"><div class="pe-score">${Q.score} / ${QUIZ.length}</div><p>${Q.score === 5 ? 'Perfect! You understand the photoelectric effect.' : Q.score >= 3 ? 'Good work. Review the missions you found tricky.' : 'Keep going: repeat the missions and try again.'}</p><div class="pe-row" style="justify-content:center"><button type="button" class="pe-btn" data-q="start">Retake quiz</button><button type="button" class="pe-btn pe-btn--ghost" data-q="repeat">↺ Repeat Experiment</button></div></div>`; return;
  }
  const q = QUIZ[Q.i];
  el.innerHTML = `${head}<div class="pe-qbox"><p class="pe-mu">Question ${Q.i + 1} of ${QUIZ.length} · Score ${Q.score}</p><p class="pe-q"><b>${q.q}</b></p><div class="pe-opts">${q.o.map((o, k) => `<button type="button" class="pe-opt" data-qa="${k}">${o}</button>`).join('')}</div><p class="pe-mu" id="q-why" hidden></p><button type="button" class="pe-btn" id="q-next" data-q="next" hidden>${Q.i === QUIZ.length - 1 ? 'See score' : 'Next question →'}</button></div>`;
}
function repeat() {
  M.done.clear(); M.res = {}; M.i = null; M.ans = null; M.running = false; Q.i = -1; Q.score = 0; save();
  resetLab(); renderMis(); renderQuiz(); $('#pe-lab').scrollIntoView({ behavior: 'smooth', block: 'start' });
}
function resetLab() { Object.assign(S, DEF, { status: 'idle', mode: -1 }); $('#mode-txt').textContent = 'Pick a mode to load a ready-made setup, then explore.'; scene3d && scene3d.clear(); M.running = false; refresh(); }

/* ================= events ================= */
function bind() {
  const lab = $('#pe-lab');
  const manual = () => { S.mode = -1; };
  $('#c-f').addEventListener('input', (e) => { S.f = Number(e.target.value) * 1e14; manual(); refresh(); });
  $('#c-I').addEventListener('input', (e) => { S.I = Number(e.target.value); manual(); refresh(); });
  $('#c-V').addEventListener('input', (e) => { S.V = Number(e.target.value); manual(); refresh(); });
  $('#c-on').addEventListener('change', (e) => { S.on = e.target.checked; refresh(); });
  $('#metals').addEventListener('click', (e) => { const b = e.target.closest('[data-m]'); if (b) { S.metal = b.dataset.m; manual(); refresh(); } });
  $('#presets').addEventListener('click', (e) => { const b = e.target.closest('[data-nm]'); if (b) { S.f = freqFromNm(Number(b.dataset.nm)); manual(); refresh(); } });
  $('#modes').addEventListener('click', (e) => {
    const b = e.target.closest('[data-i]'); if (!b) return;
    const m = MODES[Number(b.dataset.i)]; Object.assign(S, m.set, { on: true, status: 'running', mode: Number(b.dataset.i) });
    $('#mode-txt').textContent = m.text; scene3d && scene3d.clear(); refresh();
  });
  $('#b-start').addEventListener('click', () => { S.status = 'running'; refresh(); });
  $('#b-pause').addEventListener('click', () => { S.status = 'paused'; refresh(); });
  $('#b-resume').addEventListener('click', () => { S.status = 'running'; refresh(); });
  $('#b-reset').addEventListener('click', resetLab);
  $('#b-cam').addEventListener('click', () => scene3d && scene3d.home());
  $('#pe-mis').addEventListener('click', (e) => {
    const t = e.target.closest('.pe-mtab'), a = e.target.closest('[data-a]');
    if (t) { M.i = Number(t.dataset.i); M.ans = null; M.running = false; renderMis(); }
    else if (a) { M.ans = Number(a.dataset.a); renderMis(); }
    else if (e.target.closest('[data-run]')) runMission();
  });
  $('#pe-quiz').addEventListener('click', (e) => {
    const t = e.target, q = t.closest('[data-q]'), a = t.closest('[data-qa]');
    if (q) { const k = q.dataset.q; if (k === 'repeat') return repeat(); if (k === 'start') { Q.i = 0; Q.score = 0; } else Q.i++; Q.locked = false; if (Q.i >= QUIZ.length) { Q.best = Math.max(Q.best, Q.score); save(); } renderQuiz(); }
    else if (a && !Q.locked) {
      Q.locked = true; const cur = QUIZ[Q.i], k = Number(a.dataset.qa);
      document.querySelectorAll('[data-qa]').forEach((b, i) => { b.disabled = true; if (i === cur.a) b.classList.add('ok'); });
      if (k === cur.a) Q.score++; else a.classList.add('bad');
      const w = $('#q-why'); w.hidden = false; w.innerHTML = `<b>${k === cur.a ? '✓ Correct.' : '✗ Not quite.'}</b> ${cur.w}`; $('#q-next').hidden = false;
    }
  });
  window.addEventListener('pagehide', () => scene3d && scene3d.dispose());
}
$('#b-understand').addEventListener('click', () => { const x = $('#pe-explain'); x.hidden = !x.hidden; });
$('#b-enter').addEventListener('click', () => {
  $('#pe-intro').hidden = true; $('#pe-lab').hidden = false;
  if (!ready) { ready = true; bind(); renderMis(); renderQuiz(); scene3d = build3D(); }
  refresh(); $('#pe-lab').scrollIntoView({ behavior: 'smooth', block: 'start' });
});