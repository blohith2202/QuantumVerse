import { runBB84, measure, probZero, compareRates, THRESHOLD, ANGLE } from './protocol.js';
import { STAGES, QUIZ, TASKS, SUMMARY, FORMULAS } from './content.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const bs = (b) => (b === '+' ? '+' : '\u00d7'), f1 = (v) => (v == null ? '\u2013' : v.toFixed(1) + '%');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const setText = (el, t) => { if (el && el.textContent !== t) el.textContent = t; };
const fmt = (v) => `${+v.toFixed(2)}\u00d7`;
let P = {}; try { P = JSON.parse(localStorage.getItem('qv-qkd') || '{}'); } catch (e) { P = {}; }
P.tasks = P.tasks || {}; P.flags = P.flags || {};
const save = () => { try { localStorage.setItem('qv-qkd', JSON.stringify(P)); } catch (e) { /* storage unavailable */ } };

let R, SS, durs, cur = 0, prog = 0, running = false, auto = false, hold = 0, speed = 1, raf = 0, last = 0, sig = '', cmp = null, vs = { basis: '+', bit: 0 }, qi = 0, qs = [];
const speedRuns = {}, cv = $('#scene'), cx = cv.getContext('2d');
const cnt = (s) => (cur > s ? R.n : cur === s ? Math.floor(prog * R.n + 1e-9) : 0);
const done = (s) => cur > s || (cur === s && prog >= 1);
const eveCnt = () => (cur > 4 ? R.n : cur === 4 ? Math.min(R.n, Math.floor(prog * R.n + 0.5)) : 0);

/* ---------- configuration and run control (ONE animation loop) ---------- */
function readCfg() {
  const c = { n: +$('#n').value, seed: $('#seed').value.trim() || 'qv', eveRate: +($('input[name=eve]:checked') || { value: 0 }).value, noise: +$('#noise').value / 100, loss: +$('#loss').value / 100, bits: null };
  const raw = $('#bits').value.replace(/\s+/g, ''), err = $('#bitsErr'); err.textContent = '';
  if (raw) { if (!/^[01]+$/.test(raw)) err.textContent = 'Use only 0 and 1.'; else if (raw.length < 8 || raw.length > 256) err.textContent = 'Enter 8 to 256 bits.'; else { c.bits = [...raw].map(Number); c.n = raw.length; } }
  return c;
}
function stop() { cancelAnimationFrame(raf); raf = 0; running = false; }
function build() {
  stop(); R = runBB84(readCfg()); SS = new Set(R.sifted); const n = R.n;
  durs = [0, n * 70, n * 70, n * 70, n * 380, n * 70, n * 90, n * 70, n * 70, 1800, 1700, 1700, 1500];
  cur = 0; prog = 0; auto = false; hold = 0; sig = ''; setText($('#nv'), String(n)); render(true);
}
function kick() { if (!raf) { last = 0; raf = requestAnimationFrame(tick); } }
function begin(s) { cur = s; prog = 0; hold = 0; running = true; }
function stageDone() {
  if (cur === 8) { P.tasks.t2 = true; tasksUI(); }
  if (cur === 12) finish(false); else if (!auto) running = false;
}
function tick(ts) {
  raf = 0; const dt = last ? Math.min(ts - last, 80) : 0; last = ts;
  if (running) {
    if (prog < 1) { prog = Math.min(1, prog + (dt * speed) / durs[cur]); if (prog >= 1) stageDone(); }
    else if (auto && cur < 12) { hold += dt * speed; if (hold >= 380) begin(cur + 1); }
    else running = false;
  }
  render(false, ts); if (running) raf = requestAnimationFrame(tick); else last = 0;
}
function play() { if (cur === 12 && prog >= 1) return; if (running) running = false; else if (cur > 0 && prog < 1) running = true; else { auto = true; begin(cur + 1); } kick(); render(); }
function step() { if (cur === 12 && prog >= 1) return; if (running) auto = false; else if (cur > 0 && prog < 1) { auto = false; running = true; } else { auto = false; begin(cur + 1); } kick(); render(); }
function instant() { stop(); cur = 12; prog = 1; auto = false; finish(true); render(true); }
function setSpeed(v) { speed = Math.min(4, Math.max(0.25, +v)); $('#speed').value = speed; setText($('#speedv'), fmt(speed)); $$('#speedChips button').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.s === speed))); }
function setMode(m) { document.body.dataset.mode = m; $('#modeL').setAttribute('aria-pressed', String(m === 'learning')); $('#modeE').setAttribute('aria-pressed', String(m === 'experiment')); $('#modeL').classList.toggle('alt', m !== 'learning'); $('#modeE').classList.toggle('alt', m !== 'experiment'); }

