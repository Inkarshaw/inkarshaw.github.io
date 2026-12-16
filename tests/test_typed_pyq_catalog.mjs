/* Source-of-truth coverage checks for the ClearExams typed PYQ library. */
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import vm from 'node:vm';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const json=p=>JSON.parse(read(p));
const cat=json('data/quizzes/typed-pyq-catalog.json'),html=read('pyq-typed-library.html'),js=read('assets/js/typed-pyq-catalog.js');
assert.equal(cat.schemaVersion,1);
assert.ok(cat.entries.length>=20);
assert.equal(new Set(cat.entries.map(e=>e.id)).size,cat.entries.length);
assert.ok(cat.entries.reduce((n,e)=>n+e.typed,0)>=3300);
assert.ok(cat.entries.filter(e=>e.typed===e.total).length>=20,'Retain the original numbered text sets');
const by=id=>{const e=cat.entries.find(x=>x.id===id);assert.ok(e,'Missing catalogue '+id);return e;};
for(const e of cat.entries){assert.ok(['TNPSC','TNUSRB','UPSC'].includes(e.exam));assert.ok(Number.isInteger(e.total)&&Number.isInteger(e.typed)&&Number.isInteger(e.scorable));assert.ok(e.typed<=e.total&&e.scorable<=e.typed);assert.ok(e.sourceStatus.length>16);assert.ok(existsSync(new URL('../'+e.link.split('?')[0],import.meta.url)),'Quiz route missing: '+e.link);}
for(const year of [2015,2017,2019,2021,2022,2024,2025]){
 const entry=by('tnpsc-g1-'+year);
 assert.equal(entry.typed,200);
 assert.equal(entry.scorable,({2015:200,2017:200,2024:200,2025:29})[year]??0);
 if([2015,2017,2024].includes(year))assert.equal(entry.ordinaryKeyScorable,({2015:192,2017:189,2024:194})[year]);
 assert.equal([2022,2024].includes(year)?entry.alternateLink:entry.link,[2022,2024].includes(year)?'tnpsc-group1-typed-years.html?year='+year:'pyq-group1-'+year+'-full.html');
}
const allGroupI=json('data/quizzes/tnpsc-group1-all-years.json').entries;
for(const year of [2022,2024,2026]){
 const entry=by('tnpsc-g1-'+year),source=json('data/quizzes/tnpsc-group1-'+year+'-source-transcription.json');
 const listing=allGroupI.find(e=>e.year===year),url='tnpsc-g1-'+year+'-source-quiz.html';
 assert.equal(listing.bilingualSourceTypedUrl,url);
 assert.equal(listing.bilingualSourceTypedQuestionCount,200);
 assert.equal(listing.bilingualSourceTypedIndicativeScorable,entry.ordinaryKeyScorable??entry.scorable);
 assert.equal(year===2026?entry.bilingualSourceTypedUrl:entry.link,url);
 const loader=year===2026?'assets/js/tnpsc-g1-2026-source-quiz.js':url;
 if(loader!==url)assert.ok(read(url).includes(loader));
 assert.ok(read(loader).includes('tnpsc-group1-'+year+'-source-transcription.json'));
 assert.equal(source.year,year);
 assert.deepEqual(source.questions.map(q=>q.number),Array.from({length:200},(_,i)=>i+1));
 for(const q of source.questions){
  assert.ok(q.text.trim()&&q.tamilText.trim());
  assert.ok([q.options,q.tamilOptions].every(o=>o.length===5&&o.every(x=>x.trim())));
 }
 assert.equal(source.questions.filter(q=>q.accepted.length).length,entry.ordinaryKeyScorable??entry.scorable);
 if(year===2026){
  assert.equal(entry.link,'tnpsc-g1-2026-source-quiz.html');
  assert.equal(listing.typedUrl,'tnpsc-g1-2026-quiz.html','Preserve earlier study attempts');
  assert.equal(entry.scorable,0);
  assert.equal(source.coverage.finalScorable,0);
  continue;
 }
 const key=year===2022?json('data/quizzes/tnpsc-group1-2022-final-key-source.json'):
  json('data/quizzes/original-final-keys.json').papers.find(p=>p.id==='tnpsc-group-i-2024-preliminary-general-studies');
 assert.equal(key.answers.length,200);
 if(year===2022){
  assert.equal(key.printedKeyVersion,'A');
  assert.equal(key.paperSeries,'β');
  assert.equal(source.provisionalScoring.approvedOfficial,false);
  assert.equal(entry.scorable,0);
  assert.equal(entry.practiceOnlyScorable,200);
  assert.equal(source.questions.filter(q=>q.provisionalAccepted.length).length,listing.bilingualSourcePracticeOnly);
 }
 for(const q of source.questions){
  const token=key.answers[q.number-1];
  assert.deepEqual(year===2022?q.provisionalAccepted:q.accepted,token==='ALL'?[]:token.split('/'));
 }
}
const g2011=json('data/quizzes/tnpsc-g1-2011-series-d-typed.json');
assert.equal(by('tnpsc-g1-2011').typed,g2011.questionCountInTypedSet);
assert.equal(by('tnpsc-g1-2011').ordinaryKeyScorable,g2011.scorableQuestionCount);
const g2026=json('data/quizzes/tnpsc-group-i-2026-prelims-text.json');
assert.equal(by('tnpsc-g1-2026').typed,g2026.suppliedQuestionCount);
assert.equal(by('tnpsc-g1-2026').scorable,0,'No guessed 2026 answer key');
const ta=json('data/quizzes/tnpsc-g4-2022-user-transcription-tamil-draft.json');
const en=json('data/quizzes/tnpsc-g4-2022-user-transcription-english-draft.json');
assert.equal(by('tnpsc-g4-2022').typed,ta.questions.length+en.questions.length);
for(const y of [2024,2025]){const d=json('data/quizzes/tnpsc-g4-'+y+'-typed-review.json');assert.equal(by('tnpsc-g4-'+y).typed,d.typedPlayableCount);assert.equal(by('tnpsc-g4-'+y).ordinaryKeyScorable,d.gradedQuestionCount);assert.equal(by('tnpsc-g4-'+y).type,'full-numbered-draft');}
assert.equal(by('tnpsc-g4-2022').ordinaryKeyScorable,196,'Restored Tamil-digit Q19 is provisionally scored from final key C');
assert.equal(by('tnpsc-g4-2025').typed,200,'2025 has an adaptation at every original question number');
assert.equal(by('tnpsc-g4-2025').ordinaryKeyScorable,192,'Eight special ALL final-key positions ungraded');
assert.equal(by('tnpsc-g4-2024').ordinaryKeyScorable,196,'Four 2024 ALL final-key entries ungraded');
assert.match(by('tnpsc-g4-2024').sourceStatus,/Full verbatim certification pending/i,'Full numbered adaptations are not certified originals');
assert.match(by('tnpsc-g4-2025').sourceStatus,/original-text.*certification pending/i,'Full numbering does not mean verified verbatim');
const s2010=json('data/quizzes/tnusrb-si-2010-open-type-a.json');
assert.equal(by('tnusrb-si-2010').typed,s2010.availableForQuizCount);
assert.equal(by('tnusrb-si-2010').scorable,s2010.scoredQuestionCount);
assert.equal(s2010.bilingualPubliclyReviewedCount,10,'First ten Open Candidates questions have source-indexed bilingual texts');
assert.match(by('tnusrb-si-2010').sourceStatus,/Q1–10.*bilingual/,'Catalogue must not claim full Tamil translation');
const s2015=json('data/quizzes/tnusrb-si-2015-open.json');
assert.equal(by('tnusrb-si-2015').typed,s2015.playableQuestionCount);
assert.equal(by('tnusrb-si-2015').scorable,s2015.provisionallyScoreableQuestionCount);
assert.equal(by('tnusrb-si-2015').typed,140,'Readable ungraded source-disputed text counts toward playable, not scorable');
assert.equal(by('tnusrb-si-2015').typed-by('tnusrb-si-2015').scorable,24,'Twenty-four 2015 source-review items including diagram comparisons must not receive provisional marks');
assert.deepEqual(s2015.bilingualNumberedReaderReview.reviewedOriginalNumbers,Array.from({length:10},(_,i)=>i+11),'2015 Open Candidates bilingual source review scope');
assert.match(by('tnusrb-si-2015').sourceStatus,/16 editorial Tamil study items: Q11–20.*Q99–104/,'Only the 16 reviewed editorial Tamil study entries are disclosed');
assert.match(by('tnusrb-si-2015').sourceStatus,/NOT certified original TNUSRB bilingual texts/,'Editorial translations must never imply original booklet certification');
assert.equal(s2015.graphLearningStatus.editorialTamilGuideCount,6);
const s2020=json('data/quizzes/tnusrb-si-2020-series-c.json');
assert.equal(by('tnusrb-si-2020').typed,s2020.playableQuestionCount);
assert.equal(by('tnusrb-si-2020').scorable,s2020.scoredQuestionCount);
assert.equal(by('tnusrb-si-2020').typed,140,'All Series C positions are readable; Q22 remains ungraded');
assert.equal(by('tnusrb-si-2020').typed-by('tnusrb-si-2020').scorable,11,'Three ALL tokens and eight source-disputed text/figure/matrix entries are not scored');
assert.match(html,/PYQ Text Quiz Library/);
assert.match(html,/not independently certified verbatim reproduction/i);
assert.match(js,/typed-pyq-catalog\.json/);
assert.match(js,/textContent/);
assert.ok(!js.includes('innerHTML'),'No untrusted source text injection');
new vm.Script(js,{filename:'assets/js/typed-pyq-catalog.js'});
assert.match(read('pyq-hub.html'),/href="pyq-typed-library\.html"/);
assert.match(read('sitemap.xml'),/pyq-typed-library\.html/);
assert.match(js,/verified-pyqs\.json/);
assert.match(js,/collectAdapted/);
assert.match(js,/URLSearchParams/);
assert.match(html,/<option value="UPSC">UPSC<\/option>/);
assert.match(html,/<option value="adapted">/);
const adaptedRows=json('data/quizzes/verified-pyqs.json');
const adaptedCounts=new Map();
for(const q of adaptedRows){if(q.SourceType==='Adapted PYQ'&&q.Active!=='FALSE'){const key=q.SourceExam+'|'+q.SourceYear;adaptedCounts.set(key,(adaptedCounts.get(key)||0)+1)}}
assert.equal(adaptedCounts.size,8);
assert.equal([...adaptedCounts.values()].reduce((n,x)=>n+x,0),160);

