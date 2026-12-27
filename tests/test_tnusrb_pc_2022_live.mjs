// Execute the actual quiz browser script against the full source bank and a minimal DOM.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../assets/js/tnusrb-pc-quiz.js',import.meta.url),'utf8');
const bank=JSON.parse(fs.readFileSync(new URL('../data/quizzes/tnusrb-pc-2022.json',import.meta.url)));
class Element{
 constructor(){this.children=[];this.handlers={};this.attrs={};this.style={};this.hidden=false;this.disabled=false;this.value='';this.textContent='';}
 append(...children){this.children.push(...children);}
 replaceChildren(...children){this.children=children;}
 setAttribute(k,v){this.attrs[k]=v;}
 addEventListener(k,v){this.handlers[k]=v;}
 click(){if(!this.disabled)this.handlers.click?.();}
 get text(){return this.textContent+this.children.map(x=>x.text).join('');}
}
const values=new Map(),key='clearexams:tnusrb-pc-pyq:v1:2022';
let now=100000, timer;
async function boot(){
 const nodes={};const get=id=>(nodes[id]??=new Element());
 const clock={now:()=>now};const localStorage={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)};
 vm.runInNewContext(source,{document:{getElementById:get,createElement:()=>new Element(),querySelectorAll:()=>[]},location:{search:'?year=2022'},URLSearchParams,Date:clock,localStorage,window:{confirm:()=>true},fetch:async()=>({ok:true,json:async()=>bank}),setInterval:cb=>{timer=cb}});
 await new Promise(r=>setImmediate(r));
 assert.match(get('loadStatus').textContent,/150 source-numbered questions loaded/);
 return get;
}

let $=await boot();
assert.match($('meta').text,/148 provisionally scorable/);
$('mode').value='exam';$('start').click();
assert.equal($('timer').textContent,'160:00');assert.equal($('check').hidden,true);
$('options').children[0].click();$('flag').click();$('next').click();
now+=9000;$=await boot();
assert.equal($('position').textContent,'Question 2 of 150');
assert.match($('status').textContent,/1 answered · 1 flagged/);
assert.equal($('timer').textContent,'159:51');
$('palette').children[47].click();$('options').children[2].click(); // Q48 C is valid alternate
assert.equal($('questionSource').children.at(-1).href.split('#page=')[1],'11');
$('palette').children[107].click();$('options').children[1].click(); // Q108 B valid alternate
$('palette').children[16].click();$('options').children[0].click(); // ALL, no ordinary mark
$('finish').click();
assert.equal($('score').textContent,'3 / 148');
assert.match($('keyComparison').text,/Main written paper: 2 \/ 68/);
assert.match($('keyComparison').text,/Tamil eligibility: 1 \/ 80/);
assert.match($('keyComparison').text,/3 \/ 70 if an A–D selection/);
assert.match($('keyComparison').text,/32-mark threshold not reached/);
assert.match($('keyComparison').text,/below the 25-mark minimum/);
function setScores(main,tamil){
 const mainRows=bank.questions.filter(q=>q.number<=70&&q.scoringStatus==='provisional_key').slice(0,main);
 const tamilRows=bank.questions.filter(q=>q.number>70).slice(0,tamil);
 values.set(key,JSON.stringify({answers:Object.fromEntries([...mainRows,...tamilRows].map(q=>[q.number,q.acceptedAnswers.at(-1)])),mode:'exam',finished:true}));
}
setScores(23,31);$=await boot();assert.match($('keyComparison').text,/depends on ALL credit/);assert.match($('keyComparison').text,/32-mark threshold not reached/);
setScores(25,32);$=await boot();assert.match($('keyComparison').text,/ordinary marks reach the 25-mark minimum/);assert.match($('keyComparison').text,/32-mark threshold reached/);
setScores(68,80);$=await boot();assert.equal($('score').textContent,'148 / 148');assert.match($('keyComparison').text,/Main written paper: 68 \/ 68/);assert.match($('keyComparison').text,/Tamil eligibility: 80 \/ 80/);
$('newAttempt').click();$('mode').value='exam';$('start').click();now+=9600001;timer();
assert.equal($('score').textContent,'0 / 148');assert.equal($('reviewPaper').disabled,true);
$=await boot();assert.equal($('result').hidden,false);$('newAttempt').click();assert.equal($('setup').hidden,false);
console.log('PASS 2022 browser-script logic: all 150 positions, two alternate keys, separate 68/80 section scores, 31/32 and 23/25 thresholds, 160-minute timer, resume, sources and reset.');
