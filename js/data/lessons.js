/**
 * lessons.js  -  ALL the text of the Learn page.
 * Each lesson has sections. k = idea | math | try | deep.   demo = name of a live demo in learn.js.
 * To add a lesson later: copy one block, change the text. Nothing else to edit.
 */
export const LESSONS = [
  /* ------------------------------------------------------------------ 1 */
  { id: 'classical-vs-quantum', title: 'Classical vs quantum computers',
    goal: 'See what is really different, using one worked example.',
    sections: [
      { k: 'idea', title: 'The big picture', open: true, html: `
        <p>A <b>classical computer</b> stores information in <b>bits</b>. A bit is a tiny switch that is either <b>0</b> or <b>1</b>. Photos, games and this website are all built from billions of bits that flip in a fixed, predictable way.</p>
        <p>A <b>quantum computer</b> stores information in <b>qubits</b>. A qubit can be 0, 1, or a precisely described <b>blend</b> of both. Qubits can also be <b>entangled</b>, so a group of them behaves as one object. Quantum gates then steer these amplitudes so that <b>wrong answers cancel and right answers grow</b>.</p>
        <div class="lq-callout"><b>One example: the phone-book problem.</b> A phone book has <b>1,000,000</b> numbers in random order and you want the owner of one number. Nothing is sorted, so you cannot do better than looking.
          <ul><li><b>Classical:</b> check entries one by one. On average you need <b>N/2 = 500,000</b> lookups.</li>
          <li><b>Quantum (Grover's algorithm, 1996):</b> put every entry into superposition, then repeat a small trick that uses <i>interference</i> to boost the right entry. You need about <b>(π/4)·√N ≈ 785</b> steps.</li></ul>
          This is a <b>quadratic</b> speed-up. It is not magic: the machine does <i>not</i> read all answers at once. A measurement gives only one result, so the algorithm must make the right answer the most likely one first.</div>
        <div class="table-wrap"><table class="table lq-table">
          <thead><tr><th></th><th>Classical computer</th><th>Quantum computer</th></tr></thead>
          <tbody>
            <tr><td><b>Basic unit</b></td><td>Bit: 0 or 1</td><td>Qubit: α|0⟩ + β|1⟩</td></tr>
            <tr><td><b>n units hold</b></td><td>One of 2<sup>n</sup> values at a time</td><td>2<sup>n</sup> amplitudes at once</td></tr>
            <tr><td><b>Operations</b></td><td>Logic gates (AND, OR, NOT)</td><td>Reversible rotations (unitary gates)</td></tr>
            <tr><td><b>Reading the result</b></td><td>Exact and repeatable</td><td>Random with set probabilities, state collapses</td></tr>
            <tr><td><b>Copying</b></td><td>Free (Ctrl+C)</td><td>Impossible for an unknown state (no-cloning)</td></tr>
            <tr><td><b>Errors</b></td><td>Very rare</td><td>Frequent, need error correction</td></tr>
            <tr><td><b>Best at</b></td><td>Everyday computing</td><td>A few special problems: simulation, factoring, search</td></tr>
            <tr><td><b>Hardware</b></td><td>Silicon transistors</td><td>Superconducting circuits, trapped ions, photons, atoms</td></tr>
          </tbody></table></div>` },
      { k: 'math', title: 'The maths', html: `
        <p>With <b>n bits</b> you hold <b>one</b> of 2<sup>n</sup> possible strings, for example 101. With <b>n qubits</b> the state is a list of <b>2<sup>n</sup> complex amplitudes</b>, one per string:</p>
        <div class="lq-formula">|ψ⟩ = c<sub>000</sub>|000⟩ + c<sub>001</sub>|001⟩ + … + c<sub>111</sub>|111⟩ &nbsp;&nbsp; with &nbsp; Σ |c<sub>x</sub>|² = 1</div>
        <p>Searching N unsorted items:</p>
        <div class="lq-formula">Classical average = N / 2 &nbsp;&nbsp;&nbsp; Quantum (Grover) ≈ (π/4)·√N</div>
        <p>For N = 1,000,000 the ratio is 500,000 / 785 ≈ <b>637</b> times fewer steps. As N grows the advantage grows like 0.64·√N.</p>` },
      { k: 'try', title: 'Try it: how big is the gap?', open: true, demo: 'search' },
      { k: 'deep', title: 'Common myths', html: `
        <ul>
          <li><b>"A quantum computer tries every answer at once and picks the best."</b> No. It holds all amplitudes at once, but measuring returns one outcome. Useful algorithms use interference to make that outcome the right one.</li>
          <li><b>"It will replace your laptop."</b> No. For email, video and games a classical machine is better, cheaper and more reliable.</li>
          <li><b>"Quantum is always faster."</b> No. Only a few problems are known to speed up. The biggest practical one is <b>factoring</b> (Shor, 1994), which threatens today's public-key encryption.</li>
          <li><b>"Classical computers cannot simulate qubits."</b> They can, but every extra qubit <i>doubles</i> the memory needed. That is why simulating about 50 qubits already becomes extremely hard (see the last lesson).</li>
        </ul>` },
    ] },

  /* ------------------------------------------------------------------ 2 */
  { id: 'wave-particle', title: 'Wave–particle duality and the double-slit experiment',
    goal: 'Understand why quantum objects are neither simple waves nor simple balls.',
    sections: [
      { k: 'idea', title: 'Two faces of one thing', open: true, html: `
        <p>Everyday waves (water, sound) spread out, overlap and form <b>interference</b> patterns. Everyday particles (sand, balls) are lumps that land in one place. Quantum objects such as light and electrons show <b>both</b> behaviours. This is called <b>wave–particle duality</b>.</p>
        <p>The best way to see it is the <b>double-slit experiment</b>:</p>
        <ol>
          <li>Send particles one at a time toward a wall with two narrow slits, and put a screen behind it.</li>
          <li>Each particle lands at <b>one single spot</b>. That is particle behaviour.</li>
          <li>After thousands of particles, the spots form <b>bright and dark stripes</b>. That is wave behaviour, even though only one particle was ever in the machine at a time.</li>
          <li>Now add a detector that records <b>which slit</b> each particle used. The stripes <b>vanish</b>.</li>
        </ol>
        <p>The lesson: each particle is described by an <b>amplitude</b> for each path. If the paths are <i>indistinguishable</i>, the amplitudes add and interfere. If something records the path, they cannot add and the stripes disappear.</p>
        <div class="table-wrap"><table class="table lq-table">
          <thead><tr><th>Year</th><th>Experiment</th><th>What it showed</th></tr></thead>
          <tbody>
            <tr><td>1801</td><td>Young's double slit with light</td><td>Light behaves as a wave</td></tr>
            <tr><td>1905</td><td>Einstein, photoelectric effect</td><td>Light comes in packets (photons)</td></tr>
            <tr><td>1924</td><td>de Broglie's proposal</td><td>Matter should have a wavelength</td></tr>
            <tr><td>1927</td><td>Davisson and Germer</td><td>Electrons diffract from a crystal</td></tr>
            <tr><td>1989</td><td>Tonomura et al.</td><td>Single electrons build up an interference pattern dot by dot</td></tr>
            <tr><td>1999</td><td>Arndt, Zeilinger et al.</td><td>Even C<sub>60</sub> molecules interfere</td></tr>
          </tbody></table></div>` },
      { k: 'math', title: 'The maths', html: `
        <div class="lq-formula">E = h·f &nbsp;&nbsp;&nbsp; p = h / λ &nbsp;&nbsp;&nbsp; λ = h / p</div>
        <p>E is photon energy, f frequency, p momentum, λ wavelength and <b>h = 6.626 × 10<sup>−34</sup> J·s</b> is Planck's constant. The last formula is the <b>de Broglie wavelength</b>.</p>
        <div class="lq-formula">Photoelectric effect: &nbsp; K<sub>max</sub> = h·f − φ</div>
        <p>Light only ejects electrons if each photon has enough energy (h·f above the metal's work function φ). Brighter light of too low a frequency does nothing. A wave picture cannot explain that, but a photon picture can.</p>
        <p><b>Two paths.</b> With amplitudes ψ<sub>1</sub> and ψ<sub>2</sub> for the two slits:</p>
        <div class="lq-formula">Both paths open: &nbsp; P = |ψ<sub>1</sub> + ψ<sub>2</sub>|² = |ψ<sub>1</sub>|² + |ψ<sub>2</sub>|² + <b>2 Re(ψ<sub>1</sub>* ψ<sub>2</sub>)</b></div>
        <div class="lq-formula">Path recorded: &nbsp; P = |ψ<sub>1</sub>|² + |ψ<sub>2</sub>|² &nbsp; (no interference term)</div>
        <p>The extra term is the interference. Fringe spacing on the screen is about Δy ≈ λL / d (L = distance to the screen, d = slit separation).</p>
        <p><b>Numbers.</b> An electron accelerated through 100 V has λ ≈ 0.12 nm, similar to the spacing of atoms, so crystals diffract it. A 0.145 kg baseball at 40 m/s has λ = h/p ≈ 1 × 10<sup>−34</sup> m, far too small to ever show wave behaviour.</p>
        <div class="lq-formula">Heisenberg: &nbsp; Δx · Δp ≥ ħ / 2</div>` },
      { k: 'try', title: 'Try it: the double-slit experiment', open: true, demo: 'doubleslit' },
      { k: 'deep', title: 'Why this matters for quantum computing', html: `
        <ul>
          <li><b>Interference is the engine.</b> Quantum algorithms steer amplitudes the way you steer water waves: some paths reinforce, others cancel.</li>
          <li><b>The particle does not "split in half".</b> You never see half an electron. The <i>amplitude</i> goes down both paths, the electron is found in one place.</li>
          <li><b>Recording information destroys interference.</b> This is why qubits must be isolated from their surroundings. Stray interactions act like tiny which-path detectors. This loss is called <b>decoherence</b>, and it is the main enemy of quantum computers.</li>
        </ul>` },
    ] },

  /* ------------------------------------------------------------------ 3 */
  { id: 'superposition', title: 'Superposition and the qubit',
    goal: 'Describe a qubit with two amplitudes and place it on the Bloch sphere.',
    sections: [
      { k: 'idea', title: 'What superposition means', open: true, html: `
        <p>A qubit's state is a pair of numbers called <b>amplitudes</b>: how much |0⟩ and how much |1⟩ it contains. A <b>superposition</b> is any state where both amplitudes are non-zero.</p>
        <p><b>Analogy:</b> a coin lying on a table is heads or tails (a bit). A coin spinning in the air is "in between" until it lands (a qubit). The analogy has one flaw: a spinning coin is secretly heads or tails and we just don't know. A qubit is different. Interference experiments show that <i>both</i> amplitudes are really present and can cancel each other.</p>
        <p>Because the two probabilities must add up to 100%, every qubit state can be drawn as a point on a sphere, the <b>Bloch sphere</b>:</p>
        <ul>
          <li><b>North pole = |0⟩</b>, <b>south pole = |1⟩</b>.</li>
          <li>The <b>equator</b> holds the equal 50/50 superpositions: |+⟩, |−⟩, |+i⟩, |−i⟩.</li>
          <li><b>θ</b> (down from the north pole) sets the probabilities. <b>φ</b> (around the vertical axis) is the <b>phase</b>.</li>
        </ul>` },
      { k: 'math', title: 'The maths', html: `
        <div class="lq-formula">|ψ⟩ = α|0⟩ + β|1⟩ &nbsp;&nbsp; with &nbsp; |α|² + |β|² = 1</div>
        <p>Using the two Bloch angles (ignoring an unobservable global phase):</p>
        <div class="lq-formula">|ψ⟩ = cos(θ/2) |0⟩ + e<sup>iφ</sup> sin(θ/2) |1⟩</div>
        <div class="lq-formula">(x, y, z) = (sin θ cos φ, sin θ sin φ, cos θ)</div>
        <div class="lq-formula">P(0) = cos²(θ/2) &nbsp;&nbsp;&nbsp; P(1) = sin²(θ/2)</div>
        <p>Six landmark states:</p>
        <div class="lq-formula">|+⟩ = (|0⟩ + |1⟩)/√2 &nbsp; |−⟩ = (|0⟩ − |1⟩)/√2 &nbsp; |+i⟩ = (|0⟩ + i|1⟩)/√2 &nbsp; |−i⟩ = (|0⟩ − i|1⟩)/√2</div>
        <p><b>Two qubits</b> need four amplitudes: |ψ⟩ = c<sub>00</sub>|00⟩ + c<sub>01</sub>|01⟩ + c<sub>10</sub>|10⟩ + c<sub>11</sub>|11⟩. Three qubits need eight, and so on.</p>` },
      { k: 'try', title: 'Try it: the Bloch sphere', open: true, demo: 'bloch' },
      { k: 'deep', title: 'Superposition vs "not knowing"', html: `
        <p>A coin that is heads with probability 50% (a <b>mixture</b>) and the qubit |+⟩ both give 50/50 results when measured in the 0/1 basis. They differ when you measure in a different basis: |+⟩ always gives the same answer if you apply H first, while the coin stays random. That difference is exactly the <b>phase</b>, and it is what makes quantum computing more than probability theory.</p>` },
    ] },

  /* ------------------------------------------------------------------ 4 */
  { id: 'measurement', title: 'Measurement and the Born rule',
    goal: 'Turn amplitudes into probabilities and understand shots.',
    sections: [
      { k: 'idea', title: 'What happens when you look', open: true, html: `
        <p>When you measure a qubit you always get a plain <b>0 or 1</b>, never a blend. Two things follow:</p>
        <ol>
          <li>The result is <b>random</b>, with probabilities set by the amplitudes (the <b>Born rule</b>).</li>
          <li>The qubit <b>collapses</b>: afterwards it is exactly |0⟩ or |1⟩, and the old superposition is gone.</li>
        </ol>
        <p>A single measurement therefore tells you almost nothing about the original state. Real devices, such as IBM Quantum computers, repeat the whole circuit many times (called <b>shots</b>, often 1024) and report counts like "0: 520, 1: 504". The counts estimate the probabilities.</p>` },
      { k: 'math', title: 'The maths', html: `
        <div class="lq-formula">Born rule: &nbsp; P(x) = |⟨x|ψ⟩|² &nbsp;&nbsp; so &nbsp; P(0) = |α|², &nbsp; P(1) = |β|²</div>
        <p><b>Example.</b> |ψ⟩ = (√3/2)|0⟩ + (1/2)|1⟩ gives P(0) = 3/4 = 75% and P(1) = 1/4 = 25%.</p>
        <p><b>How accurate are shots?</b> For N shots and true probability p, the measured fraction wobbles with standard deviation</p>
        <div class="lq-formula">σ = √( p(1 − p) / N )</div>
        <p>For p = 0.5 and N = 1024 this is σ ≈ 1.6 percentage points. To halve the error you need four times as many shots.</p>
        <p>To measure in the X basis instead of the Z basis, apply H first, then measure.</p>` },
      { k: 'try', title: 'Try it: shoot the qubit', open: true, demo: 'shots' },
      { k: 'deep', title: 'Common questions', html: `
        <ul>
          <li><b>Does consciousness cause collapse?</b> No. Any physical interaction that records the result (a detector, a stray atom) is enough.</li>
          <li><b>Can I learn α and β from one shot?</b> No. You need many identical preparations, so a quantum program is run again and again.</li>
          <li><b>Why does the sphere never show collapse?</b> The sphere shows the state <i>before</i> measurement. After a measurement the vector jumps to a pole.</li>
        </ul>` },
    ] },

  /* ------------------------------------------------------------------ 5 */
  { id: 'interference', title: 'Interference: how quantum algorithms work',
    goal: 'See that amplitudes add like waves, and why that gives speed-ups.',
    sections: [
      { k: 'idea', title: 'Waves that add and cancel', open: true, html: `
        <p>Amplitudes can be positive, negative or complex. When two routes lead to the same outcome, you <b>add their amplitudes first</b> and square afterwards. So two routes can reinforce (<b>constructive</b>) or cancel (<b>destructive</b>).</p>
        <p><b>The key qubit experiment:</b> apply H to |0⟩, then apply H again. The first H splits the qubit into two paths. The second H recombines them. The two routes to |1⟩ have opposite signs and cancel, so you get |0⟩ with <b>100% certainty</b>, not 50/50. (This is the qubit version of a Mach–Zehnder interferometer, with H playing the role of a beam splitter.)</p>
        <p>Now put a <b>phase</b> φ between the two H gates. Changing φ slides you smoothly from "always 0" to "always 1". This is the same pattern as the bright and dark stripes in the double slit.</p>
        <div class="lq-callout"><b>This is the secret of quantum speed-ups.</b> Grover, Shor and most other algorithms are carefully designed interference: they arrange for wrong answers to cancel and the right answer to reinforce.</div>` },
      { k: 'math', title: 'The maths', html: `
        <div class="lq-formula">H|0⟩ = (|0⟩ + |1⟩)/√2 &nbsp;&nbsp;&nbsp; H|1⟩ = (|0⟩ − |1⟩)/√2</div>
        <p>Amplitude of |1⟩ after H then H on |0⟩:</p>
        <div class="lq-formula">(1/√2)(1/√2) + (1/√2)(−1/√2) = ½ − ½ = 0</div>
        <p>With a phase φ on the |1⟩ branch in the middle, the state before the second H is (|0⟩ + e<sup>iφ</sup>|1⟩)/√2, and after it:</p>
        <div class="lq-formula">P(0) = |1 + e<sup>iφ</sup>|² / 4 = cos²(φ/2) &nbsp;&nbsp;&nbsp; P(1) = sin²(φ/2)</div>
        <p><b>Two classical waves</b> of equal amplitude A and phase difference δ add to a wave of amplitude</p>
        <div class="lq-formula">2A |cos(δ/2)|</div>
        <p>and intensity ∝ cos²(δ/2). It is the same cos² formula, which is why the qubit and the wave behave alike.</p>` },
      { k: 'try', title: 'Try it: waves and the H–φ–H circuit', open: true, demo: 'interference' },
      { k: 'deep', title: 'Interference in real algorithms', html: `
        <ul>
          <li><b>Deutsch–Jozsa and Bernstein–Vazirani:</b> use H, a phase oracle, then H again, exactly the circuit above, to read out a hidden property in one query.</li>
          <li><b>Grover:</b> each round flips the sign of the target amplitude and reflects all amplitudes about their average, which makes the target grow a little each round.</li>
          <li><b>Shor:</b> a quantum Fourier transform makes the periodic structure of a function show up as a sharp interference peak.</li>
        </ul>` },
    ] },

  /* ------------------------------------------------------------------ 6 */
  { id: 'entanglement', title: 'Entanglement',
    goal: 'Understand a state of two qubits that cannot be split into two separate states.',
    sections: [
      { k: 'idea', title: 'Linked qubits', open: true, html: `
        <p>Two qubits are <b>entangled</b> when their combined state cannot be written as "qubit A in some state, and qubit B in some state". The classic example is the <b>Bell state</b>:</p>
        <div class="lq-formula">|Φ<sup>+</sup>⟩ = (|00⟩ + |11⟩) / √2</div>
        <p>Measure the first qubit: you get 0 or 1 at random, 50/50. But whatever you get, the second qubit gives the <b>same</b> answer, even if it is far away. Each person alone sees only random bits. The match only appears when they compare notes.</p>
        <div class="lq-callout"><b>It cannot send messages faster than light.</b> Alice cannot choose her result, so she cannot encode a message. The correlations are real, but they only become visible after a normal (slower-than-light) comparison.</div>
        <p><b>History.</b> Einstein, Podolsky and Rosen (1935) argued that such correlations meant quantum theory was incomplete, because they believed in "hidden instructions" carried by each particle. Bell (1964) found a test that separates the two ideas. Experiments from Aspect (1982) onward, rewarded with the <b>2022 Nobel Prize in Physics</b> (Aspect, Clauser, Zeilinger), showed that nature violates Bell's limit. No local hidden instructions can explain it.</p>
        <p><b>Why it matters:</b> entanglement powers quantum teleportation, superdense coding, quantum key distribution (E91) and quantum error correction.</p>` },
      { k: 'math', title: 'The maths', html: `
        <p><b>How to build it:</b> start from |00⟩, apply H to qubit 0, then a CNOT (qubit 0 controls qubit 1):</p>
        <div class="lq-formula">|00⟩ →<sup>H</sup> (|0⟩ + |1⟩)|0⟩/√2 = (|00⟩ + |10⟩)/√2 →<sup>CNOT</sup> (|00⟩ + |11⟩)/√2</div>
        <p><b>Test for entanglement.</b> A two-qubit state c<sub>00</sub>|00⟩ + c<sub>01</sub>|01⟩ + c<sub>10</sub>|10⟩ + c<sub>11</sub>|11⟩ is a product (not entangled) exactly when</p>
        <div class="lq-formula">c<sub>00</sub> · c<sub>11</sub> = c<sub>01</sub> · c<sub>10</sub></div>
        <p>For the Bell state: c<sub>00</sub>c<sub>11</sub> = ½ but c<sub>01</sub>c<sub>10</sub> = 0, so it is entangled. For |+⟩|+⟩ all four amplitudes are ½ and both sides equal ¼, so it is a product state.</p>
        <p><b>Bell test (CHSH).</b> If Alice and Bob each measure along an axis in the x–z plane at Bloch angles α and β, the correlation for |Φ<sup>+</sup>⟩ is</p>
        <div class="lq-formula">E(α, β) = cos(α − β) &nbsp;&nbsp;&nbsp; P(same) = cos²((α − β)/2)</div>
        <div class="lq-formula">S = E(a,b) − E(a,b′) + E(a′,b) + E(a′,b′)</div>
        <p>Any local-hidden-variable theory gives |S| ≤ 2. Quantum mechanics with a = 0°, a′ = 90°, b = 45°, b′ = 135° gives S = 4 × 0.707 = <b>2√2 ≈ 2.83</b>.</p>` },
      { k: 'try', title: 'Try it: measure entangled qubits', open: true, demo: 'bell' },
      { k: 'deep', title: 'Common myths', html: `
        <ul>
          <li><b>"Entangled particles talk to each other."</b> No signal passes. The outcomes are fixed by the shared state, and each side's results look random on their own.</li>
          <li><b>"Entanglement means identical coins."</b> Not quite. A pair of gloves sent to two cities also gives perfect correlation, but gloves cannot violate Bell's limit, entangled qubits can.</li>
          <li><b>Entanglement is fragile.</b> Interaction with the environment destroys it, which is again decoherence.</li>
        </ul>` },
    ] },

  /* ------------------------------------------------------------------ 7 */
  { id: 'no-cloning', title: 'The no-cloning theorem',
    goal: 'Know why an unknown quantum state cannot be copied, and why that is useful.',
    sections: [
      { k: 'idea', title: 'No Ctrl+C for qubits', open: true, html: `
        <p>On a classical computer you can copy any bit as often as you like. The <b>no-cloning theorem</b> (Wootters, Zurek and Dieks, 1982) says there is <b>no machine</b> that takes an <i>unknown</i> qubit state |ψ⟩ and produces two independent copies |ψ⟩|ψ⟩.</p>
        <ul>
          <li><b>Security:</b> in quantum key distribution an eavesdropper cannot copy the photons, so any attempt to read them disturbs them and is detected.</li>
          <li><b>Hard engineering:</b> you cannot back up a qubit or fix errors by simply keeping duplicates. Quantum error correction needs cleverer ideas.</li>
          <li><b>Not forbidden:</b> copying a state you <i>know</i>, or copying |0⟩ and |1⟩ (if you know the qubit is one of those two). Teleportation also works, but it <i>moves</i> the state and destroys the original.</li>
        </ul>
        <p>Use the demo to see the attempt fail. A CNOT gate copies |0⟩ and |1⟩ perfectly, but for any superposition it produces an <b>entangled</b> state instead of two copies.</p>` },
      { k: 'math', title: 'The proof', html: `
        <p><b>Short proof using linearity.</b> Suppose a gate U copies the basis states: U|0⟩|0⟩ = |0⟩|0⟩ and U|1⟩|0⟩ = |1⟩|1⟩ (CNOT does this). Now feed it |+⟩ = (|0⟩ + |1⟩)/√2. Quantum gates are linear, so</p>
        <div class="lq-formula">U|+⟩|0⟩ = (|00⟩ + |11⟩)/√2 &nbsp; (entangled)</div>
        <p>but a true copy would be</p>
        <div class="lq-formula">|+⟩|+⟩ = (|00⟩ + |01⟩ + |10⟩ + |11⟩)/2</div>
        <p>These are different, so no such U exists.</p>
        <p><b>Even stronger.</b> Unitary gates preserve inner products. If U|ψ⟩|0⟩ = |ψ⟩|ψ⟩ and U|φ⟩|0⟩ = |φ⟩|φ⟩ then</p>
        <div class="lq-formula">⟨ψ|φ⟩ = ⟨ψ|φ⟩² &nbsp; ⟹ &nbsp; x = x² &nbsp; ⟹ &nbsp; x = 0 or 1</div>
        <p>So only states that are <b>identical</b> (x = 1) or <b>orthogonal</b> (x = 0) can be copied by one machine. Any two states in between cannot.</p>
        <p><b>Quality of the CNOT "copier"</b> for |ψ⟩ = cos(θ/2)|0⟩ + e<sup>iφ</sup>sin(θ/2)|1⟩, with c = cos(θ/2), s = sin(θ/2):</p>
        <div class="lq-formula">Fidelity = |⟨ψψ| out⟩|² = c⁶ + s⁶ + 2c³s³ cos φ</div>` },
      { k: 'try', title: 'Try it: attempt to copy a qubit', open: true, demo: 'nocloning' },
      { k: 'deep', title: 'Approximate copies', html: `
        <p>Perfect copies are impossible, but <b>approximate</b> ones are allowed. The best universal cloner for a single qubit (Bužek and Hillery, 1996) produces two copies that each match the original with fidelity <b>5/6 ≈ 83%</b>, whatever the input. This sets the limit on how much information an eavesdropper can gain, and is a core part of security proofs.</p>` },
    ] },

  /* ------------------------------------------------------------------ 8 */
  { id: 'gates', title: 'Gates: steering the state',
    goal: 'Connect the matrices to rotations of the Bloch sphere.',
    sections: [
      { k: 'idea', title: 'Gates are rotations', open: true, html: `
        <p>A quantum gate changes the amplitudes α and β. On the Bloch sphere, every single-qubit gate is a <b>rotation about an axis</b>. Gates are always <b>reversible</b>: you can undo any of them by applying the reverse rotation. Measurement is the only irreversible step.</p>
        <div class="table-wrap"><table class="table lq-table">
          <thead><tr><th>Gate</th><th>What it does</th><th>Rotation</th></tr></thead>
          <tbody>
            <tr><td><b>X</b></td><td>Quantum NOT: swaps |0⟩ and |1⟩</td><td>180° about X</td></tr>
            <tr><td><b>Y</b></td><td>Flip with extra phase</td><td>180° about Y</td></tr>
            <tr><td><b>Z</b></td><td>Phase flip: |1⟩ → −|1⟩</td><td>180° about Z</td></tr>
            <tr><td><b>H</b></td><td>Makes superposition</td><td>180° about the X+Z diagonal</td></tr>
            <tr><td><b>S, T</b></td><td>Quarter and eighth turn of phase</td><td>90° and 45° about Z</td></tr>
            <tr><td><b>RX, RY, RZ</b></td><td>Any angle you choose</td><td>θ about X, Y or Z</td></tr>
            <tr><td><b>CNOT</b></td><td>Flips qubit B if qubit A is 1 (two qubits)</td><td>Creates entanglement</td></tr>
          </tbody></table></div>
        <p><a class="btn btn--primary btn--small" href="gates.html">Open the Gate Library</a> &nbsp; <a class="btn btn--outline btn--small" href="lab.html">Try gates in the Bloch Lab</a></p>` },
      { k: 'math', title: 'Matrices', html: `
        <div class="lq-formula">X = [[0, 1], [1, 0]] &nbsp; Z = [[1, 0], [0, −1]] &nbsp; H = (1/√2) [[1, 1], [1, −1]]</div>
        <div class="lq-formula">S = [[1, 0], [0, i]] &nbsp; T = [[1, 0], [0, e<sup>iπ/4</sup>]] &nbsp; CNOT: |a, b⟩ → |a, b ⊕ a⟩</div>
        <p>Every gate U is <b>unitary</b>: U†U = I. That keeps the total probability equal to 1 and is the reason gates are reversible. Useful identities: HH = I, S·S = Z, T·T = S, H·Z·H = X.</p>` },
    ] },

  /* ------------------------------------------------------------------ 9 */
  { id: 'advantages', title: 'Advantages, applications and limits',
    goal: 'Know what quantum computers are good for, and what they are not.',
    sections: [
      { k: 'idea', title: 'Where quantum computers help', open: true, html: `
        <ul>
          <li><b>Simulating nature.</b> Molecules and materials are quantum systems. Feynman (1981) proposed using quantum machines to simulate them. Targets: new drugs, batteries, fertilisers, superconductors.</li>
          <li><b>Breaking and building cryptography.</b> Shor's algorithm factors large numbers far faster than any known classical method, which threatens RSA. This is why <b>post-quantum cryptography</b> is being rolled out. Quantum key distribution gives a different, physics-based kind of security.</li>
          <li><b>Search and optimisation.</b> Grover gives a proven quadratic speed-up for unstructured search. Benefits for optimisation and machine learning are an active research area and are <b>not yet proven</b> in general.</li>
          <li><b>Sensing and communication.</b> Entangled and squeezed states can measure time, fields and gravity with extra precision.</li>
        </ul>
        <div class="table-wrap"><table class="table lq-table">
          <thead><tr><th>Problem</th><th>Quantum algorithm</th><th>Speed-up</th></tr></thead>
          <tbody>
            <tr><td>Factoring integers</td><td>Shor (1994)</td><td>Super-polynomial versus best known classical</td></tr>
            <tr><td>Unstructured search</td><td>Grover (1996)</td><td>Quadratic: N → √N</td></tr>
            <tr><td>Simulating quantum systems</td><td>Hamiltonian simulation</td><td>Exponential in many cases</td></tr>
            <tr><td>Solving some linear systems</td><td>HHL (2009)</td><td>Exponential under strict conditions</td></tr>
          </tbody></table></div>
        <div class="lq-callout"><b>Honest limits.</b> Today's machines are <i>noisy</i> and have tens to a few thousand physical qubits. Useful, fault-tolerant computing is expected to need <b>many physical qubits for each logical qubit</b> (hundreds to thousands, depending on the error rate). Preskill called this the <b>NISQ</b> era: Noisy Intermediate-Scale Quantum. Quantum computers will work <i>alongside</i> classical ones, not replace them.</div>` },
      { k: 'math', title: 'Why classical simulation is hard', html: `
        <p>An n-qubit state needs 2<sup>n</sup> complex amplitudes. Storing each as two 8-byte numbers takes 16 bytes:</p>
        <div class="lq-formula">Memory = 2<sup>n</sup> × 16 bytes</div>
        <p>n = 30 needs about 17 GB, n = 40 about 18 TB, n = 50 about 18 PB. Each added qubit doubles the cost. At n = 300 there are 2<sup>300</sup> ≈ 2 × 10<sup>90</sup> amplitudes, more than the roughly 10<sup>80</sup> atoms in the observable universe.</p>
        <p>This does <i>not</i> mean a quantum computer is "using" all those numbers as free storage. It means a classical machine cannot even write the state down, and a quantum machine only needs n physical qubits to hold it.</p>` },
      { k: 'try', title: 'Try it: the cost of simulating qubits', open: true, demo: 'scaling' },
      { k: 'deep', title: 'Types of quantum hardware', html: `
        <ul>
          <li><b>Superconducting circuits</b> (IBM, Google): fast gates, need cooling to millikelvin temperatures.</li>
          <li><b>Trapped ions:</b> very accurate gates and long coherence, slower.</li>
          <li><b>Neutral atoms:</b> large arrays of atoms held by laser "tweezers".</li>
          <li><b>Photonic qubits:</b> light-based, good for communication and room-temperature parts.</li>
          <li><b>Spin qubits in silicon:</b> compatible with chip manufacturing.</li>
        </ul>
        <p><b>Further reading:</b> IBM Quantum Learning ("Basics of quantum information"), Feynman Lectures on Physics Vol. III chapter 1, and Nielsen and Chuang, <i>Quantum Computation and Quantum Information</i>.</p>` },
    ] },
];

