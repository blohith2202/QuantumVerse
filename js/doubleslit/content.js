/** content.js - every piece of text in the Double-Slit lab. Change wording here, not in the logic. */

export const INFO = [
  { label: 'Difficulty', value: 'Beginner' },
  { label: 'Duration', value: '5\u201310 minutes' },
  { label: 'Concepts', value: '6' },
  { label: 'Mode', value: 'Interactive 3D laboratory' },
];

export const CONCEPT_LIST = [
  'Wave-particle duality', 'Quantum interference', 'Single-particle detection',
  'Constructive and destructive interference', 'Which-path detection', 'Quantum measurement',
];

export const SETUP = [
  { n: 1, name: 'Particle source', text: 'Releases electrons or photons one after another.' },
  { n: 2, name: 'Double-slit barrier', text: 'A wall with two narrow openings.' },
  { n: 3, name: 'Detection screen', text: 'Records where each particle arrives.' },
  { n: 4, name: 'Which-path detector', text: 'Can provide information about the path taken.' },
];

export const FASCINATING = [
  { icon: 'wave', title: 'Wave-like interference', text: 'Detections spread into bright and dark fringes, a signature of waves.' },
  { icon: 'dot', title: 'Particle-like detection', text: 'Each particle is detected at one single point, never as a smeared wave.' },
  { icon: 'dots', title: 'A pattern from single hits', text: 'One detection looks random. Many detections build a statistical pattern.' },
  { icon: 'eye', title: 'Path information matters', text: 'Obtaining which-path information removes the fringes.' },
];

export const OBJECTIVES = [
  'Explain why single detections build up an interference pattern.',
  'Describe how slit separation and wavelength change the fringes.',
  'Explain why which-path information removes interference.',
];

export const PARTS = {
  source: { title: 'Particle source', text: 'Releases electrons or photons. The wavelength slider sets their wavelength, shown here as colour.' },
  barrier: { title: 'Double-slit barrier', text: 'A wall with two narrow slits, A on the left and B on the right. Open or close each slit, and change the separation d.' },
  screen: { title: 'Detection screen', text: 'Records where each particle arrives. Every particle lands at one point; the pattern appears only after many detections.' },
  detector: { title: 'Which-path detector', text: 'When switched on, it records which slit each particle used. That recorded information, not a person watching, removes the interference.' },
};

export const MODES = {
  single: {
    id: 'single', name: 'Single slit', hint: 'Diffraction',
    preset: { slitA: true, slitB: false, which: false, oneAtATime: false },
    revealAt: 100,
    match: (s) => s.A !== s.B,
    predict: {
      q: 'One slit is open. What pattern do you expect on the screen?',
      options: ['A thin sharp line directly behind the slit', 'A broad bright band with weaker bands at its sides', 'Many equally spaced sharp fringes'],
      correct: 1,
      result: 'A narrow opening makes the wave spread out (diffraction). The detections form one broad bright band with weaker side bands, not a sharp line.',
    },
  },
  double: {
    id: 'double', name: 'Double slit', hint: 'Interference',
    preset: { slitA: true, slitB: true, which: false, oneAtATime: false },
    revealAt: 150,
    match: (s) => s.A && s.B && !s.which,
    predict: {
      q: 'What do you think will happen when both slits are open?',
      options: ['Two bright bands, one behind each slit', 'Alternating bright and dark fringes', 'One bright spot in the centre'],
      correct: 1,
      result: 'With both slits open and no path information, the two paths interfere. Bright fringes appear where they add up, dark fringes where they cancel.',
    },
  },
  one: {
    id: 'one', name: 'One at a time', hint: 'Single particles',
    preset: { slitA: true, slitB: true, which: false, oneAtATime: true, speed: 6 },
    revealAt: 40,
    match: (s) => s.A && s.B && !s.which && s.one,
    predict: {
      q: 'Particles are released strictly one at a time. After many detections, what will the screen show?',
      options: ['Two bands, because one particle cannot interfere with anything', 'Interference fringes, built up gradually', 'Randomly scattered dots with no pattern'],
      correct: 1,
      result: 'The fringes still appear. A single particle has no definite path through the slits, so it interferes with itself. The pattern shows up only statistically.',
    },
  },
  which: {
    id: 'which', name: 'Which-path detection', hint: 'Measurement',
    preset: { slitA: true, slitB: true, which: true, oneAtATime: false },
    revealAt: 150,
    match: (s) => s.A && s.B && s.which,
    predict: {
      q: 'A detector records which slit each particle passes through. What happens to the interference pattern?',
      options: ['It becomes brighter and sharper', 'It disappears and leaves a smooth broad band', 'It does not change at all'],
      correct: 1,
      result: 'Recording which-path information makes the two paths distinguishable, so they no longer interfere. The fringes vanish and a smooth broad band remains.',
    },
  },
};
export const MODE_ORDER = ['single', 'double', 'one', 'which'];

