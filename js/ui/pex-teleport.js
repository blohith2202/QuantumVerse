/* pex-teleport.js - Quantum Teleportation on the Experiments page.
   Replaces the "Bloch Sphere Challenges" card in the experiment list with a Teleportation card (below Photoelectric Effect). */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const KEY = 'quantumverse-tp-v1';
const rad = (d) => (d * Math.PI) / 180;
const PSI = '|&psi;&#x27E9;';
const go = (id) => { const el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); };

/* ===================== styles ===================== */
const st = document.createElement('style');
st.textContent = `
.pex-cards{grid-template-columns:1fr!important}
.pex-card--tp::before{background:linear-gradient(90deg,#0ea5e9,#6366f1,#a855f7)}
.tp{--ink:#0b1b4a;--mut:#475569;--ln:#dbe3f5;--bl:#2563eb;--tl:#0d9488;--vi:#7c3aed;background:#fff;color:var(--ink);border:1px solid var(--ln);border-radius:26px;padding:clamp(14px,2.6vw,28px);box-shadow:0 14px 40px rgba(11,27,74,.08)}
.tp h2,.tp h3,.tp h4{color:var(--ink);margin:0}.tp p{line-height:1.6}
.tp-top{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap}
.tp-meta{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}
.tp-meta span{padding:4px 11px;border-radius:999px;font-size:.78rem;font-weight:700;background:#f1f5ff}
.tp-nav{display:flex;gap:8px;flex-wrap:wrap;margin:16px 0 4px}
.tp-chip{cursor:pointer;font:inherit;font-weight:700;font-size:.85rem;padding:8px 14px;border-radius:999px;color:var(--ink);background:#fff;border:1px solid var(--ln);transition:border-color .2s,background .2s}
.tp-chip:hover{border-color:var(--bl);background:#eef3ff}
.tp-sec{margin-top:36px}
.tp-h{display:flex;align-items:center;gap:10px;font-size:1.3rem;margin-bottom:14px}
.tp-h i{font-style:normal;width:32px;height:32px;border-radius:50%;display:grid;place-items:center;color:#fff;font-size:.95rem;background:linear-gradient(135deg,#0ea5e9,#6366f1)}
.tp-def{padding:18px 20px;border-radius:18px;background:linear-gradient(135deg,#eaf6ff,#f1eeff);border:1px solid #cfe0ff;font-size:1.05rem}
.tp-warn{margin-top:12px;padding:14px 16px;border-radius:14px;background:#fff7e6;border:1px solid #f5c26b;color:#7c4a03}
.tp-warn p,.tp-def p{margin:0}
.tp-flow{display:flex;flex-wrap:wrap;align-items:stretch;gap:8px;margin-top:14px}
.tp-flow span{flex:1 1 130px;padding:12px;border-radius:14px;background:#f6f8ff;border:1px solid var(--ln);text-align:center;font-weight:700;font-size:.9rem}
.tp-flow span small{display:block;color:var(--mut);font-weight:600}
.tp-flow em{align-self:center;font-style:normal;color:var(--bl);font-weight:800}
.tp-flow .ok{background:#e6fbf4;border-color:#5eead4}
.tp-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;margin-top:14px}
.tp-card{padding:16px 18px;border-radius:18px;background:#fff;border:1px solid var(--ln);border-top:4px solid var(--c,#2563eb)}
.tp-card b{display:block;margin-bottom:4px}.tp-card p{margin:0;color:var(--mut);font-size:.94rem}
.tp-steps{list-style:none;margin:14px 0 0;padding:0;display:grid;gap:10px;counter-reset:s}
.tp-steps li{counter-increment:s;display:flex;gap:12px;align-items:flex-start;padding:14px 16px;border-radius:16px;background:#f6f8ff;border:1px solid var(--ln)}
.tp-steps li::before{content:counter(s);flex:none;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;color:#fff;font-weight:800;background:var(--bl)}
.tp-math{margin-top:14px;padding:16px 18px;border-radius:18px;background:#fbfcff;border:1px solid var(--ln)}
.tp-math p{margin:6px 0}
.tp-eq{display:block;margin:6px 0;font:italic 600 1.3rem Georgia,"Times New Roman",serif}
.tp-wrap{overflow-x:auto}
.tp-table{width:100%;border-collapse:collapse;margin-top:10px;font-size:.94rem}
.tp-table th,.tp-table td{padding:10px 12px;border:1px solid var(--ln);text-align:left;vertical-align:top}
.tp-table th{background:#eef3ff}
.tp-table tr.hit td{background:#fff7e6;font-weight:700}
.tp-svg{width:100%;height:auto;display:block;border-radius:16px;background:#f8fbff;border:1px solid var(--ln)}
.tp-two{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:14px;margin-top:14px}
.tp-mu{color:var(--mut)}
.tp-lab{margin-top:6px;padding:16px;border-radius:20px;background:#fbfcff;border:1px solid var(--ln)}
.tp-ctl{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;align-items:end}
.tp-sl{display:grid;gap:4px;font-size:.88rem;font-weight:700}
.tp-sl input{width:100%;accent-color:var(--bl)}
.tp-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.tpc{opacity:.3;transition:opacity .4s}.tpc.on{opacity:1}.tpc.now .hl{stroke:#f59e0b;stroke-width:3}
.tp-narr{margin:12px 0;padding:14px 16px;border-radius:14px;background:#eef3ff;border:1px solid #cfe0ff;min-height:4.2em}
.tp-panels{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px}
.tp-pan{padding:14px;border-radius:16px;background:#fff;border:1px solid var(--ln);text-align:center}
.tp-pan h4{font-size:.9rem;margin-bottom:6px}
.tp-pan canvas{width:100%;max-width:220px;height:auto;aspect-ratio:1/1;display:block;margin:0 auto}
.tp-fid{font-weight:800;color:var(--tl);margin-top:6px}
.tp-bits{display:flex;gap:10px;justify-content:center;margin:8px 0}
.tp-bit{width:54px;height:54px;border-radius:14px;display:grid;place-items:center;font-size:1.5rem;font-weight:800;background:#f1f5ff;border:2px solid var(--ln)}
.tp-bit.on{background:#fff7e6;border-color:#f59e0b;animation:tp-pop .4s ease both}
@keyframes tp-pop{from{transform:scale(.6);opacity:0}to{transform:none;opacity:1}}
.tp-tog{cursor:pointer;font:inherit;font-weight:800;padding:10px 18px;border-radius:12px;color:var(--ink);background:#fff;border:2px solid var(--ln)}
.tp-tog[aria-pressed="true"]{background:#e6fbf4;border-color:#14b8a6;color:#0f766e}
.tp-tog:disabled{opacity:.45;cursor:not-allowed}
.tp-msg{margin:10px 0 0;padding:10px 12px;border-radius:12px;background:#f1f5ff;min-height:2.6em}
.tp-msg.ok{background:#e6fbf4;color:#065f46}.tp-msg.bad{background:#fef2f2;color:#991b1b}
.tp-bar{height:8px;border-radius:99px;background:#e5ebfa;overflow:hidden;margin:8px 0}
.tp-bar i{display:block;height:100%;background:linear-gradient(90deg,#0ea5e9,#6366f1);transition:width .5s ease}
.tp-tasklist{list-style:none;margin:12px 0 0;padding:0;display:grid;gap:10px}
.tp-task{display:flex;gap:14px;padding:16px;border-radius:18px;background:#fff;border:1px solid var(--ln);transition:border-color .3s,background .3s}
.tp-task.done{background:#f0fdf9;border-color:#5eead4}
.tp-chk{flex:none;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;font-weight:800;color:var(--bl);background:#eaf1ff}
.tp-task.done .tp-chk{background:#14b8a6;color:#fff}
.tp-task p{margin:3px 0 0;color:var(--mut);font-size:.94rem}
.tp-guide{margin-top:6px}.tp-guide summary{cursor:pointer;font-weight:700;color:var(--bl)}
.tp-why{margin-top:8px!important;padding:10px 12px;border-radius:12px;background:#e6fbf4;color:#065f46!important}
.tp-win{margin-top:14px;padding:20px;text-align:center;border-radius:20px;color:#fff;background:linear-gradient(135deg,#0b1b4a,#2563eb 60%,#7c3aed)}
.tp-win h3{color:#fff}.tp-win p{color:#dbe7ff;margin:6px 0 12px}
.tp-box{padding:18px;border-radius:18px;background:#fff;border:1px solid var(--ln)}
.tp-opts{display:grid;gap:8px;margin:10px 0}
.tp-opt{cursor:pointer;font:inherit;text-align:left;padding:12px 14px;border-radius:12px;color:var(--ink);background:#f6f8ff;border:1px solid var(--ln)}
.tp-opt:hover:not(:disabled){border-color:var(--bl)}.tp-opt.ok{border-color:#14b8a6;background:#e6fbf4}.tp-opt.bad{border-color:#ef4444;background:#fef2f2}.tp-opt:disabled{cursor:default}
.tp-score{font-size:2.6rem;font-weight:800;color:var(--bl)}
.tp-rev{margin-top:30px;padding:18px 20px;border-radius:18px;background:linear-gradient(135deg,#eaf6ff,#f1eeff);border:1px solid #cfe0ff}
@media (prefers-reduced-motion:reduce){.tp-bit.on{animation:none}.tpc,.tp-bar i{transition:none}}
`;
document.head.appendChild(st);

