/* Typed PYQ coverage catalogue: source-controlled counts; never infer verified text from number coverage. */
(()=>{
'use strict';
const $=id=>document.getElementById(id);
const expectedLink=/^(?:(?:tnpsc|tnusrb|pyq)-[a-z0-9-]+\.html(?:\?year=20\d{2})?|tnpsc-group1-200[79]-paper\.html\?edition=practice|pyq-bulk-reader\.html\?paper=[a-z0-9-]+|pyq-cds\.html\?paper=cds-(?:i|ii)-20\d{2}-gk)$/;
let entries=[],catalogEntries=[];

let adapted=[], archive=[], machineDrafts=[]; let archiveVisible=16;
function isReadyAdapted(q){
return q&&q.ID&&q.Question&&q.SourceType==='Adapted PYQ'&&String(q.Active||'').toUpperCase()!=='FALSE'&&
  /^(?:TNPSC|UPSC) /.test(q.SourceExam||'')&&/^20\d{2}$/.test(String(q.SourceYear))&&
  ['A','B','C','D'].includes(q.CorrectAnswer)&&
  ['A','B','C','D'].every(a=>String(q['Option'+a]||'').trim())&&
  new Set(['A','B','C','D'].map(a=>String(q['Option'+a]).trim().toLowerCase())).size===4&&
  /^https:\/\/(?:www\.)?(?:tnpsc\.gov\.in|upsc\.gov\.in)\//i.test(String(q.SourceURL||''));
}
function collectAdapted(rows){
if(!Array.isArray(rows))throw Error('Adapted bank is not an array');
const map=new Map(),ids=new Set();
for(const q of rows){
  if(!isReadyAdapted(q)||ids.has(q.ID))continue;
  ids.add(q.ID);
  const key=q.SourceExam+'|'+q.SourceYear;
  if(!map.has(key))map.set(key,{exam:q.SourceExam.startsWith('TNPSC ')?'TNPSC':'UPSC',paper:q.SourceExam,year:Number(q.SourceYear),count:0});
  map.get(key).count++;
}
return [...map.values()].sort((a,b)=>a.exam.localeCompare(b.exam)||b.year-a.year||a.paper.localeCompare(b.paper));
}

function archiveKey(e){return e.category+'|'+e.exam+'|'+e.year}
function coveredByTyped(e){
return entries.some(x=>x.exam===e.category&&x.year===e.year&&
 ((e.category==='TNUSRB'&&e.exam==='SI (Taluk / AR)'&&x.link===e.textQuiz&&x.paper.startsWith('SI Open'))||
 (e.category==='TNPSC'&&e.exam==='Group II / IIA'&&x.paper.startsWith('Group II / IIA · '))||
 (e.category==='TNPSC'&&e.exam==='Group IV'&&/^Group IV\b/.test(x.paper))||
 (e.category==='TNPSC'&&e.exam==='Group I'&&/^Group I\b/.test(x.paper))||
 (e.category==='TNUSRB'&&/Police Constable/i.test(e.exam)&&/^Police Constable\b/.test(x.paper))||
 (e.category==='UPSC'&&e.exam==='Civil Services Prelims'&&/^Civil Services Prelims · /.test(x.paper))||
 (e.category==='UPSC'&&e.exam==='Combined Defence Services'&&/^CDS (?:I|II) · General Knowledge$/.test(x.paper))));
}
function coveredByAdapted(e){
const name=e.category==='TNPSC'&&e.exam==='Group IV'?'TNPSC Group IV':
e.category==='TNPSC'&&e.exam==='Group II / IIA'?'TNPSC Group II/IIA':
e.category==='UPSC'&&e.exam==='Civil Services Prelims'?'UPSC Civil Services Prelims':'';
return name&&adapted.some(x=>x.paper===name&&x.year===e.year);
}
function coveredByDraft(e){
return machineDrafts.some(d=>d.category===e.category&&d.year===e.year&&d.exam===e.category+' '+e.exam);
}
function hasTextFor(e){return coveredByTyped(e)||coveredByAdapted(e)||coveredByDraft(e)}
function officialLink(value){return /^https:\/\/(?:www\.)?(?:tnpsc\.gov\.in|tnusrb\.tn\.gov\.in|upsc\.gov\.in|ssc\.gov\.in|rrbcdg\.gov\.in|ibps\.in|sbi\.bank\.in|rbi\.org\.in|opportunities\.rbi\.org\.in)\//i.test(String(value||''))}
function external(card,url,label,css){
if(!officialLink(url))return;
const a=element('a',css||'official-link',label);
a.href=url;a.target='_blank';a.rel='noopener noreferrer';card.append(a);
}
function refreshYears(){
const selector=$('yearFilter'),old=selector.value,years=[...new Set([...entries.map(x=>x.year),...adapted.map(x=>x.year),...machineDrafts.map(x=>x.year),...archive.map(x=>x.year)])].sort((a,b)=>b-a);
selector.replaceChildren();const empty=element('option','','All years');empty.value='all';selector.append(empty);
for(const y of years){const option=element('option','',String(y));option.value=String(y);selector.append(option)}
selector.value=years.includes(Number(old))?old:'all';
}
function makeArchiveCard(e){
const card=element('article','card');
card.append(element('div','cat',e.category+' · '+e.year+(e.category==='Banking'?' · Memory-based references':' · Original source index')));
card.append(element('h2','',e.exam));
card.append(element('p','',e.paper));
card.append(element('div','status','Question-text quiz not yet available'));
card.append(element('p','',e.category==='Banking'?e.notes:'No source-checked question text has been published for this examination year. Do not mistake a paper listing for a typed quiz.'));
if(e.access==='login-or-limited')card.append(element('p','','Candidate login or a limited access period may be required.'));
const sources=element('div','archive-links');
for(const d of e.documents||[]){if(['paper','key','official-notices'].includes(d.type))external(sources,d.url,d.label,'source-action');else if(['Railways','Banking'].includes(e.category)&&d.type==='reference'&&/^https:\/\/(?:testbook\.com|career\.aglasem\.com|rank\.qmaths\.in|onlyprepy\.org|www\.handwrittennotes\.store|www\.careerpower\.in)\//.test(d.url)){const a=element('a','source-action',d.label+' · external');a.href=d.url;a.target='_blank';a.rel='noopener noreferrer';sources.append(a)}}
external(sources,e.url,e.category==='Banking'?'Official recruitment information / policy':e.access==='login-or-limited'?'Official candidate-access notices':'Official paper archive','source-action');
if((e.documents||[]).some(d=>d.type==='paper')){const reader=element('a','source-action','Read machine-extracted text (import JSON)');reader.href='pyq-bulk-reader.html';sources.append(reader)}
card.append(sources);return card;
}

function refreshStats(){
const total=catalogEntries.reduce((n,e)=>n+e.typed,0),full=entries.filter(e=>e.typed===e.total).length;
const scorable=catalogEntries.reduce((n,e)=>n+e.scorable,0);
const sourceCount=adapted.reduce((n,e)=>n+e.count,0);
const missing=archive.filter(e=>!hasTextFor(e)).length;
$('stats').replaceChildren();
for(const label of [scorable+' / '+total+' catalog positions provisionally scorable ('+(total?(100*scorable/total).toFixed(2):'0.00')+'%)',full+' complete numbered text quizzes · '+entries.reduce((n,e)=>n+e.typed,0)+' typed question positions',archive.length+' indexed exam-year sources',adapted.length+' adapted sets · '+sourceCount+' questions',machineDrafts.length+' incomplete machine-text paper readers',missing+' archived years without local text'])$('stats').append(element('span','',label));
}

function element(tag,className,txt){const el=document.createElement(tag);if(className)el.className=className;if(txt!==undefined)el.textContent=txt;return el}
function render(){
const q=$('search').value.trim().toLowerCase(),board=$('examFilter').value,coverage=$('coverageFilter').value,year=$('yearFilter').value;
const yearOK=e=>year==='all'||String(e.year)===year;
const selected=entries.filter(e=>(board==='all'||board===e.exam)&&yearOK(e)&&(coverage==='all'||coverage===e.type||coverage==='text')&&(!q||[e.exam,e.paper,String(e.year),e.level].join(' ').toLowerCase().includes(q))).sort((a,b)=>b.year-a.year||a.exam.localeCompare(b.exam)||a.paper.localeCompare(b.paper));
const selectedAdapted=adapted.filter(e=>(board==='all'||board===e.exam)&&yearOK(e)&&(coverage==='all'||coverage==='adapted'||coverage==='text')&&(!q||[e.exam,e.paper,String(e.year),'adapted'].join(' ').toLowerCase().includes(q)));
const selectedDrafts=machineDrafts.filter(e=>(board==='all'||board===e.category)&&yearOK(e)&&
 (coverage==='all'||coverage==='partial'||coverage==='text')&&
 (!q||[e.exam,e.paperName,String(e.year),'machine extracted incomplete ungraded'].join(' ').toLowerCase().includes(q)));
const selectedArchive=archive.filter(e=>!hasTextFor(e)&&(board==='all'||board===e.category)&&yearOK(e)&&(coverage==='all'||coverage==='source-only')&&(!q||[e.category,e.exam,e.paper,String(e.year)].join(' ').toLowerCase().includes(q)));
const cards=$('cards');cards.replaceChildren();
for(const e of selected){
const card=element('article','card');
const tag=element('div','cat',e.exam+' · '+e.year);card.append(tag);
const title=element('h2','',e.paper);card.append(title);
const metrics=element('div','metrics');const large=element('strong','',String(e.typed));const small=element('span','', 'of '+e.total+' question positions available as text');metrics.append(large,small);card.append(metrics);
const track=element('div','track');track.setAttribute('aria-label',e.typed+' of '+e.total+' positions typed');
const fill=element('span');fill.style.width=(100*e.typed/e.total).toFixed(1)+'%';track.append(fill);card.append(track);
const preview=e.id==='tnpsc-g1-2026'&&e.bilingualSourceTypedUrl==='tnpsc-g1-2026-source-quiz.html';
const practiceOnly=e.id==='tnpsc-g1-2022'&&e.practiceOnlyScorable===200;
const tentative2012=e.id==='tnpsc-g4-2012'&&Number.isInteger(e.practiceOnlyScorable)&&e.practiceOnlyScorable>0&&e.practiceOnlyScorable<=e.typed;
const historical=Number.isInteger(e.historicalKeyScorable)&&e.historicalKeyScorable>e.scorable&&e.historicalKeyScorable<=e.typed;
const group2Tentative=(/^tnpsc-group-ii-iia-(2025|2017)-/.test(e.id))&&Number.isInteger(e.practiceOnlyScorable)&&e.practiceOnlyScorable>0&&e.practiceOnlyScorable<=e.typed;
const g1Tentative=e.id==='tnpsc-g1-2026'&&e.practiceOnlyScorable===200;
const g1VersionD=e.id==='tnpsc-g1-2021'&&e.practiceOnlyScorable===200;
const g1VersionA2019=e.id==='tnpsc-g1-2019'&&e.practiceOnlyScorable===200;
const g1SeriesA2014=e.id==='tnpsc-g1-2014'&&e.practiceOnlyScorable===200;
const g1SeriesA2013=e.id==='tnpsc-g1-2013'&&e.practiceOnlyScorable===200;
const editorial2010=e.id==='tnpsc-g1-2010'&&e.editorialPracticeScorable===160;
const siPractice=e.exam==='TNUSRB'&&e.paper.startsWith('SI Open')&&e.practiceOnlyScorable>0&&e.scorable===0;
const scoring=siPractice?e.practiceOnlyScorable+' practice grades · final key unverified':e.id==='upsc-cse-2026-csat'&&e.practiceOnlyScorable===80?'80 provisional practice grades · final key pending':e.id==='upsc-cse-2026-gs1'&&e.practiceOnlyScorable===99?'99 provisional practice grades · 1 dropped · final key pending':editorial2010?'160 editorial practice grades · 40 ungraded · no authenticated official key':g1SeriesA2013?'200 provisional DC12 practice grades · 90 source-review flags · original unavailable':g1SeriesA2014?'200 provisional A-series practice grades · secondary-source mapping · 54 source-required':g1VersionA2019?'200 provisional Version A practice grades · 49 source-required · booklet crosswalk pending':g1VersionD?'200 provisional Version D practice grades · 69 source-required · booklet crosswalk pending':g1Tentative?'200 provisional booklet-mark grades · no final key':group2Tentative?e.practiceOnlyScorable+' practice grades · '+(e.secondaryScorable?e.secondaryScorable+' secondary-only · ':'')+'tentative key · full 200-question paper':historical?e.historicalKeyScorable+' exam-key practice grades · '+e.scorable+' ordinary source-cautious grades'+(e.allOptionPracticeScorable?' · '+e.allOptionPracticeScorable+' ALL credits':''):tentative2012?e.practiceOnlyScorable+' tentative practice grades · no final key':practiceOnly?'200 provisional practice grades · 10 ALL credits · formal booklet crosswalk pending':e.scorable?e.scorable+' positions with provisional key scoring':'Scoring disabled / not verified';
card.append(element('div','status',e.level+' · '+scoring));
card.append(element('p','',e.sourceStatus));
const primary=preview?e.bilingualSourceTypedUrl:e.link;
const alternate=preview?e.link:e.alternateLink;
if(expectedLink.test(primary)){
 const a=element('a','play',e.ungradedLink&&e.scorable?'Practise '+e.scorable+' reviewed scored items':e.practiceOnlyScorable?'Start provisional practice':alternate?'Start bilingual quiz':e.typed===e.total?'Start full text quiz':'Open available text');
 a.href=primary;card.append(a);
}
if(alternate&&expectedLink.test(alternate)){
 const a=element('a','official-link',preview?'Earlier study set':'English study set · ungraded');
 a.href=alternate;card.append(a);
}
if(e.fullPaperPracticeLink&&expectedLink.test(e.fullPaperPracticeLink)){const a=element('a','official-link','Open full-paper practice · different scoring coverage');a.href=e.fullPaperPracticeLink;card.append(a)}
if(e.ungradedLink&&expectedLink.test(e.ungradedLink)){const a=element('a','official-link','Read all '+e.typed+' items without scoring');a.href=e.ungradedLink;card.append(a)}
cards.append(card);
}
for(const e of selectedAdapted){
const card=element('article','card');
card.append(element('div','cat',e.exam+' · '+e.year+' · Adapted source-attributed PYQs'));
card.append(element('h2','',e.paper));
const metrics=element('div','metrics');
metrics.append(element('strong','',String(e.count)),element('span','','adapted text questions available'));
card.append(metrics);
card.append(element('div','status','Question text · Four options · Answer review'));
card.append(element('p','','Adapted wording only. Not a full or verbatim original paper; consult the official question paper for exact wording.'));
const a=element('a','play','Practise '+e.count+' adapted PYQs');
a.href='pyq-full-quiz.html?'+new URLSearchParams({exam:e.paper,year:String(e.year),count:'all'}).toString();
card.append(a);cards.append(card);
}
for(const e of selectedDrafts){
const card=element('article','card');
card.append(element('div','cat',e.category+' · '+e.year+' · Incomplete source-text draft'));
card.append(element('h2','',e.exam+' · '+e.paperName));
card.append(element('div','status',e.textPages+' extracted PDF text pages'+(Number.isInteger(e.machineCandidateCount)&&e.machineCandidateCount>0?' · '+e.machineCandidateCount+' machine-detected MCQ candidates':'')+' · ungraded'));
card.append(element('p','',e.paperName+' · '+e.textPages+' pages with extracted text. Question stems, choices, figures and original wording may be missing or OCR-damaged. This is not a certified full original paper.'));
const a=element('a','play',e.machineCandidateCount>0?'Practise detected MCQs (ungraded)':'Open ungraded text reader');
a.href='pyq-bulk-reader.html?paper='+encodeURIComponent(e.id);
card.append(a);cards.append(card);
}
for(const e of selectedArchive.slice(0,archiveVisible))cards.append(makeArchiveCard(e));
$('showing').textContent='Showing '+selected.length+' numbered text sets, '+selectedAdapted.length+' adapted quiz sets, '+selectedDrafts.length+' partial PDF-text readers and '+Math.min(selectedArchive.length,archiveVisible)+' of '+selectedArchive.length+' source-only years';
$('empty').hidden=selected.length+selectedAdapted.length+selectedDrafts.length+selectedArchive.length>0;
$('showMore').hidden=selectedArchive.length<=archiveVisible;
$('showMore').textContent='Show more source-only exam years ('+(selectedArchive.length-archiveVisible)+' remaining)';
}

for(const name of ['search','examFilter','coverageFilter','yearFilter'])
 $(name).addEventListener(name==='search'?'input':'change',()=>{archiveVisible=16;render()});
$('showMore').addEventListener('click',()=>{archiveVisible+=16;render()});
const fetchJSON=url=>fetch(url,{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json()});
Promise.allSettled([
 fetchJSON('data/quizzes/typed-pyq-catalog.json'),
 fetchJSON('data/quizzes/verified-pyqs.json'),
 fetchJSON('data/quizzes/pyq-yearwise-catalog.json'),
 fetchJSON('data/quizzes/tnusrb-pc-catalog.json'),
 fetchJSON('data/quizzes/cds-gk/index.json'),
 fetchJSON('data/quizzes/pyq-reader-drafts/index.json'),
 fetchJSON('data/quizzes/railway-pyq-reference-catalog.json'),
 fetchJSON('data/quizzes/banking-pyq-reference-catalog.json')
]).then(results=>{
 if(results[0].status==='fulfilled'){
 const d=results[0].value;
 if(d.schemaVersion===1&&Array.isArray(d.entries)&&!d.entries.some(e=>
 !Number.isInteger(e.total)||!Number.isInteger(e.typed)||e.typed<0||e.typed>e.total||
 !Number.isInteger(e.scorable)||e.scorable<0||e.scorable>e.typed||!expectedLink.test(e.link)))
 {entries=[...d.entries];catalogEntries=d.entries;}
 }
 if(results[1].status==='fulfilled'){
 try{adapted=collectAdapted(results[1].value)}catch{}
 }
 if(results[2].status==='fulfilled'){
 const source=results[2].value;
 if(source?.schemaVersion===1&&Array.isArray(source.entries)){
 const seen=new Set();
 archive=source.entries.filter(e=>{
 const k=archiveKey(e);
 if(!e.category||!e.exam||!Number.isInteger(e.year)||!officialLink(e.url)||seen.has(k))return false;
 seen.add(k);return true;
 });
 }
 }
 if(results[3].status==='fulfilled'){
 const supplement=results[3].value;
 if(supplement?.schemaVersion===1&&Array.isArray(supplement.entries)&&supplement.entries.length===3&&
 !supplement.entries.some(e=>e.exam!=='TNUSRB'||!/^Police Constable/.test(e.paper)||
 ![2019,2020,2022].includes(e.year)||!Number.isInteger(e.typed)||e.typed!==e.total||
 !Number.isInteger(e.scorable)||e.scorable<0||e.scorable>e.typed||!expectedLink.test(e.link))){
 entries=entries.concat(supplement.entries);
 }
 }
 if(results[4].status==='fulfilled'){
  const cds=results[4].value;
  if(cds?.schemaVersion===1&&cds.exam==='UPSC CDS'&&cds.gradingEnabled===false&&Array.isArray(cds.paperStatuses)){
   const papers=cds.paperStatuses.filter(e=>/^cds-(?:i|ii)-20\d{2}-gk$/.test(e.id)&&Number.isInteger(e.year)&&["I","II"].includes(e.session)&&Number.isInteger(e.provisionalFourOptionSets)&&Number.isInteger(e.unresolvedPositions)&&e.provisionalFourOptionSets+e.unresolvedPositions===120);
   entries.push(...papers.map(e=>({id:e.id,exam:'UPSC',paper:'CDS '+e.session+' · General Knowledge',year:e.year,total:120,typed:e.provisionalFourOptionSets,scorable:e.id==='cds-i-2008-gk'&&e.indicativeScorable===106&&e.scoredLink==='pyq-cds-i-2008-gk-scored.html'?106:e.id==='cds-ii-2008-gk'&&e.indicativeScorable===115&&e.scoredLink==='pyq-cds-ii-2008-gk-scored.html'?115:e.id==='cds-i-2020-gk'&&e.indicativeScorable===120&&e.scoredLink==='pyq-cds-i-2020-gk-scored.html'?120:e.id==='cds-ii-2020-gk'&&e.indicativeScorable===120&&e.scoredLink==='pyq-cds-ii-2020-gk-scored.html'?120:e.id==='cds-i-2010-gk'&&e.indicativeScorable===78&&e.scoredLink==='pyq-cds-i-2010-gk-scored.html'?78:e.id==='cds-ii-2010-gk'&&e.indicativeScorable===70&&e.scoredLink==='pyq-cds-ii-2010-gk-scored.html'?70:e.id==='cds-ii-2011-gk'&&e.indicativeScorable===92&&e.scoredLink==='pyq-cds-ii-2011-gk-scored.html'?92:e.id==='cds-i-2012-gk'&&e.indicativeScorable===93&&e.scoredLink==='pyq-cds-i-2012-gk-scored.html'?93:e.id==='cds-ii-2012-gk'&&e.indicativeScorable===86&&e.scoredLink==='pyq-cds-ii-2012-gk-scored.html'?86:e.id==='cds-ii-2013-gk'&&e.indicativeScorable===119&&e.scoredLink==='pyq-cds-ii-2013-gk-scored.html'?119:e.id==='cds-ii-2016-gk'&&e.indicativeScorable===120&&e.scoredLink==='pyq-cds-ii-2016-gk-scored.html'?120:e.id==='cds-i-2017-gk'&&e.indicativeScorable===120&&e.scoredLink==='pyq-cds-i-2017-gk-scored.html'?120:e.id==='cds-ii-2017-gk'&&e.indicativeScorable===117&&e.scoredLink==='pyq-cds-ii-2017-gk-scored.html'?117:e.id==='cds-i-2018-gk'&&e.indicativeScorable===120&&e.scoredLink==='pyq-cds-i-2018-gk-scored.html'?120:e.id==='cds-ii-2018-gk'&&e.indicativeScorable===119&&e.scoredLink==='pyq-cds-ii-2018-gk-scored.html'?119:e.id==='cds-i-2019-gk'&&e.indicativeScorable===120&&e.scoredLink==='pyq-cds-i-2019-gk-scored.html'?120:e.id==='cds-ii-2019-gk'&&e.indicativeScorable===119&&e.scoredLink==='pyq-cds-ii-2019-gk-scored.html'?119:0,level:e.id==='cds-i-2008-gk'&&e.indicativeScorable===106?'106 provisional grades · 14 withheld':e.id==='cds-ii-2008-gk'&&e.indicativeScorable===115?'115 provisional grades · 5 withheld':e.id==='cds-i-2020-gk'&&e.indicativeScorable===120?'Series A · 120 indicative grades · no drops':e.id==='cds-ii-2020-gk'&&e.indicativeScorable===120?'Series A · 120 indicative grades · no drops':e.id==='cds-i-2010-gk'&&e.indicativeScorable===78?'78 provisional editorial grades · 42 withheld':e.id==='cds-ii-2010-gk'&&e.indicativeScorable===70?'Series A · 70 provisional editorial grades · 50 withheld':e.id==='cds-ii-2011-gk'&&e.indicativeScorable===92?'Series A · 92 provisional consensus grades · 28 withheld':e.id==='cds-i-2012-gk'&&e.indicativeScorable===93?'93 provisional consensus grades · 27 withheld':e.id==='cds-ii-2012-gk'&&e.indicativeScorable===86?'Series A · 86 provisional consensus grades · 34 withheld':e.id==='cds-ii-2013-gk'&&e.indicativeScorable===119?'Series A · 119 indicative grades · Q42 map withheld':e.id==='cds-ii-2016-gk'&&e.indicativeScorable===120?'Series A · 120 indicative grades · no drops':e.id==='cds-i-2017-gk'&&e.indicativeScorable===120?'Series A · 120 indicative grades · no drops':e.id==='cds-ii-2017-gk'&&e.indicativeScorable===117?'Series A · 117 indicative grades · 2 maps withheld · Q120 dropped':e.id==='cds-i-2018-gk'&&e.indicativeScorable===120?'Series A · 120 indicative grades · no drops':e.id==='cds-ii-2018-gk'&&e.indicativeScorable===119?'Series A · 119 indicative grades · Q5 dropped':e.id==='cds-i-2019-gk'&&e.indicativeScorable===120?'Series A · 120 indicative grades · original review pending':e.id==='cds-ii-2019-gk'&&e.indicativeScorable===119?'Series B · 119 indicative grades · Q53 dropped':'Provisional original-numbered English text · ungraded',sourceStatus:e.id==='cds-i-2008-gk'&&e.indicativeScorable===106?'Uploaded reprint and secondary answer key compared; nine conflicts resolved by AI-assisted review; 14 withheld. Official key and booklet series pending.':e.id==='cds-ii-2008-gk'&&e.indicativeScorable===115?'Two non-official answer tables compared; 12 conflicts resolved by AI-assisted review; five questions withheld. Official key and booklet series pending.':e.id==='cds-i-2020-gk'&&e.indicativeScorable===120?'Mirrored final-key scan checked; matching Series A extracted text sampled and damaged options restored. Full visual proofreading pending.':e.id==='cds-ii-2020-gk'&&e.indicativeScorable===120?'Two mirrored final-key scans agree; Series A booklet cover and first question page sampled. Full transcription review pending.':e.id==='cds-i-2010-gk'&&e.indicativeScorable===78?'Matching-order solved reprint and sampled second-source answers compared with editorial review. 42 withheld including Q92 map; official key and booklet series pending.':e.id==='cds-ii-2010-gk'&&e.indicativeScorable===70?'AI-assisted review agrees with 70 published unofficial answers; 50 withheld. Official key and full transcription review pending.':e.id==='cds-ii-2011-gk'&&e.indicativeScorable===92?'Two non-official answer tables agree on 92 items. 28 withheld; official RTI key document inaccessible. Full option-order review pending.':e.id==='cds-i-2012-gk'&&e.indicativeScorable===93?'Secondary answer sources compared after question reordering. 27 withheld; official key and booklet series not authenticated. Full option-order review pending.':e.id==='cds-ii-2012-gk'&&e.indicativeScorable===86?'Two non-official answer sources agree on 86 items; 31 conflicts and 3 figures withheld. Official key inaccessible; no official drop status asserted.':e.id==='cds-ii-2013-gk'&&e.indicativeScorable===119?'Uploaded booklet cover confirms Series A; mirrored final key checked; Q42 map linked but not embedded and excluded from scoring. Full transcription review pending.':e.id==='cds-ii-2016-gk'&&e.indicativeScorable===120?'Mirrored final key visually checked; official Series A text sampled and restored alternatives confirmed. Full visual proofreading pending.':e.id==='cds-i-2017-gk'&&e.indicativeScorable===120?'Mirrored final key visually checked; official Series A text sampled. Full visual proofreading pending.':e.id==='cds-ii-2017-gk'&&e.indicativeScorable===117?'Mirrored Series A final key checked; original map links supplied for Q82 and Q101 but images not embedded. These two are excluded from grading.':e.id==='cds-i-2018-gk'&&e.indicativeScorable===120?'Mirrored Series A final key visually checked; printed booklet text sampled. Full visual proofreading pending.':e.id==='cds-ii-2018-gk'&&e.indicativeScorable===119?'Two mirrored final-key scans agree; Series A booklet text sampled. Full transcription review pending.':e.id==='cds-i-2019-gk'&&e.indicativeScorable===120?'Mirrored final key mapped to sampled Series A transcription; original PDF unavailable during validation; three secondary-source disagreements flagged.':e.id==='cds-ii-2019-gk'&&e.indicativeScorable===119?'Mirrored final key mapped to Series B. Original booklet sampled; full transcription verification pending.':'Full question-numbered study text; exact booklet wording and official answer-key alignment await verification. No scoring.',link:e.id==='cds-i-2008-gk'&&e.indicativeScorable===106&&e.scoredLink==='pyq-cds-i-2008-gk-scored.html'?e.scoredLink:e.id==='cds-ii-2008-gk'&&e.indicativeScorable===115&&e.scoredLink==='pyq-cds-ii-2008-gk-scored.html'?e.scoredLink:e.id==='cds-i-2020-gk'&&e.indicativeScorable===120&&e.scoredLink==='pyq-cds-i-2020-gk-scored.html'?e.scoredLink:e.id==='cds-ii-2020-gk'&&e.indicativeScorable===120&&e.scoredLink==='pyq-cds-ii-2020-gk-scored.html'?e.scoredLink:e.id==='cds-i-2010-gk'&&e.indicativeScorable===78&&e.scoredLink==='pyq-cds-i-2010-gk-scored.html'?e.scoredLink:e.id==='cds-ii-2010-gk'&&e.indicativeScorable===70&&e.scoredLink==='pyq-cds-ii-2010-gk-scored.html'?e.scoredLink:e.id==='cds-ii-2011-gk'&&e.indicativeScorable===92&&e.scoredLink==='pyq-cds-ii-2011-gk-scored.html'?e.scoredLink:e.id==='cds-i-2012-gk'&&e.indicativeScorable===93&&e.scoredLink==='pyq-cds-i-2012-gk-scored.html'?e.scoredLink:e.id==='cds-ii-2012-gk'&&e.indicativeScorable===86&&e.scoredLink==='pyq-cds-ii-2012-gk-scored.html'?e.scoredLink:e.id==='cds-ii-2013-gk'&&e.indicativeScorable===119&&e.scoredLink==='pyq-cds-ii-2013-gk-scored.html'?e.scoredLink:e.id==='cds-ii-2016-gk'&&e.indicativeScorable===120&&e.scoredLink==='pyq-cds-ii-2016-gk-scored.html'?e.scoredLink:e.id==='cds-i-2017-gk'&&e.indicativeScorable===120&&e.scoredLink==='pyq-cds-i-2017-gk-scored.html'?e.scoredLink:e.id==='cds-ii-2017-gk'&&e.indicativeScorable===117&&e.scoredLink==='pyq-cds-ii-2017-gk-scored.html'?e.scoredLink:e.id==='cds-i-2018-gk'&&e.indicativeScorable===120&&e.scoredLink==='pyq-cds-i-2018-gk-scored.html'?e.scoredLink:e.id==='cds-ii-2018-gk'&&e.indicativeScorable===119&&e.scoredLink==='pyq-cds-ii-2018-gk-scored.html'?e.scoredLink:e.id==='cds-i-2019-gk'&&e.indicativeScorable===120&&e.scoredLink==='pyq-cds-i-2019-gk-scored.html'?e.scoredLink:e.id==='cds-ii-2019-gk'&&e.indicativeScorable===119&&e.scoredLink==='pyq-cds-ii-2019-gk-scored.html'?e.scoredLink:'pyq-cds.html?paper='+e.id,type:'full-numbered-draft'})));
  }
 }
 if(results[5].status==='fulfilled'){
 const drafts=results[5].value;
 if(drafts?.schemaVersion===1&&drafts.draftOnly===true&&drafts.gradingEnabled===false&&Array.isArray(drafts.entries)){
  const unique=new Set();
  machineDrafts=drafts.entries.filter(e=>e&&['TNPSC','TNUSRB','UPSC','SSC','Railways'].includes(e.category)&&
   typeof e.exam==='string'&&e.exam.startsWith(e.category+' ')&&
   Number.isInteger(e.year)&&e.year>=2000&&e.year<=2026&&
   typeof e.id==='string'&&/^[a-z0-9-]{10,120}$/.test(e.id)&&
   e.file===e.id+'.json'&&typeof e.paperName==='string'&&
   Number.isInteger(e.textPages)&&e.textPages>0&&
   e.ungraded===true&&!entries.some(paper=>paper.id===e.id||
     (e.exam==='TNPSC Group IV'&&!/english/i.test(e.paperName)&&paper.id==='tnpsc-g4-'+e.year&&paper.typed===200&&paper.year===e.year))&&!unique.has(e.id)&&unique.add(e.id));
 }
}
if(results[6].status==='fulfilled'){
 const d=results[6].value;
 if(d?.schemaVersion===1&&d.referenceOnly===true&&d.gradingEnabled===false&&Array.isArray(d.entries)){
  const map=new Map(archive.map(e=>[archiveKey(e),e]));
  for(const e of d.entries)if(e.category==='Railways'&&['NTPC','Group D'].includes(e.exam)&&Number.isInteger(e.year)&&officialLink(e.url))map.set(archiveKey(e),e);
  archive=[...map.values()];
 }
}
if(results[7].status==='fulfilled'){
 const d=results[7].value;
 if(d?.schemaVersion===1&&d.referenceOnly===true&&d.gradingEnabled===false&&Array.isArray(d.entries)){
  const map=new Map(archive.map(e=>[archiveKey(e),e]));
  for(const e of d.entries)if(e.category==='Banking'&&e.access==='reference-only'&&Number.isInteger(e.year)&&officialLink(e.url))map.set(archiveKey(e),e);
  archive=[...map.values()];
 }
}
if(!entries.length&&!adapted.length&&!archive.length&&!machineDrafts.length)throw Error('All PYQ indexes unavailable');
 refreshYears();refreshStats();render();
 const failed=results.filter(x=>x.status==='rejected').length;
 $('dataNotice').textContent=failed?'Some PYQ feeds could not be loaded; available records are still shown.':'All indexed examination years loaded.';
}).catch(e=>{$('showing').textContent='Could not load PYQ library: '+e.message});
})();
