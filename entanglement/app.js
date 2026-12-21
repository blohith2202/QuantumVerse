import {LAB} from './lab.js';
import {QUIZ} from './quiz.js';
import {GATES,zero,apply1,cnot,swap,probs,fmtAmp,concurrence,rng,sample,shots,bell,obs,expect,chsh,runTests} from './engine.js';
const MAP={k:'\u27E9',b:'\u27E8',P:'\u03A6',S:'\u03A8',m:'\u2212',r:'\u221A',l:'\u2264',a:'\u2248',d:'\u00B0',q:'\u2032',x:'\u00D7',t:'\u2297',A:'\u03B1',B:'\u03B2',y:'\u03C8',c:'\u2713',w:'\u2190',n:'\u2192',o:'\u00B7',2:'\u00B2'};
const T=s=>String(s).replace(/~(.)/g,(m,c)=>MAP[c]||m);
const $=(s,r=document)=>r.querySelector(s);
const store={get(){try{return JSON.parse(localStorage.getItem('qv-entanglement')||'{}')}catch(e){return{}}},set(o){try{localStorage.setItem('qv-entanglement',JSON.stringify(o))}catch(e){}}};
const saved=store.get();const done=new Set(saved.done||[]);let cur=Math.min(saved.cur||0,9);
const L=['00','01','10','11'];
const bars=p=>T(`<div class="bars">${p.map((v,i)=>`<div class="bar"><span>|${L[i]}~k</span><i style="width:${v*100}%"></i><span>${v.toFixed(3)}</span></div>`).join('')}</div>`);
const stateHTML=s=>T(`<div class="mono state">${s.map((a,i)=>`<div><b>|${L[i]}~k</b> amplitude ${fmtAmp(a)}</div>`).join('')}</div>`)+bars(probs(s));
const eq=t=>T(`<div class="eq"><span>${t}</span><button class="b alt" data-copy="${t}" aria-label="Copy equation">Copy</button></div>`);
const seedOf=()=>(Date.now()^(Math.random()*1e9))>>>0;
const entText=s=>{const c=concurrence(s);return c<1e-9?'Separable (not entangled), concurrence 0':'Entangled, concurrence '+c.toFixed(3)+(c>.999?' (maximal)':'')};