/* ===================== static content ===================== */
const FLOW = '<div class="tp-flow"><span>Unknown qubit<small>Alice</small></span><em>&rarr;</em><span>Entanglement + Bell measurement</span><em>&rarr;</em><span>2 classical bits</span><em>&rarr;</em><span>Correction gates<small>Bob</small></span><em>&rarr;</em><span class="ok">Bob has ' + PSI + '</span></div>';

const SCENE = '<svg class="tp-svg" viewBox="0 0 720 250" role="img" aria-label="Alice and Bob share an entangled pair and a classical channel">'
  + '<rect x="10" y="80" width="170" height="100" rx="16" fill="#eaf1ff" stroke="#2563eb" stroke-width="2"/>'
  + '<text x="95" y="115" text-anchor="middle" font-size="17" font-weight="700" fill="#0b1b4a">Alice</text><text x="95" y="137" text-anchor="middle" font-size="12" fill="#475569">Bengaluru</text><text x="95" y="157" text-anchor="middle" font-size="12" fill="#475569">holds the unknown qubit</text>'
  + '<rect x="540" y="80" width="170" height="100" rx="16" fill="#e6fbf4" stroke="#0d9488" stroke-width="2"/>'
  + '<text x="625" y="115" text-anchor="middle" font-size="17" font-weight="700" fill="#0b1b4a">Bob</text><text x="625" y="137" text-anchor="middle" font-size="12" fill="#475569">Chennai</text><text x="625" y="157" text-anchor="middle" font-size="12" fill="#475569">applies X / Z correction</text>'
  + '<path d="M180 100 C260 30 460 30 540 100" fill="none" stroke="#7c3aed" stroke-width="3" stroke-dasharray="8 8"><animate attributeName="stroke-dashoffset" from="0" to="-32" dur="1.2s" repeatCount="indefinite"/></path>'
  + '<text x="360" y="22" text-anchor="middle" font-size="14" font-weight="700" fill="#7c3aed">Shared entangled pair (made earlier)</text>'
  + '<line x1="180" y1="165" x2="540" y2="165" stroke="#cbd5e1" stroke-width="4"/>'
  + '<circle r="6" fill="#2563eb"><animateMotion dur="2.4s" repeatCount="indefinite" path="M180 165 L540 165"/></circle>'
  + '<circle r="6" fill="#2563eb"><animateMotion dur="2.4s" begin="0.5s" repeatCount="indefinite" path="M180 165 L540 165"/></circle>'
  + '<text x="360" y="205" text-anchor="middle" font-size="14" font-weight="700" fill="#2563eb">Classical channel: 2 bits (phone, internet, fibre)</text>'
  + '<text x="360" y="238" text-anchor="middle" font-size="12" fill="#64748b">Illustration only. Real systems use photons, optical fibre or satellites.</text></svg>';

