#!/usr/bin/env node
// Catalog-wide, read-only scoring reconciliation. This does NOT authenticate keys.
import {readFileSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const load=p=>JSON.parse(readFileSync(resolve(root,p),'utf8'));
const entries=load('data/quizzes/typed-pyq-catalog.json').entries;
const reviewed=load('data/quizzes/pyq-scoring-review.json').papers;
const reviewIds=new Set(reviewed.map(p=>p.id));
const reviewById=new Map(reviewed.map(p=>[p.id,p]));
if(reviewIds.size!==reviewed.length)throw Error('Duplicate review IDs');
const ids=new Set(), totals={papers:0,typed:0,provisionallyScorable:0,ungraded:0,reviewedPapers:0,unreviewedPapers:0};
const rows=[];
for(const p of entries){
 if(!p.id||ids.has(p.id))throw Error('Duplicate or missing catalog ID '+p.id);
 ids.add(p.id);
 if(!['TNPSC','TNUSRB','UPSC','CDS'].includes(p.exam))continue;
 if(![p.total,p.typed,p.scorable].every(n=>Number.isInteger(n)&&n>=0)||p.typed>p.total||p.scorable>p.typed)
   throw Error('Invalid count '+p.id);
 const ungraded=p.typed-p.scorable, reviewed=reviewIds.has(p.id);
 if(reviewed){
   const r=reviewById.get(p.id);
   if(![r.playable,r.provisionallyScorable,r.notScored].every(n=>Number.isInteger(n)&&n>=0)||
      r.playable!==p.typed||r.provisionallyScorable!==p.scorable||r.notScored!==ungraded)
     throw Error('Catalog/review scoring mismatch '+p.id);
 }
 totals.papers++;totals.typed+=p.typed;totals.provisionallyScorable+=p.scorable;totals.ungraded+=ungraded;
 totals[reviewed?'reviewedPapers':'unreviewedPapers']++;
 rows.push({id:p.id,exam:p.exam,year:p.year,typed:p.typed,provisionallyScorable:p.scorable,ungraded,reviewed,keyStatus:p.keyStatus||'unspecified',sourceStatus:p.sourceStatus||null,autoScore:false});
}
for(const id of reviewIds)if(!ids.has(id))throw Error('Review without catalog '+id);
rows.sort((a,b)=>Number(a.reviewed)-Number(b.reviewed)||b.ungraded-a.ungraded||a.id.localeCompare(b.id));
const result={warning:'Catalog reconciliation only. Provisional counts are NOT official key certification. Never auto-score.',totals,papers:rows};
if(process.argv.includes('--json'))console.log(JSON.stringify(result,null,2));
else {console.log(JSON.stringify(totals));for(const p of rows.filter(p=>p.ungraded).slice(0,25))console.log(p.id+': '+p.ungraded+' ungraded; reviewed='+p.reviewed+'; key='+p.keyStatus);}
