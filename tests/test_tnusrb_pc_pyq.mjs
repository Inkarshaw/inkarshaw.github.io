/* TNUSRB PC 2019/2020/2022 source-numbered study-bank safety regression. */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const read = p => readFileSync(new URL('../'+p,import.meta.url),'utf8');
const json = p => JSON.parse(read(p));
const years = [{year:2019,count:80,scored:65,figures:[56,60],series:'B'},
 {year:2020,count:80,scored:76,figures:[56,58,67,68,69,75,76,79],series:'D'},
 {year:2022,count:150,scored:148,figures:[48,51,65,66,67,68,69],series:'A'}];
const cat=json('data/quizzes/tnusrb-pc-catalog.json');
assert.equal(cat.schemaVersion,1);
assert.equal(cat.entries.length,10);
assert.deepEqual(cat.entries.map(e=>e.year),[2019,2020,2022,2025,2023,2018,2017,2012,2010,2009]);
const newBank=json('data/quizzes/tnusrb-pc-2025-series-d.json');
const newEntry=cat.entries.find(e=>e.year===2025);
assert.equal(newEntry.link,'tnusrb-pc-2025-quiz.html');
assert.equal(newEntry.typed,newBank.questions.length);
assert.equal(newEntry.scorable,newBank.questions.filter(q=>q.acceptedAnswers.length).length);
assert.equal(newEntry.scorable,144);
assert.equal(newEntry.total,150);
assert.deepEqual(newBank.questions.filter(q=>!q.acceptedAnswers.length).map(q=>q.number),[9,23,54,60,67,143]);
assert.ok(read('tnusrb/previous_year_questions.html').includes(newEntry.link));
assert.ok(read('tnusrb.html').includes(newEntry.link));
let all=0,scoredTotal=0;
for(const meta of years){
 const d=json('data/quizzes/tnusrb-pc-'+meta.year+'.json');
 const entry=cat.entries.find(e=>e.year===meta.year);
 assert.ok(entry,'Missing '+meta.year+' catalogue entry');
 assert.equal(d.schemaVersion,1);
 assert.equal(d.year,meta.year);
 assert.equal(d.bookletSeries,meta.series);
 assert.equal(d.questionCount,meta.count);
 assert.equal(d.questions.length,meta.count);
 assert.equal(d.provisionallyScorable,meta.scored);
 assert.equal(d.ungraded,meta.count-meta.scored);
 assert.equal(entry.total,meta.count);
 assert.equal(entry.typed,meta.count);
 assert.equal(entry.scorable,meta.scored);
 assert.equal(entry.link,'tnusrb-pc-quiz.html?year='+meta.year);
 assert.ok(d.sourceNote.includes('not a visually certified verbatim original booklet'));
 assert.deepEqual(d.questions.map(q=>q.number),Array.from({length:meta.count},(_,i)=>i+1));
 assert.deepEqual(d.questions.filter(q=>q.figureRef).map(q=>q.number),meta.figures);
 const disputed = meta.year===2019 ? [55,64,69,71,72] : meta.year===2020 ? [4,5,34] : [];
 assert.deepEqual(d.questions.filter(q=>q.studyAnswerReliability==='disputed').map(q=>q.number),disputed,
  'Contested workbook answers must be explicitly identified for '+meta.year);
 for (const n of disputed) {
  const item=d.questions[n-1];
  assert.ok(['ungraded_source_dispute','ungraded_all_options_accepted'].includes(item.scoringStatus));
  assert.deepEqual(item.acceptedAnswers,[]);
  assert.ok(item.editorialNote?.length>20,'Source dispute explanation required at Q'+n);
 }
 assert.equal(d.questions.filter(q=>q.scoringStatus==='provisional_key').length,meta.scored);
 for(const q of d.questions){
  assert.ok(q.question.trim()&&q.source&&q.topic&&q.section,meta.year+' Q'+q.number+' text and source');
  for(const l of ['A','B','C','D']){
   assert.ok(q.options[l].trim(),meta.year+' Q'+q.number+' option '+l);
   assert.ok(q.optionExplanations[l].trim(),meta.year+' Q'+q.number+' explanation '+l);
  }
  assert.ok(Array.isArray(q.acceptedAnswers));
  assert.ok(Array.isArray(q.studyAnswer));
  if(q.figureRef){
   assert.equal(q.figurePath,'assets/tnusrb-pc/'+q.figureRef+'.webp');
   const img=readFileSync(new URL('../'+q.figurePath,import.meta.url));
   assert.equal(img.toString('ascii',8,12),'WEBP');
   assert.ok(img.length>1000);
  }
  if(meta.year!==2022){
   const mirror=meta.year===2019?'BCBDADACADDBAXAABDCDDACDBCCBAXBBACBBABXACCXACCCABABDABBXBDCCCABAABCCAXDBDBXADCCA':'CADXAAABDCCBBBCAAAAABCDDAACACBBDBXCDABACBBABBBCBCABACDDCBCCCDBCDBDBBCBBBDBABCDAD';
   const key=mirror[q.number-1];
   assert.equal(q.mirrorToken,key);
   const blocked=disputed.includes(q.number)||key==='X'||q.studyAnswer.join('')!==key;
   assert.deepEqual(q.acceptedAnswers,blocked?[]:[key]);
   assert.equal(q.scoringStatus,key==='X'?'ungraded_all_options_accepted':blocked?'ungraded_source_dispute':'provisional_key');
   assert.ok(q.studyAnswer.every(a=>['A','B','C','D'].includes(a)));
  }else{
   assert.deepEqual(q.studyAnswer,[]);
   assert.ok(q.acceptedAnswers.length>0 && q.acceptedAnswers.every(a=>['A','B','C','D'].includes(a)));
   if([17,25].includes(q.number)) assert.equal(q.scoringStatus,'ungraded_all_options_accepted','No mark for ALL');
   else assert.equal(q.scoringStatus,'provisional_key','Other 2022 items are provisionally marked');
  }
 }
 all+=d.questionCount;scoredTotal+=d.provisionallyScorable;
}
const reviewed=json('data/quizzes/tnusrb-pc-2019.json');
assert.equal(reviewed.paperAudit.minutes,80);
assert.equal(reviewed.paperAudit.keyCellsCompared,320);
assert.equal(reviewed.paperAudit.comparisonCount,73);
assert.deepEqual(reviewed.paperAudit.recoveredGrades,[3,28,66]);
for(const n of reviewed.paperAudit.recoveredGrades) assert.deepEqual(reviewed.questions[n-1].acceptedAnswers,['B']);
for(const q of reviewed.questions) assert.equal(reviewed.paperAudit.keyRows[q.number][1].replace('ABCD','X'),q.mirrorToken);
const y20=json('data/quizzes/tnusrb-pc-2020.json');
assert.match(y20.questions[3].question,/Thermometer/,
 'Retain the supplied Q4 transcription; never silently rewrite a contested original label');