const CIRC = '<svg class="tp-svg" viewBox="0 0 910 280" role="img" aria-label="Teleportation circuit">'
  + '<g font-size="13" font-weight="700" fill="#334155"><text x="10" y="55">q0 &middot; Alice</text><text x="10" y="123">q1 &middot; Alice</text><text x="10" y="193">q2 &middot; Bob</text></g>'
  + '<g font-size="11" fill="#64748b"><text x="10" y="72">unknown ' + PSI + '</text><text x="10" y="140">half of pair, |0&#x27E9;</text><text x="10" y="210">starts |0&#x27E9;</text></g>'
  + '<g stroke="#94a3b8" stroke-width="2"><line x1="150" y1="60" x2="605" y2="60"/><line x1="150" y1="130" x2="605" y2="130"/><line x1="150" y1="200" x2="835" y2="200"/></g>'
  + '<g class="tpc" data-g="1"><rect class="hl" x="182" y="112" width="36" height="36" rx="6" fill="#fff" stroke="#2563eb" stroke-width="2"/><text x="200" y="136" text-anchor="middle" font-size="16" font-weight="800" fill="#0b1b4a">H</text>'
  + '<line class="hl" x1="270" y1="130" x2="270" y2="200" stroke="#2563eb" stroke-width="2"/><circle cx="270" cy="130" r="6" fill="#2563eb"/><circle class="hl" cx="270" cy="200" r="13" fill="#fff" stroke="#2563eb" stroke-width="2"/><path d="M270 187v26M257 200h26" stroke="#2563eb" stroke-width="2"/>'
  + '<text x="235" y="262" font-size="12" fill="#475569" text-anchor="middle">1. Share a Bell pair</text></g>'
  + '<g class="tpc" data-g="2"><line class="hl" x1="370" y1="60" x2="370" y2="130" stroke="#7c3aed" stroke-width="2"/><circle cx="370" cy="60" r="6" fill="#7c3aed"/><circle class="hl" cx="370" cy="130" r="13" fill="#fff" stroke="#7c3aed" stroke-width="2"/><path d="M370 117v26M357 130h26" stroke="#7c3aed" stroke-width="2"/>'
  + '<text x="370" y="262" font-size="12" fill="#475569" text-anchor="middle">2. Alice: CNOT</text></g>'
  + '<g class="tpc" data-g="3"><rect class="hl" x="447" y="42" width="36" height="36" rx="6" fill="#fff" stroke="#7c3aed" stroke-width="2"/><text x="465" y="66" text-anchor="middle" font-size="16" font-weight="800" fill="#0b1b4a">H</text>'
  + '<text x="465" y="262" font-size="12" fill="#475569" text-anchor="middle">3. Alice: H</text></g>'
  + '<g class="tpc" data-g="4"><rect class="hl" x="545" y="42" width="40" height="36" rx="6" fill="#fff" stroke="#d97706" stroke-width="2"/><path d="M554 68a11 11 0 0 1 22 0M565 68l7-12" fill="none" stroke="#0b1b4a" stroke-width="2"/>'
  + '<rect class="hl" x="545" y="112" width="40" height="36" rx="6" fill="#fff" stroke="#d97706" stroke-width="2"/><path d="M554 138a11 11 0 0 1 22 0M565 138l7-12" fill="none" stroke="#0b1b4a" stroke-width="2"/>'
  + '<path d="M585 130H700V182" fill="none" stroke="#d97706" stroke-width="5" opacity=".45"/><path d="M585 60H800V182" fill="none" stroke="#d97706" stroke-width="5" opacity=".45"/>'
  + '<text x="642" y="120" font-size="12" font-weight="700" fill="#b45309" text-anchor="middle">m1</text><text x="692" y="50" font-size="12" font-weight="700" fill="#b45309" text-anchor="middle">m0</text>'
  + '<text x="565" y="262" font-size="12" fill="#475569" text-anchor="middle">4. Measure: 2 bits</text></g>'
  + '<g class="tpc" data-g="5"><rect class="hl" x="682" y="182" width="36" height="36" rx="6" fill="#fff" stroke="#0d9488" stroke-width="2"/><text x="700" y="206" text-anchor="middle" font-size="16" font-weight="800" fill="#0b1b4a">X</text>'
  + '<rect class="hl" x="782" y="182" width="36" height="36" rx="6" fill="#fff" stroke="#0d9488" stroke-width="2"/><text x="800" y="206" text-anchor="middle" font-size="16" font-weight="800" fill="#0b1b4a">Z</text>'
  + '<text x="700" y="240" font-size="11" fill="#475569" text-anchor="middle">if m1 = 1</text><text x="800" y="240" font-size="11" fill="#475569" text-anchor="middle">if m0 = 1</text>'
  + '<text x="868" y="190" font-size="12" font-weight="700" fill="#0f766e" text-anchor="middle">Bob:</text><text x="868" y="206" font-size="12" font-weight="700" fill="#0f766e" text-anchor="middle">' + PSI + '</text></g></svg>';

function sectionUnderstand() {
  return '<section class="tp-sec" id="tp-s1"><h3 class="tp-h"><i>1</i>Understand the idea</h3>'
    + '<div class="tp-def"><p><b>Quantum teleportation</b> is a quantum communication process in which the <b>unknown quantum state</b> of one qubit is transferred from a sender (<b>Alice</b>) to a receiver (<b>Bob</b>) using <b>quantum entanglement</b> and <b>two classical bits</b> of communication.</p></div>'
    + '<div class="tp-warn"><p><b>Important:</b> it transfers the quantum <i>state</i>, not the physical particle. No matter travels, and the original is not copied.</p></div>'
    + FLOW
    + '<h4 style="margin-top:22px">Three essential requirements</h4><div class="tp-grid">'
    + '<div class="tp-card" style="--c:#2563eb"><b>1. An unknown qubit</b><p>The quantum state to be transferred. Even Alice does not know it.</p></div>'
    + '<div class="tp-card" style="--c:#7c3aed"><b>2. Entanglement</b><p>A shared Bell pair: one qubit with Alice, one with Bob.</p></div>'
    + '<div class="tp-card" style="--c:#d97706"><b>3. Classical communication</b><p>Two ordinary bits sent from Alice to Bob (never faster than light).</p></div></div>'
    + '<h4 style="margin-top:22px">How it works in four steps</h4><ol class="tp-steps">'
    + '<li><div><b>Share entanglement.</b> Alice and Bob share an entangled Bell pair.</div></li>'
    + '<li><div><b>Bell measurement.</b> Alice performs a Bell-state measurement on her two qubits (the unknown one and her half of the pair).</div></li>'
    + '<li><div><b>Send two bits.</b> Alice sends the measurement result, 2 classical bits, to Bob.</div></li>'
    + '<li><div><b>Correct.</b> Bob applies the required correction gate and recovers the original state.</div></li></ol>'
    + '<h4 style="margin-top:22px">The mathematics</h4><div class="tp-math">'
    + '<p>The unknown qubit:</p><span class="tp-eq">' + PSI + ' = &alpha;|0&#x27E9; + &beta;|1&#x27E9;</span>'
    + '<p>&alpha; and &beta; are the amplitudes of 0 and 1, and |&alpha;|<sup>2</sup> + |&beta;|<sup>2</sup> = 1. The shared Bell pair:</p><span class="tp-eq">|&Phi;<sup>+</sup>&#x27E9; = (|00&#x27E9; + |11&#x27E9;) / &radic;2</span>'
    + '<p><b>Bob\'s correction</b> depends on Alice\'s two bits (m0 m1):</p><div class="tp-wrap"><table class="tp-table"><thead><tr><th>Alice\'s bits</th><th>Bob\'s correction</th></tr></thead><tbody><tr><td>00</td><td>I (no operation)</td></tr><tr><td>01</td><td>X gate</td></tr><tr><td>10</td><td>Z gate</td></tr><tr><td>11</td><td>X and Z (XZ)</td></tr></tbody></table></div>'
    + '<p>After the correction Bob holds <b>' + PSI + ' = &alpha;|0&#x27E9; + &beta;|1&#x27E9;</b>.</p></div>'
    + '<h4 style="margin-top:22px">Teleportation vs classical communication</h4><div class="tp-wrap"><table class="tp-table"><thead><tr><th>Quantum teleportation</th><th>Classical communication</th></tr></thead><tbody>'
    + '<tr><td>Transfers an unknown quantum state</td><td>Transfers classical information</td></tr><tr><td>Uses entanglement</td><td>Does not need entanglement</td></tr>'
    + '<tr><td>Needs measurement and correction</td><td>Uses ordinary encoding and decoding</td></tr><tr><td>The original state is destroyed by the measurement</td><td>Classical information can be copied</td></tr></tbody></table></div>'
    + '<h4 style="margin-top:22px">Quick facts</h4><div class="tp-wrap"><table class="tp-table"><tbody>'
    + '<tr><th>Who proposed it?</th><td>Charles Bennett and collaborators (1993)</td></tr><tr><th>Who sends / receives?</th><td>Alice sends, Bob receives</td></tr>'
    + '<tr><th>What is transferred?</th><td>The quantum state</td></tr><tr><th>How many classical bits?</th><td>2</td></tr>'
    + '<tr><th>Is entanglement required?</th><td>Yes</td></tr><tr><th>Is the original qubit copied?</th><td>No</td></tr>'
    + '<tr><th>Faster-than-light communication?</th><td>No</td></tr></tbody></table></div></section>';
}

