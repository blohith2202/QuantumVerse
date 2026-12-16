/** download.js - download the full roadmap as PDF or Word. */
import { jsPDF } from 'jspdf';
import { PHASES, PATHS, TOOLS, BOOKS } from '../data/roadmap.js';
import { toast } from './celebrate.js';

const QUOTE = ['Anyone who is not shocked by quantum theory has not understood it.', 'Niels Bohr'];
const PLAN = 'Understand quantum science -> master quantum mathematics -> build quantum systems -> explore the technologies -> specialize -> build real projects.';
const clean = (s) => String(s).replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/[\u2013\u2014]/g, '-').replace(/\u2192/g, '->').replace(/[^\x00-\x7F]/g, '');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

let ticked;
try { ticked = new Set(JSON.parse(localStorage.getItem('quantumverse-roadmap-v2') || '[]')); } catch { ticked = new Set(); }
const mark = (pi, ti) => (ticked.has(`${pi}-${ti}`) ? '[x]' : '[ ]');

function save(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

/* ---------------- PDF ---------------- */
function makePDF() {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const W = 210, H = 297, M = 16, maxW = W - 2 * M;
  let y = M;

  const write = (text, o = {}) => {
    const { size = 10.5, bold = false, color = '#1e293b', gap = 1.8, indent = 0 } = o;
    doc.setFont('helvetica', bold ? 'bold' : 'normal'); doc.setFontSize(size); doc.setTextColor(...rgb(color));
    const lh = size * 0.44;
    doc.splitTextToSize(clean(text), maxW - indent).forEach((l) => {
      if (y + lh > H - M) { doc.addPage(); y = M; }
      doc.text(l, M + indent, y); y += lh;
    });
    y += gap;
  };
  const room = (mm) => { if (y > H - M - mm) { doc.addPage(); y = M; } };

  // cover band
  doc.setFillColor(11, 27, 74); doc.rect(0, 0, W, 46, 'F');
  doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold'); doc.setFontSize(24);
  doc.text('Quantum Technology Roadmap', M, 24);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(11);
  doc.text('QuantumVerse  |  6 months, one foundation, five specialization paths', M, 33);
  doc.text('Suggested study time: 15-20 hours per week', M, 39);
  y = 58;

  write('The one-line plan', { size: 13, bold: true, color: '#0b1b4a' });
  write(PLAN, { gap: 6 });

  PHASES.forEach((p, pi) => {
    room(60);
    doc.setFillColor(...rgb(p.color)); doc.rect(M, y - 4.5, maxW, 9, 'F');
    doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold'); doc.setFontSize(12.5);
    doc.text(clean(`Month ${p.month} - ${p.title}  (${p.level})`), M + 3, y + 1.6);
    y += 11;
    write(p.sub, { bold: true, color: '#334155' });
    write(`Objective: ${p.objective}`);
    write('Topics to cover', { bold: true, color: '#0b1b4a', size: 11, gap: 1 });
    p.topics.forEach((t, ti) => write(`${mark(pi, ti)}  ${t}`, { indent: 3, gap: 0.6 }));
    y += 1.5;
    write(`You will be able to: ${p.outcome}`, { gap: 0.8 });
    write(`Target: ${p.target}`, { gap: 7 });
  });

  room(40);
  write('Five specialization paths', { size: 15, bold: true, color: '#0b1b4a', gap: 3 });
  PATHS.forEach((p) => {
    room(45);
    write(`${p.title} - ${p.tag}`, { bold: true, size: 11.5, color: p.color, gap: 1 });
    write(`Study: ${p.topics.join(', ')}.`, { gap: 0.8 });
    write(`Starter project: ${p.project}`, { gap: 0.8 });
    if (p.careers) write(`Where it leads: ${p.careers}`, { gap: 5 });
  });

  room(40);
  write('Recommended tools', { size: 15, bold: true, color: '#0b1b4a', gap: 3 });
  TOOLS.forEach(([n, d]) => write(`${n}: ${d}`, { indent: 3, gap: 0.8 }));
  y += 5; room(40);
  write('Recommended books', { size: 15, bold: true, color: '#0b1b4a', gap: 3 });
  BOOKS.forEach(([t, a, w]) => write(`${t} - ${a} (${w})`, { indent: 3, gap: 0.8 }));
  y += 8; room(30);
  write(`"${QUOTE[0]}"`, { size: 14, bold: true, color: '#0b1b4a', gap: 1 });
  write(`- ${QUOTE[1]}`, { color: '#0f766e' });

  const n = doc.getNumberOfPages();
  for (let i = 1; i <= n; i++) {
    doc.setPage(i); doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(120, 130, 150);
    doc.text(`QuantumVerse Roadmap  |  Page ${i} of ${n}`, W / 2, H - 8, { align: 'center' });
  }
  doc.save('QuantumVerse-Roadmap.pdf');
}

/* ---------------- Word ---------------- */
function makeWord() {
  const body = `
  <h1>Quantum Technology Roadmap</h1>
  <p><i>QuantumVerse - 6 months, one foundation, five specialization paths. Suggested study time: 15-20 hours per week.</i></p>
  <h2>The one-line plan</h2><p>${esc(PLAN)}</p>
  ${PHASES.map((p, pi) => `
    <h2 style="color:${p.color}">Month ${p.month}: ${esc(p.title)} (${esc(p.level)})</h2>
    <p><b>${esc(p.sub)}</b></p><p><b>Objective:</b> ${esc(p.objective)}</p>
    <p><b>Topics to cover</b></p>
    <ul>${p.topics.map((t, ti) => `<li>${mark(pi, ti)} ${esc(t)}</li>`).join('')}</ul>
    <p><b>You will be able to:</b> ${esc(p.outcome)}</p><p><b>Target:</b> ${esc(p.target)}</p>`).join('')}
  <h2>Five specialization paths</h2>
  ${PATHS.map((p) => `<h3 style="color:${p.color}">${esc(p.title)} - ${esc(p.tag)}</h3>
    <p><b>Study:</b> ${p.topics.map(esc).join(', ')}.</p><p><b>Starter project:</b> ${esc(p.project)}</p>
    ${p.careers ? `<p><b>Where it leads:</b> ${esc(p.careers)}</p>` : ''}`).join('')}
  <h2>Recommended tools</h2>
  <table border="1" cellpadding="6" cellspacing="0" style="border-collapse:collapse;width:100%">
    <tr style="background:#e8eefc"><th align="left">Tool / platform</th><th align="left">Main purpose</th></tr>
    ${TOOLS.map(([n, d]) => `<tr><td>${esc(n)}</td><td>${esc(d)}</td></tr>`).join('')}</table>
  <h2>Recommended books</h2>
  <ul>${BOOKS.map(([t, a, w]) => `<li><b>${esc(t)}</b> - ${esc(a)} (${esc(w)})</li>`).join('')}</ul>
  <blockquote style="font-size:16pt"><b>"${esc(QUOTE[0])}"</b><br><span style="color:#0f766e">- ${esc(QUOTE[1])}</span></blockquote>`;
  const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>QuantumVerse Roadmap</title>
    <style>body{font-family:Calibri,Arial,sans-serif;color:#1e293b}h1{color:#0b1b4a}h2{color:#0b1b4a}</style></head><body>${body}</body></html>`;
  save(new Blob(['\ufeff', html], { type: 'application/msword' }), 'QuantumVerse-Roadmap.doc');
}

document.getElementById('dl-pdf')?.addEventListener('click', () => {
  try { makePDF(); toast('Your PDF roadmap is downloading \u{1F4C4}', '\u2705'); } catch (e) { console.error(e); toast('Could not create the PDF, see the console', '\u26A0\uFE0F'); }
});
document.getElementById('dl-word')?.addEventListener('click', () => {
  try { makeWord(); toast('Your Word roadmap is downloading \u{1F4DD}', '\u2705'); } catch (e) { console.error(e); toast('Could not create the Word file, see the console', '\u26A0\uFE0F'); }
});