function finish(wasInstant) {
  running = false; P.flags.sim = true; if (R.cfg.eveRate > 0) { P.flags.eve = true; P.tasks.t3 = true; } if (R.n >= 100) P.tasks.t1 = true;
  if (!wasInstant) { const k = JSON.stringify(R.cfg); (speedRuns[k] = speedRuns[k] || {})[Math.round(speed * 100) / 100] = R.fp; }
  $('#sumLock').hidden = true; $('#sumBody').hidden = false; $('#quizLock').hidden = true; $('#quizBody').hidden = false; if (!$('#quizBody').innerHTML) quiz();
  fillDiscover(); tasksUI(); journey();
}

/* ---------- rendering ---------- */
function render(force, ts = 0) {
  drawScene(); const pc = cur ? ((cur - 1 + prog) / 12) * 100 : 0;
  $('#pfill').style.width = pc + '%'; setText($('#ptxt'), cur ? `Stage ${cur}/12 \u00b7 ${Math.round(pc)}%` : 'Ready');
  const s = [cur, eveCnt(), ...Array.from({ length: 12 }, (_, i) => cnt(i + 1))].join();
  if (s !== sig || force) { sig = s; table(); cards(); keys(); pills(); panel(); alarm(); }
  buttons();
}
function buttons() {
  const fin = cur === 12 && prog >= 1;
  setText($('#play'), running ? '\u23f8 Pause' : cur > 0 && prog < 1 ? '\u25b6 Resume' : '\u25b6 Play');
  $('#play').disabled = fin; $('#step').disabled = fin;
  setText($('#statusMsg'), fin ? 'Simulation finished.' : running ? `Running at ${fmt(speed)}` : cur === 0 ? 'Ready.' : prog < 1 ? 'Paused.' : 'Stage complete. Press Step or Play.');
}
function pills() { $('#stageTrack').innerHTML = STAGES.map((s, i) => `<li class="${done(i + 1) ? 'done' : cur === i + 1 ? 'on' : ''}"${cur === i + 1 ? ' aria-current="step"' : ''}><b>${i + 1}</b> ${s.s}</li>`).join(''); }
function panel() {
  const st = STAGES[Math.max(cur, 1) - 1];
  setText($('#sTitle'), cur ? `Stage ${cur}: ${st.t}` : 'Ready: press Play or Step to begin'); setText($('#sSimple'), st.simple); setText($('#sPhys'), st.phys); setText($('#sFormula'), st.f);
  setText($('#sObs'), cur === 0 ? 'Choose Eve and the photon count, then press Play.' : done(cur) ? st.obs(R) : 'Watch the animation. The observation appears when the stage completes.');
}
function alarm() {
  const a = $('#alarm'); if (!done(9)) { a.hidden = true; return; }
  a.hidden = false; a.className = 'alarm ' + (R.abort ? 'bad' : R.cfg.eveRate > 0 ? 'warn' : 'good');
  a.textContent = R.qber === null ? 'No sifted bits to test. Run more photons.' : R.abort ? `\u26a0 Possible eavesdropping or excessive noise: QBER ${f1(R.qber)} is above ${THRESHOLD}%. Key generation aborted.` : R.cfg.eveRate > 0 ? `Eve was active but this sample showed QBER ${f1(R.qber)} (below ${THRESHOLD}%), so she was not flagged. Detection is statistical: low interception rates and small samples can slip through, which is why privacy amplification still matters.` : `Channel looks clean: QBER ${f1(R.qber)}.`;
}
function table() {
  const n = R.n, e4 = eveCnt(), rows = [];
  const row = (l, c, f) => rows.push(`<tr><th scope="row">${l}</th>${Array.from({ length: n }, (_, i) => { if (i >= c) return '<td class="x">\u00b7</td>'; const [t, k] = f(i); return `<td class="${k || ''}">${t}</td>`; }).join('')}</tr>`);
  row('Alice bit', cnt(1), (i) => [R.A[i].bit]);
  row('Alice basis', cnt(2), (i) => [bs(R.A[i].basis)]);
  row('Photon', cnt(3), (i) => [`<i class="pg" style="--a:${ANGLE[R.A[i].basis + R.A[i].bit]}deg"></i>`]);
  if (R.cfg.eveRate > 0) { row('Eve basis', e4, (i) => (R.E[i] ? [bs(R.E[i].basis), R.E[i].wrong ? 'er' : ''] : ['\u2013', 'x'])); row('Eve result', e4, (i) => (R.E[i] ? [R.E[i].bit, R.E[i].wrong ? 'er' : ''] : ['\u2013', 'x'])); }
  row('Bob basis', cnt(5), (i) => [bs(R.B[i].basis)]);
  row('Bob result', cnt(6), (i) => (R.B[i].lost ? ['lost', 'x'] : [R.B[i].bit]));
  row('Bases match', cnt(7), (i) => (R.B[i].lost ? ['\u2013', 'x'] : R.A[i].basis === R.B[i].basis ? ['\u2713', 'ok'] : ['\u2717', 'x']));
  row('Sifted bit', cnt(8), (i) => (SS.has(i) ? [R.A[i].bit, R.A[i].bit !== R.B[i].bit ? 'er' : 'ok'] : ['\u00b7', 'x']));
  row('Sample', cnt(9), (i) => (R.test.has(i) ? [R.A[i].bit !== R.B[i].bit ? 'err' : 'ok', R.A[i].bit !== R.B[i].bit ? 'er' : 'smp'] : SS.has(i) ? ['keep', 'keep'] : ['\u00b7', 'x']));
  $('#tbl').innerHTML = rows.join('');
}
function cards() {
  const n = R.n, sent = cnt(4), det = R.B.slice(0, sent).filter((b) => !b.lost).length, m7 = cnt(7), match = R.sifted.filter((i) => i < m7).length, sift = R.sifted.filter((i) => i < cnt(8)).length, d9 = done(9), eh = R.E.slice(0, eveCnt()).filter(Boolean).length;
  const it = [['Photons sent', `${sent} / ${n}`], ['Photons detected', cur >= 4 ? det : '\u2013'], ['Matching bases', cur >= 7 ? match : '\u2013'], ['Discarded (mismatch/lost)', cur >= 7 ? m7 - match : '\u2013'], ['Sifted key length', cur >= 8 ? sift : '\u2013'], ['Errors in sample', d9 ? `${R.errors} / ${R.test.size}` : '\u2013'], ['QBER', d9 ? f1(R.qber) : '\u2013', d9 ? (R.abort ? 'bad' : 'good') : ''], ['Final secret key', done(11) ? (R.abort ? 'none' : R.m + ' bits') : '\u2013'], ['Eve (simulation truth)', cur >= 4 ? (R.cfg.eveRate > 0 ? `ACTIVE ${Math.round(R.cfg.eveRate * 100)}% \u00b7 ${eh} hits` : 'OFF') : '\u2013', cur >= 4 && R.cfg.eveRate > 0 ? 'bad' : ''], ['Alarm (what Alice & Bob see)', d9 ? (R.abort ? 'RAISED' : 'quiet') : 'pending', d9 ? (R.abort ? 'bad' : 'good') : '']];
  $('#cards').innerHTML = it.map(([a, b, c]) => `<div class="stat ${c || ''}"><small>${a}</small><b>${b}</b></div>`).join('');
  $('#mfill').style.width = d9 && R.qber !== null ? Math.min(100, (R.qber / 30) * 100) + '%' : '0%'; setText($('#mtxt'), d9 ? `QBER ${f1(R.qber)} (sample). Whole sifted key, visible only to the simulator: ${f1(R.fullQber)}. Ideal theory for this Eve setting: ${(R.cfg.eveRate * 25).toFixed(1)}%.` : 'Appears after stage 9.');
}
const chips = (a, ref) => a.slice(0, 96).map((b, i) => `<i class="${ref && b !== ref[i] ? 'er' : 'b' + b}">${b}</i>`).join('') + (a.length > 96 ? `<em> \u2026 +${a.length - 96} bits</em>` : '');
function keys() {
  const rows = [];
  if (done(8)) { const al = R.sifted.map((i) => R.A[i].bit), bo = R.sifted.map((i) => R.B[i].bit); rows.push(['Alice sifted key', chips(al)], ['Bob sifted key', chips(bo, al)]); }
  if (done(9) && !R.abort) rows.push(['After QBER sample: Alice', chips(R.ka)], ['After QBER sample: Bob', chips(R.kb, R.ka)]);
  if (done(10) && !R.abort) rows.push([`After error correction: Bob (${R.leaked} parity bits disclosed)`, chips(R.kb2, R.ka)]);
  if (done(11) && !R.abort) rows.push(['Final key: Alice', R.m ? chips(R.final) : 'too short, send more photons'], ['Final key: Bob', R.m ? chips(R.finalB, R.final) : '']);
  $('#keys').innerHTML = rows.length ? rows.map(([l, c]) => `<div class="krow"><span>${l}</span><div>${c}</div></div>`).join('') : '<p class="empty">Keys appear here as the protocol proceeds. Red digits mark disagreements.</p>';
}

