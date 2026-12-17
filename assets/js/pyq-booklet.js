(async()=>{
'use strict';
const $=id=>document.getElementById(id);
const id=new URLSearchParams(location.search).get('paper');
async function json(url){
 const response=await fetch(url,{cache:'no-store'});
 if(!response.ok)throw Error('Unavailable');
 return response.json();
}
try{
 const catalog=await json('data/quizzes/pyq-booklets.json');
 const p=catalog.entries.find(row=>row.id===id&&row.booklet);
 if(!p||!/^https:\/\/(?:www\.upsc\.gov\.in|cdn\.ndaxdefence\.com|striveedgeias\.in|cdn-images\.prepp\.in|assets\.collegedunia\.com|dzcots5lswgyq\.cloudfront\.net)\//.test(p.pdf)||p.file&&!/^upsc-[a-z0-9-]+\.json$/.test(p.file))throw Error('Unknown paper');
 const n=p.total,letters='ABCD',store='ceBookletV1:'+id;
 if(p.key&&(!/^[ABCDX]+$/.test(p.key)||p.key.length!==n||p.key.replaceAll('X','').length!==p.scorable))throw Error('Invalid key');
 const printed=i=>p.sections?'Part '+(Math.floor(i/25)+1)+' · Q'+(1+i%25):i+1+(p.offset||0);
 const fresh=()=>({answers:Array(n).fill(null),marked:Array(n).fill(false),index:0,page:0,finished:false});
 let s=fresh(),pages=[];
 try{
  const old=JSON.parse(localStorage.getItem(store));
  if(old&&Array.isArray(old.answers)&&old.answers.length===n&&old.answers.every(a=>a===null||(p.written?typeof a==='string':/^[ABCD]$/.test(a)))&&
    Array.isArray(old.marked)&&old.marked.length===n&&Number.isInteger(old.index)&&old.index>=0&&old.index<n)s=old;
 }catch{}
 function save(){
  try{localStorage.setItem(store,JSON.stringify(s));$('save').textContent='Saved in this browser.';$('warning').hidden=true}
  catch{$('warning').hidden=false;$('save').textContent=''}
 }
 $('title').textContent=p.paper+' · '+p.year+(p.series?' · Series '+p.series:'');
 document.title=$('title').textContent+' | ClearExams';
 $('info').textContent=n+' questions · '+(p.key?p.scorable+' provisionally graded using a secondary key. Check the printed order. This is not an official score.':'Ungraded practice. No matching key verified.');
 if(p.written){
  $('info').textContent=n+' written questions · Include all subparts in the same answer. Self-review only.';
  $('help').textContent='UPSC paper. Follow the word limits printed in the PDF.';
  $('writing').hidden=false;$('choices').style.display='none';
  $('answer').oninput=()=>{s.answers[s.index]=$('answer').value.trim()?$('answer').value:null;update(true)};
 }
 $('export').onclick=()=>{
  const text=s.answers.map((answer,i)=>'Question '+printed(i)+(s.marked[i]?' (marked)':'')+'\n'+(answer||'Blank')+(p.key&&s.finished?'\nKey: '+(accepted(i)==='X'?'Excluded':accepted(i)):'')).join('\n\n');
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([$('title').textContent+'\n\n'+text],{type:'text/plain;charset=utf-8'}));
  link.download=id+'-responses.txt';link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),10000);
 };
 $('pdf').href=p.pdf;$('frame').src=p.pdf+(p.file?'#page=2':'');
 if(!p.file){
  $('view').hidden=true;
  $('help').textContent='Secondary PDF. Open separately if the viewer is blank.'+(p.shift?' Answers may be visible. Use A–D for options 1–4 in printed order.':'');
 }
 $('app').hidden=false;
 const accepted=i=>p.alternatives?.[i+1]||p.key?.[i]||'X';
 function outcome(i){
  if(!p.key)return s.answers[i]?'done':'blank';
  if(accepted(i)==='X')return 'ungraded';
  return !s.answers[i]?'blank':accepted(i).includes(s.answers[i])?'right':'wrong';
 }
 function showPage(){
  if(!pages.length)return;
  $('page').value=s.page;
  $('text').textContent=pages[s.page].text;
  $('text').scrollTop=0;
  $('back').disabled=s.page===0;$('forward').disabled=s.page===pages.length-1;
 }
 function turn(i){s.page=i;s.pageChosen=true;showPage();save()}
 $('back').onclick=()=>turn(s.page-1);$('forward').onclick=()=>turn(s.page+1);
 $('page').onchange=()=>turn(Number($('page').value));
 $('view').disabled=true;
 if(p.file)json('data/quizzes/pyq-reader-drafts/'+p.file).then(d=>{
  if(d.sourcePdf!==p.pdf||!d.pages?.length)throw Error('Text mismatch');
  pages=d.pages;
  if(!pages[s.page]||!Number.isInteger(s.page))s.page=0;
  if(s.page===0&&pages[0].pdfPage===1&&!s.pageChosen)s.page=1;
  pages.forEach((page,i)=>$('page').add(new Option('Page '+page.pdfPage,i)));
  showPage();$('view').disabled=false;
 }).catch(()=>{$('help').textContent='Text unavailable. Open the PDF in a separate tab.';$('view').hidden=true});
 $('view').onclick=()=>{
  const text=$('text').hidden;
  $('text').hidden=!text;$('frame').hidden=text;$('pages').hidden=!text;$('pages').style.display=text?'flex':'none';
  $('view').textContent=text?'Show PDF':'Read extracted text';
  $('help').textContent=text?'Unverified OCR. Columns, figures and symbols may be missing or out of order. Check the PDF.':'Use the PDF link if the viewer is blank.';
 };
 const nums=Array.from({length:n},(_,i)=>{
  const b=document.createElement('button');b.onclick=()=>move(i);$('numbers').append(b);return b;
 });
 for(const letter of letters){
  const b=document.createElement('button');b.textContent=letter;
  b.onclick=()=>{if(!s.finished){s.answers[s.index]=letter;update()}};
  $('choices').append(b);
 }
 function move(i){if(i>=0&&i<n){s.index=i;update()}}
 function update(typing=false){
  const i=s.index,done=s.finished;
  if(p.written){
   if(!typing)$('answer').value=s.answers[i]||'';
   $('answer').readOnly=done;
   $('words').textContent=($('answer').value.match(/\S+/g)||[]).length+' words';
  }
  $('status').textContent=s.answers.filter(Boolean).length+' / '+n+' answered';
  $('number').textContent='Question '+printed(i);
  $('prev').disabled=i===0;$('next').disabled=i===n-1;
  $('flag').textContent=s.marked[i]?'Unmark':'Mark';
  $('clear').disabled=!s.answers[i];
  for(const name of ['clear','flag','finish'])$(name).hidden=done;
  for(const name of ['reset','feedback','summary'])$(name).hidden=!done;
  [...$('choices').children].forEach(b=>{b.disabled=done;b.setAttribute('aria-pressed',String(b.textContent===s.answers[i]))});
  nums.forEach((b,j)=>{
   const state=done?outcome(j):s.answers[j]?'done':'blank';
   b.textContent=(j+1+(p.offset||0))+(state==='right'?' ✓':state==='wrong'?' ✗':'');
   b.className=state+(s.marked[j]?' flag':'');
   b.setAttribute('aria-label','Question '+printed(j)+', '+state+(s.marked[j]?', marked':''));
   b.setAttribute('aria-current',String(i===j));
  });
  if(done){
   const count=state=>nums.filter((b,j)=>outcome(j)===state).length;
   $('legend').textContent='Select a number to review your response.';
   $('summary').textContent=p.key?'Provisional practice result · '+count('right')+' correct of '+p.scorable+' graded · '+count('wrong')+' wrong · '+count('blank')+' blank · '+count('ungraded')+' excluded. No negative marking applied.':'Responses available for review. No score available.';
   $('feedback').hidden=Boolean(p.written);
   if(!p.written)$('feedback').textContent='Your answer: '+(s.answers[i]||'blank')+' · '+(accepted(i)==='X'?'Ungraded':'Key: '+accepted(i).split('').join(' or '));
   if(p.key&&/^https:\/\/(?:cdn-images\.prepp\.in|www\.ungist\.com|assets\.collegedunia\.com)\//.test(p.source)){$('key').href=p.source;$('key').hidden=false}
  }
  save();
 }
 $('prev').onclick=()=>move(s.index-1);$('next').onclick=()=>move(s.index+1);
 $('flag').onclick=()=>{s.marked[s.index]=!s.marked[s.index];update()};
 $('clear').onclick=()=>{s.answers[s.index]=null;update()};
 $('finish').onclick=()=>{
  if(confirm('Finish with '+s.answers.filter(a=>!a).length+' blank and '+s.marked.filter(Boolean).length+' marked for review?')){
   s.finished=true;update();$('summary').scrollIntoView({block:'center'});
  }
 };
 $('reset').onclick=()=>{if(confirm('Erase this attempt and start again?')){s=fresh();save();location.reload()}};
 update();
}catch{
 $('app').hidden=true;$('title').textContent='Paper unavailable';
 $('info').textContent='Refresh to retry or choose a paper from All UPSC papers.';
}
})();
