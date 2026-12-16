/* Integrity and missing-data guard for TNPSC Group IV 2024/2025 source-linked typed review. */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const keybook=JSON.parse(read('data/quizzes/original-final-keys.json'));
const html=read('tnpsc-g4-typed-review.html');
const js=read('assets/js/tnpsc-g4-typed-review.js');
assert.match(html,/not a verified full-text paper/i);
assert.match(html,/Original questions and keys are retained/i);
assert.match(html,/source page/i);
assert.match(js,/textStatus|sourceStatus/);
assert.match(js,/sourcePdfPage/);
assert.match(js,/localStorage/);
assert.match(js,/source-pdf-required/,'Source status must remain distinguishable');
assert.match(html,/allowPdfAnswers/,'Optional full original answer-sheet controls are visible');
assert.match(js,/tnpsc-g4-external-readers\.json/,'Source index must load');
assert.match(js,/externalSource/,'Missing text has an independent reading reference');
const idx=JSON.parse(read('data/quizzes/tnpsc-g4-external-readers.json'));
for(const year of [2024,2025]){const pages=idx.years[year].pages;assert.ok(pages.length>20);const numbers=pages.flatMap(p=>Array.from({length:p.end-p.start+1},(_,i)=>p.start+i));assert.deepEqual(numbers,Array.from({length:200},(_,i)=>i+1),'200 external typed-reader positions for '+year);for(const p of pages)assert.match(p.url,/^https:\/\/www\.tnpscguide\.com\/exams\/group-4\/papers\/group-4-20(24|25)-question-paper/)}
assert.match(js,/q\.accepted/,'Key mapping must respect multiple-accepted and ALL');
assert.match(js,/letter of LETTERS/,'All five A–E choices displayed when present');
assert.ok(!js.includes('innerHTML'),'Never inject OCR/user text as markup');
new vm.Script(js,{filename:'assets/js/tnpsc-g4-typed-review.js'});
const ids=[...html.matchAll(/id="([^"]+)"/g)].map(m=>m[1]);
assert.equal(ids.length,new Set(ids).size,'Duplicate DOM ids');
for(const r of js.matchAll(/\$\('([^']+)'\)/g))assert.ok(ids.includes(r[1]),'Referenced id '+r[1]+' exists');
for(const [year,expectedTyped,expectedNumbers] of [
[2024,200,Array.from({length:200},(_,i)=>i+1)],
[2025,200,Array.from({length:200},(_,i)=>i+1)]
]){
const d=JSON.parse(read('data/quizzes/tnpsc-g4-'+year+'-typed-review.json'));
const sourceKeys=keybook.papers.find(p=>p.id===d.paperId);
assert.ok(sourceKeys,'Independent official key mapping found for '+year);
assert.equal(sourceKeys.answers.length,200);
assert.equal(d.exam,'TNPSC Group IV');
assert.equal(d.year,year);
assert.equal(d.originalQuestionCount,200);
assert.equal(d.questions.length,200);
assert.equal(d.status,'incomplete-unverified-typed-draft');
assert.equal(d.verifiedQuestionCount,0,'No OCR falsely certified');
if(year===2024){
  assert.equal(d.practiceAudit.bookletQuestionCount,200);
  assert.equal(d.practiceAudit.finalKeyQuestionCount,200);
  assert.equal(d.practiceAudit.subjectCode,'003');
  assert.equal(d.practiceAudit.keyVersion,'A');
  assert.equal(d.practiceAudit.verbatimCertified,false);
  const official=JSON.parse(read('data/quizzes/original-final-keys.json')).papers.find(p=>p.id===d.paperId);
  assert.deepEqual(d.questions.map(q=>q.keyToken),official.answers);
  for(const q of d.questions){
   assert.deepEqual(q.accepted,q.keyToken==='ALL'?[]:q.keyToken.split('/'));
  }
  assert.match(d.questions[23].text,/சுரைபொரு/,'Q24 uses the source grammar example');
  assert.match(d.questions[31].text,/வாயில் இலக்கியம்/,'Q32 retains the source alternative term');
  assert.match(d.questions[51].text,/மாநகராட்சிக் கூட்டத்/,'Q52 refers to the municipal meeting');
 for(let n=85;n<=114;n++){
  const q=d.questions[n-1];
  assert.equal(q.sourceReviewStatus,'source-pdf-visual-proof-pending','2024 Q'+n+' cannot be certified as original wording');
  assert.equal(q.sourceStatus,'typed-review-needed','Q'+n+' remains an editable question draft');
  assert.match(q.transcriptionEvidence,/original scanned booklet question wording.*NOT been independently visually verified/,'New 2024 content must disclose verification boundary');
  assert.equal(q.referenceReadingURL,'https://www.tnpscguide.com/exams/group-4/papers/group-4-2024-question-paper/'+(n<=93?10:n<=101?11:n<=108?12:13));
  assert.ok(q.options&&['A','B','C','D','E'].every(k=>q.options[k]?.trim()),'Full five-option local text Q'+n);
  if(n>=101){
   assert.equal(q.language,'en');
   assert.ok(q.textTamil&&q.optionsTamil,'Bilingual General Studies question Q'+n);
   assert.equal(q.translationStatus,'editorial-translation-not-verified-against-official-Tamil');
   assert.ok(['A','B','C','D','E'].every(k=>q.optionsTamil[k]?.trim()),'Complete Tamil choices Q'+n);
  }else assert.equal(q.language,'ta');
 }
 for(const special of [86,93]){
  assert.equal(d.questions[special-1].keyToken,'ALL','Official key exception Q'+special);
  assert.deepEqual(d.questions[special-1].accepted,[],'ALL special key not single-answer scored Q'+special);
 }
 assert.equal(d.questions[87].keyToken,'B/C','Q88 dual final-key answer');
 assert.deepEqual(d.questions[87].accepted,['B','C'],'Q88 accepts both B and C');
 assert.equal(d.questions[84].options.C,'கவி காளமேகம்','Preserve cited option letter at Q85');
 assert.equal(d.questions[112].options.C,'Punjab and Haryana','Q113 keeps the original option position');
for(let n=175;n<=200;n++){
 const q=d.questions[n-1];
 assert.equal(q.number,n);
 assert.equal(q.language,'en');
 assert.equal(q.sourceStatus,'typed-review-needed');
 assert.equal(q.sourceReviewStatus,'source-pdf-visual-proof-pending');
 assert.equal(q.translationStatus,'editorial-translation-not-verified-against-official-Tamil');
 assert.equal(q.ocrCorroboratedWithIndexedSource,true);
 assert.ok(q.text?.trim()&&q.textTamil?.trim(),'Both language study stems Q'+n);
 assert.ok(['A','B','C','D','E'].every(l=>q.options?.[l]?.trim()&&q.optionsTamil?.[l]?.trim()),'Complete bilingual choices Q'+n);
 assert.match(q.transcriptionEvidence,/Not exact original scan wording/,'Do not certify verbatim original PDF Q'+n);
 const page=n<=179?21:n<=187?22:n<=196?23:24;
 assert.equal(q.referenceReadingURL,'https://www.tnpscguide.com/exams/group-4/papers/group-4-2024-question-paper/'+page);
 assert.equal(q.accepted.length,1,'Final batch has single-letter official keys Q'+n);
}
assert.deepEqual(d.questions.filter(q=>q.keyToken==='ALL').map(q=>q.number),[63,86,93,154],'Four 2024 ALL special key entries');
assert.equal(d.questions[188].options.C,'60 litres','Q189 HCF of oil volumes');
assert.equal(d.questions[189].options.C,'270','Q190 sum of cubes');
assert.equal(d.questions[194].options.C,'₹708.75','Q195 compound vs simple interest');
assert.equal(d.questions[199].options.B,'2','Q200 coding based on vowel counts');
assert.ok(d.questions.slice(100).every(q=>q.textTamil&&q.optionsTamil),'2024 GS Q101–200 now bilingual study texts');
assert.equal(d.verifiedQuestionCount,0,'Source-verbatim visual QA still incomplete');
for(let n=145;n<=174;n++){
 const q=d.questions[n-1];
 assert.equal(q.number,n);
 assert.equal(q.language,'en');
 assert.equal(q.sourceStatus,'typed-review-needed');
 assert.equal(q.sourceReviewStatus,'source-pdf-visual-proof-pending');
 assert.equal(q.translationStatus,'editorial-translation-not-verified-against-official-Tamil');
 assert.equal(q.ocrCorroboratedWithIndexedSource,true);
 assert.ok(q.text?.trim()&&q.textTamil?.trim(),'English and Tamil study stems Q'+n);
 assert.ok(['A','B','C','D','E'].every(l=>q.options?.[l]?.trim()&&q.optionsTamil?.[l]?.trim()),'Five bilingual option texts Q'+n);
 assert.match(q.transcriptionEvidence,/not verbatim/,'Do not certify original-PDF scan wording Q'+n);
 const page=n<=150?17:n<=157?18:n<=163?19:n<=171?20:21;
 assert.equal(q.referenceReadingURL,'https://www.tnpscguide.com/exams/group-4/papers/group-4-2024-question-paper/'+page);
}
assert.equal(d.questions[150].keyToken,'B/C','Q151 dual final-key entry');
assert.deepEqual(d.questions[150].accepted,['B','C'],'Q151 both options accepted');
assert.equal(d.questions[153].keyToken,'ALL','Q154 final-key ALL entry');
assert.deepEqual(d.questions[153].accepted,[],'Q154 excluded from graded denominator');
assert.equal(d.questions[146].options.C,'34 m','Longest pole from 24x18x16 m is 34m');
assert.equal(d.questions[148].options.D,'Sucrose','Phloem transport source mapping');
assert.equal(d.questions[163].options.B,'Both true; reason explains assertion','Q164 source final-key position');
assert.match(d.questions[163].editorialCaveat,/Article 249/,'Q164 State List legal clarification');
assert.equal(d.verifiedQuestionCount,0,'Edited question text is not visually certified original wording');
for(let n=115;n<=144;n++){
 const q=d.questions[n-1];
 assert.equal(q.number,n);
 assert.equal(q.language,'en');
 assert.equal(q.sourceReviewStatus,'source-pdf-visual-proof-pending');
 assert.equal(q.ocrCorroboratedWithIndexedSource,true);
 assert.equal(q.translationStatus,'editorial-translation-not-verified-against-official-Tamil');
 assert.ok(q.text?.trim()&&q.textTamil?.trim(),'Both language stems exist for Q'+n);
 assert.ok(['A','B','C','D','E'].every(l=>q.options?.[l]?.trim()&&q.optionsTamil?.[l]?.trim()),'Bilingual five-option quiz position '+n);
 assert.match(q.transcriptionEvidence,/NOT certified verbatim/,'Do not claim source visual proof for Q'+n);
 const readerPage=n===115?13:n<=122?14:n<=131?15:n<=141?16:17;
 assert.equal(q.referenceReadingURL,'https://www.tnpscguide.com/exams/group-4/papers/group-4-2024-question-paper/'+readerPage,'Numbered source link for Q'+n);
 assert.deepEqual(q.accepted,[q.keyToken],'2024 Q115–144 key positions are single letter');
}
assert.deepEqual(d.questions.slice(114,144).map(q=>q.number),Array.from({length:30},(_,i)=>i+115));
assert.match(d.questions[117].editorialCaveat,/Competition Act, 2002/,'Q118 historical MRTP nuance disclosed');
assert.equal(d.questions[125].options.C,'₹13,230','Q126 compound interest verified with key C');
assert.equal(d.questions[137].options.D,'3 : 5','Q138 ratio matches key D');
assert.equal(d.questions[142].options.A,'2000 m³','Q143 cylinder matches key A');
assert.equal(d.questions[143].options.A,'1 : 2','Q144 x:y matches key A');
assert.equal(d.questions[135].options.A,'137.5 m','Q136 canvas length');
assert.equal(d.verifiedQuestionCount,0,'Editorially adapted does not imply verbatim source review');
for(let n=55;n<=84;n++){
  const q=d.questions[n-1];
  assert.equal(q.primaryScanViewed,true,'Source PDF page was inspected for Q'+n);
  assert.equal(q.sourceReviewStatus,'source-pdf-visual-proof-pending','A scan consultation is not verbatim editorial certification');
  assert.match(q.transcriptionEvidence,/independently editorially phrased/);
  const readerPage=n<=57?6:n<=65?7:n<=74?8:9;
  assert.equal(q.referenceReadingURL,'https://www.tnpscguide.com/exams/group-4/papers/group-4-2024-question-paper/'+readerPage);
  assert.ok(q.options&&['A','B','C','D','E'].every(k=>q.options[k]?.trim()),'All five printed option positions for Q'+n);
 }
 assert.equal(d.questions[62].keyToken,'ALL');
 assert.deepEqual(d.questions[62].accepted,[],'Q63 with ALL is not a scored single-answer question');
 assert.equal(d.questions[71].keyToken,'A/D');
 assert.deepEqual(d.questions[71].accepted,['A','D'],'Q72 should accept either answer');
 assert.equal(d.questions[54].options.B,'உழைக்காதவன் செல்வம் அழியும்');
 assert.equal(d.questions[83].options.C,'குயில் பாட்டு');
}

if(year===2025){
 for(let n=43;n<=58;n++){
  const q=d.questions[n-1];
  assert.match(q.transcriptionEvidence,/adapted Tamil draft|editorially adapted Tamil draft/i,'New Q'+n+' retains editorial attribution');
  assert.match(q.sourceReviewStatus,/pending/,'New Q'+n+' is not asserted verbatim');
  assert.match(q.referenceReadingURL,/^https:\/\/www\.tnpscguide\.com\/ta\/exams\/group-4\/papers\/group-4-2025-question-paper\/[67]$/);
 }
 for(let n=59;n<=75;n++){
  const q=d.questions[n-1];
  assert.equal(q.sourceReviewStatus,'source-pdf-visual-proof-pending','Q'+n+' needs scanned-PDF proofreading');
  assert.match(q.transcriptionEvidence,/adapted Tamil text/,'Q'+n+' must clearly identify adapted wording');
  assert.match(q.referenceReadingURL,/^https:\/\/www\.tnpscguide\.com\/ta\/exams\/group-4\/papers\/group-4-2025-question-paper\/[89]$/);
}
for(let n=76;n<=100;n++){
  const q=d.questions[n-1];
  assert.equal(q.sourceReviewStatus,'source-pdf-visual-proof-pending','Q'+n+' cannot be certified as exact booklet wording');
  assert.match(q.transcriptionEvidence,/Editorial Tamil adaptation/,'Q'+n+' must disclose editorial rewriting');
  const page=n<=83?10:n<=87?11:n<=91?12:n<=96?13:14;
  assert.equal(q.referenceReadingURL,'https://www.tnpscguide.com/ta/exams/group-4/papers/group-4-2025-question-paper/'+page,'Q'+n+' source index pointer');
}
for(const n of [77,78]){
 assert.equal(d.questions[n-1].keyToken,'C/D','Multi-answer token at Q'+n);
 assert.deepEqual(d.questions[n-1].accepted,['C','D'],'Both final-key answers are valid at Q'+n);
}
const preexisting=new Set([112,113,125]);
for(let n=101;n<=125;n++){
  const q=d.questions[n-1];
  if(preexisting.has(n))continue;
  assert.equal(q.sourceReviewStatus,'source-pdf-visual-proof-pending','Q'+n+' remains an editorial draft');
  assert.equal(q.translationStatus,'editorial-translation-not-verified-against-official-Tamil','Q'+n+' Tamil translation is not falsely certified');
  assert.match(q.transcriptionEvidence,/Independent editorial English paraphrase and Tamil translation/);
  assert.ok(typeof q.textTamil==='string'&&q.textTamil.length>20,'Q'+n+' has Tamil text');
  assert.ok(['A','B','C','D','E'].every(a=>q.optionsTamil[a].trim().length>0),'Q'+n+' has Tamil options');
  const page=n<=101?14:n<=105?15:n<=110?16:n<=117?17:n<=122?18:19;
  assert.equal(q.referenceReadingURL,'https://www.tnpscguide.com/exams/group-4/papers/group-4-2025-question-paper/'+page);
}

const qAlreadyText=new Set([127,140,146,148]);
if(year===2025){
 for(let n=126;n<=150;n++){
  const q=d.questions[n-1];
  assert.ok(q.textTamil&&q.optionsTamil,'Missing bilingual text for Q'+n);
  assert.ok(['A','B','C','D','E'].every(letter=>String(q.optionsTamil[letter]||'').trim()),'Missing Tamil option Q'+n);
  assert.match(q.translationStatus,/not-verified/,'Tamil translation must be marked for review Q'+n);
  if(qAlreadyText.has(n))continue;
  assert.equal(q.primaryTextLayerReviewed,true,'Q'+n+' must have been checked against primary PDF text layer');
  assert.equal(q.sourceReviewStatus,'source-pdf-visual-proof-pending','Q'+n+' image proof outstanding');
  assert.match(q.transcriptionEvidence,/TNPSC's primary 2025 Group IV official PDF/);
  const page=n<=128?19:n<=133?20:n<=139?21:n<=148?22:23;
  assert.equal(q.referenceReadingURL,'https://www.tnpscguide.com/exams/group-4/papers/group-4-2025-question-paper/'+page);
 }
 for(let n=151;n<=175;n++){
  const q=d.questions[n-1];
  if(n===151){
   assert.ok(q.text&&q.options&&q.textTamil&&q.optionsTamil,'Adapted dice figure text is now available');
   assert.equal(q.diagramPracticeMode,'source-scan-and-text-equivalent');
   assert.equal(q.diagramReviewStatus,'source-image-checked');
   assert.match(q.figureProvenance,/official TNPSC CCSEIVGT\/2025 specimen booklet/);
   assert.equal(q.options.A,'4');
   assert.match(q.text,/\{2, 3, 5\}/);
   assert.match(q.text,/\{1, 2, 3\}/);
   assert.match(q.text,/\{6, 2, 5\}/);
   continue;
  }
  assert.ok(q.text&&q.options&&q.textTamil&&q.optionsTamil,'Missing bilingual options/stem at Q'+n);
  assert.equal(q.translationStatus,'editorial-translation-not-verified-against-official-Tamil');
  if(n===174)continue; // pre-existing 2025 English stem
  assert.equal(q.sourceReviewStatus,'source-pdf-visual-proof-pending');
  assert.match(q.transcriptionEvidence,/Independently written English study paraphrase/);
  const srcPage=n<=154?23:n<=158?24:n<=164?25:n<=168?26:n<=174?27:28;
  assert.equal(q.referenceReadingURL,'https://www.tnpscguide.com/exams/group-4/papers/group-4-2025-question-paper/'+srcPage);
}
if(year===2025){
 assert.equal(d.practiceAudit.finalKeyQuestionCount,200);
 assert.equal(d.practiceAudit.bookletQuestionCount,200);
 assert.equal(d.practiceAudit.verbatimCertified,false);
 assert.equal(d.practiceAudit.subjectCode,'496');
 assert.equal(d.practiceAudit.finalKeyPdfPage,2);
 assert.deepEqual(d.questions.map(q=>q.keyToken),sourceKeys.answers);
 for(const q of d.questions) assert.deepEqual(q.accepted,q.keyToken==='ALL'?[]:q.keyToken.split('/'));
 for(const n of [151,189]){
  const fig=d.questions[n-1].sourceFigure;
  assert.equal(fig.src,'assets/pyq-original/tnpsc-g4-2025-q'+n+'.png');
  assert.equal(fig.sourcePdfPage,d.questions[n-1].sourcePdfPage);
  assert.ok(fig.alt);
  assert.ok(readFileSync(new URL('../'+fig.src,import.meta.url)).subarray(1,4).equals(Buffer.from('PNG')));
 }
 for(const n of [90,91,92]) assert.match(d.questions[n-1].passageTamil,/சுதேசி நாவாய்ச் சங்கத்தைப் பதிவு/);
 const keyedAll=d.questions.filter(q=>q.keyToken==='ALL').map(q=>q.number);
 assert.deepEqual(keyedAll,[6,56,74,107,112,138,161,162],'All eight special final-key ALL positions');
 assert.ok(d.questions.slice(100).every(q=>q.textTamil&&q.optionsTamil),'Every 2025 GS / Aptitude position should have a Tamil study translation');
 for(let n=176;n<=200;n++){
  const q=d.questions[n-1];
  assert.ok(q.text&&q.options&&q.textTamil&&q.optionsTamil,'Missing bilingual options at Q'+n);
  if(n===192||n===200)continue; // Existing English drafts gained Tamil study text
  assert.equal(q.sourceReviewStatus,'source-pdf-visual-proof-pending','Not visually proofread: Q'+n);
  assert.match(q.translationStatus,/not-verified/);
  assert.match(q.transcriptionEvidence,/Independent editorial English adaptation/);
  const page=n<=179?28:n<=184?29:n<=188?30:n<=197?31:32;
  assert.equal(q.referenceReadingURL,'https://www.tnpscguide.com/exams/group-4/papers/group-4-2025-question-paper/'+page);
 }
 const fig=d.questions[188];
 assert.equal(fig.diagramPracticeMode,'source-scan-and-text-equivalent');
 assert.equal(fig.diagramReviewStatus,'source-image-checked');
 assert.equal(fig.keyToken,'A');
 assert.equal(fig.options.A,'6550 m²');
 assert.equal((30/2)*50+((30+20)/2)*70+(20/2)*30+(50/2)*80+(50/2)*70,6550,'Field-book numeric text equivalence matches official key');
 assert.equal(d.questions[150].keyToken,'A');
 assert.equal(d.questions[150].diagramTextEquivalenceVerifiedByReasoning,true);
 assert.equal(d.questions[188].diagramTextEquivalenceVerifiedByReasoning,true);
 assert.equal(d.verifiedQuestionCount,0,'All 200 are editorial practice texts, not visually certified verbatim');
}
for(const special of [161,162]){
 assert.equal(d.questions[special-1].keyToken,'ALL','Original final-key ALL marker at '+special);
 assert.deepEqual(d.questions[special-1].accepted,[],'ALL position excluded from provisional score');
}
assert.equal(d.questions[125].keyToken,'B/C');
 assert.deepEqual(d.questions[125].accepted,['B','C'],'Q126 has two final-key accepted answers');
 assert.equal(d.questions[137].keyToken,'ALL');
 assert.deepEqual(d.questions[137].accepted,[],'Q138 must remain ungraded');
}
assert.equal(d.questions[106].keyToken,'ALL','Q107 official ALL answer exception');
assert.deepEqual(d.questions[106].accepted,[],'Q107 is not scored');
assert.equal(d.questions[121].keyToken,'B/C','Q122 official multiple accepted answer exception');
assert.deepEqual(d.questions[121].accepted,['B','C']);
assert.match(html,/id="stemTamil"/,'Tamil separate stem display required');
assert.match(js,/q\.optionsTamil/,'Tamil answer options should render for bilingual records');
assert.match(js,/q\.sourceIssue/,'Source issues must remain available');
assert.match(js,/q\.diagramPracticeMode/,'Adapted diagrams must be labelled as text equivalents');
assert.doesNotMatch(js,/ALL accepted/,'Special ALL key must not be casually described as all choices correct');
assert.equal(d.questions[67].keyToken,'A/B/C','Multiple official answers preserved at Q68');
assert.deepEqual(d.questions[67].accepted,['A','B','C']);
assert.equal(d.questions[73].keyToken,'ALL','Q74 special official key preserved');
assert.deepEqual(d.questions[73].accepted,[],'ALL question is ungraded');
assert.equal(d.questions[55].keyToken,'ALL','Q56 official ALL key is preserved');
 assert.deepEqual(d.questions[55].accepted,[],'Q56 cannot be graded as a single correct answer');
}

assert.equal(d.typedPlayableCount,expectedTyped);
assert.deepEqual(d.questions.map(q=>q.number),Array.from({length:200},(_,i)=>i+1));
const hasText=q=>typeof q.text==='string'&&q.text.length>0;
assert.deepEqual(d.questions.filter(hasText).map(q=>q.number),expectedNumbers);
assert.equal(d.gradedQuestionCount,d.questions.filter(q=>hasText(q)&&q.accepted.length>0).length);
for(const q of d.questions){
const expected=sourceKeys.answers[q.number-1];
assert.equal(q.keyToken,expected,'Official key '+year+' Q'+q.number);
assert.deepEqual(q.accepted,expected==='ALL'?[]:expected.split('/'),'Accepted answers '+year+' Q'+q.number);
assert.ok(q.sourcePdfPage===null||(Number.isInteger(q.sourcePdfPage)&&q.sourcePdfPage>=1&&q.sourcePdfPage<=130));
if(hasText(q)){
assert.ok(q.options&&['A','B','C','D','E'].every(a=>typeof q.options[a]==='string'&&q.options[a].trim()),'Five populated options');
assert.equal(q.textStatus,'editorial-draft-requires-source-proof');
assert.equal(q.sourceStatus,'typed-review-needed');
}else{
assert.equal(q.text,null,'No generated placeholder text in data');
assert.equal(q.options,null,'No guessed options where OCR missing');
assert.equal(q.sourceStatus,'source-pdf-required');
}
}
}
assert.match(read('pyq-hub.html'),/tnpsc-g4-typed-review\.html\?year=2024/);
assert.match(read('pyq-hub.html'),/tnpsc-g4-typed-review\.html\?year=2025/);
assert.match(read('sitemap.xml'),/tnpsc-g4-typed-review\.html/);
console.log('PASS Group IV 2024/2025 source-linked typed reviews: 200 and 200 draft questions, 200 externally readable original slots each, key-mapped without fabricated local text.');


{
 const year=2019,d=JSON.parse(read('data/quizzes/tnpsc-g4-2019-typed-review.json'));
 const official=[
  'C A B B D C B B B C A D C A A A D A D C B A A B A B A C B A D C A C C C A C A B',
  'A B A A A C A A B A B C D D D C D B C D A C C B C C A A A A/D A C D A C C C A A A',
  'A B A C B D A C B C D C B D A B B B C C ALL A C C D A B A B D A D B C B C A A A B',
  'C D A C ALL C C C D A D B B A D C D D A B A B B B D B A B B B B C B C ALL B B C B ALL',
  'B C A D B C A C C C ALL C ALL ALL B D B D B D B B A C C C D ALL C A C B D C C A B D A C',
 ].join(' ').split(' ');
 const all=[101,125,155,160,171,173,174,188],cautions=[27,75,107,151,181];
 assert.equal(official.length,200);
 assert.deepEqual(d.questions.map(q=>q.keyToken),official);
 assert.equal(d.practiceAudit.subjectCode,'001');
 assert.equal(d.practiceAudit.finalKeyPdfPage,1);
 assert.equal(d.practiceAudit.keyVersion,'A');
 assert.equal(d.practiceAudit.verbatimCertified,false);
 assert.equal(d.verifiedQuestionCount,0);
 assert.equal(d.gradedQuestionCount,187);
 assert.deepEqual(d.questions.filter(q=>q.keyToken==='ALL').map(q=>q.number),all);
 assert.deepEqual(d.questions.filter(q=>q.scoringCaution).map(q=>q.number),cautions);
 assert.equal(d.questions[19].options.D,'நெய்தல் — எற்பாடு');
 assert.equal(d.questions[188].options.C,'5.24 cm');
 for(const [i,q] of d.questions.entries()){
  assert.equal(q.number,i+1);
  assert.equal(q.language,i<100?'ta':'en');
  assert.ok(q.sourcePdfPage>1&&q.text.trim());
  assert.deepEqual(Object.keys(q.options),['A','B','C','D']);
  assert.ok(Object.values(q.options).every(o=>o.trim()));
  assert.deepEqual(q.accepted,[...all,...cautions].includes(i+1)?[]:official[i].split('/'));
 }
 assert.deepEqual(d.questions[69].accepted,['A','D']);

 const ids={},saved={};
 class El {
  constructor(){this.children=[];this.events={};this.style={};this.hidden=true;}
  setAttribute(){} after(...nodes){this.afterNodes=nodes;} append(...v){this.children.push(...v);}
  replaceChildren(...v){this.children=v;} addEventListener(k,f){this.events[k]=f;}
 }
 const get=id=>ids[id]??=new El();
 async function boot(){
  vm.runInNewContext(js,{URLSearchParams,location:{search:'?year='+year},
   localStorage:{getItem:k=>saved[k]??JSON.stringify({answers:{},examKeyMode:false,correctedStudyMode:false}),setItem:(k,v)=>saved[k]=v},
   document:{getElementById:get,createElement:()=>new El(),createTextNode:text=>({textContent:text})},confirm:()=>true,window:{scrollTo(){}},
   fetch:url=>Promise.resolve({ok:true,json:()=>Promise.resolve(JSON.parse(read(url)))})});
  await new Promise(done=>setImmediate(done));assert.equal(get('quiz').hidden,false,get('loadStatus').textContent);
 }
 await boot();
 for(let n=1;n<=200;n++){
  get('palette').children[n-1].events.click();
  assert.match(get('qMeta').textContent,new RegExp('Original question '+n+' / 200'));
  assert.equal(get('pageLink').href,(n<=100?d.sourceTamilPaperUrl:d.sourcePaperUrl)+'#page='+d.questions[n-1].sourcePdfPage);
  assert.equal(get('options').children.length,5);
  const letter=official[n-1]==='ALL'?'A':official[n-1].split('/').at(-1);
  get('options').children['ABCD'.indexOf(letter)+1].children[0].events.change();
 }
 await boot();
 assert.match(get('qMeta').textContent,/Original question 200/);
 assert.match(get('answered').textContent,/200 \/ 200/);
 get('submit').events.click();
 assert.equal(get('score').textContent,'195 / 195');
 assert.match(get('resultInfo').textContent,/292\.5 \/ 292\.5 marks, 0 incorrect, 0 blank, 5 ungraded/);
 assert.match(get('answerReview').children[106].children[0].textContent,/source caution/);
 assert.match(get('answerReview').children[100].children[0].textContent,/ALL.*practice|Correct/);
 console.log('PASS Group IV 2019 full-paper flow: four choices, 200 positions, resume, 195 practice grades including 8 ALL credits, 5 excluded');
}

{
 const year=2018,d=JSON.parse(read('data/quizzes/tnpsc-g4-2018-typed-review.json'));
 const official=[
  'B A D B B B C C D C B C A C B A A A C D C A C B C A B B C D C A B D C B C D D A/D',
  'C C D A C D D B B A B B B C D B B/C B C D B C C C B C B C C C C C A B B C C A B A',
  'D A B A A D D C B A B D B A A B B/C A C A B C A ALL D C C B C C D B ALL B C B B D D C',
  'B D A C C D B D A A B B A B B C A ALL B ALL B C A A A B B B ALL B B B C D ALL B D D B A',
  'B D B A C A C B B C D C B C D B D B C C B C A D A B B/C ALL C C B A C B C D C A B B',
 ].join(' ').split(' ');
 const all=[104,113,138,140,149,155,188],cautions=[1,67];
 assert.equal(official.length,200);
 assert.deepEqual(d.questions.map(q=>q.keyToken),official);
 assert.equal(d.practiceAudit.subjectCode,'001');
 assert.equal(d.practiceAudit.finalKeyPdfPage,1);
 assert.equal(d.practiceAudit.keyVersion,'A');
 assert.equal(d.practiceAudit.verbatimCertified,false);
 assert.equal(d.verifiedQuestionCount,0);
 assert.equal(d.gradedQuestionCount,191);
 assert.deepEqual(d.questions.filter(q=>q.keyToken==='ALL').map(q=>q.number),all);
 assert.deepEqual(d.questions.filter(q=>q.scoringCaution).map(q=>q.number),cautions);
 assert.equal(d.questions[85].text,'தமிழெண்களைக் கூட்டுக: ௫௮ + ௬௮ = ?');
 assert.equal(d.questions[85].options.D,'௧௨௬');
 for(const [i,q] of d.questions.entries()){
  assert.equal(q.number,i+1);
  assert.equal(q.language,i<100?'ta':'en');
  assert.ok(q.sourcePdfPage>1&&q.text.trim());
  assert.deepEqual(Object.keys(q.options),['A','B','C','D']);
  assert.ok(Object.values(q.options).every(o=>o.trim()));
  assert.deepEqual(q.accepted,[...all,...cautions].includes(i+1)?[]:official[i].split('/'));
 }
 for(const n of [40,57,97,187])assert.equal(d.questions[n-1].accepted.length,2);

 const ids={},saved={};
 class El {
  constructor(){this.children=[];this.events={};this.style={};this.hidden=true;}
  setAttribute(){} after(...nodes){this.afterNodes=nodes;} append(...v){this.children.push(...v);}
  replaceChildren(...v){this.children=v;} addEventListener(k,f){this.events[k]=f;}
 }
 const get=id=>ids[id]??=new El();
 async function boot(){
  vm.runInNewContext(js,{URLSearchParams,location:{search:'?year='+year},
   localStorage:{getItem:k=>saved[k]??JSON.stringify({answers:{},examKeyMode:false,correctedStudyMode:false}),setItem:(k,v)=>saved[k]=v},
   document:{getElementById:get,createElement:()=>new El(),createTextNode:text=>({textContent:text})},confirm:()=>true,window:{scrollTo(){}},
   fetch:url=>Promise.resolve({ok:true,json:()=>Promise.resolve(JSON.parse(read(url)))})});
  await new Promise(done=>setImmediate(done));assert.equal(get('quiz').hidden,false,get('loadStatus').textContent);
 }
 await boot();
 for(let n=1;n<=200;n++){
  get('palette').children[n-1].events.click();
  assert.match(get('qMeta').textContent,new RegExp('Original question '+n+' / 200'));
  assert.equal(get('pageLink').href,(n<=100?d.sourceTamilPaperUrl:d.sourcePaperUrl)+'#page='+d.questions[n-1].sourcePdfPage);
  assert.equal(get('options').children.length,5);
  const letter=official[n-1]==='ALL'?'A':official[n-1].split('/').at(-1);
  get('options').children['ABCD'.indexOf(letter)+1].children[0].events.change();
 }
 await boot();
 assert.match(get('qMeta').textContent,/Original question 200/);
 assert.match(get('answered').textContent,/200 \/ 200/);
 get('submit').events.click();
 assert.equal(get('score').textContent,'198 / 198');
 assert.match(get('resultInfo').textContent,/297 \/ 297 marks, 0 incorrect, 0 blank, 2 ungraded/);
 assert.match(get('answerReview').children[0].children[0].textContent,/source caution/);
 assert.match(get('answerReview').children[103].children[0].textContent,/ALL.*practice|Correct/);
 get('backToQuiz').events.click();
 for(const n of [40,57,97,187]){
  get('palette').children[n-1].events.click();
  const first=d.questions[n-1].accepted[0];
  get('options').children['ABCD'.indexOf(first)+1].children[0].events.change();
 }
 get('submit').events.click();
 assert.equal(get('score').textContent,'198 / 198');

 console.log('PASS Group IV 2018 full-paper flow: four choices, 200 positions, resume, 198 practice grades including 7 ALL credits, 2 excluded');
}

{
 const year=2016,d=JSON.parse(read('data/quizzes/tnpsc-g4-2016-typed-review.json'));
 const official=[
  'A A A B D A B D C C C C B B C A C B B D A D C C B D B D D C B A/D C B C B ALL B C B',
  'B B C B C B B A C A A C C D C C A D A C D C A C B D B A D C C B B A D B C D B C',
  'C C B B D B D B D D C C B D A C A C B D B A A B A B/C B ALL A B C A A D D B C C A A',
  'B A A B B A A A A D A C B B A C B B C D C B B A D A D C C C C A C A A B C ALL C C',
  'B C A A D C D C A D B B B B A A C D ALL D A C D B B B D A C B D B C B ALL C B D A B',
 ].join(' ').split(' ');
 const all=[37,108,158,179,195],cautions=[76,106,169,188];
 assert.equal(official.length,200);
 assert.deepEqual(d.questions.map(q=>q.keyToken),official);
 assert.equal(d.practiceAudit.subjectCode,'GRFT3');
 assert.equal(d.practiceAudit.finalKeyPdfPage,5);
 assert.equal(d.practiceAudit.keyVersion,'A');
 assert.equal(d.practiceAudit.verbatimCertified,false);
 assert.equal(d.verifiedQuestionCount,0);
 assert.equal(d.gradedQuestionCount,191);
 assert.deepEqual(d.questions.filter(q=>q.keyToken==='ALL').map(q=>q.number),all);
 assert.deepEqual(d.questions.filter(q=>q.scoringCaution).map(q=>q.number),cautions);
 assert.match(d.questions[194].text,/5¼ \+ 4¾ \+ 7⅝ \+ 6⅞ ÷ 11¾/);
 assert.equal(d.questions[194].options.B,'108/49');
 for(const [i,q] of d.questions.entries()){
  assert.equal(q.number,i+1);
  assert.equal(q.language,i<100?'ta':'en');
  assert.ok(q.sourcePdfPage>=1&&q.text.trim());
  assert.deepEqual(Object.keys(q.options),['A','B','C','D']);
  assert.ok(Object.values(q.options).every(o=>o.trim()&&!o.includes('Read original')));
  if(i>=100)assert.ok(q.textTamil.trim()&&Object.values(q.optionsTamil).every(o=>o.trim()));
  assert.deepEqual(q.accepted,[...all,...cautions].includes(i+1)?[]:official[i].split('/'));
 }
 assert.deepEqual(d.questions[31].accepted,['A','D']);
 assert.equal(d.questions[105].keyToken,'B/C');
 assert.equal(d.questions[105].accepted.length,0);

 const ids={},saved={};
 class El {
  constructor(){this.children=[];this.events={};this.style={};this.hidden=true;}
  setAttribute(){} after(...nodes){this.afterNodes=nodes;} append(...v){this.children.push(...v);}
  replaceChildren(...v){this.children=v;} addEventListener(k,f){this.events[k]=f;}
 }
 const get=id=>ids[id]??=new El();
 async function boot(){
  vm.runInNewContext(js,{URLSearchParams,location:{search:'?year='+year},
   localStorage:{getItem:k=>saved[k]??JSON.stringify({answers:{},examKeyMode:false,correctedStudyMode:false}),setItem:(k,v)=>saved[k]=v},
   document:{getElementById:get,createElement:()=>new El(),createTextNode:text=>({textContent:text})},confirm:()=>true,window:{scrollTo(){}},
   fetch:url=>Promise.resolve({ok:true,json:()=>Promise.resolve(JSON.parse(read(url)))})});
  await new Promise(done=>setImmediate(done));assert.equal(get('quiz').hidden,false,get('loadStatus').textContent);
 }
 await boot();
 for(let n=1;n<=200;n++){
  get('palette').children[n-1].events.click();
  assert.match(get('qMeta').textContent,new RegExp('Original question '+n+' / 200'));
  assert.equal(get('pageLink').href,(n<=100?d.sourceTamilPaperUrl:d.sourcePaperUrl)+'#page='+d.questions[n-1].sourcePdfPage);
  assert.equal(get('options').children.length,5);
  assert.equal(get('stemTamil').hidden,n<=100);
  const letter=official[n-1]==='ALL'?'A':official[n-1].split('/').at(-1);
  get('options').children['ABCD'.indexOf(letter)+1].children[0].events.change();
 }
 await boot();
 assert.match(get('qMeta').textContent,/Original question 200/);
 assert.match(get('answered').textContent,/200 \/ 200/);
 get('submit').events.click();
 assert.equal(get('score').textContent,'196 / 196');
 assert.match(get('resultInfo').textContent,/294 \/ 294 marks, 0 incorrect, 0 blank, 4 ungraded/);
 assert.match(get('answerReview').children[75].children[0].textContent,/source caution/);
 assert.match(get('answerReview').children[36].children[0].textContent,/ALL.*practice|Correct/);
 get('backToQuiz').events.click();
 for(const n of [32]){
  get('palette').children[n-1].events.click();
  const first=d.questions[n-1].accepted[0];
  get('options').children['ABCD'.indexOf(first)+1].children[0].events.change();
 }
 get('submit').events.click();
 assert.equal(get('score').textContent,'196 / 196');

 console.log('PASS Group IV 2016 full-paper flow: four choices, 200 positions, resume, 196 practice grades including 5 ALL credits, 4 excluded');
}

// Page 5 of each TNPSC Tamil Series A final key, in printed columns of 50.
// ABCD entries are represented by ALL and remain outside the denominator.
const historicalKeys={
 2013:[
  'C B C B C C B A D B C C B D C D D B B B C C C A C D A A D D D B C D A C A D C C C A C B C C C C A C',
  'D C B B C B A A D B A/B/C D A C C C C B C A D A B A C B A B C D C A B A B C B C A C C D B D B A ALL C D A',
  'D C A D C A D D B C C D B B A B ALL A A D D B A D B B D C A B B C C D A ALL D C C B B A A ALL C C A B/C/D B B',
  'A B A B A B A D C A/D D B B C B C C C B C B A C A B C C A C A B A B A B C A B C A D D B A C B B B C A',
 ].join(' ').split(' '),
 2014:[
  'C A A B D B C C B C C ALL C B A B C C A A B B B D A B B D A B D B ALL B B A B A B A A C B B D C C C B B',
  'B ALL C B C D C A D B D D D B/D C ALL A ALL A C A B A C D D D A A B A C D A A A B B A D B C B B A B C A B B',
  'A C C D D D B A C A A B C B A C D C D A ALL B A C ALL D B A B A/C C C C C C C B/C B C A C/D C D C A/B C D D C D',
  'B A B D D B D D D A A B D C D B B D B D B C B B C D C A D B/D D C B B A B B B C C C D B C C A ALL B B A',
 ].join(' ').split(' ')
};
const cases=[
 {year:2012,code:'SGSY',score:0,figures:[51],pages:[29,51],cautions:[]},
 {year:2013,code:'JTST3',score:186,figures:[103,128,130,135,164,177,183],pages:[21,49],
  cautions:[62,79,80,110,113,150,160,192,198,200]},
 {year:2014,code:'JSTT3',score:185,figures:[115,119,126,166,171,176],pages:[25,51],
  cautions:[16,83,86,146,154,156,165]}
];
const savedAnswers=new Map();
for(const {year,code,score,figures,pages,cautions} of cases){
 const data=JSON.parse(read('data/quizzes/tnpsc-g4-'+year+'-typed-review.json'));
 const official=historicalKeys[year]||Array(200).fill(null);
 assert.equal(data.practiceAudit.subjectCode,code);
 assert.equal(data.practiceAudit.finalKeyPdfPage,score?5:null);
 assert.equal(data.practiceAudit.keyVersion,score?'A':null);
 assert.equal(data.verifiedQuestionCount,0);
 assert.equal(data.gradedQuestionCount,score);
 assert.equal(data.typedPlayableCount,200);
 assert.equal(data.questions.length,200);
 assert.deepEqual(data.questions.map(q=>q.keyToken),official);
 assert.deepEqual(data.questions.filter(q=>q.scoringCaution).map(q=>q.number),cautions);
 assert.deepEqual(data.questions.filter(q=>q.sourceFigure).map(q=>q.number),figures);
 if(year===2014){
  assert.equal(data.questions[44].keyToken,'D');
  assert.equal(data.questions[44].options.D,'க. சச்சிதானந்தன்');
  assert.deepEqual(data.questions.slice(145,147).map(q=>q.sourcePdfPage),[24,24]);
 }
 if(score)assert.ok(data.answerKeyUrl.endsWith('.pdf#page=5'));
 assert.ok(html.includes('id="year'+year+'"'));
 assert.ok(read('pyq-hub.html').includes('tnpsc-g4-typed-review.html?year='+year));
 const elements={};
 class Element {
  constructor(){this.children=[];this.events={};this.style={};this.hidden=true;}
  setAttribute(){} after(...nodes){this.afterNodes=nodes;} append(...v){this.children.push(...v);}
  replaceChildren(...v){this.children=v;} addEventListener(k,f){this.events[k]=f;}
 }
 const get=id=>elements[id]??=new Element();
 async function boot(){
  vm.runInNewContext(js,{URLSearchParams,location:{search:'?year='+year},
   localStorage:{getItem:k=>savedAnswers.get(k)??JSON.stringify({answers:{},examKeyMode:false,correctedStudyMode:false,fullTentativeMode:false}),setItem:(k,v)=>savedAnswers.set(k,v)},
   document:{getElementById:get,createElement:()=>new Element(),createTextNode:text=>({textContent:text})},confirm:()=>true,window:{scrollTo(){}},
   fetch:url=>Promise.resolve({ok:true,json:()=>Promise.resolve(JSON.parse(read(url)))})});
  await new Promise(done=>setImmediate(done));
  assert.equal(get('quiz').hidden,false,get('loadStatus').textContent);
 }
 await boot();
 assert.equal(get('keyLink').hidden,false);
 const practice=score?score+official.filter(x=>x==='ALL').length:193;
 assert.match(get('answered').textContent,/^0 \/ 200/,'No answers from other years');
 const visit=n=>get('palette').children[n-1].events.click();
 const select=k=>get('options').children['ABCD'.indexOf(k)+1].children[0].events.change();
 for(const q of data.questions){
  const n=q.number,ta=year===2012?n>100:n<=100;
  assert.equal(q.language,ta?'ta':'en');
  assert.ok(q.sourcePdfPage>0&&q.sourcePdfPage<=pages[ta?0:1]);
  assert.ok(q.text.trim()&&!/read original|consult the original|PDF-இல்/i.test(q.text));
  assert.deepEqual(Object.keys(q.options),['A','B','C','D']);
  assert.equal(new Set(Object.values(q.options)).size,4);
  assert.ok(Object.values(q.options).every(v=>v.trim()&&!/read original/i.test(v)));
  const token=official[n-1];
  assert.deepEqual(q.accepted,!token||token==='ALL'||cautions.includes(n)?[]:token.split('/'));
  visit(n);
  assert.equal(get('stem').textContent,q.text);
  assert.equal(get('options').children.length,5);
  assert.equal(get('pageLink').href,(ta?data.sourceTamilPaperUrl:data.sourcePaperUrl)+'#page='+q.sourcePdfPage);
  assert.equal(get('sourceFigure').hidden,!figures.includes(n));
  if(q.sourceFigure){
   assert.equal(get('sourceFigure').children[0].src,q.sourceFigure.src);
   assert.ok(q.sourceFigure.alt.trim());
   assert.equal(readFileSync(new URL('../'+q.sourceFigure.src,import.meta.url)).readUInt32BE(0),0x89504e47);
  }
  select(q.accepted.at(-1)||q.tentativeAnswer||'A');
 }
 await boot();
 assert.match(get('qMeta').textContent,/[Qq]uestion 200 /);
 assert.match(get('answered').textContent,/^200 \/ 200/);
 get('submit').events.click();
 assert.equal(get('answerReview').children.length,200);
 assert.equal(get('score').textContent,practice+' / '+practice);
 if(score){
  assert.ok(get('resultInfo').textContent.includes('0 incorrect, 0 blank, '+(200-practice)+' ungraded'));
  get('backToQuiz').events.click();
  for(const q of data.questions.filter(q=>q.accepted.length>1)){
   visit(q.number);select(q.accepted[0]);
  }
  get('submit').events.click();assert.equal(get('score').textContent,practice+' / '+practice);
  get('backToQuiz').events.click();visit(1);select('A');visit(2);get('clearAnswer').events.click();
  get('submit').events.click();
  assert.equal(get('score').textContent,(practice-2)+' / '+practice);
  assert.match(get('resultInfo').textContent,/1 incorrect, 1 blank/);
 }else{
  assert.match(get('resultInfo').textContent,/193|289\.5/);
  assert.match(get('resultInfo').textContent,/7 disputed items ungraded.*Not an official final-key score/);
  assert.ok(get('answerReview').children.every(el=>!el.children.some(c=>/Official final key/.test(c.textContent||''))));
 }
 console.log('PASS Group IV '+year+': 200 questions, '+practice+' practice-scored, '+figures.length+' source figures and per-year resume');
}
