/* Independent scoring exception audit; a typed question is not automatically gradable. */
import {sourceCautiousCount, auditRouteMatches} from '../scripts/pyq-review-scope.mjs';
import {checkCurrentMode} from './pyq-current-modes.mjs';
import './test_pyq_release_key_inputs.mjs';
import './test_tnusrb_si_2025_quiz.mjs';
import './test_tnusrb_si_2025_revised_quiz.mjs';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const json = p => JSON.parse(read(p));
const cat = json('data/quizzes/typed-pyq-catalog.json');
const review = json('data/quizzes/pyq-scoring-review.json');
const by = id => { const p = review.papers.find(x => x.id === id); assert.ok(p, 'Missing paper ' + id); return p; };
const numbers = list => list.map(x => typeof x === 'number' ? x : x.number).sort((a,b)=>a-b);
const match = (id, expectedAll, expectedDisputes, expectedUnmapped=0) => {
 const r=by(id),c=cat.entries.find(e=>e.id===id); assert.ok(c);
 assert.ok(auditRouteMatches(r,c),id+' audited route');
 assert.equal(r.playable,c.typed,id+' playable');
 assert.equal(r.provisionallyScorable,sourceCautiousCount(c),id+' scorable');
 assert.equal(r.notScored,c.typed-sourceCautiousCount(c),id+' ungraded');
 assert.equal(r.notMappedToQuestionText,expectedUnmapped,id+' unmapped');
 assert.deepEqual(numbers(r.specialAllNumbers),numbers(expectedAll),id+' ALL');
 assert.deepEqual(numbers(r.sourceDisputes),numbers(expectedDisputes),id+' disputes');
 assert.equal(new Set([...r.specialAllNumbers,...r.sourceDisputes.map(q=>q.number)]).size,
              r.specialAllNumbers.length+r.sourceDisputes.length,id+' duplicate categories');
 assert.equal(r.notScored,r.notMappedToQuestionText+r.specialAllNumbers.length+r.sourceDisputes.length);
 assert.ok(existsSync(new URL('../'+r.quizUrl.split('?')[0],import.meta.url)),id+' quiz route');
 assert.ok(r.answerKeyEvidence.length>30 && r.reviewNextStep.length>30,id+' review rationale');
};
assert.equal(review.schemaVersion,1);
assert.match(review.updatedOn,/^\d{4}-\d{2}-\d{2}$/);
assert.ok(review.updatedOn<=cat.updatedOn,'The source-cautious register cannot postdate the catalog');
assert.equal(review.papers.length,8);
assert.equal(new Set(review.papers.map(p=>p.id)).size,8);
const previouslyAudited=new Set(review.papers.map(p=>p.id));
assert.ok([...previouslyAudited].every(id=>cat.entries.some(e=>e.id===id)), 'Retain the original eight-paper scoring audit without silently broadening its scope');
const newTyped=cat.entries.filter(e=>!previouslyAudited.has(e.id));
const group2Readers = ['general-tamil-ccse2-2at', 'general-english-ccse2-2ae', 'gs-ccse2-2at']
 .map(section => 'tnpsc-group-ii-iia-2025-' + section + '-reviewed');
