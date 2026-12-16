/** roadmap.js - collapsible roadmap, saved ticks, scroll-driven timeline and closing quote. */
import { mountLayout } from '../components/layout.js';
import { PHASES, PATHS, TOOLS, BOOKS } from '../data/roadmap.js';

mountLayout();
const $ = (id) => document.getElementById(id);
const KEY = 'quantumverse-roadmap-v2';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const PLAY = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>';

const load = () => { try { return new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch { return new Set(); } };
const save = (s) => { try { localStorage.setItem(KEY, JSON.stringify([...s])); } catch { /* private mode */ } };
const ticked = load();

const totalTopics = PHASES.reduce((n, p) => n + p.topics.length, 0);

/* ---------- render ---------- */
function stats() {
  $('rm-stats').innerHTML = [[PHASES.length, 'months'], [totalTopics, 'topics'], [PATHS.length, 'specialisations'], [TOOLS.length, 'tools']]
    .map(([n, l]) => `<div class="rm-stat"><b>${n}</b><span>${l}</span></div>`).join('');
}

const phaseHTML = (p, pi) => `
  <article class="rm-phase rm-rv" id="${p.id}" data-card style="--c:${p.color}">
    <div class="rm-node" aria-hidden="true"><span>${p.month}</span></div>
    <div class="rm-card">
      <header class="rm-head" data-head>
        <div class="rm-head__main">
          <div class="rm-meta"><span class="rm-month">Month ${p.month}</span><span class="rm-level">${esc(p.level)}</span><span class="rm-count" data-count="${pi}"></span></div>
          <h2>${esc(p.title)}</h2>
          <p class="rm-sub">${esc(p.sub)}</p>
          <div class="rm-chips">${p.chips.map((c) => `<span>${esc(c)}</span>`).join('')}</div>
        </div>
        <button type="button" class="rm-toggle" aria-expanded="false" aria-controls="${p.id}-body" aria-label="Show topics for ${esc(p.title)}">${PLAY}</button>
      </header>
      <div class="rm-body" id="${p.id}-body" inert><div class="rm-body__in">
        <p class="rm-obj"><b>Objective.</b> ${esc(p.objective)}</p>
        <h4>Topics to cover</h4>
        <ul class="rm-topics">${p.topics.map((t, ti) => `
          <li style="--i:${ti}"><label><input type="checkbox" data-t="${pi}-${ti}"${ticked.has(`${pi}-${ti}`) ? ' checked' : ''}><span>${esc(t)}</span></label></li>`).join('')}</ul>
        <div class="rm-two">
          <div class="rm-box"><span>You will be able to</span><p>${esc(p.outcome)}</p></div>
          <div class="rm-box"><span>Target</span><p>${esc(p.target)}</p></div>
        </div>
        <div class="rm-links">${p.links.map(([l, h]) => `<a class="btn btn--outline btn--small" href="${h}">${esc(l)} →</a>`).join('')}</div>
      </div></div>
    </div>
  </article>`;

const pathHTML = (p, i) => `
  <article class="rm-path rm-rv" data-card style="--c:${p.color}">
    <header class="rm-head" data-head>
      <span class="rm-path__icon" aria-hidden="true">${p.icon}</span>
      <div class="rm-head__main"><h3>${esc(p.title)}</h3><p class="rm-sub">${esc(p.tag)}</p></div>
      <button type="button" class="rm-toggle" aria-expanded="false" aria-controls="path-${i}" aria-label="Show topics for ${esc(p.title)}">${PLAY}</button>
    </header>
    <div class="rm-body" id="path-${i}" inert><div class="rm-body__in">
      <h4>What to study</h4>
      <ul class="rm-tags">${p.topics.map((t, ti) => `<li style="--i:${ti}">${esc(t)}</li>`).join('')}</ul>
      <div class="rm-box"><span>Starter project</span><p>${esc(p.project)}</p></div>
      ${p.careers ? `<div class="rm-box"><span>Where it leads</span><p>${esc(p.careers)}</p></div>` : ''}
    </div></div>
  </article>`;

function render() {
  stats();
  $('flow').innerHTML = `<span class="rm-line" aria-hidden="true"></span>` + PHASES.map(phaseHTML).join('');
  $('paths').innerHTML = PATHS.map(pathHTML).join('');
  $('tools').innerHTML = TOOLS.map(([n, d]) => `<tr><td><b>${esc(n)}</b></td><td>${esc(d)}</td></tr>`).join('');
  $('books').innerHTML = BOOKS.map(([t, a, w]) => `<li><b>${esc(t)}</b><span>${esc(a)}</span><em>${esc(w)}</em></li>`).join('');
}

/* ---------- progress ---------- */
function progress() {
  $('progress-text').textContent = `${ticked.size} of ${totalTopics} topics completed`;
  $('progress-fill').style.width = `${(ticked.size / totalTopics) * 100}%`;
  PHASES.forEach((p, pi) => {
    const n = p.topics.filter((_, ti) => ticked.has(`${pi}-${ti}`)).length;
    const c = document.querySelector(`[data-count="${pi}"]`);
    c.textContent = `${n}/${p.topics.length} done`;
    const card = $(p.id);
    card.classList.toggle('is-done', n === p.topics.length);
    card.querySelector('.rm-node span').textContent = n === p.topics.length ? '✓' : p.month;
  });
}

/* ---------- expand / collapse ---------- */
function setOpen(card, open) {
  card.classList.toggle('is-open', open);
  card.querySelector('.rm-toggle').setAttribute('aria-expanded', String(open));
  card.querySelector('.rm-body').inert = !open;
}
const cards = () => [...document.querySelectorAll('[data-card]')];

document.addEventListener('click', (e) => {
  const head = e.target.closest('[data-head]');
  if (head && !e.target.closest('a')) {
    const card = head.closest('[data-card]');
    setOpen(card, !card.classList.contains('is-open'));
    setTimeout(scrolled, 500);
  }
});
$('rm-expand').addEventListener('click', () => { cards().forEach((c) => setOpen(c, true)); setTimeout(scrolled, 500); });
$('rm-collapse').addEventListener('click', () => { cards().forEach((c) => setOpen(c, false)); setTimeout(scrolled, 500); });

document.addEventListener('change', (e) => {
  const cb = e.target.closest('input[data-t]'); if (!cb) return;
  cb.checked ? ticked.add(cb.dataset.t) : ticked.delete(cb.dataset.t);
  save(ticked); progress();
});

/* ---------- timeline line fills as you scroll ---------- */
const tl = $('flow');
let ticking = false;
function scrolled() {
  ticking = false;
  const r = tl.getBoundingClientRect(), mark = innerHeight * 0.55;
  tl.style.setProperty('--fill', String(Math.min(1, Math.max(0, (mark - r.top) / r.height))));
  tl.querySelectorAll('.rm-phase').forEach((ph) => ph.classList.toggle('is-reached', ph.getBoundingClientRect().top < mark));
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(scrolled); } }, { passive: true });
addEventListener('resize', scrolled);

