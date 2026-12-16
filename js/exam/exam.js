/** exam.js - Assessment section for QuantumVerse (loaded by exam.html). */
import '../../css/exam.css';
import bank from './bank/index.js';
import Guard from './security.js';

const LEVELS = {
  beginner: { name: 'Beginner', secs: 30, glyph: '|0\u27E9', blurb: 'Qubits, superposition and the basic gates.' },
  medium:   { name: 'Medium',   secs: 30, glyph: '|+\u27E9', blurb: 'Bloch sphere, gate maths and measurement.' },
  hard:     { name: 'Hard',     secs: 60, glyph: '|\u03C8\u27E9', blurb: 'Entanglement, circuits and algorithms.' },
};
const LENGTHS = [10, 25];
const PASS_PERCENT = 60;            // change this to make the exam easier or harder
const KEY_BEST = 'qv-exam-best';
const KEY_SEEN = (l) => `qv-exam-seen-${l}`;
const LET = 'ABCD';
const RC = 2 * Math.PI * 28;        // timer ring length
const BC = 2 * Math.PI * 70;        // result ring length

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const load = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage blocked */ } };
const shuffle = (a) => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
const fmt = (s) => { s = Math.round(s); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

const app = $('#exam-app');
const S = { level: 'beginner', count: 10, qs: [], i: 0, mode: 'setup', timer: null, last: 0, lock: false, start: 0 };

/* ---------- question picking (random, no repeats, fresh on every attempt) ---------- */
function pick(level, count) {
  const all = bank[level];
  const n = Math.min(count, all.length);
  let seen = new Set(load(KEY_SEEN(level), []));
  const fresh = all.filter((q) => !seen.has(q.id));
  let chosen;
  if (fresh.length >= n) {
    chosen = shuffle(fresh).slice(0, n);
    chosen.forEach((q) => seen.add(q.id));
  } else {                                   // bank exhausted: start a new cycle
    const extra = shuffle(all.filter((q) => seen.has(q.id))).slice(0, n - fresh.length);
    chosen = [...fresh, ...extra];
    seen = new Set(extra.map((q) => q.id));
  }
  save(KEY_SEEN(level), [...seen]);
  return shuffle(chosen).map((q) => {
    const opts = shuffle([q.correct, ...q.wrong]);
    return { id: q.id, q: q.q, opts, ans: opts.indexOf(q.correct), why: q.why, sel: null, left: LEVELS[level].secs, expired: false };
  });
}

/* ---------- screens ---------- */
function screen(html) {
  app.innerHTML = `<div class="ex-screen"><a class="ex-home" href="index.html"><span aria-hidden="true">&larr;</span> Back to Home</a>${html}</div>
    <div class="ex-modal" id="ex-modal" hidden><div class="ex-modal-box" role="dialog" aria-modal="true" aria-labelledby="ex-mt">
      <h3 id="ex-mt">Submit your test?</h3><p id="ex-mb"></p>
      <div class="ex-modal-btns"><button class="ex-btn" data-act="cancel">Keep going</button><button class="ex-btn ex-btn--primary" data-act="confirm">Submit now</button></div>
    </div></div>`;
  window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
}

const bestOf = (level) => {
  const b = load(KEY_BEST, {});
  const v = Object.keys(b).filter((k) => k.startsWith(level + '-')).map((k) => b[k].pct);
  return v.length ? Math.max(...v) : null;
};

function renderSetup() {
  S.mode = 'setup';
  screen(`
    <header class="ex-hero">
      <span class="ex-eyebrow">Assessment</span>
      <h1>Put your quantum knowledge to the test</h1>
      <p>Choose a level, choose a length, and go. Every attempt gives you a fresh set of questions.</p>
    </header>
    <div class="ex-setup card ex-card">
      <h2 class="ex-step"><span>1</span>Choose your level</h2>
      <div class="ex-levels" role="radiogroup" aria-label="Difficulty">
        ${Object.entries(LEVELS).map(([k, L]) => { const b = bestOf(k); return `
          <button class="ex-level" data-level="${k}" role="radio">
            <span class="ex-glyph">${L.glyph}</span>
            <strong>${L.name}</strong>
            <span class="ex-blurb">${L.blurb}</span>
            <span class="ex-chips"><i>${L.secs}s per question</i><i>${bank[k].length} in bank</i>${b !== null ? `<i class="ex-best">Best ${b}%</i>` : ''}</span>
          </button>`; }).join('')}
      </div>
      <h2 class="ex-step"><span>2</span>Choose test length</h2>
      <div class="ex-lengths">${LENGTHS.map((n) => `<button class="ex-len" data-len="${n}">${n} Questions</button>`).join('')}</div>
      <p class="ex-summary" id="ex-summary"></p>
      <button class="ex-btn ex-btn--primary ex-btn--lg" data-act="start">Start test <span aria-hidden="true">\u2192</span></button>
    </div>
    <ul class="ex-rules">
      <li>Every question has its own timer. At zero it locks and counts as unanswered.</li>
      <li>You can go back and forth. Each question keeps its remaining time.</li>
      <li>No negative marking. Pass mark: ${PASS_PERCENT}%.</li>
      <li>You confirm before submitting, and the test submits itself when all time is used.</li>
      <li><b>Secure mode:</b> the test runs in fullscreen. Switching tabs, minimising or leaving fullscreen is a violation.</li>
      <li>Staying away for more than 5 seconds restarts the attempt. A 3rd violation ends it.</li>
      <li><button type="button" class="ex-linkbtn" data-act="history">View security history</button></li>
    </ul>`);
  updateSetup();
}

function updateSetup() {
  app.querySelectorAll('[data-level]').forEach((b) => { const on = b.dataset.level === S.level; b.classList.toggle('is-on', on); b.setAttribute('aria-checked', on); });
  app.querySelectorAll('[data-len]').forEach((b) => b.classList.toggle('is-on', +b.dataset.len === S.count));
  const L = LEVELS[S.level], n = Math.min(S.count, bank[S.level].length);
  $('#ex-summary').innerHTML = n
    ? `<b>${L.name}</b> \u00B7 ${n} questions \u00B7 ${L.secs}s per question \u00B7 up to ${Math.ceil(n * L.secs / 60)} min`
    : 'Questions for this level are being added. Try another level.';
  $('[data-act=start]').disabled = !n;
}

function renderTest() {
  const L = LEVELS[S.level], n = S.qs.length;
  S.mode = 'test';
  screen(`
    <div class="ex-test">
      <div class="ex-topbar card ex-card">
        <div class="ex-title"><strong>QuantumVerse Assessment</strong><span class="ex-badge ex-badge--${S.level}">${L.name}</span><span class="ex-muted">${n} questions \u00B7 ${L.secs}s each</span></div>
        <div class="ex-count">Question <b id="ex-n">1</b> of ${n}</div>
        <div class="ex-timer" id="ex-timer" role="timer">
          <svg viewBox="0 0 64 64"><circle class="ex-ring-bg" cx="32" cy="32" r="28"/><circle class="ex-ring-fg" cx="32" cy="32" r="28" style="stroke-dasharray:${RC}"/></svg>
          <span class="ex-secs">${L.secs}</span><small>sec</small>
        </div>
      </div>
      <div class="ex-progress" aria-hidden="true"><span id="ex-bar"></span></div>
      <div class="ex-layout">
        <div class="ex-qcard card ex-card" id="ex-qcard"></div>
        <aside class="ex-side card ex-card">
          <h3>Question map</h3><div class="ex-map" id="ex-map"></div>
          <ul class="ex-legend"><li><i class="d-cur"></i>Current</li><li><i class="d-ans"></i>Answered</li><li><i class="d-off"></i>Time up</li><li><i></i>Not answered</li></ul>
          <p class="ex-muted" id="ex-answered"></p>
        </aside>
      </div>
      <div class="ex-actions">
        <button class="ex-btn" data-act="prev">\u2190 Previous</button>
        <button class="ex-btn ex-btn--ok" data-act="submit">Submit test</button>
        <button class="ex-btn ex-btn--primary" data-act="next">Next question \u2192</button>
      </div>
    </div>`);
  go(0);
}

/* ---------- test flow ---------- */
function paint() {
  const q = S.qs[S.i], n = S.qs.length;
  $('#ex-n').textContent = S.i + 1;
  $('#ex-bar').style.width = `${((S.i + 1) / n) * 100}%`;
  const card = $('#ex-qcard');
  card.innerHTML = `<div class="ex-qnum">Question ${S.i + 1}</div>
    <h2 class="ex-q">${esc(q.q)}</h2>
    <div class="ex-opts" role="radiogroup">${q.opts.map((o, k) => `
      <button class="ex-opt${q.sel === k ? ' is-selected' : ''}" data-k="${k}" role="radio" aria-checked="${q.sel === k}" ${q.expired ? 'disabled' : ''}>
        <span class="ex-key">${LET[k]}</span><span>${esc(o)}</span></button>`).join('')}</div>
    ${q.expired ? '<p class="ex-timeup">Time ran out for this question, so it is locked.</p>' : ''}
    ${q.expired ? '' : '<button type="button" class="ex-clear" data-act="clear">Clear answer</button>'}`;
  card.classList.remove('ex-in'); void card.offsetWidth; card.classList.add('ex-in');
  paintMap(); paintTimer();
  $('[data-act=prev]').disabled = S.i === 0;
  $('[data-act=next]').disabled = S.i === n - 1;
}

function paintMap() {
  $('#ex-map').innerHTML = S.qs.map((q, k) =>
    `<button data-go="${k}" class="${k === S.i ? 'is-cur ' : ''}${q.sel !== null ? 'is-ans ' : ''}${q.expired && q.sel === null ? 'is-off' : ''}" aria-label="Question ${k + 1}">${k + 1}</button>`).join('');
  $('#ex-answered').textContent = `${S.qs.filter((q) => q.sel !== null).length} of ${S.qs.length} answered`;
}

function paintTimer() {
  const q = S.qs[S.i], tot = LEVELS[S.level].secs, el = $('#ex-timer');
  $('.ex-ring-fg', el).style.strokeDashoffset = (RC * (1 - q.left / tot)).toFixed(2);
  $('.ex-secs', el).textContent = q.expired ? 0 : Math.ceil(q.left);
  el.classList.toggle('is-warn', !q.expired && q.left <= 10 && q.left > 5);
  el.classList.toggle('is-danger', !q.expired && q.left <= 5);
  el.classList.toggle('is-off', q.expired);
}

function startTick() { stopTick(); S.last = performance.now(); S.timer = setInterval(tick, 100); }
function stopTick() { clearInterval(S.timer); S.timer = null; }

function tick() {
  const now = performance.now(), dt = (now - S.last) / 1000; S.last = now;
  const q = S.qs[S.i];
  if (q.expired) return;
  q.left = Math.max(0, q.left - dt);
  paintTimer();
  if (q.left <= 0) { q.expired = true; onExpire(); }
}

function onExpire() {
  stopTick(); S.lock = true;
  paint();
  setTimeout(() => {
    S.lock = false;
    if (S.mode !== 'test') return;
    const n = S.qs.length;
    for (let k = 1; k <= n; k++) { const j = (S.i + k) % n; if (!S.qs[j].expired) return go(j); }
    finish();                                  // every question has used its time
  }, 900);
}

function go(j) { stopTick(); S.i = j; paint(); if (!S.qs[j].expired) startTick(); }

function clearAnswer() {
  const q = S.qs[S.i];
  if (!q || q.expired || q.sel === null) return;
  q.sel = null;
  paint();
}

function choose(k) {
  const q = S.qs[S.i];
  if (q.expired) return;
  q.sel = k;
  app.querySelectorAll('.ex-opt').forEach((b, x) => { b.classList.toggle('is-selected', q.sel === x); b.setAttribute('aria-checked', q.sel === x); });
  paintMap();
}

function askSubmit() {
  stopTick();
  const un = S.qs.filter((q) => q.sel === null).length;
  const open = S.qs.filter((q) => !q.expired).length;
  $('#ex-mb').innerHTML = `You have answered <b>${S.qs.length - un}</b> of <b>${S.qs.length}</b> questions.`
    + (un ? ` <b>${un}</b> unanswered ${un === 1 ? 'question' : 'questions'} (${S.qs.map((q, n) => (q.sel === null ? 'Q' + (n + 1) : '')).filter(Boolean).join(', ')}) will score zero.` : ' Nice, everything is answered.')
    + (open ? ` ${open} ${open === 1 ? 'question still has' : 'questions still have'} time left.` : '');
  $('#ex-modal').hidden = false;
  $('[data-act=confirm]').focus();
}
function closeModal() { $('#ex-modal').hidden = true; if (S.mode === 'test' && !S.qs[S.i].expired) startTick(); }

/* ---------- results ---------- */
const tierOf = (p) => p >= 90 ? { t: 'Quantum Master', m: 'Outstanding! You think in qubits.', st: 3 }
  : p >= 75 ? { t: 'Quantum Pro', m: 'Excellent work. Your fundamentals are strong.', st: 2 }
  : p >= PASS_PERCENT ? { t: 'Quantum Explorer', m: 'You passed! A little more practice and you will be a pro.', st: 1 }
  : p >= 40 ? { t: 'Almost There', m: 'So close. Review the answers below, then retake with a fresh set of questions.', st: 0 }
  : { t: 'Fresh Start', m: 'Every quantum expert started here. Read the explanations, then try again.', st: 0 };

function finish() {
  stopTick(); S.lock = false; S.mode = 'result'; const secLog = Guard.end();
  const total = S.qs.length;
  let correct = 0, wrong = 0, skipped = 0;
  S.qs.forEach((q) => { if (q.sel === null) skipped++; else if (q.sel === q.ans) correct++; else wrong++; });
  const pct = Math.round((correct / total) * 1000) / 10;
  const secs = (performance.now() - S.start) / 1000;
  const pass = pct >= PASS_PERCENT, tier = tierOf(pct);

  const key = `${S.level}-${total}`, bests = load(KEY_BEST, {}), prev = bests[key];
  const isBest = !prev || pct > prev.pct;
  if (isBest) { bests[key] = { pct, correct, total }; save(KEY_BEST, bests); }

  screen(`
    <div class="ex-result">
      <div class="ex-herocard card ex-card ${pass ? 'is-pass' : 'is-fail'}">
        <canvas class="ex-cf" id="ex-cf"></canvas>
        <div class="ex-stars" aria-hidden="true">${[1, 2, 3].map((i) => `<span class="${i <= tier.st ? 'on' : ''}" style="--d:${(0.6 + i * 0.3).toFixed(2)}s">\u2605</span>`).join('')}</div>
        <div class="ex-bigring">
          <svg viewBox="0 0 160 160"><defs><linearGradient id="exg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--r1)"/><stop offset="1" style="stop-color:var(--r2)"/></linearGradient></defs>
            <circle class="bg" cx="80" cy="80" r="70"/><circle class="fg" id="ex-fg" cx="80" cy="80" r="70" stroke="url(#exg)" style="stroke-dasharray:${BC};stroke-dashoffset:${BC}"/></svg>
          <div class="mid"><span class="pct"><b id="ex-pct">0</b>%</span><small>${correct} / ${total} correct</small></div>
        </div>
        <h1>${tier.t}</h1>
        <p class="ex-msg">${tier.m}</p>
        <div class="ex-pills">
          <span class="ex-pill ${pass ? 'pass' : 'fail'}">${pass ? 'PASSED' : 'NOT PASSED'}</span>
          <span class="ex-pill info">${LEVELS[S.level].name} \u00B7 ${total} questions</span>
          ${isBest ? `<span class="ex-pill pass">${prev ? 'NEW PERSONAL BEST' : 'FIRST SCORE SAVED'}</span>` : `<span class="ex-pill info">Your best: ${prev.pct}%</span>`}
        </div>
      </div>
      <div class="ex-stats">
        <div class="ex-stat" style="--d:.1s"><b data-count="${total}">0</b><span>Total questions</span></div>
        <div class="ex-stat s-ok" style="--d:.2s"><b data-count="${correct}">0</b><span>Correct answers</span></div>
        <div class="ex-stat s-bad" style="--d:.3s"><b data-count="${wrong}">0</b><span>Incorrect answers</span></div>
        <div class="ex-stat s-skip" style="--d:.4s"><b data-count="${skipped}">0</b><span>Unanswered</span></div>
        <div class="ex-stat" style="--d:.5s"><b>${correct}/${total}</b><span>Final score</span></div>
        <div class="ex-stat" style="--d:.6s"><b>${fmt(secs)}</b><span>Total time taken</span></div>
      </div>
      <div class="ex-actions ex-actions--center">
        <button class="ex-btn ex-btn--primary" data-act="review">Review answers</button>
        <button class="ex-btn" data-act="retake">Retake test (new questions)</button>
        <button class="ex-btn" data-act="change">Change level</button>
      </div>
      ${Guard.reportHTML(secLog)}<section class="ex-review" id="ex-review" hidden>${reviewHTML(correct, wrong, skipped)}</section>
    </div>
    <div class="ex-modal" hidden></div>`);

  const fg = $('#ex-fg');
  requestAnimationFrame(() => requestAnimationFrame(() => { fg.style.strokeDashoffset = BC * (1 - pct / 100); }));
  countUp($('#ex-pct'), pct, 1400, pct % 1 ? 1 : 0);
  app.querySelectorAll('[data-count]').forEach((el) => countUp(el, +el.dataset.count, 900, 0));
  if (pass) confetti($('#ex-cf'));
}

function reviewHTML(c, w, s) {
  const items = S.qs.map((q, n) => {
    const st = q.sel === null ? 'skip' : q.sel === q.ans ? 'ok' : 'bad';
    const tag = { ok: 'Correct', bad: 'Incorrect', skip: q.expired ? 'Time up' : 'Skipped' }[st];
    return `<article class="ex-rev card ex-card ${st}" data-st="${st}">
      <header><b>Question ${n + 1}</b><span class="ex-tag">${tag}</span></header>
      <h3>${esc(q.q)}</h3>
      <ul>${q.opts.map((o, k) => `<li class="${k === q.ans ? 'is-correct' : k === q.sel ? 'is-wrong' : ''}"><span>${LET[k]}. ${esc(o)}</span>
        ${k === q.ans ? `<em>${k === q.sel ? 'YOUR ANSWER \u00B7 CORRECT' : 'CORRECT ANSWER'}</em>` : k === q.sel ? '<em>YOUR ANSWER</em>' : ''}</li>`).join('')}</ul>
      <p class="ex-why"><b>Why:</b> ${esc(q.why)}</p></article>`;
  }).join('');
  return `<h2>Review your answers</h2>
    <div class="ex-filters">
      <button class="is-on" data-filter="all">All (${S.qs.length})</button>
      <button data-filter="ok">Correct (${c})</button>
      <button data-filter="bad">Incorrect (${w})</button>
      <button data-filter="skip">Unanswered (${s})</button>
    </div>${items}`;
}

function filterReview(f, btn) {
  app.querySelectorAll('[data-filter]').forEach((b) => b.classList.toggle('is-on', b === btn));
  app.querySelectorAll('.ex-rev').forEach((a) => { a.hidden = f !== 'all' && a.dataset.st !== f; });
}

function countUp(el, to, dur, dec) {
  const t0 = performance.now();
  const f = (t) => {
    const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
    el.textContent = (to * e).toFixed(dec);
    if (p < 1 && el.isConnected) requestAnimationFrame(f); else el.textContent = to.toFixed(dec);
  };
  requestAnimationFrame(f);
}

function confetti(cv) {
  if (reduce || !cv) return;
  const ctx = cv.getContext('2d'), r = cv.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
  cv.width = r.width * dpr; cv.height = r.height * dpr; ctx.scale(dpr, dpr);
  const cols = ['#2563eb', '#60a5fa', '#1e3a8a', '#f5b301', '#22c55e', '#a78bfa'];
  const P = Array.from({ length: 150 }, () => ({
    x: r.width / 2 + (Math.random() - 0.5) * 140, y: r.height * 0.4,
    vx: (Math.random() - 0.5) * 13, vy: -Math.random() * 12 - 3, s: 5 + Math.random() * 6,
    c: cols[Math.floor(Math.random() * cols.length)], a: Math.random() * 6, va: (Math.random() - 0.5) * 0.4,
  }));
  let f = 0;
  (function step() {
    ctx.clearRect(0, 0, r.width, r.height);
    P.forEach((p) => {
      p.vy += 0.28; p.vx *= 0.992; p.x += p.vx; p.y += p.vy; p.a += p.va;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a);
      ctx.globalAlpha = Math.max(0, 1 - f / 210); ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * 0.6); ctx.restore();
    });
    if (++f < 210 && cv.isConnected) requestAnimationFrame(step); else ctx.clearRect(0, 0, r.width, r.height);
  })();
}