const sections=[
{t:'Introduction to Quantum Entanglement',
 html:()=>`<p><b>Definition.</b> Two qubits are entangled when their joint state cannot be written as a separate state for each qubit.</p>
 <p>Think of a pair of sealed envelopes whose contents are not decided until opened, yet opening both always shows matching results. The key difference from ordinary envelopes is that quantum correlations persist when you measure in different bases, which classical pre-written values cannot reproduce (Lesson 7).</p>
 ${eq('|~P+~k = (|00~k + |11~k)/~r2')}
 <div class="card"><h3>Try it: measure a real |~P+~k pair</h3>
 <div><span class="qb" id="q1">q1</span><span class="link"></span><span class="qb" id="q2">q2</span></div>
 <div class="row"><button class="b" id="m1">Measure pair</button><button class="b alt" id="m50">Measure 50 pairs</button></div><div id="out" role="status"></div></div>
 <div class="warn"><b>No faster-than-light messaging.</b> Each outcome alone is a fair coin flip. The correlation only appears when the two parties compare results over an ordinary channel. Correlation is not causation.</div>
 <p><b>Key takeaways:</b> entanglement is a property of the joint state; individual results are random; no signal is sent.</p>`,
 init(el){const s=bell('phi+'),r=rng(seedOf());
  $('#m1',el).onclick=()=>{const k=sample(probs(s),r),a=k>>1,b=k&1;$('#q1',el).className='qb on';$('#q1',el).textContent=a;$('#q2',el).textContent=b;$('#q2',el).className='qb on';$('#out',el).textContent='Qubit 1 = '+a+', qubit 2 = '+b+'. Run again: each one alone is random, but they agree.'};
  $('#m50',el).onclick=()=>{const c=shots(s,50,r);$('#out',el).textContent='50 pairs: 00 x'+c[0]+', 11 x'+c[3]+', mismatches x'+(c[1]+c[2])+'. Qubit 1 alone was 0 in '+(c[0]+c[1])+' runs, close to 25 but not exact because of finite shots.'}}},

{t:'Classical Correlation vs Quantum Entanglement',
 html:()=>`<p>Classical correlation can exist <b>without</b> entanglement: put one ball in each of two boxes, red and blue, and opening one tells you the other. The colors were fixed beforehand (a hidden value).</p>
 <div class="row">Measurement basis for both sides: <button class="b" data-basis="Z" aria-pressed="true">Z basis</button><button class="b alt" data-basis="X" aria-pressed="false">X basis</button><button class="b v" id="go">Run 1000 pairs</button></div>
 <div class="grid2"><div class="card"><h3>Classical shared coin</h3><p id="cl">-</p></div><div class="card"><h3>Quantum |~P+~k (simulated)</h3><p id="qu">-</p></div></div>
 <div class="tip">In Z the two look identical. In X the classical model, whose value was fixed in the Z sense, gives unrelated results, while |~P+~k still matches perfectly. This is the seed of Bell's theorem. The classical model here is a deliberately simple illustration, and Lesson 7 tests <i>all</i> local hidden-variable models.</div>`,
 init(el){let basis='Z';el.querySelectorAll('[data-basis]').forEach(b=>b.onclick=()=>{basis=b.dataset.basis;el.querySelectorAll('[data-basis]').forEach(x=>{x.setAttribute('aria-pressed',x===b);x.classList.toggle('alt',x!==b)})});
  $('#go',el).onclick=()=>{const r=rng(seedOf());let s=bell('phi+');if(basis==='X'){s=apply1(apply1(s,GATES.H,0),GATES.H,1)}
   const N=1000;let cm=0;for(let i=0;i<N;i++){const h=r()<.5?1:0;const a=h,b=basis==='Z'?h:(r()<.5?1:0);cm+=a===b?1:0}
   const c=shots(s,N,r);$('#cl',el).textContent='Matching results: '+(cm/N*100).toFixed(1)+'%';$('#qu',el).textContent='Matching results: '+((c[0]+c[3])/N*100).toFixed(1)+'%'}}},

{t:'Mathematical Foundation',
 html:()=>`<p>A qubit state is a ket, with complex amplitudes. The bra ~by| is its conjugate transpose, and ~by|~y~k = 1.</p>
 ${eq('|~y~k = ~A|0~k + ~B|1~k')}${eq('|~A|~2 + |~B|~2 = 1')}
 <p>Measurement probabilities: P(0) = |~A|~2, P(1) = |~B|~2. Two qubits combine with the tensor product: |a~k~t|b~k = |ab~k.</p>
 <div class="tip"><b>Worked example.</b> H|0~k = (|0~k+|1~k)/~r2, so ~A = ~B = 0.7071 and P(0) = 0.7071~2 = 0.5. Then |0~k~t(|0~k+|1~k)/~r2 = (|00~k+|01~k)/~r2, which is <i>separable</i>.</div>
 ${eq('|~P+~k = (|00~k + |11~k)/~r2')}${eq('|~P~m~k = (|00~k ~m |11~k)/~r2')}${eq('|~S+~k = (|01~k + |10~k)/~r2')}${eq('|~S~m~k = (|01~k ~m |10~k)/~r2')}
 <p>For |~P+~k to be a product (a|0~k+b|1~k)~t(c|0~k+d|1~k) we would need ac=1/~r2, bd=1/~r2, ad=0, bc=0, which is impossible. So it is entangled.</p>
 <div class="card"><h3>Separable or entangled? Enter amplitudes c00, c01, c10, c11</h3>
 <div class="row"><input type="number" step="any" value="1" id="a0" aria-label="c00"><input type="number" step="any" value="0" id="a1" aria-label="c01"><input type="number" step="any" value="0" id="a2" aria-label="c10"><input type="number" step="any" value="1" id="a3" aria-label="c11"><button class="b" id="chk">Normalise &amp; test</button></div><div id="res" role="status"></div>
 <small>Test: a pure two-qubit state is separable exactly when c00*c11 = c01*c10.</small></div>`,
 init(el){$('#chk',el).onclick=()=>{let v=[0,1,2,3].map(i=>+$('#a'+i,el).value||0);const n=Math.hypot(...v);if(!n){$('#res',el).textContent='Enter a non-zero state.';return}
  v=v.map(x=>x/n);const s=v.map(x=>({re:x,im:0}));$('#res',el).textContent='Normalised: ['+v.map(x=>x.toFixed(4)).join(', ')+'] - '+entText(s)}}},

{t:'How Entanglement Is Created',
 html:()=>`<p>Start in |00~k. Apply <b>H</b> to qubit 1, then <b>CNOT</b> (control q1, target q2).</p>
 <div class="row"><button class="b" id="h">1. Hadamard on q1</button><button class="b" id="cx">2. CNOT q1~nq2</button><button class="b alt" id="rs">Reset</button></div>
 <div class="card"><div id="sv"></div><p id="ex" class="tip"></p></div>
 <p>Order matters: CNOT before H changes nothing, because the control is still |0~k. Try it!</p>
 ${eq('CNOT~o(H~tI)|00~k = (|00~k + |11~k)/~r2')}`,
 init(el){let s=zero();const info={init:'Initial state |00>: probability 1 on |00>.',h:'After H on q1: (|00> + |10>)/sqrt(2). Still a product state.',cx:'CNOT flips q2 only when q1 = 1, so |10> becomes |11>. Result: the Bell state Phi+.',nop:'CNOT had no visible effect because the control qubit is |0> with certainty.'};
  const draw=k=>{$('#sv',el).innerHTML=stateHTML(s)+'<p>'+entText(s)+'</p>';$('#ex',el).textContent=info[k]};draw('init');
  $('#h',el).onclick=()=>{s=apply1(s,GATES.H,0);draw('h')};$('#cx',el).onclick=()=>{const b=probs(s).join();s=cnot(s,0,1);draw(probs(s).join()===b&&concurrence(s)<1e-9?'nop':'cx')};$('#rs',el).onclick=()=>{s=zero();draw('init')}}},

{t:'Interactive Entanglement Simulator',
 html:()=>`<p>A full two-qubit state-vector simulator. All outcomes come from |amplitude|~2, sampled with a seeded random generator.</p>
 <div class="row" id="gates">${['H','X','Y','Z'].map(g=>`<button class="b" data-g="${g}" data-q="0">${g} q1</button><button class="b" data-g="${g}" data-q="1">${g} q2</button>`).join('')}
 <button class="b v" id="c01">CNOT 1~n2</button><button class="b v" id="c10">CNOT 2~n1</button><button class="b v" id="sw">SWAP</button><button class="b alt" id="rs">Reset</button></div>
 <div class="card"><div id="sv"></div><p id="ent"></p></div>
 <div class="card"><h3>Measure</h3>
 <div class="row">Shots: ${[10,100,500,1000].map(n=>`<button class="b alt" data-n="${n}">${n}</button>`).join('')}<input type="number" min="1" max="100000" id="cn" value="100" aria-label="Custom shots"><span>Seed <input type="number" id="seed" placeholder="random" aria-label="Seed"></span><button class="b" id="run">Measure both qubits</button></div>
 <div id="hist" role="status"></div></div>
 <div class="tip">Finite shots fluctuate: for |~P+~k with 100 shots, 50/50 is expected on average, but 46/54 is normal. The fluctuation shrinks like 1/~rN. This is an <b>ideal</b> simulator with no noise, unlike real hardware.</div>`,
 init(el){let s=zero();const draw=()=>{$('#sv',el).innerHTML=stateHTML(s);$('#ent',el).textContent=entText(s)};draw();
  el.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{s=apply1(s,GATES[b.dataset.g],+b.dataset.q);draw()});
  $('#c01',el).onclick=()=>{s=cnot(s,0,1);draw()};$('#c10',el).onclick=()=>{s=cnot(s,1,0);draw()};$('#sw',el).onclick=()=>{s=swap(s);draw()};$('#rs',el).onclick=()=>{s=zero();draw();$('#hist',el).innerHTML=''};
  el.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>$('#cn',el).value=b.dataset.n);
  $('#run',el).onclick=()=>{const n=Math.max(1,Math.min(100000,+$('#cn',el).value|0)),sd=$('#seed',el).value;const c=shots(s,n,rng(sd===''?seedOf():+sd));const f=c.map(x=>x/n),p=probs(s);
   $('#hist',el).innerHTML=T(`<p>${n} shots. Observed (ideal in brackets):</p><div class="bars">${f.map((v,i)=>`<div class="bar"><span>|${L[i]}~k</span><i style="width:${v*100}%"></i><span>${c[i]} (${(p[i]*n).toFixed(1)})</span></div>`).join('')}</div><p>Qubit 1 read 1 in ${c[2]+c[3]} shots; qubit 2 read 1 in ${c[1]+c[3]} shots.</p>`)}}},

