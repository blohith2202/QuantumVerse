/**
 * sphereView.js
 * One call gives any <canvas> a working Bloch sphere (drawing + drag/zoom camera).
 * Used by the Lab, Gate Library, Learn and Experiments pages.
 */
import { drawBloch, createView, fitCanvas, screenScale } from './bloch.js';
import { attachCamera } from './camera.js';

export function createSphereView(canvas, { vector = [0, 0, 1], annotations = true } = {}) {
  const view = createView();
  let vec = vector;
  let ann = annotations;

  const draw = () => {
    fitCanvas(canvas);
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawBloch(ctx, canvas.width, canvas.height, view, vec, { annotations: ann, scale: screenScale() });
  };
  const cam = attachCamera(canvas, view, draw);
  window.addEventListener('resize', draw);
  document.addEventListener('fullscreenchange', draw);
  draw();

  return {
    view,
    draw,
    get vector() { return vec; },
    setVector(v) { vec = v; draw(); },
    resetView() { cam.reset(); },
    setAnnotations(a) { ann = a; draw(); },
  };
}