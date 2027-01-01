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
if(e.category==='TNUSRB'&&e.exam==='SI (Taluk / AR)'&&e.year===2019)
 return entries.some(x=>x.id==='tnusrb-si-2020-open-c-typed'&&x.year===2020);
return entries.some(x=>x.exam===e.category&&x.year===e.year&&
 ((x.categoryName&&x.categoryName===e.exam)||
 (e.category==='UPSC'&&e.exam==='NDA / NA'&&x.paper.startsWith('NDA / NA '))||
 (e.category==='UPSC'&&e.exam==='Combined Defence Services'&&/^CDS (I|II) · /.test(x.paper))||(e.category==='TNUSRB'&&e.exam==='SI (Taluk / AR)'&&(x.link===e.textQuiz||x.id==='tnusrb-si-2010-open-a-typed'&&e.year===2010||x.id==='tnusrb-si-2015-open-a-typed'&&e.year===2015||x.id==='tnusrb-si-2020-open-c-typed'&&(e.year===2020||e.year===2019)||x.id==='tnusrb-si-2022-open-a-typed'&&e.year===2022||x.id==='tnusrb-si-2025-open-series-b'&&e.year===2025&&x.link==='tnusrb-si-2025-revised-quiz.html')&&x.paper.startsWith('SI Open'))||
 (e.category==='TNPSC'&&e.exam==='Group II / IIA'&&x.paper.startsWith('Group II / IIA · '))||
 (e.category==='TNPSC'&&e.exam==='Group IV'&&/^Group IV\b/.test(x.paper))||
 (e.category==='TNPSC'&&e.exam==='Group I'&&/^Group I\b/.test(x.paper))||
 (e.category==='TNUSRB'&&/Police Constable/i.test(e.exam)&&!x.partial&&/^Police Constable\b/.test(x.paper))||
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
card.append(element('div','status',e.access==='login-or-limited'?'Candidate login may be required':'Source only'));

const sources=element('div','archive-links');
for(const d of e.documents||[]){if(['paper','key','official-notices'].includes(d.type))external(sources,d.url,d.label,'source-action');else if(['Railways','Banking'].includes(e.category)&&d.type==='reference'&&/^https:\/\/(?:testbook\.com|career\.aglasem\.com|rank\.qmaths\.in|onlyprepy\.org|www\.handwrittennotes\.store|www\.careerpower\.in)\//.test(d.url)){const a=element('a','source-action',d.label+' · external');a.href=d.url;a.target='_blank';a.rel='noopener noreferrer';sources.append(a)}}
external(sources,e.url,e.category==='Banking'?'Official recruitment information / policy':e.access==='login-or-limited'?'Official candidate-access notices':'Official paper archive','source-action');
card.append(sources);return card;
}

function refreshStats(quizzes,written,partial){
$('stats').replaceChildren(element('span','',quizzes+' quizzes'),element('span','',written+' written papers'));
if(partial)$('stats').append(element('span','',partial+' incomplete'));
}

function element(tag,className,txt){const el=document.createElement(tag);if(className)el.className=className;if(txt!==undefined)el.textContent=txt;return el}
function render(){
const q=$('search').value.trim().toLowerCase(),board=$('examFilter').value,coverage=$('coverageFilter').value,year=$('yearFilter').value;
const yearOK=e=>year==='all'||String(e.year)===year||(year==='2019'&&e.id==='tnusrb-si-2020-open-c-typed');
const selected=entries.filter(e=>(board==='all'||board===e.exam)&&yearOK(e)&&(coverage==='all'||coverage===e.type||(coverage==='adapted'&&e.id==='tnusrb-pc-2008-gk-study')||(coverage==='text'&&(!e.booklet||e.questionText)))&&(!q||[e.exam,e.paper,String(e.year),e.level,e.notice,e.paper.includes('General Ability Test')?'GAT':'',e.paper.includes('Mathematics')?'Maths':''].join(' ').toLowerCase().includes(q))).sort((a,b)=>b.year-a.year||a.exam.localeCompare(b.exam)||a.paper.localeCompare(b.paper));
const selectedAdapted=adapted.filter(e=>(coverage==='adapted'||!entries.some(q=>q.exam===e.exam&&q.year===e.year&&e.paper.startsWith(q.exam+' '+q.paper.split(' · ')[0])))&&(board==='all'||board===e.exam)&&yearOK(e)&&(coverage==='all'||coverage==='adapted'||coverage==='text')&&(!q||[e.exam,e.paper,String(e.year),'adapted'].join(' ').toLowerCase().includes(q)));
const selectedDrafts=machineDrafts.filter(e=>(board==='all'||board===e.category)&&yearOK(e)&&
 (coverage==='all'||coverage==='partial'||coverage==='text')&&
 (!q||[e.exam,e.paperName,String(e.year),'machine extracted incomplete ungraded'].join(' ').toLowerCase().includes(q)));
const selectedArchive=archive.filter(e=>!hasTextFor(e)&&(board==='all'||board===e.category)&&yearOK(e)&&(coverage==='all'||coverage==='source-only')&&(!q||[e.category,e.exam,e.paper,String(e.year)].join(' ').toLowerCase().includes(q)));
const written=selected.filter(e=>e.written).length;
refreshStats(selected.filter(e=>!e.written&&!e.partial).length+selectedAdapted.length,written,selected.filter(e=>e.partial).length+selectedDrafts.length);
const cards=$('cards');cards.replaceChildren();
for(const e of selected){
const card=element('article','card');
const tag=element('div','cat',e.exam+' · '+e.year);card.append(tag);
card.append(element('h2','',e.paper));
const count=e.partial?e.total+' of '+e.fullCount+' questions':e.booklet||e.typed===e.total?e.total+' questions':e.typed+' of '+e.total+' questions';
card.append(element('div','status',[count,e.notice].filter(Boolean).join(' · ')));
const start=element('a','play',e.partial?'Practice available questions':e.written?'Start writing':'Start Quiz');
start.href=e.link;card.append(start);
if(e.id==='tnusrb-si-2010-open-a-typed'){const old=element('a','official-link','Previous 2010 attempt');old.href='tnusrb-si-2010-quiz.html';card.append(old)}
if(e.id==='tnusrb-si-2015-open-a-typed'){const old=element('a','official-link','Previous 2015 attempt');old.href='tnusrb-si-2015-quiz.html';card.append(old)}
if(e.id==='tnusrb-si-2020-open-c-typed'){const old=element('a','official-link','Previous Series C attempt');old.href='tnusrb-si-2020-quiz.html';card.append(old)}
if(e.id==='tnusrb-si-2022-open-a-typed'){const old=element('a','official-link','Previous Series C attempt');old.href='tnusrb-si-2022-quiz.html';card.append(old)}
if(e.id==='tnusrb-si-2025-open-series-b'&&e.link==='tnusrb-si-2025-revised-quiz.html'){const old=element('a','official-link','Previous preliminary practice attempt');old.href='tnusrb-si-2025-quiz.html';card.append(old)}
if(e.id==='tnusrb-si-2025-open-series-b'){
 const mainCheck=element('a','official-link','Check a printed booklet · 140 answers');
 mainCheck.href='tnusrb-si-2025-response-checker.html';card.append(mainCheck);
}
if(e.id==='tnusrb-si-2025-tamil-c'){
 const checker=element('a','official-link','Check a printed booklet · 100 answers');
 checker.href='tnusrb-si-2025-tamil-check.html';card.append(checker);
}
const original=groupPapers.get(e.id)||e.pdf;
const sections=sectionSources.get(e.link);
if(sections?.length){
 const sourceLinks=element('div','archive-links');
 for(const source of sections)external(sourceLinks,source.url,source.label,'source-action');
 card.append(sourceLinks);
}else if(original)external(card,original,'Original Question Paper','official-link');
cards.append(card);
}
for(const e of selectedAdapted){
const card=element('article','card');
card.append(element('div','cat',e.exam+' · '+e.year));
card.append(element('h2','',e.paper));
card.append(element('div','status',e.count+' adapted questions'));
const a=element('a','play','Start Quiz');
a.href='pyq-full-quiz.html?'+new URLSearchParams({exam:e.paper,year:String(e.year),count:'all'}).toString();
card.append(a);cards.append(card);
}
for(const e of selectedDrafts){
const card=element('article','card');
card.append(element('div','cat',e.category+' · '+e.year));
card.append(element('h2','',e.exam+' · '+e.paperName));
card.append(element('div','status','Incomplete · Ungraded'));
const a=element('a','play','Open study text');
a.href='pyq-bulk-reader.html?paper='+encodeURIComponent(e.id);
card.append(a);cards.append(card);
}
for(const e of selectedArchive.slice(0,archiveVisible))cards.append(makeArchiveCard(e));
$('showing').textContent=cards.childElementCount+' results shown';
$('empty').hidden=selected.length+selectedAdapted.length+selectedDrafts.length+selectedArchive.length>0;
$('showMore').hidden=selectedArchive.length<=archiveVisible;
$('showMore').textContent='Show more source-only exam years ('+(selectedArchive.length-archiveVisible)+' remaining)';
}

for(const name of ['search','examFilter','coverageFilter','yearFilter'])
 $(name).addEventListener(name==='search'?'input':'change',()=>{archiveVisible=16;render()});
$('showMore').addEventListener('click',()=>{archiveVisible+=16;render()});
const groupPapers=new Map(),sectionSources=new Map();
const fetchJSON=url=>fetch(url,{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json()});
Promise.allSettled([
 fetchJSON('data/quizzes/typed-pyq-catalog.json'),
 fetchJSON('data/quizzes/verified-pyqs.json'),
 fetchJSON('data/quizzes/pyq-yearwise-catalog.json'),
 fetchJSON('data/quizzes/tnusrb-pc-catalog.json'),
 fetchJSON('data/quizzes/cds-gk/index.json'),
 fetchJSON('data/quizzes/pyq-reader-drafts/index.json'),
 fetchJSON('data/quizzes/railway-pyq-reference-catalog.json'),
 fetchJSON('data/quizzes/banking-pyq-reference-catalog.json'),
 fetchJSON('data/quizzes/tnpsc-group1-all-years.json'),
 fetchJSON('data/quizzes/pyq-booklets.json'),
 fetchJSON('data/quizzes/tnusrb-fireman-catalog.json')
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
 if(supplement?.schemaVersion===1&&Array.isArray(supplement.entries)&&supplement.entries.length===10&&new Set(supplement.entries.map(e=>e.year)).size===10&&
 !supplement.entries.some(e=>e.exam!=='TNUSRB'||!/^Police Constable/.test(e.paper)||
 ![2009,2010,2012,2017,2018,2019,2020,2022,2023,2025].includes(e.year)|| (e.year===2009&&(e.id!=='tnusrb-pc-2009'||e.total!==80||e.scorable!==70||e.link!=='tnusrb-pc-2009-quiz.html'))|| (e.year===2010&&(e.id!=='tnusrb-pc-2010'||e.total!==80||e.scorable!==77||e.link!=='tnusrb-pc-2010-quiz.html'))|| (e.year===2012&&(e.id!=='tnusrb-pc-2012'||e.total!==80||e.scorable!==70||e.link!=='tnusrb-pc-2012-quiz.html'))|| (e.year===2017&&(e.id!=='tnusrb-pc-2017'||e.total!==80||e.scorable!==78||e.link!=='tnusrb-pc-2017-quiz.html'))|| (e.year===2018&&(e.id!=='tnusrb-pc-2018'||e.total!==80||e.scorable!==72||e.link!=='tnusrb-pc-2018-quiz.html'))|| (e.year===2023&&(e.id!=='tnusrb-pc-2023'||e.total!==150||e.scorable!==147||e.link!=='tnusrb-pc-2023-quiz.html'))|| (e.year===2025&&(e.id!=='tnusrb-pc-2025'||e.total!==150||e.scorable!==144||e.link!=='tnusrb-pc-2025-quiz.html'))||!Number.isInteger(e.typed)||e.typed!==e.total||
 !Number.isInteger(e.scorable)||e.scorable<0||e.scorable>e.typed||!expectedLink.test(e.link))){
 entries=entries.concat(supplement.entries);
 }
 }
 if(results[10].status==='fulfilled'){
 const fire=results[10].value;
 if(fire?.schemaVersion===1&&Array.isArray(fire.entries)){
 const e=fire.entries.find(e=>e.id==='tnusrb-fireman-2008'&&e.exam==='TNUSRB'&&e.categoryName==='Fireman'&&e.paper.startsWith('Fireman · ')&&e.year===2008&&e.total===80&&e.typed===80&&e.scorable===76&&e.link==='tnusrb-fireman-2008-quiz.html');
 if(e&&!entries.some(x=>x.id===e.id))entries.push(e);
 }
 }
 if(results[4].status==='fulfilled'){
  const cds=results[4].value;
  if(cds?.schemaVersion===1&&cds.exam==='UPSC CDS'&&cds.gradingEnabled===false&&Array.isArray(cds.paperStatuses)){
   const papers=cds.paperStatuses.filter(e=>/^cds-(?:i|ii)-20\d{2}-gk$/.test(e.id)&&Number.isInteger(e.year)&&["I","II"].includes(e.session)&&Number.isInteger(e.provisionalFourOptionSets)&&Number.isInteger(e.unresolvedPositions)&&e.provisionalFourOptionSets+e.unresolvedPositions===120);
   entries.push(...papers.map(e=>({id:e.id,exam:'UPSC',paper:'CDS '+e.session+' · General Knowledge',year:e.year,total:120,typed:e.provisionalFourOptionSets,scorable:e.id==='cds-i-2008-gk'&&e.indicativeScorable===109&&e.scoredLink==='pyq-cds-i-2008-gk-scored.html'?109:e.id==='cds-ii-2008-gk'&&e.indicativeScorable===117&&e.scoredLink==='pyq-cds-ii-2008-gk-scored.html'?117:e.id==='cds-i-2020-gk'&&e.indicativeScorable===120&&e.scoredLink==='pyq-cds-i-2020-gk-scored.html'?120:e.id==='cds-ii-2020-gk'&&e.indicativeScorable===120&&e.scoredLink==='pyq-cds-ii-2020-gk-scored.html'?120:e.id==='cds-i-2010-gk'&&e.indicativeScorable===78&&e.scoredLink==='pyq-cds-i-2010-gk-scored.html'?78:e.id==='cds-ii-2010-gk'&&e.indicativeScorable===70&&e.scoredLink==='pyq-cds-ii-2010-gk-scored.html'?70:e.id==='cds-ii-2011-gk'&&e.indicativeScorable===92&&e.scoredLink==='pyq-cds-ii-2011-gk-scored.html'?92:e.id==='cds-i-2012-gk'&&e.indicativeScorable===93&&e.scoredLink==='pyq-cds-i-2012-gk-scored.html'?93:e.id==='cds-ii-2012-gk'&&e.indicativeScorable===86&&e.scoredLink==='pyq-cds-ii-2012-gk-scored.html'?86:e.id==='cds-ii-2013-gk'&&e.indicativeScorable===120&&e.scoredLink==='pyq-cds-ii-2013-gk-scored.html'?120:e.id==='cds-ii-2016-gk'&&e.indicativeScorable===120&&e.scoredLink==='pyq-cds-ii-2016-gk-scored.html'?120:e.id==='cds-i-2017-gk'&&e.indicativeScorable===120&&e.scoredLink==='pyq-cds-i-2017-gk-scored.html'?120:e.id==='cds-ii-2017-gk'&&e.indicativeScorable===117&&e.scoredLink==='pyq-cds-ii-2017-gk-scored.html'?117:e.id==='cds-i-2018-gk'&&e.indicativeScorable===120&&e.scoredLink==='pyq-cds-i-2018-gk-scored.html'?120:e.id==='cds-ii-2018-gk'&&e.indicativeScorable===119&&e.scoredLink==='pyq-cds-ii-2018-gk-scored.html'?119:e.id==='cds-i-2019-gk'&&e.indicativeScorable===120&&e.scoredLink==='pyq-cds-i-2019-gk-scored.html'?120:e.id==='cds-ii-2019-gk'&&e.indicativeScorable===119&&e.scoredLink==='pyq-cds-ii-2019-gk-scored.html'?119:0,level:e.id==='cds-i-2008-gk'&&e.indicativeScorable===109?'109 provisional grades · 11 withheld':e.id==='cds-ii-2008-gk'&&e.indicativeScorable===117?'117 provisional grades · 3 withheld':e.id==='cds-i-2020-gk'&&e.indicativeScorable===120?'Series A · 120 indicative grades · no drops':e.id==='cds-ii-2020-gk'&&e.indicativeScorable===120?'Series A · 120 indicative grades · no drops':e.id==='cds-i-2010-gk'&&e.indicativeScorable===78?'78 provisional editorial grades · 42 withheld':e.id==='cds-ii-2010-gk'&&e.indicativeScorable===70?'Series A · 70 provisional editorial grades · 50 withheld':e.id==='cds-ii-2011-gk'&&e.indicativeScorable===92?'Series A · 92 provisional consensus grades · 28 withheld':e.id==='cds-i-2012-gk'&&e.indicativeScorable===93?'93 provisional consensus grades · 27 withheld':e.id==='cds-ii-2012-gk'&&e.indicativeScorable===86?'Series A · 86 provisional consensus grades · 34 withheld':e.id==='cds-ii-2013-gk'&&e.indicativeScorable===120?'Series A · 120 indicative grades · map restored':e.id==='cds-ii-2016-gk'&&e.indicativeScorable===120?'Series A · 120 indicative grades · no drops':e.id==='cds-i-2017-gk'&&e.indicativeScorable===120?'Series A · 120 indicative grades · no drops':e.id==='cds-ii-2017-gk'&&e.indicativeScorable===117?'Series A · 117 indicative grades · 2 maps withheld · Q120 dropped':e.id==='cds-i-2018-gk'&&e.indicativeScorable===120?'Series A · 120 indicative grades · no drops':e.id==='cds-ii-2018-gk'&&e.indicativeScorable===119?'Series A · 119 indicative grades · Q5 dropped':e.id==='cds-i-2019-gk'&&e.indicativeScorable===120?'Series A · 120 indicative grades · original review pending':e.id==='cds-ii-2019-gk'&&e.indicativeScorable===119?'Series B · 119 indicative grades · Q53 dropped':'Provisional original-numbered English text · ungraded',sourceStatus:e.id==='cds-i-2008-gk'&&e.indicativeScorable===109?'Uploaded reprint and secondary answer key compared; additional answers reviewed; 11 withheld. Official key and booklet series pending.':e.id==='cds-ii-2008-gk'&&e.indicativeScorable===117?'Two non-official answer tables compared; 12 conflicts resolved by AI-assisted review; five questions withheld. Official key and booklet series pending.':e.id==='cds-i-2020-gk'&&e.indicativeScorable===120?'Mirrored final-key scan checked; matching Series A extracted text sampled and damaged options restored. Full visual proofreading pending.':e.id==='cds-ii-2020-gk'&&e.indicativeScorable===120?'Two mirrored final-key scans agree; Series A booklet cover and first question page sampled. Full transcription review pending.':e.id==='cds-i-2010-gk'&&e.indicativeScorable===78?'Matching-order solved reprint and sampled second-source answers compared with editorial review. 42 withheld including Q92 map; official key and booklet series pending.':e.id==='cds-ii-2010-gk'&&e.indicativeScorable===70?'AI-assisted review agrees with 70 published unofficial answers; 50 withheld. Official key and full transcription review pending.':e.id==='cds-ii-2011-gk'&&e.indicativeScorable===92?'Two non-official answer tables agree on 92 items. 28 withheld; official RTI key document inaccessible. Full option-order review pending.':e.id==='cds-i-2012-gk'&&e.indicativeScorable===93?'Secondary answer sources compared after question reordering. 27 withheld; official key and booklet series not authenticated. Full option-order review pending.':e.id==='cds-ii-2012-gk'&&e.indicativeScorable===86?'Two non-official answer sources agree on 86 items; 31 conflicts and 3 figures withheld. Official key inaccessible; no official drop status asserted.':e.id==='cds-ii-2013-gk'&&e.indicativeScorable===120?'Uploaded booklet cover confirms Series A; mirrored final key checked; Q42 original map embedded from the uploaded booklet. Full transcription review pending.':e.id==='cds-ii-2016-gk'&&e.indicativeScorable===120?'Mirrored final key visually checked; official Series A text sampled and restored alternatives confirmed. Full visual proofreading pending.':e.id==='cds-i-2017-gk'&&e.indicativeScorable===120?'Mirrored final key visually checked; official Series A text sampled. Full visual proofreading pending.':e.id==='cds-ii-2017-gk'&&e.indicativeScorable===117?'Mirrored Series A final key checked; original map links supplied for Q82 and Q101 but images not embedded. These two are excluded from grading.':e.id==='cds-i-2018-gk'&&e.indicativeScorable===120?'Mirrored Series A final key visually checked; printed booklet text sampled. Full visual proofreading pending.':e.id==='cds-ii-2018-gk'&&e.indicativeScorable===119?'Two mirrored final-key scans agree; Series A booklet text sampled. Full transcription review pending.':e.id==='cds-i-2019-gk'&&e.indicativeScorable===120?'Mirrored final key mapped to sampled Series A transcription; original PDF unavailable during validation; three secondary-source disagreements flagged.':e.id==='cds-ii-2019-gk'&&e.indicativeScorable===119?'Mirrored final key mapped to Series B. Original booklet sampled; full transcription verification pending.':'Full question-numbered study text; exact booklet wording and official answer-key alignment await verification. No scoring.',link:e.id==='cds-i-2008-gk'&&e.indicativeScorable===109&&e.scoredLink==='pyq-cds-i-2008-gk-scored.html'?e.scoredLink:e.id==='cds-ii-2008-gk'&&e.indicativeScorable===117&&e.scoredLink==='pyq-cds-ii-2008-gk-scored.html'?e.scoredLink:e.id==='cds-i-2020-gk'&&e.indicativeScorable===120&&e.scoredLink==='pyq-cds-i-2020-gk-scored.html'?e.scoredLink:e.id==='cds-ii-2020-gk'&&e.indicativeScorable===120&&e.scoredLink==='pyq-cds-ii-2020-gk-scored.html'?e.scoredLink:e.id==='cds-i-2010-gk'&&e.indicativeScorable===78&&e.scoredLink==='pyq-cds-i-2010-gk-scored.html'?e.scoredLink:e.id==='cds-ii-2010-gk'&&e.indicativeScorable===70&&e.scoredLink==='pyq-cds-ii-2010-gk-scored.html'?e.scoredLink:e.id==='cds-ii-2011-gk'&&e.indicativeScorable===92&&e.scoredLink==='pyq-cds-ii-2011-gk-scored.html'?e.scoredLink:e.id==='cds-i-2012-gk'&&e.indicativeScorable===93&&e.scoredLink==='pyq-cds-i-2012-gk-scored.html'?e.scoredLink:e.id==='cds-ii-2012-gk'&&e.indicativeScorable===86&&e.scoredLink==='pyq-cds-ii-2012-gk-scored.html'?e.scoredLink:e.id==='cds-ii-2013-gk'&&e.indicativeScorable===120&&e.scoredLink==='pyq-cds-ii-2013-gk-scored.html'?e.scoredLink:e.id==='cds-ii-2016-gk'&&e.indicativeScorable===120&&e.scoredLink==='pyq-cds-ii-2016-gk-scored.html'?e.scoredLink:e.id==='cds-i-2017-gk'&&e.indicativeScorable===120&&e.scoredLink==='pyq-cds-i-2017-gk-scored.html'?e.scoredLink:e.id==='cds-ii-2017-gk'&&e.indicativeScorable===117&&e.scoredLink==='pyq-cds-ii-2017-gk-scored.html'?e.scoredLink:e.id==='cds-i-2018-gk'&&e.indicativeScorable===120&&e.scoredLink==='pyq-cds-i-2018-gk-scored.html'?e.scoredLink:e.id==='cds-ii-2018-gk'&&e.indicativeScorable===119&&e.scoredLink==='pyq-cds-ii-2018-gk-scored.html'?e.scoredLink:e.id==='cds-i-2019-gk'&&e.indicativeScorable===120&&e.scoredLink==='pyq-cds-i-2019-gk-scored.html'?e.scoredLink:e.id==='cds-ii-2019-gk'&&e.indicativeScorable===119&&e.scoredLink==='pyq-cds-ii-2019-gk-scored.html'?e.scoredLink:'pyq-cds.html?paper='+e.id,type:'full-numbered-draft'})));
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
 for(const row of results[8].value?.entries||[])if(officialLink(row.paperUrl))groupPapers.set('tnpsc-g1-'+row.year,row.paperUrl);
 entries=pyqPapers(entries).map(e=>e.id==='tnusrb-fireman-2008'?{...e,notice:'Reprint / editorial practice only'}:e);
 // Match the original scan and the playable edition. Never collapse by exam/year alone.
 const book=results[9].value;
 if(book?.schemaVersion===1&&Array.isArray(book.entries)){
  const links=new Set(entries.map(e=>e.link));
  const drafts=new Map(machineDrafts.map(e=>[e.file,e]));
  const resolved=new Set();
  for(const eq of book.typedEquivalents||[]){
   const source=drafts.get(eq.file);
   if(source?.category==='TNPSC'&&source.year===eq.year&&Array.isArray(eq.targets)&&
      officialLink(source.sourcePdf)&&eq.targets.length&&eq.targets.every(link=>links.has(link))){
    for(const link of eq.targets){
     if(!sectionSources.has(link))sectionSources.set(link,[]);
     sectionSources.get(link).push({url:source.sourcePdf,label:eq.label||'Question paper PDF'});
    }
    resolved.add(eq.file);
   }
  }
  for(const row of book.entries){
   if(row.booklet&&!row.questionText)continue;
   if(row.shift){
    // Each shift has its own question order and PDF. It has no OCR draft.
    if(!row.booklet||!['SSC','Railways'].includes(row.exam)||!/^([a-z0-9]+-)+[a-z0-9]+$/.test(row.id)||
       row.link!=='pyq-booklet.html?paper='+row.id||links.has(row.link)||!Number.isInteger(row.year)||
       !/^https:\/\/(?:cdn-images\.prepp\.in\/public\/image|kdcampus\.live\/uploaded\/previous_year_paper)\//.test(row.pdf)||
       row.total!==100||row.scorable!==row.total||!/^[ABCD]{100}$/.test(row.key))continue;
    const [card]=pyqPapers([row]);
    if(card){entries.push({...card,type:'booklet'});links.add(row.link)}
    continue;
   }
   if(row.id==='tnusrb-pc-2008-gk-study'&&row.exam==='TNUSRB'&&row.year===2008&&row.pdf==='https://drive.google.com/file/d/1A9APonZkeYpD8gVhhl7O5g2d7OyJre3A/view?usp=sharing'&&
      row.partial&&row.questionText&&row.booklet&&row.fullCount===80&&row.total===50&&row.scorable===50&&
      row.keyKind==='editorial'&&/^[ABCD]{50}$/.test(row.key)&&row.link==='pyq-booklet.html?paper='+row.id&&!links.has(row.link)){
    const [card]=pyqPapers([row]);
    if(card){entries.push({...card,type:'partial'});links.add(row.link)}
    continue;
   }
   // A fully visually transcribed Tamil eligibility paper, separate from the SI main exam.
   if(row.id==='tnusrb-si-2022-tamil-a-typed'&&row.exam==='TNUSRB'&&row.year===2022&&row.series==='A'&&row.questionText===true&&row.booklet===true&&row.total===100&&row.scorable===100&&!row.partial&&/^[ABCD]{100}$/.test(row.key)&&row.pdf==='https://www.freshersnow.com/wp-content/uploads/2025/04/TNUSRB-SI-Exam-Tamil-Eligibility-Test-Questions-Paper-2022.pdf'&&row.link==='pyq-booklet.html?paper='+row.id&&!links.has(row.link)){
    const [card]=pyqPapers([row]);
    if(card){entries.push({...card,type:'full-numbered-draft',typed:100});links.add(row.link)}
    continue;
   }
   if(row.id==='tnusrb-si-2023-tamil-a-typed'&&row.exam==='TNUSRB'&&row.year===2023&&row.series==='A'&&row.questionText===true&&row.booklet===true&&row.total===100&&row.scorable===100&&!row.partial&&/^[ABCD]{100}$/.test(row.key)&&row.pdf==='https://drive.google.com/file/d/1yCdxKo-cob8hGQoKt_7EmkDuE8p-k0NX/view?usp=sharing'&&row.link==='pyq-booklet.html?paper='+row.id&&!links.has(row.link)){
    const [card]=pyqPapers([row]);
    if(card){entries.push({...card,type:'full-numbered-draft',typed:100});links.add(row.link)}
    continue;
   }
   if(row.id==='tnusrb-si-2010-open-a-typed'&&row.exam==='TNUSRB'&&row.year===2010&&row.series==='A'&&row.questionText===true&&row.booklet===true&&row.total===140&&row.scorable===136&&!row.partial&&/^[ABCDX]{140}$/.test(row.key)&&row.key.replaceAll('X','').length===136&&row.pdf==='https://athiyamanteam.com/wp-content/uploads/2026/11/QP_SI_2010-07-04_Open_SetA_OFFICIAL.pdf'&&row.link==='pyq-booklet.html?paper='+row.id&&!links.has(row.link)){
    const [card]=pyqPapers([row]);
    if(card){entries=entries.filter(e=>e.id!=='tnusrb-si-2010');entries.push({...card,type:'full-numbered-draft',typed:140});links.add(row.link)}
    continue;
   }
   if(row.id==='tnusrb-si-2015-open-a-typed'&&row.exam==='TNUSRB'&&row.year===2015&&row.series==='A'&&row.questionText===true&&row.booklet===true&&row.total===140&&row.scorable===125&&!row.partial&&/^[ABCDX]{140}$/.test(row.key)&&row.key.replaceAll('X','').length===125&&row.pdf==='https://www.educationobserver.com/forum/attachment.php?aid=13769'&&row.link==='pyq-booklet.html?paper='+row.id&&!links.has(row.link)){
    const [card]=pyqPapers([row]);
    if(card){entries=entries.filter(e=>e.id!=='tnusrb-si-2015');entries.push({...card,type:'full-numbered-draft',typed:140});links.add(row.link)}
    continue;
   }
   if(row.id==='tnusrb-si-2020-open-c-typed'&&row.exam==='TNUSRB'&&row.year===2020&&row.series==='C'&&row.questionText===true&&row.booklet===true&&row.total===140&&row.scorable===136&&!row.partial&&/^[ABCDX]{140}$/.test(row.key)&&row.key.replaceAll('X','').length===136&&row.pdf==='https://athiyamanteam.com/wp-content/uploads/2026/11/QP_SI_2019_Taluk-AR-TSP_OFFICIAL.pdf'&&row.link==='pyq-booklet.html?paper='+row.id&&!links.has(row.link)){
    const [card]=pyqPapers([row]);
    if(card){entries=entries.filter(e=>e.id!=='tnusrb-si-2020');entries.push({...card,type:'full-numbered-draft',typed:140});links.add(row.link)}
    continue;
   }
   if(row.id==='tnusrb-si-2022-open-a-typed'&&row.exam==='TNUSRB'&&row.year===2022&&row.series==='A'&&row.questionText===true&&row.booklet===true&&row.total===140&&row.scorable===133&&!row.partial&&/^[ABCDX]{140}$/.test(row.key)&&row.key.replaceAll('X','').length===133&&row.pdf==='https://athiyamanteam.com/wp-content/uploads/2026/11/QPKEY_SI_2022_Main-Open_OFFICIAL.pdf'&&row.link==='pyq-booklet.html?paper='+row.id&&!links.has(row.link)){
    const [card]=pyqPapers([row]);
    if(card){
     // The old Series C attempt stays at its old URL. One primary edition in the library.
     entries=entries.filter(e=>e.id!=='tnusrb-si-2022-open-series-c-reviewed');
     entries.push({...card,type:'full-numbered-draft',typed:140});links.add(row.link)}
    continue;
   }
   if(row.id==='tnusrb-si-2022-dept-police-a-typed'&&row.exam==='TNUSRB'&&row.year===2022&&row.series==='A'&&row.questionText===true&&row.booklet===true&&row.total===170&&row.scorable===156&&!row.partial&&/^[ABCDX]{170}$/.test(row.key)&&row.key.replaceAll('X','').length===156&&row.pdf==='https://athiyamanteam.com/wp-content/uploads/2026/11/QPKEY_SI_2022_Main-Dept_OFFICIAL.pdf'&&row.link==='pyq-booklet.html?paper='+row.id&&!links.has(row.link)){
    const [card]=pyqPapers([row]);
    if(card){entries.push({...card,type:'full-numbered-draft',typed:170});links.add(row.link)}
    continue;
   }
   if(row.id==='tnusrb-si-2023-dept-police-a-typed'&&row.exam==='TNUSRB'&&row.year===2023&&row.series==='A'&&row.questionText===true&&row.booklet===true&&row.total===170&&row.scorable===155&&!row.partial&&/^[ABCDX]{170}$/.test(row.key)&&row.key.replaceAll('X','').length===155&&row.pdf==='https://athiyamanteam.com/wp-content/uploads/2026/11/QP_SI_2023_Main-Dept-Police_OFFICIAL.pdf'&&row.link==='pyq-booklet.html?paper='+row.id&&!links.has(row.link)){
    const [card]=pyqPapers([row]);
    if(card){entries.push({...card,type:'full-numbered-draft',typed:170});links.add(row.link)}
    continue;
   }
   if(row.id==='tnusrb-si-2023-dept-fire-a-typed'&&row.exam==='TNUSRB'&&row.year===2023&&row.series==='A'&&row.questionText===true&&row.booklet===true&&row.total===170&&row.scorable===157&&!row.partial&&/^[ABCDX]{170}$/.test(row.key)&&row.key.replaceAll('X','').length===157&&row.pdf==='https://athiyamanteam.com/wp-content/uploads/2026/11/QP_SI_2023_Main-Dept-Fire_OFFICIAL.pdf'&&row.link==='pyq-booklet.html?paper='+row.id&&!links.has(row.link)){
    const [card]=pyqPapers([row]);
    if(card){entries.push({...card,type:'full-numbered-draft',typed:170});links.add(row.link)}
    continue;
   }
   const src=drafts.get(row.file);
   if(!src||!row.booklet||src.sourcePdf!==row.pdf||src.category!==row.exam||src.year!==row.year||
     !/^[a-z0-9-]+$/.test(row.id)||row.link!=='pyq-booklet.html?paper='+row.id||
     !Number.isInteger(row.total)||row.total<1||(src.expectedQuestionCount&&(row.partial?row.fullCount:row.total)!==src.expectedQuestionCount)||
     row.pageStarts?.[1]===undefined||!Object.values(row.pageStarts).every(p=>Number.isInteger(p)&&p>0&&p<=src.totalPdfPages)||
     !(row.partial?((row.scorable===0&&!row.key)||(Number.isInteger(row.scorable)&&row.scorable>0&&row.key?.length===row.total&&/^[ABCDX]+$/.test(row.key)&&row.scorable===row.key.replaceAll('X','').length))&&row.total<row.fullCount&&row.availableNumbers?.length===row.total&&
       row.availableNumbers.every((q,i,nums)=>Number.isInteger(q)&&q>(nums[i-1]||0)&&q<=row.fullCount):
       row.written?row.scorable===0:row.key?.length===row.total&&/^[ABCDX]+$/.test(row.key)&&row.scorable>0&&
       row.scorable===row.key.replaceAll('X','').length)||links.has(row.link))continue;
   const [card]=pyqPapers([row]);
   if(!card)continue;
   entries.push({...card,type:row.partial?'partial':row.written?'written':row.questionText?'full-numbered-draft':'booklet'});
   links.add(row.link);resolved.add(row.file);
  }
  machineDrafts=machineDrafts.filter(d=>!resolved.has(d.file));
 }
 if(typeof location!=='undefined'&&new URLSearchParams(location.search).get('exam')==='TNUSRB')$('examFilter').value='TNUSRB';
 refreshYears();render();
 const failed=results.filter(x=>x.status==='rejected').length;
 $('dataNotice').textContent=failed?'Some PYQ feeds could not be loaded; available records are still shown.':'';
}).catch(e=>{$('showing').textContent='Could not load PYQ library: '+e.message});
})();