{t:'Bell States Explorer',
 html:()=>`<div class="row" id="sel">${[['phi+','~P+'],['phi-','~P~m'],['psi+','~S+'],['psi-','~S~m']].map(([k,n],i)=>`<button class="b${i?' alt':''}" data-k="${k}" aria-pressed="${!i}">${n}</button>`).join('')}</div>
 <div class="card"><div id="eqn"></div><div id="sv"></div><p id="prop"></p><button class="b v" id="run">Measure 100 pairs</button><p id="m" role="status"></p></div>
 <h3>Comparison</h3><div id="tbl"></div>
 <div class="tip">~P states match in Z; ~S states are opposite in Z. The +/- sign is a relative phase: invisible in Z probabilities, but it flips the X-basis correlation.</div>`,
 init(el){const eqs={'phi+':'(|00~k + |11~k)/~r2','phi-':'(|00~k ~m |11~k)/~r2','psi+':'(|01~k + |10~k)/~r2','psi-':'(|01~k ~m |10~k)/~r2'},nm={'phi+':'~P+','phi-':'~P~m','psi+':'~S+','psi-':'~S~m'};let k='phi+';
  const E=(s,a)=>expect(s,obs(a),obs(a)).toFixed(2);
  const draw=()=>{const s=bell(k);$('#eqn',el).innerHTML=eq('|'+nm[k]+'~k = '+eqs[k]);$('#sv',el).innerHTML=stateHTML(s);$('#prop',el).textContent='Z-basis correlation '+E(s,0)+', X-basis correlation '+E(s,Math.PI/2)+'. '+entText(s);
   el.querySelectorAll('[data-k]').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.k===k);b.classList.toggle('alt',b.dataset.k!==k)})};
  $('#tbl',el).innerHTML=T(`<table><tr><th>State</th><th>P(00)</th><th>P(01)</th><th>P(10)</th><th>P(11)</th><th>E<sub>ZZ</sub></th><th>E<sub>XX</sub></th></tr>${Object.keys(nm).map(x=>{const s=bell(x),p=probs(s);return `<tr><td>${nm[x]}</td>${p.map(v=>`<td>${v.toFixed(2)}</td>`).join('')}<td>${E(s,0)}</td><td>${E(s,Math.PI/2)}</td></tr>`}).join('')}</table>`);
  el.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{k=b.dataset.k;draw();$('#m',el).textContent=''});
  $('#run',el).onclick=()=>{const c=shots(bell(k),100,rng(seedOf()));$('#m',el).textContent='100 pairs: 00 x'+c[0]+', 01 x'+c[1]+', 10 x'+c[2]+', 11 x'+c[3]};draw()}},

