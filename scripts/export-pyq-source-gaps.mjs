#!/usr/bin/env node
// Read-only worklist: preserve unresolved source gaps without guessing answers.
import {sourceCautiousCount} from './pyq-review-scope.mjs';
import {readFileSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const catalog=JSON.parse(readFileSync(resolve(root,'data/quizzes/typed-pyq-catalog.json'),'utf8')).entries;
const review=JSON.parse(readFileSync(resolve(root,'data/quizzes/pyq-scoring-review.json'),'utf8')).papers;
const byId=new Map(catalog.map(p=>[p.id,p]));
if(byId.size!==catalog.length)throw Error('Duplicate catalog paper ID');
const seenReviewIds=new Set();
const records=[];
for(const p of review){
  if(seenReviewIds.has(p.id))throw Error('Duplicate review paper ID '+p.id);
  seenReviewIds.add(p.id);
  const c=byId.get(p.id);
  if(!c)throw Error('Missing catalog entry '+p.id);
  const all=p.specialAllNumbers||[];
  const disputes=(p.sourceDisputes||[]).map(d=>typeof d==='number'?{number:d}:d);
  const gapNumbers=[...all,...disputes.map(d=>d.number)];
  if(!Number.isInteger(p.playable)||p.playable<0||p.playable!==c.typed||
     !Number.isInteger(p.notScored)||p.notScored<0||p.notScored>p.playable||
     p.provisionallyScorable!==sourceCautiousCount(c)||p.playable-p.provisionallyScorable!==p.notScored)
    throw Error('Catalog/review scoring count mismatch '+p.id);
  if(gapNumbers.some(n=>!Number.isInteger(n)||n<1||n>p.playable))
    throw Error('Invalid or out-of-range gap question '+p.id);
  if(new Set(gapNumbers).size!==gapNumbers.length)throw Error('Duplicate gap number '+p.id);
  const unmapped=p.notMappedToQuestionText||0;
  if(!Number.isInteger(unmapped)||unmapped<0||unmapped+gapNumbers.length!==p.notScored)throw Error('Review partition mismatch '+p.id);
  records.push({
    id:p.id,exam:c.exam,year:c.year,sourceUrl:p.sourceUrl||null,
    keyStatus:c.keyStatus||'unspecified',pending:p.notScored,
    unmapped,allExcluded:all,disputes,
    nextStep:p.reviewNextStep||null,
    // No unverified item is ever automatically promoted to scorable.
    autoScore:false
  });
}
records.sort((a,b)=>a.unmapped-b.unmapped||b.disputes.length-a.disputes.length||a.id.localeCompare(b.id));
const output={generatedFrom:['data/quizzes/typed-pyq-catalog.json','data/quizzes/pyq-scoring-review.json'],
  warning:'Review queue only. Not official answer-key certification or scoring authorization.',
  papers:records};
if(process.argv.includes('--json'))console.log(JSON.stringify(output,null,2));
else for(const p of records)console.log(`${p.id}: ${p.pending} unresolved (${p.unmapped} unmapped, ${p.allExcluded.length} ALL, ${p.disputes.length} disputes); autoScore=false`);
