/**
 * security.js - Secure mode for the QuantumVerse Assessment (used by exam.js).
 *
 * Rules (change the numbers below to tune them):
 *  - The test runs in fullscreen.
 *  - Switching tab, minimising, leaving the window or exiting fullscreen = 1 violation (strike).
 *  - Strike 1 = warning, strike 2 = final warning, strike 3 = attempt terminated.
 *  - Staying away for more than AWAY_LIMIT_MS restarts the attempt (back to the Assessment page).
 *  - Every violation is logged with its time and saved on this device.
 *
 * Browser-side checks discourage casual cheating; they cannot stop a determined person.
 */
const SECURITY_ENABLED = true;   // set to false while you develop or debug the page
const AWAY_LIMIT_MS = 5000;      // away longer than this restarts the attempt
const BLUR_GRACE_MS = 700;       // a focus loss shorter than this (page still visible) is ignored
const MAX_STRIKES = 3;
const KEY_LOG = 'qv-exam-security-log';
const LOG_CAP = 100;

const VIOL = new Set(['tab-switch', 'window-blur', 'fullscreen-exit', 'restart', 'terminated']);
const LABEL = {
  start: 'Attempt started', submit: 'Attempt submitted',
  'tab-switch': 'Tab switch', 'window-blur': 'Window left',
  'fullscreen-exit': 'Fullscreen exited', restart: 'Attempt restarted', terminated: 'Attempt terminated',
};

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const load = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage blocked */ } };
const pad = (n) => String(n).padStart(2, '0');
const clock = (t) => { const d = new Date(t); return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`; };
const stamp = (t) => { const d = new Date(t); return `${d.getDate()} ${d.toLocaleString('en', { month: 'short' })}, ${clock(t)}`; };
const sec = (ms) => (ms / 1000).toFixed(1);

let cfg = { pause() {}, resume() {}, abort() {} };
let on = false, fsOK = false, strikes = 0, awaySince = 0, awayKind = '', ignoreUntil = 0;
let events = [], meta = { level: '', count: 0 }, overlay = null;

/* ---------- fullscreen helpers ---------- */
const de = document.documentElement;
const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement || null;
async function enterFs() {
  try {
    const fn = de.requestFullscreen || de.webkitRequestFullscreen;
    if (!fn) return false;
    const r = fn.call(de);
    if (r && r.then) await r; else await new Promise((res) => setTimeout(res, 400));
    return !!fsEl();
  } catch { return false; }
}
function exitFs() {
  try {
    const fn = document.exitFullscreen || document.webkitExitFullscreen;
    if (fn && fsEl()) { const r = fn.call(document); if (r && r.catch) r.catch(() => {}); }
  } catch { /* ignore */ }
}

/* ---------- log ---------- */
function record(type, detail) {
  const ev = { t: Date.now(), type, detail: detail || '', level: meta.level, n: strikes };
  events.push(ev);
  const log = load(KEY_LOG, []);
  log.push(ev);
  save(KEY_LOG, log.slice(-LOG_CAP));
  return ev;
}
const rows = (list) => list.map((e) => `<tr><td>${clock(e.t)}</td><td>${LABEL[e.type] || esc(e.type)}</td><td>${esc(e.detail)}</td></tr>`).join('');
const table = (list) => `<table class="ex-sectable"><thead><tr><th>Time</th><th>Event</th><th>Detail</th></tr></thead><tbody>${rows(list)}</tbody></table>`;
const historyTable = (list) => `<table class="ex-sectable"><thead><tr><th>Date</th><th>Level</th><th>Event</th><th>Detail</th></tr></thead><tbody>${list.map((e) => `<tr><td>${stamp(e.t)}</td><td>${esc(e.level || '-')}</td><td>${LABEL[e.type] || esc(e.type)}</td><td>${esc(e.detail)}</td></tr>`).join('')}</tbody></table>`;

/* ---------- overlay (warnings) ---------- */
function closeOverlay() { if (overlay) { overlay.remove(); overlay = null; } }
function showOverlay(o) {
  closeOverlay();
  overlay = document.createElement('div');
  overlay.className = 'ex-guard';
  overlay.setAttribute('role', 'alertdialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-labelledby', 'ex-gt');
  overlay.innerHTML = `<div class="ex-guard-box ex-guard--${o.tone}">
      <div class="ex-guard-icon" aria-hidden="true">${o.icon}</div>
      <h3 id="ex-gt">${o.title}</h3>
      <p>${o.body}</p>${o.extra || ''}
      <div class="ex-guard-btns">
        ${o.btn2 ? `<button type="button" class="ex-guard-btn" data-g="two">${o.btn2}</button>` : ''}
        <button type="button" class="ex-guard-btn ex-guard-btn--primary" data-g="one">${o.btn}</button>
      </div></div>`;
  document.body.appendChild(overlay);
  const one = overlay.querySelector('[data-g=one]');
  one.addEventListener('click', o.onBtn);
  if (o.btn2) overlay.querySelector('[data-g=two]').addEventListener('click', o.onBtn2);
  one.focus();
}

function warn(kind, ms) {
  const first = strikes === 1;
  const what = kind === 'fullscreen-exit' ? 'You exited fullscreen mode.'
    : kind === 'tab-switch' ? `You switched away from the exam tab for ${sec(ms)} seconds.`
    : `The exam window lost focus for ${sec(ms)} seconds.`;
  const needsFs = fsOK && !fsEl();
  showOverlay({
    tone: first ? 'warn' : 'final', icon: '!',
    title: first ? 'Warning 1 of 3' : 'Final warning 2 of 3',
    body: `${what} ${first ? 'This is your first warning.' : 'This is your final warning.'} Staying away for more than ${AWAY_LIMIT_MS / 1000} seconds restarts the exam, and ${first ? 'a 3rd violation' : 'the next violation'} ends the attempt automatically.`,
    btn: needsFs ? 'Return to fullscreen and continue' : 'Continue test',
    onBtn: async () => {
      if (needsFs) { ignoreUntil = Date.now() + 1500; await enterFs(); }
      closeOverlay(); cfg.resume();
    },
  });
}

function terminate() {
  record('terminated', `${MAX_STRIKES} violations reached`);
  stop();
  cfg.abort('terminated');
}
function restartAttempt(ms) {
  record('restart', `Away for ${sec(ms)} s (limit ${AWAY_LIMIT_MS / 1000} s)`);
  stop();
  cfg.abort('restart');
}

/* ---------- detection ---------- */
function leave(kind) {
  if (!on || Date.now() < ignoreUntil) return;
  if (awaySince) { if (kind === 'tab-switch') awayKind = kind; return; }
  awaySince = Date.now(); awayKind = kind;
  cfg.pause();
}
function back() {
  if (!on || !awaySince) return;
  const ms = Date.now() - awaySince, kind = awayKind;
  awaySince = 0; awayKind = '';
  if (kind === 'window-blur' && ms < BLUR_GRACE_MS) { cfg.resume(); return; }
  strikes++;
  record(kind, `Away for ${sec(ms)} s`);
  if (ms > AWAY_LIMIT_MS) return restartAttempt(ms);
  if (strikes >= MAX_STRIKES) return terminate();
  warn(kind, ms);
}
function fsExited() {
  if (!on || !fsOK || fsEl() || awaySince) return;   // an away episode already counts as one strike
  strikes++;
  record('fullscreen-exit', 'Exited fullscreen mode');
  cfg.pause();
  if (strikes >= MAX_STRIKES) return terminate();
  warn('fullscreen-exit', 0);
}

const maybeBack = () => { if (document.visibilityState === 'visible' && document.hasFocus()) back(); };
const onVis = () => { if (document.visibilityState === 'hidden') leave('tab-switch'); else maybeBack(); };
const onBlur = () => leave('window-blur');
const onFocus = () => maybeBack();
const onFs = () => { if (on && fsOK && !fsEl()) setTimeout(fsExited, 250); };

function listen() {
  document.addEventListener('visibilitychange', onVis);
  window.addEventListener('blur', onBlur);
  window.addEventListener('focus', onFocus);
  document.addEventListener('fullscreenchange', onFs);
  document.addEventListener('webkitfullscreenchange', onFs);
}
function unlisten() {
  document.removeEventListener('visibilitychange', onVis);
  window.removeEventListener('blur', onBlur);
  window.removeEventListener('focus', onFocus);
  document.removeEventListener('fullscreenchange', onFs);
  document.removeEventListener('webkitfullscreenchange', onFs);
}
function stop() {
  on = false; awaySince = 0; awayKind = '';
  unlisten(); closeOverlay();
  const wasFs = fsOK; fsOK = false;
  if (wasFs) exitFs();
}

/* ---------- public API (used by exam.js) ---------- */
function init(c) { cfg = { ...cfg, ...c }; }

function begin(level, count) {            // call from the Start / Retake click so fullscreen is allowed
  stop();
  strikes = 0; events = []; meta = { level, count };
  if (!SECURITY_ENABLED) return;
  on = true; ignoreUntil = Date.now() + 2000;
  record('start', `${level}, ${count} questions`);
  listen();
  enterFs().then((ok) => { fsOK = ok && on; ignoreUntil = Date.now() + 1000; });
}

function end() {                           // normal submit: returns this attempt's events
  if (on) record('submit', 'Attempt submitted');
  const list = events.slice();
  stop();
  return list;
}

function showNotice(kind) {                // banner on the Assessment page after a restart / termination
  const scr = document.querySelector('#exam-app .ex-screen');
  if (!scr) return;
  const list = events.filter((e) => VIOL.has(e.type));
  const restart = kind === 'restart';
  const html = `<div class="ex-secnote ex-secnote--${restart ? 'restart' : 'terminated'}" role="alert">
    <b>${restart ? 'Attempt restarted' : 'Attempt terminated'}</b>
    <p>${restart
      ? `You left the exam for more than ${AWAY_LIMIT_MS / 1000} seconds, so the attempt was cancelled.`
      : `${MAX_STRIKES} security violations were recorded, so this attempt was ended automatically.`}
      Choose a level to start again with a fresh set of questions.</p>
    ${list.length ? `<div class="ex-sectable-wrap">${table(list)}</div>` : ''}</div>`;
  const home = scr.querySelector('.ex-home');
  if (home) home.insertAdjacentHTML('afterend', html); else scr.insertAdjacentHTML('afterbegin', html);
}

function reportHTML(list) {                // security report card for the results page
  if (!SECURITY_ENABLED) return '';
  const v = (list || []).filter((e) => VIOL.has(e.type));
  const tabs = v.filter((e) => e.type === 'tab-switch' || e.type === 'window-blur').length;
  const fs = v.filter((e) => e.type === 'fullscreen-exit').length;
  return `<section class="ex-secrep card ex-card"><h2>Security report</h2>
    <div class="ex-secstats"><span><b>${v.length}</b>violations</span><span><b>${tabs}</b>tab / window switches</span><span><b>${fs}</b>fullscreen exits</span></div>
    ${v.length ? `<div class="ex-sectable-wrap">${table(v)}</div>` : '<p class="ex-secclean">Clean attempt. No security violations were recorded.</p>'}
  </section>`;
}

function showHistory() {                   // all saved violations on this device
  const all = load(KEY_LOG, []).filter((e) => VIOL.has(e.type)).reverse();
  showOverlay({
    tone: 'info', icon: 'i', title: 'Security history',
    body: all.length ? `${all.length} violation record${all.length === 1 ? '' : 's'} saved on this device, latest first.` : 'No security violations have been recorded on this device.',
    extra: all.length ? `<div class="ex-sectable-wrap" style="margin-bottom:16px">${historyTable(all)}</div>` : '',
    btn: 'Close', onBtn: closeOverlay,
    btn2: all.length ? 'Clear history' : '', onBtn2: () => { save(KEY_LOG, []); showHistory(); },
  });
}

export default { init, begin, end, showNotice, reportHTML, showHistory };