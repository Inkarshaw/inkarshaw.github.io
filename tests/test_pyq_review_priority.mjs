#!/usr/bin/env node
// Ensure scoring triage never silently drops blocked source/key records.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
const audit=JSON.parse(execFileSync(process.execPath,['scripts/audit-pyq-scoring.mjs','--json'],{encoding:'utf8'}));
const catalog=JSON.parse(readFileSync('data/quizzes/typed-pyq-catalog.json','utf8')).entries;
const pending=catalog.filter(p=>p.typed>p.scorable);
assert.equal(audit.reviewPriority.length,pending.length);
assert.equal(audit.queue.length,pending.length);
assert.deepEqual(new Set(audit.reviewPriority.map(p=>p.id)),new Set(pending.map(p=>p.id)));
assert.equal(new Set(audit.reviewPriority.map(p=>p.id)).size,pending.length);
const blocked=new Set(['tentative-only','not-graded']);
let encounteredBlocked=false;
for(const item of audit.reviewPriority){
  const original=pending.find(p=>p.id===item.id);
  assert.ok(original);
  assert.equal(item.pending,original.typed-original.scorable);
  assert.equal(item.scoringPromotionAllowed,false);
  const isBlocked=blocked.has(original.keyStatus);
  assert.equal(item.reviewLane,isBlocked?'source-or-final-key-required':'key-and-source-reconciliation');
  if(isBlocked)encounteredBlocked=true;
  else assert.equal(encounteredBlocked,false,'Source/key-accessible candidate placed after blocked paper');
}
assert.equal(audit.typed,catalog.reduce((sum,p)=>sum+p.typed,0));
assert.equal(audit.scorable,catalog.reduce((sum,p)=>sum+p.scorable,0));
assert.equal(audit.pending,audit.typed-audit.scorable);
console.log('PYQ priority queue: all pending papers retained, blocked keys segregated, no scoring promotion allowed.');
