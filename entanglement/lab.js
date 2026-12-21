import {GATES,zero,apply1,cnot,swap,probs,fmtAmp,concurrence,rng,shots,bell,obs,chsh} from './engine.js';
const MAP={k:'\u27E9',b:'\u27E8',P:'\u03A6',S:'\u03A8',m:'\u2212',r:'\u221A',l:'\u2264',d:'\u00B0',q:'\u2032',n:'\u2192',c:'\u2713',o:'\u00B7',t:'\u2297'};
const T=s=>String(s).replace(/~(.)/g,(m,c)=>MAP[c]||m);
const $=(s,r=document)=>r.querySelector(s);
const KEY='qv-ent-lab';
const prog=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){return{}}};
const L=['00','01','10','11'];
const BN={'phi+':'~P+','phi-':'~P~m','psi+':'~S+','psi-':'~S~m'};
const ip=(a,b)=>{let re=0,im=0;for(let i=0;i<4;i++){re+=a[i].re*b[i].re+a[i].im*b[i].im;im+=a[i].re*b[i].im-a[i].im*b[i].re}return re*re+im*im};
const whichBell=s=>Object.keys(BN).find(k=>ip(bell(k),s)>0.9999)||null;
const seed=()=>(Date.now()^(Math.random()*1e9))>>>0;
function run(gs){let s=zero();for(const g of gs){if(g.g==='CX')s=cnot(s,g.q,1-g.q);else if(g.g==='SW')s=swap(s);else s=apply1(s,GATES[g.g],g.q)}return s}
const PAL={H1:['H',0,'H q1'],H2:['H',1,'H q2'],X1:['X',0,'X q1'],X2:['X',1,'X q2'],Z1:['Z',0,'Z q1'],Z2:['Z',1,'Z q2'],Y1:['Y',0,'Y q1'],Y2:['Y',1,'Y q2'],CX12:['CX',0,'CNOT 1~n2'],CX21:['CX',1,'CNOT 2~n1'],SW:['SW',0,'SWAP']};
const entText=s=>{const c=concurrence(s);return c<1e-9?'Not entangled (concurrence 0)':'Entangled, concurrence '+c.toFixed(3)+(c>.999?' (maximal)':'')};
const box=(l,c='')=>`<b class="gt ${c}">${l}</b>`;
const cellsOf=g=>{let a='',b='';
 if(g.g==='CX'){const ctl='<i class="dot '+(g.q===0?'dn':'up')+'"></i>',tg=box('+','tg');if(g.q===0){a=ctl;b=tg}else{a=tg;b=ctl}}
 else if(g.g==='SW'){a=box('x','sw dn');b=box('x','sw')}
 else{const x=box(g.g);if(g.q===0)a=x;else b=x}
 return `<div class="cc pop">${a}</div><div class="cc pop">${b}</div>`};

function workspace(root,o){
 const st={gates:[],visited:new Set(),runs:[]};
 root.innerHTML=T(`<h3>Quantum workspace</h3><div class="palette" id="pal"></div>
 <div class="row"><button class="b alt" id="un">Undo</button><button class="b alt" id="cl">Clear circuit</button></div>
 <div id="cir"></div><div id="sv" style="margin-top:10px"></div><hr style="border:0;border-top:1px solid #E5E9F2;margin:14px 0">
 <div class="row"><b>Shots:</b>${[10,100,500,1000].map(n=>`<button class="b alt" data-n="${n}">${n}</button>`).join('')}<input type="number" id="cn" min="1" max="100000" value="100" aria-label="Custom shots"><button class="b v" id="go">Measure</button></div><div id="res" role="status"></div>`);
 const state=()=>run(st.gates);
 const note=()=>{const b=whichBell(state());if(b)st.visited.add(b)};
 $('#pal',root).innerHTML=T(o.palette.map(k=>`<button class="b" data-k="${k}">${PAL[k][2]}</button>`).join(''));
 const draw=()=>{const s=state(),p=probs(s),b=whichBell(s);
  $('#cir',root).innerHTML=T(`<div class="cg"><div class="cl">q1 |0~k</div><div class="cl">q2 |0~k</div>${st.gates.map(cellsOf).join('')}</div>`+(st.gates.length?'':'<p class="muted">Empty circuit. Add gates from the palette above.</p>'));
  $('#sv',root).innerHTML=T(`<div class="mono">${s.map((a,i)=>`<div><b>|${L[i]}~k</b> amplitude ${fmtAmp(a)}</div>`).join('')}</div><div class="bars">${p.map((v,i)=>`<div class="bar"><span>|${L[i]}~k</span><div class="tr"><i style="width:${v*100}%"></i></div><span>${v.toFixed(3)}</span></div>`).join('')}</div><span class="pill">${entText(s)}${b?' - Bell state |'+BN[b]+'~k':''}</span>`)};
 root.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const [g,q]=PAL[b.dataset.k];st.gates.push({g,q});note();draw();o.onChange()});
 $('#un',root).onclick=()=>{st.gates.pop();note();draw();o.onChange()};
 $('#cl',root).onclick=()=>{st.gates=[];draw();o.onChange()};
 root.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>$('#cn',root).value=b.dataset.n);
 $('#go',root).onclick=()=>{const n=Math.max(1,Math.min(100000,+$('#cn',root).value|0)),s=state(),p=probs(s),c=shots(s,n,rng(seed()));
  const r={n,conc:concurrence(s),p,counts:c,bell:whichBell(s),agree:(c[0]+c[3])/n};st.runs.push(r);
  $('#res',root).innerHTML=T(`<p><b>${n} shots</b> (purple line = ideal probability)</p><div class="bars">${c.map((v,i)=>`<div class="bar"><span>|${L[i]}~k</span><div class="tr"><i style="width:${v/n*100}%"></i><u style="left:${p[i]*100}%"></u></div><span>${v}</span></div>`).join('')}</div><p class="muted">Qubits agreed in ${(r.agree*100).toFixed(1)}% of shots. Small differences from the ideal are normal statistical fluctuation.</p>`);o.onChange()};
 draw();
 return {st,state,hard(){st.gates=[];st.visited.clear();st.runs=[];$('#res',root).innerHTML='';draw()}};
}