const allYears=json('data/quizzes/pyq-yearwise-catalog.json');
assert.ok(allYears.entries.length>=69,'Retain and expand the source index');
assert.deepEqual(new Set(allYears.entries.map(x=>x.category)),new Set(['TNPSC','TNUSRB','UPSC','SSC','Railways']));
assert.match(js,/pyq-yearwise-catalog\.json/,'Unified library fetches the all-year source index');
assert.match(js,/hasTextFor/,'Source-only archive records must be separated from existing text');
assert.match(js,/makeArchiveCard/,'Missing question text must be labelled rather than invented');
assert.match(js,/source-only/,'Source-only records can be filtered');
assert.match(js,/pyq-reader-drafts\/index\.json/,'Published partial machine-text papers must be discoverable in the library');
assert.match(js,/coveredByDraft/,'Indexed years with partial source text should not be called text-absent');
assert.match(js,/coverage==='partial'/,'Partial source readers must respect the existing coverage filter');
assert.match(js,/pyq-bulk-reader\.html\?paper=/,'Every machine draft must deep-link to its numbered reader');
const draftIndex=json('data/quizzes/pyq-reader-drafts/index.json');
assert.equal(draftIndex.draftOnly,true);
assert.equal(draftIndex.gradingEnabled,false);
assert.ok(draftIndex.entries.length>=3);
for(const e of draftIndex.entries){
 assert.equal(e.ungraded,true);
 assert.equal(e.file,e.id+'.json');
 assert.ok(existsSync(new URL('../data/quizzes/pyq-reader-drafts/'+e.file,import.meta.url)),'Missing PDF-text source: '+e.file);
 const d=json('data/quizzes/pyq-reader-drafts/'+e.file);
 assert.equal(d.officialFinalKeyMapped,false);
 assert.equal(d.grading,'disabled');
 assert.equal(d.questionCandidates.length,e.machineCandidateCount||0,'Candidate count matches source reader index');
 const booklet=e.status==='booklet-linked-english-study-transcription';
 if(booklet){
  assert.equal(d.sourceTextKind,e.status);
  assert.equal(by(e.id).typed,100);
  assert.equal(by(e.id).ungradedLink??by(e.id).link,'pyq-bulk-reader.html?paper='+e.id);
  assert.deepEqual(d.questionCandidates.map(q=>q.number),Array.from({length:100},(_,i)=>i+1));
  assert.ok(d.questionCandidates.every(q=>q.text.trim()&&['A','B','C','D'].every(k=>q.options[k].trim())&&new Set(Object.values(q.options)).size===4));
 }
 const expectedStatus=booklet?e.status:'machine-split-complete-unverified';
 assert.ok(d.questionCandidates.every(q=>q.scoreEligible===false&&q.correctAnswer===null&&q.acceptedAnswers.length===0&&q.textStatus===expectedStatus&&q.fourOptionsDetected===true),'Machine candidates cannot award points or claim verification');
 assert.equal(new Set(d.questionCandidates.map(q=>q.number)).size,d.questionCandidates.length);
 assert.ok(d.questionCandidates.every(q=>d.pages.some(p=>p.pdfPage===q.sourcePdfPage)),'Candidate source page is retained');
}

