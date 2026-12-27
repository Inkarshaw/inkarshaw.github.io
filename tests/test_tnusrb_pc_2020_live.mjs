// Execute the actual quiz browser script against the full source bank and a minimal DOM.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../assets/js/tnusrb-pc-quiz.js',import.meta.url),'utf8');
const bank=JSON.parse(fs.readFileSync(new URL('../data/quizzes/tnusrb-pc-2020.json',import.meta.url)));
class Element{
 constructor(){this.children=[];this.handlers={};this.attrs={};this.style={};this.hidden=false;this.disabled=false;this.value='';this.textContent='';}
 append(...children){this.children.push(...children);}
 replaceChildren(...children){this.children=children;}
 setAttribute(k,v){this.attrs[k]=v;}
 addEventListener(k,v){this.handlers[k]=v;}
 click(){if(!this.disabled)this.handlers.click?.();}
 get text(){return this.textContent+this.children.map(x=>x.text).join('');}
}
const values=new Map(),key='clearexams:tnusrb-pc-pyq:v1:2020';
let now=100000, timer;
async function boot(){
 const nodes={};const get=id=>(nodes[id]??=new Element());
 const clock={now:()=>now};const localStorage={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)};
 vm.runInNewContext(source,{document:{getElementById:get,createElement:()=>new Element(),querySelectorAll:()=>[]},location:{search:'?year=2020'},URLSearchParams,Date:clock,localStorage,window:{confirm:()=>true},fetch:async()=>({ok:true,json:async()=>bank}),setInterval:cb=>{timer=cb}});
 await new Promise(r=>setImmediate(r));
 assert.match(get('loadStatus').textContent,/80 source-numbered questions loaded/);
 return get;
}
let $=await boot();
assert.match($('meta').text,/76 provisionally scorable/);
$('mode').value='exam';$('start').click();
assert.equal($('timer').textContent,'80:00');assert.equal($('check').hidden,true);
$('options').children[2].click();$('flag').click();$('next').click();
now+=9000;$=await boot();
assert.equal($('position').textContent,'Question 2 of 80');
assert.match($('status').textContent,/1 answered · 1 flagged/);
assert.equal($('timer').textContent,'79:51');
$('options').children[0].click();$('palette').children[34].click();$('options').children[2].click();$('palette').children[38].click();$('options').children[0].click();
$('palette').children[4].click();$('options').children[0].click();
assert.equal($('questionSource').children.at(-1).href.split('#page=')[1],'2');
$('palette').children[3].click();$('options').children[0].click();
$('finish').click();
assert.equal($('score').textContent,'4 / 76');
assert.match($('keyComparison').textContent,/5 \/ 78/);
assert.match($('scoreDetails').textContent,/4 ungraded/);
assert.match($('resultList').children[4].text,/Vanitha/);
assert.match($('resultList').children[4].text,/Published mirror token: A/);
$('newAttempt').click();
$('mode').value='exam';$('start').click();now+=4800001;timer();
assert.equal($('score').textContent,'0 / 76');
assert.equal($('reviewPaper').disabled,true);
$=await boot();assert.equal($('result').hidden,false);
$('newAttempt').click();assert.equal($('setup').hidden,false);
console.log('PASS 2020 actual browser-script logic: timer, resume, flags, sources, 4/76 and 5/78, timeout and reset.');
