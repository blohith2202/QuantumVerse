/**
 * phaseWheel.js
 * Draws the phase angle φ as a needle on a circle (0° to the right, counter-clockwise).
 * φ is the relative phase between the |0⟩ and |1⟩ amplitudes.
 */
import { fitCanvas } from '../render/bloch.js';

const DEG = Math.PI / 180;

export function createPhaseWheel(canvas, textEl) {
  function draw(phi, defined) {
    fitCanvas(canvas);
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const k = W / 190, cx = W / 2, cy = H / 2, r = W * 0.33;
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = 'round';

    ctx.strokeStyle = '#c9d6f5'; ctx.lineWidth = 2 * k;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = i * 30 * DEG;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r * 0.9, cy - Math.sin(a) * r * 0.9);
      ctx.lineTo(cx + Math.cos(a) * r, cy - Math.sin(a) * r);
      ctx.stroke();
    }
    ctx.fillStyle = '#42527a'; ctx.font = `600 ${12 * k}px Inter, system-ui, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    [['0°', 0], ['90°', 90], ['180°', 180], ['270°', 270]].forEach(([t, d]) => {
      ctx.fillText(t, cx + Math.cos(d * DEG) * (r + 20 * k), cy - Math.sin(d * DEG) * (r + 20 * k));
    });

    if (defined) {
      ctx.strokeStyle = '#7c3aed'; ctx.lineWidth = 5 * k;
      ctx.beginPath(); ctx.arc(cx, cy, r * 0.45, 0, -phi * DEG, true); ctx.stroke();
      ctx.lineWidth = 3.5 * k;
      const x = cx + Math.cos(phi * DEG) * r, y = cy - Math.sin(phi * DEG) * r;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(x, y); ctx.stroke();
      ctx.fillStyle = '#7c3aed'; ctx.beginPath(); ctx.arc(x, y, 6 * k, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = '#9aa7c7'; ctx.font = `700 ${13 * k}px Inter, system-ui, sans-serif`;
      ctx.fillText('undefined', cx, cy);
    }
    ctx.fillStyle = '#0f1f4d';
    ctx.beginPath(); ctx.arc(cx, cy, 4 * k, 0, Math.PI * 2); ctx.fill();

    if (textEl) {
      textEl.textContent = defined
        ? `φ = ${Math.round(phi)}°`
        : 'φ is undefined at the poles: |0⟩ and |1⟩ have no relative phase.';
    }
  }
  return { draw };
}