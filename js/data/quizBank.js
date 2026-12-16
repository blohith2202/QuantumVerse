/** quizBank.js - 14 questions per level. Each quiz picks 10 at random and shuffles the options. */
export const LEVELS = {
  easy:   { name: 'Easy',   color: '#14b8a6', desc: 'Core ideas: qubit, superposition, measurement, basic gates.' },
  medium: { name: 'Medium', color: '#2563eb', desc: 'Matrices, phase, Bloch coordinates, two-qubit gates.' },
  hard:   { name: 'Hard',   color: '#7c3aed', desc: 'Exam level: multi-step calculations and identities.' },
};

export const QUOTES = {
  easy:   ['A journey of a thousand miles begins with a single step.', 'Lao Tzu (attributed)'],
  medium: ['It does not matter how slowly you go as long as you do not stop.', 'Confucius (attributed)'],
  hard:   ['What I cannot create, I do not understand.', 'Richard Feynman (written on his blackboard)'],
};

/** Where to revise each topic */
export const FOCUS = {
  'Qubits': ['#bit-vs-qubit', 'Lesson 1: Bit vs qubit'],
  'Superposition': ['#superposition', 'Lesson 2: Superposition'],
  'Math': ['#amplitudes', 'Lesson 3: Amplitudes'],
  'Bloch sphere': ['#bloch', 'Lesson 4: The Bloch sphere'],
  'Phase': ['#phase', 'Lesson 5: Phase'],
  'Gates': ['gates.html', 'Gate Library'],
  'Measurement': ['#measurement', 'Lesson 7: Measurement and shots'],
  'Entanglement': ['roadmap.html#phase-3', 'Roadmap, Month 3: Bell states and CNOT'],
};