/* ---------- reveal on scroll ---------- */
function reveals() {
  const els = [...document.querySelectorAll('.rm-rv')];
  if (reduce || !('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('rm-in')); return; }
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('rm-in'); io.unobserve(e.target); } }), { threshold: 0.08 });
  els.forEach((el) => io.observe(el));
  setTimeout(() => els.forEach((el) => el.classList.add('rm-in')), 3000);   // safety net
}

/* ---------- quotes ---------- */
const QUOTES = [
  ['Anyone who is not shocked by quantum theory has not understood it.', 'Niels Bohr'],
  ['I think I can safely say that nobody understands quantum mechanics.', 'Richard Feynman, 1965'],
  ['What I cannot create, I do not understand.', 'Richard Feynman'],
];
let qi = 0;
$('rm-q-next').addEventListener('click', () => {
  qi = (qi + 1) % QUOTES.length;
  const fig = $('rm-quote');
  fig.classList.remove('swap'); void fig.offsetWidth;
  $('rm-q-text').textContent = QUOTES[qi][0];
  $('rm-q-by').textContent = QUOTES[qi][1];
  fig.classList.add('swap');
});

/* ---------- start ---------- */
render(); progress(); reveals(); scrolled();
const hashCard = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
if (hashCard && hashCard.matches('[data-card]')) { setOpen(hashCard, true); setTimeout(() => hashCard.scrollIntoView({ behavior: 'smooth', block: 'start' }), 300); }
/** roadmap.js - content of the 6-month QuantumVerse roadmap. */
export const PHASES = [
  { id: 'phase-1', month: 1, level: 'Beginner', color: '#14b8a6', title: 'Quantum Fundamentals',
    sub: 'Understand the language of quantum physics',
    chips: ['Qubits', 'Superposition', 'Entanglement', 'Measurement', 'Uncertainty', 'Wave-particle duality'],
    objective: 'Understand what quantum technology is and how quantum information behaves.',
    topics: ['A short history: from Planck to the qubit', 'Black-body radiation and energy quanta', 'Photoelectric effect', 'Bohr model and atomic energy levels',
      'Wave-particle duality and the double-slit experiment', "Heisenberg's uncertainty principle", 'Quantum superposition', 'Quantum measurement and the Born rule',
      'Quantum interference', "Quantum entanglement and Bell's idea", 'Spin and the Stern-Gerlach experiment', 'Quantum tunnelling',
      'Classical vs quantum computing', 'Qubits and their representation', 'Coherence and decoherence', 'The no-cloning theorem'],
    outcome: 'Explain the basic behaviour of quantum systems in plain words.', target: 'Fundamentals notes and exercises',
    links: [['Open Learn', 'learn.html']] },

  { id: 'phase-2', month: 2, level: 'Foundation', color: '#2563eb', title: 'Mathematics & Quantum Mechanics',
    sub: 'Understand the mathematics behind quantum systems',
    chips: ['Complex numbers', 'Linear algebra', 'Bra-ket', 'Operators', 'Hilbert space', 'Schrödinger equation'],
    objective: 'Learn the mathematical language used in every quantum domain.',
    topics: ["Complex numbers and Euler's formula", 'Vectors and vector spaces', 'Matrices, multiplication and inverses', 'Basis, linear independence and dimension',
      'Probability and statistics basics', 'Bra-ket (Dirac) notation', 'Inner and outer products', 'Hermitian and unitary matrices',
      'Eigenvalues and eigenvectors', 'Quantum operators and observables', 'Commutators and the uncertainty relation', 'Hilbert spaces and wavefunctions',
      'Schrödinger equation (time-dependent and time-independent)', 'Particle in a box and the harmonic oscillator', 'Spin-1/2, Pauli matrices and angular momentum',
      'Tensor products and multi-qubit states', 'Density matrices (introduction)', 'Fourier transform basics'],
    outcome: 'Read quantum equations and carry out basic calculations by hand.', target: 'Weekly problem sets with worked solutions',
    links: [['Revisit the Learn lessons', 'learn.html']] },

  { id: 'phase-3', month: 3, level: 'Core skills', color: '#7c3aed', title: 'Quantum Gates & Circuits',
    sub: 'Learn how quantum information is controlled',
    chips: ['X Y Z H S T', 'CNOT', 'Rotations', 'Universal gates', 'Teleportation', 'First algorithms'],
    objective: 'Learn how quantum states are manipulated and how the first algorithms work.',
    topics: ['Single-qubit gates: X, Y, Z, H, S, T', 'Bloch sphere and Pauli matrices', 'Rotation gates: RX, RY, RZ', 'Global phase vs relative phase',
      'Multi-qubit gates: CNOT, CZ, SWAP, Toffoli', 'Controlled-U gates and phase kickback', 'Universal gate sets (Clifford + T)', 'Circuit construction and useful identities',
      'Measurement in different bases', 'Bell states and entanglement circuits', 'GHZ states', 'Quantum teleportation', 'Superdense coding',
      'Deutsch-Jozsa and Bernstein-Vazirani algorithms', "Simon's algorithm", 'Quantum Fourier transform', 'Circuit depth, gate count and reversibility'],
    outcome: 'Design, read and analyse quantum circuits and the first algorithms.', target: '15–20 quantum circuits',
    links: [['Gate Library', 'gates.html'], ['Bloch Lab', 'lab.html'], ['Experiments', 'experiments.html']] },

  { id: 'phase-4', month: 4, level: 'Practical', color: '#f59e0b', title: 'Quantum Programming & Simulation',
    sub: 'Convert theory into working quantum programs',
    chips: ['Python', 'NumPy', 'Qiskit', 'Simulators', 'IBM Quantum', 'Noise models'],
    objective: 'Implement quantum concepts using real programming tools.',
    topics: ['Python basics for science', 'NumPy, SciPy and Matplotlib', 'Jupyter notebooks and Git', 'Qiskit fundamentals',
      'Statevector and unitary simulation', 'Shots, counts and histograms', 'Transpilation and OpenQASM', 'Noise models and error mitigation',
      'IBM Quantum hardware', 'Cirq, PennyLane and QuTiP', 'Amazon Braket and Azure Quantum', 'Variational circuits (VQE and QAOA introduction)',
      "Implement Grover's search", 'Implement teleportation and BB84', 'Compare simulator and hardware results', 'Publish your projects on GitHub'],
    outcome: 'Build quantum circuits, simulate them and run experiments on real devices.', target: '3 programming and simulation projects',
    links: [['Practise gates first', 'lab.html']] },

  { id: 'phase-5', month: 5, level: 'Explore', color: '#ec4899', title: 'Quantum Technologies & Applications',
    sub: 'Explore how quantum technology works in the real world',
    chips: ['Computing', 'Communication', 'Cryptography', 'Sensing', 'Materials & Devices', 'Industry'],
    objective: 'Understand how quantum principles are applied across industries.',
    topics: ['Hardware platforms: superconducting, trapped-ion, photonic, neutral-atom, spin, topological', 'DiVincenzo criteria for a quantum computer',
      'The NISQ era and quantum advantage', 'Complexity classes: P, NP and BQP', "Algorithm overview: Shor, Grover, HHL, VQE", 'Quantum machine learning',
      'Quantum chemistry and materials simulation', 'Quantum annealing and optimisation', 'Quantum communication and networks', 'Quantum key distribution protocols',
      'Post-quantum cryptography', 'Quantum sensing and metrology', 'Quantum error correction basics', 'Industry landscape and company roadmaps',
      'Ethics, security and responsible use', 'Real-world limits and open problems'],
    outcome: 'Understand the five major domains and identify your area of interest.', target: 'Basic understanding of all five domains',
    links: [['See the five domains', '#paths-head']] },

  { id: 'phase-6', month: 6, level: 'Specialise', color: '#ef4444', title: 'Advanced Learning & Specialization',
    sub: 'Choose a domain, build projects and show your skills',
    chips: ['Advanced algorithms', 'Error correction', 'Research papers', 'Capstone', 'Portfolio'],
    objective: 'Develop deeper knowledge in a chosen domain and build a practical portfolio.',
    topics: ["Shor's algorithm in depth", 'Amplitude amplification and quantum walks', 'Quantum phase estimation', 'Quantum information theory: entropy, fidelity, entanglement measures',
      'Stabilizer codes and the surface code', 'Fault tolerance and the threshold theorem', 'Open quantum systems and the Lindblad equation (introduction)',
      'Domain-specific modelling and implementation', 'Reading research papers on arXiv', "Reproducing a paper's result", 'Capstone project',
      'Technical writing and presentation', 'Building a portfolio', 'Next steps: MSc, PhD, research groups, internships and open-source communities'],
    outcome: 'Complete at least one meaningful project and prepare for advanced study, research or internships.', target: 'One specialization project + research study',
    links: [['Pick a path', '#paths-head']] },
];