/* ---------- canvas scene (animation only; reads precomputed results) ---------- */
const rr = (x, y, w, h, r) => { if (cx.roundRect) cx.roundRect(x, y, w, h, r); else cx.rect(x, y, w, h); };
function pol(x, y, deg, col, L = 18, w = 3.5) { const r = (deg * Math.PI) / 180; cx.strokeStyle = col; cx.lineWidth = w; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(x - Math.cos(r) * L, y + Math.sin(r) * L); cx.lineTo(x + Math.cos(r) * L, y - Math.sin(r) * L); cx.stroke(); }
function box(x, name, sub, col, lines, glow, deg) {
  cx.save(); cx.shadowColor = col; cx.shadowBlur = glow ? 30 : 8; cx.fillStyle = 'rgba(13,26,52,.95)'; cx.strokeStyle = col; cx.lineWidth = 2; cx.beginPath(); rr(x - 62, 50, 124, 150, 16); cx.fill(); cx.stroke(); cx.restore();
  cx.textAlign = 'center'; cx.fillStyle = col; cx.font = '800 16px Inter,system-ui,sans-serif'; cx.fillText(name, x, 74); cx.fillStyle = '#9db0d4'; cx.font = '11px Inter,system-ui,sans-serif'; cx.fillText(sub, x, 90);
  cx.fillStyle = '#e8f0ff'; cx.font = '600 13px ui-monospace,Consolas,monospace'; lines.forEach((l, i) => cx.fillText(l, x, 114 + i * 18)); if (deg != null) pol(x, 168, deg, col, 22, 4);
}
function drawScene() {
  const n = R.n, Y = 130, fly = cur === 4; cx.clearRect(0, 0, 900, 260);
  const g = cx.createLinearGradient(100, 0, 800, 0); g.addColorStop(0, '#38bdf8'); g.addColorStop(1, '#8b5cf6');
  cx.strokeStyle = g; cx.globalAlpha = 0.4; cx.lineWidth = 3; cx.setLineDash([9, 9]); cx.beginPath(); cx.moveTo(162, Y); cx.lineTo(738, Y); cx.stroke(); cx.setLineDash([]); cx.globalAlpha = 1;
  cx.textAlign = 'center'; cx.fillStyle = '#6b7a9f'; cx.font = '11px Inter,sans-serif'; cx.fillText('quantum channel', 450, 240);
  const k = fly ? Math.min(n - 1, Math.floor(prog * n)) : 0, q = fly ? prog * n - k : 0;
  const ai = fly ? k : cur === 0 ? 0 : cur < 4 ? Math.max(0, cnt(cur) - 1) : n - 1, bi = fly ? k : cur === 5 || cur === 6 ? Math.max(0, cnt(cur) - 1) : n - 1;
  const a = R.A[ai], bit = cur > 1 || (cur === 1 && cnt(1) > 0), bas = cur > 2 || (cur === 2 && cnt(2) > 0), enc = cur > 3 || (cur === 3 && cnt(3) > 0);
  box(100, 'ALICE', 'Quantum transmitter', '#38bdf8', cur ? [`bit ${bit ? a.bit : '?'}`, `basis ${bas ? bs(a.basis) : '?'}`] : ['idle'], cur >= 1 && cur <= 3, enc ? ANGLE[a.basis + a.bit] : null);
  const ev = R.cfg.eveRate > 0, e = fly ? R.E[k] : null, eveCol = ev ? '#f87171' : '#33425f';
  box(450, 'EVE', ev ? 'Eavesdropper' : 'Eavesdropper (off)', eveCol, ev ? [`intercept ${Math.round(R.cfg.eveRate * 100)}%`].concat(e && q > 0.45 ? [`basis ${bs(e.basis)}`, `bit ${e.bit}`] : []) : ['\u2013'], !!(e && Math.abs(q - 0.5) < 0.12));
  const b = R.B[bi], bB = cur > 5 || (cur === 5 && cnt(5) > 0), bR = cur > 6 || (cur === 6 && cnt(6) > 0);
  box(800, 'BOB', 'Quantum receiver', '#8b5cf6', cur >= 4 ? [`basis ${bB ? bs(b.basis) : '?'}`, `bit ${bR ? (b.lost ? 'lost' : b.bit) : '?'}`] : ['idle'], fly && q > 0.93 && !R.B[k].lost);
  if (fly) {
    const lost = R.B[k].lost, x = 162 + 576 * q; let st = R.A[k], col = '#e8f0ff', gl = 'rgba(56,189,248,.35)';
    if (e && q > 0.5) { st = e; col = '#fecaca'; gl = 'rgba(248,113,113,.4)'; }
    cx.globalAlpha = lost && q > 0.7 ? Math.max(0, 1 - (q - 0.7) / 0.2) : 1; cx.fillStyle = gl; cx.beginPath(); cx.arc(x, Y, 20, 0, 7); cx.fill(); pol(x, Y, ANGLE[st.basis + st.bit], col, 13, 3); cx.globalAlpha = 1;
    if (lost && q > 0.85) { cx.fillStyle = '#6b7a9f'; cx.fillText('lost', x, Y - 28); }
  }
}