function chshMount(root,o){
 const D={a:10,a2:40,b:20,b2:60},st={v:{...D},max:0,classical:false,visited:new Set(),runs:[],gates:[]};
 const nm={a:'a',a2:"a'",b:'b',b2:"b'"},col={a:'#2563EB',a2:'#06B6D4',b:'#7C3AED',b2:'#F59E0B'};
 root.innerHTML=`<h3>CHSH workspace (state |${T('~P+~k')})</h3><div id="dial"></div>`+Object.keys(D).map(k=>`<div class="row"><label for="s${k}" style="width:34px"><b style="color:${col[k]}">${nm[k]}</b></label><input type="range" id="s${k}" min="-180" max="180" value="${D[k]}"><span id="v${k}"></span></div>`).join('')+`<div id="cr" role="status"></div>`;
 const S0=bell('phi+');
 const draw=()=>{const r=Math.PI/180;Object.keys(D).forEach(k=>{st.v[k]=+$('#s'+k,root).value;$('#v'+k,root).textContent=st.v[k]+' deg'});
  const x=chsh(S0,st.v.a*r,st.v.a2*r,st.v.b*r,st.v.b2*r),A=Math.abs(x.S);st.S=x.S;st.max=Math.max(st.max,A);if(Math.abs(A-2)<0.005)st.classical=true;
  const arrow=k=>{const t=st.v[k]*r;return `<line x1="70" y1="70" x2="${70+58*Math.sin(t)}" y2="${70-58*Math.cos(t)}" stroke="${col[k]}" stroke-width="3" stroke-linecap="round"/><text x="${70+66*Math.sin(t)-4}" y="${70-66*Math.cos(t)+4}" font-size="11" fill="${col[k]}" font-weight="700">${nm[k]}</text>`};
  $('#dial',root).innerHTML=`<svg class="dial" width="140" height="140" viewBox="0 0 140 140" role="img" aria-label="Measurement directions"><circle cx="70" cy="70" r="58" fill="none" stroke="#E5E9F2"/>${Object.keys(D).map(arrow).join('')}</svg>`;
  $('#cr',root).innerHTML=T(`<p class="mono">E(a,b)=${x.e1.toFixed(3)}  E(a,b')=${x.e2.toFixed(3)}  E(a',b)=${x.e3.toFixed(3)}  E(a',b')=${x.e4.toFixed(3)}</p><p><b>S = ${x.S.toFixed(3)}</b> &nbsp; <span class="pill">${A>2.0000001?'Violates the classical bound ~l 2':'Within the classical bound'}</span></p><div class="bars"><div class="bar"><span>|S|</span><div class="tr"><i style="width:${Math.min(A/2.83*100,100)}%"></i><u style="left:${2/2.83*100}%"></u></div><span>${A.toFixed(2)}</span></div></div><p class="muted">Purple line = classical limit 2. Best you have reached: ${st.max.toFixed(3)} (quantum limit 2.828).</p>`)};
 root.querySelectorAll('input[type=range]').forEach(i=>i.oninput=()=>{draw();o.onChange()});
 draw();
 return {st,hard(){Object.keys(D).forEach(k=>$('#s'+k,root).value=D[k]);st.max=0;st.classical=false;draw()}};
}