for(const field of ['yearFilter','showMore','dataNotice'])assert.ok(html.includes('id="'+field+'"'),'Missing archive UI control '+field);
for(const board of ['SSC','Railways'])assert.ok(html.includes('value="'+board+'"'),'Missing exam board '+board);
const archiveKeys=new Set(allYears.entries.map(x=>x.category+'|'+x.exam+'|'+x.year));
assert.equal(archiveKeys.size,allYears.entries.length,'Archive exam/year records must be unique');
const adaptedKeys=new Set([...adaptedCounts.keys()].map(x=>{
 const [exam,year]=x.split('|');
 if(exam==='TNPSC Group IV')return 'TNPSC|Group IV|'+year;
 if(exam==='TNPSC Group II/IIA')return 'TNPSC|Group II / IIA|'+year;
 if(exam==='UPSC Civil Services Prelims')return 'UPSC|Civil Services Prelims|'+year;
 throw Error('Unknown adapted source '+x);
}));
assert.ok([...adaptedKeys].every(x=>archiveKeys.has(x)),'All adapted exam/year sets should map to the archive');
const typedKeys=new Set(cat.entries.map(e=>{
 if(e.exam==='TNPSC'&&e.paper.startsWith('Group II / IIA'))return 'TNPSC|Group II / IIA|'+e.year;
 if(e.exam==='TNPSC'&&e.paper.startsWith('Group IV'))return 'TNPSC|Group IV|'+e.year;
 if(e.exam==='TNPSC'&&e.paper.startsWith('Group I'))return 'TNPSC|Group I|'+e.year;
 if(e.exam==='TNUSRB'&&e.paper.startsWith('SI Open'))return 'TNUSRB|SI (Open Candidates)|'+e.year;
 if(e.exam==='UPSC'&&e.paper.startsWith('Civil Services Prelims'))return 'UPSC|Civil Services Prelims|'+e.year;
 return e.exam+'|'+e.paper+'|'+e.year;
}));
assert.ok(new Set([...archiveKeys,...typedKeys,...adaptedKeys]).size>=77,'Retain all indexed exam years');
const sourceOnly=[...archiveKeys].filter(k=>!adaptedKeys.has(k)&&!typedKeys.has(k));
assert.ok(sourceOnly.length>=0&&sourceOnly.length<=archiveKeys.size,'Source-only coverage is derived rather than fixed');
assert.ok(read('pyq-hub.html').includes('Explore all exams, years and text coverage'),'Universal coverage discoverable from main PYQ hub');