const requiredNew = [...group2Readers,...[2015,2017,2019,2021,2022,2024,2025].map(y=>'tnpsc-g1-'+y),'upsc-cse-2026-csat','upsc-cse-2026-gs1'];
assert.ok(requiredNew.every(id=>newTyped.some(e=>e.id===id)), 'Retain every previously indexed paper');
assert.equal(new Set(cat.entries.map(e=>e.id)).size,cat.entries.length,'No duplicate catalog IDs');
const group1Years=json('data/quizzes/tnpsc-group1-all-years.json');
const draftRoot='data/quizzes/pyq-reader-drafts/';
const sourceIndex=json(draftRoot+'index.json');
const editorialIndex=json(draftRoot+'editorial-source-pages/index.json');
const sourceById=new Map(sourceIndex.entries.map(e=>[e.id,e]));
const editorialById=new Map(editorialIndex.entries.map(e=>[e.id,e]));
const archive=json('data/quizzes/pyq-yearwise-catalog.json').entries;
const groupIV=cat.entries.filter(e=>e.exam==='TNPSC'&&e.paper.startsWith('Group IV'));
assert.deepEqual(groupIV.map(e=>e.year).sort(),[2012,2013,2014,2016,2018,2019,2022,2024,2025]);
for(const entry of groupIV){
 const row=archive.find(e=>e.category==='TNPSC'&&e.exam==='Group IV'&&e.year===entry.year);
 assert.equal(row.textQuiz,entry.link);
 assert.equal(row.scorable,sourceCautiousCount(entry));
 assert.equal(entry.typed,200);
 assert.equal(entry.total,200);
}
for(const entry of newTyped){
 if(checkCurrentMode(entry))continue;
 // Dedicated legacy and revised Series B tests above compare every position, key and score.
 if(entry.id==='tnusrb-si-2025-open-series-b')continue;
 if(/^tnusrb-si-202[23]-quiz\.html$|^pyq-cds-(?:i|ii)-\d{4}-(?:english|mathematics)-scored\.html$/.test(entry.link))continue;
 if(/^tnpsc-g4-201[234689]$/.test(entry.id)){
  const year=entry.year;
  const d=json('data/quizzes/'+entry.id+'-typed-review.json');
  assert.equal(entry.link,'tnpsc-g4-typed-review.html?year='+year);
  assert.equal(sourceCautiousCount(entry),d.gradedQuestionCount);
  assert.equal(d.year,year);
  assert.equal(d.practiceAudit.verbatimCertified,false);
  assert.equal(d.questions.filter(q=>q.accepted.length).length,sourceCautiousCount(entry));
  assert.deepEqual(d.questions.map(q=>q.number),Array.from({length:200},(_,i)=>i+1));
  if(year===2012){
   assert.equal(entry.keyStatus,'tentative-only');
   assert.equal(d.answerKeyUrl,null);
   assert.equal(entry.scorable,0);
   assert.ok(d.questions.every(q=>q.keyToken===null));
  }else{
   assert.equal(entry.keyStatus,'official-key-mapped-provisional');
   assert.equal(d.practiceAudit.finalKeyQuestionCount,200);
   assert.match(d.answerKeyUrl,/^https:\/\/(?:www\.)?tnpsc\.gov\.in\/Document\/Answerkeyfinalresult\//i);
   for(const q of d.questions){
    assert.match(q.keyToken,/^(?:ALL|[ABCD](?:\/[ABCD])*)$/);
    assert.deepEqual(q.accepted,q.keyToken==='ALL'||q.scoringCaution?[]:q.keyToken.split('/'));
   }
  }
  // Continue to check the earlier subset URLs even after merging their catalogue cards.
  if([2014,2016,2019].includes(year))for(const section of ['gt','gs']){
   const bank=json('data/quizzes/tnpsc-group4-'+year+'-'+section+'-scored.json');
   const draft=json(bank.sourceDraftPath);
   assert.equal(draft.id,bank.sourceDraft);
   assert.equal(bank.sourcePdf,draft.sourcePdf);
   assert.deepEqual([...bank.excludedNumbers,...bank.questions.map(q=>q.number)].sort((a,b)=>a-b),
    draft.questionCandidates.map(q=>q.number));
   for(const q of bank.questions){
    const source=draft.questionCandidates.find(item=>item.number===q.number);
    assert.equal(q.text,source.text);
    assert.ok(q.options[q.answer]&&d.questions[q.number-1].accepted.includes(q.answer),year+' Q'+q.number);
   }
   assert.ok(read('pyq-group4-'+year+'-'+section+'-scored.html').includes(entry.link));
  }
  continue;
 }

 if(entry.id==='tnpsc-group-ii-iia-2024-general-english-ccse2e-reviewed'){
  const draft=json(draftRoot+entry.id+'.json');
  const scored=json('data/quizzes/tnpsc-group2-2024-ge-scored.json');
  assert.equal(entry.link,'pyq-group2-2024-ge-scored.html');
  assert.equal(entry.scorable,scored.questions.length);
  assert.equal(scored.sourcePaperId,draft.id);
  assert.equal(scored.officialFinalKeyUrl,draft.officialFinalKeyUrl);
  const source=new Map(draft.questionCandidates.map(q=>[q.number,q]));
  for(const q of scored.questions){
   const original=source.get(q.number);assert.ok(original);
   assert.equal(original.issues.length,1,'Exclude independently cautioned source items');
   assert.equal(q.text,original.text);
   assert.equal(q.answer,draft.officialKeyReview.entries[q.number]);
  }
  assert.equal(draft.questionCandidates.length-entry.scorable,39);
  continue;
 }
 // Newly published, separately reviewed Group II / IV scored subsets.
 // Keep every excluded position out of scoring and reconcile the source text.
 if(/^pyq-group[24]-\d{4}-(?:gs|gt|ge)-scored\.html$/.test(entry.link)){
  const scored=json('data/quizzes/tnpsc-'+entry.link.slice(4).replace('.html','.json'));
  assert.equal(scored.sourceDraft,entry.id);
  assert.match(scored.gradeStatus,/^provisional-(?:source-reviewed|secondary-scan)-final-key$/);
  assert.match(scored.officialFinalKeyUrl,/^https:\/\/(?:www\.)?tnpsc\.gov\.in\/Document\/Answerkeyfinalresult\//i);
  const paths=[draftRoot+entry.id+'.json',draftRoot+entry.year+'/'+entry.id+'.json'];
  const located=paths.filter(p=>existsSync(new URL('../'+p,import.meta.url)));
  const draftPath=scored.sourceDraftPath||located[0];
  assert.ok(draftPath&&paths.includes(draftPath),entry.id+' source draft path');
  const draft=json(draftPath);
  assert.equal(draft.id,entry.id);
  assert.equal(scored.sourcePdf,draft.sourcePdf);
  assert.equal(scored.questions.length,entry.scorable);
  assert.equal(draft.questionCandidates.length,entry.typed);
  assert.equal(scored.excludedNumbers.length,entry.typed-entry.scorable);
  const source=new Map(draft.questionCandidates.map(q=>[q.number,q]));
  const all=[...scored.questions.map(q=>q.number),...scored.excludedNumbers];
  assert.equal(new Set(all).size,entry.typed,entry.id+' complete disjoint scored/excluded positions');
  assert.ok(all.every(n=>source.has(n)),entry.id+' all positions belong to the source');
  const g2e2015 = scored.booklet === 'G2E/15';
  const sourceReview = g2e2015 ? json('data/quizzes/tnpsc-group2-2015-ge-source-review-progress.json') : null;
  const corrected = new Set(sourceReview?.previouslyReportedSourceTextCorrections || []);
  if(g2e2015){
   assert.equal(sourceReview.questionRecords,scored.questions.length);
   assert.equal(sourceReview.remainingSourceTextReview.length,0);
   assert.equal(corrected.size,scored.questions.length);
   assert.ok(scored.questions.every(q=>corrected.has(q.number)),'Every scored G2E/15 item must have a recorded source review');
  }
  for(const q of scored.questions){
   const original=source.get(q.number);
   if(!g2e2015 || !corrected.has(q.number)) assert.equal(q.text,original.text);
   else {
    // The older machine/secondary draft is superseded by original-booklet corrections.
    // Keep the reviewed transcription nonempty; the dedicated G2E/15 test checks options and scoring.
    assert.ok(typeof q.text==='string' && q.text.trim(),entry.id+' reviewed stem '+q.number);
    assert.deepEqual(Object.keys(q.options).sort(),['A','B','C','D']);
    assert.ok(Object.values(q.options).every(v=>typeof v==='string'&&v.trim()),entry.id+' reviewed options '+q.number);
   }
   assert.match(q.answer,/^[A-E]$/);
   assert.ok(q.options[q.answer],entry.id+' answer must correspond to a displayed option');
  }
  assert.equal(entry.ungradedLink,'pyq-bulk-reader.html?paper='+entry.id);
  assert.ok(existsSync(new URL('../'+entry.link,import.meta.url)));
  continue;
 }
 if(entry.link==='pyq-bulk-reader.html?paper='+entry.id){
  const paths=['data/quizzes/pyq-reader-drafts/'+entry.id+'.json','data/quizzes/pyq-reader-drafts/'+entry.year+'/'+entry.id+'.json'];
  const located=paths.filter(p=>existsSync(new URL('../'+p,import.meta.url)));
  assert.equal(located.length,1,entry.id+' must have exactly one draft');
  // Match the public reader's editorial-source selection rather than auditing
  // the superseded machine-extraction draft as the displayed question set.
  const source=sourceById.get(entry.id), editorial=editorialById.get(entry.id);
  const hasEditorial=source&&editorial&&editorial.file===source.file&&editorial.sourcePdf===source.sourcePdf;
  const editorialPath=draftRoot+'editorial-source-pages/'+entry.id+'.json';
  const paper=json(hasEditorial&&existsSync(new URL('../'+editorialPath,import.meta.url))?editorialPath:located[0]);
  assert.equal(entry.scorable,0,'Ungraded reader must not award points');
  assert.equal(paper.officialFinalKeyMapped,false);
  assert.equal(paper.grading,'disabled');
  assert.equal(paper.questionCandidates.length,entry.typed);
  assert.ok(paper.questionCandidates.every(q=>q.correctAnswer==null&&q.scoreEligible===false&&(!q.acceptedAnswers||q.acceptedAnswers.length===0)),entry.id+' has no mapped scoring answer');
  assert.equal(new Set(paper.questionCandidates.map(q=>q.number)).size,entry.typed,entry.id+' unique question numbers');
  continue;
 }
 if(entry.exam==='UPSC'){
  const p=json('data/quizzes/'+entry.id+'.json');
  assert.equal(entry.scorable,0,'No UPSC provisional marks before key mapping');
  assert.equal(p.grading,'disabled');assert.equal(p.questions.length,entry.typed);
  assert.ok(p.questions.every(q=>q.correctAnswer===null&&q.scoreEligible===false));
  continue;
 }
 assert.match(entry.id,/^tnpsc-g1-\d{4}$/, 'Unknown typed paper must gain explicit scoring checks');
 const matching=group1Years.entries.find(x=>x.year===entry.year);
 assert.ok(matching&&matching.typedQuestionCount===entry.typed);
 if(matching.bilingualSourceTypedUrl){
  assert.equal(entry.link,matching.bilingualSourceTypedUrl);
  assert.equal(entry.alternateLink,matching.typedUrl);
  assert.equal(matching.provisionallyScorable,0,'The earlier English set stays ungraded');
  assert.equal(matching.bilingualSourceTypedIndicativeScorable,entry.scorable);
  assert.equal(matching.bilingualSourcePracticeOnly,entry.practiceOnlyScorable);
 }else assert.equal(matching.provisionallyScorable,entry.scorable,'Indexed year matches its own key status');
}
assert.ok(checkCurrentMode(cat.entries.find(e=>e.id==='tnpsc-g1-2026')));
const g26=json('data/quizzes/tnpsc-group-i-2026-prelims-text.json');
assert.equal(g26.keyedAnswerCount,0,'Do not invent unmapped 2026 keys');
assert.equal(g26.questions.filter(q=>q.answer!==null).length,0);
assert.deepEqual(numbers(by('tnpsc-g1-2026').additionalTextWarnings),[...g26.sourceReviewQuestionNumbers,...g26.secondaryTextReviewQuestionNumbers].sort((x,y)=>x-y));
assert.equal(g26.textReadyCount,198);
assert.equal(g26.needsReviewCount,2);
assert.equal(g26.secondaryTextReviewCount,5);
assert.match(g26.officialTentativeSource,/05_2026_CCSEI-GS\.pdf/);
match('tnpsc-g1-2026',[],[],200);
for(const y of [2024,2025]){
 const d=json('data/quizzes/tnpsc-g4-'+y+'-typed-review.json');
 match('tnpsc-g4-'+y,d.questions.filter(q=>q.keyToken==='ALL').map(q=>q.number),[]);
 assert.equal(d.verifiedQuestionCount,0,'Do not equate mapped scores with visual verbatim certification');
}
const keys=json('data/quizzes/original-final-keys.json');
const key22=keys.papers.find(p=>p.id==='tnpsc-group-iv-2022-general-tamil-general-studies');
assert.ok(key22);
const q22=[...json('data/quizzes/tnpsc-g4-2022-user-transcription-tamil-draft.json').questions,
           ...json('data/quizzes/tnpsc-g4-2022-user-transcription-english-draft.json').questions];
const missing22=q22.filter(q=>q.textStatus==='incomplete_user_transcription' ||
 ['A','B','C','D','E'].some(l=>/\[(?:not legible|not shown|missing)/i.test(q.options?.[l]||'')));
match('tnpsc-g4-2022',key22.answers.flatMap((x,i)=>x==='ALL'?[i+1]:[]),missing22.map(q=>q.number));
const repaired22=q22.find(q=>q.number===19);
assert.equal(repaired22.textStatus,'official_specimen_text_reviewed');
assert.equal(repaired22.sourceReview,'official_specimen_and_version_a_key_compared');
assert.equal(repaired22.sourcePage,7,'Q19 numerals checked against specimen page 7');
assert.match(repaired22.question,/௩௬௯/);
assert.match(repaired22.question,/௩௨௧/);
assert.match(repaired22.question,/௫௪௩/);
assert.match(repaired22.question,/௮௭௬/);
assert.equal(key22.answers[18],'C','Q19 Tamil numeral conversion agrees with official Version A key');
assert.equal(by('tnpsc-g4-2022').provisionallyScorable,196);
const g11=json('data/quizzes/tnpsc-g1-2011-series-d-typed.json');
match('tnpsc-g1-2011',g11.questions.filter(q=>q.keyStatus==='all-options-accepted-ungraded').map(q=>q.number),[]);
const s20=json('data/quizzes/tnusrb-si-2020-series-c.json');
match('tnusrb-si-2020',s20.questions.filter(q=>q.scoringStatus==='ungraded_all_correct').map(q=>q.number),
 s20.questions.filter(q=>q.scoringStatus==='ungraded_source_dispute').map(q=>q.number));
const s15=json('data/quizzes/tnusrb-si-2015-open.json');
match('tnusrb-si-2015',[],s15.questions.filter(q=>q.scoringStatus==='ungraded_source_dispute').map(q=>q.number));
const s10=json('data/quizzes/tnusrb-si-2010-open-type-a.json');
match('tnusrb-si-2010',s10.questions.filter(q=>q.scoringStatus==='ungraded_all_correct').map(q=>q.number),
 s10.questions.filter(q=>q.scoringStatus==='ungraded_source_dispute').map(q=>q.number));
const totals=review.papers.reduce((a,p)=>({
 papers:a.papers+1,playable:a.playable+p.playable,
 provisionallyScorable:a.provisionallyScorable+p.provisionallyScorable,
 notScored:a.notScored+p.notScored,
 notMappedToQuestionText:a.notMappedToQuestionText+p.notMappedToQuestionText,
 specialAllExcluded:a.specialAllExcluded+p.specialAllNumbers.length,
 sourceDisputes:a.sourceDisputes+p.sourceDisputes.length
}),{papers:0,playable:0,provisionallyScorable:0,notScored:0,notMappedToQuestionText:0,specialAllExcluded:0,sourceDisputes:0});
assert.deepEqual(totals,review.totals,'All 264 unscored positions must reconcile with source manifests');
assert.equal(totals.playable,1420);
assert.equal(totals.provisionallyScorable,1156);
assert.equal(totals.notScored,264);
assert.equal(totals.notMappedToQuestionText,200);
assert.equal(totals.specialAllExcluded,31);
assert.equal(totals.sourceDisputes,33);
const html=read('pyq-scoring-review.html'),js=read('assets/js/pyq-scoring-review.js');
for(const text of ['1,156 / 1,420','200','31','33','id="paperSelect"','id="selectedDetails"','pyq-scoring-review.js']){
 assert.ok(html.includes(text),'Review page missing '+text);
}
assert.ok(!js.includes('innerHTML'),'Never insert source-review text as HTML');
assert.ok(js.includes('cache:\'no-store\''),'Use fresh source-backed scoring register');
assert.ok(!read('pyq-typed-library.html').includes('pyq-scoring-review.html'),'Keep the audit separate from candidate listings');
console.log('PASS scoring transparency: 1,420 playable; 1,156 provisional scores; 200 unmapped; 31 special ALL; 33 source disputes, all number lists source-backed.');
