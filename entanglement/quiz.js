const MAP={k:'\u27E9',b:'\u27E8',P:'\u03A6',S:'\u03A8',m:'\u2212',r:'\u221A',l:'\u2264',d:'\u00B0',n:'\u2192',c:'\u2713',t:'\u2297',x:'\u00D7'};
const T=s=>String(s).replace(/~(.)/g,(m,c)=>MAP[c]||m);
const $=(s,r=document)=>r.querySelector(s);
const KEY='qv-ent-quiz';
const TF=['True','False'];
// [level, type, question, options, answer (index or number), explanation, common mistake, tolerance]
const Q=[
['Beginner','mc','Two qubits are entangled when...',['their joint state cannot be written as a product of one state per qubit','they are physically close together','they always give the same measurement result','they were prepared at the same time'],0,'Entanglement is defined by the joint state: if it cannot be factorised, the qubits are entangled.','Giving the same result is not enough: classical correlations do that too.'],
['Beginner','tf','Measuring one qubit of a Bell pair lets you send a message to the other person instantly.',TF,1,'Each outcome alone is random, so no message is carried. Comparing results needs an ordinary classical channel.','The correlation looks instant, but you cannot choose your outcome, so no information is sent.'],
['Beginner','mc','Which of these is a Bell state?',['|00~k','(|00~k + |11~k)/~r2','|0~k ~t |1~k','(|0~k + |1~k)/~r2 ~t |0~k'],1,'Bell states are maximally entangled. The other options are product states.','A superposition on one qubit alone is not entanglement.'],
['Beginner','num','What is P(00) for |~P+~k = (|00~k + |11~k)/~r2?',null,0.5,'P = |1/~r2|~x2 = 1/2 = 0.5.','Forgetting to square the amplitude gives 0.707.',0.01],
['Beginner','mc','Which gate sequence creates |~P+~k from |00~k?',['CNOT, then H on qubit 1','H on qubit 1, then CNOT (control q1, target q2)','X on both qubits','SWAP, then Z'],1,'H creates the superposition, then CNOT copies the branch into qubit 2, linking them.','CNOT first does nothing because the control is still |0~k.'],
['Beginner','tf','For |~P+~k, the result of measuring qubit 1 alone is random (50% 0, 50% 1).',TF,0,'The reduced state of one qubit is maximally mixed, so a single outcome is a fair coin flip.','Perfect correlation does not mean each result is predictable.'],
['Beginner','mc','Which statement about classical correlation is true?',['It can exist without any entanglement','It always requires entanglement','It cannot exist in everyday objects','It violates Bell inequalities'],0,'Two gloves in separate boxes are correlated with no quantum physics at all.','Correlation alone does not prove entanglement.'],
['Beginner','num','A qubit has amplitude alpha = 0.6 for |0~k. What is |beta|~2 (probability of 1)?',null,0.64,'|alpha|~2 + |beta|~2 = 1, so |beta|~2 = 1 - 0.36 = 0.64.','Subtracting 0.6 directly gives 0.4: amplitudes must be squared first.',0.01],
['Intermediate','mc','Start with |00~k. Apply X to qubit 1, then CNOT (control q1, target q2). The state is...',['|00~k','|01~k','|10~k','|11~k'],3,'X makes |10~k. The control is 1, so CNOT flips qubit 2: |11~k.','The control qubit is unchanged, only the target flips.'],
['Intermediate','num','Start from |00~k and apply H to BOTH qubits. What is P(00)?',null,0.25,'Each qubit gives 1/2, so the product is 1/4. This state is not entangled.','Only one H gives 0.5; here both qubits are in superposition.',0.01],
['Intermediate','mc','For |~S~m~k = (|01~k - |10~k)/~r2, what do Z-basis measurements show?',['Always equal results','Always opposite results','Always 00','Completely random pairs'],1,'Only |01~k and |10~k appear, so the two qubits always differ.','That is the Phi states, which always agree.'],
['Intermediate','tf','|~P+~k and |~P~m~k have the same computational-basis probabilities.',TF,0,'Both give 50% 00 and 50% 11. They differ only in the relative sign (phase).','Different states do not always have different Z probabilities.'],
['Intermediate','mc','Apply Z to qubit 1 of |~P+~k. The result is...',['|~P~m~k','|~S+~k','|00~k','|~S~m~k'],0,'Z flips the sign of components with qubit 1 = 1, so |11~k gets a minus sign: |~P~m~k.','X (not Z) would change which outcomes occur.'],
['Intermediate','mc','Why does one measurement result of 00 not prove entanglement?',['A classical mixture can also give 00 sometimes','Entanglement cannot be measured','00 is impossible for Bell states','Only 11 proves entanglement'],0,'You need statistics in several measurement bases (as in a Bell test) to rule out classical explanations.','A single event never distinguishes states.'],
['Intermediate','num','You measure |~P+~k with 1000 shots. About how many results should be 00?',null,500,'P(00) = 0.5, so the expected count is 500. Real runs fluctuate by roughly 16 (about ~r(1000)/2).','Expecting exactly 500 every time ignores statistical fluctuation.',30],
['Intermediate','mc','Which two-qubit state is separable (not entangled)?',['(|00~k + |11~k)/~r2','(|01~k - |10~k)/~r2','(|00~k + |01~k)/~r2','(|01~k + |10~k)/~r2'],2,'(|00~k + |01~k)/~r2 = |0~k ~t (|0~k + |1~k)/~r2 is separable. A pure two-qubit state is separable exactly when c00c11 = c01c10.','Any state with c00c11 different from c01c10 is entangled.'],
['Advanced','num','For |~P+~k, E(a,b) = cos(a - b). What is E for a = 0 and b = 45 degrees?',null,0.707,'cos(45 degrees) = 0.7071.','Using radians by mistake changes the value completely.',0.01],
['Advanced','num','What is the maximum quantum value of |S| in the CHSH test?',null,2.828,'Tsirelson bound: 2~r2 = 2.828.','The classical bound is 2, not the quantum limit.',0.01],
['Advanced','mc','A CHSH value above 2 rules out...',['local hidden-variable theories','quantum mechanics','all possible hidden-variable theories, including non-local ones','the existence of qubits'],0,'It rules out local hidden-variable models. Non-local models are not excluded by this test.','It does not show that quantum mechanics is wrong, and does not rule out every hidden-variable idea.'],
['Advanced','tf','Violating the CHSH inequality proves that faster-than-light communication is possible.',TF,1,'Bell violations show non-classical correlations but cannot be used to send signals.','Correlation is not controllable causation.'],
['Advanced','mc','Circuit: H on q1, CNOT (q1 control), then X on q2. The final state is...',['|~P+~k','|~P~m~k','|~S+~k','|~S~m~k'],2,'H and CNOT give |~P+~k. X on qubit 2 flips the second bit: (|01~k + |10~k)/~r2 = |~S+~k.','Z (not X) would give |~P~m~k.'],
['Advanced','num','For |~S~m~k, the correlation is E(a,b) = -cos(a - b). What is E for a = b = 30 degrees?',null,-1,'cos(0) = 1, so E = -1: perfectly anti-correlated.','Forgetting the minus sign gives +1.',0.01],
['Advanced','mc','What is the concurrence of |~P+~k?',['0','0.5','1','2'],2,'Concurrence = 2|c00c11 - c01c10| = 2 x 0.5 = 1, the maximum.','0 would mean separable.']
];
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const best=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){return{}}};

