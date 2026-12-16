#!/usr/bin/env node
// Source-controlled scoring queue. Never infer a correct answer from a tentative mark.
import {sourceCautiousCount, auditRouteMatches} from './pyq-review-scope.mjs';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve,dirname} from 'node:path';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const read=path=>JSON.parse(readFileSync(resolve(root,path),'utf8'));
const entries=read('data/quizzes/typed-pyq-catalog.json').entries;
if(!Array.isArray(entries))throw Error('PYQ catalog entries must be an array');
const ids=new Set();
const families=new Map();
const familyFor=id=>id.startsWith('upsc-combined-defence')?'CDS':
  id.startsWith('upsc')?'UPSC':id.startsWith('tnusrb')?'TNUSRB':
  id.startsWith('tnpsc')?'TNPSC':'OTHER';
let total=0,scorable=0;
const groups=new Map();
for(const paper of entries){
  if(typeof paper.id!=='string'||!paper.id.trim()||ids.has(paper.id))throw Error('Missing/duplicate catalog ID: '+paper.id);
  ids.add(paper.id);
  // Departmental recruitment papers are outside the public-exam PYQ scope.
  if(/departmental|in[-_ ]service|serving[-_ ]personnel/i.test([paper.id,paper.paper,paper.exam].join(' ')))
    throw Error('Out-of-scope departmental paper in PYQ catalog: '+paper.id);
  if(familyFor(paper.id)==='OTHER')throw Error('Unrecognized PYQ exam family: '+paper.id);
  // The displayed exam must agree with the identifier; otherwise family totals and
  // key-reconciliation queues can silently attribute a paper to the wrong board.
  const declaredFamily=paper.exam==='UPSC'&&familyFor(paper.id)==='CDS'?'CDS':paper.exam;
  if(!['TNPSC','TNUSRB','UPSC','CDS'].includes(declaredFamily)||familyFor(paper.id)!==declaredFamily)
    throw Error('Catalog exam/ID family mismatch: '+paper.id);
  if(!Number.isInteger(paper.typed)||paper.typed<0||!Number.isInteger(paper.scorable)||paper.scorable<0||paper.scorable>paper.typed)throw Error('Invalid catalog count: '+paper.id);
  if(!Number.isInteger(paper.total)||paper.total<0||paper.typed>paper.total)throw Error('Invalid total/typed coverage: '+paper.id);
  if(!Number.isInteger(paper.year)||paper.year<1900||paper.year>2100)throw Error('Invalid exam year: '+paper.id);
  if((paper.keyStatus==='not-graded'||paper.keyStatus==='tentative-only')&&paper.scorable!==0)throw Error('Unverified key must not score: '+paper.id);
  total+=paper.typed;scorable+=paper.scorable;
  const family=familyFor(paper.id);
  const f=families.get(family)||{entries:0,typed:0,scorable:0,pending:0};
  f.entries++;f.typed+=paper.typed;f.scorable+=paper.scorable;f.pending+=paper.typed-paper.scorable;
  families.set(family,f);
  const status=paper.keyStatus||'unspecified';
  const group=groups.get(status)||{papers:0,typed:0,scorable:0,pending:0};
  group.papers++;group.typed+=paper.typed;group.scorable+=paper.scorable;group.pending+=paper.typed-paper.scorable;
  groups.set(status,group);
}

