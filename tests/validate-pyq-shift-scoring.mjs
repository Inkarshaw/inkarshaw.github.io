// Run from the site root with node tests/validate-pyq-shift-scoring.mjs
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';

const read=path=>JSON.parse(readFileSync(path,'utf8'));
const shifts=read('data/quizzes/pyq-booklets.json').entries.filter(r=>r.shift);
const rows=shifts.filter(r=>r.shiftPages);
const counts={},pdfs=new Set(),hashes=new Set();
const sourcePattern=/^https:\/\/(?:cdn-images\.prepp\.in\/public\/image|kdcampus\.live\/uploaded\/previous_year_paper)\/[a-zA-Z0-9._%+-]+\.pdf$/i;
assert.equal(shifts.length,48);
assert.equal(rows.length,41);
let pages=0;
const bindings=[];
for(const r of rows){
 const {id,year,categoryName,key,pdf,source,earlierPdf}=r;
 assert(r.booklet&&!r.file&&!r.written&&!r.partial,id);
 assert.equal(r.link,'pyq-booklet.html?paper='+id);
 assert.equal(r.exam,['CGL','CHSL'].includes(categoryName)?'SSC':'Railways');
 assert.equal(r.total,100);
 assert.equal(r.scorable,100);
 assert.match(key,/^[ABCD]{100}$/);
 assert.equal(r.keyKind,'secondary');
 assert(r.keyNote);
 assert.match(pdf,sourcePattern);
 assert.match(source,sourcePattern);
 assert(!pdfs.has(pdf),id);
 pdfs.add(pdf);
 counts[categoryName+' '+year]=(counts[categoryName+' '+year]||0)+1;
 assert.equal(!!earlierPdf,categoryName==='Group D'&&year===2022,id);
 if(earlierPdf){
  assert.notEqual(earlierPdf,pdf);
  assert.match(earlierPdf,sourcePattern);
  assert.equal(source,pdf);
  assert.equal(r.edition,'response-sheet');
 }else assert.equal(r.edition,undefined);
 assert.equal(!!r.sections,categoryName==='CHSL'&&year!==2023,id);
 const pack=read('assets/pyq-pages/'+id+'.json');
 assert.equal(pack.id,id);
 assert.equal(pack.source,pdf);
 assert.match(pack.sha256,/^[a-f0-9]{64}$/);
 assert(!hashes.has(pack.sha256),id);
 hashes.add(pack.sha256);
 const visited=new Set();
 let page=0;
 for(let n=1;n<=100;n++){
  const start=r.pageStarts[n]??page,end=r.endPages?.[n]??start;
  assert(Number.isInteger(start)&&start>=page&&start>0&&Number.isInteger(end)&&end>=start,id+' Q'+n);
  page=start;
  for(let p=start;p<=end;p++)assert(pack.pages[p],id+' page '+p);
  visited.add(start);
 }
 for(const [pg,b64] of Object.entries(pack.pages)){
  const bytes=Buffer.from(b64,'base64');
  assert.equal(bytes.toString('ascii',0,4),'RIFF',id+' '+pg);
  assert.equal(bytes.toString('ascii',8,12),'WEBP');
  assert.equal(bytes.readUInt32LE(4)+8,bytes.length);
  pages++;
 }
 assert.equal(visited.size,Object.keys(r.pageStarts).length);
 bindings.push([id,pack.sha256,source,key]);
}
assert.deepEqual(counts,{
 'CGL 2025':5,'CGL 2024':3,'CGL 2022':3,'CGL 2019':3,
 'CHSL 2024':4,'CHSL 2023':2,'CHSL 2021':1,'NTPC 2026':4,
 'Group D 2026':2,'Group D 2025':4,'Group D 2022':7,'Group D 2018':3
});
const editorial=rows.filter(r=>r.editorialAnswers);
assert.equal(editorial.length,1);
const [mixed]=editorial;
assert.equal(mixed.id,'ssc-cgl-sep-13-2025-1');
assert.deepEqual(Object.keys(mixed.editorialAnswers),['52','54','55','77','78']);
assert.equal(Object.keys(mixed.editorialAnswers).map(n=>mixed.key[n-1]).join(''),'CACCC');
// Detect accidental changes to the reviewed pairing of booklet, source and option order.
const digest=createHash('sha256').update(JSON.stringify(bindings.sort())).digest('hex');
assert.equal(digest,'c5a22a621aeead3819f92df50a08825b495930e93f3e5a311bf14d507e215709');
console.log('PASS',rows.length,'shift quizzes,',pages,'pages, 4100 provisionally graded positions.');
