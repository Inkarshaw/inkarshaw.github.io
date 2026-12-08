#!/usr/bin/env node
// Source-controlled scoring queue. Never infer a correct answer from a tentative mark.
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
const queue=entries.filter(p=>p.scorable<p.typed).map(p=>({
  id:p.id,exam:p.exam,year:p.year,typed:p.typed,scorable:p.scorable,
  pending:p.typed-p.scorable,keyStatus:p.keyStatus||'unspecified',link:p.link,
  sourceStatus:p.sourceStatus
})).sort((a,b)=>b.pending-a.pending||a.exam.localeCompare(b.exam)||b.year-a.year);
const summary={typed:total,scorable,pending:total-scorable,percentage:Number((100*scorable/total).toFixed(2)),
  byFamily:Object.fromEntries(families),byKeyStatus:Object.fromEntries(groups),queue};
if(process.argv.includes('--json'))console.log(JSON.stringify(summary,null,2));
else{
  console.log(`${scorable} / ${total} provisionally scorable (${summary.percentage}%); ${summary.pending} pending across ${queue.length} papers.`);
  for(const [family,g] of families)console.log(`${family}: ${g.scorable}/${g.typed} listed scorable; ${g.pending} pending in ${g.entries} entries`);
  for(const [status,g] of groups)console.log(`${status}: ${g.pending} pending in ${g.papers} papers`);
  console.log('Use --json for the paper-by-paper review queue. Do not enable scoring based on tentative keys.');
}