// Reconcile the eight-paper scoring review with the full typed catalog.
// This guards against a paper being silently promoted in one UI but not the other.
const review=read('data/quizzes/pyq-scoring-review.json');
if(!Array.isArray(review.papers))throw Error('Scoring review papers must be an array');
const reviewIds=new Set();
let reviewedPlayable=0,reviewedScorable=0,reviewedPending=0,reviewedUnmapped=0,reviewedAll=0,reviewedDisputes=0;
for(const p of review.papers){
  if(reviewIds.has(p.id))throw Error('Duplicate scoring-review paper: '+p.id);
  reviewIds.add(p.id);
  const catalog=entries.find(e=>e.id===p.id);
  if(!catalog)throw Error('Scoring-review paper absent from catalog: '+p.id);
  // Prevent review metadata drifting away from the actual linked quiz.
  if(!auditRouteMatches(p,catalog))throw Error('Scoring-review quiz link mismatch: '+p.id);
  if(p.year!==catalog.year)throw Error('Scoring-review exam year mismatch: '+p.id);
  if(!Array.isArray(p.additionalTextWarnings))throw Error('Missing text-warning list: '+p.id);
  const warningNumbers=p.additionalTextWarnings.map(w=>w.number);
  if(warningNumbers.some(n=>!Number.isInteger(n)||n<1||n>p.playable)||new Set(warningNumbers).size!==warningNumbers.length)
    throw Error('Duplicate/out-of-range text warning: '+p.id);
  if(p.playable!==catalog.typed||p.provisionallyScorable!==sourceCautiousCount(catalog))
    throw Error('Scoring-review/catalog count mismatch: '+p.id);
  if(!Number.isInteger(p.notScored)||p.notScored!==p.playable-p.provisionallyScorable)
    throw Error('Invalid review pending count: '+p.id);
  const all=p.specialAllNumbers||[],disputes=p.sourceDisputes||[];
  const numbers=[...all,...disputes.map(d=>typeof d==='number'?d:d.number)];
  if(numbers.some(n=>!Number.isInteger(n)||n<1||n>p.playable)||new Set(numbers).size!==numbers.length)
    throw Error('Duplicate/out-of-range ALL or disputed question: '+p.id);
  if(!Number.isInteger(p.notMappedToQuestionText)||p.notMappedToQuestionText<0)
    throw Error('Invalid unmapped count: '+p.id);
  if(p.notScored!==p.notMappedToQuestionText+numbers.length)
    throw Error('Ungraded position breakdown mismatch: '+p.id);
  reviewedPlayable+=p.playable;reviewedScorable+=p.provisionallyScorable;
  reviewedPending+=p.notScored;reviewedUnmapped+=p.notMappedToQuestionText;
  reviewedAll+=all.length;reviewedDisputes+=disputes.length;
}
const rt=review.totals||{};
for(const [key,value] of Object.entries({papers:reviewIds.size,playable:reviewedPlayable,
  provisionallyScorable:reviewedScorable,notScored:reviewedPending,
  notMappedToQuestionText:reviewedUnmapped,specialAllExcluded:reviewedAll,
  sourceDisputes:reviewedDisputes}))
  if(rt[key]!==value)throw Error('Scoring-review aggregate mismatch: '+key);

const queue=entries.filter(p=>p.scorable<p.typed).map(p=>({
  id:p.id,exam:p.exam,year:p.year,typed:p.typed,scorable:p.scorable,
  pending:p.typed-p.scorable,keyStatus:p.keyStatus||'unspecified',link:p.link,
  sourceStatus:p.sourceStatus
})).sort((a,b)=>b.pending-a.pending||a.exam.localeCompare(b.exam)||b.year-a.year);
// Keep the raw backlog for accounting, but surface an actionable review order.
// A tentative-only/not-graded key cannot be promoted by automated scoring.
// Source gaps still remain in the backlog and are never counted as completed.
const blockedKeyStatuses=new Set(['tentative-only','not-graded']);
const reviewPriority=queue.map(p=>({...p,
  reviewLane:blockedKeyStatuses.has(p.keyStatus)?'source-or-final-key-required':'key-and-source-reconciliation',
  scoringPromotionAllowed:false
})).sort((a,b)=>Number(blockedKeyStatuses.has(a.keyStatus))-Number(blockedKeyStatuses.has(b.keyStatus))||b.pending-a.pending||a.id.localeCompare(b.id));
const summary={typed:total,scorable,pending:total-scorable,percentage:Number((100*scorable/total).toFixed(2)),
  byFamily:Object.fromEntries(families),byKeyStatus:Object.fromEntries(groups),queue,reviewPriority};
if(process.argv.includes('--json'))console.log(JSON.stringify(summary,null,2));
else{
  console.log(`${scorable} / ${total} provisionally scorable (${summary.percentage}%); ${summary.pending} pending across ${queue.length} papers.`);
  for(const [family,g] of families)console.log(`${family}: ${g.scorable}/${g.typed} listed scorable; ${g.pending} pending in ${g.entries} entries`);
  for(const [status,g] of groups)console.log(`${status}: ${g.pending} pending in ${g.papers} papers`);
  console.log('Next source/key reconciliation candidates (not automatically scorable):');
  for(const p of reviewPriority.slice(0,8))console.log(`  ${p.id}: ${p.pending} pending; ${p.reviewLane}`);
  console.log('Use --json for the full raw backlog and reviewPriority. Do not enable scoring based on tentative keys.');
}