{t:"Bell's Inequality and CHSH",
 html:()=>`<p>Local hidden-variable theories say outcomes are fixed in advance by shared information. The CHSH combination then obeys a bound that quantum mechanics violates.</p>
 ${eq('S = E(a,b) + E(a,b~q) + E(a~q,b) ~m E(a~q,b~q)')}${eq('Classical: |S| ~l 2  and  Quantum maximum: |S| = 2~r2 ~a 2.828')}
 <div class="row">State: <select id="st" aria-label="Bell state"><option value="phi+">${T('~P+')}</option><option value="phi-">${T('~P~m')}</option><option value="psi+">${T('~S+')}</option><option value="psi-">${T('~S~m')}</option></select><button class="b alt" id="opt">Set optimal angles</button></div>
 <div class="card" id="sl"></div><div class="card" id="rz" role="status"></div>
 <div class="warn">Angles are measurement directions in the X-Z plane. For ~P+ the optimal angles are a=0~d, a~q=90~d, b=45~d, b~q=-45~d. For other Bell states 2~r2 is still reachable, but with different angles (use the button). A real experiment also has noise and loophole issues.</div>`,
 init(el){const v={a:0,a2:90,b:45,b2:-45};const names={a:'a',a2:"a'",b:'b',b2:"b'"};
  $('#sl',el).innerHTML=Object.keys(v).map(k=>`<div class="row"><label for="s${k}" style="width:30px"><b>${names[k]}</b></label><input type="range" id="s${k}" min="-180" max="180" value="${v[k]}"><span id="v${k}"></span></div>`).join('');
  const draw=()=>{const s=bell($('#st',el).value);Object.keys(v).forEach(k=>{v[k]=+$('#s'+k,el).value;$('#v'+k,el).textContent=v[k]+' deg'});const r=Math.PI/180,x=chsh(s,v.a*r,v.a2*r,v.b*r,v.b2*r);
   $('#rz',el).innerHTML=`E(a,b) = ${x.e1.toFixed(3)} | E(a,b') = ${x.e2.toFixed(3)} | E(a',b) = ${x.e3.toFixed(3)} | E(a',b') = ${x.e4.toFixed(3)}<br><b>S = ${x.S.toFixed(3)}</b> - ${Math.abs(x.S)>2.0000001?'<span class="ok">violates the classical bound (|S| &gt; 2)</span>':'<span class="bad">within the classical bound (|S| &lt;= 2)</span>'}<div class="bars"><div class="bar"><span>|S|</span><i style="width:${Math.min(Math.abs(x.S)/2.83*100,100)}%"></i><span>${Math.abs(x.S).toFixed(2)}</span></div></div><small>Classical limit 2 | quantum limit 2.828</small>`};
  el.querySelectorAll('input[type=range]').forEach(i=>i.oninput=draw);$('#st',el).onchange=draw;
  $('#opt',el).onclick=()=>{let bs=0,bv=[0,90,45,-45];const s=bell($('#st',el).value),r=Math.PI/180;for(let a2=-180;a2<=180;a2+=45)for(let b=-180;b<=180;b+=45)for(let b2=-180;b2<=180;b2+=45){const S=Math.abs(chsh(s,0,a2*r,b*r,b2*r).S);if(S>bs+1e-9){bs=S;bv=[0,a2,b,b2]}}
   ['a','a2','b','b2'].forEach((k,i)=>$('#s'+k,el).value=bv[i]);draw()};draw()}},

