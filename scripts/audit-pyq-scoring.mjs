#!/usr/bin/env node
// Source-controlled scoring queue. Never infer a correct answer from a tentative mark.
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve,dirname} from 'node:path';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const read=path=>JSON.parse(readFileSync(resolve(root,path),'utf8'));
const entries=read('data/quizzes/typed-pyq-catalog.json').entries;
const total=entries.reduce((n,p)=>n+p.typed,0);
const scorable=entries.reduce((n,p)=>n+p.scorable,0);
const groups=new Map();
for(const paper of entries){
  if(!Number.isInteger(paper.typed)||!Number.isInteger(paper.scorable)||paper.scorable<0||paper.scorable>paper.typed)throw Error('Invalid catalog count: '+paper.id);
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
  byKeyStatus:Object.fromEntries(groups),queue};
if(process.argv.includes('--json'))console.log(JSON.stringify(summary,null,2));
else{
  console.log(`${scorable} / ${total} provisionally scorable (${summary.percentage}%); ${summary.pending} pending across ${queue.length} papers.`);
  for(const [status,g] of groups)console.log(`${status}: ${g.pending} pending in ${g.papers} papers`);
  console.log('Use --json for the paper-by-paper review queue. Do not enable scoring based on tentative keys.');
}