export const PATHS = [
  { icon: '💻', color: '#2563eb', title: 'Quantum Computing', tag: 'Algorithms, processors and quantum software',
    topics: ['Processor architectures', 'Deutsch-Jozsa', "Grover's algorithm", "Shor's algorithm", 'Quantum Fourier Transform', 'Phase estimation', 'VQE and QAOA', 'Quantum machine learning', 'Compilers and transpilation', 'Error correction and fault tolerance'],
    project: "Implement Grover's search with Qiskit", careers: 'Quantum software engineer, algorithm researcher, quantum developer' },
  { icon: '📡', color: '#14b8a6', title: 'Quantum Communication', tag: 'Photons, quantum networks and transmission',
    topics: ['Photon polarisation and states', 'Entanglement distribution', 'Bell inequalities', 'Quantum teleportation', 'Superdense coding', 'Quantum memories and repeaters', 'Fibre and free-space links', 'Satellite links', 'Quantum internet'],
    project: 'Simulate quantum teleportation with Qiskit', careers: 'Quantum network engineer, photonics engineer, telecom researcher' },
  { icon: '🔐', color: '#7c3aed', title: 'Quantum Cryptography', tag: 'QKD, security and quantum-safe cryptography',
    topics: ['Classical cryptography basics', 'BB84, B92, E91, COW protocols', 'Eavesdropping and quantum hacking', 'Post-quantum cryptography standards', 'Lattice-based cryptography', 'Quantum random numbers', 'Quantum authentication', 'Security proofs (introduction)'],
    project: 'Simulate BB84 key distribution', careers: 'Cryptographer, security engineer, QKD systems specialist' },
  { icon: '🧭', color: '#f59e0b', title: 'Quantum Sensing', tag: 'Precision measurement and quantum detectors',
    topics: ['Quantum metrology', 'Interferometry', 'NV-centre diamond sensors', 'Atomic clocks', 'Quantum magnetometers', 'Gyroscopes and gravimeters', 'Squeezed light and the standard quantum limit', 'Noise and sensitivity', 'Healthcare, geology and navigation uses'],
    project: 'Simulate a phase-estimation or sensing experiment', careers: 'Sensor physicist, instrumentation engineer, defence and navigation research' },
  { icon: '🔬', color: '#ef4444', title: 'Quantum Materials & Devices', tag: 'Qubits, semiconductors, superconductors, photonics',
    topics: ['Semiconductor physics and band gaps', 'Superconductivity', 'Josephson junctions and superconducting qubits', 'Quantum dots and spin qubits', 'Photonic devices', 'NV centres', 'Topological materials', 'Nanofabrication', 'Cryogenics and control electronics'],
    project: 'Simulate a superconducting qubit or quantum-dot energy levels', careers: 'Device physicist, fabrication engineer, materials scientist' },
];

