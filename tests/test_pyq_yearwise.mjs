// Year-wise PYQ catalog, exam/year routing, and source-integrity tests.
// Run: node tests/test_pyq_yearwise.mjs
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const read=name=>readFileSync(new URL("../"+name,import.meta.url),"utf8");
const catalog=JSON.parse(read("data/quizzes/pyq-yearwise-catalog.json"));
const qs=JSON.parse(read("data/quizzes/verified-pyqs.json"));
const hub=read("pyq-hub.html"), daily=read("daily-quiz.html");
assert.equal(catalog.schemaVersion,1);
assert.ok(catalog.entries.length>=60,"Large year-wise official archive inventory is available");
const ids=new Set();
const historical=new Map([
 ['tnusrb-police-constable-common-recruitment-2010-written-exam',[2010,'Police Constable / Common Recruitment','tnusrb-pc-2010-quiz.html']],
 ['tnusrb-police-constable-common-recruitment-2009-written-exam',[2009,'Police Constable / Common Recruitment','tnusrb-pc-2009-quiz.html']],
 ['tnusrb-fireman-2008-written-exam',[2008,'Fireman','tnusrb-fireman-2008-quiz.html']],
 ['tnusrb-police-constable-2008-written-exam',[2008,'Police Constable / Common Recruitment',undefined]]
]);
assert.deepEqual(catalog.entries.filter(e=>e.year<2012).map(e=>e.id).sort(),[...historical.keys()].sort());
for(const record of catalog.entries){
 assert.ok(!ids.has(record.id),"No duplicate exam-year records: "+record.id);
 ids.add(record.id);
 assert.match(record.url,/^https:\/\//);
 if(record.year<2012){
  assert.equal(record.category,'TNUSRB');
  assert.deepEqual([record.year,record.exam,record.textQuiz],historical.get(record.id));
  if(record.id==='tnusrb-police-constable-2008-written-exam'){assert.ok(!record.quiz&&!record.textQuiz);assert.match(record.notes,/Full MCQ booklet and official answer key not recovered/);}
 }else assert.ok(record.year>=2012&&record.year<=2026);
 assert.ok(["TNPSC","TNUSRB","UPSC","SSC","Railways"].includes(record.category));
 assert.ok(["official-archive","official-paper","login-or-limited"].includes(record.access));
 if(record.access==="official-paper")assert.ok(record.url.toLowerCase().includes(".pdf"),"Claim direct PDF only for actual PDF links");
 if(record.quiz){
  const year=new URL(record.quiz,"https://clearexams.ink").searchParams.get("pyqYear");
  assert.equal(Number(year),record.year,"Quiz year matches source year");
  const source=record.category==="TNPSC"?(record.exam==="Group IV"?"TNPSC Group IV":record.exam==="Group II / IIA"?"TNPSC Group II/IIA":""):"UPSC Civil Services Prelims";
  assert.ok(source,"Quiz source mapping is known");
  assert.ok(qs.filter(q=>q.SourceExam===source&&Number(q.SourceYear)===record.year).length>=10,"Practice link only where 10 reviewed questions exist");
 }
}
assert.ok(catalog.limitations.IBPS.includes("does not release"));
assert.ok(catalog.entries.some(x=>x.category==="TNUSRB"&&x.year===2019));
assert.ok(catalog.entries.some(x=>x.category==="UPSC"&&x.year===2026));
assert.ok(catalog.entries.some(x=>x.category==="TNPSC"&&x.year===2012));
assert.ok(catalog.entries.some(x=>x.category==="SSC"&&x.access==="login-or-limited"));
for(const html of [hub,daily]){
 let scripts=0;
 for(const m of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)){
  if(/src\s*=|application\/ld\+json/i.test(m[1]))continue;
  new vm.Script(m[2],{filename:"inline.js"});scripts++;
 }
 assert.ok(scripts>=1,"Inline JavaScript compiles");
}
for(const id of ["pyqSearch","pyqFamily","pyqExam","pyqYear","pyqItems","catalogStats"])assert.ok(hub.includes('id="'+id+'"'));
for(const id of ["pyqYearSelect","pyqYearField"])assert.ok(daily.includes('id="'+id+'"'));
const yearLine=daily.split("\n").find(l=>l.startsWith("function yearFiltered("));
assert.ok(yearLine);
const ctx={pyqYearSelect:{value:"2023"}};
vm.createContext(ctx);
vm.runInContext(yearLine,ctx,{timeout:1000});
let out=ctx.yearFiltered(qs);
assert.equal(out.length,10);
assert.ok(out.every(q=>q.SourceExam==="UPSC Civil Services Prelims"));
ctx.pyqYearSelect.value="2024";
out=ctx.yearFiltered(qs);
assert.equal(out.length,50);
assert.equal(out.filter(q=>q.SourceExam==="TNPSC Group IV").length,30);
assert.equal(out.filter(q=>q.SourceExam==="TNPSC Group II/IIA").length,20);
ctx.pyqYearSelect.value="";
assert.equal(ctx.yearFiltered(qs).length,qs.length);
assert.ok(daily.includes("pyqYear:pyqYearSelect?.value"),"Resume state includes source year");
assert.ok(daily.includes('u.searchParams.set("pyqYear",pyqYearSelect.value)'),"Share link includes source year");
assert.ok(daily.includes("fillYearChoices(quizParams.get(\"pyqYear\"))"),"Deep links restore year");
assert.ok(daily.includes("pyqYearSelect.addEventListener"),"Changing exam year selects a new set");
console.log("Year-wise PYQs: "+catalog.entries.length+" official/source-access records across "+new Set(catalog.entries.map(x=>x.category)).size+" boards, 20 reviewed quiz questions and year-specific routes validated.");

