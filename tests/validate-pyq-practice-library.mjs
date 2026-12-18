// Run from the repository root. Raw OCR records must remain ungraded.
import {readFileSync,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const read=path=>readFileSync(path,'utf8');
const data=name=>JSON.parse(read('data/quizzes/'+name+'.json'));
const {entries,typedEquivalents}=data('pyq-booklets');
const drafts=data('pyq-reader-drafts/index');
const originals=new Map(drafts.entries.map(x=>[x.file,x]));
const typed=[...data('typed-pyq-catalog').entries,...data('tnusrb-pc-catalog').entries];
const window={};
vm.runInNewContext(read('assets/js/pyq-paper-cards.js'),{window});
const routes=new Map(window.pyqPapers(typed).map(q=>[q.link,q]));
const mapped=new Set();
function claim(record){
 const original=originals.get(record.file);
 assert(original?.ungraded&&original.year===record.year,record.file);
 assert(!mapped.has(record.file),'Repeated draft '+record.file);
 mapped.add(record.file);
 return original;
}
for(const eq of typedEquivalents){
 const src=claim(eq);
 assert.equal(src.category,'TNPSC');
 assert(eq.targets.length&&eq.label);
 for(const url of eq.targets){
  const q=routes.get(url);
  assert(q&&existsSync(url)&&q.year===eq.year&&q.exam==='TNPSC'&&q.total===200,url);
  if(src.exam==='TNPSC Group I')assert.equal(url,'tnpsc-g1-'+eq.year+'-source-quiz.html');
  else assert(url.startsWith('pyq-group2-'+eq.year+'-'));
 }
}
let objective=0,scored=0,written=0,partials=0,pages=0;
for(const row of entries.filter(p=>p.file)){
 const src=claim(row);
 assert.equal(src.sourcePdf,row.pdf);
 assert.equal(src.category,row.exam);
 assert.equal(row.link,'pyq-booklet.html?paper='+row.id);
 const pack=JSON.parse(read('assets/pyq-pages/'+row.id+'.json'));
 assert.equal(pack.id,row.id);
 assert.equal(pack.source,row.pdf);
 assert.match(pack.sha256,/^[a-f0-9]{64}$/);
 const used=new Set();
 let last=0;
 for(const [num,pg] of Object.entries(row.pageStarts)){
  assert(+num>0&&+num<=row.total&&Number.isInteger(pg)&&pg>last&&pg<=src.totalPdfPages,row.id+' Q'+num);
  last=pg;
 }
 let page;
 for(let i=1;i<=row.total;i++){
  page=row.pageStarts[i]??page;
  const end=row.endPages?.[i]??page;
  assert(page&&end>=page&&end<=src.totalPdfPages,row.id);
  for(let j=page;j<=end;j++)used.add(j);
 }
 assert.deepEqual([...used].sort((a,b)=>a-b),Object.keys(pack.pages).map(Number),row.id);
 for(const str of Object.values(pack.pages)){
  const buffer=Buffer.from(str,'base64');
  assert.equal(buffer.toString('ascii',0,4),'RIFF');
  assert.equal(buffer.toString('ascii',8,12),'WEBP');
  assert.equal(buffer.readUInt32LE(4)+8,buffer.length);
  pages++;
 }
 if(row.partial){
  assert.equal(row.scorable,0);
  assert(!row.key&&row.total<row.fullCount);
  assert.deepEqual(row.availableNumbers,Array.from({length:100},(_,i)=>i+1).filter(q=>q<=30||q>=46&&q<=73||q>=89));
  assert.equal(row.availableNumbers.length,row.total);
  partials++;
 }else if(row.written){
  assert(!row.key&&row.scorable===0);
  written+=row.total;
 }else{
  assert.equal(row.key.length,row.total);
  assert.match(row.key,/^[ABCDX]+$/);
  assert.equal(row.scorable,row.key.replaceAll('X','').length);
  assert.equal(new URL(row.source).protocol,'https:');
  objective+=row.total;scored+=row.scorable;
 }
 if(row.questionText){
  const text=data(row.id);
  assert.equal(text.sourcePdf,row.pdf);
  assert.equal(text.questions.length,row.total);
  text.questions.forEach((q,i)=>{
   assert.equal(q.number,i+1);
   assert(q.text.trim()&&[...row.choices].every(k=>q.options[k]?.trim()));
   assert.equal(q.sourcePdfPage,Number(Object.entries(row.pageStarts).filter(([n])=>+n<=i+1).at(-1)[1]));
  });
  assert.deepEqual(row.alternatives,{'122':'BC','126':'BC'});
  assert.equal(row.scorable,195);
 }
}
// Every entry in the original backlog must have a specific, traceable destination.
for(const d of drafts.entries){
 if(typed.some(t=>t.id===d.id||(d.exam==='TNPSC Group IV'&&!/english/i.test(d.paperName)&&t.id==='tnpsc-g4-'+d.year&&t.typed===200)))continue;
 assert(mapped.has(d.file),'Unmapped '+d.file);
}
assert.deepEqual([mapped.size,typedEquivalents.length,objective,scored,written,partials],[79,17,7130,7097,72,1]);
console.log({mapped:mapped.size,typedSources:typedEquivalents.length,pages,objective,scored,excluded:objective-scored,written,partials});
