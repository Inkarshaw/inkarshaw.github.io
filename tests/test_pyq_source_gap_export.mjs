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

import {mkdtempSync,mkdirSync,writeFileSync,rmSync,copyFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
// Exercise exporter failures using isolated fixture copies, never production data.
const sandbox=mkdtempSync(join(tmpdir(),'pyq-source-gap-negative-'));
try{
  mkdirSync(join(sandbox,'scripts'));
  mkdirSync(join(sandbox,'data','quizzes'),{recursive:true});
  copyFileSync('scripts/export-pyq-source-gaps.mjs',join(sandbox,'scripts','export-pyq-source-gaps.mjs'));
  copyFileSync('scripts/pyq-review-scope.mjs',join(sandbox,'scripts','pyq-review-scope.mjs'));
  writeFileSync(join(sandbox,'package.json'),JSON.stringify({type:'module'}));
  const baseCatalog=[{id:'fixture',exam:'TNPSC',year:2024,typed:3,scorable:1}];
  const baseReview={id:'fixture',playable:3,provisionallyScorable:1,notScored:2,notMappedToQuestionText:0,specialAllNumbers:[1],sourceDisputes:[{number:2}]};
  function runInvalid(catalogRows,reviewRows,expected){
    writeFileSync(join(sandbox,'data/quizzes/typed-pyq-catalog.json'),JSON.stringify({entries:catalogRows}));
    writeFileSync(join(sandbox,'data/quizzes/pyq-scoring-review.json'),JSON.stringify({papers:reviewRows}));
    assert.throws(()=>execFileSync(process.execPath,[join(sandbox,'scripts/export-pyq-source-gaps.mjs'),'--json'],{encoding:'utf8',stdio:['ignore','pipe','pipe']}),error=>{
      assert.match(String(error.stderr),expected);
      return true;
    });
  }
  runInvalid([...baseCatalog,...baseCatalog],[baseReview],/Duplicate catalog paper ID/);
  runInvalid(baseCatalog,[baseReview,baseReview],/Duplicate review paper ID/);
  runInvalid(baseCatalog,[{...baseReview,specialAllNumbers:[2]}],/Duplicate gap number/);
  runInvalid(baseCatalog,[{...baseReview,specialAllNumbers:[4]}],/Invalid or out-of-range gap question/);
  runInvalid(baseCatalog,[{...baseReview,notMappedToQuestionText:-1}],/Review partition mismatch/);
  runInvalid(baseCatalog,[{...baseReview,notScored:4}],/Catalog\/review scoring count mismatch/);
  console.log('PYQ source-gap exporter negative fixtures verified: 6 malformed-source safeguards');
}finally{
  rmSync(sandbox,{recursive:true,force:true});
}
