// These checks cover practice only. The original checker must keep its unedited preliminary key.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const json = file => JSON.parse(read('data/quizzes/' + file + '.json'));
const bank = json('tnusrb-si-2025-series-b');
const preliminary = json('tnusrb-si-2025-main-preliminary-key');
const entry = json('typed-pyq-catalog').entries.find(e=>e.id==='tnusrb-si-2025-open-series-b');
const html = read(entry.link);
const program = read('assets/js/tnusrb-si-2025-quiz.js');
assert.equal(entry.link,'tnusrb-si-2025-quiz.html');
assert.equal(entry.fullPaperPracticeLink,'tnusrb-si-2025-revised-quiz.html');
assert.equal(entry.legacyPracticeOnlyScorable,140);
assert.equal(bank.id,entry.id);
assert.equal(bank.bookletSeries,'B');
assert.equal(bank.finalKeyMapped,false);
assert.equal(bank.verbatimCertified,false);
assert.equal(bank.sourceBooklet,preliminary.sourceBooklet.url);
assert.equal(bank.preliminaryKey,preliminary.preliminaryKeyMirror);
assert.deepEqual([entry.typed,entry.scorable,entry.practiceOnlyScorable,entry.keyStatus],[140,0,129,'revised-mirror-practice']);
assert.deepEqual([bank.questions.length,bank.standardScorable,bank.practiceOnlyScorable],[140,0,140]);
assert.match(html,/src="assets\/js\/tnusrb-si-2025-quiz.js"/);
assert.match(html,/Practice score only/);
for(const file of ['tnusrb.html','tnusrb/previous_year_questions.html','pyq-hub.html','tnusrb-si-2025-response-checker.html','sitemap.xml']){
  assert.ok(read(file).includes(entry.link),file+' missing quiz link');
}
const archives=json('pyq-yearwise-catalog').entries;
for(const y of [2022,2023,2025]){
  const source=archives.find(e=>e.category==='TNUSRB' && e.exam==='SI (Taluk / AR)' && e.year===y);
  assert.equal(source.textQuiz,'tnusrb-si-'+y+'-quiz.html');
}
const q=bank.questions;
assert.deepEqual(q.map(r=>r.number),Array.from({length:140},(_,i)=>i+1));
assert.equal(new Set(q.map(r=>r.text)).size,140);
assert.equal(new Set(q.map(r=>r.tamilText)).size,140);
assert.deepEqual(q.filter(r=>r.figure).map(r=>r.number),[103,106,111,118,119,123,125,128,129,136]);
assert.deepEqual(q.filter(r=>r.practiceAnswer!==r.preliminaryAnswer).map(r=>r.number),[4]);
assert.equal(q[3].practiceAnswer,'A');
assert.equal(q[3].references.length,2);
assert.match(q[87].note,/rewritten/);
for(const [i,r] of q.entries()){
  assert.equal(r.pdfPage,preliminary.sourceBooklet.pageMap[i].pdfPage);
  assert.equal(r.preliminaryAnswer,preliminary.keys.B[i]);
  assert.match(r.practiceAnswer,/^[A-D]$/);
  assert.match(r.tamilText,/[\u0B80-\u0BFF]/);
  for(const opts of [r.options,r.tamilOptions]){
    assert.equal(opts.length,4);
    assert.equal(new Set(opts.map(x=>x.trim())).size,4);
    assert.ok(opts.every(x=>x.trim().length));
  }
  assert.ok(r.explanation.length>25);
  if(r.figure && r.figure!=='grid')assert.match(read('assets/tnusrb-si-2025/'+r.figure+'.svg'),/^<svg /);
}