/* ---------- concepts: polarization explorer ---------- */
function vis() {
  const a = ANGLE[vs.basis + vs.bit], ket = { '+0': '|H\u27e9', '+1': '|V\u27e9', x0: '|+45\u00b0\u27e9', x1: '|\u221245\u00b0\u27e9' }[vs.basis + vs.bit], p = (b) => Math.round(probZero(vs, b) * 100);
  $('#vline').setAttribute('transform', `rotate(${-a} 100 100)`);
  $('#vinfo').innerHTML = `${ket} \u00b7 ${vs.basis === '+' ? 'rectilinear (+)' : 'diagonal (\u00d7)'} basis \u00b7 encodes bit ${vs.bit}<br>Measured in +: P(0) = ${p('+')}%, P(1) = ${100 - p('+')}%<br>Measured in \u00d7: P(0) = ${p('x')}%, P(1) = ${100 - p('x')}%`;
  $$('.vbtn').forEach((b) => b.classList.toggle('alt', !(b.dataset.b === vs.basis && +b.dataset.v === vs.bit)));
}
function vmeasure(b) { const m = measure(vs, b, Math.random()); $('#vres').textContent = `Measured in ${bs(b)}: bit ${m.bit}. ${b === vs.basis ? 'Certain, because the basis matches.' : 'Random, because the basis does not match (50/50).'} The photon collapsed to this measured state.`; vs = m; vis(); }

