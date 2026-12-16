import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const dataPath='data/quizzes/tnusrb-si-2025-main-preliminary-key.json';
const data=JSON.parse(read(dataPath));
const page=read('tnusrb-si-2025-response-checker.html');
const script=page.match(/<script>([\s\S]+)<\/script>/)[1];
const store=new Map();
let now=1750000000000;
class Time extends Date{static now(){return now}}
class Element{
  constructor(){this.children=[];this.hidden=true;this.value='';this.attributes={};}
  setAttribute(k,v){this.attributes[k]=v}
  getAttribute(k){return this.attributes[k]??null}
  append(...v){this.children.push(...v)}
  replaceChildren(...v){this.children=v}
}
async function mount(record=data){
  const ids=new Map();const get=id=>ids.get(id)??ids.set(id,new Element()).get(id);
  let tick;
  const shell={document:{getElementById:get,createElement:()=>new Element()},Date:Time,
    localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},
    confirm:()=>true,setInterval:f=>{tick=f;return 1},
    fetch:async p=>{assert.equal(p,dataPath);return {ok:true,json:async()=>record}}};
  get('start').disabled=true;
  vm.runInNewContext(script,shell,{timeout:3000});
  await new Promise(resolve=>setImmediate(resolve));
  return {get,tick};
}
const proof=data.wholePaperCrossCheck;
assert.equal(proof.preliminaryCellsMatched,560);
assert.equal(proof.seriesBQuestionPageLinksMatched,140);
assert.deepEqual(proof.visuallyResolvedOcrMisses,[113,118,123]);
assert.equal(data.finalKeyMapped,false);
assert.equal(data.standardScorable,0);
assert.equal(data.typedQuestions,0);
const open=(get,series)=>{
  get('series').value=series;get('series').onchange();assert.equal(get('start').disabled,false);get('start').onclick();
};
for(const series of 'ABCD'){
  let {get}=await mount();
  open(get,series);
  assert.match(get('number').textContent,/Question 1 of 140/);
  assert.equal(get('sourcePanel').hidden,series!=='B');
  assert.equal(get('paperReview').hidden,true,'Do not reveal the key before submitting');
  const select=i=>get('choices').children['ABCD'.indexOf(data.keys[series][i])].onclick();
  select(0);get('flag').onclick();get('next').onclick();
  const clock=get('timer').textContent;
  ({get}=await mount());open(get,series);
  assert.match(get('number').textContent,/Question 2 of 140/);
  assert.equal(get('timer').textContent,clock);
  assert.match(get('palette').children[0].className,/done.*flag/);
  for(let i=1;i<140;i++){get('palette').children[i].onclick();select(i)}
  get('submit').onclick();
  assert.match(get('result').textContent,/Preliminary score: 70\.0 \/ 70 · 140 correct.*Not final marks/);
  assert.equal(get('paperReview').hidden,false);
  assert.equal(get('paperReviewRows').children.length,140);
  for(const [i,row] of get('paperReviewRows').children.entries()){
    assert.equal(row.children[0].textContent,String(i+1));
    assert.equal(row.children[2].textContent,data.keys[series][i]);
    if(series==='B')assert.equal(row.children[4].children[0].href,data.sourceBooklet.url+'#page='+data.sourceBooklet.pageMap[i].pdfPage);
    else assert.equal(row.children[4].children.length,0);
  }
  ({get}=await mount());open(get,series);
  assert.equal(get('paperReviewRows').children.length,140,'Submitted review survives refresh');
}
{
 const {get}=await mount();open(get,'B');get('reset').onclick();
 assert.equal(get('paperReview').hidden,true);
 assert.equal(get('paperReviewRows').children.length,0);
 const savedA=JSON.parse(store.get('clearexams-si2025-preliminary-v1:A'));
 assert.equal(savedA.submitted,true,'Resetting B does not reset a different booklet');
 const {get:view,tick}=await mount();open(view,'B');now+=9_000_001;tick();
 assert.equal(view('paperReviewRows').children.length,140);
 assert.match(view('result').textContent,/140 blank/);
}
for(const patch of [{finalKeyMapped:true},{standardScorable:1},{typedQuestions:140}]){
 const {get}=await mount({...data,...patch});
 assert.equal(get('start').disabled,true,'This route must reject incompatible scoring modes');
 assert.match(get('status').textContent,/Invalid key record/);
}
console.log('PASS: 560 stored preliminary answers, four isolated attempts, refresh, reset, timeout, and 140 review rows per series.');