const has=(w,g,q)=>w.st.gates.some(x=>x.g===g&&(q===undefined||x.q===q));
const EXPS=[
{id:1,s:'Bell state',t:'Create a Bell state',lvl:'Beginner',min:5,
 obj:'Build the maximally entangled state |~P+~k from |00~k using a Hadamard gate and a CNOT gate.',pre:'Lessons 03 and 04 (superposition, H and CNOT).',
 steps:['Apply a Hadamard gate to qubit 1','Apply CNOT with qubit 1 as control and qubit 2 as target, after the Hadamard','Verify the state is |~P+~k: probability 0.5 on |00~k and |11~k'],
 palette:['H1','H2','X1','CX12','CX21'],
 hints:['Start from |00~k. You first need a gate that puts one qubit into superposition.','Apply H to qubit 1. Then use a two-qubit gate that is controlled by qubit 1.','Click H q1, then CNOT 1~n2.'],
 sol:'H q1, then CNOT 1~n2.',
 expect:'Amplitudes 0.7071 on |00~k and |11~k, zero elsewhere. The state panel will say Bell state |~P+~k and concurrence 1.',
 why:'H makes (|0~k+|1~k)/~r2 on qubit 1. CNOT then flips qubit 2 only in the |1~k branch, linking the two qubits so the joint state can no longer be split into one state per qubit.',
 mount:(r,o)=>workspace(r,{...o,palette:['H1','H2','X1','CX12','CX21']}),
 check:w=>{const g=w.st.gates,hi=g.findIndex(x=>x.g==='H'&&x.q===0),ci=g.findIndex(x=>x.g==='CX'&&x.q===0);return[hi>=0,hi>=0&&ci>hi,whichBell(w.state())==='phi+']}},
{id:2,s:'Measure 100x',t:'Measure an entangled pair 100 times',lvl:'Beginner',min:5,
 obj:'Measure |~P+~k repeatedly and see that outcomes are random but always agree.',pre:'Experiment 01.',
 steps:['Build |~P+~k','Measure with at least 100 shots on the |~P+~k circuit','Confirm that only 00 and 11 appeared'],
 hints:['Rebuild the circuit from Experiment 01 first. Measurement uses whatever state is currently shown.','Keep the 100 shots setting and press Measure while the panel shows Bell state |~P+~k.','Look at the bars: |01~k and |10~k should both be 0.'],
 sol:'H q1, CNOT 1~n2, shots 100, Measure.',
 expect:'Roughly 50 of 100 shots are 00 and 50 are 11 (for example 46/54), with 0 shots in 01 and 10.',
 why:'Each pair gives a random 00 or 11, but never a mismatch. The split between 00 and 11 fluctuates because you only took finitely many shots.',
 mount:(r,o)=>workspace(r,{...o,palette:['H1','CX12']}),
 check:w=>{const R=w.st.runs.filter(r=>r.bell==='phi+'&&r.n>=100);return[w.st.visited.has('phi+'),R.length>0,R.some(r=>r.counts[1]+r.counts[2]===0)]}},
{id:3,s:'Compare',t:'Compare correlated and uncorrelated qubits',lvl:'Intermediate',min:8,
 obj:'Show that entanglement gives perfect agreement while independent qubits agree only about half the time.',pre:'Experiments 01 and 02.',
 steps:['Build |~P+~k and measure at least 100 shots','Clear the circuit, apply H to BOTH qubits (independent), and measure at least 100 shots','Compare the agreement rates in the two runs'],
 hints:['You need two measurement runs on two different circuits. Use Clear circuit between them.','For the independent case, apply H to qubit 1 and H to qubit 2 with no CNOT.','Entangled run: agreement 100%. Independent run: all four outcomes appear, agreement near 50%.'],
 sol:'Run 1: H q1, CNOT. Run 2: Clear, H q1, H q2.',
 expect:'Entangled: 100% agreement, only 00 and 11. Independent: each of the four outcomes near 25%, agreement near 50%.',
 why:'Two independent fair coins match half the time. A Bell pair matches every time, yet each qubit alone is still a fair coin, so the information lives in the correlation.',
 mount:(r,o)=>workspace(r,{...o,palette:['H1','H2','CX12','X1']}),
 check:w=>{const a=w.st.runs.some(r=>r.conc>.99&&r.n>=100),b=w.st.runs.some(r=>r.conc<.01&&Math.min(...r.p)>.2&&r.n>=100);return[a,b,a&&b]}},
{id:4,s:'All four',t:'Explore all four Bell states',lvl:'Intermediate',min:10,
 obj:'Reach each of |~P+~k, |~P~m~k, |~S+~k and |~S~m~k using H, CNOT, X and Z.',pre:'Lesson 06.',
 steps:['Reach |~P+~k','Reach |~P~m~k','Reach |~S+~k','Reach |~S~m~k'],
 hints:['All four start from |~P+~k. Single-qubit gates on it give the others.','Z changes the sign between |00~k and |11~k. X on a qubit swaps 0 and 1 on that qubit.','Phi minus: Z on q1. Psi plus: X on q2. Psi minus: both X on q2 and Z on q1.'],
 sol:'Build ~P+ first. Then Z q1 gives ~P~m; X q2 gives ~S+; X q2 and Z q1 give ~S~m.',
 expect:'Four badges in your history: each state reached at least once. Remember to Undo to move between them.',
 why:'The Bell states form an orthonormal basis of two qubits. Local X and Z gates move between them without any further interaction.',
 mount:(r,o)=>workspace(r,{...o,palette:['H1','CX12','X1','X2','Z1','Z2']}),
 check:w=>['phi+','phi-','psi+','psi-'].map(k=>w.st.visited.has(k))},
{id:5,s:'X and Z',t:'Apply X and Z gates and observe the changes',lvl:'Intermediate',min:8,
 obj:'See how a bit-flip (X) and a phase-flip (Z) on one qubit change a Bell state.',pre:'Experiments 01 and 04.',
 steps:['Build |~P+~k','Apply an X gate and note which Bell state you reach (outcomes become opposite)','Apply a Z gate and note the sign change (probabilities stay the same)'],
 hints:['Start with H q1 then CNOT 1~n2.','X on either qubit turns agreement into disagreement in the Z basis.','Z does not change any probabilities, but the minus sign appears in the amplitudes.'],
 sol:'H q1, CNOT, then X q2, then Z q1.',
 expect:'~P+ becomes ~S+ after X on q2 (now 01 and 10), then ~S~m after Z on q1 (same probabilities, a minus sign on |10~k).',
 why:'X changes which outcomes occur. Z only changes a relative phase, which is invisible in Z-basis probabilities but changes correlations in the X basis (see Lesson 06).',
 mount:(r,o)=>workspace(r,{...o,palette:['H1','CX12','X1','X2','Z1','Z2']}),
 check:w=>[w.st.visited.has('phi+'),(has(w,'X'))&&(w.st.visited.has('psi+')||w.st.visited.has('psi-')),(has(w,'Z'))&&(w.st.visited.has('phi-')||w.st.visited.has('psi-'))]},
{id:6,s:'Build circuit',t:'Build a circuit with Hadamard and CNOT',lvl:'Advanced',min:10,
 obj:'Design your own circuit that produces |~S+~k = (|01~k+|10~k)/~r2, using as few gates as possible.',pre:'Experiments 01 and 05.',
 steps:['Use at least one Hadamard and one CNOT','Reach |~S+~k (P(01)=P(10)=0.5)','Do it with 3 gates or fewer'],
 hints:['You already know how to make |~P+~k. What single gate turns it into |~S+~k?','X on qubit 2 flips the second bit of both terms.','H q1, CNOT 1~n2, X q2 (3 gates). Other orders also work.'],
 sol:'H q1, CNOT 1~n2, X q2.',
 expect:'Final state (|01~k+|10~k)/~r2 using exactly 3 gates.',
 why:'Entangling gates and single-qubit gates are enough to reach every Bell state. Fewer gates means fewer chances for noise on real hardware.',
 mount:(r,o)=>workspace(r,{...o,palette:['H1','H2','X1','X2','CX12','CX21']}),
 check:w=>{const ok=whichBell(w.state())==='psi+';return[has(w,'H')&&has(w,'CX'),ok,ok&&w.st.gates.length<=3]}},
{id:7,s:'Bell test',t:"Explore Bell's inequality with different angles",lvl:'Advanced',min:10,
 obj:'Use the CHSH quantity S to see where classical physics stops and quantum mechanics begins.',pre:'Lesson 07.',
 steps:['Find settings where |S| = 2 exactly (the classical boundary)','Find settings that violate the bound: |S| > 2','Reach the quantum maximum |S| = 2~r2 (within 0.01)'],
 hints:['Try making all four angles the same value.','For |~P+~k, E(x,y) = cos(x - y). You want three correlations near +1 and one near -1.','Use a=0, a\u2032=90, b=45, b\u2032=-45 degrees.'],
 sol:'a = 0, a\u2032 = 90, b = 45, b\u2032 = -45 degrees gives |S| = 2.828.',
 expect:'|S| reaches 2.828, above the classical limit of 2 and equal to the quantum (Tsirelson) limit.',
 why:'No local hidden-variable model can exceed 2. Quantum mechanics reaches 2~r2 but no more. This ideal simulation has no noise; real experiments need loophole-free designs.',
 mount:(r,o)=>chshMount(r,o),
 check:w=>[w.st.classical,w.st.max>2.0001,w.st.max>2.818]}
];

