/* TNUSRB Police Constable source-numbered PYQ study reader; no unsupported exam marks. */
(() => {
'use strict';
const $ = id => document.getElementById(id);
const allowed = new Set(['2019', '2020', '2022']);
const requested = new URLSearchParams(location.search).get('year');
const year = allowed.has(requested) ? requested : '2022';
const letters = ['A', 'B', 'C', 'D'];
const storageKey = 'clearexams:tnusrb-pc-pyq:v1:' + year;
let bank = null, answers = {}, flags = {}, checked = {}, index = 0, mode = 'practice', finished = false, deadline = null;
const newElement = (tag, text, css) => {
 const el = document.createElement(tag);
 if (text !== undefined && text !== null) el.textContent = text;
 if (css) el.className = css;
 return el;
};
function save() {
 try { localStorage.setItem(storageKey, JSON.stringify({answers, flags, checked, index, mode, finished, deadline})); } catch {}
}
function restore() {
 let saved;
 try { saved = JSON.parse(localStorage.getItem(storageKey) || 'null'); } catch { saved = null; }
 if (!saved || typeof saved !== 'object') return;
 const valid = new Set(bank.questions.map(q => String(q.number)));
 const clean = (object, test) => Object.fromEntries(
  Object.entries(object && typeof object === 'object' && !Array.isArray(object) ? object : {})
   .filter(([key, value]) => valid.has(key) && test(value))
 );
 answers = clean(saved.answers, v => letters.includes(v));
 flags = clean(saved.flags, v => v === true);
 checked = clean(saved.checked, v => v === true);
 index = Number.isInteger(saved.index) && saved.index >= 0 && saved.index < bank.questions.length ? saved.index : 0;
 mode = saved.mode === 'exam' ? 'exam' : 'practice';
 finished = saved.finished === true;
 deadline = Number.isFinite(saved.deadline) && saved.deadline>0 ? saved.deadline : null;
 $('mode').value = mode;
}
function audited() { return bank && ['2019','2020','2022'].includes(year); }
function timed() { return mode==='exam' && audited(); }
function startClock() { if(timed() && !deadline) { deadline=Date.now()+bank.paperAudit.minutes*60000; save(); } }
function updateClock() {
 const out=$('timer');out.hidden=!timed()||finished||!deadline;
 if(out.hidden) return;
 const n=Math.max(0,Math.ceil((deadline-Date.now())/1000));
 out.textContent=String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
 if(n===0 && bank && !finished) openResult();
}
setInterval(updateClock,1000);
function countAnswered() { return bank.questions.filter(q => letters.includes(answers[q.number])).length; }
function provisional(q) { return q.scoringStatus === 'provisional_key'; }
function showOnly(section) {
 for (const name of ['setup', 'quiz', 'result']) $(name).hidden = name !== section;
}
function setNotice() {
 const provisionalCount = bank.questions.filter(provisional).length;
 $('heading').textContent = 'TNUSRB Police Constable ' + year + ' · Booklet ' + bank.bookletSeries;
 document.title = 'TNUSRB PC ' + year + ' PYQ Study Quiz | ClearExams';
 document.querySelectorAll('.papers a[data-year]').forEach(link => {
  if (link.dataset.year === year) link.setAttribute('aria-current', 'page');
  else link.removeAttribute('aria-current');
 });
 $('meta').replaceChildren();
 [bank.questionCount + ' source-numbered questions',
  provisionalCount + ' provisionally scorable',
  (bank.questionCount - provisionalCount) + ' ungraded',
  'Booklet ' + bank.bookletSeries, ...(audited()?[bank.paperAudit.minutes+'-minute exam mode',bank.paperAudit.comparisonCount+' ordinary-key positions']:[]), ...(year==='2022'?['Main 70 · Tamil eligibility 80']:[])]
  .forEach(message => $('meta').append(newElement('span', message)));
 $('sourceNote').textContent = bank.sourceKeyNote + ' Original figures open full size. Tamil wording is normalized for practice.';
 if (bank.keyMirror) {
  const link = newElement('a', ' View mirrored final key');
  link.href = bank.keyMirror;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  $('sourceNote').append(link);
 }
}
function addFigure(q, container) {
 if (!q.figureRef) return;
 const link = newElement('a');
 link.href=q.figurePath; link.target='_blank'; link.rel='noopener noreferrer';
 const image = newElement('img');
 image.alt='Q'+q.number+' · '+q.figureRef+' · Open full-size scan';
 image.src=q.figurePath;
 image.style.cssText='display:block;width:100%;max-width:1060px;height:auto;margin:12px auto';
 image.loading='lazy';
 link.append(image);
 container.append(link);
}
function drawPalette() {
 const palette = $('palette'); palette.replaceChildren();
 for (let i=0; i<bank.questions.length; i++) {
  const q = bank.questions[i];
  const button = newElement('button', String(q.number), (answers[q.number] ? 'done ' : '') + (flags[q.number] ? 'flagged ' : '') + (i === index ? 'current' : ''));
  button.type = 'button';
  button.setAttribute('aria-label', 'Go to question ' + q.number +
   (answers[q.number] ? ', answered' : ', unanswered') + (flags[q.number] ? ', flagged' : ''));
  if (i === index) button.setAttribute('aria-current','step');
  button.addEventListener('click', () => { index=i; save(); drawQuestion(); });
  palette.append(button);
 }
}
function drawQuestion() {
 const q = bank.questions[index]; if (!q) return;
 showOnly('quiz');
 $('position').textContent = 'Question ' + q.number + ' of ' + bank.questionCount;
 $('status').textContent = countAnswered() + ' answered · ' + Object.keys(flags).length + ' flagged';
 $('progressFill').style.width = (100 * countAnswered() / bank.questionCount).toFixed(1) + '%';
 $('progress').setAttribute('aria-valuenow', String(Math.round(100 * countAnswered() / bank.questionCount)));
 $('section').textContent = q.section + ' · ' + q.topic + (provisional(q) ? ' · provisional key' : ' · ungraded');
 $('questionText').textContent = q.question;
 $('questionSource').replaceChildren(newElement('span', 'Source: ' + q.source));
 addFigure(q, $('questionSource'));
 if (q.sourceCaution) $('questionSource').append(newElement('p', 'Source limitation: ' + q.sourceCaution));
 if (bank.sourcePaperUrl && (q.figureRef || audited())) {
  const page = /PDF p\.\s*(\d+)/i.exec(q.source);
  const link = newElement('a', 'Open externally hosted '+year+' source PDF' + (page ? ' near page ' + page[1] : ''));
  link.href = bank.sourcePaperUrl + (page ? '#page=' + encodeURIComponent(Number(page[1])+(bank.sourcePaperPageOffset||0)) : '');
  link.target = '_blank'; link.rel = 'noopener noreferrer';
  $('questionSource').append(link);
 }
 const options = $('options'); options.replaceChildren();
 for (const letter of letters) {
  const button = newElement('button', undefined, 'option'); button.type = 'button';
  button.setAttribute('aria-pressed', String(answers[q.number] === letter));
  button.append(newElement('b', letter), newElement('span', q.options[letter]));
  button.addEventListener('click', () => {
   if(timed() && deadline && Date.now()>=deadline){openResult();return;}
   answers[q.number] = letter; delete checked[q.number]; save(); drawQuestion();
  });
  options.append(button);
 }
 $('flag').textContent = flags[q.number] ? 'Unmark review flag' : 'Mark for review';
 $('prev').disabled = index === 0; $('next').disabled = index === bank.questions.length - 1;
 $('check').hidden = mode === 'exam';
 $('feedback').hidden = !(mode === 'practice' && checked[q.number]);
 if (!$('feedback').hidden) explain(q, $('feedback'), true);
 drawPalette();
 updateClock();
}
function explanationText(q) {
 if (q.scoringStatus === 'ungraded_all_options_accepted') return 'Ungraded · All four answers were accepted in the key.';
 if (!provisional(q)) return 'Ungraded · The wording or workbook solution is disputed. No answer is endorsed.';
 const selected = answers[q.number];
 const accepted = q.acceptedAnswers;
 if (!selected) return 'Not answered. Accepted for provisional practice marks: ' + accepted.join(' / ') + '.';
 return (accepted.includes(selected) ? 'Provisional correct.' : 'Provisional incorrect.') +
  ' Accepted key: ' + accepted.join(' / ') + '. The official original booklet is authoritative.';
}
function explain(q, target, includeReason) {
 target.replaceChildren();
 target.append(newElement('h3', 'Source-aware answer review'));
 target.append(newElement('p', explanationText(q)));
 if (!includeReason) return;
 if (q.editorialNote) target.append(newElement('p', 'Source caution: ' + q.editorialNote));
 if (!provisional(q)) {
  target.append(newElement('p','Option-by-option worked solutions are withheld for excluded items.'));
  return;
 }
 const list = newElement('ul');
 for (const letter of letters) list.append(newElement('li', letter + ': ' + q.optionExplanations[letter]));
 target.append(list);
}
function openResult() {
 finished = true; save(); showOnly('result'); $('timer').hidden=true;
 const scored = bank.questions.filter(provisional);
 const attempted = scored.filter(q => letters.includes(answers[q.number]));
 const correct = attempted.filter(q => q.acceptedAnswers.includes(answers[q.number]));
 const notScored = bank.questionCount - scored.length;
 $('score').textContent = scored.length ? correct.length + ' / ' + scored.length : 'Ungraded study paper';
 $('scoreDetails').textContent = countAnswered() + ' of ' + bank.questionCount + ' questions answered. ' +
 (scored.length ? correct.length + ' provisionally correct, ' + (attempted.length-correct.length) +
 ' provisionally incorrect, ' + (scored.length-attempted.length) + ' unattempted gradable, ' : '') +
 notScored + ' ungraded. These are not official exam marks.';
 const comparison=$('keyComparison'); comparison.hidden=!audited();
 if(year==='2022'){
  const a=bank.paperAudit, main=correct.filter(q=>q.number<=a.mainQuestions).length, tamil=correct.filter(q=>q.number>a.mainQuestions).length;
  const mainOrdinary=a.mainQuestions-a.allOptionPositions.length;
  const allSelected=a.allOptionPositions.filter(n=>letters.includes(answers[n])).length;
  const mainEstimate=main>=a.mainMinimum?'ordinary marks reach the 25-mark minimum':main+a.allOptionPositions.length<a.mainMinimum?'below the 25-mark minimum even if both ALL positions receive credit':'25-mark outcome depends on ALL credit';
  comparison.replaceChildren(
   newElement('p','Main written paper: '+main+' / '+mainOrdinary+' ordinary practice marks (70 original positions).'),
   newElement('p','Tamil eligibility: '+tamil+' / '+a.tamilEligibilityQuestions+' · '+(tamil>=a.tamilMinimum?'32-mark threshold reached in this attempt.':'32-mark threshold not reached; the 2022 notification requires Tamil eligibility before the main answer sheet is evaluated.')),
   newElement('p','Main threshold comparison: '+mainEstimate+'. Main is shown for study regardless of Tamil eligibility.'),
   newElement('p','Published-key comparison for the main paper: '+(main+allSelected)+' / 70 if an A–D selection on an ALL item counts; '+allSelected+' of 2 ALL items answered. Actual official ALL-credit treatment is unverified.'),
   newElement('p','Tamil eligibility marks are not added to selection marks. The combined practice count above is not a recruitment score.')
  );
 }else if(audited()){
  const keyed=bank.questions.filter(q=>letters.includes(q.mirrorToken));
  const matches=keyed.filter(q=>answers[q.number]===q.mirrorToken).length;
  comparison.textContent='Published-key comparison: '+matches+' / '+keyed.length+' ('+bank.paperAudit.allOptionPositions.length+' all-option items excluded). Includes '+bank.paperAudit.disputedPositions.length+' disputed positions; not an endorsed practice grade or official score.';
 }
 $('reviewPaper').disabled=timed()&&deadline&&deadline<=Date.now();
 const list = $('resultList'); list.replaceChildren();
 for (const q of bank.questions) {
  const panel = newElement('details');
  const state = provisional(q) ? (
   answers[q.number] ? (q.acceptedAnswers.includes(answers[q.number]) ? 'Indicative correct' : 'Indicative incorrect') : 'Unanswered'
  ) : (q.scoringStatus === 'ungraded_source_dispute' ? 'Ungraded · source dispute' : 'Ungraded · all accepted');
  panel.append(newElement('summary', 'Q' + q.number + ' · ' + state +
   ' · Chosen: ' + (answers[q.number] || '—') + (flags[q.number] ? ' · flagged' : '')));
  const body = newElement('div', undefined, 'resultBody');
  body.append(newElement('p', q.question));
  addFigure(q, body);
  for (const letter of letters) body.append(newElement('p',letter+'. '+q.options[letter]));
  const review=newElement('div');
  explain(q, review, true);
  if(audited() && !provisional(q) && letters.includes(q.mirrorToken)) review.append(newElement('p','Published mirror token: '+q.mirrorToken+' (disputed; not endorsed as a practice answer).'));
  body.append(review);
  panel.append(body); list.append(panel);
 }
}
function validateBank(data) {
 const count = year === '2022' ? 150 : 80;
 if (!data || data.schemaVersion!==1 || data.year!==Number(year) || data.questionCount!==count ||
 !Array.isArray(data.questions) || data.questions.length !== count) throw Error('Question bank invalid or incomplete.');
 let scored = 0;
 data.questions.forEach((q,i) => {
  if (q.number!==i+1 || !String(q.question||'').trim() || !q.options ||
   letters.some(letter=>!String(q.options[letter]||'').trim()) ||
   !Array.isArray(q.acceptedAnswers) || !Array.isArray(q.studyAnswer) ||
   !q.optionExplanations || letters.some(letter=>!String(q.optionExplanations[letter]||'').trim())) {
   throw Error('Incomplete question Q' + (i+1));
  }
  if (q.figureRef && (!/^F(0[1-9]|1[0-4])$/.test(q.figureRef) || q.figurePath!=='assets/tnusrb-pc/'+q.figureRef+'.webp')) throw Error('Invalid figure for Q'+q.number);
  const disputed = q.studyAnswerReliability === 'disputed';
  if (disputed && (!q.editorialNote || provisional(q))) throw Error('Invalid disputed-answer review guard Q'+q.number);
  if (year !== '2022') {
   const key=q.mirrorToken;
   if (![...letters,'X'].includes(key)) throw Error('Missing key Q'+q.number);
   const status=key==='X'?'ungraded_all_options_accepted':
     disputed || q.studyAnswer.length!==1 || q.studyAnswer[0]!==key?'ungraded_source_dispute':'provisional_key';
   if (q.scoringStatus!==status || (provisional(q)?q.acceptedAnswers.length!==1 || q.acceptedAnswers[0]!==key:q.acceptedAnswers.length!==0)) throw Error('Key mismatch Q'+q.number);
  } else if ([17,25].includes(q.number) ? q.scoringStatus!=='ungraded_all_options_accepted' : !provisional(q)) throw Error('Unexpected 2022 status');
  if (provisional(q)) {
   if (!q.acceptedAnswers.length || q.acceptedAnswers.length>2 || q.acceptedAnswers.some(a=>!letters.includes(a))) throw Error('Unsafe graded answer Q'+q.number);
   scored++;
  }
 });
 const [series,expected] = {2019:['B',65],2020:['D',76],2022:['A',148]}[year];
 if (['2019','2020'].includes(year)){
  const a=data.paperAudit, expectedComparison=year==='2019'?73:78;
  if(!a||a.minutes!==80||a.bookletSeries!==series||a.keyCellsCompared!==320||a.comparisonCount!==expectedComparison||
   a.allOptionPositions.length!==count-expectedComparison||a.disputedPositions.length!==expectedComparison-scored||
   data.questions.some(q=>a.keyRows[q.number]?.[year==='2019'?1:3]?.replace('ABCD','X')!==q.mirrorToken ||
    a.allOptionPositions.includes(q.number)!==(q.mirrorToken==='X') ||
    a.disputedPositions.includes(q.number)!==(q.scoringStatus==='ungraded_source_dispute')))throw Error('Published key audit failed');
 }
 if(year==='2022'){
  const a=data.paperAudit;
  if(!a||a.minutes!==160||a.bookletSeries!=='A'||a.keyCellsCompared!==600||a.seriesACorroborated!==150||
    a.mainQuestions!==70||a.generalKnowledgeQuestions!==45||a.psychologyQuestions!==25||a.tamilEligibilityQuestions!==80||
    a.tamilMinimum!==32||a.mainMinimum!==25||a.comparisonCount!==148||
    a.allOptionPositions.join(',')!=='17,25'||a.multiAnswerPositions.join(',')!=='48,108'||
    data.questions.some(q=>a.keyRows[q.number]?.[0]?.join('')!==q.acceptedAnswers.join('') ||
     q.section!==(q.number<=45?'General knowledge':q.number<=70?'Psychology':'Tamil eligibility')))throw Error('2022 sectional or final-key audit failed');
 }
 if (data.bookletSeries!==series || scored!==expected || data.provisionallyScorable!==expected || data.ungraded!==count-expected) throw Error('Scoring audit failed');
}
$('start').addEventListener('click', () => { mode = $('mode').value==='exam'?'exam':'practice'; finished = false; if(timed())startClock(); else deadline=null; save(); drawQuestion(); });
$('restart').addEventListener('click', () => {
 if (!window.confirm('Clear saved answers and flags for ' + year + '?')) return;
 answers={}; flags={}; checked={}; index=0; finished=false; deadline=null; save(); $('mode').value='practice'; $('setup').hidden=false; showOnly('setup');
});
$('check').addEventListener('click', () => { if (!bank || mode==='exam') return; checked[bank.questions[index].number]=true; save(); drawQuestion(); });
$('flag').addEventListener('click', () => { const n=bank.questions[index].number; if(flags[n])delete flags[n];else flags[n]=true;save();drawQuestion(); });
$('clear').addEventListener('click', () => { const n=bank.questions[index].number;delete answers[n];delete checked[n];save();drawQuestion(); });
$('prev').addEventListener('click', () => {if(index>0){index--;save();drawQuestion();}});
$('next').addEventListener('click', () => {if(bank&&index<bank.questions.length-1){index++;save();drawQuestion();}});
$('finish').addEventListener('click', () => {if(bank)openResult();});
$('reviewPaper').addEventListener('click', () => {if(timed()&&deadline&&deadline<=Date.now())return;finished=false;startClock();save();drawQuestion();});
$('newAttempt').addEventListener('click', () => {
 if (!window.confirm('Clear this attempt and start again?'))return;
 answers={};flags={};checked={};index=0;finished=false;deadline=null;save();showOnly('setup');
});
fetch('data/quizzes/tnusrb-pc-'+year+'.json', {cache:'no-store'})
.then(response => {if(!response.ok) throw Error('HTTP '+response.status);return response.json();})
.then(data => {
 validateBank(data); bank=data; restore(); setNotice();
 $('loadStatus').textContent='All '+bank.questionCount+' source-numbered questions loaded.';
 if(finished) openResult(); else if(countAnswered()>0 || deadline){startClock();drawQuestion();} else showOnly('setup');
})
.catch(error => {
 $('loadStatus').textContent='The source-numbered paper could not be opened: '+error.message+'. Please reload later.';
});
})();
