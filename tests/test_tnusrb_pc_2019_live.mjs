// Execute the actual quiz browser script against the full source bank and a minimal DOM.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../assets/js/tnusrb-pc-quiz.js',import.meta.url),'utf8');
const bank=JSON.parse(fs.readFileSync(new URL('../data/quizzes/tnusrb-pc-2019.json',import.meta.url)));
class Element{
 constructor(){this.children=[];this.handlers={};this.attrs={};this.style={};this.hidden=false;this.disabled=false;this.value='';this.textContent='';}
 append(...children){this.children.push(...children);}
 replaceChildren(...children){this.children=children;}
 setAttribute(k,v){this.attrs[k]=v;}
 addEventListener(k,v){this.handlers[k]=v;}
 click(){if(!this.disabled)this.handlers.click?.();}
 get text(){return this.textContent+this.children.map(x=>x.text).join('');}
}
const values=new Map(),key='clearexams:tnusrb-pc-pyq:v1:2019';
let now=100000, timer;
async function boot(){
 const nodes={};const get=id=>(nodes[id]??=new Element());
 const clock={now:()=>now};const localStorage={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)};
 vm.runInNewContext(source,{document:{getElementById:get,createElement:()=>new Element(),querySelectorAll:()=>[]},location:{search:'?year=2019'},URLSearchParams,Date:clock,localStorage,window:{confirm:()=>true},fetch:async()=>({ok:true,json:async()=>bank}),setInterval:cb=>{timer=cb}});
 await new Promise(r=>setImmediate(r));
 assert.match(get('loadStatus').textContent,/80 source-numbered questions loaded/);
 return get;
}
let $=await boot();
assert.match($('meta').text,/65 provisionally scorable/);
$('mode').value='exam';$('start').click();
assert.equal($('timer').textContent,'80:00');assert.equal($('check').hidden,true);
$('options').children[1].click();$('flag').click();$('next').click();
now+=9000;$=await boot();
assert.equal($('position').textContent,'Question 2 of 80');
assert.match($('status').textContent,/1 answered · 1 flagged/);
assert.equal($('timer').textContent,'79:51');
$('options').children[2].click();$('next').click();$('options').children[1].click();
$('palette').children[53].click();$('options').children[1].click();
assert.equal($('questionSource').children.at(-1).href.split('#page=')[1],'7');
$('palette').children[13].click();$('options').children[0].click();
$('finish').click();
assert.equal($('score').textContent,'3 / 65');
assert.match($('keyComparison').textContent,/4 \/ 73/);
assert.match($('scoreDetails').textContent,/15 ungraded/);
assert.match($('resultList').children[53].text,/50,000/);
assert.match($('resultList').children[53].text,/Published mirror token: B/);
$('newAttempt').click();
$('mode').value='exam';$('start').click();now+=4800001;timer();
assert.equal($('score').textContent,'0 / 65');
assert.equal($('reviewPaper').disabled,true);
$=await boot();assert.equal($('result').hidden,false);
$('newAttempt').click();assert.equal($('setup').hidden,false);
console.log('PASS 2019 actual browser-script logic: timer, resume, flags, sources, 3/65 and 4/73, timeout and reset.');