export const QUIZ={t:'Knowledge Test',
 html:()=>`<p>${Q.length} questions: multiple choice, true/false, numerical, circuit prediction and conceptual. Instant feedback after every answer.</p><div id="qz"></div>`,
 init(el){
  const root=$('#qz',el);let pool=[],i=0,ans=[],lvl='All';
  const start=(list)=>{pool=shuf(list);i=0;ans=[];ask()};
  const menu=()=>{const b=best();root.innerHTML=T(`<div class="card"><h3>Choose your level</h3><div class="row">${['All','Beginner','Intermediate','Advanced'].map(l=>`<button class="b${l===lvl?'':' alt'}" data-l="${l}">${l} (${l==='All'?Q.length:Q.filter(q=>q[0]===l).length})</button>`).join('')}</div><p class="muted">${b.best!==undefined?'Your best score: '+b.best+'%':'No attempts yet.'}</p><button class="b v" id="st">Start test</button></div>`);
   root.querySelectorAll('[data-l]').forEach(x=>x.onclick=()=>{lvl=x.dataset.l;menu()});$('#st',root).onclick=()=>start(Q.filter(q=>lvl==='All'||q[0]===lvl))};
  const ask=()=>{const q=pool[i];const num=q[1]==='num';
   const order=q[3]?shuf(q[3].map((_,k)=>k)):null;
   root.innerHTML=T(`<div class="card"><div class="row between"><span class="tag">Question ${i+1} of ${pool.length}</span><span class="tag">${q[0]}</span></div><div class="prog"><i style="width:${i/pool.length*100}%"></i></div><h3>${q[2]}</h3>
   ${num?'<div class="row"><input type="text" id="na" inputmode="decimal" aria-label="Your answer" style="width:140px"><button class="b" id="ck">Check</button></div>':order.map(k=>`<button class="opt" data-k="${k}">${q[3][k]}</button>`).join('')}<div id="fb" aria-live="polite"></div></div>`);
   const done=(ok,given)=>{ans.push({q,ok});root.querySelectorAll('.opt').forEach(b=>{b.disabled=true;if(+b.dataset.k===q[4])b.classList.add('good');else if(+b.dataset.k===given)b.classList.add('badc')});
    const na=$('#na',root);if(na)na.disabled=true;const ck=$('#ck',root);if(ck)ck.disabled=true;
    $('#fb',root).innerHTML=T(`<div class="fb ${ok?'good':'badc'}"><b>${ok?'Correct ~c':'Not quite'}</b><p>${q[5]}</p>${ok?'':`<p><b>Common mistake:</b> ${q[6]}</p>${num?'<p><b>Answer:</b> '+q[4]+'</p>':''}`}</div><button class="b" id="nx">${i<pool.length-1?'Next question ~n':'See results'}</button>`);
    $('#nx',root).onclick=()=>{i++;i<pool.length?ask():finish()};$('#nx',root).focus()};
   if(num){const chk=()=>{const v=parseFloat(String($('#na',root).value).replace(',','.'));if(isNaN(v))return;done(Math.abs(v-q[4])<=q[7],null)};$('#ck',root).onclick=chk;$('#na',root).onkeydown=e=>{if(e.key==='Enter')chk()};$('#na',root).focus()}
   else root.querySelectorAll('.opt').forEach(b=>b.onclick=()=>done(+b.dataset.k===q[4],+b.dataset.k))};
  const finish=()=>{const ok=ans.filter(a=>a.ok).length,pc=Math.round(ok/ans.length*100),b=best();if(b.best===undefined||pc>b.best){try{localStorage.setItem(KEY,JSON.stringify({best:pc}))}catch(e){}}
   const by=['Beginner','Intermediate','Advanced'].map(l=>{const a=ans.filter(x=>x.q[0]===l);return a.length?`<tr><td>${l}</td><td>${a.filter(x=>x.ok).length} / ${a.length}</td></tr>`:''}).join('');
   const miss=ans.filter(a=>!a.ok);
   const msg=pc>=90?'Excellent. You can explain entanglement with confidence.':pc>=70?'Good work. Review the missed questions below.':pc>=50?'Getting there. Revisit Lessons 03 to 07 and try again.':'Keep practising. Go through the lessons and labs again.';
   root.innerHTML=T(`<div class="card" style="text-align:center"><div class="big">${pc}%</div><h3>${ok} of ${ans.length} correct</h3><p>${msg}</p><table style="max-width:320px;margin:auto"><tr><th>Level</th><th>Score</th></tr>${by}</table><div class="row" style="justify-content:center;margin-top:14px"><button class="b" id="ra">Retry all</button>${miss.length?'<button class="b v" id="rm">Retry missed only</button>':''}<button class="b alt" id="cm">Change level</button></div></div>
   ${miss.length?'<div class="card"><h3>Review</h3>'+miss.map(m=>`<div class="tip"><b>${m.q[2]}</b><br>${m.q[5]}</div>`).join('')+'</div>':''}`);
   $('#ra',root).onclick=()=>start(Q.filter(q=>lvl==='All'||q[0]===lvl));const rm=$('#rm',root);if(rm)rm.onclick=()=>start(miss.map(m=>m.q));$('#cm',root).onclick=menu};
  menu()}};
