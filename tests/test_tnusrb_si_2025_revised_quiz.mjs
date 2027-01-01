// These checks cover practice only. The original checker must keep its unedited preliminary key.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const json = file => JSON.parse(read('data/quizzes/' + file + '.json'));
const bank = json('tnusrb-si-2025-series-b-revised');
const legacy=json('tnusrb-si-2025-series-b');
const preliminary=json('tnusrb-si-2025-main-preliminary-key');
const entry=json('typed-pyq-catalog').entries.find(e=>e.id==='tnusrb-si-2025-open-series-b');
const html=read(entry.revisedPracticeLink);
const program=read('assets/js/tnusrb-si-2025-quiz.js');
assert.equal(entry.revisedPracticeLink,'tnusrb-si-2025-revised-quiz.html');
assert.equal(entry.practiceOnlyScorable,129);
assert.equal(bank.total,140);
assert.equal(bank.officialHostAuthenticated,false);
assert.equal(bank.finalKeyMapped,true);
assert.equal(bank.verbatimCertified,false);
assert.equal(bank.standardScorable,0);
assert.equal(bank.questions.length,140);assert.equal(bank.keyRows.length,140);
assert.deepEqual(bank.excluded,[6,13,17,28,59,66,72,82,88,94,101]);
assert.deepEqual(bank.keyRows.filter(r=>r.revisedFinal.B==='A/B/C/D').map(r=>r.number),[13,28,66,72,88,94,101]);
assert.deepEqual(bank.keyRows.flatMap(r=>[...'ABCD'].filter(a=>r.earlierFinal[a]!==r.revisedFinal[a])).length,4);
assert.equal(bank.keyRows.flatMap(r=>[...'ABCD'].filter(a=>r.preliminary[a]!==r.revisedFinal[a])).length,36);
const q=bank.questions;
for(const [i,r] of q.entries()){
 assert.equal(r.number,i+1);assert.equal(r.pdfPage,preliminary.sourceBooklet.pageMap[i].pdfPage);
 assert.equal(r.preliminaryAnswer,preliminary.keys.B[i]);assert.equal(r.publishedRevisedKey,bank.keyRows[i].revisedFinal.B);
 assert.equal(r.scoreEligible,!bank.excluded.includes(i+1));
 assert.equal(r.practiceAnswer,r.scoreEligible?r.publishedRevisedKey:null);
 assert.equal(r.options.length,4);assert.equal(r.tamilOptions.length,4);
 assert.equal(r.text,legacy.questions[i].text);assert.deepEqual(r.options,legacy.questions[i].options);
 if(!r.scoreEligible)assert.ok(r.reviewNote);
 if(r.figure&&r.figure!=='grid')assert.equal(readFileSync(new URL('../assets/tnusrb-si-2025/revised/'+r.figure+'.webp',import.meta.url)).subarray(0,4).toString(),'RIFF');
}
assert.equal(q[3].practiceAnswer,'A');assert.equal(q[16].publishedRevisedKey,'D');assert.equal(q[16].practiceAnswer,null);
assert.equal(q[104].practiceAnswer,'D');assert.equal(q[112].practiceAnswer,'D');
assert.match(html,/data-edition="revised"/);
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
    document:{currentScript:{dataset:{edition:"revised"}},getElementById:get,createElement:t=>new Node(t),querySelector:()=>new Node('div'),addEventListener(){}},
    window:{addEventListener(){},scrollTo(){}},Option:Node,confirm:()=>true,Date:{now:()=>now},
    localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>{if(blocked)throw Error('denied');store.set(k,v)},removeItem:k=>store.delete(k)},
    setInterval:f=>{clock=f},
    fetch:async p=>{assert.equal(p,'data/quizzes/tnusrb-si-2025-series-b-revised.json');return {ok:true,json:async()=>data}}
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
  choose(q[i].practiceAnswer||'A');
  get('next').onclick();
}
assert.equal(get('mark').textContent,'64.5 / 64.5');
assert.equal(get('comparisonMark').textContent,'Full key comparison · 68.0 / 70');
assert.match(get('comparisonExtra').textContent,/7\/7 all-option · 0\/4 disputed/);
assert.equal(get('split').textContent,'General Knowledge 36.5 / 36.5 · Psychology 28 / 28');
({get}=await mount());
assert.equal(get('summary').hidden,false);
assert.equal(get('solution').hidden,false);
assert.ok(get('choices').children.every(b=>b.disabled));
assert.equal(get('comparisonMark').textContent,'Full key comparison · 68.0 / 70');
get('reviewExcluded').onclick();
assert.equal(get('filter').value,'excluded');
assert.match(get('outcome').textContent,/Mirrored key B · 0 marks/);
for(const lang of ['en','ta','both']){
  get('language').value=lang;get('language').onchange();
  const buttons=get('palette').children.flatMap(grid=>grid.children);
  assert.equal(buttons.length,11);
  for(const button of buttons){
    button.onclick();
    const item=q[Number(button.textContent)-1].printed;
    const panel=get('note').children.find(x=>x.tag==='details');
    assert.ok(panel.textContent.includes(lang==='ta'&&item.tamilText?item.tamilText:item.text));
    assert.equal(item.options.length,4);
    if(item.tamilText)assert.equal(item.tamilOptions.length,4);
    for(const choice of (lang==='ta'&&item.tamilOptions)||item.options)assert.ok(panel.textContent.includes(choice));
  }
}
get('retry').onclick();get('untimed').onclick();
for (let i=0;i<140;i++){
  choose(q[i].publishedRevisedKey.includes('/')?'D':q[i].publishedRevisedKey);
  get('next').onclick();
}
assert.equal(get('mark').textContent,'64.5 / 64.5');
assert.equal(get('comparisonMark').textContent,'Full key comparison · 70.0 / 70');
assert.equal(get('comparisonSplit').textContent,'General Knowledge 40 / 40 · Psychology 30 / 30');
assert.match(get('comparisonExtra').textContent,/7\/7 all-option · 4\/4 disputed/);
get('retry').onclick();get('untimed').onclick();
choose('A');get('next').onclick();choose('B');
now+=10_000_000;
({get}=await mount());
assert.equal(get('summary').hidden,true);
get('submit').onclick();
assert.equal(get('mark').textContent,'0.5 / 64.5');
assert.equal(get('breakdown').textContent,'1 correct · 1 incorrect · 127 unanswered · 11 excluded');
get('mistakes').onclick();
assert.equal(get('number').textContent,'Question 1 of 140');
assert.equal(get('why').textContent,q[0].explanation);
get('retry').onclick();get('timed').onclick();
now+=9_000_000;
choose('C');
assert.equal(get('mark').textContent,'0.0 / 64.5');
assert.match(get('breakdown').textContent,/129 unanswered/);
assert.equal(get('comparisonCounts').textContent,'0 matched · 0 unmatched · 140 blank');
assert.equal(get('comparisonMark').textContent,'Full key comparison · 0.0 / 70');
assert.match(get('finishType').textContent,/Time up/);
get('retry').onclick();
({get}=await mount(bank,true));
get('timed').onclick();choose('C');
assert.equal(get('storage').hidden,false);
assert.equal(get('progress').value,1);
for(const change of [{bookletSeries:'A'},{standardScorable:140},{finalKeyMapped:false},{questions:q.slice(1)}]){
  const {get}=await mount({...bank,...change});
  assert.equal(get('intro').hidden,true);
  assert.match(get('loading').textContent,/could not be loaded/);
}
assert.ok([...store.keys()].every(k=>k.includes('revised:v1')));
console.log('PASS SI 2025 revised Series B – 140 questions, 129 practice marks, 11 exclusions, full answer and save/resume tests.');