{t:'Real-World Applications',
 html:()=>`<p>Status labels: <span class="tag">Demonstrated</span> experiments exist, <span class="tag">Early</span> small prototypes.</p>
 ${[['Quantum teleportation','Demonstrated','Moves an unknown qubit state using one entangled pair plus 2 classical bits (Bell measurement, then correction). It moves a state, not matter, and cannot beat light speed because the classical bits are needed.','Photons, ions and satellite links in labs; limited by loss and low rates.'],
 ['Quantum key distribution','Demonstrated','Entanglement-based protocols (E91, BBM92) detect eavesdroppers through Bell-test violations or error rates. Many commercial systems use prepare-and-measure BB84 instead.','Distance, key rate, and device imperfections.'],
 ['Superdense coding','Demonstrated','Sending 2 classical bits by transmitting 1 qubit of a shared entangled pair (apply I, X, Z or XZ, then Bell-measure).','Needs pre-shared entanglement and a perfect Bell measurement; lab-scale.'],
 ['Quantum computing','Early','Entanglement between qubits (e.g. via CNOT) is a key resource for quantum algorithms.','Noise and error rates; large error-corrected machines do not yet exist.'],
 ['Quantum networks','Early','Link distant quantum nodes with entangled pairs.','Small testbeds with few nodes.'],
 ['Quantum repeaters','Early','Extend entanglement over long distances by swapping and purifying entanglement in segments.','Individual components shown; a full practical repeater chain is not yet deployed.'],
 ['Quantum sensing','Early','Entangled probes can improve measurement precision beyond independent probes.','Fragile to noise; mostly lab demonstrations.'],
 ['Quantum communication','Demonstrated','Umbrella term for the above. Entanglement never sends information alone: a classical channel is always needed.','Same loss and rate limits.']]
 .map(([n,s,h,l])=>`<div class="card"><h3>${n} <span class="tag">${s}</span></h3><p><b>How entanglement is used:</b> ${h}</p><p><b>Limitations:</b> ${l}</p></div>`).join('')}`},

