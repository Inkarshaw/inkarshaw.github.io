/* Source-aware TNPSC Group IV full-paper practice player.
   Public content integrity: only source-isolated typed questions may be chosen.
   Missing scan/OCR positions remain original-numbered PDF links, NEVER generated filler.
   Official key mapping is separate from human certification of question text. */
(()=>{
'use strict';
const $=id=>document.getElementById(id);
const requested=new URLSearchParams(location.search).get('year');
const year=['2012','2013','2014','2016','2018','2019','2024','2025'].includes(requested)?requested:'2025';
const splitBooklet=Number(year)<2022;
const ungradedPaper=year==='2012';
const mirrored=year==='2013'||year==='2014';
// Compared to TNPSC Series/Version A final-key page images on 2026-12-14.
const historicalKeys=({"2013":{"62":"D","79":"C","80":"D","110":"C","113":"B","150":"B","160":"A/D","192":"D","198":"B","200":"A"},"2014":{"16":"B","83":"D","86":"A","146":"C","154":"D","156":"B","165":"D"},"2016":{"76":"B","106":"B/C","169":"A","188":"A"},"2018":{"1":"B","67":"B"},"2019":{"27":"A","75":"C","107":"B","151":"B","181":"B"}})[year]||{};
const hasHistoricalKeys=Object.keys(historicalKeys).length>0;
let examKeyMode=hasHistoricalKeys;
let fullTentativeMode=ungradedPaper;
const correctionNumbers=({2012:[3,7,28,55,87,100,185],2013:[62,79,80,97,110,113,117,136,144,150,160,192,198,200],2014:[12,16,33,52,66,68,83,86,121,125,146,154,156,165,197],2016:[37,76,106,108,158,169,179,188,195],2018:[1,67,104,113,138,140,149,155,188],2019:[27,75,101,107,125,151,155,160,171,173,174,181,188],2024:[63,86,93,154],2025:[6,56,74,107,112,138,161,162]})[year]||[];
const supportsCorrectedStudy=correctionNumbers.length>0;
let correctedStudyMode=supportsCorrectedStudy;
const LETTERS=splitBooklet?['A','B','C','D']:['A','B','C','D','E'];
const file='data/quizzes/tnpsc-g4-'+year+'-typed-review.json';
const isDiagnostic=year==='2024'&&requested==='2024'&&new URLSearchParams(location.search).get('diagnostic')==='group4';
const diagnostic=()=>isDiagnostic?window.ceGroup4TypedDiagnostic:null;
let diagnosticSubmitted=false;
const storage='clearexams-tnpsc-g4-'+year+'-typed-review-v1'+(isDiagnostic?'-diagnostic':'');
const trackStart=entryPoint=>{if(paper&&!diagnosticSubmitted)diagnostic()?.start(entryPoint)};
let paper=null,readers=null,current=1,answers={},onlyTyped=true,allowPdfAnswers=false,flags={},deadline=null;
const src=q=>(splitBooklet&&q?.language==='ta'?paper.sourceTamilPaperUrl:paper.sourcePaperUrl)+(q?.sourcePdfPage?'#page='+q.sourcePdfPage:'');
const externalSource=n=>readers?.years?.[year]?.pages?.find(p=>n>=p.start&&n<=p.end)?.url||null;
const available=q=>q.sourceStatus==='typed-review-needed'&&q.textStatus==='editorial-draft-requires-source-proof'&&typeof q.text==='string'&&q.text.trim()&&q.options&&LETTERS.every(c=>typeof q.options[c]==='string'&&q.options[c].trim());
const historicalGrade=q=>examKeyMode&&!studyItem(q)&&q.scoringCaution&&historicalKeys[q.number]===q.keyToken;
// ALL is treated as A–D credit for practice; E and blank are not credited. Official E/blank policy is unconfirmed.
const studyItem=q=>supportsCorrectedStudy&&correctedStudyMode?q.correctedStudy:null;
const shownQuestion=q=>{const a=studyItem(q);return a?{...q,text:a.text??q.text,textTamil:a.textTamil??q.textTamil,options:{...q.options,...a.options},optionsTamil:q.optionsTamil?{...q.optionsTamil,...a.optionsTamil}:undefined,explanation:a.explanation}:q;};
const allCredit=q=>!ungradedPaper&&q.keyToken==='ALL'&&!studyItem(q);
const practiceAccepted=q=>studyItem(q)?[studyItem(q).answer]:ungradedPaper?(q.tentativeCaution&&!(fullTentativeMode&&q.tentativeMarkVisuallyChecked===true)?[]:[q.tentativeAnswer]):allCredit(q)?['A','B','C','D']:historicalGrade(q)?q.keyToken.split('/'):q.accepted;
const sourceMissing=q=>q.sourceStatus==='source-pdf-required';
const get=n=>paper.questions[n-1];
const audited=d=>d?.practiceAudit?.bookletQuestionCount===200&&d?.practiceAudit?.finalKeyQuestionCount===200&&d?.practiceAudit?.verbatimCertified===false;
const auditText=ungradedPaper?'Tentative-key practice only. All 200 letters agree across two published transcriptions, with selected official booklet marks visually reviewed. No final key is available.':
 mirrored?'Edited practice based on a mirrored booklet scan and the official Series A final key.':
 'Edited practice checked against the TNPSC booklet and final key.';
function addFigure(parent,q,loading){
 const path='assets/pyq-original/tnpsc-g4-'+year+'-q'+q.number+'.png';
 if(q.sourceFigure?.src!==path||!q.sourceFigure.alt)return false;
 const img=document.createElement('img');
 img.src=path;img.alt=q.sourceFigure.alt;img.loading=loading;img.decoding='async';parent.append(img);
 return true;
}
const chooseNumber=()=>paper.questions.filter(available).map(q=>q.number);
function loadSaved(){try{const s=JSON.parse(localStorage.getItem(storage)||'null');if(s&&typeof s.answers==='object'){answers=Object.fromEntries(Object.entries(s.answers).filter(([n,v])=>Number.isInteger(+n)&&+n>=1&&+n<=200&&LETTERS.includes(v)));current=Number.isInteger(s.current)&&s.current>=1&&s.current<=200?s.current:1;onlyTyped=true;allowPdfAnswers=false;flags=s.flags&&typeof s.flags==='object'?s.flags:{};deadline=Number.isFinite(s.deadline)?s.deadline:null;if(isDiagnostic)diagnosticSubmitted=s.diagnosticSubmitted===true;if(hasHistoricalKeys&&typeof s.examKeyMode==='boolean')examKeyMode=s.examKeyMode;if(ungradedPaper&&typeof s.fullTentativeMode==='boolean')fullTentativeMode=s.fullTentativeMode;if(supportsCorrectedStudy)correctedStudyMode=typeof s.correctedStudyMode==='boolean'?s.correctedStudyMode:!correctionNumbers.some(n=>answers[n]);}}catch(_){}}
function save(){try{localStorage.setItem(storage,JSON.stringify({current,answers,flags,deadline,onlyTyped,allowPdfAnswers,examKeyMode,fullTentativeMode,correctedStudyMode,...(isDiagnostic?{diagnosticSubmitted}:{})}))}catch(_){}}
function goto(n){
 current=Math.min(200,Math.max(1,n));save();render();
 if(window.matchMedia?.('(max-width:790px)').matches)$('qMeta').scrollIntoView({block:'start'});
}
function showResult(active){$('results').hidden=!active;$('quiz').hidden=active;if(active)window.scrollTo(0,0);}
function neighbor(dir,typedOnly){if(!typedOnly)return Math.min(200,Math.max(1,current+dir));const nums=chooseNumber();if(!nums.length)return current;const found=dir>0?nums.find(n=>n>current):nums.filter(n=>n<current).at(-1);return found||current;}
function renderPalette(){const el=$('palette');el.replaceChildren();const nums=onlyTyped?chooseNumber():paper.questions.map(q=>q.number);
for(const n of nums){const q=get(n);const b=document.createElement('button');b.type='button';b.textContent=String(n)+(flags[n]?' ⚑':'');b.setAttribute('aria-label','Go to original question '+n);b.className='pal '+(available(q)?'available':'unavailable')+(answers[n]?' answered':'')+(n===current?' current':'');b.setAttribute('aria-current',n===current?'true':'false');b.addEventListener('click',()=>goto(n));el.append(b)}
const typed=chooseNumber();
$('answered').textContent=typed.filter(n=>LETTERS.includes(answers[n])).length+' / '+typed.length+' answered';
$('clearAnswer').disabled=!answers[current];
}
function render(){if(!paper)return;$('flagQuestion').setAttribute('aria-pressed',String(!!flags[current]));$('flagQuestion').textContent=flags[current]?'Unmark review':'Mark for review';const q=shownQuestion(get(current)),ready=available(q);
$('onlyTyped').checked=onlyTyped;$('allowPdfAnswers').checked=allowPdfAnswers;
$('qMeta').textContent=(studyItem(q)?'Study variant of question ':'Original question ')+q.number+' / 200 · '+q.section;
$('progress').style.width=(current/200*100)+'%';
$('stem').textContent=ready?q.text:'Question '+q.number+' — text not yet source-verified';
$('stem').lang=ready&&q.language==='ta'?'ta':'en';
const bilingual=ready&&typeof q.textTamil==='string'&&q.textTamil.trim()&&q.optionsTamil&&LETTERS.every(k=>typeof q.optionsTamil[k]==='string'&&q.optionsTamil[k].trim());
$('stemTamil').hidden=!bilingual;
$('stemTamil').textContent=bilingual?q.textTamil:'';
const passage=ready&&q.passageTamil;
$('passageTamil').textContent=passage||'';
$('passageTamil').hidden=!passage;
const figure=$('sourceFigure');
figure.replaceChildren();
figure.hidden=!ready||!addFigure(figure,q,'eager');
$('sourceFlag').textContent=ready?
 (ungradedPaper?(studyItem(q)?'Corrected provisional study item · Original tentative key '+q.tentativeAnswer+' retained. Use source link for original wording.':q.tentativeCaution?(fullTentativeMode?'Disputed tentative-key practice only · ':'Ungraded · ')+q.tentativeCaution:'Tentative-key practice · Not a final-key score'):studyItem(q)?'Corrected study item · Original final key '+q.keyToken+'; adapted choice or wording for learning. Use the source link for the original.':q.keyToken==='ALL'?'Official ALL key · practice credit for any A–D choice; E/blank not credited (official treatment unconfirmed)':q.scoringCaution?(historicalGrade(q)?'Historical exam-key scoring only · '+q.scoringCaution+' Read the original PDF; the keyed answer is not necessarily factually correct.':'Ungraded · '+q.scoringCaution):''):
 q.sourceIssue||'Read the original question in the linked PDF.';
if(ready&&figure.hidden&&q.diagramPracticeMode)$('sourceFlag').textContent+=' The original figure is described in words. See the source PDF for the diagram.';
$('sourceFlag').hidden=!$('sourceFlag').textContent;
$('unavailable').hidden=ready;
const external=externalSource(q.number);$('externalTextLink').hidden=!external;if(external){$('externalTextLink').href=external;$('externalTextLink').textContent='Independent typed text · Q'+q.number;}
$('pageLink').href=src(q);$('pageLink').textContent=q.sourcePdfPage?'Source PDF · p. '+q.sourcePdfPage:'Read source PDF';
const o=$('options');o.hidden=!(ready||allowPdfAnswers);o.replaceChildren();if(ready||allowPdfAnswers){const legend=document.createElement('legend');legend.textContent=ready?'Select an answer':'Answer letters only — first read this question in the PDF or independent text reference';o.append(legend);
for(const letter of LETTERS){const lbl=document.createElement('label');lbl.className='choice';const radio=document.createElement('input');radio.type='radio';radio.name='answer';radio.value=letter;radio.checked=answers[q.number]===letter;radio.addEventListener('change',()=>{trackStart('quiz_first_answer');answers[q.number]=letter;save();renderPalette()});const strong=document.createElement('strong');strong.textContent=letter+'.';const txt=document.createElement('span');txt.textContent=ready?(q.options[letter]+(bilingual?'\n'+q.optionsTamil[letter]:'')):'Choice '+letter+' (option text only in source)';lbl.append(radio,strong,txt);o.append(lbl)}}
$('prev').disabled=neighbor(-1,onlyTyped)===current;$('next').disabled=neighbor(1,onlyTyped)===current;$('nextTyped').disabled=neighbor(1,true)===current;renderPalette();
}
function review(){
const el=$('answerReview');el.replaceChildren();
const typed=paper.questions.filter(q=>available(q)||allowPdfAnswers);let right=0,wrong=0,blank=0,ungraded=0,graded=0,allMarks=0;
for(const original of typed){const q=shownQuestion(original);const a=answers[q.number]||null,accepted=practiceAccepted(q),score=accepted.length>0,correct=score&&accepted.includes(a);if(score)graded++;else ungraded++;if(score){if(!a)blank++;else if(correct){right++;if(allCredit(q))allMarks+=1.5;}else wrong++;}
const d=document.createElement('details');d.className='review';const sum=document.createElement('summary');sum.textContent='Q'+q.number+' · '+(score?(correct?'Correct':a?'Incorrect':'Unanswered')+(studyItem(q)?' · Corrected study item':allCredit(q)?' · ALL practice credit':historicalGrade(q)?' · historical key only':ungradedPaper&&q.tentativeCaution?' · disputed tentative mark only':''):ungradedPaper?'Ungraded · disputed tentative answer':q.keyToken==='ALL'?'Ungraded · final key ALL':'Ungraded · source caution');d.append(sum);
const stem=document.createElement('p');stem.textContent=available(q)?q.text:'PDF / external text needed: original question '+q.number;d.append(stem);
if(q.passageTamil){const passage=document.createElement('p');passage.lang='ta';passage.textContent=q.passageTamil;d.append(passage);}
if(q.textTamil){const translation=document.createElement('p');translation.lang='ta';translation.textContent=q.textTamil;d.append(translation);}
addFigure(d,q,'lazy');
const chosen=document.createElement('p');chosen.textContent='Your response: '+(a?a+(available(q)?' — '+q.options[a]:' (PDF-only response)'):'Not selected');d.append(chosen);
if(ungradedPaper){
 const key=document.createElement('p');key.textContent='Original tentative booklet answer (not final): '+original.tentativeAnswer+(available(original)?' — '+original.options[original.tentativeAnswer]:'');d.append(key);
 if(studyItem(q)){const p=document.createElement('p');p.textContent='Corrected practice answer: '+accepted.map(k=>k+' — '+q.options[k]).join(' / ');d.append(p);for(const url of studyItem(q).sources){const link=document.createElement('a');link.href=url;link.target='_blank';link.rel='noopener noreferrer';link.textContent='Correction reference';d.append(link,document.createElement('br'));}}
 if(q.tentativeKeyCrossCheck){const link=document.createElement('a');link.href=q.tentativeKeyCrossCheck.source;link.target='_blank';link.rel='noopener noreferrer';link.textContent='Second published tentative-key transcription';d.append(link,document.createElement('br'));}
 if(q.tentativeCaution){const p=document.createElement('p');p.textContent=(studyItem(q)?'Original question caution: ':'')+q.tentativeCaution+' The marked option was visually confirmed in the updated tentative booklet, not as a factual answer.';d.append(p);const mark=document.createElement('a');mark.href=(q.language==='ta'?paper.sourceTamilPaperUrl:paper.sourcePaperUrl)+'#page='+q.tentativeMarkedPdfPage;mark.target='_blank';mark.rel='noopener noreferrer';mark.textContent='View the original tentative answer tick';d.append(mark);}
}else{
 const key=document.createElement('p');
 const label=studyItem(q)?q.keyToken+' · original key unchanged':allCredit(q)?'ALL · A–D accepted for practice; E/blank not credited':score&&available(q)?q.accepted.map(k=>k+' — '+q.options[k]+(q.optionsTamil?.[k]?' / '+q.optionsTamil[k]:'')).join('\n'):q.keyToken;
 key.textContent='Official final key ('+year+'): '+(historicalGrade(q)?q.keyToken+' (historical exam answer, not a factual endorsement)':label);
 d.append(key);
 if(studyItem(q)){const study=document.createElement('p');study.textContent='Corrected practice answer: '+accepted.map(k=>k+' — '+q.options[k]+(q.optionsTamil?.[k]?' / '+q.optionsTamil[k]:'')).join(' / ');d.append(study);for(const url of studyItem(q).sources){const link=document.createElement('a');link.href=url;link.target='_blank';link.rel='noopener noreferrer';link.textContent='Correction reference';d.append(link,document.createElement('br'));}}
}
if(q.scoringCaution){const excluded=document.createElement('p');excluded.textContent=(studyItem(q)?'Original question caution: ':'')+q.scoringCaution;d.append(excluded);if(['https://www.unep.org/en/events/unep-event/world-environment-day-2019','https://asi.nic.in/admin/publications/ePublicationReportsDetails/download/1#page=143'].includes(q.scoringEvidenceUrl)){const e=document.createElement('a');e.href=q.scoringEvidenceUrl;e.textContent='Check the source';e.target='_blank';e.rel='noopener noreferrer';d.append(e);}}
if(q.explanation&&score&&!historicalGrade(q)&&!allCredit(q)){const note=document.createElement('p');note.textContent=q.explanation;d.append(note);}
if(!available(q)){
 const caution=document.createElement('p');caution.className='mini';
 caution.textContent='You used the source PDF for this question.';d.append(caution);
}
const url=document.createElement('a');url.href=src(q);url.textContent='Check this question in the original PDF';url.target='_blank';url.rel='noopener noreferrer';d.append(url);el.append(d)}
$('score').textContent=right+' / '+graded;
$('resultInfo').textContent=ungradedPaper?
 (correctedStudyMode?'Corrected provisional study score: ':fullTentativeMode?'Full tentative-key practice score: ':'Source-cautious tentative practice score: ')+(right*1.5)+' / '+(graded*1.5)+' marks, '+wrong+' incorrect, '+blank+' blank, '+ungraded+' disputed items ungraded. '+(correctedStudyMode?'Seven independently referenced study adaptations; 193 cross-checked tentative grades. ':fullTentativeMode?'Includes seven disputed booklet marks; consult the warnings. ':'')+'Not an official final-key score. '+auditText:
 (supportsCorrectedStudy&&correctedStudyMode?'Corrected study score: ':examKeyMode?'Historical exam-key score: ':supportsCorrectedStudy?'Original ALL-credit practice score: ':'Source-cautious study score: ')+(right*1.5)+' / '+(graded*1.5)+' marks, '+wrong+' incorrect, '+blank+' blank, '+ungraded+' ungraded. '+(examKeyMode&&!correctedStudyMode?'Includes disputed historical keyed answers; see the cautions. ':'')+(supportsCorrectedStudy&&correctedStudyMode?'Includes '+correctionNumbers.length+' labelled corrected study items; original keys retained separately. ': 'ALL practice credit: '+allMarks+' marks; A–D credited, E/blank not credited. Official treatment of E/blank not verified. ')+auditText;
showResult(true);
return {answered:typed.filter(q=>LETTERS.includes(answers[q.number])).length,graded,correct:right,accuracy:graded?Math.round(right/graded*100):0};
}
$('prev').addEventListener('click',()=>goto(neighbor(-1,onlyTyped)));
$('next').addEventListener('click',()=>goto(neighbor(1,onlyTyped)));
$('nextTyped').addEventListener('click',()=>goto(neighbor(1,true)));


$('clearAnswer').addEventListener('click',()=>{delete answers[current];save();render()});
$('submit').addEventListener('click',()=>{
 if(!paper)return;
 if(isDiagnostic&&!diagnosticSubmitted&&Object.keys(answers).length&&!confirm('Submit this diagnostic and see your practice result?'))return;
 const stats=review();
 if(isDiagnostic&&!diagnosticSubmitted&&stats.answered){
  trackStart('quiz_submit');
  diagnostic()?.complete(stats);
  diagnosticSubmitted=true;save();$('submit').textContent='Review answers';
 }
});
$('restart').addEventListener('click',()=>{
 if(!confirm('Clear all saved answers for the '+year+' paper and start again?'))return;
 answers={};flags={};deadline=null;if(isDiagnostic){diagnostic()?.reset();diagnosticSubmitted=false;$('submit').textContent='Submit diagnostic';}showResult(false);goto(1);window.scrollTo(0,0);
});
$('backToQuiz').addEventListener('click',()=>{showResult(false);render()});
Promise.all((splitBooklet?[file]:[file,'data/quizzes/tnpsc-g4-external-readers.json']).map(url=>fetch(url,{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json()}))).then(([d,readerData])=>{
const rr=readerData?.years?.[year]?.pages;if(!splitBooklet&&(readerData.schemaVersion!==1||!Array.isArray(rr)||rr.flatMap(p=>Array.from({length:p.end-p.start+1},(_,i)=>p.start+i)).some((n,i)=>n!==i+1)||rr.at(-1)?.end!==200))throw Error('Full-number external source index failed review');readers=readerData;
if(d.year!==Number(year)||d.originalQuestionCount!==200||!Array.isArray(d.questions)||d.questions.length!==200||d.questions.some((q,i)=>q.number!==i+1||!Array.isArray(q.accepted)||q.accepted.some(k=>!LETTERS.includes(k))))throw Error('Question bank did not pass source-number checks.');
const typed=d.questions.filter(available);if(typed.length!==d.typedPlayableCount||typed.filter(q=>q.accepted.length).length!==d.gradedQuestionCount)throw Error('Published readable-question counts did not match bank metadata.');
if(ungradedPaper){
 if(d.answerKeyUrl!==null||d.gradedQuestionCount!==0||d.questions.some(q=>q.keyToken!==null||q.accepted.length))throw Error('Unverified final key for 2012.');
 if(d.tentativePractice?.status!=='two-source-tentative-key-cross-checked'||d.tentativePractice.finalKeyVerified!==false||d.tentativePractice.keyCount!==200||d.questions.some(q=>!LETTERS.includes(q.tentativeAnswer))||typed.filter(q=>!q.tentativeCaution).length!==d.tentativePractice.scorableCount)throw Error('Tentative-key mapping failed validation.');
 if(d.tentativePractice.secondaryCheck?.matchedCount!==200||d.tentativePractice.secondaryCheck?.mismatchCount!==0||d.questions.some(q=>q.tentativeKeyCrossCheck?.answer!==q.tentativeAnswer||typeof q.tentativeKeyCrossCheck.source!=='string'||!q.tentativeKeyCrossCheck.source.startsWith('https://www.tnpscguide.com/')))throw Error('Second tentative-key transcription audit failed.');
 if(d.tentativePractice.fullKeyPracticeScorableCount!==200||d.tentativePractice.disputedMarksVisuallyChecked!==7||d.questions.filter(q=>q.tentativeCaution).some(q=>q.tentativeMarkVisuallyChecked!==true||!Number.isInteger(q.tentativeMarkedPdfPage)||q.tentativeMarkedPdfPage<1))throw Error('Disputed tentative mark audit failed.');
}else{
 if(!audited(d)||!d.answerKeyUrl)throw Error('Final key review missing.');
 for(const q of d.questions){
  if(typeof q.keyToken!=='string')throw Error('Missing key entry.');
  const keys=q.keyToken==='ALL'?[]:q.keyToken.split('/');
  if(keys.some(k=>!LETTERS.includes(k))||new Set(keys).size!==keys.length||
     (q.scoringCaution?[]:keys).join('/')!==q.accepted.join('/'))throw Error('Unexpected key mapping for Q'+q.number);
 }
}
if(splitBooklet&&(!d.sourceTamilPaperUrl||d.questions.some(q=>
 q.language!==((q.number<=100)!==ungradedPaper?'ta':'en')||!Number.isInteger(q.sourcePdfPage)||q.sourcePdfPage<1
)))throw Error('Missing source section or page.');
if(hasHistoricalKeys&&Object.entries(historicalKeys).some(([n,key])=>{const q=d.questions[Number(n)-1];return !q||q.keyToken!==key||!q.scoringCaution||!available(q)||!key.split('/').every(k=>LETTERS.includes(k));}))throw Error('Historical key audit failed.');
if(supportsCorrectedStudy){
 const fixed=d.questions.filter(q=>q.correctedStudy);
 if((ungradedPaper?d.correctedStudyPracticeScorableCount:d.correctedStudyScorableCount)!==200||fixed.map(q=>q.number).join(',')!==correctionNumbers.join(',')||fixed.some(q=>(ungradedPaper?(!q.tentativeCaution||q.correctedStudy.originalTentativeAnswer!==q.tentativeAnswer):(q.keyToken!=='ALL'&&(!q.scoringCaution||historicalKeys[q.number]!==q.keyToken||q.correctedStudy.originalFinalKey!==q.keyToken)))||q.accepted.length!==0||!['A','B','C','D'].includes(q.correctedStudy.answer)||!q.correctedStudy.explanation||!Array.isArray(q.correctedStudy.sources)||!q.correctedStudy.sources.length||!q.correctedStudy.sources.every(url=>typeof url==='string'&&url.startsWith('https://'))||!LETTERS.every(k=>typeof (q.correctedStudy.options?.[k]??q.options[k])==='string')))throw Error('Corrected study audit failed.');
}
paper=d;loadSaved();
const navTyped=chooseNumber();
if(onlyTyped&&!available(get(current))&&navTyped.length)current=navTyped[0];
$('viewOptions').hidden=true;$('nextTyped').hidden=typed.length===200;
$('title').textContent='Group IV '+year+' · Full Text Quiz';
document.title='TNPSC Group IV '+year+' · 200 questions | ClearExams';
$('stats').replaceChildren();
let historicalToggle=null,tentativeToggle=null;
function updateScoreLabels(){ if(historicalToggle)historicalToggle.disabled=correctedStudyMode;if(tentativeToggle)tentativeToggle.disabled=correctedStudyMode; $('stats').replaceChildren(); const count=typed.filter(q=>practiceAccepted(q).length).length;
for(const label of [typed.length+' questions',ungradedPaper?count+(correctedStudyMode?' corrected provisional grades':' tentative practice grades'):count+(correctedStudyMode?' corrected-study scorable':examKeyMode?' historical-key scorable':' scorable'),ungradedPaper?'General Knowledge + Tamil':'Final key · Series A']){
 const span=document.createElement('span');span.textContent=label;$('stats').append(span);
}
}
updateScoreLabels();
if(supportsCorrectedStudy){
 const label=document.createElement('label');label.className='small';const toggle=document.createElement('input');toggle.type='checkbox';toggle.checked=correctedStudyMode;
 label.append(toggle,document.createTextNode(' Corrected study mode ('+correctionNumbers.map(n=>'Q'+n).join(', ')+'); uncheck for original questions and '+(ungradedPaper?'tentative-key scoring options':'historical scoring options')+'. Switching clears answers only to these adapted items.'));
 $('loadStatus').after(label);
 toggle.addEventListener('change',()=>{if(correctionNumbers.some(n=>answers[n])&&!confirm('Switch practice modes and clear answers to the '+correctionNumbers.length+' adapted questions? Other answers remain saved.')){toggle.checked=correctedStudyMode;return;}for(const n of correctionNumbers)delete answers[n];correctedStudyMode=toggle.checked;save();updateScoreLabels();render();if(!$('results').hidden)review();});
}
if(ungradedPaper){const label=document.createElement('label');label.className='small';const toggle=document.createElement('input');toggle.type='checkbox';toggle.checked=fullTentativeMode;tentativeToggle=toggle;toggle.disabled=correctedStudyMode;label.append(toggle,document.createTextNode(' Full tentative-key scoring (includes 7 disputed marked answers; uncheck for 193 source-cautious grades)'));$('loadStatus').after(label);toggle.addEventListener('change',()=>{fullTentativeMode=toggle.checked;save();updateScoreLabels();render();if(!$('results').hidden)review();});}
if(hasHistoricalKeys){const label=document.createElement('label');label.className='small';const toggle=document.createElement('input');toggle.type='checkbox';toggle.checked=examKeyMode;historicalToggle=toggle;toggle.disabled=correctedStudyMode;label.append(toggle,document.createTextNode(' Historical exam-key scoring (includes '+Object.keys(historicalKeys).length+' disputed questions; uncheck for source-cautious study scoring)'));$('loadStatus').after(label);toggle.addEventListener('change',()=>{examKeyMode=toggle.checked;save();updateScoreLabels();render();if(!$('results').hidden)review();});}
$('year'+year).setAttribute('aria-current','page');
$('paperLink').href=d.sourcePaperUrl;
$('keyLink').hidden=false;
if(ungradedPaper){$('keyLink').href=d.tentativePractice.archiveUrl;$('keyLink').textContent='TNPSC tentative key archive';}else $('keyLink').href=d.answerKeyUrl;
const companion=splitBooklet?d.sourceTamilPaperUrl:d.sourcePaperUrl; $('companionLink').hidden=$('fullPaper').hidden=!splitBooklet;
$('companionLink').href=companion;$('fullPaper').href=companion;
if(splitBooklet){$('paperLink').textContent=ungradedPaper?'General Knowledge PDF':'General Studies PDF';$('companionLink').textContent='General Tamil PDF';$('fullPaper').textContent='Open General Tamil PDF';}
$('loadStatus').textContent=ungradedPaper?
 'Q1–100 General Knowledge · Q101–200 General Tamil. Two published tentative-key transcriptions agree on all 200 positions; selected official marks visually checked. Corrected provisional study mode has seven referenced adaptations and 193 tentative grades. Original tentative mode has 200 grades or 193 with disputed items excluded. No final key; full visual and factual audit not certified.':
 (supportsCorrectedStudy?'200 scorable positions in corrected study mode: '+(200-correctionNumbers.length)+' ordinary key entries and '+correctionNumbers.length+' labelled adaptations. Original questions and keys retained; original mode offers A–D ALL credit and, where available, historical-key or source-cautious scoring. E/blank treatment unconfirmed. ':(mirrored?'Booklet scan from a third-party mirror. ':'')+(hasHistoricalKeys?'Choose historical exam-key scoring or source-cautious study scoring. Disputed items retain factual/source cautions. ALL entries award practice credit for A–D; E/blank not credited.':(200-typed.filter(q=>practiceAccepted(q).length).length)+' ungraded questions. ALL entries award practice credit for A–D; E/blank not credited; official treatment unconfirmed.'));
if(isDiagnostic){
 $('submit').textContent=diagnosticSubmitted?'Review answers':'Submit diagnostic';
 $('loadStatus').textContent+=' Diagnostic answers and timer save separately from ordinary practice. Submission records the first practice result; later review does not count as another completion.';
 diagnostic()?.onReady();
}
$('quiz').hidden=false;render();
$('flagQuestion').onclick=()=>{flags[current]=!flags[current];save();render()};
const tick=()=>{const t=$('timerDisplay');if(deadline===null){t.textContent='Untimed';$('timedMode').textContent='Start 3-hour timer';return;}const s=Math.max(0,Math.ceil((deadline-Date.now())/1000));t.textContent=(s?Math.floor(s/3600)+':'+String(Math.floor(s/60)%60).padStart(2,'0')+':'+String(s%60).padStart(2,'0'):'Time expired');$('timedMode').textContent='Turn timer off';};$('timedMode').onclick=()=>{if(deadline===null)trackStart('quiz_timer_start');deadline=deadline===null?Date.now()+10800000:null;save();tick()};tick();setInterval(tick,1000);
}).catch(e=>{$('loadStatus').textContent='Could not load source-checked question data: '+e.message;});
})();

