
/** gatesPage.js - the Gate Library page. */

import { mountLayout } from '../components/layout.js';

import { GATE_NAMES, rotationOf, applyGate, gateLabel, isParametric } from '../core/gates.js';

import { fromAngles, normalize, blochVector } from '../core/qubit.js';

import { GATES, INPUTS, truthTable, matrixHTML, numericMatrixCells, describeStep } from '../data/gateInfo.js';

import { createSphereView } from '../render/sphereView.js';

import { animateRotation } from '../render/animate.js';

import { deepHTML } from '../data/gateDeep.js';


mountLayout();

const $ = (id) => document.getElementById(id);

const pc = (p) => `${(Math.round(p * 1000) / 10).toFixed(1)}%`;

const num = (x) => (Math.abs(x) < 5e-4 ? 0 : Math.round(x * 1000) / 1000);


let gate = 'H', deg = 90, input = INPUTS[0], cur, busy = false;

const sphere = createSphereView($('cv'));


$('tabs').innerHTML = GATE_NAMES.map((n) =>
  `<button type="button" class="tab" role="tab" data-g="${n}">${n}</button>`
).join('');


$('input').innerHTML = INPUTS.map((i, k) =>
  `<option value="${k}">${i.label}</option>`
).join('');


$('overview').innerHTML = GATE_NAMES.map((n) => {

  const g = GATES[n];

  return `<tr data-g="${n}" tabindex="0"><td><b>${n}</b></td><td>${g.family}</td><td>${g.axis}</td><td>${g.angle}</td><td>${g.tagline}</td></tr>`;

}).join('');


const startState = () => normalize(fromAngles(input.theta, input.phi));


function resetDemo() {

  cur = startState();

  sphere.setVector(blochVector(cur));

  $('note').innerHTML = `Start: <b>${input.label}</b>. Press <b>Apply gate</b>, then press it again to apply the gate twice.`;

}


function renderTruth() {

  const rows = truthTable(gate, deg);

  $('truth-body').innerHTML = rows.map((r) =>
    `<tr><td><b>${r.input}</b></td><td><b>${r.output}</b></td><td>${pc(r.p0)}</td><td>${pc(r.p1)}</td><td>(${r.vector.map(num).join(', ')})</td></tr>`
  ).join('');

  $('truth-title').textContent = isParametric(gate)
    ? `Truth table for ${gateLabel(gate, deg)}`
    : `Truth table for ${gate}`;

}


function renderInfo() {

  const g = GATES[gate];

  const rot = isParametric(gate);

  $('info').innerHTML = `
    <span class="pill">${g.family}</span>
    <h2>${gate} · ${g.title}</h2>
    <p class="tagline">${g.tagline}</p>
    <p>${g.plain}</p>
    <dl class="facts">
      <dt>Rotation axis</dt><dd>${g.axis}</dd>
      <dt>Rotation angle</dt><dd>${rot ? `${deg}° (set below)` : g.angle}</dd>
      <dt>On the sphere</dt><dd>${g.picture}</dd>
      <dt>Used for</dt><dd>${g.uses}</dd>
    </dl>
    <div class="matrix-row"><span>${rot ? 'General matrix' : 'Matrix'}</span>${matrixHTML(g.pretty)}</div>
    ${rot ? `<div class="matrix-row"><span>For θ = ${deg}°</span>${matrixHTML(numericMatrixCells(gate, deg))}</div>` : ''}
    ${deepHTML(gate)}
    <div class="callout callout--tip"><b>Remember:</b> ${g.remember}</div>`;

}


function select(name) {

  gate = name;

  document.querySelectorAll('#tabs .tab').forEach((t) => {

    const on = t.dataset.g === name;

    t.classList.toggle('is-active', on);

    t.setAttribute('aria-selected', String(on));

  });

  $('angle-row').hidden = !isParametric(name);

  $('lab-link').href = `lab.html?gate=${name}`;

  renderInfo();

  renderTruth();

  resetDemo();

  try {
    history.replaceState(null, '', `#${name}`);
  } catch {
    /* file:// pages may refuse */
  }

}


async function play() {

  if (busy) return;

  busy = true;

  $('play').disabled = true;

  const { axis, angle } = rotationOf(gate, deg);

  const before = cur;

  const after = normalize(applyGate(gate, cur, deg));

  await animateRotation({
    from: sphere.vector,
    axis,
    angle,
    onFrame: (v) => sphere.setVector(v)
  }).promise;

  cur = after;

  sphere.setVector(blochVector(cur));

  $('note').innerHTML = describeStep(gate, deg, before, after);

  busy = false;

  $('play').disabled = false;

}


$('tabs').addEventListener('click', (e) => {

  const b = e.target.closest('[data-g]');

  if (b) select(b.dataset.g);

});


const pickRow = (e) => {

  const r = e.target.closest('tr[data-g]');

  if (r) {

    select(r.dataset.g);

    window.scrollTo({ top: 0, behavior: 'smooth' });

  }

};


$('overview').addEventListener('click', pickRow);

$('overview').addEventListener('keydown', (e) => {

  if (e.key === 'Enter') pickRow(e);

});


$('input').addEventListener('change', () => {

  input = INPUTS[Number($('input').value)];

  resetDemo();

});


$('angle').addEventListener('input', () => {

  deg = Number($('angle').value);

  $('angle-out').textContent = `${deg}°`;

  renderInfo();

  renderTruth();

  resetDemo();

});


$('play').addEventListener('click', play);

$('again').addEventListener('click', () => {

  if (!busy) resetDemo();

});


$('reset-view').addEventListener('click', () => sphere.resetView());


const fromHash = location.hash.slice(1);

select(GATES[fromHash] ? fromHash : 'H');


window.addEventListener('hashchange', () => {

  const h = location.hash.slice(1);

  if (GATES[h] && h !== gate) select(h);

});
