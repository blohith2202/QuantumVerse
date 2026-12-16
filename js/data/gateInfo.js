/**
 * gateInfo.js
 * All text about the gates + helpers that COMPUTE tables and explanations
 * from the real matrices (so the page can never disagree with the maths).
 */
import { matrixOf, rotationOf, applyGate, gateLabel, DEG } from '../core/gates.js';
import { fromAngles, normalize, blochVector, namedPoint, formatKet, probabilities } from '../core/qubit.js';
import { format } from '../core/complex.js';

export const GATES = {
  X: { cls: 'x', title: 'Pauli-X', short: 'NOT', family: 'Pauli', axis: 'X', angle: '180° (π)',
    tagline: 'The quantum NOT gate.',
    plain: 'X swaps |0⟩ and |1⟩, exactly like a classical NOT. A superposition α|0⟩ + β|1⟩ becomes β|0⟩ + α|1⟩: the two amplitudes trade places.',
    picture: 'A half-turn about the X axis. The north and south poles trade places.',
    remember: 'X swaps the two amplitudes.',
    uses: 'Flipping a qubit, preparing |1⟩, building larger gates.',
    pretty: ['0', '1', '1', '0'] },
  Y: { cls: 'y', title: 'Pauli-Y', short: 'Pauli-Y', family: 'Pauli', axis: 'Y', angle: '180° (π)',
    tagline: 'A flip that also adds a quarter-turn of phase.',
    plain: 'Y flips |0⟩ and |1⟩ like X, but it also multiplies by i or −i. On the sphere it is a half-turn about the Y axis.',
    picture: 'A half-turn about the Y axis. The north and south poles swap, and |+⟩ goes to |−⟩.',
    remember: 'Y is X and Z combined (up to a global phase).',
    uses: 'Error correction, symmetric tests of the other Pauli gates.',
    pretty: ['0', '−i', 'i', '0'] },
  Z: { cls: 'z', title: 'Pauli-Z', short: 'Phase flip', family: 'Pauli', axis: 'Z', angle: '180° (π)',
    tagline: 'Flips the sign of |1⟩. Probabilities stay the same.',
    plain: 'Z leaves |0⟩ alone and turns |1⟩ into −|1⟩. Measuring right after Z shows no difference, but the phase φ jumps by 180°, so |+⟩ becomes |−⟩.',
    picture: 'A half-turn about the vertical Z axis. The vector spins to the opposite side at the same height.',
    remember: 'Z changes phase, not probabilities.',
    uses: 'Phase kickback, Grover search, turning |+⟩ into |−⟩.',
    pretty: ['1', '0', '0', '−1'] },
  H: { cls: 'h', title: 'Hadamard', short: 'Superposition', family: 'Hadamard', axis: 'X+Z diagonal', angle: '180° (π)',
    tagline: 'The superposition maker.',
    plain: 'H turns |0⟩ into an equal blend |+⟩ and |1⟩ into |−⟩. It is the first gate of almost every quantum algorithm because it creates superposition.',
    picture: 'A half-turn about the diagonal axis halfway between X and Z. North pole goes to +X, south pole to −X.',
    remember: 'H swaps the Z axis with the X axis.',
    uses: 'Creating superposition, switching between the Z basis and the X basis.',
    pretty: ['1/√2', '1/√2', '1/√2', '−1/√2'] },
  S: { cls: 's', title: 'S (phase gate)', short: '√Z · 90°', family: 'Phase', axis: 'Z', angle: '90° (π/2)',
    tagline: 'A quarter-turn of phase.',
    plain: 'S multiplies |1⟩ by i. It adds 90° to the phase φ and leaves probabilities alone. Applying S twice gives Z.',
    picture: 'A quarter-turn about the Z axis. |+⟩ moves to |+i⟩.',
    remember: 'S · S = Z.',
    uses: 'Moving states around the equator, building the Clifford gates.',
    pretty: ['1', '0', '0', 'i'] },
  T: { cls: 't', title: 'T (π/8 gate)', short: '√S · 45°', family: 'Phase', axis: 'Z', angle: '45° (π/4)',
    tagline: 'An eighth-turn of phase.',
    plain: 'T multiplies |1⟩ by e^(iπ/4) and adds 45° to φ. Applying T twice gives S. T is the gate that makes the standard gate set universal.',
    picture: 'An eighth-turn about the Z axis. |+⟩ moves half-way to |+i⟩.',
    remember: 'T · T = S.',
    uses: 'Universal quantum computing, fault-tolerant circuits.',
    pretty: ['1', '0', '0', 'e<sup>iπ/4</sup>'] },
  RX: { cls: 'rx', title: 'Rotation about X', short: 'X-rotation', family: 'Rotation', axis: 'X', angle: 'θ (you choose)',
    tagline: 'Rotate by any angle about X.',
    plain: 'RX(θ) is the general X rotation. RX(180°) acts like X, and RX(90°) is a quarter-turn that takes |0⟩ to |−i⟩.',
    picture: 'Choose θ with the slider. The vector turns by θ about the X axis.',
    remember: 'RX(180°) = X (up to a global phase).',
    uses: 'Variational circuits, precise single-qubit control.',
    pretty: ['cos(θ/2)', '−i sin(θ/2)', '−i sin(θ/2)', 'cos(θ/2)'] },
  RY: { cls: 'ry', title: 'Rotation about Y', short: 'Y-rotation', family: 'Rotation', axis: 'Y', angle: 'θ (you choose)',
    tagline: 'Rotate by any angle about Y.',
    plain: 'RY(θ) rotates about Y. RY(90°) takes |0⟩ to |+⟩, so it can also make an equal superposition. Its matrix has only real numbers.',
    picture: 'Choose θ with the slider. The vector turns by θ about the Y axis.',
    remember: 'RY(θ)|0⟩ moves straight down the x–z plane.',
    uses: 'Preparing any state with real amplitudes, machine-learning circuits.',
    pretty: ['cos(θ/2)', '−sin(θ/2)', 'sin(θ/2)', 'cos(θ/2)'] },
  RZ: { cls: 'rz', title: 'Rotation about Z', short: 'Z-rotation', family: 'Rotation', axis: 'Z', angle: 'θ (you choose)',
    tagline: 'Rotate the phase by any angle.',
    plain: 'RZ(θ) spins the vector about the vertical axis, so it changes φ by θ. On |0⟩ or |1⟩ nothing moves, because those sit on the axis.',
    picture: 'Choose θ with the slider. The vector circles the Z axis at constant height.',
    remember: 'S = RZ(90°) and T = RZ(45°) (up to global phase).',
    uses: 'Phase control, quantum Fourier transform.',
    pretty: ['e<sup>−iθ/2</sup>', '0', '0', 'e<sup>iθ/2</sup>'] },
};