export const TOOLS = [
  ['IBM Quantum', 'Quantum circuits and real hardware'], ['Qiskit', 'Quantum programming'],
  ['Cirq', 'Quantum circuits in Python (Google)'], ['PennyLane', 'Quantum machine learning'],
  ['QuTiP', 'Quantum physics simulation'], ['Amazon Braket / Azure Quantum', 'Cloud access to several quantum devices'],
  ['Quirk', 'Visual quantum circuits in the browser'], ['Jupyter + Git', 'Notebooks and project history'],
  ['arXiv', 'Free research papers'], ['COMSOL Multiphysics', 'Physical device modelling'],
  ['Ansys', 'Engineering and electromagnetic simulation'],
];

export const BOOKS = [
  ['Quantum Computation and Quantum Information', 'Nielsen & Chuang', 'The standard reference'],
  ['Quantum Mechanics: The Theoretical Minimum', 'Susskind & Friedman', 'Gentle, math-first start'],
  ['Introduction to Quantum Mechanics', 'David Griffiths', 'Best undergraduate physics text'],
  ['Quantum Computer Science: An Introduction', 'N. David Mermin', 'Short and clear'],
  ['Quantum Computing Since Democritus', 'Scott Aaronson', 'Ideas and complexity'],
  ['Lecture Notes on Quantum Computation', 'John Preskill', 'Free online'],
];