/* ---------- events ---------- */
function startTest() {
  S.qs = pick(S.level, S.count);
  S.i = 0; S.start = performance.now(); Guard.begin(S.level, S.count);
  renderTest();
}

function act(a) {
  if (a === 'start') startTest();
  else if (a === 'prev' && S.i > 0) go(S.i - 1);
  else if (a === 'next' && S.i < S.qs.length - 1) go(S.i + 1);
  else if (a === 'submit') askSubmit();
  else if (a === 'cancel') closeModal();
  else if (a === 'confirm') finish();
  else if (a === 'retake') startTest();
  else if (a === 'change') renderSetup();
  else if (a === 'clear') clearAnswer();
  else if (a === 'history') Guard.showHistory();
  else if (a === 'review') { const r = $('#ex-review'); r.hidden = !r.hidden; if (!r.hidden) r.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
}

app.addEventListener('click', (e) => {
  const t = e.target.closest('[data-level],[data-len],[data-act],[data-k],[data-go],[data-filter]');
  if (!t || S.lock) return;
  const d = t.dataset;
  if (d.level) { S.level = d.level; updateSetup(); }
  else if (d.len) { S.count = +d.len; updateSetup(); }
  else if (d.k !== undefined) choose(+d.k);
  else if (d.go !== undefined) go(+d.go);
  else if (d.filter) filterReview(d.filter, t);
  else if (d.act) act(d.act);
});

document.addEventListener('keydown', (e) => {
  if (S.mode !== 'test') return;
  const modal = $('#ex-modal');
  if (modal && !modal.hidden) { if (e.key === 'Escape') closeModal(); return; }
  if (S.lock) return;
  const k = '1234'.indexOf(e.key) >= 0 ? '1234'.indexOf(e.key) : 'abcd'.indexOf(e.key.toLowerCase());
  if (e.key.length === 1 && k >= 0 && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) choose(k);
  else if (e.key === 'ArrowRight' && S.i < S.qs.length - 1) go(S.i + 1);
  else if (e.key === 'ArrowLeft' && S.i > 0) go(S.i - 1);
});

window.addEventListener('beforeunload', (e) => { if (S.mode === 'test') { e.preventDefault(); e.returnValue = ''; } });

Guard.init({
  pause() { stopTick(); S.lock = true; },
  resume() {
    S.lock = false;
    const m = $('#ex-modal');
    if (S.mode === 'test' && S.qs[S.i] && !S.qs[S.i].expired && !(m && !m.hidden)) startTick();
  },
  abort(kind) {
    stopTick(); S.lock = false;
    renderSetup();
    Guard.showNotice(kind);
  },
});
if (app) renderSetup();