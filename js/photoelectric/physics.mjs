/**
 * physics.mjs - idealised photoelectric-effect model for the QuantumVerse lab.
 * Pure functions only (no DOM, no Three.js), so every number on screen can be checked.
 * All results are ILLUSTRATIVE simulation values, not real laboratory measurements.
 */

// Exact SI constants (2019 definition) and electron mass
export const H = 6.62607015e-34;      // Planck constant, J s
export const Q = 1.602176634e-19;     // elementary charge, C
export const C = 299792458;           // speed of light, m/s
export const ME = 9.1093837015e-31;   // electron mass, kg
export const H_EV = H / Q;                    // Planck constant in eV s (about 4.1357e-15)
export const HC_EV_NM = (H * C / Q) * 1e9;    // h*c in eV nm (about 1239.84)

// Approximate work functions (eV) of clean polycrystalline surfaces.
// Published values vary a little between sources and surface conditions;
// change them here and the whole lab follows.
export const METALS = {
  cesium:    { id: 'cesium',    name: 'Cesium',    symbol: 'Cs', phi: 2.14 },
  potassium: { id: 'potassium', name: 'Potassium', symbol: 'K',  phi: 2.30 },
  sodium:    { id: 'sodium',    name: 'Sodium',    symbol: 'Na', phi: 2.75 },
  zinc:      { id: 'zinc',      name: 'Zinc',      symbol: 'Zn', phi: 4.33 },
  copper:    { id: 'copper',    name: 'Copper',    symbol: 'Cu', phi: 4.65 },
};

export const WAVELENGTH_RANGE = { min: 200, max: 800 };  // nm (ultraviolet to near infrared)
export const VOLTAGE_RANGE = { min: -5, max: 5 };        // volts

/* ---- conversions ---- */
export const freqFromWavelength = (nm) => C / (nm * 1e-9);
export const wavelengthFromFreq = (f) => (C / f) * 1e9;

/* ---- core formulas ---- */
export const photonEnergyEV = (f) => (H * f) / Q;                  // E = h f
export const thresholdFreq = (phi) => (phi * Q) / H;               // f0 = phi / h
export const thresholdWavelengthNm = (phi) => HC_EV_NM / phi;

const EPS = 1e-9;  // tolerance so f exactly at threshold is not lost to rounding
export const canEmit = (f, phi) => photonEnergyEV(f) >= phi * (1 - EPS);
export const kmaxEV = (f, phi) => (canEmit(f, phi) ? Math.max(0, photonEnergyEV(f) - phi) : 0);  // Kmax = h f - phi
export const stoppingPotential = (f, phi) => kmaxEV(f, phi);       // e Vs = Kmax  (volts == eV for one electron)
export const speedFromKE = (keEV) => Math.sqrt((2 * keEV * Q) / ME);   // m/s, non-relativistic

/**
 * Emitted electrons have kinetic energies between 0 and Kmax with density
 * p(K) = 2 (Kmax - K) / Kmax^2  (illustrative model). Inverse-CDF sampling:
 */
export const sampleKE = (kmax, u = Math.random()) => kmax * (1 - Math.sqrt(1 - u));

/**
 * Fraction of emitted electrons that reach the collector.
 * volts >= 0: accelerating or zero field, all collected (saturation).
 * volts < 0 : retarding, only electrons with K > |V| arrive -> (1 - |V|/Kmax)^2, zero at |V| >= Vs.
 */
export function collectionFraction(f, phi, volts) {
  if (volts >= 0) return 1;
  const k = kmaxEV(f, phi);
  if (k <= 0) return 0;
  const r = Math.abs(volts) / k;
  return r >= 1 ? 0 : Math.pow(1 - r, 2);
}

/** Photocurrent in relative units (0-100): intensity is the relative photon arrival rate. */
export function photocurrent({ f, phi, intensity, volts, lightOn = true }) {
  if (!lightOn || !canEmit(f, phi)) return 0;
  return intensity * collectionFraction(f, phi, volts);
}

/** Everything the dashboard shows, from the control state. */
export function evaluate({ metal, freq, intensity, volts, lightOn }) {
  const phi = METALS[metal].phi;
  const above = canEmit(freq, phi);
  const kmax = kmaxEV(freq, phi);
  return {
    metal, phi, freq, intensity, volts, lightOn,
    wavelengthNm: wavelengthFromFreq(freq),
    photonEV: photonEnergyEV(freq),
    f0: thresholdFreq(phi),
    lambda0Nm: thresholdWavelengthNm(phi),
    aboveThreshold: above,
    emits: lightOn && above,
    kmax,
    Vs: kmax,
    emissionRate: lightOn && above ? intensity : 0,   // relative electrons per second
    current: photocurrent({ f: freq, phi, intensity, volts, lightOn }),
  };
}

/* ---- data for the three graphs ---- */
export function curveCurrentVsIntensity(s, n = 21) {
  const phi = METALS[s.metal].phi;
  return Array.from({ length: n }, (_, i) => {
    const intensity = (100 * i) / (n - 1);
    return { x: intensity, y: photocurrent({ f: s.freq, phi, intensity, volts: s.volts, lightOn: s.lightOn }) };
  });
}
export function curveKmaxVsFrequency(metal, n = 61) {
  const phi = METALS[metal].phi;
  const f1 = freqFromWavelength(WAVELENGTH_RANGE.max), f2 = freqFromWavelength(WAVELENGTH_RANGE.min);
  return Array.from({ length: n }, (_, i) => {
    const f = f1 + ((f2 - f1) * i) / (n - 1);
    return { x: f, y: kmaxEV(f, phi) };
  });
}
export function curveCurrentVsVoltage(s, n = 101) {
  const phi = METALS[s.metal].phi;
  return Array.from({ length: n }, (_, i) => {
    const volts = VOLTAGE_RANGE.min + ((VOLTAGE_RANGE.max - VOLTAGE_RANGE.min) * i) / (n - 1);
    return { x: volts, y: photocurrent({ f: s.freq, phi, intensity: s.intensity, volts, lightOn: s.lightOn }) };
  });
}