import assert from 'node:assert/strict';
import fs from 'node:fs';
const id='tnusrb-si-2023-dept-fire-a-typed';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const paper=read('data/quizzes/pyq-booklets.json').entries.find(e=>e.id===id);
const bank=read('data/quizzes/'+id+'.json');
assert.equal(paper.total,170);assert.equal(paper.scorable,157);
assert.equal(paper.durationMinutes,180);assert.equal(paper.marksPerQuestion,.5);assert.equal(paper.negativeMarksPerWrong,0);
assert.equal(paper.series,'A');assert.equal(bank.series,'A');
assert.equal(bank.sourcePdf,paper.pdf);assert.equal(bank.keyPdf,paper.source);
assert.equal(bank.questions.length,170);assert.equal(bank.keyRows.length,170);
assert.deepEqual(bank.excluded,[21,46,57,59,76,77,83,118,125,133,134,140,144]);
assert.deepEqual(paper.alternatives,{'1':'ABC','41':'CD','62':'AD','108':'BD','155':'ABC'});
assert.equal(bank.keyRows.flatMap(q=>[...'ABCD'].filter(a=>q.preliminary[a]!==q.separateFinal[a])).length,54);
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
assert.equal(bank.questions.filter(q=>q.scoreEligible).length,157);
assert.deepEqual(bank.questions.filter(q=>q.visualIds).map(q=>q.number),[60,82]);
for(const [n,p] of [[60,16],[82,21]]){assert.equal(bank.figures['q'+n].page,p);assert.match(bank.figures['q'+n].webp,/^UklGR/);}
assert.match(bank.questions[40].text,/[\u0b80-\u0bff]/);
assert.match(bank.questions[132].reviewNote,/2018/);
assert.match(bank.questions[143].reviewNote,/asbestos/);
const police=read('data/quizzes/tnusrb-si-2023-dept-police-a-typed.json');
for(let i=0;i<90;i++){assert.equal(bank.questions[i].text,police.questions[i].text);assert.deepEqual(bank.questions[i].options,police.questions[i].options);assert.deepEqual(bank.questions[i].acceptedAnswers,police.questions[i].acceptedAnswers);}
assert.notEqual(bank.questions[90].text,police.questions[90].text);
assert.equal(bank.officialHostAuthenticated,false);assert.equal(bank.verifiedOriginalWording,false);
const js=fs.readFileSync('assets/js/pyq-booklet.js','utf8');
assert.match(js,/0\.5 correct, no deduction; no official pass determination/);
assert.match(js,/60:\['q60'\],82:\['q82'\]/);
console.log('PASS 170 typed departmental Fire & Rescue rows, 680 choices, 157 graded, five multi-answer positions, 13 withheld, source and timer metadata.');