assert.match(y20.questions[3].editorialNote,/Hydrometer/,
 'Q4 must explain why Archimedes applies to a hydrometer, not a thermometer');
assert.equal(y20.paperAudit.comparisonCount,78);
assert.deepEqual(y20.paperAudit.recoveredGrades,[35,39]);
assert.deepEqual(y20.paperAudit.disputedPositions,[5,56]);
assert.equal(y20.paperAudit.finalRevisions.length,4);
for(const n of [35,39]) assert.deepEqual(y20.questions[n-1].acceptedAnswers,[n===35?'C':'A']);
for(const q of y20.questions) assert.equal(y20.paperAudit.keyRows[q.number][3].replace('ABCD','X'),q.mirrorToken);
const y22=json('data/quizzes/tnusrb-pc-2022.json');
const q=n=>y22.questions[n-1];
assert.deepEqual(q(17).acceptedAnswers,['A','B','C','D']);
assert.deepEqual(q(25).acceptedAnswers,['A','B','C','D']);
assert.deepEqual(q(48).acceptedAnswers,['B','C']);
assert.deepEqual(q(108).acceptedAnswers,['A','B']);
assert.equal(q(108).scoringStatus,'provisional_key');
assert.equal(y22.paperAudit.minutes,160);
assert.equal(y22.paperAudit.keyCellsCompared,600);
assert.equal(y22.paperAudit.finalRevisions.length,16);
assert.equal(y22.paperAudit.tamilMinimum,32);
assert.equal(y22.paperAudit.mainMinimum,25);
for(const item of y22.questions) assert.deepEqual(y22.paperAudit.keyRows[item.number][0],item.acceptedAnswers);
assert.equal(all,310);
assert.equal(scoredTotal,289);
const html=read('tnusrb-pc-quiz.html'),js=read('assets/js/tnusrb-pc-quiz.js');
for(const value of ['id="questionText"','id="palette"','id="feedback"','id="resultList"','id="start"','id="finish"','id="check"','id="prev"','id="next"','id="mode"','tnusrb-pc-quiz.js']){
 assert.ok(html.includes(value),'Missing quiz UI '+value);
}
for(const v of ["['2019', '2020', '2022']","q.scoringStatus === 'provisional_key'","localStorage.setItem","aria-pressed","sourcePaperUrl","window.confirm"]){
 assert.ok(js.includes(v),'Missing scoring / accessibility control '+v);
}
assert.ok(!js.includes('innerHTML'),'Question/source wording must be DOM text');
for (const control of ["q.studyAnswerReliability === 'disputed'",'Option-by-option worked solutions are withheld',
 'Source limitation: ', 'Invalid disputed-answer review guard'])
 assert.ok(js.includes(control),'Disputed answers and source cautions must be handled: '+control);
