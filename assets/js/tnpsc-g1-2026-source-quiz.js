/* TNPSC Group I 2026: provisional practice from recorded uploaded-booklet marks, not official final-key scoring. */
(()=>{
'use strict';
const $=id=>document.getElementById(id);
const LETTERS=['A','B','C','D','E'];
const STORAGE='clearexams:tnpsc:g1:2026:prelims:source-preview:v1';
let bank=null,questions=[],attempt=null,timerHandle=null;
const display=(id,show)=>{$(id).hidden=!show};
const answered=()=>attempt?attempt.answers.filter(Boolean).length:0;
const flagged=()=>attempt?attempt.flagged.filter(Boolean).length:0;

function validate(data){
 if(!data||data.year!==2026||data.booklet!=='CCSEI-P26'||data.questionCount!==200||!Array.isArray(data.questions)||data.questions.length!==200||data.coverage?.finalScorable!==0)throw Error('The source bank is invalid');
 return data.questions.map((q,i)=>{
  if(q.number!==i+1||!q.text?.trim()||!q.tamilText?.trim()||!Array.isArray(q.options)||!Array.isArray(q.tamilOptions)||q.options.length!==5||q.tamilOptions.length!==5||[...q.options,...q.tamilOptions].some(x=>typeof x!=='string'||!x.trim())||!Array.isArray(q.accepted)||q.accepted.length||!['A','B','C','D'].includes(q.observedBookletMark)||!Number.isInteger(q.sourcePdfPage)||q.sourcePdfPage<3||q.sourcePdfPage>171)throw Error('Invalid source record Q'+(i+1));
  let visual=null;
  if([98,200].includes(q.number)){
   const asset='assets/pyq-original/tnpsc-g1-2026-q'+String(q.number).padStart(3,'0')+'-source.svg';
   if(q.sourceFigure?.assetPath!==asset||q.sourceFigure.assetValidation?.width!==420)throw Error('Original figure missing at Q'+q.number);
   visual={src:asset,alt:q.sourceFigure.alt,caption:'Scan cropped from uploaded original booklet, page '+q.sourcePdfPage+'. Answer markings omitted. Contrast and layout adjusted for readability.',sourceUrl:'https://www.tnpsc.gov.in/Tentative/Document/05_2026_CCSEI-GS.pdf#page='+q.sourcePdfPage};
  }else if(q.figureRequired)throw Error('Unexpected source diagram');
  return {number:q.number,id:'tnpsc-g1-2026-source-q'+String(q.number).padStart(3,'0'),question:q.text,questionTamil:q.tamilText,options:Object.fromEntries(LETTERS.map((l,k)=>[l,q.options[k]])),optionsTamil:Object.fromEntries(LETTERS.map((l,k)=>[l,q.tamilOptions[k]])),sourcePage:q.sourcePdfPage,sourceStatus:q.secondVisualReview?'source-second-visual-pass':'needs_source_review',sourceIssue:q.secondVisualReview?'Second visual pass completed; independent proofreading and final-key validation pending.':'Compared with source OCR; independent verbatim proofreading still pending.',visual,editorialAnswerCheck:q.editorialAnswerCheck||null,answer:q.observedBookletMark};
 });
}
function read(){
 try{
  const saved=JSON.parse(localStorage.getItem(STORAGE)||'null');
  if(!saved||saved.version!==1||!Array.isArray(saved.answers)||saved.answers.length!==200||
     !saved.answers.every(x=>x===null||LETTERS.includes(x))||
     !Array.isArray(saved.flagged)||saved.flagged.length!==200||
     !saved.flagged.every(x=>typeof x==='boolean')||
     !['practice','exam'].includes(saved.mode)||!Number.isInteger(saved.index)||
     saved.index<0||saved.index>=200)return null;
  return saved;
 }catch{return null}
}
function write(){
 if(!attempt)return;
 attempt.updatedAt=new Date().toISOString();
 try{localStorage.setItem(STORAGE,JSON.stringify(attempt))}catch{}
}
function fresh(){
 return {version:1,mode:$('mode').value,timed:$('timerChoice').value==='180',
  deadline:$('timerChoice').value==='180'?Date.now()+180*60*1000:0,
  answers:Array(200).fill(null),flagged:Array(200).fill(false),index:0,finished:false,
  createdAt:new Date().toISOString()};
}
function updateTimer(){
 if(attempt?.finished){$('timer').textContent='Submitted · read-only review';return}
 if(!attempt||!attempt.timed){$('timer').textContent='Untimed';return}
 const left=Math.max(0,Math.ceil((attempt.deadline-Date.now())/1000));
 $('timer').textContent='Time left: '+Math.floor(left/3600)+':'+String(Math.floor(left/60)%60).padStart(2,'0')+':'+String(left%60).padStart(2,'0');
 if(!left&&!attempt.finished)finish(true);
}
function canEdit(){if(!attempt||attempt.finished)return false;if(attempt.timed&&Date.now()>=attempt.deadline){finish(true);return false}return true}
function stopTimer(){if(timerHandle!==null){clearInterval(timerHandle);timerHandle=null}}
function startTimer(){stopTimer();updateTimer();if(attempt?.timed&&!attempt.finished)timerHandle=setInterval(updateTimer,1000)}
function setModeControls(){const frozen=Boolean(attempt&&!attempt.finished);
 $('mode').disabled=frozen;$('timerChoice').disabled=frozen;
}
function jump(i){
 if(!attempt||i<0||i>=200)return;
 attempt.index=i;write();render();
}
function drawPalette(){
 const holder=$('palette');holder.replaceChildren();
 for(let i=0;i<200;i++){
  const b=document.createElement('button');b.type='button';
  b.className='palette-btn'+(attempt.answers[i]?' done':'')+(attempt.flagged[i]?' flagged':'')+(attempt.index===i?' active':'');
  b.textContent=String(i+1);b.title='Transcription Q'+(i+1)+(attempt.answers[i]?' · answered':'')+(attempt.flagged[i]?' · flagged':'');
  b.setAttribute('aria-label',b.title);
  b.addEventListener('click',()=>jump(i));
  holder.append(b);
 }
}
function render(){
 if(!attempt)return;
 const i=attempt.index,q=questions[i];
 $('position').textContent='Question '+q.number+' of 200 · '+(attempt.mode==='exam'?'Exam mode':'Practice mode');
 $('pageSource').href='https://www.tnpsc.gov.in/Tentative/Document/05_2026_CCSEI-GS.pdf#page='+q.sourcePage;
 $('pageSource').textContent='Original booklet · page '+q.sourcePage;
 $('status').textContent=answered()+' of 200 answered · '+flagged()+' flagged · saved in this browser';
 $('progressBar').style.width=String(Math.round(100*answered()/200))+'%';
 $('questionText').textContent=q.question;
 $('questionTamil').hidden=!q.questionTamil;
 $('questionTamil').textContent=q.questionTamil||'';
 const illustration=$('questionFigure'), source=$('figureSourceLink');
 illustration.replaceChildren();
 $('figureSource').hidden=!q.visual;
 if(q.visual){
  const img=document.createElement('img');
  img.src=q.visual.src;img.alt=q.visual.alt;img.loading='lazy';
  img.decoding='async';
  illustration.append(img);
  const description=document.createElement('p');description.className='small';
  description.textContent=q.visual.caption;
  illustration.append(description);
  source.href=q.visual.sourceUrl;
 }
 $('sourceWarning').hidden=q.sourceStatus!=='needs_source_review';
 $('sourceWarning').textContent=q.sourceStatus==='needs_source_review'?
   q.sourceIssue:'';
 const options=$('options');options.replaceChildren();
 for(const letter of LETTERS){
  const b=document.createElement('button');b.type='button';
  b.className='answer'+(attempt.answers[i]===letter?' selected':'')+(attempt.finished&&q.answer===letter?' correct':'')+(attempt.finished&&attempt.answers[i]===letter&&q.answer!==letter?' incorrect':'');
  b.disabled=attempt.finished;
  b.setAttribute('aria-pressed',String(attempt.answers[i]===letter));
  const symbol=document.createElement('span');symbol.className='letter';symbol.textContent=letter;
  const body=document.createElement('span');body.className=q.optionsTamil?'bilingual-answer':'';
  const english=document.createElement('span');english.textContent=q.options[letter];
  body.append(english);
  if(q.optionsTamil){
   const tamil=document.createElement('span');tamil.className='answer-tamil';
   tamil.lang='ta';tamil.textContent=q.optionsTamil[letter];body.append(tamil);
  }
  b.append(symbol,body);
  b.addEventListener('click',()=>{
    if(!canEdit())return;attempt.answers[i]=letter;write();render();
  });
  options.append(b);
 }
 $('selectedFeedback').textContent=attempt.answers[i]?
    'Response '+attempt.answers[i]+' recorded.':
    'Select one answer, or leave this question blank.';
 if(attempt.finished)$('selectedFeedback').textContent='Recorded booklet mark: '+q.answer+' · '+(attempt.answers[i]===q.answer?'Matched':attempt.answers[i]?'Not matched':'Unanswered')+'. Provisional only.';
 $('previous').disabled=i===0;$('next').disabled=i===199;
 $('clear').disabled=attempt.finished||!attempt.answers[i];$('flag').disabled=attempt.finished;$('finish').textContent=attempt.finished?'Return to results':'Finish and review answers';$('flag').textContent=attempt.flagged[i]?'⚑ Flagged · remove flag':'⚐ Flag for review';
 drawPalette();updateTimer();
}
function showQuiz(){
 display('setup',false);display('result',false);display('quiz',true);
 setModeControls();startTimer();render();
}
function showSetup(){
 display('setup',true);display('quiz',false);display('result',false);
 setModeControls();
}
function finish(expired=false){
 if(!attempt)return;if(attempt.finished){showResults();return}
 if(attempt.timed&&Date.now()>=attempt.deadline)expired=true;
 const blank=200-answered();
 if(!expired&&blank&&!window.confirm(blank+' questions remain unanswered. Finish and review your recorded responses?'))return;
 attempt.finished=true;attempt.deadline=0;write();stopTimer();
 $('resultHeading').textContent=expired?'Time expired · recorded answer review':'Your 2026 Group I answer review';
 showResults();
}
function practiceScore(){const matched=questions.filter((q,i)=>attempt.answers[i]===q.answer).length;const reviewed=questions.filter(q=>q.sourceStatus==='source-second-visual-pass');const reviewedMatched=reviewed.filter(q=>attempt.answers[q.number-1]===q.answer).length;return {matched,unmatched:answered()-matched,blank:200-answered(),marks:matched*1.5,max:300,reviewedCount:reviewed.length,reviewedMatched,reviewedMarks:reviewedMatched*1.5,excludingDisputedMarks:(matched-(attempt.answers[100]===questions[100].answer?1:0))*1.5,excludingDisputedMax:298.5};}
function showResults(){
 if(!attempt)return;
 display('setup',false);display('quiz',false);display('result',true);
 $('answeredTotal').textContent=String(answered());
 $('blankTotal').textContent=String(200-answered());
 $('flagTotal').textContent=String(flagged());
 const p=practiceScore();$('practiceScore').textContent=p.marks.toFixed(1)+' / 300';$('scoreBreakdown').textContent=p.matched+' matched · '+p.unmatched+' not matched · '+p.blank+' unanswered. Same-editor second-pass subset: '+p.reviewedMatched+'/'+p.reviewedCount+' matched ('+p.reviewedMarks.toFixed(1)+'/'+(p.reviewedCount*1.5).toFixed(1)+' marks). All recorded marks were visually matched to the uploaded booklet. Comparison excluding disputed Q101: '+p.excludingDisputedMarks.toFixed(1)+' / '+p.excludingDisputedMax.toFixed(1)+'. Editorial answer audits are shown in the question review; the main score uses recorded marks, not an official final key.';
 renderReview();
}
function renderReview(){
 const filter=$('reviewFilter').value,holder=$('reviewList');holder.replaceChildren();
 let shown=0;
 for(let i=0;i<200;i++){
  const q=questions[i],answer=attempt.answers[i],mark=attempt.flagged[i];
  if(filter==='answered'&&!answer||filter==='blank'&&answer||
     filter==='flagged'&&!mark||filter==='source'&&q.sourceStatus!=='needs_source_review')continue;
  shown++;
  const details=document.createElement('details');details.className='review-row';
  const summary=document.createElement('summary');
  summary.textContent='Q'+q.number+' · '+(answer?'Your answer: '+answer:'Unanswered')+(mark?' · flagged':'')+
    (q.sourceStatus==='needs_source_review'?' · proofreading pending':'')+' · booklet mark '+q.answer+' · '+(answer===q.answer?'Matched':answer?'Not matched':'Unanswered');
  details.append(summary);
  const stem=document.createElement('p');stem.textContent=q.question;details.append(stem);
  if(q.questionTamil){
   const t=document.createElement('p');t.lang='ta';
   t.textContent=q.questionTamil;
   details.append(t);
  }
  const options=document.createElement('p');options.className='options';
  options.textContent=LETTERS.map(a=>a+') '+q.options[a]+' · '+q.optionsTamil[a]).join('\n');details.append(options);
  if(q.sourceIssue){const issue=document.createElement('p');issue.textContent='Source issue: '+q.sourceIssue;details.append(issue)}
  if(q.editorialAnswerCheck){const check=q.editorialAnswerCheck,note=document.createElement('p');note.textContent='Editorial answer audit · '+(check.status==='disputed-recorded-mark'?'disputed booklet mark':'agrees with booklet mark')+' · option '+check.choice+'. '+check.reason+' Provisional scoring still uses the recorded booklet mark; not an official final key.';details.append(note)}
  if(q.visual){
   const imageNote=document.createElement('p');
   imageNote.textContent='Original scan crop is available when you reopen Q'+q.number+'. Practice grade follows the recorded uploaded-booklet mark, not a final key.';
   details.append(imageNote);

  }

  holder.append(details);
 }
 if(!shown)holder.textContent='No questions match this filter.';
}
function exportResponses(){
 const data={schemaVersion:1,exam:'TNPSC Group I preliminary examination — source preview',year:2026,questionBankId:bank.id,questionCount:200,
  scoringStatus:'provisional-uploaded-booklet-mark-not-final-key',practiceScore:practiceScore(),mode:attempt.mode,exportedAt:new Date().toISOString(),
  answers:questions.map((q,i)=>({number:q.number,choice:attempt.answers[i],flagged:attempt.flagged[i],
    sourceStatus:q.sourceStatus}))};
 const blob=new Blob([JSON.stringify(data,null,2)+'\n'],{type:'application/json'});
 const uri=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=uri;a.download='tnpsc-g1-2026-source-my-200-responses.json';a.click();setTimeout(()=>URL.revokeObjectURL(uri),1000);
}
$('start').addEventListener('click',()=>{
 if(!questions.length)return;
 const saved=read();attempt=saved||fresh();
 if(attempt.finished){showResults();return}
 showQuiz();
});
$('newAttempt').addEventListener('click',()=>{
 if(!window.confirm('Clear all stored responses for the 2026 Group I paper?'))return;
 try{localStorage.removeItem(STORAGE)}catch{}
 attempt=null;$('mode').disabled=false;$('timerChoice').disabled=false;
 $('start').textContent='Start all 200 questions';
 $('newAttempt').disabled=true;
 showSetup();
});
$('previous').addEventListener('click',()=>jump(attempt.index-1));
$('next').addEventListener('click',()=>jump(attempt.index+1));
$('clear').addEventListener('click',()=>{if(!canEdit())return;attempt.answers[attempt.index]=null;write();render()});
$('flag').addEventListener('click',()=>{if(!canEdit())return;attempt.flagged[attempt.index]=!attempt.flagged[attempt.index];write();render()});
$('finish').addEventListener('click',()=>finish(false));
$('returnToQuiz').addEventListener('click',()=>{
 showQuiz();
});
$('reviewFilter').addEventListener('change',renderReview);
$('exportResponses').addEventListener('click',exportResponses);
document.addEventListener('keydown',e=>{
 if(!attempt||$('quiz').hidden)return;
 const tag=document.activeElement?.tagName;
 if(['INPUT','TEXTAREA','SELECT','BUTTON'].includes(tag))return;
 if(e.key==='ArrowRight'&&attempt.index<199)jump(attempt.index+1);
 if(e.key==='ArrowLeft'&&attempt.index>0)jump(attempt.index-1);
});
fetch('data/quizzes/tnpsc-group1-2026-source-transcription.json',{cache:'no-store'})
 .then(r=>{if(!r.ok)throw Error('2026 question bank unavailable');return r.json()})
 .then(data=>{
  questions=validate(data);bank=data;
  const list=$('sourceIssueList');list.replaceChildren();
  for(const q of questions.filter(x=>x.visual)){
   const li=document.createElement('li');li.textContent='Q'+q.number+' — original scan crop, booklet page '+q.sourcePage;list.append(li);
  }
  $('reviewCount').textContent=questions.filter(q=>q.sourceStatus==='source-second-visual-pass').length+' of 200 questions have undergone a second visual pass. All 200 compared with bilingual source OCR and all visible marks matched. '+questions.filter(q=>q.editorialAnswerCheck).length+' editorial answer checks, including '+questions.filter(q=>q.editorialAnswerCheck?.status==='disputed-recorded-mark').length+' disputed booklet mark. Independent visual proofreading is pending.';
  const saved=read();
  $('start').disabled=false;$('newAttempt').disabled=!saved;
  $('start').textContent=saved?(saved.finished?'Review saved 200-question attempt':'Resume 200-question attempt'):'Start all 200 questions';
  if(saved){$('mode').value=saved.mode;$('timerChoice').value=saved.timed?'180':'none'}
  $('loadStatus').textContent='All 200 bilingual source questions loaded · original scan crops for Q98 and Q200 · 200 recorded marks matched to source; provisional practice only, final key not listed.';
 }).catch(e=>{$('loadStatus').textContent='Quiz cannot start: '+e.message;$('start').disabled=true});
})();