export const MISSIONS = [
  { id: 'm1', title: 'Observe the single-slit pattern', how: 'Open one slit and collect 100 detections.', badge: 'Diffraction explorer', saw: 'With one slit open, detections form a single broad band: diffraction.' },
  { id: 'm2', title: 'Create a double-slit interference pattern', how: 'Open both slits, detector off, collect 200 detections.', badge: 'Fringe maker', saw: 'With both slits open, fine bright and dark fringes appear inside the broad band.' },
  { id: 'm3', title: 'Fire particles one by one', how: 'Use Fire 1 ten times, or One at a time mode until 25 detections.', badge: 'One by one', saw: 'Single particles land at single points, and the fringes build up gradually.' },
  { id: 'm4', title: 'Activate the which-path detector', how: 'Both slits open, detector on, collect 100 detections.', badge: 'Path finder', saw: 'With the detector on, the fringes disappear even though both slits are open.' },
  { id: 'm5', title: 'Change the slit separation and compare', how: 'Collect 100 detections at two separations that differ by at least 0.05 mm.', badge: 'Fringe analyst', saw: 'A larger slit separation gives fringes that sit closer together.' },
];

export const TAKEAWAYS = [
  'Quantum objects are always detected at a single point, but where they land follows a wave-like probability distribution.',
  'Interference needs paths that cannot be told apart. Recording which-path information removes the fringes.',
  'The pattern is statistical: single detections look random, and the distribution emerges only from many.',
];

export const COMPARE = [
  ['Single slit', 'One path', 'Broad band (diffraction)'],
  ['Double slit', 'Two paths, indistinguishable', 'Fringes inside the band'],
  ['One at a time', 'Two paths, indistinguishable', 'Same fringes, built up from single hits'],
  ['Which-path detection', 'Two paths, distinguishable', 'No fringes, smooth broad band'],
];

export const QUIZ = [
  {
    q: 'In the double-slit experiment, how is each individual particle detected?',
    options: ['At one single point on the screen', 'As a complete interference pattern', 'As a wave spread across the screen', 'As two separate dots, one per slit'],
    correct: 0,
    why: 'Each particle produces one localized detection. The fringes appear only when many detections are added up.',
  },
  {
    q: 'Dark fringes appear at places where\u2026',
    options: ['the particles are never emitted', 'the probability amplitudes from the two slits cancel', 'the detector is switched off', 'the particles hit the barrier'],
    correct: 1,
    why: 'At a dark fringe the contributions of the two paths are out of step and cancel (destructive interference), so detections are very unlikely there.',
  },
  {
    q: 'You increase the slit separation d, keeping the wavelength fixed. The fringes become\u2026',
    options: ['wider apart', 'closer together', 'unchanged', 'invisible'],
    correct: 1,
    why: 'The fringe spacing is \u0394y = \u03BBL / d, so a larger d gives a smaller spacing and the fringes move closer together.',
  },
  {
    q: 'Why does a which-path detector remove the interference pattern?',
    options: ['A person looking at the screen disturbs it', 'It makes the two paths distinguishable, so they no longer interfere', 'It heats up the barrier', 'It blocks one of the slits'],
    correct: 1,
    why: 'The detector records which slit was used. That information, whether or not anyone reads it, makes the paths distinguishable and destroys the coherence between them.',
  },
  {
    q: 'When particles are released one at a time, the interference pattern\u2026',
    options: ['never appears', 'appears instantly with the first particle', 'builds up gradually from many single detections', 'appears only if two particles are in flight together'],
    correct: 2,
    why: 'Each particle lands at one point. After many particles, the density of points reveals the interference fringes.',
  },
];

const f2 = (n) => n.toFixed(2);

