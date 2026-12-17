'use strict';
const $=id=>document.getElementById(id), params=new URLSearchParams(location.search);
const year=['2010','2015','2020'].includes(params.get('year'))?params.get('year'):'2015';
const only=params.get('set')==='review', edits=studyItems[year], letters=[...'ABCD'];
const path={2010:'2010-open-type-a',2015:'2015-open',2020:'2020-series-c'}[year];
const key='clearexams-si-study-v1-'+year+(only?'-review':'-full');
const url=(y,review)=>'tnusrb-si-study.html?year='+y+(review?'&set=review':'');
const totalEdits=Object.keys(edits).length;
let rows,state;
function prepare(bank){
 if(bank.year!=year||bank.questions.length!==140||totalEdits!==({2010:5,2015:24,2020:11})[year])throw Error('Paper mismatch');
 return bank.questions.map((q,i)=>{
  const n=q.number,e=edits[n];
  if(n!==i+1||!Array.isArray(q.acceptedAnswers)||!!e!==(q.acceptedAnswers.length===0))throw Error('Unexpected grading status at Q'+n);
  const item={...q,editorial:!!e};
  if(e){
   const [a,why,stem,choices]=e;
   item.acceptedAnswers=[a];item.why=why;item.instruction='';item.revised=!!(stem||choices);
   if(stem){item.question=stem;item.questionTamil=''}
   if(choices){item.options=Object.fromEntries(letters.map((l,j)=>[l,choices[j]]));item.optionsTamil=null}
   if(year==='2015'&&n>=99&&n<=104){item.table=true;item.figureAsset=null}
   if(year==='2020'&&n===96){
    item.figureAsset='assets/figures/si-study-96.svg';
    item.figureAlt='A three disjoint circles. B three nested circles. C two separate circles within one larger circle. D two overlapping circles within one larger circle.';
   }
  }
  if(!item.question.trim()||!letters.every(l=>item.options[l]?.trim())||!item.acceptedAnswers.every(a=>letters.includes(a)))throw Error('Incomplete Q'+n);
  return item;
 }).filter(q=>!only||q.editorial);
}
const fresh=()=>({i:0,answers:rows.map(()=>null),flags:rows.map(()=>false),finished:false});
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{$('saveNote').textContent='Device storage unavailable. Keep this page open.'}}
function restore(){
 state=fresh();
 try{
  const a=JSON.parse(localStorage.getItem(key));
  if(a&&Number.isInteger(a.i)&&rows[a.i]&&typeof a.finished==='boolean'&&Array.isArray(a.answers)&&a.answers.length===rows.length&&a.answers.every(v=>v===null||letters.includes(v))&&Array.isArray(a.flags)&&a.flags.length===rows.length&&a.flags.every(v=>typeof v==='boolean'))state=a;
 }catch{}
}
function go(i){if(!rows[i])return;state.i=i;render();$('position').scrollIntoView({block:'center'})}
function render(){
 const {i,answers,flags,finished}=state,q=rows[i],answer=answers[i],count=answers.filter(Boolean).length;
 $('position').textContent='Q'+q.number+' · '+(i+1)+' of '+rows.length;
 $('count').textContent=count+' answered';
 $('progress').max=rows.length;$('progress').value=count;
 $('badge').textContent=q.editorial?(q.revised?'★ Revised study exercise':'★ Editorial solution'):'Provisional key';
 $('context').textContent=[q.editorial&&q.figureAsset?'Use the study drawing below. Any ungraded label refers to the original quiz.':'',q.instruction,q.passage].filter(Boolean).join('\n');
 $('chart').hidden=!q.table;
 $('question').textContent=[q.question,q.questionTamil].filter(Boolean).join('\n');
 $('zoom').hidden=!q.figureAsset;
 if(q.figureAsset){$('zoom').href=q.figureAsset;$('figure').src=q.figureAsset;$('figure').alt=q.figureAlt||'Q'+q.number+' figure'}
 $('options').replaceChildren();
 for(const l of letters){
  const b=document.createElement('button');b.disabled=finished;b.setAttribute('aria-pressed',String(answer===l));
  b.textContent=l+'. '+[q.options[l],q.optionsTamil?.[l]].filter(Boolean).join('\n');
  if(finished)b.className=q.acceptedAnswers.includes(l)?'right':answer===l?'wrong':'';
  b.onclick=()=>{if(!state.finished){answers[i]=l;render()}};$('options').append(b)
 }
 $('feedback').textContent=finished?[(answer?'Your choice '+answer:'Blank')+' · Accepted '+q.acceptedAnswers.join(' / '),q.why].filter(Boolean).join('\n'):'';
 $('score').textContent='';
 if(finished){
  const correct=rows.filter((r,j)=>r.acceptedAnswers.includes(answers[j])),extra=correct.filter(r=>r.editorial).length;
  $('score').textContent='Practice marks '+correct.length/2+' / '+rows.length/2+' · '+correct.length+' correct · '+(count-correct.length)+' wrong · '+(rows.length-count)+' blank'+(only?'':'\nBase quiz '+(correct.length-extra)+'/'+(140-totalEdits)+' correct · Editorial '+extra+'/'+totalEdits+' correct');
 }
 $('prev').disabled=i===0;$('next').disabled=i===rows.length-1;
 $('flag').textContent=flags[i]?'Unflag':'Flag';$('flag').disabled=$('clear').disabled=$('submit').disabled=finished;
 $('palette').replaceChildren();
 rows.forEach((r,j)=>{
  const b=document.createElement('button');b.textContent=r.number+(r.editorial?'*':'');
  b.className=(finished&&answers[j]?(r.acceptedAnswers.includes(answers[j])?'right':'wrong'):answers[j]?'done':'')+(flags[j]?' flag':'');
  if(j===i)b.setAttribute('aria-current','step');b.setAttribute('aria-label','Question '+r.number+(r.editorial?', editorial':'')+(flags[j]?', flagged':'')+(answers[j]?', answered':''));
  b.onclick=()=>go(j);$('palette').append(b);
 });save();
}
$('prev').onclick=()=>go(state.i-1);$('next').onclick=()=>go(state.i+1);
$('flag').onclick=()=>{if(!state.finished){state.flags[state.i]=!state.flags[state.i];render()}};
$('clear').onclick=()=>{if(!state.finished){state.answers[state.i]=null;render()}};
$('submit').onclick=()=>{if(!state.finished&&confirm('Submit and review? '+state.answers.filter(a=>!a).length+' unanswered.')){state.finished=true;go(state.i)}};
$('reset').onclick=()=>{if(confirm('Clear only this study attempt?')){state=fresh();go(0)}};
fetch('data/quizzes/tnusrb-si-'+path+'.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('Paper unavailable');return r.json()}).then(bank=>{
 rows=prepare(bank);restore();
 $('title').textContent='TNUSRB SI '+year+(only?' · Review exercises':' · Full study paper');
 document.title=$('title').textContent+' | ClearExams';
 for(const y of Object.keys(studyItems)){const a=document.createElement('a');a.href=url(y,only);a.textContent=y;if(y===year)a.setAttribute('aria-current','page');$('years').append(a)}
 $('original').href='tnusrb-si-'+year+'-quiz.html';$('switch').href=url(year,!only);
 $('switch').textContent=only?'Full 140-question study paper':'Review only the '+totalEdits+' starred items';
 $('notice').textContent=(only?'':(140-totalEdits)+' provisional quiz items plus ')+totalEdits+' editorial exercises for questions excluded from original scoring. Each mode saves a separate attempt. This is an untimed study score.';
 render();$('app').hidden=false;$('loading').hidden=true;
}).catch(err=>{$('loading').textContent='Unable to load this study set. '+err.message});
