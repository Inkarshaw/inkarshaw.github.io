import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const id='tnusrb-si-2022-tamil-a-typed';
const paper=read('data/quizzes/pyq-booklets.json').entries.find(e=>e.id===id);
const data=read('data/quizzes/'+id+'.json');
assert.equal(paper.total,100);assert.equal(paper.scorable,100);
assert.equal(paper.durationMinutes,100);assert.equal(paper.marksPerQuestion,1);
assert.equal(paper.negativeMarksPerWrong,0);assert.equal(paper.qualifyingMark,40);
assert.equal(paper.series,'A');assert.equal(data.series,'A');
assert.equal(data.sourcePdf,paper.pdf);assert.equal(data.keyPdf,paper.source);
assert.equal(data.questions.length,100);
assert.equal(paper.key,'DADCBBABCCCDBDBABDCBCBDADBCCDDDACCCACACBBBAACAABCAADCADABBADCCDBDCDADBBDACBDBAAABCDBCDCCBADDACBAADBB');
assert.equal(data.questions.map(q=>q.answer).join(''),paper.key);
for (const [i,q] of data.questions.entries()){
 assert.equal(q.number,i+1);assert.match(q.text,/[\u0b80-\u0bff]/);
 assert.deepEqual(Object.keys(q.options),['A','B','C','D']);
 assert.equal(new Set(Object.values(q.options)).size,4);
 assert.ok(Object.values(q.options).every(x=>x.trim()));
 assert(q.scoreEligible);
 const expected=Object.entries(paper.pageStarts).filter(([n])=>Number(n)<=q.number).at(-1)[1];
 assert.equal(q.sourcePdfPage,expected);
}
assert.equal(data.questions[92].options.A,'1, 3');
assert.equal(data.questions[99].options.B,'ii iii iv i');
const js=fs.readFileSync('assets/js/pyq-booklet.js','utf8');
assert.match(js,/40-mark benchmark met/);
assert.match(js,/!p\.file&&!p\.shiftPages&&!p\.questionText/);
console.log('PASS: complete Series A Tamil eligibility source, 100 rows/key cells, page mapping and 40-mark benchmark.');