/** The six standard inputs used in tables and demos. */
export const INPUTS = [
  { label: '|0⟩', theta: 0, phi: 0 },   { label: '|1⟩', theta: 180, phi: 0 },
  { label: '|+⟩', theta: 90, phi: 0 },  { label: '|−⟩', theta: 90, phi: 180 },
  { label: '|+i⟩', theta: 90, phi: 90 }, { label: '|−i⟩', theta: 90, phi: 270 },
];

export const matrixHTML = (cells) => `<div class="matrix">${cells.map((t) => `<span>${t}</span>`).join('')}</div>`;
export const numericMatrixCells = (name, deg = 0) => matrixOf(name, deg).flat().map((z) => format(z, 3));

const pc = (p) => `${(Math.round(p * 1000) / 10).toFixed(1)}%`;

/** Input → output table, computed from the real matrix (global phase removed). */
export function truthTable(name, deg = 0) {
  return INPUTS.map(({ label, theta, phi }) => {
    const out = normalize(applyGate(name, fromAngles(theta, phi), deg));
    const v = blochVector(out);
    const pr = probabilities(out);
    const np = namedPoint(v);
    return { input: label, output: np ? np.ket : formatKet(out), p0: pr.p0, p1: pr.p1, vector: v };
  });
}

/** Plain-language sentence(s) about what a gate just did to a state. */
export function describeStep(name, deg, before, after) {
  const g = GATES[name];
  const { angle } = rotationOf(name, deg);
  const vb = blochVector(before), va = blochVector(after);
  const moved = Math.hypot(va[0] - vb[0], va[1] - vb[1], va[2] - vb[2]) > 1e-6;
  const pb = probabilities(before), pa = probabilities(after);
  const shown = Math.round((angle / DEG) * 10) / 10;
  let s = `<b>${gateLabel(name, deg)}</b> turns the Bloch vector by <b>${shown}°</b> about the <b>${g.axis}</b> axis. `;
  if (Math.abs(Math.sin(angle / 2)) < 1e-9) s += 'A turn of 0° or 360° leaves the vector where it was (the matrix only adds a global phase).';
  else if (!moved) s += 'The vector already sits on that axis, so it does not move. At most a <i>global phase</i> changed, and a global phase can never be measured.';
  else if (Math.abs(pb.p0 - pa.p0) < 1e-9) s += `Probabilities stay at ${pc(pa.p0)} / ${pc(pa.p1)}. Only the phase φ changed: the vector slid around a circle of constant height.`;
  else s += `Probabilities changed: P(0) ${pc(pb.p0)} → ${pc(pa.p0)}, P(1) ${pc(pb.p1)} → ${pc(pa.p1)}.`;
  return s;
}