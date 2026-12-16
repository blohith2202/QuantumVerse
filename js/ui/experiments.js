/** experiments.js - guided challenges: reach the goal state with the allowed gates. */
import { mountLayout } from '../components/layout.js';
import { applyGate, rotationOf, gateLabel } from '../core/gates.js';
import { fromAngles, normalize, blochVector } from '../core/qubit.js';
import { History } from '../core/history.js';
import { createSphereView } from '../render/sphereView.js';
import { animateRotation } from '../render/animate.js';
import { createGatePanel } from './gatePanel.js';
import { EXPERIMENTS } from '../data/experiments.js';
import { describeStep } from '../data/gateInfo.js';
import { toast, openCelebration } from './celebrate.js';

mountLayout();
const $ = (id) => document.getElementById(id);
const KEY = 'quantumverse-experiments-done';
const num = (x) => (Math.abs(x) < 5e-4 ? 0 : Math.round(x * 1000) / 1000);

function loadDone() { try { return new Set(JSON.parse(sessionStorage.getItem(KEY) || '[]')); } catch { return new Set(); } }
function saveDone(set) { try { sessionStorage.setItem(KEY, JSON.stringify([...set])); } catch { /* private mode */ } }
const RESET_ON_REFRESH = true;
const navType = performance.getEntriesByType('navigation')[0];
if (RESET_ON_REFRESH && navType && navType.type === 'reload') { try { sessionStorage.removeItem(KEY); } catch { /* ignore */ } }
try { localStorage.removeItem(KEY); } catch { /* ignore */ }
const done = loadDone();

const sphere = createSphereView($('cv'));
const goalSphere = createSphereView($('goal-cv'));
const panel = createGatePanel($('gate-panel'), { onApply: (n) => apply(n) });

let exp, state, vector, history, busy = false;

function updateFinale() {
  const total = EXPERIMENTS.length, n = done.size, ok = n >= total;
  const btn = $('finale-btn');
  $('finale').classList.toggle('is-ready', ok);
  $('finale').classList.toggle('is-locked', !ok);
  $('finale-title').textContent = ok
    ? '\u{1F389} Journey complete: your roadmap is unlocked!'
    : '\u{1F512} Roadmap locked: please complete the challenges first';
  $('finale-text').textContent = ok
    ? '\u{1F31F} You finished every challenge. Your roadmap shows where to go next, from fundamentals to a real project.'
    : `Complete all ${total} challenges to unlock your roadmap. Your progress: ${n}/${total} \u2728 You can do it! \u{1F4AA}`;
  btn.textContent = ok ? 'View your roadmap \u2192' : `\u{1F512} Locked (${n}/${total})`;
  btn.classList.toggle('is-locked', !ok);
  btn.setAttribute('aria-disabled', String(!ok));
  btn.setAttribute('href', ok ? 'roadmap.html' : '#');
  $('finale-replay').hidden = !ok;
}
$('finale-btn').addEventListener('click', (e) => {
  if (done.size < EXPERIMENTS.length) {
    e.preventDefault();
    toast(`Finish all ${EXPERIMENTS.length} challenges to unlock the roadmap (${done.size}/${EXPERIMENTS.length} done) \u{1F512}`, '\u{1F3AF}');
  }
});
function celebrate() {
  const count = {};
  EXPERIMENTS.forEach((e) => { count[e.level] = (count[e.level] || 0) + 1; });
  openCelebration({ total: EXPERIMENTS.length, tiles: Object.entries(count) });
}

function renderList() {
  $('exp-list').innerHTML = EXPERIMENTS.map((e, i) => `
    <button type="button" class="exp-card${e === exp ? ' is-active' : ''}${done.has(e.id) ? ' is-done' : ''}" data-i="${i}">
      <span class="exp-card__n">${done.has(e.id) ? '✓' : i + 1}</span>
      <span><b>${e.title}</b><small>${e.level}</small></span></button>`).join('');
  $('progress-text').textContent = `${done.size} of ${EXPERIMENTS.length} challenges completed`;
  $('progress-fill').style.width = `${(done.size / EXPERIMENTS.length) * 100}%`;
  updateFinale();
}

function refresh() {
  vector = blochVector(state);
  sphere.setVector(vector);
  $('steps').innerHTML = history.log.map((l) => `<li>${l}</li>`).join('');
  $('btn-undo').disabled = busy || !history.canUndo;
  $('btn-redo').disabled = busy || !history.canRedo;
}
const banner = (kind, html) => { const b = $('banner'); b.className = `banner banner--${kind}`; b.innerHTML = html; b.hidden = !html; };