/* ---------- summary, comparison, quiz, tasks, journey ---------- */
function fillDiscover() {
  const r = R.cfg.eveRate, L = [`You transmitted <b>${R.n}</b> photons${R.lostCount ? ` (${R.lostCount} lost)` : ''}.`, `Bases matched for <b>${R.sifted.length}</b> of ${R.detected} detected photons (${R.detected ? Math.round((R.sifted.length / R.detected) * 100) : 0}%, theory \u2248 50%).`, `Sifted key: <b>${R.sifted.length}</b> bits; ${R.test.size} were sacrificed for the QBER sample, ${R.ka.length} remain.`, `Observed QBER: <b>${f1(R.qber)}</b> (${R.errors} errors in ${R.test.size} tested bits). Error rate of the whole sifted key (visible only to the simulator): ${f1(R.fullQber)}.`,
    r > 0 ? `Eve intercepted <b>${R.eveHits}</b> photons (setting ${Math.round(r * 100)}%). Ideal theory: ${(r * 25).toFixed(1)}% QBER. She was ${R.abort ? 'flagged' : 'not flagged'} this time.` : 'Eve was off, so any errors came from noise or chance.',
    R.abort ? 'The protocol <b>aborted</b>: no key. This is the correct reaction to suspected interference.' : `Error correction disclosed ${R.leaked} parity bits (errors ${R.rawErr} \u2192 ${R.remaining}). Privacy amplification produced a <b>${R.m}-bit</b> final key${R.verified && R.m ? ', identical for Alice and Bob' : ''}.`,
    `Run fingerprint <code>${R.fp}</code>: the same seed and settings give the same fingerprint at any speed.`];
  if (R.m) L.push(`Final key (first 64 bits): <code>${R.final.slice(0, 64).join('')}</code>`);
  $('#discover').innerHTML = L.map((x) => `<li>${x}</li>`).join('');
}
function drawCmp() {
  const c = $('#cmp'), g = c.getContext('2d'), W = c.width, H = c.height; g.clearRect(0, 0, W, H); g.font = '12px Inter,sans-serif';
  if (!cmp) { g.fillStyle = '#6b7a9f'; g.textAlign = 'center'; g.fillText('Press "Run 5-rate comparison"', W / 2, H / 2); return; }
  const max = Math.max(30, ...cmp.map((x) => x.full || 0)) + 2, yv = (v) => H - 34 - (v / max) * (H - 64), gap = (W - 60) / cmp.length;
  g.strokeStyle = '#f59e0b'; g.setLineDash([5, 5]); g.beginPath(); g.moveTo(40, yv(THRESHOLD)); g.lineTo(W - 10, yv(THRESHOLD)); g.stroke(); g.setLineDash([]); g.fillStyle = '#f59e0b'; g.textAlign = 'left'; g.fillText(`abort threshold ${THRESHOLD}%`, 44, yv(THRESHOLD) - 5);
  cmp.forEach((x, i) => { const mx = 50 + gap * i + gap / 2; g.textAlign = 'center'; g.fillStyle = '#38bdf8'; g.fillRect(mx - 38, yv(x.full || 0), 36, H - 34 - yv(x.full || 0)); g.fillStyle = '#8b5cf6'; g.fillRect(mx + 2, yv(x.theory), 36, H - 34 - yv(x.theory)); g.fillStyle = '#e8f0ff'; g.fillText((x.full || 0).toFixed(1), mx - 20, yv(x.full || 0) - 4); g.fillText(x.theory.toFixed(1), mx + 20, yv(x.theory) - 4); g.fillStyle = '#9db0d4'; g.fillText(`Eve ${Math.round(x.rate * 100)}%`, mx, H - 14); });
  g.textAlign = 'left'; g.fillStyle = '#38bdf8'; g.fillText('\u25a0 measured (this seed)', 44, 14); g.fillStyle = '#8b5cf6'; g.fillText('\u25a0 ideal theory f \u00d7 25%', 190, 14);
  $('#cmpTxt').innerHTML = `<table><tr><th>Eve rate</th>${cmp.map((x) => `<td>${Math.round(x.rate * 100)}%</td>`).join('')}</tr><tr><th>Sample QBER</th>${cmp.map((x) => `<td>${f1(x.qber)}</td>`).join('')}</tr><tr><th>Whole sifted key</th>${cmp.map((x) => `<td>${f1(x.full)}</td>`).join('')}</tr><tr><th>Theory (ideal)</th>${cmp.map((x) => `<td>${x.theory.toFixed(1)}%</td>`).join('')}</tr><tr><th>Alarm</th>${cmp.map((x) => `<td class="${x.abort ? 'er' : 'ok'}">${x.abort ? 'raised' : 'quiet'}</td>`).join('')}</tr></table>`;
}
function quiz() {
  const box = $('#quizBody');
  if (qi >= QUIZ.length) {
    const sc = qs.filter((x, i) => x === QUIZ[i].a).length, pc = Math.round((sc / QUIZ.length) * 100); P.quiz = { best: Math.max(sc, (P.quiz && P.quiz.best) || 0), last: sc }; save();
    box.innerHTML = `<div class="final"><h3>${sc} / ${QUIZ.length} (${pc}%)</h3><p>${pc >= 90 ? 'Outstanding. You think like a quantum cryptographer.' : pc >= 70 ? 'Solid understanding. Review the missed ideas once more.' : pc >= 40 ? 'Getting there. Re-run the lab with Eve at 100% and try again.' : 'Revisit the concepts and the lab, then retry.'}</p><button id="qretry">Retry quiz</button></div>`; journey(); return;
  }
  const q = QUIZ[qi];
  box.innerHTML = `<div class="qprog"><span style="width:${(qi / QUIZ.length) * 100}%"></span></div><p class="mut">Question ${qi + 1} of ${QUIZ.length}</p><fieldset><legend>${q.q}</legend>${q.o.map((o, j) => `<label class="opt"><input type="radio" name="qa" value="${j}">&nbsp;${o}</label>`).join('')}</fieldset><div id="qfb" class="fb" aria-live="polite"></div><div class="btns"><button id="qcheck" disabled>Check answer</button><button id="qnext" class="alt" hidden>${qi === QUIZ.length - 1 ? 'See results' : 'Next question'}</button></div>`;
}
function speedOk() { return Object.values(speedRuns).some((m) => [0.5, 1, 2, 4].every((s) => m[s] && m[s] === m[1])); }
function tasksUI() {
  if (speedOk()) P.tasks.t4 = true;
  $$('#taskList input[type=checkbox]').forEach((c) => { c.checked = !!P.tasks[c.dataset.t]; });
  const d = TASKS.filter((t) => P.tasks[t.id]).length; $('#tfill').style.width = (d / TASKS.length) * 100 + '%'; setText($('#ttxt'), `${d} / ${TASKS.length} tasks complete`); save(); journey();
}
function journey() {
  const m = [P.flags.concepts, P.flags.sim, P.flags.eve, P.flags.summary, P.quiz && P.quiz.last !== undefined, TASKS.every((t) => P.tasks[t.id])].filter(Boolean).length;
  setText($('#jtext'), `${m}/6`); $('#jfill').style.width = (m / 6) * 100 + '%';
}


