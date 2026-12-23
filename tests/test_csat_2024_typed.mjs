import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const cat=JSON.parse(read('data/quizzes/pyq-booklets.json'));
const entry=cat.entries.find(e=>e.id==='2024-csat-typed'),archived=cat.entries.find(e=>e.id==='2024-csat');
const data=JSON.parse(read('data/quizzes/2024-csat-typed.json'));
const official='BCCDBDCCDBAABCBADCBCDCDCABDBADDBCADBACDCCDAABBDADCBCCCCCDDCCADCCCDADCDDDACDDADBB';
assert.equal(entry.total,80);assert.equal(entry.scorable,80);assert.equal(entry.key,official);assert.equal(entry.partial,false);
assert.equal(data.officialKeyVerified,true);assert.equal(data.validation.officialDropped,0);
assert.equal(data.questions.length,80);assert.deepEqual(data.questions.map(q=>q.originalNumber),Array.from({length:80},(_,i)=>i+1));assert.equal(data.questions.map(q=>q.correctAnswer).join(''),official);
assert.ok(data.questions.every((q,i)=>q.number===i+1&&q.text.trim()&&Object.keys(q.options).join('')==='ABCD'&&Object.values(q.options).every(v=>v.trim())&&new Set(Object.values(q.options)).size===4));
assert.equal(data.questions[8].text.includes('25⁵⁰'),true);assert.equal(data.questions[74].text.includes('100 × 50 ÷ 25'),true);assert.equal(data.validation.previousProvisionalKeyDifferences.length,10);assert.equal(data.officialKeyHostAuthenticated,false);
const window={};vm.runInNewContext(read('assets/js/pyq-paper-cards.js'),{window});assert.ok(window.pyqPapers(cat.entries).some(c=>c.id===entry.id&&c.scorable===80));assert.ok(!window.pyqPapers(cat.entries).some(c=>c.id===archived.id));
let target;vm.runInNewContext(read('assets/js/pyq-retired-route.js'),{document:{currentScript:{dataset:{kind:'booklet'}}},location:{search:'?paper=2024-csat',replace:x=>target=x},URLSearchParams});assert.equal(target,entry.link);
const nodes=new Map();class El{constructor(){this.children=[];this.style={};this.hidden=true;this.value='';this.attributes={};this.classList={toggle(){return true}};}append(...x){this.children.push(...x);}replaceChildren(...x){this.children=x;}setAttribute(k,v){this.attributes[k]=v;}querySelectorAll(tag){return this.children.filter(x=>x.tag===tag);}scrollIntoView(){}getBoundingClientRect(){return {top:1}}}
const get=id=>{if(!nodes.has(id))nodes.set(id,new El());return nodes.get(id)};
let stored=null;
let now=1000000000;class Clock extends Date{static now(){return now}}
let tick;const ctx={document:{getElementById:get,createElement:tag=>Object.assign(new El(),{tag})},location:{search:'?paper=2024-csat-typed'},URLSearchParams,Option:class{},localStorage:{getItem:()=>stored,setItem:(_,v)=>stored=v},fetch:async url=>({ok:true,json:async()=>url.endsWith('pyq-booklets.json')?cat:data}),matchMedia:()=>({matches:false}),Date:Clock,setInterval:f=>{tick=f},confirm:()=>true};
await vm.runInNewContext(read('assets/js/pyq-booklet.js'),ctx);
assert.equal(get('app').hidden,false);assert.equal(get('number').textContent,'Question 1');assert.equal(JSON.parse(stored).answers.length,80);
get('timerToggle').onclick();assert.equal(get('clock').textContent,'120:00');assert.equal(JSON.parse(stored).deadline,now+7200000);
get('question').querySelectorAll('button')[1].onclick();get('flag').onclick();assert.equal(JSON.parse(stored).marked[0],true);get('numbers').children[1].onclick();get('question').querySelectorAll('button')[0].onclick();get('finish').onclick();
assert.match(get('summary').textContent,/1 correct of 80 graded/);assert.match(get('summary').textContent,/1 wrong/);assert.match(get('summary').textContent,/1\.67 \/ 200/);
assert.equal(get('key').href,entry.source);assert.ok(get('pdf').href.startsWith(entry.pdf));
console.log('PASS full CSAT: 80 unique questions, official key, source links, timer and negative marking');
