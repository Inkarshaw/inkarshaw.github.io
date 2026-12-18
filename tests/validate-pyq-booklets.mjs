// Run from the site root with node tests/validate-pyq-booklets.mjs
import {readFileSync,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const read=path=>readFileSync(path,'utf8');
const json=path=>JSON.parse(read(path));
const {entries}=json('data/quizzes/pyq-booklets.json');
const window={};
vm.runInNewContext(read('assets/js/pyq-paper-cards.js'),{window});
const seen=new Set(),urls=new Set();
let count=0,graded=0;
for(const row of entries){
 const {id,link,total,scorable,key,file,pdf}=row;
 assert.match(id,/^[a-z0-9-]+$/);
 assert(!seen.has(id),id);
 seen.add(id);
 assert(Number.isInteger(total)&&total>0);
 assert(Number.isInteger(scorable)&&scorable>=0&&scorable<=total);
 if(row.gk){
  assert.equal(link,'pyq-'+id+'-scored.html');
  assert(existsSync(link));
  const data=json('data/quizzes/cds-gk/'+id+'.json');
  assert.equal(data.questions.length,total);
  assert(data.questions.every((q,i)=>q.number===i+1));
  continue;
 }
 assert(row.booklet);
 assert.equal(link,'pyq-booklet.html?paper='+id);
 assert.equal(new URL(pdf).protocol,'https:');
 assert(!urls.has(pdf),pdf);
 urls.add(pdf);
 if(file){
  assert.match(file,/^(upsc|tnpsc|tnusrb)-[a-z0-9-]+\.json$/);
  const data=json('data/quizzes/pyq-reader-drafts/'+file);
  assert.equal(data.sourcePdf,pdf);
  assert.equal(data.year,row.year);
  assert(data.pages.length>1);
 }
 if(key){
  assert(!row.written);
  assert.equal(key.length,total);
  assert.match(key,/^[ABCDX]+$/);
  assert.equal(new URL(row.source).protocol,'https:');
  assert.equal(scorable,key.replaceAll('X','').length);
  for(const [n,options] of Object.entries(row.alternatives||{})){
   assert.match(options,/^[ABCD]{2,4}$/);
   assert(options.includes(key[Number(n)-1]));
  }
 }else assert.equal(scorable,0);
 graded+=scorable;
 count+=total;
}
assert.equal(window.pyqPapers(entries).length,entries.length);
console.log({papers:urls.size,positions:count,provisionallyGraded:graded,existingLinks:entries.length-urls.size});
