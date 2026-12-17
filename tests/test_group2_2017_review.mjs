import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const bank=JSON.parse(read('data/quizzes/group2-2017-review.json'));
const script=read('assets/js/pyq-group2-2017-review.js');
const html=read('pyq-group2-2017-review.html');
const saved=new Map();
const elem=()=>({children:[],setAttribute(){},append(b){this.children.push(b)},replaceChildren(){this.children=[]},focus(){},scrollIntoView(){}});
async function boot(set,data=bank){
  const d=Object.fromEntries([...html.matchAll(/ id="(.*?)"/g)].map(m=>[m[1],elem()]));
  vm.runInNewContext(script,{URLSearchParams,location:{search:'?set='+set},document:{getElementById:id=>d[id],querySelector:elem,createElement:elem},
    fetch:async()=>({ok:true,json:async()=>data}),confirm:()=>true,localStorage:{getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)}});
  await new Promise(r=>setImmediate(r));return d;
}
for(const set of ['en','ta','gs']){
  const rows=bank[set],size=rows.length;

  const marks=JSON.parse(read('data/quizzes/tnpsc-group2-2017-full-practice-keys.json'))[set];
  const section={ta:'tamil-gr2at',en:'english-gr2ae',gs:'studies-gr2at'}[set];
  const source=JSON.parse(read('data/quizzes/pyq-reader-drafts/tnpsc-group-ii-iia-2017-general-'+section+'-reviewed.json')).questionCandidates;
  rows.forEach((q,i)=>{
    assert.equal(q.page,marks[i].page);
    assert.equal(q.number,source[i].number);
    if(q.basis!=='editorial'){
      assert.equal(q.key,marks[i].key);assert.equal(q.basis,marks[i].basis);
      assert.equal(q.text,source[i].text);assert.deepEqual(q.options,Array.from('ABCD',l=>source[i].options[l]));
    }
  });
  assert.deepEqual(rows.map(q=>q.number).sort((a,b)=>a-b),Array.from({length:100},(_,i)=>i+(set==='gs'?101:1)));
  assert.doesNotMatch(JSON.stringify(rows),/Read original|consult the|linked page/i);
  let d=await boot(set);
  assert.equal(d.quiz.hidden,false);assert.equal(d.progress.value,0);
  d.next.onclick();d.flag.onclick();d.options.children[0].onclick();
  d=await boot(set);assert.equal(d.flag.textContent,'Unflag');assert.equal(d.progress.value,1);
  d.clear.onclick();assert.equal(d.progress.value,0);
  d.options.children['BCDA'.indexOf(rows[1].key)].onclick();d.submit.onclick();
  assert.match(d.result.textContent,/^0 .*1 incorrect/);assert.equal(d.missed.hidden,false);
  d.missed.onclick();assert.equal(d.stem.textContent,rows[2].text);
  d.reset.onclick();
  for(const [i,q] of rows.entries()){
    d.palette.children[i].onclick();assert.equal(d.stem.textContent,q.text);
    assert.equal(d.feedback.textContent,'');d.options.children['ABCD'.indexOf(q.key)].onclick();
  }
  d.submit.onclick();d=await boot(set);
  assert.equal(d.missed.hidden,true);assert.equal(d.result.textContent,size+' / '+size+' points · 0 incorrect · 0 unanswered');
  for(const [i,q] of rows.entries()){
    d.palette.children[i].onclick();assert.ok(d.feedback.textContent.endsWith(q.why));assert.ok(d.basis.textContent);
    assert.ok(d.options.children.every(b=>b.disabled));
  }
  assert.match((await boot(set,{[set]:rows.slice(1)})).status.textContent,/unavailable/);
  console.log('PASS',set,size);
}
assert.equal(saved.size,3);

for(const set of ['en','ta','gs']){
  const restored=await boot(set);
  assert.equal(restored.progress.value,bank[set].length);
  assert.ok(restored.submit.disabled);
}
for(const route of ['en-full','ta-full']){
  const page=read('pyq-group2-2017-'+route+'.html');
  for(const set of ['en','ta','gs'])assert.ok(page.includes('pyq-group2-2017-review.html?set='+set));
}

assert.equal(bank.gs[10].options['ABCD'.indexOf(bank.gs[10].key)],'12');
assert.equal(bank.en[83].options['ABCD'.indexOf(bank.en[83].key)],'20');
assert.equal((await boot('en',{en:bank.en.map((q,i)=>i? q:{...q,basis:'unknown'})})).status.textContent.includes('unavailable'),true);
