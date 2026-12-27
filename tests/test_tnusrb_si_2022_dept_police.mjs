import assert from 'node:assert/strict';
import fs from 'node:fs';
const id='tnusrb-si-2022-dept-police-a-typed';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const paper=read('data/quizzes/pyq-booklets.json').entries.find(e=>e.id===id);
const bank=read('data/quizzes/'+id+'.json');
assert.equal(paper.total,170);assert.equal(paper.scorable,156);
assert.equal(paper.durationMinutes,180);assert.equal(paper.marksPerQuestion,.5);assert.equal(paper.negativeMarksPerWrong,0);
assert.equal(paper.series,'A');assert.equal(bank.series,'A');
assert.equal(bank.sourcePdf,paper.pdf);assert.equal(bank.keyPdf,paper.source);
assert.equal(bank.questions.length,170);assert.equal(bank.keyRows.length,170);
assert.deepEqual(bank.excluded,[11,20,24,40,52,79,85,87,104,110,123,151,152,158]);
assert.deepEqual(paper.alternatives,{});
assert.deepEqual(bank.keyRows.filter(q=>q.bookletFinalSeriesA!==q.separateFinal.A).map(q=>q.number),[]);
for(const [i,q] of bank.questions.entries()){
 assert.equal(q.number,i+1);assert.ok(q.text.trim());assert.deepEqual(Object.keys(q.options),['A','B','C','D']);
 assert.equal(new Set(Object.values(q.options)).size,4);
 assert.ok(Object.values(q.options).every(s=>s.trim()));
 assert.equal(q.sourcePdfPage,Object.entries(paper.pageStarts).filter(([n])=>Number(n)<=q.number).at(-1)[1]);
 assert.equal(q.scoreEligible,paper.key[i]!=='X');assert.equal(q.answer,paper.key[i]==='X'?null:paper.key[i]);
 assert.deepEqual(q.acceptedAnswers,q.scoreEligible?[...(paper.alternatives[q.number]||paper.key[i])]:[]);
 assert.equal(q.publishedFinalKey,bank.keyRows[i].bookletFinalSeriesA);
 if(!q.scoreEligible)assert.ok(q.reviewNote);
}
assert.equal(bank.questions.filter(q=>q.scoreEligible).length,156);
assert.deepEqual(bank.questions.filter(q=>q.visualIds).map(q=>q.number),[51,52,58,77,86,88,89]);
for(const [n,p] of [['graph',10],['q58',12],['q77',17],['q86',19],['q88',20],['q89',20]]){assert.equal(bank.figures[n].page,p);assert.match(bank.figures[n].webp,/^UklGR/);}
assert.match(bank.questions[40].text,/[\u0b80-\u0bff]/);
assert.match(bank.questions[19].reviewNote,/Government of India/);
assert.match(bank.questions[109].reviewNote,/164A/);
assert.equal(bank.officialHostAuthenticated,false);assert.equal(bank.verifiedOriginalWording,false);
const js=fs.readFileSync('assets/js/pyq-booklet.js','utf8');
assert.match(js,/0\.5 correct, no deduction; no official pass determination/);
assert.match(js,/51:\['graph'\],52:\['graph'\],58:\['q58'\]/);
console.log('PASS 170 typed departmental Police 2022 rows, 680 choices, 156 graded, 14 withheld, source and timer metadata.');