const lib=read('assets/js/typed-pyq-catalog.js');
assert.ok(lib.includes("fetchJSON('data/quizzes/tnusrb-pc-catalog.json')"));
assert.ok(lib.includes("Police Constable"));
assert.ok(read('pyq-hub.html').includes('"tnusrb-pc-catalog"'));
assert.ok(JSON.parse(read('data/quizzes/tnusrb-pc-catalog.json')).entries.some(e=>e.link==='tnusrb-pc-quiz.html?year=2022'));
assert.ok(read('tnusrb.html').includes('tnusrb-pc-quiz.html?year=2019'));
// Total library counts now include CDS in addition to TNUSRB; do not gate deployment on stale marketing copy.
const typedLibrary=read('pyq-typed-library.html');
assert.ok(lib.includes("fetchJSON('data/quizzes/cds-gk/index.json')"));
assert.ok(typedLibrary.includes('tnusrb')||typedLibrary.includes('TNUSRB'),'TNUSRB must remain discoverable');
assert.ok(lib.includes("fetchJSON('data/quizzes/tnusrb-pc-catalog.json')"),'Four police constable papers must remain loaded');
assert.ok(read('sitemap.xml').includes('/tnusrb-pc-quiz.html'));
console.log('PASS TNUSRB PC: 310 questions, 289 provisional grades, 21 exclusions and all source diagrams.');

require('./test_tnusrb_pc_2025_quiz.cjs');
require('./test_tnusrb_pc_2023_quiz.cjs');
require('./test_tnusrb_pc_2018_quiz.cjs');
require('./test_tnusrb_pc_2017_quiz.cjs');
const pc17=cat.entries.find(e=>e.year===2017);
assert.equal(pc17.scorable,78);
for(const f of ['tnusrb.html','tnusrb/previous_year_questions.html','pyq-hub.html','sitemap.xml'])assert.ok(read(f).includes(pc17.link));
const pc18=cat.entries.find(e=>e.year===2018);
assert.equal(pc18.scorable,72);
for(const f of ['tnusrb.html','tnusrb/previous_year_questions.html','pyq-hub.html','sitemap.xml'])assert.ok(read(f).includes(pc18.link));
const pc23=cat.entries.find(e=>e.year===2023);
assert.equal(pc23.scorable,147);
for(const f of ['tnusrb.html','tnusrb/previous_year_questions.html','pyq-hub.html','sitemap.xml'])assert.ok(read(f).includes(pc23.link));

require('./test_tnusrb_pc_2012_quiz.cjs');
const pc12=cat.entries.find(e=>e.year===2012);
assert.equal(pc12.scorable,70);
for(const f of ['tnusrb.html','tnusrb/previous_year_questions.html','pyq-hub.html','sitemap.xml'])assert.ok(read(f).includes(pc12.link));

require('./test_tnusrb_pc_2010_quiz.cjs');
const pc10=cat.entries.find(e=>e.year===2010);
assert.equal(pc10.scorable,77);
for(const f of ['tnusrb.html','tnusrb/previous_year_questions.html','pyq-hub.html','sitemap.xml'])assert.ok(read(f).includes(pc10.link));

require('./test_tnusrb_pc_2009_quiz.cjs');
const pc09=cat.entries.find(e=>e.year===2009);
assert.equal(pc09.scorable,70);
for(const f of ['tnusrb.html','tnusrb/previous_year_questions.html','pyq-hub.html','sitemap.xml'])assert.ok(read(f).includes(pc09.link));

require('./test_tnusrb_fireman_2008_quiz.cjs');
const fire=json('data/quizzes/tnusrb-fireman-catalog.json').entries[0];
assert.equal(fire.categoryName,'Fireman');assert.equal(fire.scorable,76);assert.ok(!cat.entries.some(e=>e.year===2008));
for(const f of ['tnusrb.html','tnusrb/previous_year_questions.html','pyq-hub.html','sitemap.xml'])assert.ok(read(f).includes(fire.link));

// Published PC archive counts must agree with the actual primary typed catalog.
const typedPC=cat.entries.reduce((s,e)=>s+e.typed,0),gradedPC=cat.entries.reduce((s,e)=>s+e.scorable,0);
for(const page of ['tnusrb.html','tnusrb/previous_year_questions.html']){
 const content=read(page);
 assert.ok(content.includes(typedPC+' typed PC positions')||content.includes(typedPC+' typed positions'),page+' typed count');
 assert.ok(content.includes(gradedPC+' indicative practice grades'),page+' grade count');
 for(const year of [2019,2020]){const e=cat.entries.find(x=>x.year===year);assert.ok(content.includes(year+' ('+e.scorable+'/'+e.total+')'));}
 assert.ok(content.includes('3 August 2008')&&content.includes('5 October 2008 Fireman booklet')&&content.includes('No incomplete source is counted as a typed quiz.'));
}
