// Run with:  node js\photoelectric\physics.check.mjs
import {
  HC_EV_NM, METALS, freqFromWavelength, photonEnergyEV, thresholdFreq, thresholdWavelengthNm,
  canEmit, kmaxEV, stoppingPotential, collectionFraction, photocurrent, sampleKE,
} from './physics.mjs';

let bad = 0;
const check = (name, ok) => { console.log((ok ? 'PASS  ' : 'FAIL  ') + name); if (!ok) bad++; };
const near = (a, b, tol = 1e-3) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));

const cs = METALS.cesium.phi, na = METALS.sodium.phi, zn = METALS.zinc.phi, cu = METALS.copper.phi;
const f400 = freqFromWavelength(400), f250 = freqFromWavelength(250), f650 = freqFromWavelength(650);

check('h*c = 1239.84 eV nm', near(HC_EV_NM, 1239.84, 1e-5));
check('400 nm photon = 3.0996 eV', near(photonEnergyEV(f400), 3.0996));
check('Cesium threshold frequency = 5.17e14 Hz', near(thresholdFreq(cs), 5.1745e14));
check('Cesium threshold wavelength = 579.4 nm', near(thresholdWavelengthNm(cs), 579.36, 1e-3));

check('Cesium at 400 nm: Kmax = 0.9596 eV', near(kmaxEV(f400, cs), 0.9596));
check('Sodium at 400 nm: Kmax = 0.3496 eV', near(kmaxEV(f400, na), 0.3496));
check('Zinc at 400 nm: no emission (visible light too weak)', !canEmit(f400, zn) && kmaxEV(f400, zn) === 0);
check('Zinc at 250 nm: Kmax = 0.6294 eV', near(kmaxEV(f250, zn), 0.6294));
check('Copper at 250 nm: Kmax = 0.3094 eV', near(kmaxEV(f250, cu), 0.3094));

check('Below threshold: zero current even at full intensity', photocurrent({ f: f650, phi: cs, intensity: 100, volts: 0 }) === 0);
check('Exactly at threshold: emission allowed, Kmax = 0', canEmit(thresholdFreq(cs), cs) && kmaxEV(thresholdFreq(cs), cs) < 1e-6);

const k = kmaxEV(f400, cs);
check('Intensity 50 -> current 50', near(photocurrent({ f: f400, phi: cs, intensity: 50, volts: 0 }), 50));
check('Intensity 100 -> current 100', near(photocurrent({ f: f400, phi: cs, intensity: 100, volts: 0 }), 100));
check('Kmax does not depend on intensity', kmaxEV(f400, cs) === k);

check('Stopping potential equals Kmax', stoppingPotential(f400, cs) === k);
check('Current is zero at V = -Vs', collectionFraction(f400, cs, -k) === 0);
check('Current is 25% at V = -Vs/2', near(collectionFraction(f400, cs, -k / 2), 0.25));
check('Accelerating voltage: all electrons collected', collectionFraction(f400, cs, 3) === 1);
check('Light OFF: zero current', photocurrent({ f: f400, phi: cs, intensity: 100, volts: 0, lightOn: false }) === 0);

let max = 0, sum = 0; const N = 100000;
for (let i = 0; i < N; i++) { const e = sampleKE(k); if (e > max) max = e; sum += e; }
check('Sampled electron energies never exceed Kmax', max <= k);
check('Mean sampled energy = Kmax / 3', Math.abs(sum / N / k - 1 / 3) < 0.01);

console.log(bad ? `\n${bad} check(s) FAILED` : '\nAll checks passed');
process.exit(bad ? 1 : 0);