LAB,
QUIZ
];

function save(){store.set({done:[...done],cur})}
function nav(){$('#nav').innerHTML=T(`<b>Progress ${done.size}/${sections.length}</b><div class="prog"><i style="width:${done.size/sections.length*100}%"></i></div>`+sections.map((s,i)=>`<button data-i="${i}" aria-current="${i===cur}"><span class="n">${String(i+1).padStart(2,'0')}</span>${s.t}<span class="ck">${done.has(i)?'~c':''}</span></button>`).join(''));
 document.querySelectorAll('#nav [data-i]').forEach(b=>b.onclick=()=>{cur=+b.dataset.i;show();$('#nav').classList.remove('open')})}
function show(){const s=sections[cur],app=$('#app');
 try{
  app.innerHTML=T(`<span class="tag">Lesson ${String(cur+1).padStart(2,'0')} of ${sections.length}</span><h1>${s.t}</h1>${s.html()}
  <div class="pager"><button class="b alt" id="pv" ${cur?'':'disabled'}>~w Previous</button><button class="b alt" id="dn">${done.has(cur)?'~c Completed':'Mark complete'}</button><button class="b" id="nx" ${cur<sections.length-1?'':'disabled'}>Next ~n</button></div>`);
  if(s.init)s.init(app);
  $('#pv').onclick=()=>{cur--;show()};$('#nx').onclick=()=>{done.add(cur);cur++;show()};$('#dn').onclick=()=>{done.has(cur)?done.delete(cur):done.add(cur);save();show()};
  app.querySelectorAll('[data-copy]').forEach(b=>b.onclick=()=>{if(navigator.clipboard)navigator.clipboard.writeText(b.dataset.copy);b.textContent='Copied';setTimeout(()=>b.textContent='Copy',1200)});
 }catch(e){app.innerHTML='<div class="warn"><b>Error:</b> '+e.message+'</div>';console.error(e)}
 save();nav();app.focus();window.scrollTo(0,0)}
$('#menu').onclick=()=>$('#nav').classList.toggle('open');
show();
const t=runTests();const bad=t.filter(x=>!x[1]);console.log('[Entanglement engine] '+(t.length-bad.length)+'/'+t.length+' self-tests passed',bad.length?bad:'');
window.entanglementTests=()=>t;
