/**
 * quiz.js - Easy / Medium / Hard quiz.
 * 10 random questions per attempt, options shuffled, no feedback until Submit,
 * then: score, correct/wrong counts, focus areas, a motivational quote and a full review.
 * A retake avoids the questions from the previous attempt as far as the bank allows.
 */
import { BANK, LEVELS, QUOTES, FOCUS } from '../data/quizBank.js';

const root = document.getElementById('quiz');
const N = 10;
const shuffle = (a) => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
const seen = { easy: new Set(), medium: new Set(), hard: new Set() };
let level = null, paper = [], picks = [], warned = false, submitted = false;

function build(lv) {
  const pool = BANK[lv].map((row, i) => ({ row, i }));
  const fresh = shuffle(pool.filter((p) => !seen[lv].has(p.i)));
  const old = shuffle(pool.filter((p) => seen[lv].has(p.i)));
  const chosen = [...fresh, ...old].slice(0, N);
  seen[lv] = fresh.length < N ? new Set(chosen.map((p) => p.i)) : new Set([...seen[lv], ...chosen.map((p) => p.i)]);
  return shuffle(chosen).map(({ row: [topic, q, right, wrong, why] }) => ({ topic, q, right, why, options: shuffle([right, ...wrong]) }));
}

function home() {
  level = null; submitted = false;
  root.innerHTML = `<p class="note" style="margin-top:0">Choose a level. You get 10 random questions. Answers and your score appear only after you submit.</p>
    <div class="lvl-grid">${Object.entries(LEVELS).map(([k, l]) =>
      `<button type="button" class="lvl" data-level="${k}" style="--c:${l.color}"><b><i class="lvl__dot"></i>${l.name}</b><small>${l.desc}</small></button>`).join('')}</div>`;
}

function start(lv) {
  level = lv; paper = build(lv); picks = Array(N).fill(-1); warned = false; submitted = false;
  const L = LEVELS[lv];
  root.innerHTML = `<div class="quiz-head" style="--c:${L.color}"><b><i class="lvl__dot"></i>${L.name} level</b><span id="qz-count">0 / ${N} answered</span></div>
    ${paper.map((p, i) => `<div class="qz" data-i="${i}"><p class="qz__q"><span class="qz__topic">${p.topic}</span><br><b>${i + 1}.</b> ${p.q}</p>
      <div class="qz__opts">${p.options.map((o, k) => `<button type="button" class="opt" data-k="${k}">${o}</button>`).join('')}</div></div>`).join('')}
    <div id="qz-warn" class="banner banner--info" hidden></div>
    <div class="action-row"><button type="button" class="btn btn--primary" id="qz-submit">Submit and see results</button>
      <button type="button" class="btn btn--ghost" id="qz-back">Change level</button></div>`;
  root.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function submit() {
  const open = picks.filter((k) => k < 0).length;
  if (open && !warned) {
    warned = true;
    const w = document.getElementById('qz-warn');
    w.hidden = false; w.textContent = `You have ${open} unanswered question${open > 1 ? 's' : ''}. They count as wrong. Press Submit again to finish, or go back and answer them.`;
    return;
  }
  submitted = true;
  const L = LEVELS[level];
  const ok = paper.map((p, i) => picks[i] >= 0 && p.options[picks[i]] === p.right);
  const right = ok.filter(Boolean).length, skipped = open, wrong = N - right - skipped;
  const pc = Math.round((right / N) * 100);
  const miss = {};
  paper.forEach((p, i) => { if (!ok[i]) miss[p.topic] = (miss[p.topic] || 0) + 1; });
  const focus = Object.entries(miss).sort((a, b) => b[1] - a[1]);
  const verdict = pc === 100 ? 'Perfect score. You have the complete basics for this level.'
    : pc >= 70 ? 'Strong result. Fix the focus areas below and retake for new questions.'
    : pc >= 40 ? 'Good start. Revise the focus areas, then retake.'
    : 'Do not worry. Read the lessons again, then try a fresh set.';
  const next = pc === 100 && level !== 'hard' ? `<p><b>Next:</b> try the ${level === 'easy' ? 'Medium' : 'Hard'} level.</p>` : '';
  const [quote, who] = QUOTES[level];

  root.innerHTML = `<div class="scorecard" style="--c:${L.color};--p:${pc}">
      <div class="ring"><span>${pc}%</span></div>
      <div><h3 style="margin:0 0 6px">${L.name} level: ${right} / ${N}</h3><p style="margin:0 0 10px">${verdict}</p>
        <div class="stat-row"><span class="s s--ok">✓ Correct: ${right}</span><span class="s s--bad">✗ Wrong: ${wrong}</span><span class="s">Unanswered: ${skipped}</span></div>${next}</div></div>
    <div class="card card--soft" style="margin:16px 0"><h4 style="margin-top:0">Focus areas</h4>
      ${focus.length ? `<ul class="focus">${focus.map(([t, n]) => `<li><b>${t}</b>: missed ${n}. <a href="${FOCUS[t][0]}">${FOCUS[t][1]}</a></li>`).join('')}</ul>`
        : '<p style="margin:0">No weak areas in this set. Try the next level or retake for new questions.</p>'}</div>
    <blockquote class="quote" style="--c:${L.color}">“${quote}”<footer>${who}</footer></blockquote>
    <div class="action-row"><button type="button" class="btn btn--primary" id="qz-retake">Retake (new questions)</button>
      <button type="button" class="btn btn--outline" id="qz-levels">Change level</button></div>
    <h4 style="margin-top:22px">Answer review</h4>
    ${paper.map((p, i) => `<div class="qz rev ${ok[i] ? 'rev--ok' : 'rev--bad'}"><p class="qz__q"><span class="qz__topic">${p.topic}</span><br><b>${i + 1}.</b> ${p.q}</p>
      <p class="rev__line">Your answer: <b>${picks[i] >= 0 ? p.options[picks[i]] : 'not answered'}</b> ${ok[i] ? '✓' : '✗'}</p>
      ${ok[i] ? '' : `<p class="rev__line">Correct answer: <b>${p.right}</b></p>`}
      <p class="qz__why">${p.why}</p></div>`).join('')}`;
  root.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

root.addEventListener('click', (e) => {
  const lv = e.target.closest('[data-level]');
  if (lv) return start(lv.dataset.level);
  const opt = e.target.closest('.opt');
  if (opt && !submitted) {
    const box = opt.closest('.qz'), i = Number(box.dataset.i), k = Number(opt.dataset.k);
    picks[i] = k;
    box.querySelectorAll('.opt').forEach((b, j) => b.classList.toggle('is-picked', j === k));
    document.getElementById('qz-count').textContent = `${picks.filter((x) => x >= 0).length} / ${N} answered`;
    return;
  }
  if (e.target.closest('#qz-submit')) return submit();
  if (e.target.closest('#qz-back') || e.target.closest('#qz-levels')) return home();
  if (e.target.closest('#qz-retake')) return start(level);
});

home();