import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../assets/js/tnusrb-pc-2023-quiz.js',import.meta.url),'utf8');
const bank=JSON.parse(fs.readFileSync(new URL('../data/quizzes/tnusrb-pc-2023-series-a.json',import.meta.url)));
class Element{
 constructor(tag=''){this.tag=tag;this.children=[];this.attrs={};this.hidden=true;this.disabled=false;this.value='';this.textContent='';this.classList={add(){}}}
 append(...children){this.children.push(...children)}
 replaceChildren(...children){this.children=children}
 setAttribute(k,v){this.attrs[k]=v}
 click(){if(!this.disabled)this.onclick?.()}
 get text(){return String(this.textContent)+this.children.map(x=>x.text).join('')}
}
const values=new Map(),key='clearexams:tnusrb-pc-2023:A:v1:full';let now=100000,timer;
async function boot(){
 const nodes={},get=id=>(nodes[id]??=new Element());
 vm.runInNewContext(source,{document:{getElementById:get,createElement:t=>new Element(t),createElementNS:(ns,t)=>new Element(t)},Date:{now:()=>now},
 localStorage:{getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)},window:{confirm:()=>true},fetch:async()=>({ok:true,json:async()=>bank}),setInterval:cb=>{timer=cb;return 1},clearInterval:()=>{}});
 await new Promise(r=>setImmediate(r));assert.match(get('load').textContent,/150 typed positions/);return get;
}
let $=await boot();$('sectionMode').value='full';$('start').click();assert.equal($('timer').textContent,'160:00');
$('options').children[0].click();$('flag').click();$('next').click();now+=9000;
$=await boot();$('sectionMode').value='full';$('start').click();assert.equal($('position').textContent,'Question 2 · 2/150');assert.equal($('timer').textContent,'159:51');assert.match($('status').textContent,/1 answered · 1 flagged/);
for(const [n,choice] of [[29,2],[57,3],[62,1],[67,0],[71,2]]){$('palette').children[n-1].click();$('options').children[choice].click()}
$('finish').click();assert.match($('scores').text,/2 \/ 67/);assert.match($('scores').text,/1 \/ 80/);
assert.match($('keyComparison').text,/5 \/ 149/);assert.match($('keyComparison').text,/5 \/ 70/);assert.match($('keyComparison').text,/32-mark threshold not reached/);
const q63=$('review').children[62];assert.equal(q63.children.filter(e=>e.children.some(c=>c.tag==='svg')).length,4);
assert.match($('review').children[56].text,/unstated relationship/);assert.match($('review').children[66].text,/invalid inference/);
$('new').click();assert.equal($('setup').hidden,false);$('sectionMode').value='full';$('start').click();now+=9600001;timer();assert.equal($('result').hidden,false);
assert.match($('resultNote').textContent,/Time expired/);$('new').click();$('sectionMode').value='tamil';$('start').click();assert.equal($('timer').textContent,'80:00');assert.match($('position').textContent,/Question 71/);
$('finish').click();assert.match($('keyComparison').text,/Main written paper not assessed/);
console.log('PASS 2023 DOM simulation: full and Tamil sessions, alternative and disputed keys, 5/149, 5/70, figure review, save/resume, timeout and section isolation.');