/* ---------- init: every listener is attached exactly once ---------- */
function init() {
  $('#thr').textContent = THRESHOLD; $('#mthr').style.left = (THRESHOLD / 30) * 100 + '%'; $('#seed').value = Math.random().toString(36).slice(2, 8);
  $('#sumTopics').innerHTML = SUMMARY.map(([l, t, x]) => `<div class="card"><h3>${l}. ${t}</h3><p>${x}</p></div>`).join('');
  $('#formulas').innerHTML = FORMULAS.map(([t, f, d]) => `<div class="card"><dt>${t}</dt><dd class="formula">${f}</dd><dd>${d}</dd></div>`).join('');
  $('#taskList').innerHTML = TASKS.map((t) => `<article class="task"><div class="thead"><label><input type="checkbox" data-t="${t.id}"> <b>${t.title}</b></label><span class="lvl">${t.level}</span></div><p>${t.desc}</p><details><summary>Expected result and hints</summary><p><b>Expected:</b> ${t.exp}</p><ul>${t.hints.map((h) => `<li>${h}</li>`).join('')}</ul></details></article>`).join('');
  fit(); setSpeed(1); setMode('learning'); vis(); drawCmp(); build(); tasksUI(); journey();
  if (P.flags.sim) { $('#quizLock').hidden = true; $('#quizBody').hidden = false; quiz(); }
  $$('#speedChips button').forEach((b) => b.addEventListener('click', () => setSpeed(b.dataset.s)));
  $('#speed').addEventListener('input', (e) => setSpeed(e.target.value));
  $('#play').onclick = play; $('#step').onclick = step; $('#restart').onclick = build; $('#instant').onclick = instant; $('#sumInstant').onclick = instant;
  $('#modeL').onclick = () => setMode('learning'); $('#modeE').onclick = () => setMode('experiment');
  $$('input[name=eve]').forEach((r) => r.addEventListener('change', build));
  $('#n').addEventListener('input', build); $('#seed').addEventListener('input', build); $('#bits').addEventListener('input', build);
  $('#noise').addEventListener('input', () => { setText($('#noisev'), $('#noise').value + '%'); build(); }); $('#loss').addEventListener('input', () => { setText($('#lossv'), $('#loss').value + '%'); build(); });
  $('#newSeed').onclick = () => { $('#seed').value = Math.random().toString(36).slice(2, 8); build(); };
  $$('.vbtn').forEach((b) => b.addEventListener('click', () => { vs = { basis: b.dataset.b, bit: +b.dataset.v }; vis(); }));
  $('#vmp').onclick = () => vmeasure('+'); $('#vmx').onclick = () => vmeasure('x');
  $('#cmpBtn').onclick = () => { cmp = compareRates(readCfg()); drawCmp(); P.tasks.t5 = true; tasksUI(); };
  $('#qOpen').onclick = () => { $('#quizLock').hidden = true; $('#quizBody').hidden = false; quiz(); };
  $('#quizBody').addEventListener('change', (e) => { if (e.target.name === 'qa') $('#qcheck').disabled = false; });
  $('#quizBody').addEventListener('click', (e) => {
    const id = e.target.id;
    if (id === 'qcheck') { const sel = $('input[name=qa]:checked'); if (!sel) return; const c = +sel.value, q = QUIZ[qi]; qs[qi] = c; $$('.opt').forEach((l, j) => { l.classList.toggle('ok', j === q.a); l.classList.toggle('bad', j === c && c !== q.a); l.querySelector('input').disabled = true; }); $('#qfb').innerHTML = `<b>${c === q.a ? 'Correct.' : 'Not quite.'}</b> ${q.e}`; $('#qcheck').hidden = true; $('#qnext').hidden = false; $('#qnext').focus(); }
    if (id === 'qnext') { qi++; quiz(); } if (id === 'qretry') { qi = 0; qs = []; quiz(); }
  });
  $('#taskList').addEventListener('change', (e) => { if (e.target.dataset.t) { P.tasks[e.target.dataset.t] = e.target.checked; tasksUI(); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden && running) { running = false; render(); } });
  addEventListener('pagehide', stop);
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((en) => { if (!en.isIntersecting) return; const id = en.target.id; if (id === 'concepts') P.flags.concepts = true; if (id === 'summary' && !$('#sumBody').hidden) P.flags.summary = true; $$('#nav a').forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + id)); journey(); save(); }), { threshold: 0.3 });
    $$('main > section').forEach((s) => io.observe(s));
  }
  $('#boot').remove();
}
function fit() { const d = Math.min(2, window.devicePixelRatio || 1); cv.width = 900 * d; cv.height = 260 * d; cx.setTransform(d, 0, 0, d, 0, 0); }
try { init(); } catch (err) { console.error(err); const b = $('#boot'); if (b) b.textContent = 'Sorry, the lab failed to start: ' + err.message; }