import assert from 'node:assert/strict';
import fs from 'node:fs';
const id='tnusrb-si-2010-open-a-typed';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const p=read('data/quizzes/pyq-booklets.json').entries.find(e=>e.id===id);
const b=read('data/quizzes/'+id+'.json'),legacy=read('data/quizzes/tnusrb-si-2010-open-type-a.json');
assert.equal(p.total,140);assert.equal(p.scorable,136);assert.equal(p.durationMinutes,150);
assert.equal(p.marksPerQuestion,.5);assert.equal(p.negativeMarksPerWrong,0);
assert.equal(b.sourcePdf,p.pdf);assert.equal(b.keyPdf,p.source);assert.equal(b.series,'A');
assert.equal(b.questions.length,140);assert.equal(b.keyRows.length,140);assert.equal(b.officialHostAuthenticated,false);
assert.equal(b.verifiedOriginalWording,false);
assert.deepEqual(b.excluded,[16,129,138,139]);assert.deepEqual(p.alternatives,{'54':'BD','91':'BD','101':'BC'});
for(const [i,q] of b.questions.entries()){
 assert.equal(q.number,i+1);assert.ok(q.text.trim());assert.deepEqual(Object.keys(q.options),['A','B','C','D']);
 assert.equal(new Set(Object.values(q.options)).size,4);assert.ok(Object.values(q.options).every(s=>s.trim()));
 assert.equal(q.publishedFinalKey,legacy.questions[i].keyToken);
 assert.equal(q.publishedFinalKey,b.keyRows[i].firstFinal.A);assert.deepEqual(b.keyRows[i].firstFinal,b.keyRows[i].secondFinal);
 assert.equal(q.sourcePdfPage,Object.entries(p.pageStarts).filter(([n])=>Number(n)<=q.number).at(-1)[1]);
 assert.equal(q.scoreEligible,p.key[i]!=='X');assert.equal(q.answer,p.key[i]==='X'?null:p.key[i]);
 assert.deepEqual(q.acceptedAnswers,q.scoreEligible?[...(p.alternatives[q.number]||p.key[i])]:[]);
 if(q.number<=66||q.number>=81){assert.ok(q.tamilText);assert.deepEqual(Object.keys(q.tamilOptions),['A','B','C','D']);assert.ok(Object.values(q.tamilOptions).every(s=>s.trim()));}
 if(!q.scoreEligible)assert.ok(q.reviewNote);
}
assert.deepEqual(b.questions.filter(q=>q.visualIds).map(q=>q.number),[106]);
assert.equal(b.figures.q106.page,23);assert.match(b.figures.q106.webp,/^UklGR/);assert.ok(b.figures.q106.webp.length<150000);
assert.equal(b.questions[63].answer,'B');assert.match(b.questions[63].reviewNote,/sign is not fixed/);
assert.match(b.questions[78].text,/3 Cheek; 4 Check/);
assert.equal(b.questions[99].options.B,'KIJH');assert.equal(b.questions[99].options.C,'KHIJ');
assert.equal(b.questions[105].answer,'C');
assert.match(b.questions[119].text,/known reserves/);assert.match(b.questions[119].tamilText,/81,000/);
assert.equal(legacy.scoredQuestionCount,135);
console.log('PASS 140 questions, 560 matching final-key cells, 136 practice grades, 4 excluded, verified diagram, source choice fixes and bilingual text.');
