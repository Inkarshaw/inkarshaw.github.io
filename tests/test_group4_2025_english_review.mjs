import assert from 'node:assert/strict';
import fs from 'node:fs';
const load = path => JSON.parse(fs.readFileSync(path, 'utf8'));
const p = load('data/quizzes/pyq-booklets.json').entries.find(r=>r.id==='tnpsc-g4-2025-english');
const bank = load('data/quizzes/tnpsc-g4-2025-english.json');
assert.equal(p.total,200);
assert.equal(bank.questions.length,200);
assert.equal(p.durationMinutes,180);
assert.equal(p.marksPerQuestion,1.5);
assert.equal(p.negativeMarksPerWrong,0);
assert.equal(p.scorable,195);
assert.deepEqual([...p.key].flatMap((k,i)=>k==='X'?[i+1]:[]),[107,112,138,161,162]);
assert.deepEqual(p.alternatives,{'122':'BC','126':'BC'});
assert.equal(p.keyAudit.matchedPositions,200);
const starts=Object.entries(p.pageStarts).map(([q,page])=>[+q,page]);
for(const [i,q] of bank.questions.entries()){
 assert.equal(q.number,i+1);
 assert.equal(q.sourcePdfPage,starts.reduce((last,[n,pg])=>n<=q.number?pg:last,1));
 assert(q.text.trim());
 for(const a of 'ABCDE')assert(q.options[a].trim());
 assert.equal(new Set(Object.values(q.options)).size,5);
}
const grade=(i,a)=>p.key[i-1]==='X'?'excluded':!a?'blank':(p.alternatives[i]||p.key[i-1]).includes(a)?'correct':'wrong';
assert.equal(grade(122,'B'),'correct');assert.equal(grade(122,'C'),'correct');
assert.equal(grade(126,'B'),'correct');assert.equal(grade(126,'C'),'correct');
assert.equal(grade(107,'A'),'excluded');assert.equal(grade(1,'E'),'wrong');assert.equal(grade(1,null),'blank');
assert.equal(p.scorable*p.marksPerQuestion,292.5);
console.log('PASS: Group IV 2025 English full-paper key, timer, source order, exclusions and alternate answers.');
