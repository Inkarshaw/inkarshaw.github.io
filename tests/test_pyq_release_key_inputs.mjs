// Check the stored inputs loaded by the scored pages. This does not authenticate a key.
import assert from 'node:assert/strict';
import vm from 'node:vm';
import './test_tnusrb_si_2023_final_key.mjs';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const json=p=>JSON.parse(read(p));
const entries=json('data/quizzes/typed-pyq-catalog.json').entries;
const drafts='data/quizzes/pyq-reader-drafts/';
const numbers=n=>Array.from({length:n},(_,i)=>i+1);
const ordered=(rows,total,id)=>assert.deepEqual(rows.map(q=>q.number),numbers(total),id+' positions');
function options(q,values,id){
  for(const value of values)assert.ok(/^[A-D]$/.test(value)&&q.options?.[value]?.trim(), id+' Q'+q.number+' keyed option must exist');
}
async function checkSiFlow(html,path,keyLetters){
  const script=html.match(/<script>([\s\S]*?)<\/script>/)?.[1];
  assert.ok(script,path+' embedded quiz logic');
  const storage=new Map();
  async function mount(){
    const elements=new Map();
    function element(){return {children:[],href:'https://example.invalid/book.pdf',
      append(...items){this.children.push(...items)},replaceChildren(...items){this.children=items},setAttribute(){}}}
    const get=id=>{if(!elements.has(id))elements.set(id,element());return elements.get(id)};
    new vm.Script(script,{filename:path}).runInNewContext({
      document:{getElementById:get,createElement:element}, localStorage:{
        getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)
      },fetch:async p=>({ok:true,json:async()=>json(p)}),setInterval:()=>0,confirm:()=>true,
      location:{reload(){},search:path==='tnusrb-si-2023-quiz.html'?'?mode=editorial':''},URLSearchParams
    },{timeout:4000});
    await new Promise(resolve=>setImmediate(resolve));
    assert.match(get('qno').textContent,/Question \d+ of 140/,path+' load');
    return get;
  }
  let get=await mount();
  function select(i){
    get('palette').children[i].onclick();
    get('options').children['ABCD'.indexOf(keyLetters[i]==='X'?'A':keyLetters[i])].onclick();
  }
  // Save a marked, answered position and ensure it survives a fresh initialization.
  select(1);
  get('flag').onclick();
  get=await mount();
  assert.match(get('qno').textContent,/Question 2 of 140/);
  assert.match(get('palette').children[1].className,/done.*flag/);
  for(let i=0;i<140;i++)select(i);
  get('submit').onclick();
  assert.match(get('result').textContent,/61\.00 \/ 61 (?:provisional|practice) marks · 18 withheld · 122 correct · 0 incorrect · 0 unanswered/);
}
let si=0,cds=0;
for(const e of entries){
  if(/^tnusrb-si-202[23]-quiz\.html$/.test(e.link)){
    const h=read(e.link), p=drafts+e.id+'.json';
    const keyPath=h.match(/data\/quizzes\/tnusrb-si-202[23]-[a-z-]+-key\.json/)?.[0];
    assert.ok(h.includes(p)&&keyPath,e.id+' uses its own source and answer manifest');
    const source=json(p), key=json(keyPath), mirror=e.year===2022;
    assert.equal(source.id,e.id);
    assert.equal(key.id,e.id);
    assert.equal(key.year,e.year);
    assert.equal(key.bookletSeries,mirror?'C':'B');
    assert.equal(key.officialHostAuthenticated,false);
    assert.equal(key.total,e.total);
    ordered(source.questionCandidates,e.typed,e.id);
    ordered(key.rows,e.typed,e.id);
    let graded=0;
    const runtimeLetters=[];
    for(const row of key.rows){
      const accepted=mirror?row.typedPracticeAccepted:row.practiceAnswer===null?[]:[row.practiceAnswer];
      assert.ok(Array.isArray(accepted));
      options(source.questionCandidates[row.number-1],accepted,e.id);
      assert.ok(accepted.length<=1,e.id+' runtime expects at most one accepted letter');
      runtimeLetters.push(accepted[0]??'X');
      if(accepted.length){
        graded++;
        if(mirror)assert.deepEqual(accepted,row.mirroredFinalAccepted,e.id+' Q'+row.number);
      }else assert.ok((mirror?row.withheldReason:row.reason)?.length>10,e.id+' withheld explanation');
    }
    assert.equal(key.ungraded,e.typed-graded);
    if(mirror){
      assert.equal(graded,key.provisionallyScorable);
      assert.equal(graded,e.scorable);
      assert.equal(e.keyStatus,'series-c-final-mirror-review');
    }else{
      assert.equal(key.officialFinalKeyMapped,false);
      assert.equal(key.officialFinalScorable,0);
      const current=json('data/quizzes/tnusrb-si-2023-series-b-final-key-practice.json');
      assert.equal(current.officialHostAuthenticated,false);
      assert.equal(e.scorable,current.scorable);
      assert.equal(e.scorable,current.questions.filter(q=>q.scoreEligible).length);
      assert.equal(e.practiceOnlyScorable,0);
      assert.equal(e.keyStatus,'provisional-mirrored');
      ordered(current.questions,e.typed,e.id+' restored final-key mode');
      assert.equal(graded,key.practiceOnlyScorable);
    }
    assert.equal(h.match(/\bKEY=['"]([A-DX]+)['"]/)?.[1],runtimeLetters.join(''),e.id+' runtime key drift');
    await checkSiFlow(h,e.link,runtimeLetters);
    si++;
  }
  if(/^pyq-cds-(?:i|ii)-\d{4}-(?:english|mathematics)-scored\.html$/.test(e.link)){
    const h=read(e.link), p=drafts+'editorial-source-pages/'+e.id+'.json';
    assert.ok(h.includes(p),e.id+' wrong source bank');
    const source=json(p);
    assert.equal(source.id,e.id);
    ordered(source.questionCandidates,e.typed,e.id);
    const keyPath=h.match(/data\/quizzes\/cds-(?:english|maths)\/[a-z0-9-]+\.json/)?.[0];
    const key=keyPath?json(keyPath):null;
    if(key){
      assert.equal(key.status,e.keyStatus,e.id+' key status');
      if(key.id!==undefined)assert.equal(key.id,e.id);
      if(key.sourceFile!==undefined)assert.equal(key.sourceFile,p);
      if(key.positions!==undefined)assert.equal(key.positions,e.typed);
      if(key.scorable!==undefined)assert.equal(key.scorable,e.scorable);
    }
    const letters=key?.answerLetters??h.match(/\bconst KEY=['"]([A-DXY-]+)['"]/)?.[1];
    assert.match(letters??'',/^[A-DXY-]+$/,e.id+' invalid key slots');
    assert.equal(letters.length,e.typed,e.id+' key length');
    const withheld=[];
    [...letters].forEach((letter,i)=>{
      if('X-'.includes(letter))withheld.push(i+1);
      else if(letter==='Y'){
        assert.equal(key?.answerEncoding?.Y??'','accept either C or D',e.id+' special key convention');
        assert.match(h,/KEY\[i\]==='Y'\?'CD'\.includes\(a\)/);
        options(source.questionCandidates[i],['C','D'],e.id);
      }else options(source.questionCandidates[i],[letter],e.id);
    });
    if(key?.withheld)assert.deepEqual(key.withheld.map(x=>typeof x==='number'?x:x.number).sort((a,b)=>a-b),withheld,e.id+' withheld positions');
    assert.equal(letters.length-withheld.length,e.scorable,e.id+' stored key coverage');
    cds++;
  }
}
assert.ok(si>=2&&cds>=31,'retain explicit scoring-input coverage for CDS and SI');
console.log(`PASS: ${cds} CDS and ${si} TNUSRB SI routes match catalog and stored grading inputs; key authentication is separate.`);
