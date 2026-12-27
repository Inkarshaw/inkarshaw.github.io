import assert from 'node:assert/strict';
import fs from 'node:fs';
const id='tnusrb-si-2020-open-c-typed';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const p=read('data/quizzes/pyq-booklets.json').entries.find(e=>e.id===id);
const b=read('data/quizzes/'+id+'.json');
assert.equal(p.total,140);assert.equal(p.scorable,136);assert.equal(p.durationMinutes,150);
assert.equal(p.marksPerQuestion,.5);assert.equal(p.negativeMarksPerWrong,0);
assert.equal(b.sourcePdf,p.pdf);assert.equal(b.keyPdf,p.source);assert.equal(b.series,'C');
assert.equal(b.questions.length,140);assert.equal(b.keyRows.length,140);
assert.deepEqual(b.excluded,[22,58,111,125]);
assert.deepEqual(p.alternatives,{'16':'AD','56':'ABD','81':'AD','89':'AC'});
for(const [i,q] of b.questions.entries()){
 assert.equal(q.number,i+1);assert.ok(q.text.trim());assert.equal(Object.keys(q.options).join(''),'ABCD');
 assert.equal(new Set(Object.values(q.options)).size,4);assert.ok(Object.values(q.options).every(s=>s.trim()));
 const k=b.keyRows[i];assert.deepEqual(k.firstFinal,k.secondFinal);assert.equal(q.publishedFinalKey,k.firstFinal.C);
 assert.equal(q.sourcePdfPage,Object.entries(p.pageStarts).filter(([n])=>Number(n)<=q.number).at(-1)[1]);
 assert.equal(q.scoreEligible,p.key[i]!=='X');assert.equal(q.answer,p.key[i]==='X'?null:p.key[i]);
 assert.deepEqual(q.acceptedAnswers,q.scoreEligible?[...(p.alternatives[q.number]||p.key[i])]:[]);
 if(q.tamilText)assert.ok(Object.values(q.tamilOptions).every(s=>s.trim()));
 if(!q.scoreEligible)assert.ok(q.reviewNote);
}
assert.deepEqual(b.questions.filter(q=>q.visualIds).map(q=>q.number),[84,89,95,96,103]);
for(const q of b.questions.filter(q=>q.visualIds)){const f=b.figures[q.visualIds[0]];assert.equal(f.page,q.sourcePdfPage);assert.match(f.webp,/^UklGR/);}
assert.equal(b.questions[36].text,'Shivani wears a belt around her ______.');
assert.match(b.questions[88].tamilText,/அதிக மதிப்பெண்/);assert.match(b.questions[88].text,/105 marks/);
assert.equal(b.questions[137].options.D,'Attendance : Register');
assert.equal(b.officialHostAuthenticated,false);
assert.equal(b.verifiedOriginalWording,false);
console.log('PASS 140 rows, 560 key cells, 136 grades, 4 excluded, 5 original figures and source-language difference');