function sectionReal() {
  return '<section class="tp-sec" id="tp-s2"><h3 class="tp-h"><i>2</i>Real-life examples</h3>'
    + '<p class="tp-mu" style="margin-top:0">Think of Alice in Bengaluru and Bob in Chennai.</p>' + SCENE
    + '<p class="tp-mu">Alice has an unknown quantum state. She and Bob already share an entangled pair. Alice measures and sends two classical bits. Bob applies the matching correction and reconstructs her state. <i>This is an illustrative example: today, teleporting arbitrary quantum states between cities needs specialised quantum hardware and communication infrastructure.</i></p>'
    + '<h4 style="margin-top:20px">Everyday analogies (imperfect, but helpful)</h4><div class="tp-grid">'
    + '<div class="tp-card" style="--c:#0ea5e9"><b>Cut and paste, not copy and paste</b><p>When you move a file with cut and paste, it arrives and the original disappears. Teleportation works the same way: the state arrives at Bob and is destroyed at Alice.</p></div>'
    + '<div class="tp-card" style="--c:#7c3aed"><b>A locked box and a phone call</b><p>The entangled pair is like a locked box delivered earlier. It is useless until Alice phones the two-bit key. Without the call, Bob cannot unlock the state.</p></div>'
    + '<div class="tp-card" style="--c:#14b8a6"><b>Moving a recipe, not the kitchen</b><p>Only the information (the state) moves. No ingredients, no particle, no matter travels.</p></div></div>'
    + '<h4 style="margin-top:20px">Where it is used</h4><div class="tp-grid">'
    + '<div class="tp-card" style="--c:#2563eb"><b>Quantum communication networks</b><p>Moving quantum information between distant nodes.</p></div>'
    + '<div class="tp-card" style="--c:#7c3aed"><b>Quantum internet</b><p>Connecting quantum devices with quantum links.</p></div>'
    + '<div class="tp-card" style="--c:#0d9488"><b>Connecting quantum computers</b><p>Passing qubits from one processor to another.</p></div>'
    + '<div class="tp-card" style="--c:#d97706"><b>Quantum repeaters</b><p>Extending entanglement over long distances.</p></div>'
    + '<div class="tp-card" style="--c:#ef4444"><b>Distributed quantum computing</b><p>Sharing one computation across several machines.</p></div></div>'
    + '<h4 style="margin-top:20px">From idea to experiment</h4><ol class="tp-steps"><li><div><b>1993.</b> Bennett and collaborators propose quantum teleportation.</div></li><li><div><b>Late 1990s.</b> The first laboratory demonstrations teleport the states of single photons.</div></li><li><div><b>2017.</b> A satellite experiment teleports photon states from the ground to orbit, over more than 1,000 km.</div></li></ol>'
    + '<h4 style="margin-top:20px">Myths and facts</h4><div class="tp-grid">'
    + '<div class="tp-card" style="--c:#ef4444"><b>Myth: it beams people or objects</b><p>Fact: only a quantum state is transferred, never matter.</p></div>'
    + '<div class="tp-card" style="--c:#ef4444"><b>Myth: it is instant</b><p>Fact: Bob needs Alice\'s 2 classical bits, which travel at light speed or slower. Until then his qubit looks random.</p></div>'
    + '<div class="tp-card" style="--c:#ef4444"><b>Myth: it copies the qubit</b><p>Fact: the no-cloning theorem forbids copying. Alice\'s original is destroyed by her measurement.</p></div></div></section>';
}

/* ===================== quantum engine: q0 unknown, q1 Alice half, q2 Bob ===================== */
const R2 = Math.SQRT1_2;
const GH = [[[R2, 0], [R2, 0]], [[R2, 0], [-R2, 0]]];
const GX = [[[0, 0], [1, 0]], [[1, 0], [0, 0]]];
const GZ = [[[1, 0], [0, 0]], [[0, 0], [-1, 0]]];
const cmul = (u, xr, xi) => [u[0] * xr - u[1] * xi, u[0] * xi + u[1] * xr];
function fresh(th, ph) {
  const re = [0, 0, 0, 0, 0, 0, 0, 0], im = [0, 0, 0, 0, 0, 0, 0, 0];
  re[0] = Math.cos(rad(th) / 2);
  re[4] = Math.cos(rad(ph)) * Math.sin(rad(th) / 2);
  im[4] = Math.sin(rad(ph)) * Math.sin(rad(th) / 2);
  return { re, im };
}
const copy = (s) => ({ re: s.re.slice(), im: s.im.slice() });
function gate(s, q, U) {
  const m = 1 << (2 - q);
  for (let i = 0; i < 8; i++) {
    if (i & m) continue;
    const j = i | m;
    const a0 = cmul(U[0][0], s.re[i], s.im[i]), a1 = cmul(U[0][1], s.re[j], s.im[j]);
    const b0 = cmul(U[1][0], s.re[i], s.im[i]), b1 = cmul(U[1][1], s.re[j], s.im[j]);
    s.re[i] = a0[0] + a1[0]; s.im[i] = a0[1] + a1[1]; s.re[j] = b0[0] + b1[0]; s.im[j] = b0[1] + b1[1];
  }
}
function cnot(s, c, t) {
  const cm = 1 << (2 - c), tm = 1 << (2 - t);
  for (let i = 0; i < 8; i++) {
    if ((i & cm) && !(i & tm)) {
      const j = i | tm;
      const r = s.re[i], m = s.im[i]; s.re[i] = s.re[j]; s.im[i] = s.im[j]; s.re[j] = r; s.im[j] = m;
    }
  }
}
function bloch(s, q) {
  const m = 1 << (2 - q);
  let r00 = 0, r11 = 0, cr = 0, ci = 0;
  for (let i = 0; i < 8; i++) {
    if (i & m) continue;
    const j = i | m;
    r00 += s.re[i] * s.re[i] + s.im[i] * s.im[i]; r11 += s.re[j] * s.re[j] + s.im[j] * s.im[j];
    cr += s.re[i] * s.re[j] + s.im[i] * s.im[j]; ci += s.im[i] * s.re[j] - s.re[i] * s.im[j];
  }
  return [2 * cr, -2 * ci, r00 - r11];
}
function measure(s) {
  const p = [0, 0, 0, 0];
  for (let i = 0; i < 8; i++) p[i >> 1] += s.re[i] * s.re[i] + s.im[i] * s.im[i];
  let r = Math.random(), k = 0;
  while (k < 3 && r >= p[k]) { r -= p[k]; k++; }
  let n = 0;
  for (let i = 0; i < 8; i++) { if ((i >> 1) !== k) { s.re[i] = 0; s.im[i] = 0; } else n += s.re[i] * s.re[i] + s.im[i] * s.im[i]; }
  n = Math.sqrt(n);
  for (let i = 0; i < 8; i++) { s.re[i] /= n; s.im[i] /= n; }
  return [k >> 1, k & 1];
}