// Exercise the actual page handlers with a clock and device store, as in the A–D checker test.
class Node {
  constructor(tag){
    this.tag=tag; this.attrs={}; this.children=[]; this.options=[]; this.hidden=true;
    this.classList={add:()=>{},remove:()=>{},toggle:()=>{}};
  }
  get childElementCount(){return this.children.length}
  get textContent(){return (this.valueText??'')+this.children.map(x=>x.textContent??x).join('')}
  set textContent(v){this.valueText=String(v);this.children=[]}
  append(...items){this.children.push(...items)}
  replaceChildren(...items){this.children=items;this.valueText=''}
  setAttribute(k,v){this.attrs[k]=String(v)}
  add(o){this.options.push(o)}
  focus(){}
  scrollIntoView(){}
}
let now=1800000000000;
const store=new Map();
async function mount(data=bank,blocked=false) {
  const elements=new Map([...html.matchAll(/<(\w+)[^>]*\bid="([\w-]+)"/g)].map(m=>[m[2],new Node(m[1])]));
  const get=id=>{assert.ok(elements.has(id),'missing #'+id);return elements.get(id)};
  get('language').value='en';
  let clock;
  vm.runInNewContext(program,{
    document:{getElementById:get,createElement:t=>new Node(t),querySelector:()=>new Node('div'),addEventListener(){}},
    window:{addEventListener(){},scrollTo(){}},Option:Node,confirm:()=>true,Date:{now:()=>now},
    localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>{if(blocked)throw Error('denied');store.set(k,v)},removeItem:k=>store.delete(k)},
    setInterval:f=>{clock=f},
    fetch:async p=>{assert.equal(p,'data/quizzes/tnusrb-si-2025-series-b.json');return {ok:true,json:async()=>data}}
  },{timeout:4000});
  await new Promise(resolve=>setImmediate(resolve));
  return {get,clock};
}
let {get}=await mount();
assert.equal(get('intro').hidden,false);
get('timed').onclick();
assert.equal(get('timer').textContent,'02:30:00');
const choose=k=>get('choices').children['ABCD'.indexOf(k)].onclick();
choose('A');get('clear').onclick();assert.equal(get('progress').value,0);
choose('C');get('flag').onclick();get('next').onclick();
get('language').value='both';get('language').onchange();
now+=60000;
({get}=await mount());
assert.equal(get('timer').textContent,'02:29:00');
assert.equal(get('flags').textContent,'1 flagged');
assert.equal(get('progress').value,1);
assert.equal(get('language').value,'both');
for(let i=1;i<140;i++){
  assert.equal(get('number').textContent,'Question '+(i+1)+' of 140');
  assert.ok(get('stem').textContent.includes(q[i].tamilText));
  assert.equal(get('choices').childElementCount,4);
  assert.equal(get('solution').hidden,true);
  assert.equal(get('pdf').href,bank.sourceBooklet+'#page='+q[i].pdfPage);
  assert.equal(get('visual').hidden,!q[i].figure);
  choose(q[i].practiceAnswer);
  get('next').onclick();
}
assert.equal(get('mark').textContent,'70.0 / 70');
assert.equal(get('split').textContent,'General Knowledge 40 / 40 · Psychology 30 / 30');
({get}=await mount());
assert.equal(get('summary').hidden,false);
assert.equal(get('solution').hidden,false);
assert.ok(get('choices').children.every(b=>b.disabled));
get('retry').onclick();get('untimed').onclick();
choose('A');get('next').onclick();choose('B');
now+=10_000_000;
({get}=await mount());
assert.equal(get('summary').hidden,true);
get('submit').onclick();
assert.equal(get('mark').textContent,'0.5 / 70');
assert.equal(get('breakdown').textContent,'1 correct · 1 incorrect · 138 unanswered');
get('mistakes').onclick();
assert.equal(get('number').textContent,'Question 1 of 140');
assert.equal(get('why').textContent,q[0].explanation);
get('retry').onclick();get('timed').onclick();
now+=9_000_000;
choose('C');
assert.equal(get('mark').textContent,'0.0 / 70');
assert.match(get('breakdown').textContent,/140 unanswered/);
assert.match(get('finishType').textContent,/Time up/);
get('retry').onclick();
({get}=await mount(bank,true));
get('timed').onclick();choose('C');
assert.equal(get('storage').hidden,false);
assert.equal(get('progress').value,1);
for(const change of [{bookletSeries:'A'},{standardScorable:140},{finalKeyMapped:true},{questions:q.slice(1)}]){
  const {get}=await mount({...bank,...change});
  assert.equal(get('intro').hidden,true);
  assert.match(get('loading').textContent,/could not be loaded/);
}
console.log('PASS SI 2025 Series B – 140 adapted positions, 560 choices, source mapping, diagrams, key split, saved attempts, timeout and scoring.');
