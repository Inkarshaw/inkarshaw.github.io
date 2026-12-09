#!/usr/bin/env node
// TNPSC 2018 General English: fail closed if the provisional score set drifts.
// This validates metadata and exclusion accounting, NOT source authenticity.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read = p => JSON.parse(readFileSync(new URL('../'+p, import.meta.url),'utf8'));
const catalog = read('data/quizzes/typed-pyq-catalog.json').entries;
const paper = read('data/quizzes/tnpsc-group2-2018-ge-scored.json');
const entry = catalog.find(p=>p.id==='tnpsc-group-ii-iia-2018-general-english-ccs2e-reviewed');
assert.ok(entry,'2018 GE catalog entry missing');
assert.equal(paper.booklet,'CCS2E/2018');
assert.equal(paper.totalSourcePositions,100);
assert.equal(entry.total,paper.totalSourcePositions);
assert.equal(entry.scorable,paper.questions.length);
assert.equal(entry.typed,100);
assert.match(paper.gradeStatus,/provisional/i);
assert.match(entry.keyStatus,/provisional/i);
assert.match(paper.sourcePdf,/^https:\/\//);
assert.match(paper.officialFinalKeyUrl,/^https:\/\//);
assert.ok(Number.isInteger(paper.officialFinalKeyPage)&&paper.officialFinalKeyPage>0);
const scored=new Set();
for(const q of paper.questions){
  assert.ok(Number.isInteger(q.number)&&q.number>=1&&q.number<=100);
  assert.ok(!scored.has(q.number),'duplicate scored number '+q.number);
  scored.add(q.number);
  assert.ok(typeof q.text==='string'&&q.text.trim(),'missing question text '+q.number);
  assert.ok(Number.isInteger(q.sourcePdfPage)&&q.sourcePdfPage>0,'missing page '+q.number);
  assert.deepEqual(Object.keys(q.options).sort(),['A','B','C','D']);
  for(const choice of Object.values(q.options))assert.ok(typeof choice==='string'&&choice.trim());
  assert.ok(['A','B','C','D'].includes(q.answer),'invalid answer '+q.number);
}
const excluded=new Set();
for(const n of paper.excludedNumbers){
  assert.ok(Number.isInteger(n)&&n>=1&&n<=100);
  assert.ok(!excluded.has(n),'duplicate excluded number '+n);
  assert.ok(!scored.has(n),'scored/excluded overlap '+n);
  excluded.add(n);
}
assert.equal(excluded.size,entry.typed-entry.scorable);
for(let n=1;n<=100;n++)assert.ok(scored.has(n)||excluded.has(n),'unaccounted position '+n);
console.log('2018 GE provisional score partition OK: '+scored.size+' scored, '+excluded.size+' excluded. No source certification implied.');
