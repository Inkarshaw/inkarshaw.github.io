#!/usr/bin/env node
// Validate the question-level review export without granting scoring eligibility.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
const catalog=JSON.parse(readFileSync('data/quizzes/typed-pyq-catalog.json','utf8')).entries;
const review=JSON.parse(readFileSync('data/quizzes/pyq-scoring-review.json','utf8')).papers;
const output=JSON.parse(execFileSync(process.execPath,['scripts/export-pyq-source-gaps.mjs','--json'],{encoding:'utf8'}));
assert.match(output.warning,/not official answer-key certification/i);
assert.equal(output.papers.length,review.length);
const entries=new Map(catalog.map(p=>[p.id,p]));
const reviewed=new Map(review.map(p=>[p.id,p]));
assert.equal(reviewed.size,review.length,'duplicate review papers');
let totalPending=0;
for(const p of output.papers){
  const original=reviewed.get(p.id);
  const source=entries.get(p.id);
  assert.ok(original&&source,'unknown review paper');
  assert.equal(p.autoScore,false,'unverified gaps must never auto-score');
  assert.equal(p.pending,original.notScored);
  assert.equal(p.unmapped,original.notMappedToQuestionText||0);
  assert.equal(p.allExcluded.length,(original.specialAllNumbers||[]).length);
  assert.equal(p.disputes.length,(original.sourceDisputes||[]).length);
  assert.equal(p.pending,p.unmapped+p.allExcluded.length+p.disputes.length);
  assert.ok(p.pending>=0&&Number.isInteger(p.pending));
  totalPending+=p.pending;
}
assert.equal(new Set(output.papers.map(p=>p.id)).size,output.papers.length);
console.log('PYQ source-gap export verified:',output.papers.length,'papers,',totalPending,'ungraded positions; no automatic scoring');
