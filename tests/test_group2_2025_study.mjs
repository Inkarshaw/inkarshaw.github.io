import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const src=read('assets/js/pyq-group2-2025-full.js');
const storage=new Map(), letters='ABCDE';
function element(){return {children:[],append(b){this.children.push(b)},replaceChildren(){this.children=[]},setAttribute(){},click(){if(!this.disabled)this.onclick()}}}
for(const variant of ['ta','en']) for(const study of [false,true]){
 const file='pyq-group2-2025-'+variant+'-full.html',html=read(file);
 async function mount(){
  const e=Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],element()]));
  let timer;
  const ctx={document:{body:{dataset:{variant}},getElementById:id=>e[id],createElement:element},URLSearchParams,location:{search:study?'?mode=study':'',pathname:file},setInterval:f=>{timer=f},confirm:()=>true,localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},fetch:async p=>({ok:true,json:async()=>JSON.parse(read(p))})};
  vm.runInNewContext(src,ctx);await new Promise(resolve=>setImmediate(resolve));
  assert.equal(e.start.disabled,false,e.status.textContent);e.start.click();return {e,timer};
 }
 let {e}=await mount();assert.equal(e.count.textContent,'0 / 200 answered');
 e.palette.children[3].click();e.flag.click();e.options.children[2].click();({e}=await mount());
 assert.match(e.position.textContent,/Question 4 /);assert.equal(e.flag.textContent,'Remove review flag');assert.equal(e.count.textContent,'1 / 200 answered');
 const entries=['general-'+(variant==='ta'?'tamil-ccse2-2at':'english-ccse2-2ae'),'gs-ccse2-2at'].map(id=>JSON.parse(read('data/quizzes/pyq-reader-drafts/tnpsc-group-ii-iia-2025-'+id+'-reviewed.json')).tentativeKeyReview.entries);
 const keys=Object.assign({},...entries);
 const excluded=variant==='ta'?[101]:[93,101];
 assert.deepEqual(Object.keys(keys).filter(n=>!keys[n]).map(Number),excluded);
 for(let n=1;n<=200;n++){
  e.palette.children[n-1].click();assert.equal(e.options.children.length,5);assert.equal(e.worked.textContent,'');
  assert.equal(e.palette.children[n-1].textContent.toString().includes('★'),study&&excluded.includes(n));
  e.options.children[letters.indexOf(keys[n]||(n===93?'C':'B'))].click()
 }
 e.submit.click();({e}=await mount());
 const max=study?300:300-1.5*excluded.length;
 assert(e.result.textContent.includes(max.toFixed(1)+' / '+max),e.result.textContent);
 assert.match(e.result.textContent,/25\/25 correct/);console.log(variant,e.result.textContent);
 assert.equal(e.revision.hidden,study);
 if(!study){
  const check=()=>e.revision.children.at(-1);
  const pick=(index)=>e.revision.children.filter(el=>el.className?.startsWith('option'))[index].click();
  assert.equal(check().disabled,true);
  assert(!e.revision.children.some(el=>el.textContent.includes('Revised answer ')));
  if(variant==='en'){pick(2);assert.equal(check().disabled,true)}
  pick(variant==='en'?6:1);
  ({e}=await mount());
  assert.equal(check().disabled,false);check().click();
  ({e}=await mount());
  assert.match(check().textContent,/300\.0 \/ 300/);
  assert(e.result.textContent.includes(max.toFixed(1)+' / '+max));
  assert(e.revision.children.filter(el=>el.className?.startsWith('option')).every(el=>el.disabled));
 }
 let count=0;
 for(let n=1;n<=200;n++){e.palette.children[n-1].click();assert(e.options.children.every(b=>b.disabled));if(e.worked.textContent&&!excluded.includes(n)){assert.match(e.worked.textContent,/[\u0b80-\u0bff]/);count++}}
 assert.equal(count,25);e.solutions.click();assert.match(e.position.textContent,/139/);
 e.reset.click();e.start.click();assert.equal(e.revision.hidden,true);e.submit.click();if(!study)assert(e.revision.children.at(-1).disabled);assert.match(e.result.textContent,/0\.0 \/ /);
 if(!study){
  for(let i=0;i<excluded.length;i++)e.revision.children.filter(el=>el.className?.startsWith('option'))[5*i].click();
  e.revision.children.at(-1).click();
  assert.match(e.revision.children.at(-1).textContent,/0\.0 \/ 300/);
  assert(e.revision.children.filter(el=>el.className?.includes('incorrect')).length===excluded.length);
 }
 e.reset.click();e.start.click();e.options.children[4].click();
 const k='clearexams-group2-2025-'+variant+'-v1'+(study?'-study':'');
 storage.set(k,JSON.stringify({...JSON.parse(storage.get(k)),deadline:1}));({e}=await mount());
 assert.match(e.result.textContent,/1 incorrect/);assert.equal(e.timer.textContent,'Submitted')
}
assert.equal(storage.size,4);