/* ===================== Bloch sphere drawing ===================== */
function drawBloch(cv, v, ghost) {
  const S = 220, dpr = Math.min(devicePixelRatio || 1, 2);
  if (cv.width !== S * dpr) { cv.width = S * dpr; cv.height = S * dpr; }
  const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, S, S);
  const cx = S / 2, cy = S / 2, Rr = 80, az = rad(-35), el = rad(22);
  const P = (x, y, z) => {
    const x1 = x * Math.cos(az) - y * Math.sin(az), y1 = x * Math.sin(az) + y * Math.cos(az);
    return [cx + Rr * x1, cy - Rr * (z * Math.cos(el) + y1 * Math.sin(el))];
  };
  g.lineWidth = 1.5; g.strokeStyle = '#c7d4f0'; g.beginPath(); g.arc(cx, cy, Rr, 0, 7); g.stroke();
  const ring = (f, col) => { g.strokeStyle = col; g.beginPath(); for (let k = 0; k <= 64; k++) { const t = (k / 64) * Math.PI * 2, p = P(...f(t)); k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.stroke(); };
  ring((t) => [Math.cos(t), Math.sin(t), 0], '#c7d4f0'); ring((t) => [Math.cos(t), 0, Math.sin(t)], '#e3eaf8');
  g.strokeStyle = '#94a3b8'; g.lineWidth = 1;
  [[1, 0, 0], [0, 1, 0], [0, 0, 1]].forEach((a) => { const p1 = P(-a[0], -a[1], -a[2]), p2 = P(a[0], a[1], a[2]); g.beginPath(); g.moveTo(p1[0], p1[1]); g.lineTo(p2[0], p2[1]); g.stroke(); });
  g.fillStyle = '#475569'; g.font = '600 12px Inter, system-ui, sans-serif'; g.textAlign = 'center';
  const t0 = P(0, 0, 1.2), t1 = P(0, 0, -1.2), tx = P(1.2, 0, 0), ty = P(0, 1.2, 0);
  g.fillText('|0\u27E9', t0[0], t0[1]); g.fillText('|1\u27E9', t1[0], t1[1] + 8); g.fillText('x', tx[0], tx[1] + 4); g.fillText('y', ty[0], ty[1] + 4);
  const arrow = (vec, col, dash, w) => {
    const p = P(vec[0], vec[1], vec[2]);
    g.strokeStyle = col; g.fillStyle = col; g.lineWidth = w; g.setLineDash(dash); g.beginPath(); g.moveTo(cx, cy); g.lineTo(p[0], p[1]); g.stroke(); g.setLineDash([]);
    g.beginPath(); g.arc(p[0], p[1], 5, 0, 7); g.fill();
  };
  if (ghost) arrow(ghost, '#94a3b8', [5, 4], 2);
  arrow(v, '#2563eb', [], 3);
}

/* ===================== state ===================== */
const PSIS = { th: 70, ph: 40 };
let run = null, built = false, opened = false;
let wins = 0, userPsi = false;
const TK = new Array(10).fill(false);
const Q = { i: -1, score: 0, locked: false, best: 0 };
try { const v = JSON.parse(localStorage.getItem(KEY) || '{}'); (v.tk || []).forEach((n) => { TK[n] = true; }); Q.best = v.best || 0; wins = v.wins || 0; } catch (e) { /* ignore */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ tk: TK.map((d, i) => (d ? i : -1)).filter((i) => i >= 0), best: Q.best, wins })); } catch (e) { /* private mode */ } };
const psiVec = () => [Math.sin(rad(PSIS.th)) * Math.cos(rad(PSIS.ph)), Math.sin(rad(PSIS.th)) * Math.sin(rad(PSIS.ph)), Math.cos(rad(PSIS.th))];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const near = (a, b) => Math.abs(a - b) <= 3;
function newRun() { run = { step: 0, s: fresh(PSIS.th, PSIS.ph), snap: null, bits: null, x: false, z: false, tries: 0, auto: false, done: false, msg: '', cls: '' }; }
function view() {
  if (run.step < 4) return run.s;
  const s = copy(run.snap);
  if (run.x) gate(s, 2, GX);
  if (run.z) gate(s, 2, GZ);
  return s;
}
const fidelity = () => (1 + dot(bloch(view(), 2), psiVec())) / 2;

/* ===================== tasks ===================== */
const TASKS = [
  { t: 'Pick an unknown state', d: 'Choose a qubit state that is not simply |0\u27E9 or |1\u27E9.', g: 'Press a preset (|+\u27E9, |+i\u27E9 ...) or drag the theta and phi sliders in the lab, so that both amplitudes are non-zero.', w: 'Any state with two non-zero amplitudes is a superposition. Alice does not need to know it: teleportation works for any unknown qubit.' },
  { t: 'Share entanglement', d: 'Create the shared Bell pair, then look at Bob\'s sphere.', g: 'Click "Next step" once. Watch Bob\'s arrow.', w: 'The Bell pair is the shared resource. Bob\'s arrow shrank to the centre: on its own, an entangled qubit looks completely random.' },
  { t: 'Prepare Alice\'s measurement', d: 'Apply Alice\'s CNOT and then her Hadamard.', g: 'Click "Next step" two more times (step 2: CNOT, step 3: H).', w: 'CNOT and H make Alice\'s two qubits ready for a Bell-state measurement. Nothing is measured yet, and Bob\'s qubit still looks random.' },
  { t: 'Measure and send two bits', d: 'Let Alice measure and get her two classical bits.', g: 'Click "Next step" once more. Her bits m0 and m1 appear in the middle panel.', w: 'Each of the four outcomes has probability 1/4. Alice\'s qubits now hold only 0s and 1s: the original state is gone from her side, so nothing was cloned.' },
  { t: 'Correct on the first try', d: 'Use the table to choose the right gate for Bob.', g: 'After measuring, switch on the X and/or Z buttons as the table says, then press "Confirm correction". Do not use Auto-correct.', w: 'You read the table: 00 means nothing, 01 means X, 10 means Z and 11 means X and Z. Bob needs only Alice\'s two bits.' },
  { t: 'Try a wrong correction', d: 'Choose a gate that does NOT match the table and watch the fidelity drop.', g: 'Press "Teleport again", measure, switch on a gate that does not match the table, then confirm.', w: 'With the wrong gate Bob holds a different state (fidelity below 100 %). This is why the two classical bits are essential.' },
  { t: 'Get the outcome 11', d: 'Run until Alice\'s bits are 11 and fix it with X and Z.', g: 'Keep pressing "Teleport again" until the bits are 11 (a 1 in 4 chance). Turn on both X and Z and confirm.', w: 'Both bits equal to 1 means Bob\'s qubit suffered a bit flip and a phase flip. Applying X and Z undoes both.' },
  { t: 'Teleport |\u2212\u27E9', d: 'Teleport the minus state successfully.', g: 'Press the |\u2212\u27E9 preset, step through the protocol and correct Bob\'s qubit.', w: '|\u2212\u27E9 has a negative relative phase. Z corrections repair phase, so teleportation carries phase information too.' },
  { t: 'Teleport |+i\u27E9', d: 'Teleport a state with an imaginary phase.', g: 'Press the |+i\u27E9 preset, step through the protocol and correct Bob\'s qubit.', w: 'Teleportation preserves the whole state: the amplitudes and the phase.' },
  { t: 'Five successful teleportations', d: 'Complete five successful teleportations in total.', g: 'Use "Teleport again" after each success and repeat with any states.', w: 'It works every time, whatever the random outcome. Once Bob has the two bits, teleportation is deterministic.' },
];
function done(i) { if (!TK[i]) { TK[i] = true; save(); renderTasks(); } }
function onStep() { if (run.step >= 1) done(1); if (run.step >= 3) done(2); if (run.step >= 4) done(3); }
function renderTasks() {
  const el = $('#tp-tasks'); if (!el) return;
  const n = TK.filter(Boolean).length;
  el.innerHTML = '<div class="tp-bar"><i style="width:' + n * 10 + '%"></i></div><p class="tp-mu" style="margin:4px 0"><b>' + n + ' of 10</b> tasks complete. Do them in the lab above.</p>'
    + '<ol class="tp-tasklist">' + TASKS.map((t, i) => '<li class="tp-task' + (TK[i] ? ' done' : '') + '"><span class="tp-chk">' + (TK[i] ? '&#10003;' : i + 1) + '</span><div><b>' + t.t + '</b><p>' + t.d + '</p><details class="tp-guide"><summary>Guide</summary><p>' + t.g + '</p></details>' + (TK[i] ? '<p class="tp-why">' + t.w + '</p>' : '') + '</div></li>').join('') + '</ol>'
    + (n === 10 ? '<div class="tp-win"><h3>All 10 tasks complete!</h3><p>You have teleported states, handled all outcomes and seen why the classical bits matter.</p><div class="tp-row" style="justify-content:center"><button type="button" class="btn btn--small" style="background:#fff;color:#0b1b4a" data-act="to-quiz">Take the quiz &rarr;</button><button type="button" class="btn btn--small" style="background:rgba(255,255,255,.2);color:#fff" data-act="redo-tasks">Repeat tasks</button></div></div>' : '');
}

