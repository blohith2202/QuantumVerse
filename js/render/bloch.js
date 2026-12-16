/**
 * bloch.js
 * Draws the Bloch sphere on a <canvas> (or any 2D context, e.g. for PNG export).
 * It only DRAWS. It never changes the quantum state.
 *
 *   drawBloch(ctx, width, height, view, vector, options)
 *     view   = { yaw, pitch, zoom }   camera (changed by camera.js)
 *     vector = [x, y, z]              Bloch vector to display
 */
import { anglesOf } from '../core/qubit.js';

const DEG = Math.PI / 180;
const FONT = 'Inter, system-ui, "Segoe UI", sans-serif';

export const DEFAULT_VIEW = Object.freeze({ yaw: -2.0, pitch: 0.3, zoom: 1 });
export const createView = () => ({ ...DEFAULT_VIEW });
export const screenScale = () => 0.85 * Math.min(window.devicePixelRatio || 1, 3);
/** Make the canvas bitmap match its on-screen size (sharp on retina screens). */
export function fitCanvas(canvas) {
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  const w = Math.round(canvas.clientWidth * dpr);
  const h = Math.round(canvas.clientHeight * dpr);
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
}

/**
 * options:
 *   annotations  true  -> θ arc, φ arc and projection lines
 *   background   null (transparent) or a colour such as '#ffffff'
 *   title        string drawn top-left (export only)
 *   caption      array of text lines drawn at the bottom (export only)
 */
