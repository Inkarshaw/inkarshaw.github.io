import assert from 'node:assert/strict';
import fs from 'node:fs';import vm from 'node:vm';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const bank=JSON.parse(read('data/quizzes/upsc-cse-2026-gs1.json')),other=JSON.parse(read('data/quizzes/upsc-cse-2026-csat.json')),catalog=JSON.parse(read('data/quizzes/typed-pyq-catalog.json'));
const source=read('assets/js/upsc-2026-pyq-data.js'),html=read('pyq-upsc-2026-gs1-scored.html');
const data=vm.runInNewContext(source+'\nJSON.stringify(data)');assert.deepEqual(JSON.parse(data),[bank,other]);
assert.equal(bank.questions.length,100);assert.deepEqual(bank.questions.map(x=>x.number),Array.from({length:100},(_,i)=>i+1));assert.ok(bank.questions.every(x=>x.text&&Object.keys(x.options).join('')==='ABCD'&&Object.values(x.options).every(Boolean)&&x.scoreEligible===false&&x.correctAnswer===null&&x.ungraded));
const e=bank.provisionalPracticeKeyEvidence,expected='DACBBADACCDACBBBADDBBBDDCCADCBABBBBBCBBCCBCBBCBBCBCABDBBACDADDAXDABACABCDBCCBBCCCACAACACCDACBBACCDAA';
assert.equal(e.key,expected);assert.deepEqual(e.dropped,[64]);assert.equal(e.scorable,99);assert.equal(e.officialKeyHostAuthenticated,false);assert.equal(e.officialScalingApplied,false);
assert.equal(bank.sourceReview.questionPositionsCompared,100);assert.equal(bank.sourceReview.orderedOptionsCompared,400);assert.equal(bank.sourceReview.originalEnglishPagesCompared.length,25);
assert.match(bank.questions[53].text,/‘X’ explained/);assert.match(bank.questions[73].text,/1st April, 2021 to 31st March, 2026/);assert.match(bank.questions[92].text,/M1xchange/);assert.equal(bank.questions[71].options.C,'A-4, B-2, C-1, D-3');assert.match(bank.questions[63].text,/international conventions/);
const c=catalog.entries.find(x=>x.id===bank.id);assert.equal(c.scorable,0);assert.equal(c.practiceOnlyScorable,99);assert.equal(c.typed,100);assert.equal(c.keyStatus,'tentative-only');
let now=1000000000;class Clock extends Date{static now(){return now}}
const store=new Map();let tick;
class El{constructor(){this.children=[];this.hidden=true;this.disabled=false;this.textContent='';this.href='';this.attributes={};} append(...x){this.children.push(...x)}replaceChildren(...x){this.children=x}setAttribute(k,v){this.attributes[k]=v}}
let nodes=new Map();const get=id=>{if(!nodes.has(id))nodes.set(id,new El());return nodes.get(id)};
const script=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].at(-1)[1];
const ctx={document:{getElementById:get,createElement:()=>new El()},localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},Date:Clock,confirm:()=>true,setInterval:f=>{tick=f}};
async function start(){nodes.clear();get('book').href=bank.sourceReview.sourcePdf;await vm.runInNewContext(source+'\n'+script,{...ctx});await new Promise(r=>setImmediate(r));assert.equal(get('quiz').hidden,false,get('status').textContent)}
await start();assert.equal(get('qno').textContent,'Question 1 of 100');assert.equal(get('clock').textContent,'120:00');get('options').children[3].onclick();get('next').onclick();get('options').children[1].onclick();get('palette').children[63].onclick();get('options').children[0].onclick();get('flag').onclick();now+=10000;await start();assert.equal(get('qno').textContent,'Question 64 of 100');assert.equal(get('count').textContent,'3 / 100 answered');assert.equal(get('flag').textContent,'Remove review flag');assert.equal(get('clock').textContent,'119:50');
get('submit').onclick();assert.match(get('result').textContent,/1\.33 \/ 198 raw · 1 dropped · 1 correct · 1 incorrect · 97 unanswered/);assert.match(get('feedback').textContent,/Dropped/);assert.ok(get('options').children.every(x=>x.disabled));get('reset').onclick();assert.equal(get('qno').textContent,'Question 1 of 100');
for(let i=0;i<100;i++){get('palette').children[i].onclick();get('options').children['ABCD'.indexOf(expected[i]==='X'?'A':expected[i])].onclick()}get('submit').onclick();assert.match(get('result').textContent,/198\.00 \/ 198 raw · 1 dropped · 99 correct · 0 incorrect · 0 unanswered/);
get('reset').onclick();now+=7200000+1;get('options').children[3].onclick();assert.match(get('result').textContent,/0\.00 \/ 198 raw/);assert.equal(get('clock').textContent,'Submitted');assert.equal(get('count').textContent,'0 / 100 answered');
console.log('PASS GS I 2026: 100 ordered questions, 99 practice-eligible, Q64 dropped, source bank parity, preserved attempts, timer and expiry, scoring, full marks and reset.');
