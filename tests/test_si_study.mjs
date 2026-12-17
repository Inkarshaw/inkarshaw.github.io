import vm from 'node:vm';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const src=read('assets/js/si-study-items.js')+'\n'+read('assets/js/si-study.js');
const store=new Map();
function el(){return {children:[],append(v){this.children.push(v)},replaceChildren(){this.children=[]},setAttribute(k,v){this[k]=v},scrollIntoView(){},click(){if(!this.disabled)this.onclick()}}}
for(const [year,n] of [[2010,5],[2015,24],[2020,11]])for(const only of [false,true]){
 const size=only?n:140;
 async function mount(){
  const e=Object.fromEntries([...read('tnusrb-si-study.html').matchAll(/id="([^"]+)"/g)].map(m=>[m[1],el()]));
  const ctx=vm.createContext({location:{search:'?year='+year+(only?'&set=review':'')},URLSearchParams,document:{getElementById:id=>e[id],createElement:el},confirm:()=>true,localStorage:{getItem:k=>store.get(k),setItem:(k,s)=>store.set(k,s)},fetch:async path=>({ok:true,json:async()=>JSON.parse(read(path))})});
  await vm.runInContext(src,ctx);assert.equal(e.app.hidden,false,e.loading.textContent);
  return [e,vm.runInContext('rows',ctx)]
 }
 let [e,rows]=await mount();assert.equal(rows.length,size);assert.equal(rows.filter(r=>r.editorial).length,n);
 assert.equal(e.count.textContent,'0 answered');e.submit.click();assert.ok(e.score.textContent.includes(size+' blank'));e.reset.click();
 for(const [i,r] of rows.entries()){
  e.palette.children[i].click();assert.equal(e.options.children.length,4);
  if(r.editorial){assert(r.why.length>10);assert.equal(new Set(Object.values(r.options)).size,4)}
  if(i===1){e.flag.click();[e]=await mount();assert.equal(e.flag.textContent,'Unflag');assert.equal(e.count.textContent,'1 answered')}
  e.options.children['ABCD'.indexOf(r.acceptedAnswers.at(-1))].click();
 }
 e.submit.click();[e]=await mount();console.log(year,e.score.textContent);assert.ok(e.score.textContent.includes(size+' correct'));assert(e.options.children.every(b=>b.disabled));e.reset.click();
 for(const [i,r] of rows.entries()){e.palette.children[i].click();e.options.children[[...'ABCD'].findIndex(l=>!r.acceptedAnswers.includes(l))].click()}
 e.submit.click();assert.ok(e.score.textContent.includes(size+' wrong'));
}
assert.equal(store.size,6);
