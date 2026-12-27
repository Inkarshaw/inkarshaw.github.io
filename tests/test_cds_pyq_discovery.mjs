/* Browser-like smoke checks: CDS papers appear and filter in the typed PYQ library. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
const root=path.resolve(import.meta.dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const cds=JSON.parse(read('data/quizzes/cds-gk/index.json'));
assert.equal(cds.paperStatuses.length,17);

class Element {
 constructor(tag='div',id=''){
  this.tagName=tag;this.id=id;this.children=[];this.style={};
  this.hidden=false;this.value='';this.className='';this.href='';
  this.listeners={};this._text='';
 }
 append(...nodes){this.children.push(...nodes);}
 replaceChildren(...nodes){this.children=[...nodes];this._text='';}
 set textContent(v){this._text=String(v);this.children=[];}
 get textContent(){return this._text+this.children.map(e=>e.textContent??'').join('');}
 setAttribute(name,value){this[name]=String(value);}
 addEventListener(name,fn){this.listeners[name]=fn;}
 dispatch(name){assert.equal(typeof this.listeners[name],'function','Missing '+name+' listener on '+this.id);this.listeners[name]({target:this,type:name});}
}
const ids=['search','examFilter','coverageFilter','yearFilter','cards','stats','showing','empty','showMore','dataNotice'];
const nodes=Object.fromEntries(ids.map(id=>[id,new Element('div',id)]));
for(const id of ['search','examFilter','coverageFilter','yearFilter'])nodes[id].tagName='input';
nodes.search.value='';
nodes.examFilter.value='all';
nodes.coverageFilter.value='all';
nodes.yearFilter.value='all';
const document={
 getElementById:id=>nodes[id]??null,
 createElement:tag=>new Element(tag)
};
const fetch=async url=>{
 const clean=String(url);
 assert.match(clean,/^data\/quizzes\/[a-z0-9/_-]+\.json$/);
 return {ok:true,json:async()=>JSON.parse(read(clean))};
};
const js=read('assets/js/pyq-paper-cards.js').replace('window.pyqPapers','globalThis.pyqPapers')+'\n'+read('assets/js/typed-pyq-catalog.js');
new vm.Script(js,{filename:'assets/js/typed-pyq-catalog.js'}).runInNewContext({document,fetch,URLSearchParams,console},{timeout:4000});
await new Promise(resolve=>setImmediate(resolve));
assert.equal(nodes.dataNotice.textContent,'');
function cdsCards(){
 return nodes.cards.children.filter(card=>card.children.some(child=>child.tagName==='h2'&&/^CDS (?:I|II) · General Knowledge$/.test(child.textContent)));
}
function links(card){return card.children.filter(child=>child.tagName==='a').map(child=>child.href);}
assert.equal(cdsCards().length,17,'All 17 CDS paper cards must load on the initial PYQ library screen');
const allLinks=['typed-pyq-catalog','tnusrb-pc-catalog','tnusrb-fireman-catalog'].flatMap(name=>JSON.parse(read('data/quizzes/'+name+'.json')).entries.map(e=>e.revisedPracticeLink||e.fullPaperPracticeLink||e.link));
const cdsPositions = cds.paperStatuses.reduce((sum, paper) => sum + paper.provisionalFourOptionSets, 0);
assert.equal(cdsPositions,2040);
// The total includes eligible adapted quizzes and indexed objective papers.
// Written practice and incomplete scans have separate counts.
const booklets=JSON.parse(read('data/quizzes/pyq-booklets.json')).entries.filter(q=>q.file||q.shift||q.questionText);
const shifts=booklets.filter(q=>q.shift);
assert.equal(shifts.length,48);
assert(shifts.every(q=>q.scorable===100&&q.total===100));
const playLinks=nodes.cards.children.flatMap(c=>c.children.filter(a=>a.className==='play').map(a=>a.href));
const adapted=playLinks.filter(url=>url.startsWith('pyq-full-quiz.html?'));
const typedBooklets=booklets.filter(q=>q.questionText===true);
const quizzes=new Set([...allLinks.filter(link=>link!=='tnusrb-si-2022-quiz.html'&&link!=='tnusrb-si-2020-quiz.html'&&link!=='tnusrb-si-2015-quiz.html'&&link!=='tnusrb-si-2010-quiz.html'),...adapted,...typedBooklets.filter(q=>q.scorable&&!q.partial&&!q.written).map(q=>q.link)]);
assert.equal(new Set(playLinks).size,playLinks.length,'No duplicate practice links');
assert.equal(adapted.length,3);
for(const q of typedBooklets)assert(playLinks.includes(q.link),q.id+': typed edition must remain playable');
for(const q of booklets.filter(q=>!q.questionText))assert(!playLinks.includes(q.link),q.id+': PDF-only mock must not be advertised as playable');
const incompleteCards=nodes.cards.children.filter(c=>c.children.some(e=>e.className==='status'&&/Incomplete/.test(e.textContent))).length;
const writtenCards=nodes.cards.children.filter(c=>c.children.some(e=>e.className==='status'&&/Written practice/.test(e.textContent))).length;
assert.deepEqual(nodes.stats.children.map(n=>n.textContent),[
 (quizzes.size+cds.paperStatuses.length)+' quizzes',
 writtenCards+' written papers',
 ...(incompleteCards?[incompleteCards+' incomplete']:[])
]);
assert.equal(playLinks.length,quizzes.size+cds.paperStatuses.length+incompleteCards+writtenCards);
for(const [format,total] of [['booklet',typedBooklets.filter(q=>q.shift).length],['written',writtenCards],['partial',incompleteCards]]){
 nodes.coverageFilter.value=format;nodes.coverageFilter.dispatch('change');
 assert.equal(nodes.cards.children.length,total,format);
}
nodes.coverageFilter.value='all';nodes.coverageFilter.dispatch('change');
const expected=cds.paperStatuses.map(x=>x.scoredLink??'pyq-cds.html?paper='+x.id).sort();
assert.deepEqual(cdsCards().flatMap(links).sort(),expected,'Every CDS card must deep-link to its own question paper');
for(const paper of cds.paperStatuses){
 const href=paper.scoredLink??'pyq-cds.html?paper='+paper.id;
 const card=cdsCards().find(c=>links(c).includes(href));
 assert.ok(card,'Missing matching CDS GK route '+paper.id);
 assert.match(card.textContent,paper.scoredLink?/Provisional answer key/:/Ungraded practice/);
}

nodes.examFilter.value='UPSC';nodes.examFilter.dispatch('change');
assert.equal(cdsCards().length,17,'UPSC board filter must show all 17 CDS papers');

nodes.examFilter.value='TNPSC';nodes.examFilter.dispatch('change');
nodes.yearFilter.value='2024';nodes.yearFilter.dispatch('change');
const group2English=nodes.cards.children.filter(c=>c.children.some(child=>child.tagName==='h2'&&child.textContent==='Group II / IIA · General English + General Studies'));
assert.equal(group2English.length,1);
assert.deepEqual(links(group2English[0]),['pyq-group2-2024-en-full.html']);
assert.match(group2English[0].textContent,/200 questions.*Start Quiz/);
nodes.examFilter.value='UPSC';nodes.examFilter.dispatch('change');
nodes.yearFilter.value='2026';nodes.yearFilter.dispatch('change');
const upsc2026=nodes.cards.children.filter(card=>card.children.some(child=>child.tagName==='h2'&&/^Civil Services Prelims · /.test(child.textContent)));
assert.equal(upsc2026.length,2,'Both UPSC 2026 full papers must be discoverable');
assert.deepEqual(upsc2026.flatMap(links).sort(),['pyq-upsc-2026-csat-scored.html','pyq-upsc-2026-gs1-scored.html']);
assert.ok(upsc2026.every(card=>/Provisional answer key/.test(card.textContent)));
nodes.yearFilter.value='2019';nodes.yearFilter.dispatch('change');
assert.deepEqual(cdsCards().map(x=>x.children.find(y=>y.tagName==='h2').textContent).sort(),
 ['CDS I · General Knowledge','CDS II · General Knowledge']);
assert.deepEqual(cdsCards().flatMap(links).sort(),
 ['pyq-cds-i-2019-gk-scored.html','pyq-cds-ii-2019-gk-scored.html']);

nodes.yearFilter.value='2020';nodes.yearFilter.dispatch('change');
assert.deepEqual(cdsCards().flatMap(links).sort(),['pyq-cds-i-2020-gk-scored.html','pyq-cds-ii-2020-gk-scored.html']);

nodes.yearFilter.value='all';nodes.yearFilter.dispatch('change');
nodes.search.value='CDS';nodes.search.dispatch('input');
assert.equal(cdsCards().length,17,'Searching CDS must display all CDS paper cards');

nodes.coverageFilter.value='source-only';nodes.coverageFilter.dispatch('change');
assert.equal(cdsCards().length,0,'CDS text papers must not be mislabelled source-only');

nodes.coverageFilter.value='full-numbered-draft';nodes.coverageFilter.dispatch('change');
assert.equal(cdsCards().length,17,'All CDS text papers belong in complete-numbered draft coverage');

// The old Fireman exam must not turn the incomplete PC 2008 archive into a completed PC quiz.
nodes.search.value='';nodes.search.dispatch('input');
nodes.examFilter.value='TNUSRB';nodes.examFilter.dispatch('change');
nodes.yearFilter.value='2008';nodes.yearFilter.dispatch('change');
nodes.coverageFilter.value='all';nodes.coverageFilter.dispatch('change');
const fire=nodes.cards.children.find(card=>links(card).includes('tnusrb-fireman-2008-quiz.html'));
assert.ok(fire,'Fireman 2008 quiz must be playable under TNUSRB');
assert.match(fire.textContent,/Fireman · Series A study reprint/);
assert.match(fire.textContent,/Reprint \/ editorial practice only/);
assert.ok(nodes.cards.children.some(card=>/PC 2008 — incomplete source/.test(card.textContent)&&/Source only/.test(card.textContent)));
assert.ok(!nodes.cards.children.some(card=>links(card).includes('tnusrb-pc-2008-quiz.html')));
nodes.yearFilter.value='2025';nodes.yearFilter.dispatch('change');
const si25=nodes.cards.children.find(c=>links(c).includes('tnusrb-si-2025-revised-quiz.html'));
assert.ok(si25,'Revised SI 2025 primary quiz must be discoverable');
assert.match(si25.textContent,/129\/140 graded/);
assert.ok(links(si25).includes('tnusrb-si-2025-quiz.html'));
nodes.yearFilter.value='2022';nodes.yearFilter.dispatch('change');
const tet=nodes.cards.children.find(card=>links(card).includes('pyq-booklet.html?paper=tnusrb-si-2022-tamil-a-typed'));
assert.ok(tet,'SI Tamil eligibility must appear separately from the 2022 SI main exam');
assert.match(tet.textContent,/Tamil Eligibility Test/);
assert.match(tet.textContent,/100\/100 graded/);
const dept22=nodes.cards.children.find(card=>links(card).includes('pyq-booklet.html?paper=tnusrb-si-2022-dept-police-a-typed'));
assert.ok(dept22,'SI 2022 departmental main must be separately discoverable');
assert.match(dept22.textContent,/Departmental Police main examination/);
assert.match(dept22.textContent,/156\/170 graded/);
const open22=nodes.cards.children.find(card=>links(card).includes('pyq-booklet.html?paper=tnusrb-si-2022-open-a-typed'));
assert.ok(open22,'New full Series A Open main edition');
assert.match(open22.textContent,/133\/140 graded/);
assert.ok(links(open22).includes('tnusrb-si-2022-quiz.html'));
assert.equal(nodes.cards.children.filter(c=>c.children.some(a=>a.className==='play'&&a.href==='tnusrb-si-2022-quiz.html')).length,0);
nodes.yearFilter.value='2010';nodes.yearFilter.dispatch('change');
const open10=nodes.cards.children.find(card=>links(card).includes('pyq-booklet.html?paper=tnusrb-si-2010-open-a-typed'));
assert.ok(open10,'New reviewed SI 2010 Type A');
assert.match(open10.textContent,/136\/140 graded/);
assert.ok(links(open10).includes('tnusrb-si-2010-quiz.html'));
assert.equal(nodes.cards.children.filter(c=>c.children.some(a=>a.className==='play'&&a.href==='tnusrb-si-2010-quiz.html')).length,0);
nodes.yearFilter.value='2015';nodes.yearFilter.dispatch('change');
const open15=nodes.cards.children.find(card=>links(card).includes('pyq-booklet.html?paper=tnusrb-si-2015-open-a-typed'));
assert.ok(open15,'New reviewed SI 2015 Series A');
assert.match(open15.textContent,/125\/140 graded/);
assert.ok(links(open15).includes('tnusrb-si-2015-quiz.html'));
assert.equal(nodes.cards.children.filter(c=>c.children.some(a=>a.className==='play'&&a.href==='tnusrb-si-2015-quiz.html')).length,0);
nodes.yearFilter.value='2020';nodes.yearFilter.dispatch('change');
const open20=nodes.cards.children.find(card=>links(card).includes('pyq-booklet.html?paper=tnusrb-si-2020-open-c-typed'));
assert.ok(open20,'New reviewed SI 2020 Series C');
assert.match(open20.textContent,/136\/140 graded/);
assert.ok(links(open20).includes('tnusrb-si-2020-quiz.html'));
assert.equal(nodes.cards.children.filter(c=>c.children.some(a=>a.className==='play'&&a.href==='tnusrb-si-2020-quiz.html')).length,0);
nodes.yearFilter.value='2023';nodes.yearFilter.dispatch('change');
const tet23=nodes.cards.children.find(card=>links(card).includes('pyq-booklet.html?paper=tnusrb-si-2023-tamil-a-typed'));
assert.ok(tet23,'SI Tamil eligibility must appear separately from 2023 SI main');
assert.match(tet23.textContent,/Tamil Eligibility Test/);
assert.match(tet23.textContent,/100\/100 graded/);
const dept=nodes.cards.children.find(card=>links(card).includes('pyq-booklet.html?paper=tnusrb-si-2023-dept-police-a-typed'));
assert.ok(dept,'Departmental police must appear separately from Open and Tamil eligibility');
assert.match(dept.textContent,/Departmental Police main examination/);
assert.match(dept.textContent,/155\/170 graded/);
const fire23=nodes.cards.children.find(card=>links(card).includes('pyq-booklet.html?paper=tnusrb-si-2023-dept-fire-a-typed'));
assert.ok(fire23,'Fire and Rescue departmental paper distinct from police, Tamil and Open');
assert.match(fire23.textContent,/Departmental Fire & Rescue Services main examination/);
assert.match(fire23.textContent,/157\/170 graded/);
console.log('PASS CDS discoverability: 17 selectable full-paper cards, UPSC/year/search/coverage filters and safe deep links.');