/* ---------------------------------------------------------------------------
   QUIZ BANK  -  [question, [options], index of correct option, explanation]
   The quiz picks 10 random questions from the chosen level every time.
--------------------------------------------------------------------------- */
export const QUIZ_BANK = {
  Easy: [
    ['A classical bit can be…', ['0 or 1 only', 'Any real number', '0 and 1 at the same time, always', 'Neither 0 nor 1'], 0, 'A bit is a switch with exactly two values.'],
    ['Which unit stores quantum information?', ['Byte', 'Qubit', 'Pixel', 'Transistor'], 1, 'A qubit is the quantum version of a bit.'],
    ['Where is |0⟩ on the Bloch sphere?', ['South pole', '+X axis', 'North pole', '+Y axis'], 2, '|0⟩ is the north pole (+Z). |1⟩ is the south pole.'],
    ['What do you get when you measure a qubit?', ['A blend of 0 and 1', 'Always 0', 'A 0 or a 1', 'A complex number'], 2, 'A measurement always returns a plain 0 or 1.'],
    ['Which gate makes an equal superposition from |0⟩?', ['X', 'Z', 'H', 'S'], 2, 'H turns |0⟩ into |+⟩ = (|0⟩ + |1⟩)/√2.'],
    ['In the double-slit experiment, after many single electrons you see…', ['Two bright blobs', 'Stripes (interference fringes)', 'A single dot', 'Nothing'], 1, 'Each electron lands at one spot, but together they form fringes.'],
    ['Who suggested that matter has a wavelength?', ['de Broglie', 'Newton', 'Edison', 'Bohr only'], 0, 'Louis de Broglie, 1924: λ = h/p.'],
    ['A Bell state is an example of…', ['Superposition only', 'Entanglement', 'A classical bit', 'A measurement'], 1, '(|00⟩ + |11⟩)/√2 is the standard entangled state.'],
    ['Can an unknown quantum state be copied perfectly?', ['Yes, always', 'Only with H', 'No', 'Only at low temperature'], 2, 'That is the no-cloning theorem.'],
    ['Quantum computers are expected to be best at…', ['Watching videos', 'Simulating molecules and factoring', 'Word processing', 'Browsing'], 1, 'They help with a few special problems, not everyday tasks.'],
    ['How do you get a probability from an amplitude?', ['Add 1', 'Take its square size', 'Divide by 2', 'Take its sign'], 1, 'Born rule: probability = |amplitude|².'],
    ['The energy of a photon of frequency f is…', ['h·f', 'h/f', 'f²', 'f/h'], 0, 'Planck and Einstein: E = h·f.'],
  ],
  Medium: [
    ['For |ψ⟩ = (√3/2)|0⟩ + (1/2)|1⟩, what is P(1)?', ['75%', '50%', '25%', '12.5%'], 2, 'P(1) = |1/2|² = 1/4.'],
    ['About how many steps does Grover need for N = 1,000,000 items?', ['About 500,000', 'About 785', 'About 20', 'Exactly 1,000'], 1, '(π/4)·√N ≈ 785.'],
    ['What is H·H|0⟩?', ['|1⟩', '|+⟩', '|0⟩', '|−⟩'], 2, 'The two paths to |1⟩ cancel, so you return to |0⟩.'],
    ['Which gate leaves |0⟩ alone but changes |1⟩ to −|1⟩?', ['X', 'Z', 'H', 'Y'], 1, 'Z is the phase flip.'],
    ['Why do the fringes disappear when a detector records which slit was used?', ['The electrons get heavier', 'The paths are no longer indistinguishable, so amplitudes do not add', 'The screen breaks', 'The slits close'], 1, 'Which-path information removes the interference term.'],
    ['In (|00⟩ + |11⟩)/√2, you measure the first qubit and get 1. The second qubit gives…', ['0 for sure', '1 for sure', '50/50', 'Nothing'], 1, 'The Bell state forces matching results.'],
    ['How many amplitudes describe 10 qubits?', ['10', '20', '100', '1024'], 3, '2¹⁰ = 1024.'],
    ['The interference term in two-path probability is…', ['|ψ₁|²', '|ψ₂|²', '2 Re(ψ₁* ψ₂)', 'ψ₁ + ψ₂'], 2, '|ψ₁ + ψ₂|² = |ψ₁|² + |ψ₂|² + 2Re(ψ₁*ψ₂).'],
    ['Why does a CNOT "copier" fail on |+⟩?', ['CNOT is not unitary', 'It makes an entangled Bell state, not |+⟩|+⟩', 'It needs three qubits', 'It only works at 0 K'], 1, 'Linearity gives (|00⟩ + |11⟩)/√2.'],
    ['For p = 0.5 and 1024 shots, the measured fraction typically wobbles by about…', ['0.0016 points', '1.6 percentage points', '16 percentage points', '50 percentage points'], 1, 'σ = √(0.25/1024) ≈ 0.0156.'],
    ['A phase change φ between two H gates changes…', ['Nothing at all', 'The final probabilities (interference)', 'The number of qubits', 'The shots'], 1, 'P(0) = cos²(φ/2).'],
    ['Grover\'s speed-up over classical search is…', ['None', 'Quadratic', 'Exponential', 'Logarithmic'], 1, 'N steps become about √N steps.'],
  ],
  Hard: [
    ['A baseball has a de Broglie wavelength of about 10⁻³⁴ m. What follows?', ['It interferes strongly', 'Its wave nature is unobservable in practice', 'It is a photon', 'It has no momentum'], 1, 'λ is far smaller than anything it could pass through.'],
    ['What are the CHSH limits for classical and quantum correlations?', ['1 and 2', '2 and 2√2', '2 and 4', '√2 and 2'], 1, 'Local hidden variables give |S| ≤ 2; quantum reaches 2√2.'],
    ['Which state is entangled?', ['|+⟩|+⟩', '|0⟩|1⟩', '(|01⟩ + |10⟩)/√2', '|1⟩|+⟩'], 2, 'c₀₀c₁₁ = 0 but c₀₁c₁₀ = ½.'],
    ['The no-cloning proof shows ⟨ψ|φ⟩ = ⟨ψ|φ⟩². So copyable states must be…', ['Any states', 'Identical or orthogonal', 'Only |+⟩', 'Only entangled'], 1, 'x = x² only when x = 0 or 1.'],
    ['What is the best fidelity of a universal symmetric 1→2 qubit cloner?', ['1', '5/6', '1/2', '1/3'], 1, 'Bužek and Hillery: 5/6 ≈ 83%.'],
    ['In H–phase(φ)–H on |0⟩, which φ gives P(0) = 0?', ['0°', '90°', '180°', '360°'], 2, 'P(0) = cos²(φ/2) = 0 at φ = 180°.'],
    ['About how much memory does a 50-qubit state vector need (16 bytes per amplitude)?', ['18 GB', '18 TB', '18 PB', '18 KB'], 2, '2⁵⁰ × 16 B ≈ 1.8 × 10¹⁶ B.'],
    ['Why can entanglement not send messages faster than light?', ['It is too slow', 'Each side only sees random results', 'It needs a cable', 'It decays instantly'], 1, 'Alice cannot choose her outcome, so she cannot encode information.'],
    ['What is Z|+⟩?', ['|0⟩', '|1⟩', '|−⟩', '|+i⟩'], 2, 'Z flips the phase: (|0⟩ − |1⟩)/√2.'],
    ['What kind of speed-up does Shor\'s algorithm give over the best known classical factoring?', ['None', 'Quadratic', 'Super-polynomial', 'Constant factor'], 2, 'Polynomial quantum time versus sub-exponential classical time.'],
    ['The 2022 Nobel Prize in Physics (Aspect, Clauser, Zeilinger) was for…', ['The transistor', 'Experiments with entangled photons that violate Bell inequalities', 'The Higgs boson', 'Superconductivity'], 1, 'They established Bell-inequality violations experimentally.'],
    ['For the CNOT copier on |ψ⟩ with θ = 90° and φ = 0°, the fidelity of the output with |ψ⟩|ψ⟩ is…', ['100%', '75%', '50%', '0%'], 2, 'c⁶ + s⁶ + 2c³s³ = 0.125 + 0.125 + 0.25 = 0.5.'],
  ],
};