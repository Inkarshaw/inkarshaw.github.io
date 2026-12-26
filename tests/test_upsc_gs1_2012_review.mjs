import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const file='data/quizzes/pyq-reader-drafts/upsc-civil-services-prelims-2012-upsc-prelims-2012-gs-paper-1-5e73ba02.json';
const bank=JSON.parse(read(file)),catalog=JSON.parse(read('data/quizzes/typed-pyq-catalog.json')),html=read('pyq-upsc-2012-gs1-scored.html');
const e=bank.practiceKeyEvidence,expected='BACABBDCBCDAACBBCBAACBCCDACBBBBACDACCCCDCCAABADDCACAACDCABCADDBCCABADBABCBDBCDBCDCCBCCBCDBDABCAABBAB';
assert.equal(bank.questionCandidates.length,100);assert.deepEqual(bank.questionCandidates.map(x=>x.number),Array.from({length:100},(_,i)=>i+1));assert.ok(bank.questionCandidates.every(x=>x.text&&Object.keys(x.options).join('')==='ABCD'&&Object.values(x.options).every(Boolean)&&x.scoreEligible===false&&x.correctAnswer===null));
assert.equal(bank.draftOnly,true);assert.equal(bank.grading,'disabled');assert.equal(bank.officialFinalKeyMapped,false);
assert.equal(e.key,expected);assert.equal(e.scorable,100);assert.deepEqual(e.dropped,[]);assert.equal(e.officialKeyHostAuthenticated,false);assert.equal(e.rawPracticeMaximum,200);assert.equal(e.officialScalingApplied,false);assert.equal(bank.sourceReview.questionPositionsCompared,100);assert.equal(bank.sourceReview.orderedOptionsCompared,400);assert.equal(bank.sourceReview.originalEnglishPagesCompared.length,25);
assert.equal(bank.questionCandidates[63].options.C,'3 and 4 only');assert.equal(bank.questionCandidates[66].options.D,'None of the above is correct');assert.equal(bank.questionCandidates[66].options.C,'1, 2 and 3');assert.equal(e.key[97],'B');assert.equal(bank.questionCandidates[99].sourcePdfPage,26);assert.equal(bank.sourceReview.bookletHostAuthenticated,false);assert.equal(e.sources[0].sha256,e.sources[1].sha256);

const idx=JSON.parse(read('data/quizzes/pyq-reader-drafts/index.json'));assert.equal(idx.availablePapers,idx.entries.length);assert.equal(idx.entries.filter(x=>x.id===bank.id).length,1);

const c=catalog.entries.find(x=>x.link==='pyq-upsc-2012-gs1-scored.html');assert.equal(c.scorable,100);assert.equal(c.typed,100);assert.equal(c.keyStatus,'official-key-mapped-indicative');
let now=1000000000;class Clock extends Date{static now(){return now}}
const store=new Map();let tick;
class El{constructor(){this.children=[];this.hidden=true;this.disabled=false;this.textContent='';this.href='';this.attributes={};} append(...x){this.children.push(...x)}replaceChildren(...x){this.children=x}setAttribute(k,v){this.attributes[k]=v}}
let nodes=new Map();const get=id=>{if(!nodes.has(id))nodes.set(id,new El());return nodes.get(id)};
const script=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].at(-1)[1];
const ctx={document:{getElementById:get,createElement:()=>new El()},localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},Date:Clock,confirm:()=>true,setInterval:f=>{tick=f},fetch:async p=>{assert.equal(p,file);return {ok:true,json:async()=>bank}}};
async function start(){nodes.clear();get('book').href=bank.sourceReview.originalBooklet;await vm.runInNewContext(script,{...ctx});await new Promise(r=>setImmediate(r));assert.equal(get('quiz').hidden,false,get('status').textContent)}
await start();assert.equal(get('qno').textContent,'Question 1 of 100');assert.equal(get('clock').textContent,'120:00');get('options').children[1].onclick();get('next').onclick();get('options').children[1].onclick();get('palette').children[52].onclick();get('flag').onclick();now+=12000;await start();assert.equal(get('qno').textContent,'Question 53 of 100');assert.equal(get('count').textContent,'2 / 100 answered');assert.equal(get('flag').textContent,'Remove review flag');assert.equal(get('clock').textContent,'119:48');
get('submit').onclick();assert.match(get('result').textContent,/1\.33 \/ 200 · 1 correct · 1 incorrect · 98 unanswered/);assert.match(get('feedback').textContent,/Unanswered/);assert.ok(get('options').children.every(x=>x.disabled));get('reset').onclick();assert.equal(get('qno').textContent,'Question 1 of 100');
for(let i=0;i<100;i++){get('palette').children[i].onclick();get('options').children['ABCD'.indexOf(expected[i]==='X'?'A':expected[i])].onclick()}get('submit').onclick();assert.match(get('result').textContent,/200\.00 \/ 200 · 100 correct · 0 incorrect · 0 unanswered/);get('palette').children[97].onclick();assert.match(get('feedback').textContent,/Published key B \(3 only\); an editorial key gives C/);
get('reset').onclick();now+=7200000+1;get('options').children[0].onclick();assert.match(get('result').textContent,/0\.00 \/ 200/);assert.equal(get('clock').textContent,'Submitted');assert.equal(get('count').textContent,'0 / 100 answered');
console.log('PASS GS I 2012: all 100 questions, 100 mirrored-final-key grades, all questions eligible, preserved attempts, timer expiry, scoring, full raw marks and reset.');
