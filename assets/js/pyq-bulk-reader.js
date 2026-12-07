/* Full-paper machine-text drafts: local study reader. No scoring or source-certification. */
(()=>{
'use strict';
const $=id=>document.getElementById(id);
const MAX_FILE=45*1024*1024;
const letters=['A','B','C','D','E'];
const englishBookletStatus='booklet-linked-english-study-transcription';
const specimenStatus='official-specimen-study-text';
const fourChoicePaper=id=>/^upsc-(?:civil-services-prelims|combined-defence-services|nda-na)-/.test(id)||id==='tnusrb-si-2023-open-series-b-reviewed'||id==='tnusrb-si-2022-open-series-c-reviewed'||/group-iv-(?:2012|2013|2014|2016|2018|2019)|^tnpsc-group-ii-iia-(?:2015|2016|2017|2018)-/.test(id);
const bank=new Map();
const published=new Map();
let selectedPublished='';
let active=null,current=0,shown=[],responses={};
const asText=x=>typeof x==='string'?x:'';
const clean=x=>asText(x).trim();
const validURL=x=>{try{const u=new URL(x);if(["https://cdn.ndaxdefence.com/downloads/nda/2017/nda-i-2017-mathematics.pdf", "https://cdn.ndaxdefence.com/downloads/nda/2017/nda-i-2017-general-ability-test.pdf", "https://cdn.ndaxdefence.com/downloads/nda/2017/nda-ii-2017-mathematics.pdf", "https://cdn.ndaxdefence.com/downloads/nda/2017/nda-ii-2017-general-ability-test.pdf", "https://cdn.ndaxdefence.com/downloads/nda/2018/nda-i-2018-mathematics.pdf", "https://cdn.ndaxdefence.com/downloads/nda/2018/nda-i-2018-general-ability-test.pdf", "https://cdn.ndaxdefence.com/downloads/nda/2018/nda-ii-2018-mathematics.pdf", "https://cdn.ndaxdefence.com/downloads/nda/2018/nda-ii-2018-general-ability-test.pdf", "https://cdn.ndaxdefence.com/downloads/nda/2019/nda-i-2019-mathematics.pdf", "https://cdn.ndaxdefence.com/downloads/nda/2019/nda-i-2019-general-ability-test.pdf", "https://cdn.ndaxdefence.com/downloads/nda/2019/nda-ii-2019-mathematics.pdf", "https://cdn.ndaxdefence.com/downloads/nda/2019/nda-ii-2019-general-ability-test.pdf", "https://cdn.ndaxdefence.com/downloads/nda/2020/nda-i-ii-2020-mathematics.pdf", "https://cdn.ndaxdefence.com/downloads/nda/2020/nda-i-ii-2020-general-ability-test.pdf", "https://cdn.ndaxdefence.com/downloads/nda/2021/nda-i-2021-mathematics.pdf", "https://cdn.ndaxdefence.com/downloads/nda/2021/nda-i-2021-general-ability-test.pdf", "https://cdn.ndaxdefence.com/downloads/nda/2021/nda-ii-2021-mathematics.pdf", "https://cdn.ndaxdefence.com/downloads/nda/2021/nda-ii-2021-general-ability-test.pdf", "https://cdn.ndaxdefence.com/downloads/nda/2022/nda-i-2022-mathematics.pdf", "https://cdn.ndaxdefence.com/downloads/nda/2022/nda-i-2022-general-ability-test.pdf", "https://cdn.ndaxdefence.com/downloads/nda/2022/nda-ii-2022-mathematics.pdf", "https://cdn.ndaxdefence.com/downloads/nda/2022/nda-ii-2022-general-ability-test.pdf", "https://cdn.ndaxdefence.com/downloads/nda/2023/nda-i-2023-mathematics.pdf", "https://cdn.ndaxdefence.com/downloads/nda/2023/nda-i-2023-general-ability-test.pdf", "https://cdn.ndaxdefence.com/downloads/nda/2023/nda-ii-2023-mathematics.pdf", "https://cdn.ndaxdefence.com/downloads/nda/2023/nda-ii-2023-general-ability-test.pdf", "https://cdn.ndaxdefence.com/downloads/nda/2024/nda-i-2024-mathematics.pdf", "https://cdn.ndaxdefence.com/downloads/nda/2024/nda-i-2024-general-ability-test.pdf", "https://cdn.ndaxdefence.com/downloads/nda/2024/nda-ii-2024-mathematics.pdf", "https://cdn.ndaxdefence.com/downloads/nda/2024/nda-ii-2024-general-ability-test.pdf", "https://cdn.ndaxdefence.com/downloads/nda/2025/nda-i-2025-mathematics.pdf", "https://cdn.ndaxdefence.com/downloads/nda/2025/nda-i-2025-general-ability-test.pdf", "https://cdn.ndaxdefence.com/downloads/nda/2025/nda-ii-2025-mathematics.pdf", "https://cdn.ndaxdefence.com/downloads/nda/2025/nda-ii-2025-general-ability-test.pdf", "https://cdn.ndaxdefence.com/downloads/nda/2026/nda-i-2026-mathematics.pdf", "https://cdn.ndaxdefence.com/downloads/nda/2026/nda-i-2026-general-ability-test.pdf", "https://cdn.ndaxdefence.com/downloads/nda/2026/nda-ii-2026-mathematics.pdf", "https://cdn.ndaxdefence.com/downloads/nda/2026/nda-ii-2026-general-ability-test.pdf","https://cdn.ndaxdefence.com/downloads/cds/2017/cds-i-2017-english.pdf", "https://cdn.ndaxdefence.com/downloads/cds/2017/cds-i-2017-elementary-mathematics.pdf", "https://cdn.ndaxdefence.com/downloads/cds/2017/cds-ii-2017-english.pdf", "https://cdn.ndaxdefence.com/downloads/cds/2017/cds-ii-2017-elementary-mathematics.pdf", "https://cdn.ndaxdefence.com/downloads/cds/2018/cds-i-2018-english.pdf", "https://cdn.ndaxdefence.com/downloads/cds/2018/cds-i-2018-elementary-mathematics.pdf", "https://cdn.ndaxdefence.com/downloads/cds/2018/cds-ii-2018-english.pdf", "https://cdn.ndaxdefence.com/downloads/cds/2018/cds-ii-2018-elementary-mathematics.pdf", "https://cdn.ndaxdefence.com/downloads/cds/2019/cds-i-2019-english.pdf", "https://cdn.ndaxdefence.com/downloads/cds/2019/cds-i-2019-elementary-mathematics.pdf", "https://cdn.ndaxdefence.com/downloads/cds/2019/cds-ii-2019-english.pdf", "https://cdn.ndaxdefence.com/downloads/cds/2019/cds-ii-2019-elementary-mathematics.pdf", "https://cdn.ndaxdefence.com/downloads/cds/2020/cds-i-2020-english.pdf", "https://cdn.ndaxdefence.com/downloads/cds/2020/cds-i-2020-elementary-mathematics.pdf", "https://cdn.ndaxdefence.com/downloads/cds/2020/cds-ii-2020-english.pdf", "https://cdn.ndaxdefence.com/downloads/cds/2020/cds-ii-2020-elementary-mathematics.pdf", "https://cdn.ndaxdefence.com/downloads/cds/2021/cds-i-2021-english.pdf", "https://cdn.ndaxdefence.com/downloads/cds/2021/cds-i-2021-elementary-mathematics.pdf", "https://cdn.ndaxdefence.com/downloads/cds/2021/cds-ii-2021-english.pdf", "https://cdn.ndaxdefence.com/downloads/cds/2021/cds-ii-2021-elementary-mathematics.pdf","https://cdn.ndaxdefence.com/downloads/cds/2022/cds-i-2022-english.pdf", "https://cdn.ndaxdefence.com/downloads/cds/2022/cds-i-2022-elementary-mathematics.pdf", "https://cdn.ndaxdefence.com/downloads/cds/2022/cds-ii-2022-english.pdf", "https://cdn.ndaxdefence.com/downloads/cds/2022/cds-ii-2022-elementary-mathematics.pdf", "https://cdn.ndaxdefence.com/downloads/cds/2023/cds-i-2023-english.pdf", "https://cdn.ndaxdefence.com/downloads/cds/2023/cds-i-2023-elementary-mathematics.pdf", "https://cdn.ndaxdefence.com/downloads/cds/2023/cds-ii-2023-english.pdf", "https://cdn.ndaxdefence.com/downloads/cds/2023/cds-ii-2023-elementary-mathematics.pdf", "https://cdn.ndaxdefence.com/downloads/cds/2024/cds-i-2024-english.pdf", "https://cdn.ndaxdefence.com/downloads/cds/2024/cds-i-2024-elementary-mathematics.pdf", "https://cdn.ndaxdefence.com/downloads/cds/2024/cds-ii-2024-english.pdf", "https://cdn.ndaxdefence.com/downloads/cds/2024/cds-ii-2024-elementary-mathematics.pdf", "https://cdn.ndaxdefence.com/downloads/cds/2025/cds-i-2025-english.pdf", "https://cdn.ndaxdefence.com/downloads/cds/2025/cds-i-2025-elementary-mathematics.pdf", "https://cdn.ndaxdefence.com/downloads/cds/2025/cds-ii-2025-english.pdf", "https://cdn.ndaxdefence.com/downloads/cds/2025/cds-ii-2025-elementary-mathematics.pdf", "https://cdn.ndaxdefence.com/downloads/cds/2026/cds-i-2026-english.pdf", "https://cdn.ndaxdefence.com/downloads/cds/2026/cds-i-2026-elementary-mathematics.pdf", "https://cdn.ndaxdefence.com/downloads/cds/2026/cds-ii-2026-english.pdf", "https://cdn.ndaxdefence.com/downloads/cds/2026/cds-ii-2026-elementary-mathematics.pdf","https://striveedgeias.in/wp-content/uploads/2026/10/upsc-prelims-2017-gs-paper-1.pdf", "https://striveedgeias.in/wp-content/uploads/2026/10/upsc-prelims-2017-csat-paper-2.pdf", "https://striveedgeias.in/wp-content/uploads/2026/10/upsc-prelims-2018-gs-paper-1.pdf", "https://striveedgeias.in/wp-content/uploads/2026/10/upsc-prelims-2018-csat-paper-2.pdf", "https://striveedgeias.in/wp-content/uploads/2026/10/upsc-prelims-2019-gs-paper-1.pdf", "https://striveedgeias.in/wp-content/uploads/2026/10/upsc-prelims-2019-csat-paper-2.pdf", "https://striveedgeias.in/wp-content/uploads/2026/10/upsc-prelims-2020-gs-paper-1.pdf", "https://striveedgeias.in/wp-content/uploads/2026/10/upsc-prelims-2020-csat-paper-2.pdf", "https://striveedgeias.in/wp-content/uploads/2026/10/upsc-prelims-2021-gs-paper-1.pdf", "https://striveedgeias.in/wp-content/uploads/2026/10/upsc-prelims-2021-csat-paper-2.pdf", "https://striveedgeias.in/wp-content/uploads/2026/10/upsc-prelims-2022-gs-paper-1.pdf", "https://striveedgeias.in/wp-content/uploads/2026/10/upsc-prelims-2022-csat-paper-2.pdf", "https://striveedgeias.in/wp-content/uploads/2026/10/upsc-prelims-2023-gs-paper-1.pdf", "https://striveedgeias.in/wp-content/uploads/2026/10/upsc-prelims-2023-csat-paper-2.pdf", "https://striveedgeias.in/wp-content/uploads/2026/10/upsc-prelims-2024-gs-paper-1.pdf", "https://striveedgeias.in/wp-content/uploads/2026/10/upsc-prelims-2024-csat-paper-2.pdf", "https://striveedgeias.in/wp-content/uploads/2026/10/upsc-prelims-2025-gs-paper-1.pdf", "https://striveedgeias.in/wp-content/uploads/2026/10/upsc-prelims-2025-csat-paper-2.pdf","https://cdn-images.prepp.in/public/image/TNUSRB_SI_question_paper_21_dec_2025_93985d923b30792d159fe31edbb53284.pdf","https://cdn-images.prepp.in/public/image/SI_question_paper_2023_08_26__1a1afb375a9cef66e0af77730c65f747.pdf","https://www.winmeen.com/wp-content/uploads/2023/02/TNUSRB-SI-Exam-Answer-Key-2022.pdf","https://athiyamanteam.com/wp-content/uploads/2022/05/General-Studies-CCS2E-2022-Answer-Key_opt.pdf","https://shankariasacademy.in-maa-1.linodeobjects.com/tnpsc%2Ftnpsc_TNPSC-GR-II-GENERAL-TAMIL-2025-%28marked%29.pdf","https://cdn-images.prepp.in/public/image/TNPSC_Group_2_Prelims_2025_General_Studies_Question_Paper_0277717e5f90c6a4d50b648b77249f02.pdf","https://athiyamanteam.com/wp-content/uploads/2019/06/TNPSC-Group-4-Tamil-2013-question-paper-athiyamanteam-coaching.pdf","https://cbsetamil.com/wp-content/uploads/2025/04/TNPSC-Group-4-General-Studies-Paper-2013.pdf","https://maruthusaroeducationacademy.weebly.com/uploads/1/2/4/9/124995440/21_12_2014_general_tamil_tnpscguru.in.pdf","https://maruthusaroeducationacademy.weebly.com/uploads/1/2/4/9/124995440/21_12_2014_general_studies_www.tnpscguru.in.pdf"].includes(u.href))return u.href;return u.protocol==='https:'&&/^(?:www\.)?(?:tnpsc\.gov\.in|tnusrb\.tn\.gov\.in|upsc\.gov\.in|tamilnaducareerservices\.tn\.gov\.in)$/i.test(u.hostname)?u.href:null}catch{return null}};
function say(message,error=false){$('status').textContent=message;$('status').style.color=error?'#a23b38':'#425e75'}
function key(id){return 'ce-pyq-bulk-answers-v1:'+id}
function normalize(raw){
 if(!raw||raw.schemaVersion!==1||!Array.isArray(raw.questionCandidates)||!Array.isArray(raw.pages))throw Error('Not a ClearExams PDF-extraction draft');
 const segmented=raw.questionCandidates.length?null:window.ClearExamsPYQSourceSplitter?.parse(raw);
 const candidate=raw.questionCandidates.length?raw.questionCandidates:(segmented?.questions||[]);
 if(candidate.length>400||raw.pages.length>500)throw Error('Unusually large paper structure');
 const seen=new Set();
 const questions=candidate.filter(q=>{
  if(!q||!Number.isInteger(q.number)||q.number<1||q.number>400||seen.has(q.number))return false;
  seen.add(q.number);return true;
 }).map(q=>({
  number:q.number,text:asText(q.text),options:Object.fromEntries(letters.map(a=>[a,asText(q.options?.[a])])),
  sourcePdfPage:Number.isInteger(q.sourcePdfPage)?q.sourcePdfPage:null,
  printedBookletPage:Number.isInteger(q.printedBookletPage)?q.printedBookletPage:null,
  sourcePdf:validURL(q.sourcePdf),
  figureSourceUrl:["https://examvictor.com/wp-content/uploads/2022/01/2-1.png","https://examvictor.com/wp-content/uploads/2022/01/3-1.png","https://examvictor.com/wp-content/uploads/2022/01/4-1.png","https://examvictor.com/wp-content/uploads/2022/01/5-1.png","https://examvictor.com/wp-content/uploads/2022/01/6-1.png","https://examvictor.com/wp-content/uploads/2022/01/7-1.png","https://examvictor.com/wp-content/uploads/2022/01/8-1.png","https://examvictor.com/wp-content/uploads/2022/01/9-1.png","https://examvictor.com/wp-content/uploads/2022/01/10-1.png","https://examvictor.com/wp-content/uploads/2022/01/11-1-144x300.png","https://lh3.googleusercontent.com/k6-xyf3ZY2XalVxBlS0P0ZCesMxFr8zmDBeZXhXIzoXTWMW8H1_r8hyv6dmubbqF_bojS_JLKK1-B7hamxy_4O_po3xdIk7I_gMi_aS4V_C3ZHxQgtxX-lml_PD3AXdbq_kunM_8","https://lh5.googleusercontent.com/AF938kJ6zARPyDRqW4LubEOuX_mXFq9SWHs-oK8ZVlt18BfuHhFKr-KJ_U2E28VFGsP_xIACVCseg7tnSlEMD5Ci7wMwAeFfD7MBUYdVUSRZz1t_5DjDZe59WmAdetK5l_zXvx43","https://lh5.googleusercontent.com/6YUdCkGIAbXADmGVPzhdlKilzzQwIpK_jS_ZRx5XjD5hxVbGQ6sGb2ljUhm-vAbygfvyICqab5cCjTV45p3bnVgm7wRUNeos4DLAFdQlCHtA3QhcRPgvTfwK5KcqPxeVipqWlnq4","https://lh6.googleusercontent.com/X45hnPqJKP2UnvJBzJuAy3HBmV47qN-5jekTGMHJ12vSsxhxD_tXOVkLCYspf4a3dgOv72_hwVtVTP2GPa-Vsvo1lPrkKxECGVmnHT6p4K5aMSktFbVkbQSNgLACreFjVn6JeXBo","https://lh3.googleusercontent.com/-GuRPUXCQYNf_BkgjVVKlK37oOTD7MlcFme-rn-dodjnljU7qrh9Ifo_GF6tTyc6dpKiOG9iNb7p6gsHbIb_qGIanxfTbTzAd15z1R-y56smC0eRZVUHxUUihH-Uwn4Ba8JRHbnC","https://lh3.googleusercontent.com/TkP7PsVYPbQPsW2FBeHUVHFNH4ooU5-NVFVtI6HNK7-hh4EZQ1Qck2YvKvsfZjjhlWCsGu74xLDlnwXsEpO_aIHg7PH3DFTWna4ghU1ZDVmjtzbIxJwdQEDRe4ANNx4R5_CHbGBq","https://lh6.googleusercontent.com/tj5Wna_3VTtFy_mbm1QQFkSg5ByoW_i1_vxfroFJzEE1HyB_mm7yCepoy07AvgA-7NmyhC1gEZwtvmzg3d628NoyaE2q2_ZoTvbqni28RJQa7aE_0UevjOQWukoWkGNfRJSxCKv5","https://lh4.googleusercontent.com/rjlHpBm1VXSEk-2O8NuEFwDXY08IMsE24_zVBs0ys5emLu3YmJmPN-pqvkvqEMFCvhSpZUZQ45WZcuxJ-qT6B8wKXNFfKc03OeRcrDGU0CKpJW6ZwaAh5yb6k6dDRiejmK_CWBHY"].includes(q.figureSourceUrl)?q.figureSourceUrl:null,
  passagePdfPage:Number.isInteger(q.passagePdfPage)&&q.passagePdfPage>0?q.passagePdfPage:null,
  complete:q.fourOptionsDetected===true,
  sourceStatus:asText(q.textStatus)||'unverified-machine-extracted',rawBlock:asText(q.rawBlock),
  textRecovered:q.textRecovered!==false,issues:Array.isArray(q.issues)?q.issues.slice(0,5):[]
 })).sort((a,b)=>a.number-b.number);
 const pageOnly=!questions.length;
 if(pageOnly&&(!raw.pages.length||!raw.pages.some(p=>clean(p.text))))throw Error('This PDF has no readable text. Re-run extraction with Tamil/English OCR.');
 if(pageOnly){
  for(const p of raw.pages){
   questions.push({number:p.pdfPage,text:asText(p.text)||'[Unrecognized image-only page]',options:Object.fromEntries(letters.map(l=>[l,''])),
    sourcePdfPage:p.pdfPage,complete:false,sourceStatus:'unverified-pdf-page-text',rawBlock:asText(p.text),recordType:'page-text'});
  }
 }
 const name=[clean(raw.exam)||'Unknown exam',raw.year||'Unknown year',clean(raw.sourceFilename)||clean(raw.id)].join(' · ');
 const source=validURL(raw.sourcePdf);
 return {id:clean(raw.id)||name,name,year:raw.year,source,questions,
  pages:raw.pages.map(p=>({pdfPage:p.pdfPage,text:asText(p.text),method:asText(p.method),
   ocrAlternateText:asText(p.ocrAlternateText),machineOcrUnverified:p.machineOcrUnverified===true})),
  stats:raw.stats||{}, fileStatus:raw.sourceTextKind||'unverified',
  ocrRecovery:raw.ocrRecovery||null,pageOnly};
}
function saveLocal(){
 if(!active)return;
 try{localStorage.setItem(key(active.id),JSON.stringify(responses))}catch{}
}
function loadLocal(){
 try{const d=JSON.parse(localStorage.getItem(key(active.id))||'{}');
  responses=Object.fromEntries(Object.entries(d).filter(([n,l])=>active.questions.some(q=>String(q.number)===n)&&letters.includes(l)));
 }catch{responses={}}
}
function setPaper(id){
 active=bank.get(id)||null;
 $('paperPanel').hidden=!active;$('reader').hidden=!active;
 $('save').disabled=!active;$('clear').disabled=!active;$('exportQuestions').disabled=!active;
 if(!active)return;
 $('paperHeading').textContent=active.name;
 $('originalPdfLink').href=active.source||'pyq-hub.html';
 $('originalPdfLink').textContent=active.source?(active.fileStatus==='secondary-scan-bilingual-study-text'?'Open secondary scan of original booklet':active.fileStatus===specimenStatus?'Open official TNPSC specimen booklet':'Open linked source PDF'):'See source-paper archive';
 const counts=active.questions.reduce((o,q)=>(o.complete+=q.complete?1:0,o.recovered+=q.textRecovered?1:0,o),{complete:0,recovered:0});
 $('paperStats').textContent=active.fileStatus===specimenStatus?
  active.questions.length+' numbered study questions · '+(fourChoicePaper(active.id)?'four':'five')+' choices per question · ungraded':active.pageOnly?
  active.pages.length+' extracted source pages (question numbers could not be parsed) · no answer scoring':
  active.questions.length+(active.fileStatus==='unverified-original-pdf-page-text-draft'?' machine-detected question candidates · ':active.id==='tnpsc-group-ii-iia-2025-gs-secondary-index-study'?' secondary-transcript-indexed practice positions (NOT official booklet numbering) · ':' original-numbered question positions · ')+counts.recovered+
   ' stems available for study · '+counts.complete+' provisional A–D text sets · '+
   (active.questions.length-counts.complete)+' need source corrections · all ungraded'+
   (active.visualStudyRecoveries?' · '+active.visualStudyRecoveries+' official-PDF-page editorial study retypes (not verbatim)':'')+
   (active.textStudyRecoveries?' · '+active.textStudyRecoveries+' stored-text-only study retypes (scan review pending)':'')+
   (active.ocrRecovery?' · '+active.ocrRecovery.added+' OCR page additions, '+active.ocrRecovery.alternative+' alternate OCR pages (unverified)':'');
 const pagePicker=$('sourcePageSelect');if(pagePicker){pagePicker.replaceChildren();for(const p of active.pages){const o=document.createElement('option');o.value=String(p.pdfPage);o.textContent='PDF page '+p.pdfPage;pagePicker.append(o);}}
 loadLocal();current=0;$('search').value='';$('filter').value='all';filterQuestions();
 say('Opened '+active.name+(active.fileStatus===specimenStatus?'.':'. Text is unverified.')+' Responses are saved only in this browser.');
}
function filterQuestions(){
 if(!active)return;
 const query=$('search').value.trim().toLocaleLowerCase(),f=$('filter').value;
 shown=active.questions.map((q,i)=>({q,i})).filter(({q})=>{
  if(f==='complete'&&!q.complete)return false;
  if(f==='incomplete'&&q.complete)return false;
  if(f==='missing-stem'&&q.textRecovered)return false;
  if(f==='unanswered'&&responses[q.number])return false;
  return !query||String(q.number)===query||[q.text,...letters.map(l=>q.options[l])].join(' ').toLocaleLowerCase().includes(query);
 }).map(x=>x.i);
 $('filtered').textContent=active.fileStatus===specimenStatus?shown.length+' questions match this view':shown.length+(active.pageOnly?' extracted source pages':' detected question candidates')+' match this view; missing question numbers are not invented';
 if(shown.length&&!shown.includes(current))current=shown[0];
 render();
}
function choice(q,l){
 responses[q.number]=l;saveLocal();filterQuestions();
}
function textNode(tag,cl,text){
 const e=document.createElement(tag);if(cl)e.className=cl;e.textContent=text;return e;
}
function render(){
 if(!active)return;
 const q=active.questions[current];
 if(!q||!shown.length){
  $('reader').hidden=true;$('answerProgress').textContent='';
  $('meter').style.width='0%';return;
 }
 $('reader').hidden=false;
 $('position').textContent=(active.pageOnly?'PDF page ':active.id==='tnpsc-group-ii-iia-2025-gs-secondary-index-study'?'Secondary GS index ':'Question ')+q.number+' · '+(current+1)+' of '+active.questions.length;
 const selectedPage=active.pages.find(p=>p.pdfPage===q.sourcePdfPage);
 $('sourceMeta').textContent=active.fileStatus===specimenStatus?'TNPSC specimen · printed page '+q.printedBookletPage:
  q.sourcePdf&&q.printedBookletPage?(q.sourceStatus==='secondary-numbered-text-editorial-study-not-verbatim'?'Secondary numbered text · printed booklet page ':'Official PDF text · printed booklet page ')+q.printedBookletPage+' · scan check pending':
  active.id==='tnpsc-group-ii-iia-2025-gs-secondary-index-study'?'Official PDF page NOT verified':
  q.sourcePdfPage?'Source PDF page '+q.sourcePdfPage+(selectedPage?.machineOcrUnverified?' · machine OCR, unverified':''):'Source page unknown';
 $('questionPdfLink').href=q.sourcePdf|| (active.source&&q.sourcePdfPage?active.source+'#page='+q.sourcePdfPage:active.source||'pyq-hub.html');
 $('questionPdfLink').textContent=q.sourcePdf?'Open official booklet (printed page '+q.printedBookletPage+')':active.id==='tnpsc-group-ii-iia-2025-gs-secondary-index-study'?'Open official PDF (question mapping unverified)':q.sourcePdfPage?'View source PDF page '+q.sourcePdfPage:'View source PDF';
 const passageLink=$('passagePdfLink');
 passageLink.hidden=!(active.source&&q.passagePdfPage&&q.passagePdfPage!==q.sourcePdfPage);
 if(!passageLink.hidden){
  passageLink.href=active.source+'#page='+q.passagePdfPage;
  passageLink.textContent='View reading passage on page '+q.passagePdfPage;
 }
 $('stem').textContent=q.text||(/^(?:2012|2013|2016|2018)-original-page-linked$/.test(q.sourceStatus)?'Read original question '+q.number+' using the PDF page link above.':'[Question text unreadable — use original source]');
 // A user-initiated link preserves access to secondary figures without fetching third-party images automatically.
 let figureLink=document.getElementById('ce-secondary-figure-link');
 if(!figureLink){
  figureLink=document.createElement('a');figureLink.id='ce-secondary-figure-link';figureLink.target='_blank';figureLink.rel='noopener noreferrer';figureLink.referrerPolicy='no-referrer';figureLink.style.display='block';figureLink.style.margin='0.5em 0';$('stem').after(figureLink);
 }
 figureLink.style.display=q.figureSourceUrl?'block':'none';
 if(q.figureSourceUrl){figureLink.href=q.figureSourceUrl;figureLink.textContent='View referenced diagram (secondary source: '+(q.figureSourceUrl.startsWith('https://examvictor.com/')?'ExamVictor':'Vidhyarthi Darpan')+')';}
 else {figureLink.removeAttribute('href');figureLink.textContent='';}
 const opt=$('options');opt.replaceChildren();
 const paperLetters=fourChoicePaper(active.id)?letters.slice(0,4):letters;
 for(const l of paperLetters){
  const val=q.options[l],readable=!!clean(val);
  const pageLinked=/^(?:2012|2013|2016|2018)-original-page-linked$/.test(q.sourceStatus);
  // Allow exam-style selection even if one printed alternative was lost in
  // extraction. The button says so: it never invents its missing wording.
  const b=textNode('button','option'+(readable?'':' missing-option'),'');
  b.type='button';if(active.pageOnly)b.disabled=true;if(/^tnpsc-group-iv-(?:2012|2013|2014|2016|2018|2019)-/.test(active.id)&&!readable&&!pageLinked)b.disabled=true;b.setAttribute('aria-pressed',String(responses[q.number]===l));
  b.append(textNode('b','',l),textNode('span','',
   readable?val:pageLinked?'Choose printed option '+l+' (see original PDF)':'[Printed option text not recovered — check official PDF]'));
  b.addEventListener('click',()=>choice(q,l));
  opt.append(b);
 }
 const missing=letters.slice(0,4).filter(l=>!clean(q.options[l]));
 const details=q.issues?.slice(0,2).join(' ')||'';
 $('questionCaution').textContent=active.pageOnly?
  'This is raw extracted PDF-page text, not a detected or numbered MCQ. No options or answers were invented.':
  active.fileStatus===englishBookletStatus?details:
  active.fileStatus===specimenStatus?('Study wording. See the linked booklet page for the exact question. '+details).trim():
  /^(?:2012|2013|2016|2018)-original-page-linked$/.test(q.sourceStatus)?
  'Original PDF page located; text not transcribed. Read printed alternatives in the source and select a letter below. No scoring. '+details:
  !q.textRecovered?
  'Original question number '+q.number+' is indexed but its wording was not reliably recovered. Consult the original booklet; no text or options have been fabricated.':
  /^(?:2012|2013|2014|2016|2018|2019)-secondary-index-editorial-study$/.test(q.sourceStatus)?
  'Secondary indexed paper text used; original scan and option order await verification. Editorial study adaptation; no scoring. '+details:
  /^(?:2012|2013|2014|2016|2018|2019)-government-scan-editorial-study$/.test(q.sourceStatus)?
  'Government-hosted original scan inspected; study adaptation, not certified verbatim. No scoring. '+details:
  /^(?:2013|2014)-mirror-scan-editorial-study$/.test(q.sourceStatus)?
  'Third-party mirror of original exam booklet inspected; editorial study adaptation, not certified verbatim. No scoring. '+details:
  q.sourceStatus==='secondary-numbered-text-editorial-study-not-verbatim'?'Secondary numbered text corroborated; official page and answer mark not directly checked. Editorial adaptation; ungraded. '+details:
  q.sourceStatus==='official-pdf-text-editorial-study-not-verbatim'?'Official TNPSC PDF text reviewed; scan image not retrieved. Editorial English adaptation; tentative mark only, no final key or scoring. '+details:
  q.sourceStatus==='mirror-scan-editorial-tamil-study-not-verbatim'?'Academy-marked Tamil scan visually inspected. Tamil editorial adaptation; marks are not official TNPSC key verification. Ungraded. '+details:
  q.sourceStatus==='mirror-scan-editorial-study-not-verbatim'?'Mirrored TNPSC specimen scan visually inspected. Editorial English adaptation; no final-key verification or scoring. '+details:
  q.sourceStatus==='visual-source-editorial-study-not-verbatim'?
  'Official PDF page visually inspected; this is an EDITORIAL '+(active.id==='tnpsc-group-ii-iia-2024-general-tamil-ccse2t-reviewed'?'TAMIL':'ENGLISH')+' STUDY ADAPTATION, not certified verbatim original wording. Scoring remains disabled. '+details:
  q.sourceStatus==='text-source-editorial-study-not-verbatim'?
  'Stored official-paper text extraction reviewed; scan review pending. EDITORIAL ENGLISH STUDY ADAPTATION. Option wording and order provisional; no verified key or scoring. '+details:
  q.complete&&missing.length===0?
  'Machine-separated question and A–D alternatives. Text is unverified and ungraded. '+details:
  'Partial question from scanned PDF. Missing labelled options: '+(missing.length?missing.join(', '):'uncertain split')+'. Source inspection is needed; no answers are inferred. '+details;
 const page=active.pages.find(p=>p.pdfPage===q.sourcePdfPage);
 const pagePicker=$('sourcePageSelect');if(pagePicker){pagePicker.value=String(q.sourcePdfPage||'');}
 $('sourcePage').textContent=(page?.text||q.rawBlock||'No source text extracted for this question')+
   (page?.ocrAlternateText?'\n\n--- UNVERIFIED ALTERNATE OCR OF SAME SOURCE PAGE ---\n'+page.ocrAlternateText:'');
 const total=active.questions.length;
 const answered=active.questions.filter(x=>!!responses[x.number]).length;
 $('meter').style.width=(100*answered/total).toFixed(1)+'%';
 $('answerProgress').textContent=active.pageOnly?total+' source pages available · no question scoring':answered+' of '+total+' detected questions answered · ungraded';
 $('prev').disabled=shown.indexOf(current)<=0;
 $('next').disabled=shown.indexOf(current)>=shown.length-1;
 const nav=$('palette');nav.replaceChildren();const frag=document.createDocumentFragment();
 for(const i of shown){
  const item=active.questions[i],b=textNode('button',(item.complete?'':'incomplete')+
    (responses[item.number]?' answered':'')+(i===current?' active':''),String(item.number));
  b.type='button';b.title=(active.pageOnly?'PDF page ':'Question ')+item.number+(item.complete?'':' · source incomplete');
  b.addEventListener('click',()=>{current=i;render()});frag.append(b);
 }
 nav.append(frag);
}
function move(steps){
 const pos=shown.indexOf(current),newPos=Math.min(shown.length-1,Math.max(0,pos+steps));
 if(newPos>=0&&shown[newPos]!==undefined){current=shown[newPos];render()}
}
function exportQuestionDraft(){
 if(!active)return;
 const payload={schemaVersion:1,kind:'clearexams-numbered-machine-text-questions',
  paperId:active.id,exam:active.name,year:active.year,officialPaperUrl:active.source,
  verifiedOriginalText:false,officialFinalKeyMapped:false,grading:'disabled',
  questionCount:active.questions.length,
  questionTextRecovered:active.questions.filter(q=>q.textRecovered).length,
  questions:active.questions.map(q=>({
   number:q.number,question:q.text,options:q.options,sourcePdfPage:q.sourcePdfPage,
   fourOptionsDetected:q.complete,textStatus:q.sourceStatus,
   sourceReviewRequired:true,scoreEligible:false,correctAnswer:null,issues:q.issues||[]
  }))};
 const blob=new Blob([JSON.stringify(payload,null,2)+'\n'],{type:'application/json'});
 const url=URL.createObjectURL(blob),link=document.createElement('a');
 link.href=url;link.download='clearexams-ungraded-numbered-'+active.id.replace(/[^a-z0-9-]/gi,'-')+'.json';
 document.body.append(link);link.click();link.remove();
 setTimeout(()=>URL.revokeObjectURL(url),1200);
}
function exportSession(){
 if(!active)return;
 const payload={schemaVersion:1,kind:'clearexams-local-bulk-pyq-responses',
  paperId:active.id,year:active.year,sourcePdf:active.source,
  score:null,grading:'disabled',questionCandidates:active.questions.length,
  answers:Object.keys(responses).sort((a,b)=>Number(a)-Number(b)).map(n=>({number:Number(n),selected:responses[n]}))};
 const blob=new Blob([JSON.stringify(payload,null,2)+'\n'],{type:'application/json'});
 const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;
 a.download='pyq-ungraded-responses-'+active.id.replace(/[^a-z0-9-]/gi,'-')+'.json';
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);
}

function populateSelect(preferred=''){
 const sel=$('paper');sel.replaceChildren();
 if(!bank.size){const opt=document.createElement('option');opt.value='';opt.textContent='No papers loaded';sel.append(opt);return}
 for(const p of bank.values()){
  const opt=document.createElement('option');opt.value=p.id;opt.textContent=p.name;sel.append(opt);
 }
 if(preferred&&bank.has(preferred))sel.value=preferred;
}
function buildPublishedCards(entries){
 const box=$('publishedPapers');box.replaceChildren();
 if(!entries.length){box.append(textNode('p','muted','No preloaded text papers are available. You can import a JSON file.'));return}
 for(const entry of entries){
  const row=textNode('article','published-card','');
  row.append(textNode('strong','',entry.exam+(entry.status===englishBookletStatus?' · General Studies Paper I':'')+' · '+entry.year+(/^tnpsc-group-iv-(?:2012|2013|2014|2016|2018|2019)-/.test(entry.id)?' · '+entry.paperName.replace('.pdf','').replace('_',' '):'')));
  const source=bank.get(entry.id);
  const recovered=source?.questions?.filter(q=>q.textRecovered).length||0;
  const complete=source?.questions?.filter(q=>q.complete).length||0;
  row.append(textNode('span','muted',
    source?.fileStatus===englishBookletStatus?'100 numbered English questions · four choices each · ungraded':
    source?.fileStatus===specimenStatus?source.questions.length+' numbered study questions · '+(fourChoicePaper(source.id)?'four':'five')+' choices each · ungraded':
    source?.pageOnly?entry.textPages+' extracted PDF pages · no reliable MCQ split · ungraded':
    recovered+' / '+(source?.questions?.length||0)+' detected stems recovered · '+
    complete+' provisional A–D text sets · '+(source?.visualStudyRecoveries||0)+' visually reviewed editorial retypes · '+(source?.textStudyRecoveries||0)+' stored-text-only retypes (scan review pending) · '+entry.textPages+' PDF text pages · ungraded'));
  const a=textNode('a','published-link',entry.status===englishBookletStatus?'Practise all 100 questions':entry.machineCandidateCount>0?'Practise detected MCQs (ungraded)':'Read typewritten source text');
  a.href='pyq-bulk-reader.html?paper='+encodeURIComponent(entry.id);
  a.addEventListener('click',event=>{
   if(!bank.has(entry.id))return;
   event.preventDefault();$('paper').value=entry.id;setPaper(entry.id);
   history.replaceState(null,'','?paper='+encodeURIComponent(entry.id));
  });
  row.append(a);box.append(row);
 }
}
async function loadSiteDrafts(){
 try{
  const response=await fetch('data/quizzes/pyq-reader-drafts/index.json',{cache:'no-store'});
  if(!response.ok)throw Error('Published source-text drafts not uploaded yet');
  const index=await response.json();
  if(index?.schemaVersion!==1||index.draftOnly!==true||index.gradingEnabled!==false||!Array.isArray(index.entries))
   throw Error('Published source index has incorrect provenance');
  // Load only repository-controlled, date-stamped study-review files.
  // Missing/rejected review overlays never block the original PDF text reader.
  const studyReviewPaths=[
   'visual-study-recovery-2026-11-23.json',
   'visual-study-recovery-2026-11-24.json',
   'visual-study-recovery-2026-11-24-general-english.json',
   'visual-study-recovery-2026-11-24-gs-101-122.json',
   'visual-study-recovery-2026-11-24-gs-123-137.json',
   'visual-study-recovery-2026-11-24-gs-142-160.json',
   'visual-study-recovery-2026-11-24-gs-161-180.json',
   'visual-study-recovery-2026-11-24-gs-final.json',
   'text-study-recovery-2026-11-24-ge-a.json',
   'text-study-recovery-2026-11-24-ge-b.json',
   'text-study-recovery-2026-11-25-g4-a.json',
   'text-study-recovery-2026-11-25-g4-b.json',
   'text-study-recovery-2026-11-25-ge-a.json',
   'text-study-recovery-2026-11-25-ge-b.json',
   'text-study-recovery-2026-11-25-ge-final.json',
   'visual-study-recovery-2026-11-25-g4-math.json'
  ];
  const studyReviews=[];
  for(const name of studyReviewPaths){
   try{
    const visual=await fetch('data/quizzes/pyq-reader-drafts/'+name,{cache:'no-store'});
    if(visual.ok)studyReviews.push(await visual.json());
   }catch{ /* Optional study review unavailable; original page source is retained */ }
  }
  const supplemental=[];
  const supplementalFolders=new Map();
  for(const year of [2019,2018,2016,2014,2013,2012]){
  try{
   const response=await fetch('data/quizzes/pyq-reader-drafts/'+year+'/index.json',{cache:'no-store'});
   if(response.ok){const d=await response.json();if(d.schemaVersion===1&&d.draftOnly===true&&d.gradingEnabled===false&&Array.isArray(d.entries))for(const e of d.entries){if(e&&e.year===year&&['tamil','studies'].some(s=>e.id==='tnpsc-group-iv-'+year+'-general-'+s+'-reviewed')){supplemental.push(e);supplementalFolders.set(e,year+'/');}}}
  }catch{ /* Optional year sections do not block existing papers */ }
  }
  supplemental.push({"id":"tnusrb-si-2023-open-series-b-reviewed","exam":"TNUSRB SI · Open Candidates · Series B","year":2023,"category":"TNUSRB","paperName":"Series B · Q1–140 (GK and Psychology; secondary scan)","file":"tnusrb-si-2023-open-series-b-reviewed.json","textPages":38,"totalPdfPages":38,"status":"secondary-scan-bilingual-study-text","ungraded":true});
  supplemental.push({"id":"tnusrb-si-2022-open-series-c-reviewed","exam":"TNUSRB SI · Open Candidates · Series C","year":2022,"category":"TNUSRB","paperName":"Series C · Q1–140 (GK and Psychology; secondary scan)","file":"tnusrb-si-2022-open-series-c-reviewed.json","textPages":29,"totalPdfPages":30,"status":"secondary-scan-bilingual-study-text","ungraded":true});
  supplemental.push({"id":"tnpsc-group-ii-iia-2015-general-english-g2e-reviewed","exam":"TNPSC Group II (Interview Posts) · General English","year":2015,"category":"TNPSC","paperName":"G2E/15 · General English Q1–100 (numbered study coverage)","file":"tnpsc-group-ii-iia-2015-general-english-g2e-reviewed.json","textPages":24,"totalPdfPages":25,"status":"official-specimen-study-text","ungraded":true});
  supplemental.push({"id":"tnpsc-group-ii-iia-2015-general-tamil-g2t-reviewed","exam":"TNPSC Group II (Interview Posts) · General Tamil","year":2015,"category":"TNPSC","paperName":"G2T/15 · General Tamil Q1–100","file":"tnpsc-group-ii-iia-2015-general-tamil-g2t-reviewed.json","textPages":24,"totalPdfPages":26,"status":"official-specimen-study-text","ungraded":true});
  supplemental.push({"id":"tnpsc-group-ii-iia-2015-general-studies-g2t-reviewed","exam":"TNPSC Group II (Interview Posts) · General Studies","year":2015,"category":"TNPSC","paperName":"G2T/15 · General Studies Q101–200","file":"tnpsc-group-ii-iia-2015-general-studies-g2t-reviewed.json","textPages":51,"totalPdfPages":51,"status":"official-specimen-study-text","ungraded":true});
  supplemental.push({"id":"tnpsc-group-ii-iia-2016-general-english-g2ae-reviewed","exam":"TNPSC Group IIA · General English","year":2016,"category":"TNPSC","paperName":"G2AE/16 · General English Q1–100","file":"tnpsc-group-ii-iia-2016-general-english-g2ae-reviewed.json","textPages":6,"totalPdfPages":6,"status":"official-specimen-study-text","ungraded":true});
  supplemental.push({"id":"tnpsc-group-ii-iia-2016-general-tamil-g2at-reviewed","exam":"TNPSC Group IIA · General Tamil","year":2016,"category":"TNPSC","paperName":"G2AT/16 · General Tamil Q1–100","file":"tnpsc-group-ii-iia-2016-general-tamil-g2at-reviewed.json","textPages":25,"totalPdfPages":26,"status":"official-specimen-study-text","ungraded":true});
  supplemental.push({"id":"tnpsc-group-ii-iia-2016-general-studies-g2ae-reviewed","exam":"TNPSC Group IIA · General Studies","year":2016,"category":"TNPSC","paperName":"G2AE/16 · General Studies Q101–200","file":"tnpsc-group-ii-iia-2016-general-studies-g2ae-reviewed.json","textPages":51,"totalPdfPages":56,"status":"official-specimen-study-text","ungraded":true});
  supplemental.push({"id":"tnpsc-group-ii-iia-2017-general-english-gr2ae-reviewed","exam":"TNPSC Group IIA · General English","year":2017,"category":"TNPSC","paperName":"GR2AE/17 · General English Q1–100","file":"tnpsc-group-ii-iia-2017-general-english-gr2ae-reviewed.json","textPages":23,"totalPdfPages":26,"status":"official-specimen-study-text","ungraded":true});
  supplemental.push({"id":"tnpsc-group-ii-iia-2017-general-tamil-gr2at-reviewed","exam":"TNPSC Group IIA · General Tamil","year":2017,"category":"TNPSC","paperName":"GR2AT/17 · General Tamil Q1–100","file":"tnpsc-group-ii-iia-2017-general-tamil-gr2at-reviewed.json","textPages":24,"totalPdfPages":26,"status":"official-specimen-study-text","ungraded":true});
  supplemental.push({"id":"tnpsc-group-ii-iia-2017-general-studies-gr2at-reviewed","exam":"TNPSC Group IIA · General Studies","year":2017,"category":"TNPSC","paperName":"GR2AT/17 · General Studies Q101–200","file":"tnpsc-group-ii-iia-2017-general-studies-gr2at-reviewed.json","textPages":51,"totalPdfPages":53,"status":"official-specimen-study-text","ungraded":true});
  supplemental.push({"id":"tnpsc-group-ii-iia-2018-general-english-ccs2e-reviewed","exam":"TNPSC Group II · General English","year":2018,"category":"TNPSC","paperName":"CCS2E/2018 · General English Q1–100","file":"tnpsc-group-ii-iia-2018-general-english-ccs2e-reviewed.json","textPages":25,"totalPdfPages":27,"status":"official-specimen-study-text","ungraded":true});
  supplemental.push({"id":"tnpsc-group-ii-iia-2018-general-tamil-ccs2t-reviewed","exam":"TNPSC Group II · General Tamil","year":2018,"category":"TNPSC","paperName":"CCS2T/2018 · General Tamil Q1–100","file":"tnpsc-group-ii-iia-2018-general-tamil-ccs2t-reviewed.json","textPages":25,"totalPdfPages":27,"status":"official-specimen-study-text","ungraded":true});
  supplemental.push({"id":"tnpsc-group-ii-iia-2018-general-studies-ccs2t-reviewed","exam":"TNPSC Group II · General Studies","year":2018,"category":"TNPSC","paperName":"CCS2T/2018 · General Studies Q101–200","file":"tnpsc-group-ii-iia-2018-general-studies-ccs2t-reviewed.json","textPages":50,"totalPdfPages":50,"status":"official-specimen-study-text","ungraded":true});
  supplemental.push({"id":"tnpsc-group-ii-iia-2022-general-studies-ccs2e-reviewed","exam":"TNPSC Group II / IIA · General Studies and Aptitude","year":2022,"category":"TNPSC","paperName":"CCS2E/2022 · General Studies Q101–200 (numbered study coverage)","file":"tnpsc-group-ii-iia-2022-general-studies-ccs2e-reviewed.json","textPages":65,"totalPdfPages":71,"status":"secondary-scan-bilingual-study-text","ungraded":true});
  supplemental.push({"id":"tnpsc-group-ii-iia-2022-general-english-ccs2e-reviewed","exam":"TNPSC Group II / IIA · General English","year":2022,"category":"TNPSC","paperName":"CCS2E/2022 · General English Q1–100 (numbered study coverage)","file":"tnpsc-group-ii-iia-2022-general-english-ccs2e-reviewed.json","textPages":24,"totalPdfPages":27,"status":"official-specimen-study-text","ungraded":true});
  supplemental.push({"id":"tnpsc-group-ii-iia-2022-general-tamil-ccs2t-reviewed","exam":"TNPSC Group II / IIA · General Tamil","year":2022,"category":"TNPSC","paperName":"CCS2T/2022 · General Tamil Q1–100","file":"tnpsc-group-ii-iia-2022-general-tamil-ccs2t-reviewed.json","textPages":24,"totalPdfPages":27,"status":"official-specimen-study-text","ungraded":true});
  supplemental.push({"id":"tnpsc-group-ii-iia-2024-general-studies-ccse2t-reviewed","exam":"TNPSC Group II / IIA · General Studies","year":2024,"category":"TNPSC","paperName":"CCSE2T/2024 General Studies","file":"tnpsc-group-ii-iia-2024-general-studies-ccse2t-reviewed.json","textPages":62,"totalPdfPages":96,"status":"official-scan-editorial-study-not-verbatim","ungraded":true});
  supplemental.push({"id":"tnpsc-group-ii-iia-2024-general-tamil-ccse2t-reviewed","exam":"TNPSC Group II / IIA · General Tamil","year":2024,"category":"TNPSC","paperName":"CCSE2T/2024 General Tamil","file":"tnpsc-group-ii-iia-2024-general-tamil-ccse2t-reviewed.json","textPages":27,"totalPdfPages":96,"status":"official-scan-editorial-tamil-study-not-verbatim","ungraded":true});
  supplemental.push({"id":"tnpsc-group-ii-iia-2024-general-english-ccse2e-reviewed","exam":"TNPSC Group II / IIA · General English","year":2024,"category":"TNPSC","paperName":"CCSE2E/2024 General English","file":"tnpsc-group-ii-iia-2024-general-english-ccse2e-reviewed.json","textPages":27,"totalPdfPages":96,"status":"official-scan-editorial-study-not-verbatim","ungraded":true});
  supplemental.push({"id":"tnpsc-group-ii-iia-2025-gs-secondary-index-study","exam":"TNPSC Group II / IIA · 2025 GS secondary-index practice","year":2025,"category":"TNPSC","paperName":"2025 · 20 adapted questions (secondary indices, not official numbering)","file":"tnpsc-group-ii-iia-2025-gs-secondary-index-study.json","textPages":0,"totalPdfPages":0,"status":"secondary-transcript-index-editorial-study-unmapped","ungraded":true});
  for(const [id, subject, textPages] of [
   ['tnpsc-group-ii-iia-2025-general-tamil-ccse2-2at-reviewed','General Tamil',40],
   ['tnpsc-group-ii-iia-2025-general-english-ccse2-2ae-reviewed','General English',40],
   ['tnpsc-group-ii-iia-2025-gs-ccse2-2at-reviewed','General Studies and Aptitude',89]
  ]){
   supplemental.push({id,exam:'TNPSC Group II / IIA · '+subject,year:2025,category:'TNPSC',
    file:id+'.json',textPages,totalPdfPages:136,status:specimenStatus,ungraded:true});
  }
  const valid=index.entries.concat(supplemental).filter(e=>e&&typeof e.id==='string'&&/^[a-z0-9-]{6,120}$/.test(e.id)&&
    typeof e.file==='string'&&e.file===e.id+'.json'&&Number.isInteger(e.textPages)&&(e.textPages>0||e.id==='tnpsc-group-ii-iia-2025-gs-secondary-index-study'));
  // These corrections were reviewed against fixed page transcriptions. A new
  // bulk OCR run can split a line differently or move an option to another stem.
  const editorialFiles=new Map();
  const editorialResponse=await fetch('data/quizzes/pyq-reader-drafts/editorial-source-pages/index.json',{cache:'no-store'}).catch(()=>null);
  if(editorialResponse?.ok){
   const shelf=await editorialResponse.json().catch(()=>null);
   for(const entry of shelf?.entries||[])editorialFiles.set(entry.id,entry);
  }
  const files=await Promise.allSettled(valid.map(async entry=>{
   const editorial=editorialFiles.get(entry.id);
   const hasEditorial=!!editorial&&editorial.file===entry.file&&editorial.sourcePdf===entry.sourcePdf;
   const folder=hasEditorial?'editorial-source-pages/':supplementalFolders.get(entry)||'';
   const root='data/quizzes/pyq-reader-drafts/';
   let r=await fetch(root+folder+entry.file,{cache:'no-store'}).catch(()=>null);
   if(!r?.ok&&hasEditorial)r=await fetch(root+entry.file,{cache:'no-store'});
   if(!r?.ok)throw Error('Missing text source '+entry.file);
   const raw=await r.json();
   if(raw.id!==entry.id||raw.draftOnly!==true||raw.grading!=='disabled'||raw.officialFinalKeyMapped!==false)
    throw Error('Unverified source metadata mismatch');
   let recovered=raw;
   if(hasEditorial)try{
    const extra=await fetch('data/quizzes/pyq-reader-drafts/ocr-recovery/'+entry.file,{cache:'no-store'});
    if(extra.ok){const overlay=await extra.json();recovered=window.ClearExamsPYQOcrOverlay?.merge(raw,overlay)||raw}
   }catch{ /* Missing or unreadable OCR is never grounds to suppress the original paper */ }
   const paper=normalize(recovered);
   for(const review of studyReviews)window.ClearExamsPYQVisualRecovery?.apply(paper,review);
   return {entry,paper};
  }));
  const loaded=[];
  for(const file of files){
   if(file.status!=='fulfilled')continue;
   bank.set(file.value.paper.id,file.value.paper);
   published.set(file.value.paper.id,file.value.entry);
   loaded.push(file.value.entry);
  }
  buildPublishedCards(loaded);
  const requested=new URLSearchParams(location.search).get('paper')||'';
  const keep=bank.has(requested)?requested:bank.keys().next().value;
  populateSelect(keep);
  if(keep)setPaper(keep);
  say(loaded.length+' ungraded typewritten paper drafts loaded directly from ClearExams. No file upload is required.');
 }catch(error){
  buildPublishedCards([]);
  say('Published paper text is not available yet. Use the JSON file importer or an existing playable PYQ quiz. '+error.message,true);
 }
}

$('files').addEventListener('change',async e=>{
 let loaded=0,failed=0;
 for(const file of [...e.target.files].slice(0,80)){
  if(file.size>MAX_FILE||!/\.json$/i.test(file.name)){failed++;continue}
  try{const d=normalize(JSON.parse(await file.text()));bank.set(d.id,d);loaded++}
  catch{failed++}
 }
 const currentId=active?.id;
 populateSelect(currentId||bank.keys().next().value);
 if(bank.size){setPaper($('paper').value||bank.keys().next().value)}
 say(loaded+' paper text drafts imported locally. '+failed+' files rejected. No questions were uploaded or graded.',failed>0);
 e.target.value='';
});
$('paper').addEventListener('change',e=>setPaper(e.target.value));
$('filter').addEventListener('change',filterQuestions);
$('search').addEventListener('input',filterQuestions);
$('go').addEventListener('click',()=>{
 const n=Number($('jump').value),i=active?.questions.findIndex(q=>q.number===n);
 if(Number.isInteger(n)&&i>=0){current=i;$('filter').value='all';$('search').value='';filterQuestions()}
 else say('That question number was not detected. Missing numbers are not invented.',true);
});
$('prev').addEventListener('click',()=>move(-1));
$('next').addEventListener('click',()=>move(1));
$('skip').addEventListener('click',()=>{
 if(!active)return;
 const i=active.questions.findIndex((q,index)=>index>current&&!q.complete);
 if(i>=0){$('filter').value='all';$('search').value='';current=i;filterQuestions()}
 else say('No later source-incomplete detected question. You can inspect the unparsed PDF pages.',false);
});
$('sourcePageSelect')?.addEventListener('change',e=>{const page=active?.pages.find(p=>p.pdfPage===Number(e.target.value));$('sourcePage').textContent=page?.text||'No readable source text for this page';});
$('exportQuestions').addEventListener('click',exportQuestionDraft);
$('save').addEventListener('click',exportSession);
$('clear').addEventListener('click',()=>{
 if(!active||!confirm('Clear locally saved responses for this paper?'))return;
 responses={};saveLocal();filterQuestions();
});
loadSiteDrafts();
})();
