
/**
 * lab.js - connects everything on lab.html.
 *
 * Flow of one gate: click -> animate along the true rotation -> update state,
 * probabilities, phase wheel, explanation and history.
 */

import { mountLayout } from '../components/layout.js';

import { applyGate, rotationOf, gateLabel } from '../core/gates.js';

import {
  fromAngles,
  normalize,
  blochVector,
  anglesOf,
  probabilities,
  formatKet
} from '../core/qubit.js';

import { History } from '../core/history.js';

import { createSphereView } from '../render/sphereView.js';

import { animateRotation } from '../render/animate.js';

import { exportPng } from '../render/exportPng.js';

import { createGatePanel } from './gatePanel.js';

import { createStatePanel } from './statePanel.js';

import { createHistogram } from './histogram.js';

import { createPhaseWheel } from './phaseWheel.js';

import {
  GATES,
  describeStep,
  matrixHTML,
  numericMatrixCells
} from '../data/gateInfo.js';

import { deepHTML } from '../data/gateDeep.js';


mountLayout();

const $ = (id) => document.getElementById(id);


const PRESETS = {
  '|0⟩': [0, 0],
  '|1⟩': [180, 0],
  '|+⟩': [90, 0],
  '|−⟩': [90, 180],
  '|+i⟩': [90, 90],
  '|−i⟩': [90, 270]
};


// ---- build the pieces ------------------------------------------------------

const sphere = createSphereView($('cv'));

const stateUI = createStatePanel($('state-root'));

const hist = createHistogram($('hist-root'));

const wheel = createPhaseWheel($('phase'), $('phase-text'));

const gates = createGatePanel($('gate-panel'), {
  onApply: (name) => applyNamed(name)
});


let state, vector, history, busy = false;


// ---- showing the current state everywhere ---------------------------------

function showLive(v) {

  const z = v[2];

  stateUI.live(v);

  hist.set((1 + z) / 2, (1 - z) / 2);

  const pole = Math.hypot(v[0], v[1]) < 1e-3;

  wheel.draw(anglesOf(v).phi, !pole);

}


function refresh() {

  vector = blochVector(state);

  sphere.setVector(vector);

  stateUI.update(state, vector);

  const p = probabilities(state);

  hist.reset(p.p0, p.p1);

  const pole = Math.hypot(vector[0], vector[1]) < 1e-3;

  wheel.draw(anglesOf(vector).phi, !pole);

  $('history').innerHTML = history.log
    .map((l) => `<li>${l}</li>`)
    .join('');

  $('btn-undo').disabled = busy || !history.canUndo;

  $('btn-redo').disabled = busy || !history.canRedo;

}


const say = (html) => {
  $('explain').innerHTML = html;
};


// ---- start state -----------------------------------------------------------

function setStart(theta, phi, label) {

  state = normalize(fromAngles(theta, phi));

  history = new History(state, `Start ${label}`);

  refresh();

  say(`Start state ${label}. Now pick a gate on the right and watch the vector turn.`);

}


// ---- applying a gate -------------------------------------------------------

async function applyNamed(name) {

  if (busy) return;

  const deg = gates.angle;

  const { axis, angle } = rotationOf(name, deg);

  const before = state;

  const after = normalize(applyGate(name, before, deg));

  busy = true;

  gates.setBusy(true);

  gates.select(name);

  $('btn-undo').disabled = $('btn-redo').disabled = true;


  const info = GATES[name];

  // Updated explanation with deep gate information
  say(`
    <h4>${gateLabel(name, deg)} · ${info.title}</h4>
    <p>${info.plain}</p>
    <p>${describeStep(name, deg, before, after)}</p>
    <div class="matrix-row">
      <span>Matrix</span>
      ${matrixHTML(numericMatrixCells(name, deg))}
    </div>
    ${deepHTML(name)}
  `);


  await animateRotation({
    from: vector,
    axis,
    angle,
    onFrame: (v) => {
      sphere.setVector(v);
      showLive(v);
    }
  }).promise;


  state = after;

  history.push(state, gateLabel(name, deg));

  busy = false;

  gates.setBusy(false);

  refresh();

}


