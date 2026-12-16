/**
 * gateDeep.js - university-style deep dive for each gate:
 * definition, formulas, action on states, Bloch picture, worked example, common mistake.
 */
const DEEP = {
  X: {
    def: 'The Pauli-X gate is the quantum analogue of the classical NOT gate. It is the Pauli matrix σ<sub>x</sub>, a unitary and Hermitian operator that exchanges the two computational basis states.',
    formulas: ['X = σ<sub>x</sub> = [[0, 1], [1, 0]]', 'X = |0⟩⟨1| + |1⟩⟨0|', 'X² = I and X† = X', 'Eigenstates: X|+⟩ = +|+⟩ and X|−⟩ = −|−⟩ (eigenvalues ±1)', 'R<sub>X</sub>(π) = e<sup>−iπX/2</sup> = −iX'],
    basis: ['X|0⟩ = |1⟩', 'X|1⟩ = |0⟩', 'X(α|0⟩ + β|1⟩) = β|0⟩ + α|1⟩'],
    bloch: 'Half-turn (π) about the x-axis: (x, y, z) → (x, −y, −z). The poles swap. |+⟩ and |−⟩ lie on the axis, so they stay fixed.',
    example: 'Take |ψ⟩ = 0.6|0⟩ + 0.8|1⟩. Then X|ψ⟩ = 0.8|0⟩ + 0.6|1⟩. P(0) changes from 0.36 to 0.64: the two probabilities are swapped.',
    mistake: 'X does not change |+⟩ at all (it is an eigenstate), even though it "flips" |0⟩ and |1⟩.',
  },
  Y: {
    def: 'The Pauli-Y gate is the Pauli matrix σ<sub>y</sub>. It flips the bit like X and also adds a phase factor of ±i. It is related to the others by Y = iXZ.',
    formulas: ['Y = σ<sub>y</sub> = [[0, −i], [i, 0]]', 'Y = −i|0⟩⟨1| + i|1⟩⟨0|', 'Y² = I and Y† = Y', 'Eigenstates: |+i⟩ (eigenvalue +1) and |−i⟩ (eigenvalue −1)', 'R<sub>Y</sub>(π) = −iY'],
    basis: ['Y|0⟩ = i|1⟩', 'Y|1⟩ = −i|0⟩', 'Y(α|0⟩ + β|1⟩) = −iβ|0⟩ + iα|1⟩'],
    bloch: 'Half-turn (π) about the y-axis: (x, y, z) → (−x, y, −z). |+⟩ goes to |−⟩, and the poles swap.',
    example: 'Y|+⟩ = (Y|0⟩ + Y|1⟩)/√2 = (i|1⟩ − i|0⟩)/√2 = −i|−⟩. The factor −i is a global phase, so the state is |−⟩.',
    mistake: 'Y|0⟩ is i|1⟩, not |1⟩. On |0⟩ the i is only a global phase, but inside a superposition it becomes a relative phase and does matter.',
  },
  Z: {
    def: 'The Pauli-Z gate (σ<sub>z</sub>) is the phase-flip gate. It leaves |0⟩ unchanged and multiplies |1⟩ by −1.',
    formulas: ['Z = σ<sub>z</sub> = [[1, 0], [0, −1]]', 'Z = |0⟩⟨0| − |1⟩⟨1|', 'Z² = I and Z† = Z', 'Eigenstates: |0⟩ (eigenvalue +1) and |1⟩ (eigenvalue −1)', 'HZH = X and R<sub>Z</sub>(π) = −iZ'],
    basis: ['Z|0⟩ = |0⟩', 'Z|1⟩ = −|1⟩', 'Z|+⟩ = |−⟩ and Z|−⟩ = |+⟩'],
    bloch: 'Half-turn (π) about the z-axis: (x, y, z) → (−x, −y, z). The height z stays the same, so probabilities do not change.',
    example: 'Z(0.6|0⟩ + 0.8|1⟩) = 0.6|0⟩ − 0.8|1⟩. P(0) = 0.36 and P(1) = 0.64 are unchanged, but the phase φ jumps by 180°.',
    mistake: 'Z looks like it "does nothing" because probabilities stay the same. It changes the relative phase, and a following H turns that into a measurable difference.',
  },
  H: {
    def: 'The Hadamard gate maps the computational basis {|0⟩, |1⟩} to the diagonal basis {|+⟩, |−⟩} and back. It creates an equal superposition from a basis state and is reversible.',
    formulas: ['H = (1/√2) [[1, 1], [1, −1]]', 'H = (X + Z)/√2', 'H² = I (H is its own inverse)', 'HXH = Z and HZH = X', 'H|x⟩ = (1/√2) Σ<sub>z∈{0,1}</sub> (−1)<sup>xz</sup> |z⟩'],
    basis: ['H|0⟩ = (|0⟩ + |1⟩)/√2 = |+⟩', 'H|1⟩ = (|0⟩ − |1⟩)/√2 = |−⟩', 'H|+⟩ = |0⟩ and H|−⟩ = |1⟩'],
    bloch: 'Half-turn (π) about the axis (x̂ + ẑ)/√2: (x, y, z) → (z, −y, x). It swaps the X and Z axes.',
    example: 'H|+⟩ = (1/2)[(|0⟩ + |1⟩) + (|0⟩ − |1⟩)] = |0⟩. The |1⟩ amplitudes cancel (+½ − ½ = 0). This cancellation is interference.',
    mistake: 'H does not make the qubit "random". It is a reversible rotation. Randomness only appears when you measure.',
  },
  S: {
    def: 'The S gate (phase gate) is the quarter-turn phase gate, S = √Z. It multiplies the |1⟩ amplitude by i and leaves |0⟩ unchanged.',
    formulas: ['S = [[1, 0], [0, i]] = diag(1, e<sup>iπ/2</sup>)', 'S² = Z and S⁴ = I', 'S† = diag(1, −i)', 'S = R<sub>Z</sub>(π/2) up to a global phase e<sup>iπ/4</sup>'],
    basis: ['S|0⟩ = |0⟩', 'S|1⟩ = i|1⟩', 'S|+⟩ = |+i⟩ and S|+i⟩ = |−⟩'],
    bloch: 'Quarter-turn (+90°) about the z-axis: (x, y, z) → (−y, x, z). It adds 90° to φ.',
    example: 'S|+⟩ = (|0⟩ + i|1⟩)/√2 = |+i⟩. P(0) = P(1) = 50% both before and after, but φ moves from 0° to 90°.',
    mistake: 'S is not its own inverse. To undo S you need S† (or apply S three more times, since S⁴ = I).',
  },
  T: {
    def: 'The T gate (π/8 gate) is an eighth-turn phase gate, T = √S. Together with H and CNOT it forms a universal gate set (Clifford + T).',
    formulas: ['T = [[1, 0], [0, e<sup>iπ/4</sup>]]', 'T² = S, T⁴ = Z, T⁸ = I', 'T† = diag(1, e<sup>−iπ/4</sup>)', 'T = R<sub>Z</sub>(π/4) up to a global phase e<sup>iπ/8</sup>'],
    basis: ['T|0⟩ = |0⟩', 'T|1⟩ = e<sup>iπ/4</sup>|1⟩ = ((1 + i)/√2)|1⟩', 'T|+⟩ = (|0⟩ + e<sup>iπ/4</sup>|1⟩)/√2, which has φ = 45°'],
    bloch: 'Eighth-turn (+45°) about the z-axis. It adds 45° to φ and keeps z fixed.',
    example: 'Apply T four times to |+⟩: φ = 4 × 45° = 180°, so the result is |−⟩. That is exactly Z|+⟩, because T⁴ = Z.',
    mistake: 'T is not a Clifford gate. Cliffords can be simulated efficiently on a classical computer, and T is what adds the extra power (and the extra cost in fault-tolerant machines).',
  },
  RX: {
    def: 'R<sub>X</sub>(θ) = e<sup>−iθX/2</sup> rotates the Bloch vector by the angle θ about the x-axis. It is the continuous version of X.',
    formulas: ['R<sub>X</sub>(θ) = cos(θ/2) I − i sin(θ/2) X', 'R<sub>X</sub>(θ) = [[cos(θ/2), −i sin(θ/2)], [−i sin(θ/2), cos(θ/2)]]', 'R<sub>X</sub>(θ₁) R<sub>X</sub>(θ₂) = R<sub>X</sub>(θ₁ + θ₂)', 'R<sub>X</sub>(π) = −iX and R<sub>X</sub>(2π) = −I (global phase only)'],
    basis: ['R<sub>X</sub>(θ)|0⟩ = cos(θ/2)|0⟩ − i sin(θ/2)|1⟩', 'P(1) = sin²(θ/2)', '|0⟩ = (0, 0, 1) moves to (0, −sin θ, cos θ)'],
    bloch: 'A rotation by θ about the x-axis. A vector on the x-axis (|+⟩ or |−⟩) does not move.',
    example: 'θ = 90°: R<sub>X</sub>(90°)|0⟩ = (|0⟩ − i|1⟩)/√2 = |−i⟩. P(1) = sin²45° = 1/2, and the vector ends on −Y.',
    mistake: 'A full 360° turn gives −I, not I. The state picks up a global phase of −1, which is invisible, so the Bloch vector returns to the same point.',
  },
  RY: {
    def: 'R<sub>Y</sub>(θ) = e<sup>−iθY/2</sup> rotates the Bloch vector by θ about the y-axis. Its matrix is real, so it moves states within the x–z plane.',
    formulas: ['R<sub>Y</sub>(θ) = cos(θ/2) I − i sin(θ/2) Y', 'R<sub>Y</sub>(θ) = [[cos(θ/2), −sin(θ/2)], [sin(θ/2), cos(θ/2)]]', 'R<sub>Y</sub>(θ₁) R<sub>Y</sub>(θ₂) = R<sub>Y</sub>(θ₁ + θ₂)', 'R<sub>Y</sub>(π) = −iY'],
    basis: ['R<sub>Y</sub>(θ)|0⟩ = cos(θ/2)|0⟩ + sin(θ/2)|1⟩', 'This sets the polar angle to θ with φ = 0', '|0⟩ = (0, 0, 1) moves to (sin θ, 0, cos θ)'],
    bloch: 'A rotation by θ about the y-axis. Starting at the north pole, the vector slides down the x–z plane toward +X.',
    example: 'R<sub>Y</sub>(90°)|0⟩ = (|0⟩ + |1⟩)/√2 = |+⟩ and R<sub>Y</sub>(180°)|0⟩ = |1⟩.',
    mistake: 'R<sub>Y</sub>(90°) and H both send |0⟩ to |+⟩, but they are different gates: H|+⟩ = |0⟩ while R<sub>Y</sub>(90°)|+⟩ = |1⟩.',
  },
  RZ: {
    def: 'R<sub>Z</sub>(θ) = e<sup>−iθZ/2</sup> rotates the Bloch vector by θ about the z-axis. It changes only the phase φ.',
    formulas: ['R<sub>Z</sub>(θ) = diag(e<sup>−iθ/2</sup>, e<sup>iθ/2</sup>)', 'R<sub>Z</sub>(θ) = e<sup>−iθ/2</sup> diag(1, e<sup>iθ</sup>)', 'Z ≃ R<sub>Z</sub>(π), S ≃ R<sub>Z</sub>(π/2), T ≃ R<sub>Z</sub>(π/4) (up to global phase)'],
    basis: ['R<sub>Z</sub>(θ)|0⟩ = e<sup>−iθ/2</sup>|0⟩ (only a global phase)', 'R<sub>Z</sub>(θ)|+⟩ = e<sup>−iθ/2</sup>(|0⟩ + e<sup>iθ</sup>|1⟩)/√2', 'so φ → φ + θ'],
    bloch: 'A rotation by θ about the vertical axis: φ → φ + θ while θ (polar) and z stay the same.',
    example: 'R<sub>Z</sub>(135°)|+⟩ has φ = 135° on the equator. P(0) = P(1) = 50% still.',
    mistake: 'R<sub>Z</sub> on |0⟩ or |1⟩ seems to do nothing. That is correct, because those states sit on the axis. Use it on superpositions.',
  },
};

export const deepHTML = (name) => {
  const d = DEEP[name];
  if (!d) return '';
  const li = (a) => a.map((t) => `<li><span class="f">${t}</span></li>`).join('');
  return `<details class="deep" open><summary>Deep dive: the ${name} gate</summary>
    <h5>Definition</h5><p>${d.def}</p>
    <h5>Key formulas</h5><ul>${li(d.formulas)}</ul>
    <h5>Action on states</h5><ul>${li(d.basis)}</ul>
    <h5>On the Bloch sphere</h5><p>${d.bloch}</p>
    <h5>Worked example</h5><p>${d.example}</p>
    <h5>Common mistake</h5><p>${d.mistake}</p></details>`;
};