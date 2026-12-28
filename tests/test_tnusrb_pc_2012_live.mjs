import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../assets/js/tnusrb-pc-2012-quiz.js',import.meta.url),'utf8');
const bank=JSON.parse(fs.readFileSync(new URL('../data/quizzes/tnusrb-pc-2012-series-d.json',import.meta.url)));
class Element{
 constructor(tag=''){this.tag=tag;this.children=[];this.attrs={};this.hidden=true;this.disabled=false;this.value='';this.textContent='';this.classList={add(){}}}
 append(...children){this.children.push(...children)}
 replaceChildren(...children){this.children=children}
 setAttribute(k,v){this.attrs[k]=v}
 click(){if(!this.disabled)this.onclick?.()}
 get text(){return String(this.textContent)+this.children.map(x=>x.text).join('')}
}
const values=new Map(),key='clearexams:tnusrb-pc-2012:D:v1:full';let now=100000,timer;
async function boot(){
 const nodes={},get=id=>(nodes[id]??=new Element());
 vm.runInNewContext(source,{document:{getElementById:get,createElement:t=>new Element(t),createElementNS:(ns,t)=>new Element(t)},Date:{now:()=>now},
 localStorage:{getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)},window:{confirm:()=>true},fetch:async()=>({ok:true,json:async()=>bank}),setInterval:cb=>{timer=cb;return 1},clearInterval:()=>{}});
 await new Promise(r=>setImmediate(r));assert.match(get('load').textContent,/80 typed positions/);return get;
}

let $=await boot();$('sectionMode').value='full';$('start').click();assert.equal($('timer').textContent,'80:00');
$('options').children[1].click();$('flag').click();$('next').click();now+=9000;
$=await boot();$('sectionMode').value='full';$('start').click();assert.equal($('position').textContent,'Question 2 · 2/80');assert.equal($('timer').textContent,'79:51');assert.match($('status').textContent,/1 answered · 1 flagged/);
for(const [n,choice] of [[40,1],[55,2],[61,3],[62,2],[71,1]]){$('palette').children[n-1].click();$('options').children[choice].click()}
$('finish').click();assert.match($('scores').text,/1 \/ 49/);assert.match($('scores').text,/2 \/ 21/);
assert.match($('keyComparison').textContent,/3 \/ 70/);assert.match($('keyComparison').textContent,/4 \/ 76/);
assert.match($('review').children[70].text,/no relationship clues/);assert.match($('review').children[79].text,/no information/);
const q62=$('review').children[61];const optionC=q62.children.find(e=>e.textContent.startsWith('C.'));assert.ok(optionC.children.some(e=>e.children.some(c=>c.tag==='rect'&&c.attrs.fill==='currentColor')));
$('new').click();$('sectionMode').value='full';$('start').click();now+=4800001;timer();assert.equal($('result').hidden,false);assert.match($('resultNote').textContent,/Time expired/);
$('new').click();$('sectionMode').value='psychology';$('start').click();assert.equal($('timer').textContent,'30:00');assert.match($('position').textContent,/Question 51/);assert.match($('status').textContent,/0 answered/);
$('finish').click();assert.match($('keyComparison').textContent,/0 \/ 26/);
console.log('PASS 2012 DOM simulation: 3/70, 4/76 comparison, restored diagram, timer, resume and section isolation.');
