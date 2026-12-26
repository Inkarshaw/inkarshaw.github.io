import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const cat=JSON.parse(read('data/quizzes/pyq-booklets.json'));
const entry=cat.entries.find(e=>e.id==='2013-csat-typed'),archived=cat.entries.find(e=>e.id==='2013-csat');
const data=JSON.parse(read('data/quizzes/2013-csat-typed.json'));
const official='CDAACBCBDAABDABCBCCDABDBCDAADCBBCCBCCBBBCBDBCBDCABABACABDDAABBCDDABCCDBABBAACBAB';
assert.equal(entry.total,80);assert.equal(entry.scorable,80);assert.equal(entry.key,official);assert.equal(entry.partial,false);
assert.equal(data.officialKeyVerified,false);assert.equal(data.mirroredFinalKeyMatched,true);assert.equal(data.validation.officialDropped,0);assert.equal(data.validation.noPenaltyQuestionNumbers.length,6);
assert.equal(data.questions.length,80);assert.deepEqual(data.questions.map(q=>q.originalNumber),Array.from({length:80},(_,i)=>i+1));assert.equal(data.questions.map(q=>q.correctAnswer??'X').join(''),official);
assert.ok(data.questions.every((q,i)=>q.number===i+1&&q.text.trim()&&Object.keys(q.options).join('')==='ABCD'&&Object.values(q.options).every(v=>v.trim())&&new Set(Object.values(q.options)).size===4));
assert.match(data.questions[0].text,/The subject of democracy has become severely muddled/);
assert.equal(data.questions[0].sourcePdfPage,2);assert.equal(data.questions[3].sourcePdfPage,6);
assert.match(data.questions[47].text,/3 \| 370 \| 7/);
assert.match(data.questions[48].text,/A \| 8 \| 20 \| 2120/);
assert.deepEqual(entry.alternatives,{"75":"AC","76":"AC","77":"CD","78":"BC","79":"AC","80":"BC"});assert.deepEqual(data.validation.noPenaltyQuestionNumbers,[75,76,77,78,79,80]);
assert.equal(data.officialKeyHostAuthenticated,false);assert.equal(data.questions.filter(q=>q.scoreEligible).length,80);
assert.ok(data.questions.every(q=>Number.isInteger(q.sourcePdfPage)&&q.sourcePdfPage>=2&&q.sourcePdfPage<=42));
assert.deepEqual(data.questions.filter(q=>q.visualIds).map(q=>q.number),[44,45,46,47,50,51,52,53,54,55,56,57]);
assert.equal(Object.keys(data.figures).length,14);
for(const q of data.questions)for(const v of q.visualIds||[]){assert.equal(data.figures[v].page,['prof-bars','prof-pie'].includes(v)?30:q.sourcePdfPage);assert.ok(data.figures[v].webp.startsWith('UklGR'));}
const idx=JSON.parse(read('data/quizzes/pyq-reader-drafts/index.json'));const src=idx.entries.find(e=>e.file===entry.file);assert.equal(src.sourcePdf,entry.pdf);assert.equal(src.totalPdfPages,48);assert.equal(src.ungraded,true);const original=JSON.parse(read('data/quizzes/pyq-reader-drafts/'+entry.file));assert.equal(original.pages.length,21);assert.equal(original.grading,'disabled');
for(let i=0;i<80;i++)assert.equal(data.questions[i].sourcePdfPage,Object.entries(entry.pageStarts).reduce((last,[n,p])=>Number(n)<=i+1?p:last,1));
const window={};vm.runInNewContext(read('assets/js/pyq-paper-cards.js'),{window});assert.ok(window.pyqPapers(cat.entries).some(c=>c.id===entry.id&&c.scorable===80));assert.equal(archived,undefined);
let target;vm.runInNewContext(read('assets/js/pyq-retired-route.js'),{document:{currentScript:{dataset:{kind:'booklet'}}},location:{search:'?paper=2013-csat',replace:x=>target=x},URLSearchParams});assert.equal(target,entry.link);
const nodes=new Map();class El{constructor(){this.children=[];this.style={};this.hidden=true;this.value='';this.attributes={};this.classList={toggle(){return true}};}append(...x){this.children.push(...x);}replaceChildren(...x){this.children=x;}setAttribute(k,v){this.attributes[k]=v;}querySelectorAll(tag){return this.children.filter(x=>x.tag===tag);}scrollIntoView(){}getBoundingClientRect(){return {top:1}}}
const get=id=>{if(!nodes.has(id))nodes.set(id,new El());return nodes.get(id)};
let stored=null;
let now=1000000000;class Clock extends Date{static now(){return now}}
let tick;const ctx={document:{getElementById:get,createElement:tag=>Object.assign(new El(),{tag})},location:{search:'?paper=2013-csat-typed'},URLSearchParams,Option:class{},localStorage:{getItem:()=>stored,setItem:(_,v)=>stored=v},fetch:async url=>({ok:true,json:async()=>url.endsWith('pyq-booklets.json')?cat:data}),matchMedia:()=>({matches:false}),Date:Clock,setInterval:f=>{tick=f},confirm:()=>true};
await vm.runInNewContext(read('assets/js/pyq-booklet.js'),ctx);
assert.equal(get('app').hidden,false);assert.equal(get('number').textContent,'Question 1');assert.equal(JSON.parse(stored).answers.length,80);
get('timerToggle').onclick();assert.equal(get('clock').textContent,'120:00');assert.equal(JSON.parse(stored).deadline,now+7200000);
get('question').querySelectorAll('button')[2].onclick();get('flag').onclick();assert.equal(JSON.parse(stored).marked[0],true);get('numbers').children[1].onclick();get('question').querySelectorAll('button')[0].onclick();get('numbers').children[43].onclick();assert.equal(get('question').children.filter(x=>x.tag==='img').length,2);get('numbers').children[55].onclick();assert.equal(get('question').children.filter(x=>x.tag==='img').length,2);get('numbers').children[74].onclick();get('question').querySelectorAll('button')[1].onclick();get('finish').onclick();
assert.match(get('summary').textContent,/1 correct of 80 graded/);assert.match(get('summary').textContent,/2 wrong/);assert.match(get('summary').textContent,/1\.67 \/ 200/);
assert.match(get('summary').textContent,/0 excluded/);assert.match(get('feedback').textContent,/Key: A or C/);assert.match(get('feedback').textContent,/exclude this decision-making item from negative marking/);assert.equal(get('key').href,entry.source);assert.ok(get('pdf').href.startsWith(entry.pdf));
stored=null;nodes.clear();await vm.runInNewContext(read('assets/js/pyq-booklet.js'),ctx);
for(let i=0;i<80;i++){get('numbers').children[i].onclick();get('question').querySelectorAll('button')['ABCD'.indexOf(entry.alternatives[i+1]?.[1]||entry.key[i])].onclick();}
get('finish').onclick();assert.match(get('summary').textContent,/80 correct of 80 graded/);assert.match(get('summary').textContent,/200\.00 \/ 200/);
console.log('PASS CSAT 2013: all 80 typed and graded; Q75–80 alternate answers and zero penalty verified');
