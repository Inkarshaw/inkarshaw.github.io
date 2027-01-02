// Node only. Run the production quiz and catalogue scripts against their actual JSON.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const bank=name=>JSON.parse(read('data/quizzes/'+name+'.json'));
const tamil='tnusrb-si-2025-tamil-c',pc='tnusrb-pc-2008-gk-study';
const checker='tnusrb-si-2025-tamil-check.html';
const mainChecker='tnusrb-si-2025-response-checker.html';
const app=read('assets/js/tnusrb-si-2025-answer-check.js');
const data=bank(tamil),catalog=bank('pyq-booklets').entries;
const links=[...read('tnusrb/previous_year_questions.html').matchAll(/class="paper" href="\.\.\/([^"]+)"/g)].map(m=>m[1]);
const inline=f=>read(f).split('<script>').at(-1).split('</script>')[0];
assert.equal(links.length,24);
assert.equal(new Set(links).size,24);
for(const link of links)assert.ok(read(link.split('?')[0]).length);
const missing=[...Array.from({length:15},(_,i)=>i+31),...Array.from({length:15},(_,i)=>i+74)];
assert.deepEqual(data.questions.map(q=>q.number),Array.from({length:100},(_,i)=>i+1).filter(n=>!missing.includes(n)));
assert.equal(data.keyAudit.matchedCells,400);
assert.deepEqual(data.missingNumbers,missing);
assert.equal(data.questions.filter(q=>q.bookletStem).length,55);
assert.equal(data.questions[14].number,15);
assert.equal(data.questions[14].options[data.keys.C[14]],'பரஞ்சோதி முனிவர்');
for(const series of 'ABCD')assert.match(data.keys[series],/^[ABCD]{100}$/);
class Element{
 constructor(tag,value=''){
  this.tag=tag;this.value=value;this.children=[];this.style={};this.attributes={};
  this.classList={toggle:(name,on)=>this.setAttribute(name,on)};
 }
 setAttribute(k,v){this.attributes[k]=v}
 addEventListener(name,fn){this['on'+name]=fn}
 click(){if(!this.disabled)this.onclick()}
 append(...items){this.children.push(...items)}
 appendChild(item){this.append(item);return item}
 add(item){this.append(item)}
 get options(){return this.children}
 get childElementCount(){return this.children.length}
 replaceChildren(...list){this.children=list}
 querySelectorAll(t){return this.children.flatMap(c=>typeof c==='string'?[]:[...(c.tag===t?[c]:[]),...c.querySelectorAll(t)])}
 focus(){this.focused=true}
 scrollIntoView(){}
 getBoundingClientRect(){return {top:0}}
}
function setup(search='',store=new Map()){
 const ids=new Map();
 function $(id){
  if(!ids.has(id))ids.set(id,new Element(id,['yearFilter','examFilter','coverageFilter'].includes(id)?'all':''));
  return ids.get(id);
 }
 const ctx={document:{getElementById:$,createElement:tag=>new Element(tag),querySelectorAll:()=>[]},
  localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},
  location:{href:'https://clearexams.ink/'+search,search},history:{replaceState(){}},URL,URLSearchParams,
  fetch:async url=>({ok:true,json:async()=>JSON.parse(read(url))}),
  Option:class extends Element{constructor(label,v){super('option',v);this.textContent=label}},
  matchMedia:()=>({matches:true}),confirm:()=>true,console,setInterval:cb=>{ctx.tick=cb}};
 ctx.window=ctx;vm.createContext(ctx);
 return {$,store,run:code=>vm.runInContext(code,ctx),tick:()=>ctx.tick()};
}
async function quiz(id,store){
 const ctx=setup('?paper='+id,store);
 ctx.run(read('assets/js/tnusrb-result-comparison.js'));
 await ctx.run(read('assets/js/pyq-booklet.js'));
 const {$}=ctx;
 assert.equal($('app').hidden,false,id+' · '+$('info').textContent);
 assert.equal($('question').querySelectorAll('button').length,4);
 assert.equal($('frame').hidden,true);
 return ctx;
}
async function practice(id,n){
 const r=catalog.find(q=>q.id===id),items=bank(id).questions;
 assert.equal(r.partial,true);
 assert.equal(r.scorable,n);
 assert.equal(items.length,n);
 let {$,store}=await quiz(id);
 const choose=l=>$('question').querySelectorAll('button').find(b=>b.value===l).click();
 $('timerToggle').click();$('flag').click();choose(r.key[0]);$('next').click();
 const before=JSON.parse([...store.values()][0]);
 assert.ok(before.deadline>Date.now());
 ({$}=await quiz(id,store));
 assert.equal($('number').textContent,'Question 2');
 assert.equal(JSON.parse([...store.values()][0]).deadline,before.deadline);
 $('prev').click();assert.equal($('flag').textContent,'Unmark');
 assert.equal($('status').textContent,'1 / '+n+' answered');
 for(const [i,q] of items.entries()){
  assert.equal($('number').textContent,'Question '+q.number);
  assert.equal(q.answer,r.key[i]);
  if(id===tamil)assert.equal(q.answer,data.keys.C[q.number-1]);
  assert.ok(q.explanation.length>6);
  assert.equal(new Set(Object.values(q.options)).size,4);
  if(i>0)choose(q.answer);
  if(i<n-1)$('next').click();
 }
 $('finish').click();
 assert.match($('summary').textContent,new RegExp(n+' / '+n+' · 0 wrong · 0 blank'));
 ({$}=await quiz(id,store));
 for(const [i,q] of items.entries()){
  $('numbers').children[i].click();
  assert.equal($('feedback').children.at(-1).textContent,q.explanation);
  if(id===tamil){
   const panel=$('feedback').children.at(-2);
   assert.equal(panel.tag,'details');
   assert.ok(panel.children[0].textContent.includes('வினா '+q.number+' ·'));
   if(q.bookletStem)assert.equal(panel.children[1].textContent,q.bookletStem);
   else assert.match(panel.children[1].textContent,/பயிற்சி/);
  }
  const marked=$('question').querySelectorAll('button').filter(b=>b.attributes['key-match']);
  assert.equal(marked.length,1);assert.equal(marked[0].value,q.answer);assert.ok(marked[0].disabled);
 }
 ({$}=await quiz(id));choose(r.key[0]==='A'?'B':'A');$('finish').click();
 assert.match($('summary').textContent,new RegExp('0 / '+n+' · 1 wrong · '+(n-1)+' blank'));
}
async function openCheck(file,store,corrupt=false){
 const ctx=setup('',store),html=read(file);
 const exam=html.match(/data-exam="(main|tet)"/)[1];
 assert.ok(html.includes('assets/js/tnusrb-si-2025-answer-check.js'));
 assert.ok(html.includes(mainChecker)&&html.includes(checker));
 for(const match of app.matchAll(/\$\('([a-zA-Z]+)'\)/g))assert.ok(html.includes('id="'+match[1]+'"'),match[1]);
 ctx.run("document.body={dataset:{exam:'"+exam+"'}}");
 if(corrupt)ctx.run("const get=fetch;fetch=async url=>{const d=await (await get(url)).json();d.keyRows[0].revisedFinal.A='D';return {ok:true,json:()=>d}}");
 await ctx.run(app);return ctx.$;
}
async function mainCompare(){
 const store=new Map(),paper=bank('tnusrb-si-2025-series-b-revised');
 const invalid=await openCheck(mainChecker,store,true);
 assert.match(invalid('loading').textContent,/could not be verified/);
 for(const series of 'ABCD'){
  let $=await openCheck(mainChecker,store);
  $('series').value=series;$('series').onchange();
  assert.equal($('status').textContent,'0 / 140 entered');
  const key=paper.keyRows.map(row=>row.revisedFinal[series]);
  const ans=key.map(a=>a.length>1?series:a);
  const revised=paper.keyRows.findIndex(r=>r.revisedFinal[series]!==r.earlierFinal[series]);
  const free=key.indexOf('A/B/C/D');
  assert.equal(key.filter(a=>a==='A/B/C/D').length,7);
  $('input').value=ans.join(' ').toLowerCase();$('apply').click();
  assert.equal($('status').textContent,'140 / 140 entered');
  for(const bad of ['A'.repeat(139),'A'.repeat(141),'A'.repeat(139)+'E','-'.repeat(140)]){
   $('input').value=bad;$('apply').click();assert.match($('notice').textContent,/unchanged/);
  }
  $('compare').click();assert.match($('score').textContent,/70.0\/70 marks · 140 matched/);
  assert.match($('detail').textContent,/40\/40 · Psychology 30\/30/);
  assert.ok($('detail').textContent.includes('Revised Q'+(revised+1)));
  assert.match($('detail').textContent,/\+0.5 marks/);
  $('compare').click();
  ans[free]='-';ans[revised]='A';$('input').value=ans.join('');$('apply').click();
  $('firstBlank').click();assert.equal($('range').value,String(Math.floor(free/10)));
  $('compare').click();$=await openCheck(mainChecker,store);
  assert.equal($('series').value,series);
  assert.match($('score').textContent,/69.0\/70 marks · 138 matched · 1 wrong · 1 blank/);
  assert.match($('detail').textContent,/6 of 7/);assert.match($('detail').textContent,/−0.5 marks/);
  for(let i=0;i<140;i+=10){
   $('range').value=String(i/10);$('range').onchange();
   for(let j=0;j<10;j++){
    const feedback=$('rows').children[j].children.at(-1);
    assert.equal(feedback.className,i+j===revised?'wrong':i+j===free?'blank':'right');
    assert.ok(feedback.textContent.includes(key[i+j].length>1?'Any A–D accepted':'Key '+key[i+j]));
   }
  }
 }
 const other=await openCheck(checker,store);
 other('series').value='C';other('series').onchange();
 assert.equal(other('status').textContent,'0 / 100 entered');
 other('input').value=data.keys.C;other('apply').click();other('compare').click();
 assert.match(other('score').textContent,/100\/100 marks/);
}
async function compare(){
 const store=new Map();
 async function open(){
  return openCheck(checker,store);
 }
 let $=await open();
 function select(series){$('series').value=series;$('series').onchange()}
 select('A');$('rows').children[0].children[1].click();$('compare').click();
 assert.match($('score').textContent,/Partial entry/);
 select('B');assert.equal($('status').textContent,'0 / 100 entered');
 select('A');assert.equal($('status').textContent,'1 / 100 entered');
 $('reset').click();assert.equal($('status').textContent,'0 / 100 entered');
 for(const series of 'ABCD'){
  select(series);
  for(let i=0;i<100;i++){
   if(i&&i%10===0)$('next').click();
   const b=$('rows').children[i%10].children.find(x=>x.textContent===data.keys[series][i]);
   assert.equal(b.attributes['aria-label'],'Q'+(i+1)+' '+data.keys[series][i]);b.click();
  }
  $('compare').click();$=await open();
  assert.equal($('series').value,series);assert.equal($('range').value,'9');
  assert.match($('score').textContent,/100\/100 marks · 0 wrong · 0 blank/);
 }
}
async function historical(){
 const script=read('assets/js/tnusrb-result-comparison.js');
 const ctx=setup();ctx.run(script);
 const {prepare}=ctx.run('window.tnusrbResults');
 const names=['tnusrb-si-2010-open-a-typed','tnusrb-si-2020-open-c-typed','tnusrb-si-2022-open-a-typed',
  'tnusrb-si-2022-dept-police-a-typed','tnusrb-si-2023-dept-fire-a-typed','tnusrb-si-2023-dept-police-a-typed',
  'tnusrb-si-2023-series-b-final-key-practice'];
 let checked=0,excluded=0;
 for(const id of names){
  const d=bank(id),compare=prepare(d);
  assert.ok(compare,id);
  const n=d.questions.length;
  const correct=d.questions.map(q=>q.publishedFinalKey==='All Correct'?'D':q.publishedFinalKey[0]);
  const before=JSON.stringify(correct);
  const result=compare(correct);
  checked+=n;excluded+=result.review.length;
  assert.equal(JSON.stringify(correct),before);
  assert.equal(result.first,n);
  assert.equal(result.extra,n-result.graded);
  assert.equal(result.second,result.police?167:n);
  assert.equal(compare(Array(n).fill(null)).first,0);
  assert.equal(compare(correct.slice(0,-1)),null);
  assert.equal(compare([...correct.slice(1),'X']),null);
  for(const letter of 'ABCD'){
   const hits=compare(Array(n).fill(letter));
   assert.equal(hits.first,d.questions.filter(q=>['ALL','All Correct'].includes(q.publishedFinalKey)||q.publishedFinalKey.split('/').includes(letter)).length);
  }
  const bad=structuredClone(d);bad.questions[1].publishedFinalKey='invalid';
  assert.equal(prepare(bad),null);
  if(id.includes('series-b-final')){
   const sheet=setup(),{$}=sheet;
   sheet.run(script);await sheet.run(inline('tnusrb-si-2023-quiz.html'));
   await new Promise(resolve=>setImmediate(resolve));
   assert.equal($('historicalKey').childElementCount,0);
   $('submit').click();
   assert.match($('historicalKey').children[0].textContent,/0.0 \/ 70/);
   assert.equal($('historicalKey').querySelectorAll('li').length,4);
   $('reset').click();
   assert.equal($('historicalKey').childElementCount,0);
  }else{
   const {$,store}=await quiz(id);
   assert.equal($('historicalKey').childElementCount,0);
   $('question').querySelectorAll('button').find(b=>b.value===correct[0]).click();
   $('finish').click();
   assert.match($('historicalKey').children[0].textContent,/0.5 \//);
   assert.equal($('historicalKey').querySelectorAll('li').length,n-result.graded);
   assert.ok($('summary').textContent.includes(result.graded+' graded'));
   assert.match($('historicalKey').children[1].textContent,/· 1 match(?: in booklet)? ·/);
   const restored=await quiz(id,store);
   assert.equal(restored.$('historicalKey').children[0].textContent,$('historicalKey').children[0].textContent);
  }
 }
 assert.equal(checked,1070);assert.equal(excluded,61);
 const id15='tnusrb-si-2015-open-a-typed',source=bank(id15),secondary=prepare(source);
 const sheet15=source.questions.map(q=>q.publishedSecondaryKey);
 const all=secondary(sheet15);
 assert.equal(all.matched,139);assert.equal(all.extra,15);assert.equal(all.blanks,0);
 assert.equal(secondary(Array(140).fill(null)).blanks,139);
 assert.equal(secondary(sheet15.slice(1)),null);
 sheet15[29]='A';assert.equal(secondary(sheet15).matched,139);
 source.questions[29].publishedSecondaryKey='D';assert.equal(prepare(source),null);
 const session=await quiz(id15),view=session.$;
 assert.equal(view('historicalKey').childElementCount,0);
 view('question').querySelectorAll('button').find(b=>b.value==='C').click();
 view('finish').click();
 assert.match(view('summary').textContent,/125 graded/);
 assert.match(view('historicalKey').children[0].textContent,/1 \/ 139 matches/);
 const lines=view('historicalKey').querySelectorAll('li').map(el=>el.textContent);
 assert.ok(lines.some(line=>line.includes('Q30 · Blank · Practice D · Secondary unavailable')));
 assert.ok(lines.some(line=>line.includes('Q40 · Blank · Practice excluded · Secondary A')));
 assert.ok(lines.some(line=>line.includes('Q8 · Blank · Practice C · Secondary D')));
 const resumed=await quiz(id15,session.store);
 assert.equal(resumed.$('historicalKey').querySelectorAll('li').length,lines.length);
 console.log('PASS 2015 secondary table · 139 letters · '+lines.length+' differences and exclusions');
 console.log('PASS Historical comparisons · 7 papers · '+checked+' responses · '+excluded+' exclusions kept separate.');
}
async function navigation(){
 for(const hub of [true,false]){
  const {$,run}=setup('?exam=TNUSRB');
  run(read('assets/js/pyq-paper-cards.js'));
  await run(hub?inline('pyq-hub.html'):read('assets/js/typed-pyq-catalog.js'));
  await new Promise(resolve=>setImmediate(resolve));
  if(hub)$('showMorePapers').click();
  const parent=$(hub?'pyqItems':'cards');
  const targets=parent.querySelectorAll('a').map(a=>a.href);
  assert.ok(targets.includes(mainChecker));
  assert.ok(targets.includes(checker),$('showing').textContent||$('catalogStats').textContent);
  assert.deepEqual(links.filter(url=>!targets.includes(url)),[],hub?'Missing hub links':'Missing library links');
  const saved='pyq-booklet.html?paper=tnusrb-si-2020-open-c-typed';
  assert.equal(targets.filter(h=>h===saved).length,hub?2:1);
  if(!hub){
   assert.equal(parent.querySelectorAll('a').filter(a=>a.className==='play').length,24);
   assert.equal(parent.childElementCount,25); // Include the separate 2008 source-only record.
   $('yearFilter').value='2019';$('yearFilter').onchange();
   assert.equal(parent.childElementCount,2);assert.ok(parent.querySelectorAll('a').some(a=>a.href===saved));
   $('yearFilter').value='all';$('coverageFilter').value='partial';$('coverageFilter').onchange();
   assert.equal(parent.childElementCount,2);
  }
 }
}
(async()=>{
 for(const row of catalog.filter(r=>r.exam==='TNUSRB'&&r.questionText))await quiz(row.id);
 await practice(tamil,70);await practice(pc,50);await compare();await mainCompare();await historical();await navigation();
 console.log('PASS TNUSRB · 24 quiz links, 120 graded explanations, timer, resume, review, aliases and 960 series answers.');
})().catch(e=>{console.error(e);process.exitCode=1});
