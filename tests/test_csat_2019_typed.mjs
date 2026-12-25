import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const cat=JSON.parse(read('data/quizzes/pyq-booklets.json'));
const entry=cat.entries.find(e=>e.id==='2019-csat-typed'),archived=cat.entries.find(e=>e.id==='2019-csat');
const data=JSON.parse(read('data/quizzes/2019-csat-typed.json'));
const official='DDBBBADCCCDBCDBBABCCDBAACCBBBDADBBDBCBBBAACADCCCABBBCBDCBBDDBDDBCBBDDADBDDCCDBDB';
assert.equal(entry.total,80);assert.equal(entry.scorable,80);assert.equal(entry.key,official);assert.equal(entry.partial,false);
assert.equal(data.officialKeyVerified,false);assert.equal(data.mirroredFinalKeyMatched,true);assert.equal(data.validation.officialDropped,0);
assert.equal(data.questions.length,80);assert.deepEqual(data.questions.map(q=>q.originalNumber),Array.from({length:80},(_,i)=>i+1));assert.equal(data.questions.map(q=>q.correctAnswer).join(''),official);
assert.ok(data.questions.every((q,i)=>q.number===i+1&&q.text.trim()&&Object.keys(q.options).join('')==='ABCD'&&Object.values(q.options).every(v=>v.trim())&&new Set(Object.values(q.options)).size===4));
assert.match(data.questions[0].text,/history of injustice/);assert.match(data.questions[1].text,/history of injustice/);
assert.equal(data.questions[2].sourcePdfPage,3);assert.equal(entry.pageStarts[4],5);
assert.match(data.questions[20].options.A,/can be a big boost/);
assert.equal(data.questions[34].options.D,'13th January');
assert.match(data.questions[53].text,/c_accaa_aa_bc_b/);
assert.match(data.questions[73].text,/10#5@1\$5/);
for(let q=75;q<=77;q++)assert.match(data.questions[q].text,/Six students A, B, C, D, E and F/);
for(let q=78;q<=79;q++)assert.match(data.questions[q].text,/Twice the weight of Sohan/);
assert.equal(data.questions[40].correctAnswer,'A');
assert.equal(data.officialKeyHostAuthenticated,false);assert.ok(data.questions.every(q=>q.scoreEligible&&Number.isInteger(q.sourcePdfPage)&&q.sourcePdfPage>=3&&q.sourcePdfPage<=43));
for(let i=0;i<80;i++)assert.equal(data.questions[i].sourcePdfPage,Object.entries(entry.pageStarts).reduce((last,[n,p])=>Number(n)<=i+1?p:last,1));
const window={};vm.runInNewContext(read('assets/js/pyq-paper-cards.js'),{window});assert.ok(window.pyqPapers(cat.entries).some(c=>c.id===entry.id&&c.scorable===80));assert.ok(!window.pyqPapers(cat.entries).some(c=>c.id===archived.id));
let target;vm.runInNewContext(read('assets/js/pyq-retired-route.js'),{document:{currentScript:{dataset:{kind:'booklet'}}},location:{search:'?paper=2019-csat',replace:x=>target=x},URLSearchParams});assert.equal(target,entry.link);
const nodes=new Map();class El{constructor(){this.children=[];this.style={};this.hidden=true;this.value='';this.attributes={};this.classList={toggle(){return true}};}append(...x){this.children.push(...x);}replaceChildren(...x){this.children=x;}setAttribute(k,v){this.attributes[k]=v;}querySelectorAll(tag){return this.children.filter(x=>x.tag===tag);}scrollIntoView(){}getBoundingClientRect(){return {top:1}}}
const get=id=>{if(!nodes.has(id))nodes.set(id,new El());return nodes.get(id)};
let stored=null;
let now=1000000000;class Clock extends Date{static now(){return now}}
let tick;const ctx={document:{getElementById:get,createElement:tag=>Object.assign(new El(),{tag})},location:{search:'?paper=2019-csat-typed'},URLSearchParams,Option:class{},localStorage:{getItem:()=>stored,setItem:(_,v)=>stored=v},fetch:async url=>({ok:true,json:async()=>url.endsWith('pyq-booklets.json')?cat:data}),matchMedia:()=>({matches:false}),Date:Clock,setInterval:f=>{tick=f},confirm:()=>true};
await vm.runInNewContext(read('assets/js/pyq-booklet.js'),ctx);
assert.equal(get('app').hidden,false);assert.equal(get('number').textContent,'Question 1');assert.equal(JSON.parse(stored).answers.length,80);
get('timerToggle').onclick();assert.equal(get('clock').textContent,'120:00');assert.equal(JSON.parse(stored).deadline,now+7200000);
get('question').querySelectorAll('button')[3].onclick();get('flag').onclick();assert.equal(JSON.parse(stored).marked[0],true);
get('numbers').children[1].onclick();get('question').querySelectorAll('button')[1].onclick();
get('finish').onclick();assert.match(get('summary').textContent,/1 correct of 80 graded/);assert.match(get('summary').textContent,/1 wrong/);assert.match(get('summary').textContent,/1\.67 \/ 200/);
assert.equal(get('key').href,entry.source);assert.ok(get('pdf').href.startsWith(entry.pdf));
stored=null;nodes.clear();await vm.runInNewContext(read('assets/js/pyq-booklet.js'),ctx);
for(let i=0;i<80;i++){get('numbers').children[i].onclick();get('question').querySelectorAll('button')['ABCD'.indexOf(entry.key[i])].onclick();}
get('finish').onclick();assert.match(get('summary').textContent,/80 correct of 80 graded/);assert.match(get('summary').textContent,/200\.00 \/ 200/);
console.log('PASS CSAT 2019: 80 original-order typed questions, matched final key, corrected source page, timer and negative marking');