function start(i) {
  if (busy) return;
  exp = EXPERIMENTS[i];
  state = normalize(fromAngles(...exp.start));
  history = new History(state, `Start ${exp.startName}`);
  const goal = blochVector(fromAngles(...exp.goal));
  goalSphere.setVector(goal);
  $('task-title').textContent = exp.title;
  $('task-level').textContent = exp.level;
  $('task-text').textContent = exp.task;
  $('goal-text').innerHTML = `Goal: <b>${exp.goalName}</b> · (x, y, z) = (${goal.map(num).join(', ')})`;
  $('allowed').textContent = exp.allowed ? `Allowed gates: ${exp.allowed.join(', ')}` : 'All nine gates are allowed.';
  $('hint-box').hidden = true; $('solution-box').hidden = true;
  $('hint-box').textContent = `Hint: ${exp.hint}`;
  $('solution-box').innerHTML = `<b>One shortest solution:</b> ${exp.solution.map(([g, a]) => gateLabel(g, a)).join(' → ')}<br>${exp.why}`;
  panel.setAllowed(exp.allowed);
  $('next').hidden = true;
  banner('info', `You are at <b>${exp.startName}</b>. Reach <b>${exp.goalName}</b>. The best solution uses ${exp.solution.length} gate${exp.solution.length > 1 ? 's' : ''}.`);
  renderList(); refresh();
}

async function apply(name) {
  if (busy) return;
  const deg = panel.angle;
  const { axis, angle } = rotationOf(name, deg);
  const before = state, after = normalize(applyGate(name, before, deg));
  busy = true; panel.setBusy(true);
  await animateRotation({ from: vector, axis, angle, onFrame: (v) => sphere.setVector(v) }).promise;
  state = after; history.push(state, gateLabel(name, deg));
  busy = false; panel.setBusy(false); refresh();

  const goal = blochVector(fromAngles(...exp.goal));
  const d = Math.hypot(vector[0] - goal[0], vector[1] - goal[1], vector[2] - goal[2]);
  const steps = history.log.length - 1;
  if (d < 0.02) {
    const wasNew = !done.has(exp.id);
    done.add(exp.id); saveDone(done); renderList();
    const best = exp.solution.length;
    banner('ok', `<b>Goal reached in ${steps} gate${steps > 1 ? 's' : ''}!</b> ${steps <= best ? 'That is the shortest possible. ' : `The shortest solution uses ${best}. Can you find it? `}${exp.why}`);
    $('next').hidden = EXPERIMENTS.indexOf(exp) >= EXPERIMENTS.length - 1;
    if (wasNew) {
      if (done.size === EXPERIMENTS.length) setTimeout(celebrate, 650);
      else toast(`Challenge complete! ${done.size} of ${EXPERIMENTS.length} done, ${EXPERIMENTS.length - done.size} to go.`, '🎯');
    } else {
      toast('Solved again. Nice work!', '✓');
    }
  } else {
    banner('info', `${describeStep(name, deg, before, after)} <br>Distance to goal: <b>${d.toFixed(2)}</b> (0 means reached).`);
  }
}

$('exp-list').addEventListener('click', (e) => { const b = e.target.closest('[data-i]'); if (b) start(Number(b.dataset.i)); });
$('btn-undo').addEventListener('click', () => { if (!busy && history.canUndo) { state = history.undo().state; refresh(); banner('info', 'Step undone.'); } });
$('btn-redo').addEventListener('click', () => { if (!busy && history.canRedo) { state = history.redo().state; refresh(); banner('info', 'Step redone.'); } });
$('btn-reset').addEventListener('click', () => start(EXPERIMENTS.indexOf(exp)));
$('btn-hint').addEventListener('click', () => { $('hint-box').hidden = false; });
$('btn-solution').addEventListener('click', () => { $('solution-box').hidden = false; });
$('next').addEventListener('click', () => start(EXPERIMENTS.indexOf(exp) + 1));
$('reset-view').addEventListener('click', () => sphere.resetView());
$('clear-progress').addEventListener('click', () => { done.clear(); saveDone(done); renderList(); toast('Progress cleared. Start again whenever you like.', '↺'); });
$('finale-replay').addEventListener('click', celebrate);

const first = EXPERIMENTS.findIndex((e) => !done.has(e.id));
start(first === -1 ? 0 : first);