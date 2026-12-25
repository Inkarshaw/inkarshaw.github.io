import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const cat=JSON.parse(read('data/quizzes/pyq-booklets.json'));
const entry=cat.entries.find(e=>e.id==='2017-csat-typed'),archived=cat.entries.find(e=>e.id==='2017-csat');
const data=JSON.parse(read('data/quizzes/2017-csat-typed.json'));
const official='CADBBBACBCBDCBABCCCCDCDADBDCCDDBBDABACCDACBACDBABDCDBABBCACBCCACABBCABBBDBABDCDB';
assert.equal(entry.total,80);assert.equal(entry.scorable,80);assert.equal(entry.key,official);assert.equal(entry.partial,false);
assert.equal(data.officialKeyVerified,false);assert.equal(data.mirroredFinalKeyMatched,true);assert.equal(data.validation.officialDropped,0);
assert.equal(data.questions.length,80);assert.deepEqual(data.questions.map(q=>q.originalNumber),Array.from({length:80},(_,i)=>i+1));assert.equal(data.questions.map(q=>q.correctAnswer).join(''),official);
assert.ok(data.questions.every((q,i)=>q.number===i+1&&q.text.trim()&&Object.keys(q.options).join('')==='ABCD'&&Object.values(q.options).every(v=>v.trim())&&new Set(Object.values(q.options)).size===4));
assert.match(data.questions[0].text,/climate change/);
assert.equal(data.questions[11].options.D,'64/729th part of the population');
assert.match(data.questions[18].text,/P \+ R − Q/);
assert.match(data.questions[51].text,/Mean < Median < Mode/);
for(let q=68;q<=70;q++)assert.match(data.questions[q].text,/Lecturer G who is specialized in Statistics belongs to Chennai/);
for(let q=75;q<=77;q++)assert.match(data.questions[q].text,/One-way passages are from C to A, E to G, B to F, D to H, G to C, E to C and H to G/);
assert.match(data.questions[32].reviewNote,/27 seconds/);assert.match(data.questions[75].reviewNote,/both B and C/);
assert.equal(data.officialKeyHostAuthenticated,false);assert.ok(data.questions.every(q=>q.scoreEligible&&Number.isInteger(q.sourcePdfPage)&&q.sourcePdfPage>=3&&q.sourcePdfPage<=45));
for(let i=0;i<80;i++)assert.equal(data.questions[i].sourcePdfPage,Object.entries(entry.pageStarts).reduce((last,[n,p])=>Number(n)<=i+1?p:last,1));
const window={};vm.runInNewContext(read('assets/js/pyq-paper-cards.js'),{window});assert.ok(window.pyqPapers(cat.entries).some(c=>c.id===entry.id&&c.scorable===80));assert.ok(!window.pyqPapers(cat.entries).some(c=>c.id===archived.id));
let target;vm.runInNewContext(read('assets/js/pyq-retired-route.js'),{document:{currentScript:{dataset:{kind:'booklet'}}},location:{search:'?paper=2017-csat',replace:x=>target=x},URLSearchParams});assert.equal(target,entry.link);
const nodes=new Map();class El{constructor(){this.children=[];this.style={};this.hidden=true;this.value='';this.attributes={};this.classList={toggle(){return true}};}append(...x){this.children.push(...x);}replaceChildren(...x){this.children=x;}setAttribute(k,v){this.attributes[k]=v;}querySelectorAll(tag){return this.children.filter(x=>x.tag===tag);}scrollIntoView(){}getBoundingClientRect(){return {top:1}}}
const get=id=>{if(!nodes.has(id))nodes.set(id,new El());return nodes.get(id)};
let stored=null;
let now=1000000000;class Clock extends Date{static now(){return now}}
let tick;const ctx={document:{getElementById:get,createElement:tag=>Object.assign(new El(),{tag})},location:{search:'?paper=2017-csat-typed'},URLSearchParams,Option:class{},localStorage:{getItem:()=>stored,setItem:(_,v)=>stored=v},fetch:async url=>({ok:true,json:async()=>url.endsWith('pyq-booklets.json')?cat:data}),matchMedia:()=>({matches:false}),Date:Clock,setInterval:f=>{tick=f},confirm:()=>true};
await vm.runInNewContext(read('assets/js/pyq-booklet.js'),ctx);
assert.equal(get('app').hidden,false);assert.equal(get('number').textContent,'Question 1');assert.equal(JSON.parse(stored).answers.length,80);
get('timerToggle').onclick();assert.equal(get('clock').textContent,'120:00');assert.equal(JSON.parse(stored).deadline,now+7200000);
get('question').querySelectorAll('button')[2].onclick();get('flag').onclick();assert.equal(JSON.parse(stored).marked[0],true);
get('numbers').children[1].onclick();get('question').querySelectorAll('button')[1].onclick();
get('finish').onclick();assert.match(get('summary').textContent,/1 correct of 80 graded/);assert.match(get('summary').textContent,/1 wrong/);assert.match(get('summary').textContent,/1\.67 \/ 200/);
get('numbers').children[32].onclick();assert.match(get('feedback').textContent,/27 seconds/);get('numbers').children[75].onclick();assert.match(get('feedback').textContent,/both B and C/);assert.equal(get('key').href,entry.source);assert.ok(get('pdf').href.startsWith(entry.pdf));
stored=null;nodes.clear();await vm.runInNewContext(read('assets/js/pyq-booklet.js'),ctx);
for(let i=0;i<80;i++){get('numbers').children[i].onclick();get('question').querySelectorAll('button')['ABCD'.indexOf(entry.key[i])].onclick();}
get('finish').onclick();assert.match(get('summary').textContent,/80 correct of 80 graded/);assert.match(get('summary').textContent,/200\.00 \/ 200/);
console.log('PASS CSAT 2017: 80 original-order typed questions, matched final key, corrected source page, timer and negative marking');
