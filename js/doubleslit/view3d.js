/**
 * view3d.js - the interactive 3D laboratory (Three.js).
 * It only DRAWS what the Sim (sim.js) computes: it never decides where a particle lands.
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GEOM, POOL } from './sim.js';
import { wavelengthToRGB } from './physics.js';
import { SCREEN_W, SCREEN_H } from './screens.js';

const FLASH_N = 160;
const TRAIL_N = 26;
const SEG = 4;                         // max segments per trail
const BASE = 0.34;                     // particle diameter in scene units
const ORANGE = new THREE.Color(0xffa94d);

export const VIEWS = {
  perspective: { pos: [8, 8.2, 13], target: [0, -0.4, -3] },
  top: { pos: [0.001, 24, -0.8], target: [0, 0, -0.8] },
  side: { pos: [18, 2.2, -0.8], target: [0, 0, -0.8] },
  screen: { pos: [0, 0.7, -0.6], target: [0, 0, -8] },
};

const VS = `
attribute float aSize; attribute float aAlpha; varying float vAlpha; uniform float uScale;
void main(){ vAlpha = aAlpha; vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = max(1.0, aSize * uScale / -mv.z); gl_Position = projectionMatrix * mv; }`;
const FS = `
uniform vec3 uColor; varying float vAlpha;
void main(){ float r = length(gl_PointCoord - vec2(0.5)) * 2.0; if (r > 1.0) discard;
  float g = pow(1.0 - r, 1.7); vec3 c = mix(uColor, vec3(1.0), 0.55 * g);
  gl_FragColor = vec4(c * (0.35 + g), g * vAlpha); }`;

function roundRect(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

function makeLabel(text) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 112;
  const g = c.getContext('2d');
  g.fillStyle = 'rgba(7,16,36,0.84)'; roundRect(g, 4, 4, 504, 104, 26); g.fill();
  g.strokeStyle = 'rgba(94,200,255,0.55)'; g.lineWidth = 3; g.stroke();
  g.fillStyle = '#e6f2ff'; g.font = '600 42px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, 256, 58);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, toneMapped: false }));
  s.scale.set(2.5, 0.55, 1);
  s.renderOrder = 20;
  return s;
}

function pointsLayer(count, uniforms) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(new Float32Array(count), 1));
  geo.setAttribute('aAlpha', new THREE.BufferAttribute(new Float32Array(count), 1));
  geo.setDrawRange(0, 0);
  const mat = new THREE.ShaderMaterial({
    uniforms, vertexShader: VS, fragmentShader: FS,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  return pts;
}

export class LabView {
  constructor({ container, sim, screen, onHover, onSelect, onLost }) {
    this.sim = sim; this.screen = screen; this.container = container;
    this.onHover = onHover || (() => {}); this.onSelect = onSelect || (() => {}); this.onLost = onLost || (() => {});
    this.ready = false; this.lost = false; this.disposed = false;
    this.builtD = -1;

    const canvas = document.createElement('canvas');
    canvas.className = 'ds-canvas';
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', 'Interactive 3D double-slit laboratory. Drag to rotate, scroll or pinch to zoom.');
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setClearColor(0x050b18, 1);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    container.prepend(canvas);
    this.canvas = canvas;

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x050b18, 0.017);
    this.camera = new THREE.PerspectiveCamera(42, 1.7, 0.1, 160);
    const v = VIEWS.perspective;
    this.camera.position.set(...v.pos);

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.target.set(...v.target);
    this.controls.enablePan = false;
    this.controls.minDistance = 5; this.controls.maxDistance = 34;
    this.controls.maxPolarAngle = Math.PI * 0.49;
    this.controls.enableDamping = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.controls.dampingFactor = 0.08;
    this.controls.addEventListener('start', () => { this.tween = null; });
    this.controls.update();
    this.tween = null;

    this.uniforms = { uScale: { value: 600 }, uColor: { value: new THREE.Vector3(1, 1, 1) } };
    this.flashUniforms = { uScale: this.uniforms.uScale, uColor: { value: new THREE.Vector3(1, 1, 1) } };
    this.edgeMats = {};
    this.pick = [];
    this.hover = null; this.ptr = { x: 0, y: 0, dirty: false, down: null };
    this.ray = new THREE.Raycaster();
    this.hl = { source: 0, barrier: 0, screen: 0, detector: 0 };
    this.detAmt = 0; this.detPulse = { A: 0, B: 0 };
    this.shut = { A: 0, B: 1 };
    this.trails = []; this.flashes = []; this.flashCur = 0;
    this.tmp = { x: 0, y: 0, z: 0, size: 1, alpha: 1 };

    this._build();
    this.setColor(sim.p.lambda);
    this.syncStatic(true);
    this._bindEvents();
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(container);
    this.resize();
  }

  // ---------- construction ----------
  _edge(part, geo, opacity = 0.3) {
    if (!this.edgeMats[part]) this.edgeMats[part] = new THREE.LineBasicMaterial({ color: 0x4cc9ff, transparent: true, opacity });
    return new THREE.LineSegments(new THREE.EdgesGeometry(geo, 25), this.edgeMats[part]);
  }

  _tag(obj, part) { obj.traverse((o) => { o.userData.part = part; }); this.pick.push(obj); }

  _build() {
    const S = this.scene;
    const steel = new THREE.MeshStandardMaterial({ color: 0x2c4677, metalness: 0.55, roughness: 0.42 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x15264a, metalness: 0.5, roughness: 0.5 });

    S.add(new THREE.AmbientLight(0x9db6e6, 1.7));
    const key = new THREE.DirectionalLight(0xcfe3ff, 2.3); key.position.set(6, 10, 9); S.add(key);
    const rim = new THREE.DirectionalLight(0x38bdf8, 1.1); rim.position.set(-8, 4, -6); S.add(rim);

    // optical table, grid and rail
    const table = new THREE.Mesh(new THREE.BoxGeometry(22, 0.5, 22), new THREE.MeshStandardMaterial({ color: 0x08142b, metalness: 0.6, roughness: 0.55 }));
    table.position.set(0, -2.75, -0.5); S.add(table);
    const grid = new THREE.GridHelper(22, 44, 0x2a6fd6, 0x15305c);
    grid.position.set(0, -2.49, -0.5); grid.material.transparent = true; grid.material.opacity = 0.32; S.add(grid);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.14, 19), steel);
    rail.position.set(0, -2.42, -0.8); S.add(rail);

    // ---- source ----
    const src = new THREE.Group(); src.position.set(0, 0, GEOM.zSrc);
    const bodyGeo = new THREE.CylinderGeometry(0.62, 0.62, 1.7, 40); bodyGeo.rotateX(Math.PI / 2);
    const body = new THREE.Mesh(bodyGeo, steel); body.position.z = 0.95; src.add(body);
    src.add(this._edge('source', bodyGeo).translateZ(0.95));
    const noseGeo = new THREE.ConeGeometry(0.46, 0.7, 32); noseGeo.rotateX(-Math.PI / 2);
    const nose = new THREE.Mesh(noseGeo, dark); nose.position.z = 0.0; src.add(nose);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.06, 16, 48), new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 1.4 }));
    ring.position.z = 0.35; src.add(ring);
    this.tip = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 14), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }));
    this.tip.position.z = -0.3; src.add(this.tip);
    const stand = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.9, 0.6), steel); stand.position.set(0, -1.55, 0.95); src.add(stand);
    this.srcLight = new THREE.PointLight(0x38bdf8, 18, 14, 2); this.srcLight.position.z = -0.6; src.add(this.srcLight);
    this._tag(src, 'source'); S.add(src);

    // ---- barrier ----
    this.barrier = new THREE.Group();
    this.barMat = steel;
    this.barrierMesh = null; this.barrierEdges = null;
    S.add(this.barrier);
    for (const x of [-5.4, 5.4]) {
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.3, 1.2), dark); foot.position.set(x, -2.35, 0); this.barrier.add(foot);
    }
    this.shutterMat = new THREE.MeshStandardMaterial({ color: 0x3a4468, metalness: 0.3, roughness: 0.6, emissive: 0x5a1c1c, emissiveIntensity: 0.9 });
    this.shutters = { A: new THREE.Mesh(new THREE.BoxGeometry(0.46, 3.45, 0.14), this.shutterMat), B: new THREE.Mesh(new THREE.BoxGeometry(0.46, 3.45, 0.14), this.shutterMat) };
    this.barrier.add(this.shutters.A, this.shutters.B);
    this.detectors = { A: this._detector(), B: this._detector() };
    this.barrier.add(this.detectors.A.group, this.detectors.B.group);

    // ---- screen ----
    const scr = new THREE.Group(); scr.position.set(0, 0, GEOM.zScr);
    const frameGeo = new THREE.BoxGeometry(12.5, 4.9, 0.3);
    const frame = new THREE.Mesh(frameGeo, steel); frame.position.z = -0.17; scr.add(frame);
    scr.add(this._edge('screen', frameGeo, 0.32).translateZ(-0.17));
    this.tex = new THREE.CanvasTexture(this.screen.canvas);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    this.tex.anisotropy = 4;
    const face = new THREE.Mesh(new THREE.PlaneGeometry(12, 4.6), new THREE.MeshBasicMaterial({ map: this.tex, toneMapped: false }));
    scr.add(face);
    for (const x of [-5.6, 5.6]) { const foot = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.3, 1.2), dark); foot.position.set(x, -2.35, -0.3); scr.add(foot); }
    this._tag(scr, 'screen'); S.add(scr);
    this.texVer = this.screen.ver;

    // ---- particles, flashes, trails ----
    this.particles = pointsLayer(POOL, this.uniforms);
    this.flashLayer = pointsLayer(FLASH_N, this.flashUniforms);
    S.add(this.particles, this.flashLayer);
    this.fl = { life: new Float32Array(FLASH_N), x: new Float32Array(FLASH_N), y: new Float32Array(FLASH_N) };
    const tv = TRAIL_N * SEG * 2;
    this.trailGeo = new THREE.BufferGeometry();
    this.trailGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(tv * 3), 3));
    this.trailGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(tv * 3), 3));
    this.trailGeo.setDrawRange(0, 0);
    this.trailLines = new THREE.LineSegments(this.trailGeo, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    this.trailLines.frustumCulled = false;
    S.add(this.trailLines);
    this.showTrails = true;

    // ---- labels ----
    this.labels = {
      source: makeLabel('Particle source'), barrier: makeLabel('Double-slit barrier'),
      screen: makeLabel('Detection screen'), detector: makeLabel('Which-path detectors'),
    };
    this.labels.source.position.set(0, 1.5, GEOM.zSrc + 0.5);
    this.labels.barrier.position.set(0, 3.0, 0);
    this.labels.screen.position.set(0, 3.25, GEOM.zScr);
    this.labels.detector.position.set(3.9, 2.35, 0.6);
    for (const l of Object.values(this.labels)) S.add(l);
    this.showLabels = true;
  }

  _detector() {
    const group = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({ color: ORANGE.clone(), transparent: true, opacity: 0.7, toneMapped: false });
    const t = 0.07, w = 0.66, h = 3.7;
    const bars = [[t, h, 0, -(w - t) / 2], [t, h, 0, (w - t) / 2], [w, t, (h - t) / 2, 0], [w, t, -(h - t) / 2, 0]];
    for (const [bw, bh, y, x] of bars) { const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, t), mat); m.position.set(x, y, 0); group.add(m); }
    group.position.z = 0.36;
    this._tag(group, 'detector');
    return { group, mat };
  }

  _buildBarrier(dScene) {
    if (this.barrierMesh) { this.barrier.remove(this.barrierMesh, this.barrierEdges); this.barrierMesh.geometry.dispose(); this.barrierEdges.geometry.dispose(); this.pick = this.pick.filter((o) => o !== this.barrierMesh); }
    const W = 12, H = 4.6, hw = GEOM.slitW / 2, hh = GEOM.slitH / 2;
    const shape = new THREE.Shape();
    shape.moveTo(-W / 2, -H / 2); shape.lineTo(W / 2, -H / 2); shape.lineTo(W / 2, H / 2); shape.lineTo(-W / 2, H / 2); shape.closePath();
    for (const sx of [-dScene / 2, dScene / 2]) {
      const hole = new THREE.Path();
      hole.moveTo(sx - hw, -hh); hole.lineTo(sx - hw, hh); hole.lineTo(sx + hw, hh); hole.lineTo(sx + hw, -hh); hole.closePath();
      shape.holes.push(hole);
    }
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.36, bevelEnabled: false });
    geo.translate(0, 0, -0.18);
    this.barrierMesh = new THREE.Mesh(geo, this.barMat);
    this.barrierEdges = this._edge('barrier', geo, 0.3);
    this.barrier.add(this.barrierMesh, this.barrierEdges);
    this._tag(this.barrierMesh, 'barrier');
    this.pick = this.pick.filter((o, i, a) => a.indexOf(o) === i);
  }

  // ---------- state sync ----------
  setColor(lambda) {
    const c = wavelengthToRGB(lambda), m = Math.max(c[0], c[1], c[2], 0.001);
    const n = [0.25 + 0.75 * (c[0] / m), 0.25 + 0.75 * (c[1] / m), 0.25 + 0.75 * (c[2] / m)];
    this.uniforms.uColor.value.set(n[0], n[1], n[2]);
    this.flashUniforms.uColor.value.set(n[0], n[1], n[2]);
    this.tip.material.color.setRGB(n[0], n[1], n[2]);
    this.srcLight.color.setRGB(n[0], n[1], n[2]);
    this.trailRGB = n;
  }

  /** Called when d, lambda or the slit states change. */
  syncStatic(force) {
    const p = this.sim.p, dScene = p.d * GEOM.dScale;
    if (force || dScene !== this.builtD) {
      this.builtD = dScene;
      this._buildBarrier(dScene);
      for (const [k, s] of [['A', -1], ['B', 1]]) {
        this.shutters[k].position.set(s * dScene / 2, 0, 0);
        this.detectors[k].group.position.x = s * dScene / 2;
      }
    }
    if (force || this.lastLambda !== p.lambda) { this.lastLambda = p.lambda; this.setColor(p.lambda); }
  }

  pulse(side) { this.detPulse[side < 0 ? 'A' : 'B'] = 1; }

  addHit(h) {
    const i = this.flashCur; this.flashCur = (i + 1) % FLASH_N;
    this.fl.life[i] = 1; this.fl.x[i] = h.x; this.fl.y[i] = h.y;
    // trail: the path that was used (or the possible paths when both are open and indistinguishable)
    const dS = this.sim.p.d * GEOM.dScale, sz = GEOM.zSrc - 0.15, segs = [];
    const yv = h.y, hx = h.x, zs = GEOM.zScr;
    if (h.kind === 1) {
      for (const s of [-1, 1]) segs.push([0, 0, sz, s * dS / 2, yv, 0], [s * dS / 2, yv, 0, hx, yv, zs]);
    } else segs.push([0, 0, sz, h.aimX, yv, 0], [h.aimX, yv, 0, hx, yv, zs]);
    this.trails.push({ age: 0, segs, gain: h.kind === 1 ? 0.16 : 0.45 });
    if (this.trails.length > TRAIL_N) this.trails.shift();
  }

  clearTransient() { this.trails.length = 0; this.fl.life.fill(0); }

  setLabels(on) { this.showLabels = on; }
  setTrails(on) { this.showTrails = on; }

  setView(name) {
    const v = VIEWS[name]; if (!v) return;
    this.tween = { t: 0, fp: this.camera.position.clone(), ft: this.controls.target.clone(), tp: new THREE.Vector3(...v.pos), tt: new THREE.Vector3(...v.target) };
  }

  // ---------- events ----------
  _bindEvents() {
    const c = this.canvas;
    this._move = (e) => { const r = c.getBoundingClientRect(); this.ptr.x = ((e.clientX - r.left) / r.width) * 2 - 1; this.ptr.y = -((e.clientY - r.top) / r.height) * 2 + 1; this.ptr.dirty = true; };
    this._leave = () => { this.ptr.dirty = false; this._setHover(null); };
    this._down = (e) => { this.ptr.down = { x: e.clientX, y: e.clientY }; this._move(e); };
    this._up = (e) => {
      const d = this.ptr.down; this.ptr.down = null;
      if (!d || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 5) return;
      this._move(e); const part = this._pickPart(); this.onSelect(part);
    };
    this._lost = (e) => { e.preventDefault(); this.lost = true; this.onLost(); };
    c.addEventListener('pointermove', this._move);
    c.addEventListener('pointerleave', this._leave);
    c.addEventListener('pointerdown', this._down);
    c.addEventListener('pointerup', this._up);
    c.addEventListener('webglcontextlost', this._lost);
  }

  _pickPart() {
    this.ray.setFromCamera(new THREE.Vector2(this.ptr.x, this.ptr.y), this.camera);
    const targets = this.pick.filter((o) => o.visible !== false && !(o.userData.part === 'detector' && this.detAmt < 0.3));
    const hit = this.ray.intersectObjects(targets, true)[0];
    return hit ? hit.object.userData.part || null : null;
  }

  _setHover(part) {
    if (part === this.hover) return;
    this.hover = part; this.canvas.style.cursor = part ? 'pointer' : 'grab';
    this.onHover(part);
  }

  resize() {
    if (this.disposed) return;
    const w = Math.max(200, this.container.clientWidth), h = Math.max(200, this.container.clientHeight);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.uniforms.uScale.value = this.renderer.domElement.height / (2 * Math.tan(THREE.MathUtils.degToRad(this.camera.fov) / 2));
    this.render(0);
  }

  // ---------- per frame ----------
  update(dt) {
    if (this.disposed || this.lost) return;
    this.syncStatic(false);
    const sim = this.sim, p = sim.p;
    if (this.tween) {
      const T = this.tween; T.t = Math.min(1, T.t + dt / 0.9);
      const e = T.t < 0.5 ? 4 * T.t ** 3 : 1 - ((-2 * T.t + 2) ** 3) / 2;
      this.camera.position.lerpVectors(T.fp, T.tp, e); this.controls.target.lerpVectors(T.ft, T.tt, e);
      if (T.t >= 1) this.tween = null;
    }
    this.controls.update();

    if (this.ptr.dirty && !this.ptr.down) { this.ptr.dirty = false; this._setHover(this._pickPart()); }
    for (const k of Object.keys(this.hl)) {
      const target = this.hover === k ? 1 : 0;
      this.hl[k] += (target - this.hl[k]) * Math.min(1, dt * 12);
      if (this.edgeMats[k]) this.edgeMats[k].opacity = 0.28 + 0.62 * this.hl[k];
    }

    // shutters and detectors
    const shTarget = { A: p.slitA ? 0.001 : 1, B: p.slitB ? 0.001 : 1 };
    for (const k of ['A', 'B']) {
      this.shut[k] += (shTarget[k] - this.shut[k]) * Math.min(1, dt * 9);
      this.shutters[k].scale.y = Math.max(0.001, this.shut[k]);
      this.shutters[k].visible = this.shut[k] > 0.02;
    }
    this.detAmt += ((p.which ? 1 : 0) - this.detAmt) * Math.min(1, dt * 7);
    for (const k of ['A', 'B']) {
      this.detPulse[k] = Math.max(0, this.detPulse[k] - dt * 3.2);
      const d = this.detectors[k], pu = this.detPulse[k], hl = this.hl.detector;
      d.group.visible = this.detAmt > 0.02;
      d.mat.opacity = this.detAmt * Math.min(1, 0.55 + 0.45 * pu + 0.3 * hl);
      d.mat.color.copy(ORANGE).lerp(new THREE.Color(0xffffff), pu * 0.85);
      d.group.scale.set(1 + 0.18 * pu, 1, 1);
    }
    this.labels.detector.visible = this.showLabels && this.detAmt > 0.5;
    for (const k of ['source', 'barrier', 'screen']) this.labels[k].visible = this.showLabels;

    // particles
    const pos = this.particles.geometry.attributes.position, sz = this.particles.geometry.attributes.aSize, al = this.particles.geometry.attributes.aAlpha;
    const o = this.tmp; let n = 0;
    for (let i = 0; i < POOL; i++) {
      if (!sim.act[i]) continue;
      sim.state(i, o);
      pos.array[n * 3] = o.x; pos.array[n * 3 + 1] = o.y; pos.array[n * 3 + 2] = o.z;
      sz.array[n] = o.size * BASE; al.array[n] = o.alpha; n++;
    }
    this.particles.geometry.setDrawRange(0, n);
    pos.needsUpdate = sz.needsUpdate = al.needsUpdate = true;

    // flashes on the screen
    const fp = this.flashLayer.geometry.attributes.position, fs = this.flashLayer.geometry.attributes.aSize, fa = this.flashLayer.geometry.attributes.aAlpha;
    let m = 0;
    for (let i = 0; i < FLASH_N; i++) {
      if (this.fl.life[i] <= 0) continue;
      this.fl.life[i] = Math.max(0, this.fl.life[i] - dt * 2.4);
      const l = this.fl.life[i];
      fp.array[m * 3] = this.fl.x[i]; fp.array[m * 3 + 1] = this.fl.y[i]; fp.array[m * 3 + 2] = GEOM.zScr + 0.05;
      fs.array[m] = 0.25 + 1.1 * (1 - l); fa.array[m] = l * 0.9; m++;
    }
    this.flashLayer.geometry.setDrawRange(0, m);
    fp.needsUpdate = fs.needsUpdate = fa.needsUpdate = true;

    // trajectories
    const tp = this.trailGeo.attributes.position, tc = this.trailGeo.attributes.color;
    let v = 0;
    if (this.showTrails) {
      const rgb = this.trailRGB || [1, 1, 1];
      for (let t = this.trails.length - 1; t >= 0; t--) {
        const tr = this.trails[t]; tr.age += dt;
        const f = Math.max(0, 1 - tr.age / 1.6) * tr.gain;
        if (f <= 0) { this.trails.splice(t, 1); continue; }
        for (const s of tr.segs) {
          for (let e = 0; e < 2; e++) {
            const i = v * 3; tp.array[i] = s[e * 3]; tp.array[i + 1] = s[e * 3 + 1]; tp.array[i + 2] = s[e * 3 + 2];
            tc.array[i] = rgb[0] * f; tc.array[i + 1] = rgb[1] * f; tc.array[i + 2] = rgb[2] * f; v++;
          }
        }
      }
    } else this.trails.length = 0;
    this.trailGeo.setDrawRange(0, v);
    tp.needsUpdate = tc.needsUpdate = true;

    if (this.screen.ver !== this.texVer) { this.texVer = this.screen.ver; this.tex.needsUpdate = true; }
    this.render(dt);
    this.ready = true;
  }

  render() { if (!this.disposed && !this.lost) this.renderer.render(this.scene, this.camera); }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.ro.disconnect();
    const c = this.canvas;
    c.removeEventListener('pointermove', this._move); c.removeEventListener('pointerleave', this._leave);
    c.removeEventListener('pointerdown', this._down); c.removeEventListener('pointerup', this._up);
    c.removeEventListener('webglcontextlost', this._lost);
    this.controls.dispose();
    this.scene.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      const m = obj.material;
      if (m) for (const mm of Array.isArray(m) ? m : [m]) { if (mm.map) mm.map.dispose(); mm.dispose(); }
    });
    this.tex.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    c.remove();
  }
}