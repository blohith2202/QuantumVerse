/**
 * camera.js
 * Mouse + touch camera control for the Bloch sphere:
 *   drag = rotate, wheel = zoom, two-finger pinch = zoom, double-click = reset.
 * Pointer Events handle mouse, pen and touch with the same code.
 */
import { DEFAULT_VIEW } from './bloch.js';

const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));

/**
 * @param canvas   the <canvas> element
 * @param view     the shared camera object { yaw, pitch, zoom } (modified in place)
 * @param onChange called after every camera change so the caller can redraw
 * @returns { reset, destroy }
 */
export function attachCamera(canvas, view, onChange) {
  const pointers = new Map();     // active fingers / mouse: id -> [x, y]
  let pinchDistance = 0;
  let vel = { x: 0, y: 0 };       // spin speed for a gentle "glide" after release
  let raf = 0;

  const rotate = (dx, dy) => {
    view.yaw += dx * 0.008;
    view.pitch = clamp(view.pitch + dy * 0.008, -1.5, 1.5);
  };
  const zoomBy = (factor) => { view.zoom = clamp(view.zoom * factor, 0.5, 2.5); };

  function glide() {
    if (pointers.size || (Math.abs(vel.x) < 0.05 && Math.abs(vel.y) < 0.05)) { raf = 0; return; }
    rotate(vel.x, vel.y);
    vel.x *= 0.93; vel.y *= 0.93;
    onChange();
    raf = requestAnimationFrame(glide);
  }

  const onDown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, [e.clientX, e.clientY]);
    vel = { x: 0, y: 0 };
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      pinchDistance = Math.hypot(a[0] - b[0], a[1] - b[1]);
    }
  };
  const onMove = (e) => {
    if (!pointers.has(e.pointerId)) return;
    const [px, py] = pointers.get(e.pointerId);
    pointers.set(e.pointerId, [e.clientX, e.clientY]);
    if (pointers.size === 1) {
      const dx = e.clientX - px, dy = e.clientY - py;
      rotate(dx, dy);
      vel = { x: dx, y: dy };
    } else if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (pinchDistance) zoomBy(d / pinchDistance);
      pinchDistance = d;
    }
    onChange();
  };
  const onUp = (e) => {
    pointers.delete(e.pointerId);
    pinchDistance = 0;
    if (!pointers.size && !raf) raf = requestAnimationFrame(glide);
  };
  const onWheel = (e) => { e.preventDefault(); zoomBy(Math.exp(-e.deltaY * 0.001)); onChange(); };
  const reset = () => { Object.assign(view, DEFAULT_VIEW); vel = { x: 0, y: 0 }; onChange(); };

  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onUp);
  canvas.addEventListener('wheel', onWheel, { passive: false });
  canvas.addEventListener('dblclick', reset);

  return {
    reset,
    destroy() {
      cancelAnimationFrame(raf);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
      canvas.removeEventListener('wheel', onWheel);
      canvas.removeEventListener('dblclick', reset);
    },
  };
}