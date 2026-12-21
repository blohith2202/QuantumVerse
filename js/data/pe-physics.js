/** pe-physics.js - photoelectric effect formulas. SI units; energies in eV. */
export const H = 6.62607015e-34;   // Planck constant, J s
export const E = 1.602176634e-19;  // elementary charge, C (also J per eV)
export const C = 299792458;        // speed of light, m/s
export const IMAX = 10;            // illustrative scale: 100 % intensity -> 10 µA

// Approximate textbook work functions (eV). Real values vary with surface condition.
export const METALS = { Cesium: 2.14, Sodium: 2.75, Zinc: 4.3, Copper: 4.7, Potassium: 2.3 };
export const METAL_COLOR = { Cesium: '#e8c77d', Sodium: '#cfd3dc', Zinc: '#9fb0bf', Copper: '#c8743f', Potassium: '#d9dbe4' };

export const photonEV = (f) => (H * f) / E;                       // E = hf (in eV)
export const threshold = (phi) => (phi * E) / H;                  // f0 = phi / h
export const kmax = (f, phi) => Math.max(0, photonEV(f) - phi);   // Kmax = hf - phi (in eV)
export const waveNm = (f) => (C / f) * 1e9;
export const freqFromNm = (nm) => C / (nm * 1e-9);

/** Photocurrent in µA. Illustrative curve: flat when accelerating, falls to 0 at V = -Vs (eVs = Kmax). */
export function current(Is, K, V) {
  if (Is <= 0) return 0;
  if (V >= 0) return Is;
  if (-V >= K) return 0;
  return Is * (1 + V / K) ** 2;
}
export function calc({ metal, f, I, V }) {
  const phi = METALS[metal], Eph = photonEV(f), f0 = threshold(phi), K = kmax(f, phi);
  const Is = K > 0 && I > 0 ? (IMAX * I) / 100 : 0;      // saturation current ~ photon flux (intensity)
  return { phi, f, lambda: waveNm(f), Eph, f0, K, Vs: K, Is, V, cur: current(Is, K, V), emits: Is > 0 };
}

export function wlColor(nm) {
  let r = 0, g = 0, b = 0;
  if (nm < 380) return '#b49bff';                 // ultraviolet (invisible, shown violet)
  if (nm < 440) { r = (440 - nm) / 60; b = 1; }
  else if (nm < 490) { g = (nm - 440) / 50; b = 1; }
  else if (nm < 510) { g = 1; b = (510 - nm) / 20; }
  else if (nm < 580) { r = (nm - 510) / 70; g = 1; }
  else if (nm < 645) { r = 1; g = (645 - nm) / 65; }
  else if (nm <= 780) r = 1;
  else return '#ff5a4a';                          // infrared (invisible, shown red)
  return `rgb(${(r * 255) | 0},${(g * 255) | 0},${(b * 255) | 0})`;
}
export const band = (nm) => (nm < 380 ? 'Ultraviolet' : nm < 450 ? 'Violet' : nm < 495 ? 'Blue' : nm < 570 ? 'Green' : nm < 590 ? 'Yellow' : nm < 620 ? 'Orange' : nm <= 780 ? 'Red' : 'Infrared');