/* ===================== quiz ===================== */
const QUIZ = [
  { q: 'What does quantum teleportation transfer?', o: ['The physical particle', 'The unknown quantum state', 'Only classical bits'], a: 1, w: 'It transfers the quantum state, not the particle. No matter moves.' },
  { q: 'How many classical bits does Alice send to Bob?', o: ['1', '2', '4'], a: 1, w: 'Her Bell measurement has four outcomes (00, 01, 10, 11), which take 2 bits to describe.' },
  { q: 'Which resource must Alice and Bob share before they start?', o: ['A secret password', 'An entangled Bell pair', 'The same classical computer'], a: 1, w: 'The shared Bell pair, for example (|00\u27E9 + |11\u27E9)/\u221A2, is the quantum resource that makes teleportation possible.' },
  { q: 'Can teleportation send information faster than light?', o: ['Yes, it is instant', 'No, Bob needs the classical bits', 'Only over short distances'], a: 1, w: 'Bob cannot recover the state without the 2 classical bits, which cannot travel faster than light. Before they arrive his qubit looks random.' },
  { q: 'What happens to Alice\'s original qubit state when she measures?', o: ['It stays unchanged', 'It is destroyed (collapsed)', 'It is copied and kept'], a: 1, w: 'The measurement destroys the original state. This is consistent with the no-cloning theorem: there is never a second copy.' },
  { q: 'Alice\'s bits are 01. Which correction does Bob apply?', o: ['I (nothing)', 'X', 'Z'], a: 1, w: 'From the table: 00 gives I, 01 gives X, 10 gives Z and 11 gives X and Z.' },
  { q: 'Alice\'s bits are 11. What does Bob apply?', o: ['Nothing', 'Only Z', 'X and Z'], a: 2, w: 'For 11, Bob applies both X and Z (written XZ).' },
  { q: 'What does |\u03B1|\u00B2 + |\u03B2|\u00B2 = 1 mean for \u03B1|0\u27E9 + \u03B2|1\u27E9?', o: ['The two amplitudes are equal', 'The probabilities of 0 and 1 add up to 100 %', 'The qubit is entangled'], a: 1, w: 'This is normalisation: the probabilities of measuring 0 and 1 must add up to 1.' },
  { q: 'Who proposed quantum teleportation in 1993?', o: ['Einstein', 'Charles Bennett and collaborators', 'Schr\u00F6dinger'], a: 1, w: 'Charles Bennett and collaborators proposed the protocol in 1993.' },
  { q: 'Which is a real application of teleportation?', o: ['Beaming people between cities', 'Connecting quantum computers and networks', 'Faster ordinary downloads'], a: 1, w: 'Teleportation is a building block for quantum networks, repeaters, a quantum internet and distributed quantum computing.' },
];
function renderQuiz() {
  const el = $('#tp-quiz'); if (!el) return;
  if (Q.i < 0) { el.innerHTML = '<div class="tp-box"><p class="tp-mu" style="margin-top:0">Ten questions, each with an explanation. Best score: ' + Q.best + ' / 10.</p><button type="button" class="btn btn--primary" data-q="start">Start the quiz</button></div>'; return; }
  if (Q.i >= QUIZ.length) {
    el.innerHTML = '<div class="tp-box" style="text-align:center"><div class="tp-score">' + Q.score + ' / 10</div><p>' + (Q.score >= 9 ? 'Excellent! You understand quantum teleportation.' : Q.score >= 6 ? 'Good work. Review the explanations you missed.' : 'Keep going: revisit the concept and the lab, then try again.') + '</p><div class="tp-row" style="justify-content:center"><button type="button" class="btn btn--primary btn--small" data-q="start">Retake quiz</button><button type="button" class="btn btn--outline btn--small" data-q="review">Review the concept</button><button type="button" class="btn btn--outline btn--small" data-q="repeat">&#8634; Repeat experiment</button></div></div>'; return;
  }
  const q = QUIZ[Q.i];
  el.innerHTML = '<div class="tp-box"><div class="tp-bar"><i style="width:' + (Q.i / 10) * 100 + '%"></i></div><p class="tp-mu" style="margin:4px 0">Question ' + (Q.i + 1) + ' of 10 &middot; Score ' + Q.score + '</p><p><b>' + q.q + '</b></p><div class="tp-opts">' + q.o.map((o, k) => '<button type="button" class="tp-opt" data-qa="' + k + '">' + o + '</button>').join('') + '</div><p class="tp-msg" id="tp-qwhy" hidden></p><button type="button" class="btn btn--primary btn--small" id="tp-qnext" data-q="next" hidden>' + (Q.i === 9 ? 'See score' : 'Next question &rarr;') + '</button></div>';
}