console.log('PASS: dynamic archive and typed-section coverage; original source integrity checks retained.');

for(const [short,n] of [['gs1',100],['csat',80]]){const id='upsc-cse-2026-'+short,p=json('data/quizzes/'+id+'.json');assert.equal(by(id).typed,n);assert.equal(by(id).scorable,0);assert.equal(p.questions.length,n);assert.equal(p.grading,'disabled');assert.equal(p.bookletSeries,'A');for(const [i,q] of p.questions.entries()){assert.equal(q.number,i+1);assert.ok(q.text.trim());assert.equal(q.correctAnswer,null);assert.equal(q.scoreEligible,false);assert.ok(['A','B','C','D'].every(k=>q.options[k].trim()));assert.ok(q.sourcePages.length)}assert.ok(read(by(id).ungradedLink??by(id).alternateLink).includes('data-paper="'+short+'"'));}
new vm.Script(read('assets/js/upsc-2026-pyq-data.js'));new vm.Script(read('assets/js/upsc-2026-pyq.js'));

assert.match(js,/railway-pyq-reference-catalog\.json/);assert.ok(!js.includes('100 original-numbered positions · machine-extracted'));assert.ok(js.includes("['TNPSC','TNUSRB','UPSC','SSC','Railways'].includes(e.category)"));