// ---- undo / redo / reset ---------------------------------------------------

$('btn-undo').addEventListener('click', () => {

  if (busy || !history.canUndo) return;

  const undone = history.current.label;

  state = history.undo().state;

  refresh();

  say(`Undid <b>${undone}</b>. You are back at <b>${history.current.label}</b>.`);

});


$('btn-redo').addEventListener('click', () => {

  if (busy || !history.canRedo) return;

  state = history.redo().state;

  refresh();

  say(`Redid <b>${history.current.label}</b>.`);

});


$('btn-reset').addEventListener('click', () => {

  if (!busy) setStart(startTheta, startPhi, startLabel);

});


// ---- choosing the start state ---------------------------------------------

let startTheta = 0, startPhi = 0, startLabel = '|0⟩';


function chooseStart(t, p, label) {

  if (busy) return;

  startTheta = t;

  startPhi = p;

  startLabel = label;

  $('s-theta').value = t;

  $('s-phi').value = p;

  $('o-theta').textContent = `${t}°`;

  $('o-phi').textContent = `${p}°`;

  setStart(t, p, label);

}


$('presets').innerHTML = Object.keys(PRESETS)
  .map((k) => `
    <button
      type="button"
      class="btn btn--ghost btn--small"
      data-p="${k}"
    >
      ${k}
    </button>
  `)
  .join('');


$('presets').addEventListener('click', (e) => {

  const b = e.target.closest('[data-p]');

  if (!b) return;

  chooseStart(...PRESETS[b.dataset.p], b.dataset.p);

});


for (const id of ['s-theta', 's-phi']) {

  $(id).addEventListener('input', () => {

    const t = Number($('s-theta').value);

    const p = Number($('s-phi').value);

    chooseStart(t, p, `θ=${t}°, φ=${p}°`);

  });

}


// ---- camera buttons, fullscreen, export -----------------------------------

$('btn-reset-view').addEventListener('click', () => {

  sphere.resetView();

});


$('btn-full').addEventListener('click', () => {

  if (document.fullscreenElement) {
    document.exitFullscreen();
  }

  else if ($('sphere-card').requestFullscreen) {
    $('sphere-card').requestFullscreen();
  }

});


$('btn-export').addEventListener('click', () => {

  $('export-panel').classList.toggle('open');

});


$('btn-download').addEventListener('click', () => {

  const a = anglesOf(vector);

  const withText = $('x-caption').checked;

  exportPng(sphere.view, vector, {

    size: 2000,

    background: $('x-bg').value,

    annotations: $('x-ann').checked,

    title: withText ? 'QuantumVerse · Bloch sphere' : null,

    caption: withText
      ? [
          formatKet(state),
          `θ = ${a.theta.toFixed(1)}°   φ = ${a.phi.toFixed(1)}°   (x, y, z) = (${vector.map((x) => x.toFixed(3)).join(', ')})`
        ]
      : null,

  }, `quantumverse-after-${history.log.length - 1}-gates.png`);

  $('export-panel').classList.remove('open');

});


$('x-ann').addEventListener('change', () => {

  sphere.setAnnotations($('x-ann').checked);

});


// ---- start -----------------------------------------------------------------

chooseStart(0, 0, '|0⟩');


const wanted = new URLSearchParams(location.search).get('gate');


if (wanted && GATES[wanted]) {

  gates.select(wanted);

  const info = GATES[wanted];

  say(`
    <h4>${wanted} · ${info.title}</h4>
    <p>${info.plain}</p>
    <p>${info.picture} Press <b>${wanted}</b> to apply it.</p>
    ${deepHTML(wanted)}
  `);

}