/* ===================== lab UI ===================== */
const NARR = [
  'Alice holds an unknown qubit ' + PSI + ' (left sphere). Bob\'s qubit is empty, |0\u27E9. Nothing is shared yet. Click <b>Next step</b>.',
  '<b>Step 1: share a Bell pair.</b> H then CNOT entangle Alice\'s second qubit with Bob\'s. Look at Bob\'s sphere: the arrow shrank to the centre, so on its own his qubit looks random.',
  '<b>Step 2: Alice applies CNOT</b> between her unknown qubit and her half of the pair. The state starts to spread over all three qubits.',
  '<b>Step 3: Alice applies H</b> to her unknown qubit. Now measuring her two qubits is a Bell-state measurement. All four outcomes are equally likely.',
];
function bitsHTML() {
  return run.bits ? run.bits.map((b, i) => '<div class="tp-bit on" title="m' + i + '">' + b + '</div>').join('') : '<div class="tp-bit">?</div><div class="tp-bit">?</div>';
}
function paint() {
  if (!built || !run) return;
  const s = view(), a = bloch(s, 0), b = bloch(s, 2), pv = psiVec(), F = (1 + dot(b, pv)) / 2;
  $('#tp-o-th').textContent = PSIS.th + '\u00B0'; $('#tp-o-ph').textContent = PSIS.ph + '\u00B0';
  $('#tp-c-th').value = PSIS.th; $('#tp-c-ph').value = PSIS.ph;
  $$('.tpc').forEach((el) => {
    const n = Number(el.dataset.g);
    el.classList.toggle('on', n === 5 ? run.step >= 4 : run.step >= n);
    el.classList.toggle('now', n === 5 ? run.step === 4 && !run.done : run.step === n);
  });
  let narr = run.step < 4 ? NARR[run.step] : '<b>Step 4: Alice measured</b> and got <b>m0 m1 = ' + run.bits.join('') + '</b>. She sends these 2 classical bits to Bob (no faster than light). Bob\'s qubit is now one of four versions of ' + PSI + '. Use the table to choose his correction, then confirm.';
  if (run.done) narr = '<b>Success!</b> Bob\'s qubit is now exactly ' + PSI + '. The state moved from Alice to Bob, and Alice\'s original is gone. Press <b>Teleport again</b> to try another run.';
  $('#tp-narr').innerHTML = narr;
  $('#tp-bits').innerHTML = bitsHTML();
  $$('#tp-rule tbody tr').forEach((tr, i) => tr.classList.toggle('hit', !!run.bits && i === run.bits[0] * 2 + run.bits[1]));
  const live = run.step === 4 && !run.done;
  $('#tp-tx').disabled = !live; $('#tp-tz').disabled = !live; $('#tp-auto').disabled = !live; $('#tp-confirm').disabled = !live;
  $('#tp-tx').setAttribute('aria-pressed', String(run.x)); $('#tp-tz').setAttribute('aria-pressed', String(run.z));
  $('#tp-next').disabled = run.step >= 4; $('#tp-runall').disabled = run.step >= 4;
  const msg = $('#tp-msg'); msg.textContent = run.msg || (live ? 'Choose the correction from the table, then press Confirm correction.' : (run.step < 4 ? 'The two bits will appear after Alice measures.' : ''));
  msg.className = 'tp-msg' + (run.cls ? ' ' + run.cls : '');
  const la = Math.hypot(a[0], a[1], a[2]), lb = Math.hypot(b[0], b[1], b[2]);
  $('#tp-fa').textContent = run.step === 0 ? 'Holds the unknown state' : run.step >= 4 ? 'Collapsed to 0 or 1: state gone' : 'Entangling: ' + Math.round(la * 100) + '% pure';
  $('#tp-fb').textContent = run.step === 0 ? 'Empty |0\u27E9' : run.step < 4 ? 'Looks random (' + Math.round(lb * 100) + '% pure)' : 'Fidelity with ' + '\u03C8' + ': ' + (F * 100).toFixed(0) + '%';
  drawBloch($('#tp-cva'), a, pv); drawBloch($('#tp-cvb'), b, run.step >= 4 ? pv : null);
}
function setPsi(th, ph, fromUser) {
  PSIS.th = th; PSIS.ph = ph; newRun();
  if (fromUser && th > 12 && th < 168) done(0);
  paint();
}
function advance() { if (run.step >= 4) return; const s = run.s; if (run.step === 0) { gate(s, 1, GH); cnot(s, 1, 2); } else if (run.step === 1) cnot(s, 0, 1); else if (run.step === 2) gate(s, 0, GH); else { run.bits = measure(s); run.snap = copy(s); } run.step++; onStep(); }
function confirmFix() {
  run.tries++;
  const F = fidelity();
  if (F > 0.999) {
    run.done = true; run.cls = 'ok'; wins++; run.msg = 'Correct! Fidelity 100 %. ' + (run.auto ? 'Auto-correct applied the table for you.' : 'You applied the right gates.');
    if (run.tries === 1 && !run.auto) done(4);
    if (run.bits[0] === 1 && run.bits[1] === 1) done(6);
    if (near(PSIS.th, 90) && near(PSIS.ph, 180)) done(7);
    if (near(PSIS.th, 90) && near(PSIS.ph, 90)) done(8);
    if (wins >= 5) done(9);
    save();
  } else {
    run.cls = 'bad'; run.msg = 'Not yet: Bob\'s fidelity is only ' + (F * 100).toFixed(0) + '%. Check the table row for ' + run.bits.join('') + ' and try again.';
    done(5);
  }
  paint();
}

function sectionLab() {
  return '<section class="tp-sec" id="tp-s3"><h3 class="tp-h"><i>3</i>Hands-on teleportation lab</h3>'
    + '<p class="tp-mu" style="margin-top:0">Be Alice and Bob. Choose an unknown state, step through the protocol, read Alice\'s two bits and fix Bob\'s qubit with the right gates.</p>'
    + '<div class="tp-lab"><div class="tp-ctl"><div class="tp-sl"><span>Unknown state: &theta; = <output id="tp-o-th"></output></span><input type="range" id="tp-c-th" min="0" max="180" step="1"></div>'
    + '<div class="tp-sl"><span>&phi; = <output id="tp-o-ph"></output></span><input type="range" id="tp-c-ph" min="0" max="360" step="1"></div>'
    + '<div class="tp-row" id="tp-presets"><button type="button" class="tp-chip" data-p="0,0">|0&#x27E9;</button><button type="button" class="tp-chip" data-p="180,0">|1&#x27E9;</button><button type="button" class="tp-chip" data-p="90,0">|+&#x27E9;</button><button type="button" class="tp-chip" data-p="90,180">|&minus;&#x27E9;</button><button type="button" class="tp-chip" data-p="90,90">|+i&#x27E9;</button><button type="button" class="tp-chip" data-p="rnd">Random</button></div></div>'
    + '<div style="margin-top:14px">' + CIRC + '</div>'
    + '<div class="tp-row" style="margin-top:12px"><button type="button" class="btn btn--primary btn--small" id="tp-next">Next step &rarr;</button><button type="button" class="btn btn--outline btn--small" id="tp-runall">Run to measurement</button><button type="button" class="btn btn--ghost btn--small" id="tp-again">&#8634; Teleport again</button></div>'
    + '<div class="tp-narr" id="tp-narr" aria-live="polite"></div>'
    + '<div class="tp-panels"><div class="tp-pan"><h4>Alice\'s original qubit</h4><canvas id="tp-cva" aria-label="Alice qubit on the Bloch sphere"></canvas><div class="tp-fid" id="tp-fa"></div><small class="tp-mu">Dashed arrow = the original state</small></div>'
    + '<div class="tp-pan"><h4>Alice\'s two classical bits</h4><div class="tp-bits" id="tp-bits"></div>'
    + '<div class="tp-wrap"><table class="tp-table" id="tp-rule"><thead><tr><th>m0 m1</th><th>Bob applies</th></tr></thead><tbody><tr><td>00</td><td>I</td></tr><tr><td>01</td><td>X</td></tr><tr><td>10</td><td>Z</td></tr><tr><td>11</td><td>X and Z</td></tr></tbody></table></div>'
    + '<div class="tp-row" style="justify-content:center;margin-top:10px"><button type="button" class="tp-tog" id="tp-tx" aria-pressed="false">X gate</button><button type="button" class="tp-tog" id="tp-tz" aria-pressed="false">Z gate</button></div>'
    + '<div class="tp-row" style="justify-content:center;margin-top:8px"><button type="button" class="btn btn--primary btn--small" id="tp-confirm">Confirm correction</button><button type="button" class="btn btn--ghost btn--small" id="tp-auto">Auto-correct</button></div></div>'
    + '<div class="tp-pan"><h4>Bob\'s qubit</h4><canvas id="tp-cvb" aria-label="Bob qubit on the Bloch sphere"></canvas><div class="tp-fid" id="tp-fb"></div><small class="tp-mu">Arrow length shows how pure the state is</small></div></div>'
    + '<p class="tp-msg" id="tp-msg" aria-live="polite"></p></div></section>';
}
function sectionRest() {
  return '<section class="tp-sec" id="tp-s4"><h3 class="tp-h"><i>4</i>Ten tasks</h3><div id="tp-tasks"></div></section>'
    + '<section class="tp-sec" id="tp-s5"><h3 class="tp-h"><i>5</i>Quiz: 10 questions</h3><div id="tp-quiz"></div></section>'
    + '<div class="tp-rev"><b>30-second revision</b><p style="margin:6px 0 0"><b>Quantum teleportation = entanglement + Bell measurement + 2 classical bits + correction gates.</b> It transfers an unknown quantum state from Alice to Bob without moving the particle or copying it. Remember: it transfers information, not matter.</p></div>';
}

