import assert from 'node:assert/strict';
import fs from 'node:fs';
const id='tnusrb-si-2022-open-a-typed';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const paper=read('data/quizzes/pyq-booklets.json').entries.find(e=>e.id===id);
const bank=read('data/quizzes/'+id+'.json');
assert.equal(paper.total,140);assert.equal(paper.scorable,133);
assert.equal(paper.durationMinutes,150);assert.equal(paper.marksPerQuestion,.5);assert.equal(paper.negativeMarksPerWrong,0);
assert.equal(paper.series,'A');assert.equal(bank.series,'A');
assert.equal(bank.sourcePdf,paper.pdf);assert.equal(bank.keyPdf,paper.source);
assert.equal(bank.questions.length,140);assert.equal(bank.keyRows.length,140);
assert.deepEqual(bank.excluded,[11,23,34,38,53,79,105]);
assert.deepEqual(paper.alternatives,{'2':'BC','128':'AC'});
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
assert.equal(bank.questions.filter(q=>q.scoreEligible).length,133);
assert.deepEqual(bank.questions.filter(q=>q.visualIds).map(q=>q.number),[102,103,104,108,109,110,121,123,125,126,127]);
for(const [n,p] of [['q102',20],['pop',21],['budget',23],['q121',26],['q123',27],['q125',27],['q126',28],['q127',28]]){assert.equal(bank.figures[n].page,p);assert.match(bank.figures[n].webp,/^UklGR/);}
assert.match(bank.questions[90].text,/[\u0b80-\u0bff]/);
assert.match(bank.questions[22].reviewNote,/permanent secretariat/);
assert.deepEqual(bank.questions[1].acceptedAnswers,['B','C']);
assert.deepEqual(bank.questions[127].acceptedAnswers,['A','C']);
assert.equal(bank.officialHostAuthenticated,false);assert.equal(bank.verifiedOriginalWording,false);
const js=fs.readFileSync('assets/js/pyq-booklet.js','utf8');
assert.match(js,/0\.5 correct, no deduction; no official pass determination/);
assert.match(js,/102:\['q102'\],103:\['pop'\],104:\['pop'\]/);
console.log('PASS 140 typed Open 2022 rows, 560 choices, 133 graded, 7 withheld, source and timer metadata.');

