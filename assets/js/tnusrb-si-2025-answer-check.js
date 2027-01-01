// Answer-sheet comparisons only. Neither the graded practice keys nor attempts are modified.
(async()=>{
'use strict';
const $=id=>document.getElementById(id), letters=[...'ABCD'];
const exam=document.body.dataset.exam;
const main=exam==='main', n=main?140:100, width=10;
const prefix='ce:tnusrb-si-2025:'+exam+':v1:';
const sources={main:'tnusrb-si-2025-series-b-revised',tet:'tnusrb-si-2025-tamil-c'};
const revisedAt={A:25,B:17,C:14,D:59};
const allOptions='A/B/C/D';
let keys,series='',state;
const attempts=new Map();
const fresh=()=>({answers:Array(n).fill(''),block:0,review:false});
const valid=record=>record&&Array.isArray(record.answers)&&record.answers.length===n&&
 record.answers.every(v=>v===''||letters.includes(v))&&Number.isInteger(record.block)&&
 record.block>=0&&record.block<n/width&&typeof record.review==='boolean';

function readKey(data){
 if(exam==='tet'){
  if(data.id!==sources.tet||data.keyAudit?.matchedCells!==400||
    !letters.every(l=>/^[A-D]{100}$/.test(data.keys?.[l]))||
    data.questions?.length!==70||!data.questions.every(q=>data.keys.C[q.number-1]===q.answer))throw Error('Tamil key');
  return data.keys;
 }
 if(!main||data.id!=='tnusrb-si-2025-open-series-b-revised'||data.mode!=='revised-mirror-practice'||
    data.total!==n||data.keyRows?.length!==n||data.questions?.length!==n||
    !data.keyRows.every((row,i)=>row.number===i+1&&data.questions[i].number===i+1&&
      row.revisedFinal?.B===data.questions[i].publishedRevisedKey))throw Error('Main key');
 // The independent published table is linked on the page. * means every nonblank option matches.
 const check={
  "A": "CAACADAABCBDADCBCCBCDCBDDAAACCCDABAABBB*CABADBACBBBDABCCBC*ACDBACADA*BD*CDDDAABCCBBA*DDDBBBACAACCADCDDD*DCDDBBCDADDD*CBAAABBABCCAADCCBDCDBAA",
  "B": "CBDAABBCCACB*DCCDDABAADACAA*BABDBABBDDDDABAABDACBCCADBACCCBABBDCA*ADCCC*BACDBCCABDCBDBB*DABBA*CBAABA*DADDDACBCBADBDACDADCDCAADCCCDADDACCCDBB",
  "C": "BCDBDDADBADBBDCACDBACCDB*ACAABBDCACDBACCAAAA*ADDBCCDCBCCCAACBCABABACADAB*B*ACDBB*ADBBBCDBDACCADCADDDBCBACBBDBDCCC*DCDBDADAABAACDBDDACADBAA*C",
  "D": "ADADD*DCDCADCCBCBBCDCBCBCCBBACADBBCCACAABDCBBBC*DAAACBAAAADDACDBBAAAAD*DCABCAB*BDDA*CBBBBDCA*CCCDCABDCABAADADDDACBDBDBADDAA*ABCCDCDABDCABCDB"
};
 const table={};
 for(const col of letters){
  const row=data.keyRows.map(r=>r.revisedFinal[col]);
  if(!row.every(v=>letters.includes(v)||v===allOptions)||
    row.map(v=>v===allOptions?'*':v).join('')!==check[col]||
    !data.keyRows.every(r=>r.number===revisedAt[col]?
     r.earlierFinal[col]==='A'&&r.revisedFinal[col]==='D':r.earlierFinal[col]===r.revisedFinal[col]))throw Error('Series mismatch');
  table[col]=row;
 }
 return table;
}
function save(){
 try{
  localStorage.setItem(prefix+series,JSON.stringify(state));
  $('save').textContent='Saved on this device. Each exam and series has separate answers.';
 }catch{$('save').textContent='Storage unavailable. Keep this page open.'}
}
function choose(){
 series=$('series').value;
 try{localStorage.setItem(prefix+'last',series)}catch{}
 $('input').value='';$('bulk').open=false;$('notice').textContent='';
 $('paper').hidden=!letters.includes(series);
 if($('paper').hidden){
  $('status').textContent=$('save').textContent='';$('compare').disabled=true;
  $('compare').textContent='Check answers';return;
 }
 if(!attempts.has(series)){
  let old;
  try{old=JSON.parse(localStorage.getItem(prefix+series))}catch{}
  attempts.set(series,valid(old)?old:fresh());
 }
 state=attempts.get(series);render();
}
function match(i){
 const a=state.answers[i],k=keys[series][i];
 return Boolean(a)&&(k===a||k===allOptions);
}
function summary(){
 const count=state.answers.filter(Boolean).length;
 $('status').textContent=count+' / '+n+' entered';
 $('compare').disabled=!count;
 $('compare').textContent=state.review?'Edit answers':'Check answers';
 $('bulk').hidden=state.review;
 $('score').hidden=!state.review;
 $('detail').hidden=!state.review||!main;
 $('firstBlank').disabled=count===n;
 if(!state.review){$('score').textContent=$('detail').textContent='';return}
 const correct=state.answers.filter((a,i)=>match(i)).length;
 const result='Series '+series+' · '+(main?(correct/2).toFixed(1):correct)+'/'+(main?70:100)+' marks · '+
  (main?correct+' matched · ':'')+(count-correct)+' wrong · '+(n-count)+' blank. ';
 if(!main){
  $('score').textContent=result+(count===n?(correct>=40?'40-mark practice benchmark met.':'Below the 40-mark practice benchmark.'):'Partial entry. No benchmark result.');
  return;
 }
 $('score').textContent=result+(count===n?'Unofficial comparison.':'Partial entry. Blanks earn zero.');
 const gk=state.answers.slice(0,80).filter((a,i)=>match(i)).length;
 const any=keys[series].flatMap((v,i)=>v===allOptions?[i+1]:[]);
 const revised=revisedAt[series],answer=state.answers[revised-1];
 $('detail').textContent='General Knowledge '+gk/2+'/40 · Psychology '+(correct-gk)/2+'/30\n'+
  'Any option accepted on Q'+any.join(', ')+'. You answered '+any.filter(i=>!!state.answers[i-1]).length+' of 7.\n'+
  'Revised Q'+revised+' · A → D · Your answer '+(answer||'blank')+'. Change from the earlier final key '+
  (answer==='D'?'+0.5':answer==='A'?'−0.5':'0')+' marks.';
}
function render(){
 const start=state.block*width;
 $('range').value=String(state.block);
 $('prev').disabled=!state.block;$('next').disabled=state.block===n/width-1;
 $('page').textContent=(start+1)+'–'+(start+width)+' of '+n;
 const list=$('rows');list.replaceChildren();
 for(let i=start;i<start+width;i++){
  const row=document.createElement('div'),label=document.createElement('b');
  row.className='row';row.setAttribute('role','group');row.setAttribute('aria-label','Question '+(i+1));
  label.textContent=i+1;row.append(label);
  for(const c of letters){
   const b=document.createElement('button');b.textContent=c;b.setAttribute('aria-label','Q'+(i+1)+' '+c);
   b.setAttribute('aria-pressed',String(c===state.answers[i]));b.disabled=state.review;
   b.onclick=()=>{
    if(state.review)return;
    state.answers[i]=state.answers[i]===c?'':c;
    row.querySelectorAll('button').forEach(el=>el.setAttribute('aria-pressed',String(el.textContent===state.answers[i])));
    summary();save();
   };
   row.append(b);
  }
  if(state.review){
   const feedback=document.createElement('output'),a=state.answers[i],key=keys[series][i];
   feedback.className=!a?'blank':match(i)?'right':'wrong';
   feedback.textContent=(!a?'Blank':match(i)?'✓ Match':'✗ Incorrect')+
    (key===allOptions?' · Any A–D accepted':' · Key '+key)+(main&&i+1===revisedAt[series]?' · Revised from A':'');
   row.append(feedback);
  }
  list.append(row);
 }
 summary();save();
}
function go(block){
 if(!Number.isInteger(block)||block<0||block>=n/width)return;
 state.block=block;render();$('sheet').scrollIntoView({block:'start'});
}
function fillSheet(){
 if(!series||state.review)return;
 const s=$('input').value.replace(/\s/g,'').toUpperCase();
 if(s.length!==n||!/^[A-D-]+$/.test(s)||!/[A-D]/.test(s)){
  $('notice').textContent='Enter exactly '+n+' positions using A, B, C, D and - for blanks. Found '+s.length+'. Include at least one answer. Your sheet is unchanged.';
  return;
 }
 if(state.answers.some(Boolean)&&!confirm('Replace all '+n+' responses in Series '+series+' with this list?'))return;
 state.answers=[...s].map(c=>c==='-'?'':c);
 $('notice').textContent=$('input').value='';$('bulk').open=false;go(0);
}
try{
 if(!['main','tet'].includes(exam))throw Error('Unknown paper');
 const response=await fetch('data/quizzes/'+sources[exam]+'.json',{cache:'no-store'});
 if(!response.ok)throw Error('Missing data');
 keys=readKey(await response.json());
 for(let i=0;i<n/width;i++)$('range').add(new Option((width*i+1)+'–'+(width*i+width),String(i)));
 try{
  const last=localStorage.getItem(prefix+'last');
  if(letters.includes(last))$('series').value=last;
 }catch{}
 $('series').onchange=choose;
 $('range').onchange=()=>go(Number($('range').value));
 $('prev').onclick=()=>go(state.block-1);$('next').onclick=()=>go(state.block+1);
 $('firstBlank').onclick=()=>{
  const i=state.answers.indexOf('');
  if(i<0)return;
  go(Math.floor(i/width));
  const row=$('rows').children[i%width];
  row.tabIndex=-1;row.focus({preventScroll:true});row.scrollIntoView({block:'center'});
 };
 $('apply').onclick=fillSheet;
 $('compare').onclick=()=>{
  state.review=!state.review;render();
  if(state.review)$('score').scrollIntoView({block:'center'});
 };
 $('reset').onclick=()=>{if(confirm('Clear all saved answers for Series '+series+'?')){attempts.set(series,fresh());choose()}};
 choose();$('app').hidden=false;$('loading').hidden=true;
}catch{$('loading').textContent='The answer key could not be verified. Refresh to retry.'}
})();
