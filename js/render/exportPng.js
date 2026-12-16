/**
 * exportPng.js
 * Exports the REAL current Bloch sphere (same drawing code as the screen),
 * with your camera angle and your current state vector. Not a screenshot.
 */
import { drawBloch } from './bloch.js';

/**
 * options:
 *   size         pixel width/height of the sphere area (default 2000)
 *   background   'white' | 'transparent'
 *   annotations  true/false   θ arc, φ arc, projection lines
 *   caption      array of text lines (e.g. state, angles) or null
 *   title        text at top-left or null
 */
export function renderExportCanvas(view, vector, options = {}) {
  const { size = 2000, background = 'white', annotations = true, caption = null, title = null } = options;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = caption ? Math.round(size * 1.125) : size;
  drawBloch(canvas.getContext('2d'), canvas.width, canvas.height, view, vector, {
    annotations,
    background: background === 'white' ? '#ffffff' : null,
    title,
    caption,
  });
  return canvas;
}

export function exportPng(view, vector, options = {}, filename = 'quantumverse-bloch-sphere.png') {
  const canvas = renderExportCanvas(view, vector, options);
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) return reject(new Error('PNG export failed'));
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = filename;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      resolve(url);
    }, 'image/png');
  });
}