export const BANK = {
  easy: [
    ['Qubits', 'Which pair are the two computational basis states of a qubit?', '|0⟩ and |1⟩', ['|+⟩ and |−⟩ only', '0.5 and 1', '|x⟩ and |y⟩'], 'The computational (Z) basis is {|0⟩, |1⟩}. Every qubit state is a combination of these two.'],
    ['Superposition', 'A qubit in the state α|0⟩ + β|1⟩ with both α ≠ 0 and β ≠ 0 is in a…', 'Superposition', ['Classical state', 'Measured state', 'Error state'], 'A linear combination of both basis states is a superposition.'],
    ['Measurement', 'Measuring a qubit in the computational basis always gives…', 'Either 0 or 1', ['A value between 0 and 1', 'Both 0 and 1 together', 'The numbers α and β'], 'Measurement returns one definite outcome. The amplitudes only set the probabilities.'],
    ['Superposition', 'The normalisation condition for α|0⟩ + β|1⟩ is…', '|α|² + |β|² = 1', ['α + β = 1', 'α · β = 1', '|α| + |β| = 1'], 'The probabilities |α|² and |β|² must add up to 1.'],
    ['Measurement', 'For |ψ⟩ = α|0⟩ + β|1⟩, the probability of measuring 0 is…', '|α|²', ['α', '|β|²', 'α + β'], 'Born rule: P(0) = |α|².'],
    ['Bloch sphere', 'Which point on the Bloch sphere is |0⟩?', 'North pole', ['South pole', '+X axis', '+Y axis'], '|0⟩ is the north pole (+Z) and |1⟩ is the south pole.'],
    ['Gates', 'The X gate is the quantum version of the classical…', 'NOT gate', ['AND gate', 'OR gate', 'XOR gate'], 'X swaps |0⟩ and |1⟩, exactly like NOT.'],
    ['Gates', 'Which gate turns |0⟩ into (|0⟩ + |1⟩)/√2?', 'Hadamard (H)', ['Pauli-X', 'Pauli-Z', 'S gate'], 'H creates the equal superposition |+⟩ from |0⟩.'],
    ['Bloch sphere', 'The Bloch sphere is used to visualise…', 'Every pure state of one qubit', ['Every state of many qubits', 'Classical bits', 'Only measured results'], 'Each point on the surface is one pure single-qubit state.'],
    ['Qubits', 'Which physical system can be used as a qubit?', 'The polarisation of a single photon', ['A light bulb', 'A coin lying on a table', 'A 5 V wire'], 'Photon polarisation, electron spin and superconducting circuits are real qubits.'],
    ['Measurement', 'After a measurement gives the result 1, the qubit is in the state…', '|1⟩', ['|0⟩', '|+⟩', 'The same superposition as before'], 'Measurement collapses the state to the observed basis state.'],
    ['Measurement', 'Why do quantum computers run a circuit for many shots?', 'Each shot is random, so repeating estimates the probabilities', ['One shot damages the qubit', 'The sphere needs many points', 'Gates only work in batches'], 'One outcome tells you almost nothing. Statistics over many shots reveal P(0) and P(1).'],
    ['Entanglement', 'The Bell state (|00⟩ + |11⟩)/√2 is an example of…', 'An entangled state', ['A product state', 'A classical mixture', 'A single-qubit state'], 'It cannot be written as (state of qubit 1) ⊗ (state of qubit 2).'],
    ['Superposition', 'For (|0⟩ + |1⟩)/√2, the probability of measuring 0 is…', '50%', ['0%', '25%', '100%'], '|1/√2|² = 1/2.'],
  ],
  medium: [
    ['Math', 'What is the inner product ⟨0|1⟩?', '0', ['1', '−1', '1/√2'], '|0⟩ and |1⟩ are orthogonal.'],
    ['Gates', 'What does the Z gate do to |+⟩?', 'Turns it into |−⟩', ['Turns it into |1⟩', 'Leaves it unchanged', 'Turns it into |0⟩'], 'Z|+⟩ = (|0⟩ − |1⟩)/√2 = |−⟩.'],
    ['Gates', 'What is the result of applying H twice (H·H)?', 'The identity I', ['X', 'Z', 'H again'], 'H² = I. H is its own inverse.'],
    ['Phase', 'Which two states give the same Z-basis probabilities but differ in phase?', '|+⟩ and |−⟩', ['|0⟩ and |1⟩', '|0⟩ and |+⟩', '|1⟩ and |−⟩'], 'Both give 50/50, but their relative phase differs by 180°.'],
    ['Bloch sphere', 'What are the Bloch coordinates (x, y, z) of |+i⟩?', '(0, 1, 0)', ['(1, 0, 0)', '(0, 0, 1)', '(0, −1, 0)'], '|+i⟩ lies on the +Y axis.'],
    ['Gates', 'S · S equals which gate?', 'Z', ['X', 'T', 'H'], 'S = diag(1, i), so S² = diag(1, −1) = Z.'],
    ['Math', 'For |ψ⟩ = 0.6|0⟩ + 0.8|1⟩, what is P(1)?', '64%', ['80%', '36%', '8%'], '|0.8|² = 0.64.'],
    ['Gates', 'Which matrix is the Z gate?', '[[1, 0], [0, −1]]', ['[[0, 1], [1, 0]]', '[[1, 1], [1, −1]]/√2', '[[1, 0], [0, i]]'], 'Z = diag(1, −1).'],
    ['Entanglement', 'CNOT with control |1⟩ and target |0⟩ (input |10⟩) gives…', '|11⟩', ['|10⟩', '|00⟩', '|01⟩'], 'The target flips when the control is 1.'],
    ['Entanglement', 'H on qubit 0, then CNOT (0 → 1), applied to |00⟩ produces…', '(|00⟩ + |11⟩)/√2', ['(|01⟩ + |10⟩)/√2', '|11⟩', '(|00⟩ + |01⟩)/√2'], 'This is the Bell state Φ⁺.'],
    ['Bloch sphere', 'In cos(θ/2)|0⟩ + e^{iφ} sin(θ/2)|1⟩, θ = 90° gives P(0) =', '50%', ['0%', '75%', '100%'], 'cos²(45°) = 1/2.'],
    ['Math', 'A unitary matrix U satisfies…', 'U†U = I', ['U² = I', 'U = U†', 'det U = 0'], 'Unitaries preserve norms, so probabilities still add up to 1.'],
    ['Gates', 'The T gate multiplies |1⟩ by…', 'e^{iπ/4}', ['i', '−1', 'e^{iπ/2}'], 'T = diag(1, e^{iπ/4}) and T² = S.'],
    ['Phase', 'Multiplying the whole state by e^{iγ} (a global phase) changes…', 'Nothing measurable', ['All probabilities', 'Only P(0)', 'The Bloch vector'], 'A global phase cannot be observed and does not move the Bloch vector.'],
  ],
  hard: [
    ['Math', 'Compute H|−⟩.', '|1⟩', ['|0⟩', '|+⟩', '−|0⟩'], 'H|−⟩ = (1/2)[(|0⟩ + |1⟩) − (|0⟩ − |1⟩)] = |1⟩.'],
    ['Gates', 'Which identity is correct?', 'HZH = X', ['HXH = Y', 'HZH = Z', 'HXH = X'], 'H swaps the X and Z axes, so conjugating Z by H gives X.'],
    ['Gates', 'R_Y(π/2)|0⟩ equals…', '(|0⟩ + |1⟩)/√2', ['(|0⟩ − |1⟩)/√2', '|1⟩', '(|0⟩ + i|1⟩)/√2'], 'R_Y(θ)|0⟩ = cos(θ/2)|0⟩ + sin(θ/2)|1⟩. With θ = π/2 this is |+⟩.'],
    ['Math', 'The eigenvalues of the Pauli-X matrix are…', '+1 and −1', ['0 and 1', '+i and −i', '1 and 2'], 'det(X − λI) = λ² − 1 = 0.'],
    ['Entanglement', 'Which two-qubit state is entangled?', '(|00⟩ + |11⟩)/√2', ['(|00⟩ + |01⟩)/√2', '|+⟩ ⊗ |+⟩', '|01⟩'], 'The others factorise into single-qubit states. The Bell state cannot.'],
    ['Entanglement', 'In (|00⟩ + |11⟩)/√2 the first qubit is measured and gives 1. The second qubit is then…', '|1⟩ with certainty', ['|0⟩ with certainty', '50/50 random', '|+⟩'], 'The state collapses to |11⟩.'],
    ['Bloch sphere', 'For |ψ⟩ = √(1/3)|0⟩ + √(2/3)|1⟩, the polar angle θ is about…', '109.5°', ['54.7°', '70.5°', '120°'], 'cos²(θ/2) = 1/3 gives θ/2 ≈ 54.74°, so θ ≈ 109.5°.'],
    ['Phase', 'Start in |+⟩, apply S, then H. What is P(0)?', '50%', ['0%', '25%', '100%'], 'S|+⟩ = |+i⟩ and H|+i⟩ = ((1+i)|0⟩ + (1−i)|1⟩)/2, so P(0) = |1+i|²/4 = 1/2.'],
    ['Gates', 'T⁴ equals…', 'Z', ['S', 'X', 'I'], 'T² = S and S² = Z, so T⁴ = Z.'],
    ['Measurement', '|0⟩ is measured in the X basis {|+⟩, |−⟩}. P(+) is…', '50%', ['0%', '100%', '25%'], '|⟨+|0⟩|² = |1/√2|² = 1/2.'],
    ['Math', 'Y|+⟩ equals (up to a global phase)…', '|−⟩', ['|+⟩', '|0⟩', '|1⟩'], 'Y|+⟩ = (i|1⟩ − i|0⟩)/√2 = −i|−⟩.'],
    ['Bloch sphere', 'On the Bloch sphere, the Hadamard gate is a π rotation about the axis…', '(x̂ + ẑ)/√2', ['ŷ', 'ẑ', '(x̂ + ŷ)/√2'], 'H swaps x and z and flips y, which is a half-turn about the diagonal between X and Z.'],
    ['Entanglement', 'CNOT with control in |+⟩ and target in |0⟩ outputs…', '(|00⟩ + |11⟩)/√2', ['|+⟩|0⟩', '|0⟩|+⟩', '(|01⟩ + |10⟩)/√2'], 'CNOT(|+⟩|0⟩) = (|00⟩ + |11⟩)/√2.'],
    ['Math', 'In vector form, |0⟩ ⊗ |1⟩ = |01⟩ is…', '(0, 1, 0, 0)ᵀ', ['(1, 0, 0, 0)ᵀ', '(0, 0, 1, 0)ᵀ', '(0, 0, 0, 1)ᵀ'], 'The basis order is |00⟩, |01⟩, |10⟩, |11⟩, so |01⟩ is the second entry.'],
  ],
};