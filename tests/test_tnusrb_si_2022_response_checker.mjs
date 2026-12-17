import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const dataPath='data/quizzes/tnusrb-si-2022-series-c-final-mirror-key.json';
const data=JSON.parse(read(dataPath));
const page=read('tnusrb-si-2022-response-checker.html');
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

const open=get=>{assert.equal(get('start').disabled,false);get('start').onclick()};
assert.equal(data.bookletSeries,'C');
assert.equal(data.officialHostAuthenticated,false);
assert.equal(data.rows.length,140);
assert.equal(data.rows.filter(r=>r.typedPracticeAccepted.length===0).length,18);
const alternative=Object.fromEntries(data.rows.filter(r=>r.mirroredFinalAccepted.length>1).map(r=>[r.number,r.mirroredFinalAccepted.join('')]));
assert.deepEqual(alternative,{37:'BC',68:'ABC',74:'CD',133:'AC'});
for(const variant of [0,1,2]){
 store.clear();
 let {get}=await mount();open(get);
 assert.match(get('number').textContent,/Question 1 of 140/);
 const answer=i=>get('choices').children['ABCD'.indexOf(data.rows[i].mirroredFinalAccepted.at(Math.min(variant,data.rows[i].mirroredFinalAccepted.length-1)))].onclick();
 answer(0); get('flag').onclick(); get('next').onclick();
 const clock=get('timer').textContent;
 ({get}=await mount());open(get);
 assert.match(get('number').textContent,/Question 2 of 140/);
 assert.equal(get('timer').textContent,clock);
 assert.match(get('palette').children[0].className,/done.*flag/);
 assert.equal(get('paperReview').hidden,true);
 assert.equal(get('paperReviewRows').children.length,0);
 for(let i=1;i<140;i++){get('palette').children[i].onclick();answer(i)}
 get('submit').onclick();
 assert.match(get('result').textContent,/Practice score: 70\.0 \/ 70 · 140 correct/);
 assert.equal(get('paperReview').hidden,false);
 assert.equal(get('paperReviewRows').children.length,140);
 for(const [i,r] of get('paperReviewRows').children.entries()){
  assert.equal(r.children[0].textContent,String(i+1));
  assert.equal(r.children[2].textContent,data.rows[i].mirroredFinalAccepted.join(' / '));
  assert.equal(r.children[4].children[0].href,data.questionSource+'#page='+data.rows[i].sourcePdfPage);
 }
 ({get}=await mount());open(get);assert.equal(get('paperReviewRows').children.length,140);
}
{
 const {get,tick}=await mount();open(get);get('reset').onclick();assert.equal(get('paperReview').hidden,true);
 get('choices').children['ABCD'.indexOf(data.rows[0].mirroredFinalAccepted[0])].onclick();
 get('next').onclick();get('choices').children['ABCD'.indexOf('D')].onclick();
 now+=9_000_001;tick();
 assert.match(get('result').textContent,/0\.5 \/ 70 · 1 correct · 1 incorrect · 138 blank/);
}
for(const patch of [{bookletSeries:'B'},{officialHostAuthenticated:true},{rows:data.rows.slice(0,139)}]){
 const {get}=await mount({...data,...patch});assert.equal(get('start').disabled,true);assert.match(get('status').textContent,/Invalid Series C record/);
}
console.log('PASS: 140 page links; all alternate accepted choices; save, resume, review and timeout.');