/* ===================== build, events, open and close ===================== */
function buildStage() {
  built = true;
  $('#tp-stage').innerHTML = '<div class="tp"><div class="tp-top"><div><h2>Quantum Teleportation</h2><div class="tp-meta"><span>Intermediate</span><span>15&ndash;20 min</span><span>Concept + lab + 10 tasks + quiz</span></div></div><button type="button" class="btn btn--outline btn--small" id="tp-close">&larr; All experiments</button></div>'
    + '<div class="tp-nav"><button type="button" class="tp-chip" data-to="tp-s1">1 Understand</button><button type="button" class="tp-chip" data-to="tp-s2">2 Real life</button><button type="button" class="tp-chip" data-to="tp-s3">3 Hands-on lab</button><button type="button" class="tp-chip" data-to="tp-s4">4 Tasks</button><button type="button" class="tp-chip" data-to="tp-s5">5 Quiz</button></div>'
    + sectionUnderstand() + sectionReal() + sectionLab() + sectionRest() + '</div>';
  const st = $('#tp-stage');
  st.addEventListener('input', (e) => {
    if (e.target.id === 'tp-c-th') { userPsi = true; setPsi(Number(e.target.value), PSIS.ph, true); }
    else if (e.target.id === 'tp-c-ph') { userPsi = true; setPsi(PSIS.th, Number(e.target.value), true); }
  });
  st.addEventListener('click', (e) => {
    const t = e.target;
    const to = t.closest('[data-to]'); if (to) return go(to.dataset.to);
    if (t.closest('#tp-close')) return closeTp();
    const p = t.closest('#tp-presets [data-p]');
    if (p) { if (p.dataset.p === 'rnd') return setPsi(Math.round(20 + Math.random() * 140), Math.round(Math.random() * 360), true); const v = p.dataset.p.split(',').map(Number); return setPsi(v[0], v[1], true); }
    if (t.closest('#tp-next')) { advance(); return paint(); }
    if (t.closest('#tp-runall')) { while (run.step < 4) advance(); return paint(); }
    if (t.closest('#tp-again')) { newRun(); return paint(); }
    if (t.closest('#tp-tx') && !t.closest('#tp-tx').disabled) { run.x = !run.x; run.msg = ''; run.cls = ''; return paint(); }
    if (t.closest('#tp-tz') && !t.closest('#tp-tz').disabled) { run.z = !run.z; run.msg = ''; run.cls = ''; return paint(); }
    if (t.closest('#tp-auto')) { run.x = run.bits[1] === 1; run.z = run.bits[0] === 1; run.auto = true; run.msg = 'Auto-correct set the gates from the table. Now press Confirm correction.'; run.cls = ''; return paint(); }
    if (t.closest('#tp-confirm')) return confirmFix();
    const act = t.closest('[data-act]');
    if (act) { if (act.dataset.act === 'to-quiz') return go('tp-s5'); if (act.dataset.act === 'redo-tasks') { TK.fill(false); wins = 0; save(); renderTasks(); return; } }
    const q = t.closest('[data-q]');
    if (q) {
      const k = q.dataset.q;
      if (k === 'review') return go('tp-s1');
      if (k === 'repeat') { TK.fill(false); wins = 0; Q.i = -1; Q.score = 0; save(); newRun(); renderTasks(); renderQuiz(); paint(); return go('tp-s3'); }
      if (k === 'start') { Q.i = 0; Q.score = 0; } else Q.i++;
      Q.locked = false;
      if (Q.i >= QUIZ.length) { Q.best = Math.max(Q.best, Q.score); save(); }
      return renderQuiz();
    }
    const qa = t.closest('[data-qa]');
    if (qa && !Q.locked) {
      Q.locked = true; const cur = QUIZ[Q.i], k = Number(qa.dataset.qa);
      $$('[data-qa]', st).forEach((b, i) => { b.disabled = true; if (i === cur.a) b.classList.add('ok'); });
      if (k === cur.a) Q.score++; else qa.classList.add('bad');
      const w = $('#tp-qwhy'); w.hidden = false; w.className = 'tp-msg ' + (k === cur.a ? 'ok' : 'bad'); w.innerHTML = '<b>' + (k === cur.a ? 'Correct.' : 'Not quite.') + '</b> ' + cur.w; $('#tp-qnext').hidden = false;
    }
  });
  newRun(); renderTasks(); renderQuiz(); paint();
}

function others() { const m = $('main'), h = $('.page-head'), hub = $('#exp-hub'); return [...m.children].filter((el) => el !== h && el !== hub); }
function openTp() {
  opened = true;
  if (!built) buildStage();
  others().forEach((el) => { el.dataset.tpD = el.style.display; el.style.display = 'none'; });
  $('#pex-cards').style.display = 'none'; $('#tp-stage').hidden = false;
  paint(); $('#exp-hub').scrollIntoView({ behavior: 'smooth', block: 'start' });
}
function closeTp() {
  opened = false;
  others().forEach((el) => { el.style.display = el.dataset.tpD || ''; });
  $('#pex-cards').style.display = ''; $('#tp-stage').hidden = true;
  $('#exp-hub').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function setup() {
  const cards = $('#pex-cards'), hub = $('#exp-hub');
  if (!cards || !hub || cards.dataset.tp) return;
  cards.dataset.tp = '1';
  const old = $('#pex-goto'); if (old) { const c = old.closest('.pex-card'); if (c) c.remove(); }
  const art = document.createElement('article');
  art.className = 'pex-card pex-card--tp';
  art.innerHTML = '<div class="pex-ico" aria-hidden="true">&#128225;</div><h3>Quantum Teleportation</h3><p>Learn how an unknown quantum state travels from Alice to Bob using entanglement and two classical bits.</p><div class="pex-meta"><span>Intermediate</span><span>15&ndash;20 min</span><span>Concept + lab + 10 tasks + quiz</span></div><button type="button" class="btn btn--primary" id="tp-open">Open experiment &rarr;</button>';
  cards.appendChild(art);
  const stage = document.createElement('div'); stage.id = 'tp-stage'; stage.hidden = true; hub.appendChild(stage);
  $('#tp-open').addEventListener('click', openTp);
}

let q = 0;
const tick = () => { q = 0; setup(); };
new MutationObserver(() => { if (!q) q = requestAnimationFrame(tick); }).observe(document.body, { childList: true, subtree: true });
tick();