/** Live explanation that depends on the current experiment state. s = { mode, hits, A, B, which, one, spacing, d, lambda }. */
export function explain(s) {
  const n = s.hits;
  if (!s.A && !s.B) {
    return { title: 'Both slits are closed', text: 'Particles stop at the barrier, so nothing reaches the screen. Open at least one slit to continue.' };
  }
  if (s.A !== s.B) {
    if (!n) return { title: 'Single slit', text: 'Only one slit is open. Fire some particles and watch where they land.' };
    if (n < 100) return { title: 'One particle, one detection', text: 'Each particle produces one localized detection. Because the opening is narrow, the wave spreads out after the slit, so the dots fall in a broad region.' };
    return { title: 'Single-slit diffraction', text: 'The detections follow one broad central band with weak side bands. There are no fine fringes because only one path is available. The curve shows sinc\u00B2(\u03C0ay/\u03BBL).' };
  }
  if (s.which) {
    if (!n) return { title: 'Which-path detector is on', text: 'Both slits are open, and the detector records which slit each particle uses. Fire particles and compare with the interference pattern.' };
    if (n < 150) return { title: 'Path information available', text: 'Because the path can be known, the two alternatives are distinguishable and cannot interfere.' };
    return { title: 'The interference is gone', text: 'The detector records which-path information, so the interference visibility drops to zero and only a smooth band remains. It is the recorded information that matters, not a person looking.' };
  }
  const spacing = `Fringe spacing \u0394y = \u03BBL/d = ${f2(s.spacing)} mm.`;
  if (s.one) {
    if (!n) return { title: 'One particle at a time', text: 'Only one particle is in the apparatus at any moment. Press Fire 1, or start continuous emission.' };
    if (n < 10) return { title: 'One particle produces one localized detection', text: 'Where it lands looks random. You cannot predict where one particle will go, only the probabilities.' };
    if (n < 40) return { title: 'A pattern is starting to emerge', text: 'Some places collect more detections than others. Keep going and the fringes will become visible.' };
    return { title: 'Many detections reveal the probability distribution', text: `The fringes appear even though particles arrive one at a time. Each particle interferes with itself. ${spacing}` };
  }
  if (!n) return { title: 'Two open slits', text: 'Both slits are open and nothing records the path. Fire particles to see what the two paths do together.' };
  if (n < 50) return { title: 'Detections are still sparse', text: 'Each dot is one particle. A pattern is not visible yet, so fire more.' };
  return { title: 'Constructive and destructive interference', text: `Two coherent paths can interfere. Bright fringes mark where the paths add (constructive), dark fringes where they cancel (destructive). ${spacing} Try changing d or the wavelength.` };
}
/* quiz-extra-5: questions 6 to 10 */
QUIZ.push(
  {
    q: 'Which expression gives the spacing between neighbouring bright fringes?',
    options: ['\u0394y = d / \u03BBL', '\u0394y = \u03BBd / L', '\u0394y = L / \u03BBd', '\u0394y = \u03BBL / d'],
    correct: 3,
    why: 'Fringe spacing is \u0394y = \u03BBL / d: it grows with wavelength and screen distance, and shrinks as the slits move further apart.',
  },
  {
    q: 'You change from red light to blue light (shorter wavelength) and keep d the same. The fringes become\u2026',
    options: ['wider apart', 'unchanged', 'closer together', 'invisible'],
    correct: 2,
    why: 'Since \u0394y = \u03BBL / d, a shorter wavelength gives a smaller spacing, so the fringes move closer together.',
  },
  {
    q: 'With only one slit open, what pattern builds up on the screen?',
    options: ['A broad central band with weaker side bands', 'Fine, equally spaced fringes of equal brightness', 'Two sharp lines, one behind each slit', 'No detections at all'],
    correct: 0,
    why: 'One narrow slit makes the wave spread out (diffraction), giving a broad band. Fine fringes need two paths.',
  },
  {
    q: 'Both slits are open and nothing records the path. Which statement describes one particle best?',
    options: ['It splits into two smaller particles', 'It is copied so one copy goes through each slit', 'It is destroyed at the barrier', 'Both paths contribute, yet it is detected at a single point'],
    correct: 3,
    why: 'The two possible paths combine to set the probabilities, but every particle is still detected at one localized point.',
  },
  {
    q: 'What does the white curve in the probability graph show?',
    options: ['The measured detections', 'The predicted probability at each screen position', 'The temperature of the screen', 'The path of one particle'],
    correct: 1,
    why: 'The bars are the detections you collected. The curve is the theoretical prediction, and the bars follow it more closely as detections increase.',
  },
);