// SSC external archive links must stay distinct from official papers and typed quizzes.
const sscReferenceLine = hub.split("\n").find(l=>l.startsWith("const sscExternalReferences = "));
assert.ok(sscReferenceLine);
const external = vm.runInNewContext(sscReferenceLine+"\nsscExternalReferences");
assert.equal(Object.keys(external).length,4);
for(const exam of ["CGL","CHSL"]) for(const year of [2024,2025]){
 const ref=external[exam+":"+year];
 assert.ok(ref && ref.label.includes(String(year)) && /^https:\/\//.test(ref.url));
 const record=catalog.entries.find(e=>e.category==="SSC"&&e.exam===exam&&e.year===year);
 assert.equal(record.access,"login-or-limited");
 assert.ok(!record.quiz,"No invented full-paper quiz");
}
assert.ok(hub.includes('Candidate login or limited access window may apply.'));

const railwayRefs=JSON.parse(read("data/quizzes/railway-pyq-reference-catalog.json"));
assert.equal(railwayRefs.referenceOnly,true);assert.equal(railwayRefs.gradingEnabled,false);
assert.equal(railwayRefs.entries.length,11);
assert.equal(new Set(railwayRefs.entries.map(e=>e.exam+"|"+e.year)).size,11);
for(const e of railwayRefs.entries){assert.equal(e.category,"Railways");assert.equal(e.access,"login-or-limited");assert.match(e.url,/^https:\/\/www\.rrbcdg\.gov\.in\//);assert.ok(!e.quiz);assert.ok(e.documents.every(d=>["reference","official-notices"].includes(d.type)));}
assert.ok(hub.includes("railway-pyq-reference-catalog.json"));

const bankRefs=JSON.parse(read("data/quizzes/banking-pyq-reference-catalog.json"));
assert.equal(bankRefs.referenceOnly,true);assert.equal(bankRefs.gradingEnabled,false);
assert.equal(new Set(bankRefs.entries.map(e=>e.exam)).size,8);
assert.equal(new Set(bankRefs.entries.map(e=>e.id)).size,bankRefs.entries.length);
for(const e of bankRefs.entries){assert.equal(e.category,"Banking");assert.equal(e.access,"reference-only");assert.ok(!e.quiz);assert.ok(e.documents.every(d=>d.type==="reference"));assert.ok(e.notes.includes("No local typed quiz"));}
assert.ok(hub.includes("banking-pyq-reference-catalog.json"));
assert.ok(read("assets/js/typed-pyq-catalog.js").includes("banking-pyq-reference-catalog.json"));
assert.ok(read("pyq-typed-library.html").includes('value="Banking"'));
