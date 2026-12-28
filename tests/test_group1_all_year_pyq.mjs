// Group I all-years PYQ index and full-paper answer-sheet source integrity.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import vm from 'node:vm';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const catalog=JSON.parse(read('data/quizzes/tnpsc-group1-all-years.json'));
const companions=JSON.parse(read('data/quizzes/original-paper-practice.json'));
const typed=JSON.parse(read('data/quizzes/typed-pyq-catalog.json'));
const page=read('tnpsc-group1-pyq.html');
const script=read('assets/js/pyq-original-paper.js');
assert.equal(catalog.schemaVersion,1);
assert.match(catalog.updatedOn,/^\d{4}-\d{2}-\d{2}$/);
const years=catalog.entries.map(e=>e.year);
assert.deepEqual(years,[2026,2025,2024,2022,2021,2019,2017,2015,2014,2013,2011,2010,2009,2007]);
assert.equal(new Set(years).size,years.length,'No duplicate indexed years');
assert.ok(!years.includes(2023),'No fabricated 2023 Prelims year');
assert.equal(catalog.specialYears[0].year,2023);
assert.equal(catalog.specialYears[0].stage,'mains-only');
assert.match(catalog.mainsArchiveUrl,/tnpsc\.gov\.in\/English\/descriptive-questions\.html/);
const keyByYear=new Map(catalog.entries.map(e=>[e.year,e]));
const practice=new Map(companions.papers.filter(p=>p.exam==='Group I'||p.year===2011).map(p=>[p.id,p]));
assert.equal(practice.size,9);
const companionKeyStatus=new Map([
 [2024,'official-final-key-mapped-subject-003'],
 [2015,'official-final-key-GS0811-omega'],
 [2011,'official-final-key-series-d'],
]);
for(const year of [2026,2025,2024,2022,2021,2019,2017,2015,2011]){
 const e=keyByYear.get(year),p=practice.get(e.practicePaperId);
 assert.ok(p,'Missing 200-answer paper '+year);
 assert.equal(p.year,year);
 assert.equal(p.questionCount,200);
 assert.equal(p.durationMinutes,180);
 assert.equal(p.transcriptionStatus,'not-transcribed');
 assert.match(p.paperUrl,/^https:\/\/(?:www\.)?tnpsc\.gov\.in\//i);
 assert.equal(e.paperUrl,p.paperUrl);
 assert.equal(p.answerKeyStatus,companionKeyStatus.get(year)??'official-pdf-only','Matching booklet key status: '+year);
}
assert.equal(catalog.entries.filter(x=>x.typedUrl).length,years.length,'Every indexed prelims year has a typed reader');
const typedStarterCounts=new Map([[2015,200],[2017,200],[2019,200],[2021,200],[2022,200],[2024,200],[2025,200]]);
for(const [year,count] of typedStarterCounts){
 const e=keyByYear.get(year);
 assert.equal(e.typedQuestionCount,count,'Partial text count remains truthful: '+year);
 assert.equal(e.typedUrl,'tnpsc-group1-typed-years.html?year='+year);
 assert.equal(e.provisionallyScorable,year===2017?189:year===2015?192:0);
}

for(const y of [2011,2026]){
 const e=keyByYear.get(y);
 assert.equal(e.typedQuestionCount,200);
 assert.ok(existsSync(new URL('../'+e.typedUrl,import.meta.url)));
 assert.ok(typed.entries.some(x=>x.year===y&&x.paper.includes('Group I')));
}
assert.equal(keyByYear.get(2024).provisionallyScorable,0);
assert.match(keyByYear.get(2024).finalKeyUrl,/04_2024_GR_I_PRELIM_FAK\.pdf/);
assert.equal(keyByYear.get(2022).provisionallyScorable,0);
assert.match(keyByYear.get(2022).finalKeyUrl,/Gr_I_Ans_Key_19_11_22\.pdf/);
assert.equal(keyByYear.get(2026).provisionallyScorable,0);
assert.equal(keyByYear.get(2011).provisionallyScorable,192);
for(const y of [2014,2013,2010,2009,2007]){
 const e=keyByYear.get(y);
 assert.equal(e.paperUrl,null);
 assert.equal(e.practicePaperId,null);
 assert.equal(e.typedQuestionCount,200);
 assert.equal(e.provisionallyScorable,0);
 assert.match(e.sourceStatus,/secondary.*(?:ungraded|practice)/);
 const listing=typed.entries.find(x=>x.id==='tnpsc-g1-'+y);
 assert.equal(listing.link,({2014:'pyq-group1-2014-full.html',2013:'pyq-group1-2013-full.html',2009:'tnpsc-group1-2009-paper.html?edition=practice',2007:'tnpsc-group1-2007-paper.html?edition=practice'})[y]??e.typedUrl);
 assert.equal(listing.practiceOnlyScorable,200);
 assert.equal(listing.typed,e.typedQuestionCount);
 assert.equal(listing.scorable,0);
 assert.ok(existsSync(new URL('../'+listing.link.split('?')[0],import.meta.url)));
}
assert.match(page,/data\/quizzes\/tnpsc-group1-all-years\.json/);
assert.match(page,/tnpsc-group1-syllabus\.html/);
assert.match(page,/descriptive-questions\.html/);
assert.doesNotMatch(page,/PDF answer sheet|Earlier study edition/);
assert.match(page,/all 200 questions/i);
assert.match(page,/2022, 2024, 2025 and 2026/);
assert.match(page,/Original Question Paper/);
assert.match(page,/hasBilingual\(x\)\?'English & Tamil'/);
const hub=read('pyq-hub.html');
const merge=hub.slice(hub.indexOf('function mergeGroupI('),hub.indexOf('let visibleLimit='));
const indexYearRows=JSON.parse(read('data/quizzes/pyq-yearwise-catalog.json')).entries;
const mergeGroupI=vm.runInNewContext(merge+';mergeGroupI');
const merged=mergeGroupI(indexYearRows,catalog);
const cards=merged.filter(e=>e.category==='TNPSC'&&e.exam==='Group I');
assert.deepEqual(Array.from(cards,e=>e.year).sort(),[...years].sort());
assert.equal(merged.length-cards.length,indexYearRows.filter(e=>e.category!=='TNPSC'||e.exam!=='Group I').length);
for(const row of cards){
 const e=keyByYear.get(row.year);
 assert.equal(row.groupIQuiz,e.bilingualSourceTypedUrl||e.typedUrl);
 assert.equal(row.scorable,e.bilingualSourceTypedIndicativeScorable??e.provisionallyScorable);
 assert.equal(row.practiceOnly,row.year===2022?190:undefined);
 assert.ok(existsSync(new URL('../'+row.groupIQuiz.split('?')[0],import.meta.url)));
}
const badIndex={schemaVersion:1,entries:[{...keyByYear.get(2024),typedUrl:'invalid',bilingualSourceTypedUrl:'invalid'}]};
assert.equal(mergeGroupI([],badIndex).length,0);
assert.match(page,/link\('Start Quiz',fullPath,true\)/);
assert.equal(keyByYear.get(2015).typedQuestionCount,200);
assert.equal(keyByYear.get(2015).fullPracticeUrl,'pyq-group1-2015-full.html');
assert.match(page,/Original papers/);
assert.match(read('pyq-hub.html'),/href="tnpsc-group1-pyq\.html"/);
assert.match(read('tnpsc-group1-syllabus.html'),/href="tnpsc-group1-pyq\.html"/);
assert.match(read('sitemap.xml'),/tnpsc-group1-pyq\.html/);
assert.match(script,/answerReferenceLabel/);
assert.match(script,/digital scoring not verified/);
const inline=page.match(/<script>([\s\S]*?)<\/script>/);
assert.ok(inline);
new vm.Script(inline[1],{filename:'tnpsc-group1-pyq.html:inline-js'});
// Verify actual card rendering, not merely the presence of route strings.
const src25=JSON.parse(read('data/quizzes/tnpsc-g1-2025-beta-source-bilingual.json'));
const y25=keyByYear.get(2025);
assert.equal(y25.bilingualSourceTypedQuestionCount,src25.questions.length);
assert.equal(y25.bilingualSourceTypedIndicativeScorable,src25.questions.filter(q=>q.scoreEligible).length);
assert.equal(y25.bilingualSourceTypedExcluded,src25.questions.filter(q=>!q.scoreEligible).length);
assert.equal(y25.fullPracticeUrl,'pyq-group1-2025-full.html','Retain legacy attempts and their separate scoring');
assert.equal(y25.fullPracticeScorable,200,'Do not overwrite the legacy comparison count');
class El {
 constructor(tag=''){this.tag=tag;this.children=[];this.dataset={};this.attributes={};this.textContent='';this.classList={add(){}};}
 append(...nodes){this.children.push(...nodes);}
 replaceChildren(...nodes){this.children=nodes;}
 setAttribute(k,v){this.attributes[k]=v;}
 addEventListener(k,cb){this[k]=cb;}
 get text(){return this.textContent+this.children.map(n=>n.text).join(' | ');}
}
const nodes=new Map(),get=id=>{if(!nodes.has(id))nodes.set(id,new El());return nodes.get(id);};
const buttons=['all','bilingual','pdf'].map(filter=>{const el=new El('button');el.dataset.filter=filter;return el;});
vm.runInNewContext(inline[1],{document:{getElementById:get,querySelectorAll:()=>buttons,createElement:tag=>new El(tag)},URL,Date,fetch:async()=>({ok:true,json:async()=>catalog})});
await new Promise(resolve=>setImmediate(resolve));
const cardFor=year=>get('cards').children.find(c=>c.children[0]?.children[0]?.textContent===String(year));
const actions=c=>c.children.find(n=>n.className==='actions').children;
assert.equal(get('cards').children.length,14);
assert.equal(get('typed').textContent,'2,800 typed questions','Do not double count editions');
const c25=cardFor(2025);
assert.match(c25.text,/English & Tamil/);
assert.match(c25.text,/195\/200 indicative final-key practice grades · 5 ALL excluded/);
assert.deepEqual(actions(c25).slice(0,2).map(a=>a.href),['tnpsc-g1-2025-source-quiz.html','pyq-group1-2025-full.html']);
assert.ok(actions(c25).some(a=>a.href===y25.paperUrl));
buttons[1].click();
assert.deepEqual(get('cards').children.map(c=>Number(c.children[0].children[0].textContent)),[2026,2025,2024,2022]);
for(const year of [2026,2024,2022])assert.equal(actions(cardFor(year))[0].href,'tnpsc-g1-'+year+'-source-quiz.html');
buttons[2].click();
assert.ok(cardFor(2025));
buttons[0].click();
assert.equal(get('cards').children.length,14);

new vm.Script(script,{filename:'assets/js/pyq-original-paper.js'});
console.log('Group I all-years PYQ source, discoverability, and interaction checks passed');