export const LAB={t:'Hands-On Training',
 html:()=>`<p>Seven guided experiments in a real simulator. Steps tick off automatically as you complete them. Try first, then use the hints.</p>
 <div class="card"><b id="lp"></b><div class="prog"><i id="lpb"></i></div></div><div class="tabs" id="tabs" role="tablist"></div><div id="exp"></div>`,
 init(el){
  let cur=0,w=null,hints=0,P=prog();P.done=P.done||[];
  const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(P))}catch(e){}};
  const tabs=()=>{$('#tabs',el).innerHTML=T(EXPS.map((e,i)=>`<button role="tab" class="tab${i===cur?' on':''}" data-i="${i}" aria-selected="${i===cur}"><span>${String(i+1).padStart(2,'0')}</span>${e.s}${P.done.includes(e.id)?' ~c':''}</button>`).join(''));
   el.querySelectorAll('.tab').forEach(b=>b.onclick=()=>open(+b.dataset.i));$('#lp',el).textContent=P.done.length+' of '+EXPS.length+' experiments complete';$('#lpb',el).style.width=P.done.length/EXPS.length*100+'%'};
  const open=i=>{cur=i;hints=0;const e=EXPS[i];tabs();
   $('#exp',el).innerHTML=T(`<div class="card"><div class="row between"><div><span class="tag">${e.lvl}</span> <span class="tag">${e.min} min</span><h2 style="margin:.3em 0">Experiment ${String(i+1).padStart(2,'0')}: ${e.t}</h2></div><span class="status" id="stt"></span></div><p><b>Objective.</b> ${e.obj}</p><p><b>Prerequisites.</b> ${e.pre}</p></div>
   <div class="grid2 lab2"><div class="card"><h3>Your mission</h3><ol class="steps" id="stp"></ol><div class="row"><button class="b alt" id="hn">Need a hint (0/3)</button><button class="b alt" id="sl">Show solution</button><button class="b alt" id="rs">Reset experiment</button></div><div id="hh" aria-live="polite"></div></div><div class="card" id="ws"></div></div><div id="done"></div>`);
   w=e.mount($('#ws',el),{onChange:upd});
   $('#hn',el).onclick=()=>{if(hints>=3)return;$('#hh',el).insertAdjacentHTML('beforeend',T(`<div class="hint"><b>Hint ${hints+1}.</b> ${e.hints[hints]}</div>`));hints++;$('#hn',el).textContent='Need a hint ('+hints+'/3)';if(hints>=3){$('#hn',el).disabled=true;$('#sl',el).disabled=false}};
   $('#sl',el).onclick=()=>{$('#hh',el).insertAdjacentHTML('beforeend',T(`<div class="hint"><b>Solution.</b> ${e.sol}</div>`));$('#sl',el).disabled=true};
   $('#rs',el).onclick=()=>open(i);
   upd(true)};
  const upd=init=>{const e=EXPS[cur],c=e.check(w),all=c.every(Boolean);
   $('#stp',el).innerHTML=T(e.steps.map((s,k)=>`<li class="${c[k]?'ok':''}"><i>${c[k]?'~c':''}</i><span>${s}</span></li>`).join(''));
   const fin=all||P.done.includes(e.id);$('#stt',el).textContent=fin?'Completed':'In progress';$('#stt',el).className='status'+(fin?' ok2':'');
   if(all&&!P.done.includes(e.id)){P.done.push(e.id);save();tabs()}
   if(all){$('#done',el).innerHTML=T(`<div class="card win"><h3>Experiment complete ~c</h3><p><b>Expected result.</b> ${e.expect}</p><p><b>Explanation.</b> ${e.why}</p>${cur<EXPS.length-1?'<button class="b" id="nxe">Next experiment ~n</button>':'<p><b>All experiments done. Take the Knowledge Test next.</b></p>'}</div>`);const n=$('#nxe',el);if(n)n.onclick=()=>open(cur+1)}
   else if(init!==true||!P.done.includes(e.id))$('#done',el).innerHTML=''};
  open(0)}};