export function drawBloch(ctx, W, H, view, vector, options = {}) {
  const { annotations = true, background = null, title = null, caption = null } = options;

  const s = options.scale ?? Math.min(W, H) / 760;   // scale for line widths and fonts                    // scale for line widths and fonts
  const R = Math.min(W, H) * (caption || title ? 0.30 : 0.33) * view.zoom;  // sphere radius in pixels (a bit smaller when exporting with text)
  const cx = W / 2;
  const cy = caption ? H * 0.48 : H * 0.5;

  // --- 3D -> 2D camera: rotate about Z (yaw) then tilt (pitch); orthographic ---
  const cw = Math.cos(view.yaw), sw = Math.sin(view.yaw);
  const cp = Math.cos(view.pitch), sp = Math.sin(view.pitch);
  /** returns [screenX, screenY, depth]; depth < 0 means "towards the viewer" */
  const project = (x, y, z) => {
    const x1 = x * cw - y * sw;
    const y1 = x * sw + y * cw;
    return [cx + x1 * R, cy - (y1 * sp + z * cp) * R, y1 * cp - z * sp];
  };

  const font = (weight, px) => `${weight} ${px * s}px ${FONT}`;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (background) { ctx.fillStyle = background; ctx.fillRect(0, 0, W, H); }

  // --- soft ground shadow ---
  let g = ctx.createRadialGradient(cx, cy + R * 1.22, 0, cx, cy + R * 1.22, R);
  g.addColorStop(0, 'rgba(37,99,235,0.22)');
  g.addColorStop(1, 'rgba(37,99,235,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(cx, cy + R * 1.22, R * 0.95, R * 0.17, 0, 0, Math.PI * 2); ctx.fill();

  // --- line helpers: pass = 'back' | 'front' | 'all' (decides which side is drawn) ---
  let pass = 'back';
  const seg = (a, b, color, width, alpha = 1, dashed = false) => {
    const p = project(...a), q = project(...b);
    const isFront = p[2] + q[2] < 0;
    if (pass === 'back' && isFront) return;
    if (pass === 'front' && !isFront) return;
    ctx.globalAlpha = pass === 'all' && !isFront ? alpha * 0.45 : alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = width * s;
    ctx.setLineDash(dashed ? [7 * s, 6 * s] : []);
    ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
  };
  const curve = (f, n, color, width, alpha, dashed) => {
    let prev = f(0);
    for (let i = 1; i <= n; i++) { const next = f(i / n); seg(prev, next, color, width, alpha, dashed); prev = next; }
  };
  const gridLines = () => {
    // latitude circles
    for (const z of [-0.866, -0.5, 0, 0.5, 0.866]) {
      const r = Math.sqrt(1 - z * z);
      curve((t) => [r * Math.cos(t * 2 * Math.PI), r * Math.sin(t * 2 * Math.PI), z], 72, '#3b6fd8', z ? 1 : 2.2, z ? 0.42 : 0.85);
    }
    // longitude circles (every 30°)
    for (let k = 0; k < 6; k++) {
      const m = (k * Math.PI) / 6;
      curve((t) => {
        const a = t * 2 * Math.PI;
        return [Math.cos(a) * Math.cos(m), Math.cos(a) * Math.sin(m), Math.sin(a)];
      }, 72, '#3b6fd8', 1, 0.4);
    }
    // axes
    for (const e of [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) {
      seg(e.map((v) => -1.22 * v), e.map((v) => 1.22 * v), '#1e3a8a', 2, 0.8);
    }
  };

  // 1) back half of the grid  2) glass body on top  3) front half of the grid
  pass = 'back'; gridLines();

  ctx.globalAlpha = 1; ctx.setLineDash([]);
  g = ctx.createRadialGradient(cx - 0.35 * R, cy - 0.4 * R, R * 0.05, cx, cy, R);
  g.addColorStop(0, 'rgba(255,255,255,0.95)');
  g.addColorStop(0.45, 'rgba(191,219,254,0.55)');
  g.addColorStop(1, 'rgba(96,165,250,0.40)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(37,99,235,0.55)'; ctx.lineWidth = 2 * s; ctx.stroke();
  // specular highlight
  g = ctx.createRadialGradient(cx - 0.42 * R, cy - 0.5 * R, 0, cx - 0.42 * R, cy - 0.5 * R, R * 0.45);
  g.addColorStop(0, 'rgba(255,255,255,0.75)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(cx - 0.42 * R, cy - 0.5 * R, R * 0.45, 0, Math.PI * 2); ctx.fill();

  pass = 'front'; gridLines();

  // --- labels ---
  ctx.setLineDash([]); ctx.globalAlpha = 1; ctx.textBaseline = 'middle';
  const label = (text, p3, color, px, weight = '700', dx = 0, dy = 0, align = 'center') => {
    const q = project(...p3);
    ctx.textAlign = align; ctx.fillStyle = color; ctx.font = font(weight, px);
    ctx.fillText(text, q[0] + dx * s, q[1] + dy * s);
  };
  const NAVY = '#0f1f4d', INK = '#42527a';
  label('Z', [0, 0, 1.4], NAVY, 24, '800');
  label('|0⟩  north pole', [0, 0, 1.4], INK, 14, '600', 20, 0, 'left');
  label('|1⟩  south pole', [0, 0, -1.4], INK, 14, '600');
  label('X', [1.4, 0, 0], NAVY, 24, '800');   label('|+⟩',  [1.4, 0, 0], INK, 14, '600', 0, 24);
  label('Y', [0, 1.4, 0], NAVY, 24, '800');   label('|+i⟩', [0, 1.4, 0], INK, 14, '600', 0, 24);

  // --- annotations: projection lines and angle arcs ---
  const v = vector;
  const { theta, phi } = anglesOf(v);
  const horizontal = Math.hypot(v[0], v[1]);
  pass = 'all';
  if (annotations) {
    if (horizontal > 0.03) {
      seg([0, 0, 0], [v[0], v[1], 0], '#2563eb', 1.6, 0.7, true);   // shadow on the equator plane
      seg(v, [v[0], v[1], 0], '#2563eb', 1.6, 0.7, true);           // drop line
    }
    if (theta > 1 && theta < 179 && horizontal > 0.03) {            // polar angle arc (orange)
      const arc = (t) => { const u = theta * DEG * t; return [0.4 * Math.sin(u) * Math.cos(phi * DEG), 0.4 * Math.sin(u) * Math.sin(phi * DEG), 0.4 * Math.cos(u)]; };
      curve(arc, 30, '#f59e0b', 3.5, 1);
      const m = arc(0.5);
      label(`θ = ${Math.round(theta)}°`, [m[0] * 1.55, m[1] * 1.55, m[2] * 1.55], '#d97706', 17, '700', -6, -6);
    }
    if (phi > 1 && horizontal > 0.12) {                             // azimuthal arc (purple)
      curve((t) => [0.3 * Math.cos(phi * DEG * t), 0.3 * Math.sin(phi * DEG * t), 0], 30, '#7c3aed', 3.5, 1);
      const m = (phi * DEG) / 2;
      label(`φ = ${Math.round(phi)}°`, [0.52 * Math.cos(m), 0.52 * Math.sin(m), 0], '#6d28d9', 17, '700');
    }
  }

  // --- the state vector with an arrowhead ---
  const O = project(0, 0, 0), T = project(...v);
  const len = Math.hypot(T[0] - O[0], T[1] - O[1]);
  ctx.setLineDash([]);
  if (len > 2) {
    ctx.globalAlpha = T[2] > 0.15 ? 0.7 : 1;                        // slightly faded if pointing away
    const ang = Math.atan2(T[1] - O[1], T[0] - O[0]);
    const head = 18 * s;
    ctx.strokeStyle = '#2563eb'; ctx.lineWidth = 4.5 * s;
    ctx.beginPath(); ctx.moveTo(O[0], O[1]);
    ctx.lineTo(T[0] - Math.cos(ang) * head * 0.8, T[1] - Math.sin(ang) * head * 0.8); ctx.stroke();
    ctx.fillStyle = '#1d4ed8';
    ctx.beginPath(); ctx.moveTo(T[0], T[1]);
    ctx.lineTo(T[0] - Math.cos(ang - 0.35) * head, T[1] - Math.sin(ang - 0.35) * head);
    ctx.lineTo(T[0] - Math.cos(ang + 0.35) * head, T[1] - Math.sin(ang + 0.35) * head);
    ctx.closePath(); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#fff'; ctx.strokeStyle = '#2563eb'; ctx.lineWidth = 3 * s;
  ctx.beginPath(); ctx.arc(O[0], O[1], 4.5 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();   // origin
  ctx.fillStyle = '#2563eb';
  ctx.beginPath(); ctx.arc(T[0], T[1], 6 * s, 0, Math.PI * 2); ctx.fill();                   // tip dot

  // --- title and caption (used by PNG export) ---
  if (title) { ctx.textAlign = 'left'; ctx.fillStyle = NAVY; ctx.font = font('800', 24); ctx.fillText(title, 40 * s, 46 * s); }
  if (caption && caption.length) {
    ctx.textAlign = 'center';
    caption.forEach((line, i) => {
      const fromBottom = caption.length - 1 - i;
      ctx.font = font(i === 0 ? '700' : '500', i === 0 ? 21 : 17);
      ctx.fillStyle = i === 0 ? NAVY : INK;
      ctx.fillText(line, W / 2, H - (46 + fromBottom * 34) * s);
    });
  }
  ctx.restore();
}