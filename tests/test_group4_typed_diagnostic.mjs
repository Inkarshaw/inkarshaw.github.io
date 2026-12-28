import fs from 'node:fs';import assert from 'node:assert/strict';import vm from 'node:vm';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const tracker=read('assets/js/group4-typed-diagnostic.js'),player=read('assets/js/tnpsc-g4-typed-review.js');
const html=read('tnpsc-g4-typed-review.html'),landing=read('group4-diagnostic.html');
assert.match(landing,/href="tnpsc-g4-typed-review\.html\?year=2024&amp;diagnostic=group4"/);
assert.ok(html.indexOf('assets/js/group4-typed-diagnostic.js')<html.indexOf('assets/js/tnpsc-g4-typed-review.js'));
const normal='clearexams-tnpsc-g4-2024-typed-review-v1',diagnostic=normal+'-diagnostic';
let now=1700000000000,confirmed=true;class Clock extends Date{static now(){return now}}
const local=new Map(),session=new Map(),events=[];
const store=m=>({getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)});
const initial=JSON.stringify({answers:{1:'E'},current:1});local.set(normal,initial);
local.set('clearexamsGroup4DiagnosticV1',JSON.stringify({first_started_at:now-3600000,attempt_completed:true}));
const legacy=local.get('clearexamsGroup4DiagnosticV1');
class El{
 constructor(tag=''){this.tag=tag;this.children=[];this.hidden=false;this.textContent='';this.style={};this.attributes={};this.checked=false;this.dataset={};this.disabled=false;this.afterElements=[]}
 append(...nodes){this.children.push(...nodes)}replaceChildren(...nodes){this.children=nodes}after(...nodes){this.afterElements.push(...nodes)}
 setAttribute(k,v){this.attributes[k]=v}addEventListener(k,cb){this['on'+k]=cb}scrollIntoView(){}
 click(){this.onclick?.()}change(){this.onchange?.()}
}
async function boot(query,sessionMap=session,bankFails=false,analyticsEnabled=true,drivePlayer=true){
 const nodes=new Map(),get=id=>{if(!nodes.has(id))nodes.set(id,new El());return nodes.get(id)};
 get('results').hidden=true;get('quiz').hidden=true;
 const head=new El('head');head.appendChild=x=>head.append(x);
 const win={scrollTo(){},matchMedia:()=>({matches:false})};
 if(analyticsEnabled)win.gtag=(type,name,params)=>events.push({type,name,params});
 let tick;const context={window:win,document:{head,getElementById:get,createElement:t=>new El(t),createTextNode:t=>Object.assign(new El('text'),{textContent:t})},location:{pathname:'/tnpsc-g4-typed-review.html',search:query},localStorage:store(local),sessionStorage:store(sessionMap),Date:Clock,Math,URLSearchParams,confirm:()=>confirmed,setInterval:fn=>{tick=fn;return 1},fetch:async url=>({ok:!bankFails,status:503,json:async()=>JSON.parse(read(url))})};
 vm.runInNewContext(tracker,context);
 if(drivePlayer){vm.runInNewContext(player,context);await new Promise(r=>setImmediate(r));}
 return {$:get,win,head,tick:()=>tick?.()};
}
const tag='?year=2024&diagnostic=group4';
const count=name=>events.filter(e=>e.name===name).length,start='g4_diagnostic_start',complete='g4_diagnostic_complete',ret='g4_diagnostic_return_7d';
let b=await boot(tag,session,true);assert.equal(b.$('quiz').hidden,true);assert.equal(events.length,0,'failed data load never starts cohort');
b=await boot(tag);assert.equal(b.$('quiz').hidden,false,b.$('loadStatus').textContent);assert.equal(events.length,0,'loading is not a start');
assert.equal(b.$('answered').textContent,'0 / 200 answered');assert.equal(b.$('submit').textContent,'Submit diagnostic');
assert.equal(local.get(normal),initial);b.$('timedMode').click();assert.equal(b.$('timerDisplay').textContent,'3:00:00');assert.equal(count(start),1);
const bank=JSON.parse(read('data/quizzes/tnpsc-g4-2024-typed-review.json')),correct=bank.questions[0].accepted[0];
b.$('options').children['ABCDE'.indexOf(correct)+1].children[0].change();b.$('flagQuestion').click();b.$('next').click();
now+=9000;b=await boot(tag);assert.match(b.$('qMeta').textContent,/question 2 \/ 200/i);assert.equal(b.$('timerDisplay').textContent,'2:59:51');assert.equal(count(start),1,'refresh resumes, no duplicate');
assert.equal(b.$('answered').textContent,'1 / 200 answered');confirmed=false;b.$('submit').click();assert.equal(count(complete),0);confirmed=true;b.$('submit').click();
assert.equal(count(complete),1);assert.equal(b.$('score').textContent,'1 / 200');assert.equal(b.$('submit').textContent,'Review answers');
const event=events.find(e=>e.name===complete).params;assert.deepEqual({...event},{exam_name:'TNPSC Group IV',paper_year:2024,question_count:200,diagnostic_format:'typed_text_practice',transport_type:'beacon',answered_count:1,graded_count:200,correct_count:1,score_percent:1,auto_submit:false,attempt_number:1});
b.$('backToQuiz').click();b.$('options').children[1].children[0].change();b.$('submit').click();assert.equal(count(complete),1,'recomputed practice result does not submit again');
b=await boot(tag);b.$('submit').click();assert.equal(count(complete),1,'saved submitted state prevents double-count after refresh');
b.$('restart').click();assert.equal(count(start),1,'reset alone never starts');assert.equal(local.get(normal),initial);
b.$('options').children[1].children[0].change();assert.equal(count(start),2);assert.equal(events.filter(e=>e.name===start)[1].params.attempt_number,2);
now+=31*60000;const later=new Map();b=await boot(tag,later);assert.equal(count(ret),1);assert.equal(events.find(e=>e.name===ret).params.completed_before_return,true);await boot(tag,later);assert.equal(count(ret),1);
now+=8*86400000;await boot(tag,new Map());assert.equal(count(ret),1,'no late return');
const before=events.length;b=await boot('?year=2024');assert.equal(b.win.ceGroup4TypedDiagnostic,undefined);assert.equal(b.$('answered').textContent,'1 / 200 answered');b.$('timedMode').click();b.$('submit').click();assert.equal(events.length,before);
b=await boot('?year=2025&diagnostic=group4',new Map());assert.equal(b.win.ceGroup4TypedDiagnostic,undefined);
assert.equal(local.get('clearexamsGroup4DiagnosticV1'),legacy,'old PDF cohort untouched');
assert.ok(JSON.parse(local.get(diagnostic)).answers);
local.delete('clearexamsGroup4TypedDiagnosticV1');local.delete(diagnostic);
let beforeReturn=count(ret);
b=await boot(tag,new Map());b.$('options').children[1].children[0].change();
now+=31*60000;b=await boot(tag,new Map());assert.equal(count(ret),beforeReturn+1);assert.equal(events.filter(e=>e.name===ret).at(-1).params.completed_before_return,false,'return before first completion is distinct');
local.delete('clearexamsGroup4TypedDiagnosticV1');local.delete(diagnostic);
b=await boot(tag,new Map(),false,false,false);assert.equal(b.head.children.length,0);b.win.ceGroup4TypedDiagnostic.onReady();assert.equal(b.head.children.length,0);b.win.ceGroup4TypedDiagnostic.start('quiz_first_answer');assert.equal(b.head.children.length,1);
assert.equal(b.win.dataLayer[1][2].send_page_view,false);assert.equal(b.win.dataLayer[2][1],start);assert.equal(b.win.dataLayer[2][2].diagnostic_format,'typed_text_practice');
console.log('PASS typed diagnostic: no ordinary/failed-load event, timer and saved resume, one explicit submission, separate cohort and legacy progress, reset and 7-day return, no generic page view.');
