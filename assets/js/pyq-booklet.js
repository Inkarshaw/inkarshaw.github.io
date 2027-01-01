(async()=>{
'use strict';
const $=id=>document.getElementById(id);
const params=new URLSearchParams(location.search),id=params.get('paper');
async function json(url){
 const response=await fetch(url,{cache:'no-store'});
 if(!response.ok)throw Error('Unavailable');
 return response.json();
}
try{
 const catalog=await json('data/quizzes/pyq-booklets.json');
 const entry=catalog.entries.find(row=>row.id===id&&row.booklet);
 if(!entry?.questionText){location.replace('pyq-retired-booklet.html?paper='+encodeURIComponent(id||''));return;}
 // Different response sheets for a shift can shuffle both questions and options.
 // Preserve the old storage key and PDF together for earlier ungraded attempts.
 const earlier=false;
 const eligibility=id==='tnusrb-si-2025-tamil-c',pcNotes=id==='tnusrb-pc-2008-gk-study';
 const p=earlier?{id,paper:entry.paper,year:entry.year,total:entry.total,shift:true,pdf:entry.earlierPdf}:entry;
 const shiftSource=url=>/^https:\/\/(?:cdn-images\.prepp\.in\/public\/image|kdcampus\.live\/uploaded\/previous_year_paper)\/[a-zA-Z0-9._%+-]+\.pdf$/i.test(url);
 if(!p||!/^[a-z0-9-]+$/.test(id)||!(/^https:\/\/(?:www\.tnpsc\.gov\.in|www\.upsc\.gov\.in|cdn\.ndaxdefence\.com|striveedgeias\.in|cdn-images\.prepp\.in|assets\.collegedunia\.com|dzcots5lswgyq\.cloudfront\.net|www\.cavalier\.in|lotusarise\.com|upscpreviousyearpapers\.waala\.in)\//.test(p.pdf)||pcNotes&&p.pdf==='https://drive.google.com/file/d/1A9APonZkeYpD8gVhhl7O5g2d7OyJre3A/view?usp=sharing'||id==='tnusrb-si-2010-open-a-typed'&&p.pdf==='https://athiyamanteam.com/wp-content/uploads/2026/11/QP_SI_2010-07-04_Open_SetA_OFFICIAL.pdf'||id==='tnusrb-si-2015-open-a-typed'&&p.pdf==='https://www.educationobserver.com/forum/attachment.php?aid=13769'||id==='tnusrb-si-2020-open-c-typed'&&p.pdf==='https://athiyamanteam.com/wp-content/uploads/2026/11/QP_SI_2019_Taluk-AR-TSP_OFFICIAL.pdf'||id==='tnusrb-si-2022-open-a-typed'&&p.pdf==='https://athiyamanteam.com/wp-content/uploads/2026/11/QPKEY_SI_2022_Main-Open_OFFICIAL.pdf'||id==='tnusrb-si-2022-dept-police-a-typed'&&p.pdf==='https://athiyamanteam.com/wp-content/uploads/2026/11/QPKEY_SI_2022_Main-Dept_OFFICIAL.pdf'||id==='tnusrb-si-2023-dept-fire-a-typed'&&p.pdf==='https://athiyamanteam.com/wp-content/uploads/2026/11/QP_SI_2023_Main-Dept-Fire_OFFICIAL.pdf'||id==='tnusrb-si-2023-dept-police-a-typed'&&p.pdf==='https://athiyamanteam.com/wp-content/uploads/2026/11/QP_SI_2023_Main-Dept-Police_OFFICIAL.pdf'||id==='tnusrb-si-2023-tamil-a-typed'&&p.pdf==='https://drive.google.com/file/d/1yCdxKo-cob8hGQoKt_7EmkDuE8p-k0NX/view?usp=sharing'||id==='tnusrb-si-2022-tamil-a-typed'&&p.pdf==='https://www.freshersnow.com/wp-content/uploads/2025/04/TNUSRB-SI-Exam-Tamil-Eligibility-Test-Questions-Paper-2022.pdf'||id==='2011-csat-typed'&&p.pdf==='https://www.profera.in/pyq/papers/upsc-prelims-2011-csat-question-paper.pdf'||id==='2012-csat-typed'&&p.pdf==='https://www.profera.in/pyq/papers/upsc-prelims-2012-csat-question-paper.pdf'||id==='2013-csat-typed'&&p.pdf==='https://www.profera.in/pyq/papers/upsc-prelims-2013-csat-question-paper.pdf'||id==='2014-csat-typed'&&p.pdf==='https://www.profera.in/pyq/papers/upsc-prelims-2014-csat-question-paper.pdf'||id==='2015-csat-typed'&&p.pdf==='https://www.profera.in/pyq/papers/upsc-prelims-2015-csat-question-paper.pdf'||p.shift&&shiftSource(p.pdf))||p.file&&!/^(?:upsc|tnpsc|tnusrb)-[a-z0-9-]+\.json$/.test(p.file))throw Error('Unknown paper');
 const n=p.total,letters=p.choices==='ABCDE'?'ABCDE':'ABCD',store='ceBookletV1:'+id+(p.edition?':'+p.edition:'');
 if(p.key&&(!/^[ABCDX]+$/.test(p.key)||p.key.length!==n||p.key.replaceAll('X','').length!==p.scorable))throw Error('Invalid key');
 const printed=i=>p.availableNumbers?p.availableNumbers[i]:p.sections?'Part '+(Math.floor(i/25)+1)+' · Q'+(1+i%25):i+1+(p.offset||0);
 const fresh=()=>({answers:Array(n).fill(null),marked:Array(n).fill(false),index:0,page:0,finished:false,deadline:null});
 let s=fresh(),restored=false;
 try{
  const old=JSON.parse(localStorage.getItem(store));
  if(old&&Array.isArray(old.answers)&&old.answers.length===n&&old.answers.every(a=>a===null||(p.written?typeof a==='string':(typeof a==='string'&&a.length===1&&letters.includes(a))))&&
    Array.isArray(old.marked)&&old.marked.length===n&&Number.isInteger(old.index)&&old.index>=0&&old.index<n){s=old;restored=old.answers.some(Boolean)}
  else if(old&&Array.isArray(p.previousAvailableNumbers)&&Array.isArray(old.answers)&&Array.isArray(old.marked)&&old.answers.length===p.previousAvailableNumbers.length&&old.marked.length===old.answers.length){
   p.previousAvailableNumbers.forEach((number,j)=>{const i=p.availableNumbers.indexOf(number);if(i>=0){s.answers[i]=letters.includes(old.answers[j])&&typeof old.answers[j]==='string'&&old.answers[j].length===1?old.answers[j]:null;s.marked[i]=Boolean(old.marked[j]);}});
   const i=p.availableNumbers.indexOf(p.previousAvailableNumbers[old.index]);if(i>=0)s.index=i;
   restored=s.answers.some(Boolean);
  }
 }catch{}
 function save(){
  try{localStorage.setItem(store,JSON.stringify(s));$('save').textContent='Saved in this browser.';$('warning').hidden=true}
  catch{$('warning').hidden=false;$('save').textContent=''}
 }
 $('title').textContent=p.paper+' · '+p.year+(p.series?' · Series '+p.series:'');
 document.title=$('title').textContent+' | ClearExams';
 const scoreLabel=pcNotes?'editorially graded':id==='tnpsc-g4-2025-english'?'practice graded (mapped final key)':p.keyKind==='commission'?'graded with the official final key':id==='tnusrb-si-2015-open-a-typed'?'practice graded':'provisionally graded';
 $('info').textContent=p.partial?n+' of '+p.fullCount+' questions · '+(p.key?p.scorable+' '+scoreLabel+' · '+(n-p.scorable)+' excluded · '+(p.fullCount-n)+' unavailable':'Ungraded.'):
  n+' questions · '+(p.key?p.scorable+' '+scoreLabel+(n>p.scorable?' · '+(n-p.scorable)+' excluded':''):'Ungraded practice. No matching key verified.');
 if((p.key||p.partial)&&p.keyNote)$('info').textContent+=' '+p.keyNote;
 if(eligibility||pcNotes){
  $('question').lang='ta';
  $('pdf').textContent=pcNotes?'GK notes with answers ↗':'Incomplete source scan ↗';
  if(eligibility){
   const check=document.createElement('a');
   check.href='tnusrb-si-2025-tamil-check.html';
   check.textContent='Check all 100 responses with your booklet (A–D)';
   $('info').append(' ',check);
  }
 }
 if(restored&&p.keyRevision)$('info').textContent+=' '+p.keyRevision;
 if(false&&entry.earlierPdf){
  const link=document.createElement('a');
  link.href='pyq-booklet.html?paper='+id+(earlier?'':'&edition=earlier');
  link.textContent=earlier?'Open scored practice':'Open earlier ungraded attempt';
  $('info').append(' · Source edition changed; earlier answers are saved separately. ',link);
 }
 $('choices').style.gridTemplateColumns='repeat('+letters.length+',1fr)';
 if(p.written){
  $('info').textContent=n+' written questions · Include all subparts in the same answer. Self-review only.';
  $('instructions').textContent='Follow the word limits printed on the paper.';
  $('writing').hidden=false;$('choices').style.display='none';
  $('answer').oninput=()=>{s.answers[s.index]=$('answer').value.trim()?$('answer').value:null;update(true)};
 }
 $('export').onclick=()=>{
  const text=s.answers.map((answer,i)=>'Question '+printed(i)+(s.marked[i]?' (marked)':'')+'\n'+(answer||'Blank')+(p.key&&s.finished?'\nKey: '+(accepted(i)==='X'?'Excluded':accepted(i)):'')).join('\n\n');
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([$('title').textContent+'\n\n'+text],{type:'text/plain;charset=utf-8'}));
  link.download=id+'-responses.txt';link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),10000);
 };
 const reference=typeof p.officialPaperUrl==='string'&&/^https:\/\/www\.upsc\.gov\.in\//.test(p.officialPaperUrl)?p.officialPaperUrl:p.pdf;
 $('pdf').href=reference;
 if(id==='tnusrb-si-2015-open-a-typed'){$('pdf').textContent='Marked source booklet (answers shown) ↗';$('key').textContent='Secondary answer table ↗';}
 // Reveal answer controls only after valid individual questions have loaded.
 const accepted=i=>p.alternatives?.[i+1]||p.key?.[i]||'X';
 function outcome(i){
  if(!p.key)return s.answers[i]?'done':'blank';
  if(accepted(i)==='X')return 'ungraded';
  return !s.answers[i]?'blank':accepted(i).includes(s.answers[i])?'right':'wrong';
 }
 // The index uses one-based answer slots and original PDF page numbers.
 const starts=Object.entries(p.pageStarts||{}).map(([q,page])=>[Number(q),page]);
 const pageOf=i=>starts.reduce((prev,[q,page])=>q<=i+1?page:prev,1);
 let current=pageOf(s.index),mode=p.questionText?'typed':'scan',scans,readings,questions,figures;
 let comparison=null;
 let active='',loading=true;
 const bilingual=['tnusrb-si-2010-open-a-typed','tnusrb-si-2015-open-a-typed','tnusrb-si-2020-open-c-typed'].includes(id);
 const lang=()=>bilingual&&['ta','both'].includes(s.language)?s.language:'en';
 if(bilingual){
  $('bookletLanguage').hidden=false;$('studyLanguage').value=lang();
  $('studyLanguage').onchange=()=>{s.language=$('studyLanguage').value;save();active='';renderPage()};
 }
 function localized(original,translation){
  if(!translation||translation===original||lang()==='en')return original;
  return lang()==='ta'?translation:original+'\n\n'+translation;
 }

 const pageList=()=>Object.keys(mode==='text'?readings||{}:scans||{}).map(Number);
 function renderPage(){
  const typed=mode==='typed',text=mode==='text',scan=mode==='scan',list=pageList(),pos=list.indexOf(current);
  $('pdf').href=reference+'#page='+current;
  $('frame').hidden=mode!=='pdf';$('text').hidden=!text;
  $('scan').hidden=!scan||!scans;$('question').hidden=!typed||!questions;
  $('pages').hidden=typed||mode==='pdf'||!list.length;
  $('zoom').hidden=!scan;
  $('view').hidden=!scans||!(questions||readings);
  $('view').textContent=typed||text?'Show source page':questions?'Show question':'Read extracted text';
  $('page').value=String(current);
  $('back').disabled=pos<=0;$('forward').disabled=pos<0||pos>=list.length-1;
  const last=pageOf(s.index)===current?p.endPages?.[s.index+1]||current:current;
  const token=mode+'-'+(typed?s.index:current+'-'+last);
  if(active===token)return;
  if(typed&&questions){
   $('help').textContent=p.keyKind==='editorial'?'Typed practice wording · source reference available.':'Practice wording · Check source for exact wording.';
   const q=questions[s.index],title=document.createElement('p');
   if(bilingual)$('help').textContent='Practice text · Tamil study translations; original language exercises are retained. See source for exact wording.';
   if(pcNotes)$('help').textContent='பயிற்சி வினா · புதிய விடைத் தேர்வுகள்';
   if(eligibility)$('help').textContent='தமிழ் மொழித் தகுதித் தேர்வு · தழுவிய பயிற்சி வினாக்கள்';
   title.textContent=printed(s.index)+'. '+localized(q.text,q.tamilText);
   $('question').replaceChildren(title);
   if(['tnusrb-si-2010-open-a-typed','tnusrb-si-2015-open-a-typed','tnusrb-si-2020-open-c-typed','tnusrb-si-2022-open-a-typed','tnusrb-si-2022-dept-police-a-typed','tnusrb-si-2023-dept-fire-a-typed','tnusrb-si-2023-dept-police-a-typed','2018-csat-typed','2015-csat-typed','2014-csat-typed','2013-csat-typed','2012-csat-typed','2011-csat-typed'].includes(p.id)&&q.visualIds){
    for(const visualId of q.visualIds){
     const f=figures[visualId],img=document.createElement('img');
     img.src='data:image/webp;base64,'+f.webp;img.alt=f.alt;
     img.style.display='block';img.style.maxWidth='100%';img.style.height='auto';img.style.margin='10px auto';$('question').append(img);
    }
   }
   for(const letter of letters){
    const b=document.createElement('button');
    b.textContent=letter+'. '+localized(q.options[letter],q.tamilOptions?.[letter]);b.value=letter;b.disabled=!!s.finished;
    b.setAttribute('aria-pressed',String(letter===s.answers[s.index]));b.onclick=()=>choose(letter);
    $('question').append(b);
   }
   $('question').scrollTop=0;
  }else if(scan&&scans){
   $('help').textContent=(p.shiftPages?'Practice pages from '+(p.pdf.startsWith('https://kdcampus.live/')?'KD Campus':'Prepp')+'. ':questions?'This source shows answer ticks. ':'')+'The page follows your question. Use the arrows to check a passage or diagram.';
   $('scan').replaceChildren();
   for(let pg=current;pg<=last;pg++){
    const img=new Image();img.alt='Question paper · PDF page '+pg;
    img.onerror=()=>{$('help').textContent='This page could not load. Open the original PDF above.'};
    img.src='data:image/webp;base64,'+scans[pg];$('scan').append(img);
   }
   $('scan').scrollTo(0,0);
  }else if(text&&readings){
   $('help').textContent=(scans?'':'Scan unavailable. ')+'Extracted text may contain errors. Check columns, symbols and figures on the original paper.';
   $('text').textContent=Array.from({length:last-current+1},(_,i)=>readings[current+i]||'See the PDF for this page.').join('\n\n');
   $('text').scrollTop=0;
  }else if(mode==='pdf'){
   $('help').textContent='Open the PDF separately if the viewer is blank.'+(p.shift?' Answers may be visible. Use A–D for options 1–4 in printed order.':'');
   $('frame').src=$('pdf').href;
  }else{
   $('help').textContent=loading?'Loading question pages…':'Open the original paper above.';
   return;
  }
  active=token;
 }
 function selectMode(next){
  mode=next;current=pageOf(s.index);
  $('page').replaceChildren(...pageList().map(pg=>new Option('Page '+pg,pg)));
  renderPage();
 }
 function syncPage(){current=pageOf(s.index);renderPage()}
 function turn(pg){if(pageList().includes(pg)){current=pg;renderPage()}}
 $('back').onclick=()=>turn(pageList()[pageList().indexOf(current)-1]);
 $('forward').onclick=()=>turn(pageList()[pageList().indexOf(current)+1]);
 $('page').onchange=()=>turn(Number($('page').value));
 $('zoom').onclick=()=>{
  const on=$('scan').classList.toggle('large');
  $('zoom').textContent=on?'Fit':'Zoom';$('zoom').setAttribute('aria-pressed',String(on));
 };
 $('view').hidden=true;
 if(!p.file&&!p.shiftPages&&!p.questionText)selectMode('pdf');
 else{
  $('instructions').textContent=p.shiftPages?'Use A, B, C and D for the four options in order. '+(p.sections?'Each part restarts at Q1. ':'')+'The original PDF may show answers.':letters.length===5?'E means “Answer not known”.':p.written?'Follow the printed word limits.':'Choose the option for the printed question number.';
  const loadScans=async()=>{
   const pack=await json('assets/pyq-pages/'+id+'.json');
   if(pack.id!==id||pack.source!==p.pdf||!starts.length||starts.some(([,pg])=>!pack.pages[pg])||Object.values(p.endPages||{}).some(pg=>!pack.pages[pg]))throw Error('Scan mismatch');
   scans=pack.pages;
  };
  const loadText=async()=>{
   if(p.questionText){
    const data=await json('data/quizzes/'+id+'.json');
    if(data.id!==id||data.sourcePdf!==p.pdf||data.questions?.length!==n||!data.questions.every((q,i)=>q.number===(eligibility?printed(i):i+1)&&q.text&&[...letters].every(c=>q.options?.[c])))throw Error('Questions mismatch');
    if(['tnusrb-si-2010-open-a-typed','tnusrb-si-2015-open-a-typed','tnusrb-si-2020-open-c-typed','tnusrb-si-2022-open-a-typed','tnusrb-si-2022-dept-police-a-typed','tnusrb-si-2023-dept-fire-a-typed','tnusrb-si-2023-dept-police-a-typed','2018-csat-typed','2015-csat-typed','2014-csat-typed','2013-csat-typed','2012-csat-typed','2011-csat-typed'].includes(id)){
     const expectedVisuals=id==='tnusrb-si-2010-open-a-typed'?{106:['q106']}:id==='tnusrb-si-2015-open-a-typed'?{99:['production'],100:['production'],101:['production'],102:['production'],103:['production'],104:['production'],109:['q109'],119:['q119'],120:['q120'],129:['q129']}:id==='tnusrb-si-2020-open-c-typed'?{84:['q84'],89:['q89'],95:['q95'],96:['q96'],103:['q103']}:id==='tnusrb-si-2022-open-a-typed'?{102:['q102'],103:['pop'],104:['pop'],108:['budget'],109:['budget'],110:['budget'],121:['q121'],123:['q123'],125:['q125'],126:['q126'],127:['q127']}:id==='tnusrb-si-2022-dept-police-a-typed'?{51:['graph'],52:['graph'],58:['q58'],77:['q77'],86:['q86'],88:['q88'],89:['q89']}:['tnusrb-si-2023-dept-fire-a-typed','tnusrb-si-2023-dept-police-a-typed'].includes(id)?{60:['q60'],82:['q82']}:id==='2011-csat-typed'?{"12":["q12"],"13":["q13"],"14":["town-a","town-b"],"15":["town-a","town-b"],"16":["q16"],"23":["q23"],"25":["q25"],"26":["q26"],"31":["bacteria"],"32":["bacteria"],"33":["bacteria"],"36":["q36"],"37":["q37"],"38":["q38"]}:id==='2012-csat-typed'?{"45":["q45","q45-options"],"47":["q47"],"48":["q48"],"49":["q49"],"50":["q50","q50-options"]}:id==='2013-csat-typed'?{"44":["q44","q44-options"],"45":["q45","q45-options"],"46":["q46","q46-options"],"47":["q47"],"50":["q50"],"51":["q51","q51-target"],"52":["prof-bars","prof-pie"],"53":["prof-bars","prof-pie"],"54":["prof-bars","prof-pie"],"55":["prof-bars","prof-pie"],"56":["prof-bars","prof-pie"],"57":["q57","q57-options"]}:id==='2014-csat-typed'?{"34":["graph"],"35":["graph"],"36":["graph"],"37":["graph"],"39":["q39","q39-options"],"40":["q40","q40-options"],"43":["q43","q43-options"],"44":["q44"],"45":["q45","q45-options"]}:id==='2015-csat-typed'?{"11":["q11","q11-options"],"14":["q14","q14-options"],"52":["q52"],"58":["q58"],"59":["q59"]}:{"1":["q1"],"5":["q5"],"11":["q11"],"12":["q11"],"13":["q11"],"14":["q14"],"15":["q14"],"16":["q14"],"61":["q61"],"62":["q62"],"63":["q63"],"64":["q63"],"65":["q65"],"66":["q66","q66-options"],"67":["q67"],"70":["q70","q70-options"],"71":["q71"],"73":["q73"],"76":["q76"]};
     if(!data.figures||!data.questions.every(q=>JSON.stringify(q.visualIds||[])===JSON.stringify(expectedVisuals[q.number]||[])))throw Error('Original figures mismatch');
     for(const q of data.questions)for(const v of q.visualIds||[]){
      const f=data.figures[v];
      if(!f||f.page!==(id==='tnusrb-si-2015-open-a-typed'&&v==='production'?10:id==='2014-csat-typed'&&v==='graph'?22:id==='2013-csat-typed'&&['prof-bars','prof-pie'].includes(v)?30:q.sourcePdfPage)||typeof f.alt!=='string'||!f.alt.trim()||typeof f.webp!=='string'||f.webp.length>150000||!/^UklGR[A-Za-z0-9+/=]+$/.test(f.webp))throw Error('Original figure missing');
     }
     figures=data.figures;
    }
    if(id==='tnpsc-g4-2025-english'&&(!p.keyAudit||p.keyAudit.matchedPositions!==200||p.scorable!==195||p.choices!=='ABCDE'||p.durationMinutes!==180||p.marksPerQuestion!==1.5||p.negativeMarksPerWrong!==0||!data.questions.every((q,i)=>q.sourcePdfPage===pageOf(i))))throw Error('English paper audit mismatch');
    if(bilingual&&!data.questions.every((q,i)=>q.scoreEligible===(p.key[i]!=='X')&&q.answer===(p.key[i]==='X'?null:p.key[i])&&JSON.stringify(q.acceptedAnswers)==JSON.stringify(p.key[i]==='X'?[]:[...(p.alternatives?.[i+1]||p.key[i])])&&(!q.tamilText||[...letters].every(c=>typeof q.tamilOptions?.[c]==='string'&&q.tamilOptions[c].trim()))))throw Error('Question key or translation mismatch');
    if(eligibility||pcNotes){
     const seriesKey=data.keys?.C;
     if(!p.partial||p.scorable!==n||n!==(eligibility?70:50)||p.fullCount!==(eligibility?100:80)||
        (eligibility&&(!/^[ABCD]{100}$/.test(seriesKey)||p.availableNumbers?.length!==n))||
        !data.questions.every((q,i)=>q.number>=1&&q.number<=p.fullCount&&(!i||q.number>data.questions[i-1].number)&&
          q.sourcePdfPage===pageOf(i)&&q.scoreEligible===true&&q.answer===p.key[i]&&q.explanation?.trim()&&
          (!eligibility||q.answer===seriesKey[q.number-1])&&new Set([...letters].map(c=>q.options[c].trim())).size===4))
      throw Error('Study key mismatch');
    }
    if(p.exam==='TNUSRB'&&typeof window!=='undefined')comparison=window.tnusrbResults?.prepare(data);
    questions=data.questions;
   }else{
    const d=await json('data/quizzes/pyq-reader-drafts/'+p.file);
    if(d.sourcePdf!==p.pdf||!d.pages?.length)throw Error('Text mismatch');
    readings=Object.fromEntries(d.pages.map(pg=>[pg.pdfPage,pg.text]));
   }
  };
  renderPage();
  await loadText();
  if(!questions)throw Error('Typed questions unavailable');
  loading=false;selectMode('typed');$('app').hidden=false;$('choices').hidden=true;
 }
 const nums=Array.from({length:n},(_,i)=>{
  const b=document.createElement('button');b.onclick=()=>move(i);$('numbers').append(b);return b;
 });
 for(const letter of letters){
  const b=document.createElement('button');b.textContent=letter;
  b.onclick=()=>choose(letter);
  $('choices').append(b);
 }
 function choose(letter){if(!s.finished){s.answers[s.index]=letter;update()}}
 function move(i){
  if(i<0||i>=n)return;
  s.index=i;syncPage();update();
  if(matchMedia('(max-width:780px)').matches&&$('help').getBoundingClientRect().top<0)$('help').scrollIntoView({block:'start'});
 }
 function update(typing=false){
  const i=s.index,done=s.finished;
  if(p.written){
   if(!typing)$('answer').value=s.answers[i]||'';
   $('answer').readOnly=done;
   $('words').textContent=($('answer').value.match(/\S+/g)||[]).length+' words';
  }
  $('status').textContent=s.answers.filter(Boolean).length+' / '+n+' answered';
  $('number').textContent='Question '+printed(i);
  $('prev').disabled=i===0;$('next').disabled=i===n-1;
  $('flag').textContent=s.marked[i]?'Unmark':'Mark';
  $('clear').disabled=!s.answers[i];
  for(const name of ['clear','flag','finish'])$(name).hidden=done;
  for(const name of ['reset','feedback','summary'])$(name).hidden=!done;
  [...$('choices').children].forEach(b=>{b.disabled=done;b.setAttribute('aria-pressed',String(b.textContent===s.answers[i]))});
  for(const b of $('question').querySelectorAll('button')){
   b.disabled=done;b.setAttribute('aria-pressed',String(b.value===s.answers[i]));
  }
  nums.forEach((b,j)=>{
   const state=done?outcome(j):s.answers[j]?'done':'blank';
   b.textContent=(p.availableNumbers?.[j]??(j+1+(p.offset||0)))+(state==='right'?' ✓':state==='wrong'?' ✗':'');
   b.className=state+(s.marked[j]?' flag':'');
   b.setAttribute('aria-label','Question '+printed(j)+', '+state+(s.marked[j]?', marked':''));
   b.setAttribute('aria-current',String(i===j));
  });
  if(done){
   const count=state=>nums.filter((b,j)=>outcome(j)===state).length;
   const penaltyWrong=p.id==='2011-csat-typed'?nums.filter((b,j)=>j<72&&outcome(j)==='wrong').length:p.id==='2012-csat-typed'?nums.filter((b,j)=>j<73&&outcome(j)==='wrong').length:p.id==='2013-csat-typed'?nums.filter((b,j)=>j<74&&outcome(j)==='wrong').length:count('wrong');
   $('legend').textContent='Select a number to review your response.';
   $('summary').textContent=p.key?'Practice result · '+count('right')+' correct of '+p.scorable+' graded · '+count('wrong')+' wrong · '+count('blank')+' blank · '+count('ungraded')+' excluded.'+(p.partial?' Partial practice only · '+(p.fullCount-n)+' questions unavailable.':['tnusrb-si-2022-tamil-a-typed','tnusrb-si-2023-tamil-a-typed'].includes(p.id)?' Tamil eligibility practice: '+count('right')+' / 100 marks · '+(count('right')>=40?'40-mark benchmark met.':'40-mark benchmark not met.')+' No negative marking; not main examination merit.':['tnusrb-si-2010-open-a-typed','tnusrb-si-2015-open-a-typed','tnusrb-si-2020-open-c-typed','tnusrb-si-2022-open-a-typed','tnusrb-si-2022-dept-police-a-typed','tnusrb-si-2023-dept-fire-a-typed','tnusrb-si-2023-dept-police-a-typed'].includes(p.id)?' Practice marks: '+(count('right')*0.5).toFixed(1)+' / '+(p.scorable*0.5).toFixed(1)+' (0.5 correct, no deduction; no official pass determination).':p.id==='tnpsc-g4-2025-english'?' Indicative practice marks: '+(count('right')*1.5).toFixed(1)+' / '+(p.scorable*1.5).toFixed(1)+' (1.5 correct, no practice deduction; five ALL items excluded, not official OMR marks).':p.marksPerQuestion&&p.negativeMarksPerWrong?' Practice marks: '+(count('right')*p.marksPerQuestion-penaltyWrong*p.negativeMarksPerWrong).toFixed(2)+' / '+(p.scorable*p.marksPerQuestion)+(p.id==='2011-csat-typed'?' (+2.5 correct; −⅓ mark value per wrong answer Q1–72; Q73–80 no penalty).':p.id==='2012-csat-typed'?' (+2.5 correct; −⅓ mark value per wrong answer Q1–73; Q74–80 no penalty).':p.id==='2013-csat-typed'?' (+2.5 correct; −⅓ mark value per wrong answer Q1–74; Q75–80 no penalty).':' (+2.5 correct, −⅓ mark value per wrong answer).'):p.paper.startsWith('CAPF (AC)')?' Practice marks: '+(count('right')*2-count('wrong')*2/3).toFixed(2)+' / '+(p.scorable*2)+' (+2 correct, −2/3 wrong; excluded items carry no marks, no official scaling).':p.paper.startsWith('CDS ')&&p.paper.endsWith('General Knowledge')?' Practice marks: '+(count('right')*100/120-count('wrong')*100/360).toFixed(2)+' / '+(p.scorable*100/120).toFixed(2)+' (+5/6 correct, −5/18 wrong; excluded items carry no marks, no official scaling).':' No negative marking applied.')+(p.keyNote?' '+p.keyNote:''):p.written?'Written responses saved for self-review.':'Responses available for review. No score available.';
   $('feedback').hidden=Boolean(p.written);
   if(!p.written)$('feedback').textContent='Your answer: '+(s.answers[i]||'blank')+' · '+(accepted(i)==='X'?'Ungraded':(p.id==='tnusrb-si-2015-open-a-typed'?'Practice key: ':'Key: ')+accepted(i).split('').join(' or '));
   if((p.id==='tnpsc-g4-2025-english'||['tnusrb-si-2010-open-a-typed','tnusrb-si-2015-open-a-typed','tnusrb-si-2020-open-c-typed','tnusrb-si-2022-open-a-typed','tnusrb-si-2022-dept-police-a-typed','tnusrb-si-2023-dept-fire-a-typed','tnusrb-si-2023-dept-police-a-typed'].includes(p.id)||p.id==='2017-csat-typed'&&[33,76].includes(i+1)||p.id==='2016-csat-typed'&&i+1===4||p.id==='2015-csat-typed'&&i+1===51||p.id==='2014-csat-typed'&&i+1>=70&&i+1<=75||p.id==='2013-csat-typed'&&i+1>=75||p.id==='2011-csat-typed'&&i+1>=73||p.id==='2012-csat-typed'&&i+1>=74)&&typeof questions?.[i]?.reviewNote==='string')$('feedback').textContent+=' · Source caution: '+questions[i].reviewNote;
   if(eligibility||pcNotes){
    if(eligibility){
     const q=questions[i],panel=document.createElement('details');
     panel.lang='ta';
     const label=document.createElement('summary');
     const page=q.number<=30?q.sourcePdfPage+1:q.number<=73?q.sourcePdfPage+3:q.number<=95?14:15;
     label.textContent='தொகுப்பு C · வினா '+q.number+' · அச்சுப் பக்கம் '+page+' · '+(q.bookletStem?'வினாத்தாள் வாசகம் (படத்திலிருந்து படியெடுத்தது)':'மூலக் குறிப்பு');
     label.style.cursor='pointer';
     const note=document.createElement('p');
     note.style.whiteSpace='pre-line';
     note.textContent=q.bookletStem|| (q.number===15?
      'படம் தெளிவாக இல்லாததால் மற்றொரு பதிவுடன் ஒப்பிட்டுத் தயாரிக்கப்பட்ட பயிற்சி வினா.':
      'படத்தில் முழு வாசகத்தையும் உறுதிப்படுத்த முடியவில்லை. மேலே உள்ள வினா பயிற்சிக்காக மாற்றி எழுதப்பட்டது.');
     panel.append(label,note);
     $('feedback').append(panel);
    }
    const detail=document.createElement('p');
    detail.lang='ta';
    detail.textContent=questions[i].explanation;
    $('feedback').append(detail);
    for(const option of $('question').querySelectorAll('button')){
     option.classList.toggle('key-match',option.value===accepted(i));
    }
   }
   if(p.editorialAnswers?.[i+1])$('feedback').textContent+=' · ClearExams editorial answer. '+p.editorialAnswers[i+1];
   if(p.key&&(/^https:\/\/(?:www\.upsc\.gov\.in|www\.tnpsc\.gov\.in|docs\.aglasem\.com|baalnoiacademy\.com|www\.defenceguru\.co\.in|ssbcrackexams\.com|cdn-images\.prepp\.in|www\.ungist\.com|assets\.collegedunia\.com|iasexamportal\.com|ssbkargil\.com|www\.studocu\.com|www\.cavalier\.in|ranklao\.com)\//.test(p.source)||p.id==='tnusrb-si-2010-open-a-typed'&&p.source==='https://www.scribd.com/doc/35964571/Opensi-New-230710'||p.id==='tnusrb-si-2015-open-a-typed'&&p.source==='https://www.scribd.com/document/564036870/TNUSRB-SI-2015'||p.id==='tnusrb-si-2020-open-c-typed'&&p.source==='https://athiyamanteam.com/wp-content/uploads/2026/11/KEY-FINAL_SI_2019_Open_OFFICIAL.pdf'||p.id==='tnusrb-si-2022-open-a-typed'&&p.source==='https://athiyamanteam.com/wp-content/uploads/2026/11/QPKEY_SI_2022_Main-Open_OFFICIAL.pdf#page=31'||p.id==='tnusrb-si-2022-dept-police-a-typed'&&p.source==='https://athiyamanteam.com/wp-content/uploads/2026/11/QPKEY_SI_2022_Main-Dept_OFFICIAL.pdf#page=39'||p.id==='tnusrb-si-2023-dept-fire-a-typed'&&p.source==='https://athiyamanteam.com/wp-content/uploads/2026/11/QP_SI_2023_Main-Dept-Fire_OFFICIAL.pdf#page=49'||p.id==='tnusrb-si-2023-dept-police-a-typed'&&p.source==='https://athiyamanteam.com/wp-content/uploads/2026/11/QP_SI_2023_Main-Dept-Police_OFFICIAL.pdf#page=49'||p.id==='tnusrb-si-2023-tamil-a-typed'&&p.source==='https://drive.google.com/file/d/1yCdxKo-cob8hGQoKt_7EmkDuE8p-k0NX/view?usp=sharing#page=16'||p.shift&&shiftSource(p.source)||p.id==='2011-csat-typed'&&p.source==='https://lh3.googleusercontent.com/-Tl6ijx0r98s/UFREgjUsF5I/AAAAAAAAAMY/tF1LdwAunVY/s0/CSAT%2525202011%252520Official%252520UPSC%252520Answerkey1.gif'||p.id==='2012-csat-typed'&&p.source==='https://www.insightsonindia.com/wp-content/uploads/2013/05/csp2012_p2_ans_keys.pdf'||p.id==='2018-csat-typed'&&p.source==='https://www.profera.in/pyq/papers/upsc-prelims-2018-csat-answer-key.pdf'||p.id==='2020-csat-typed'&&p.source==='https://forumias.com/blog/wp-content/uploads/2021/11/upsc-prelims-2020-answer-key-CSAT.pdf')){$('key').href=p.source;$('key').hidden=false}
  }
  if(done&&comparison)window.tnusrbResults.display($('historicalKey'),comparison,s.answers);
  if((eligibility||pcNotes)&&done){
   $('timerToggle').disabled=true;
   $('summary').textContent='Practice score '+nums.filter((_,j)=>outcome(j)==='right').length+' / '+n+
    ' · '+nums.filter((_,j)=>outcome(j)==='wrong').length+' wrong · '+s.answers.filter(a=>!a).length+' blank. '+
    (eligibility?'Partial paper. No eligibility decision.':'GK only. Editorial choices and scoring.');
  }
  save();
 }
 $('prev').onclick=()=>move(s.index-1);$('next').onclick=()=>move(s.index+1);
 $('flag').onclick=()=>{s.marked[s.index]=!s.marked[s.index];update()};
 $('clear').onclick=()=>{s.answers[s.index]=null;update()};
 $('finish').onclick=()=>{
  if(confirm('Finish with '+s.answers.filter(a=>!a).length+' blank and '+s.marked.filter(Boolean).length+' marked for review?')){
   s.finished=true;update();$('summary').scrollIntoView({block:'center'});
  }
 };
 $('reset').onclick=()=>{if(confirm('Erase this attempt and start again?')){s=fresh();save();location.reload()}};
 update();
 if(Number.isFinite(p.durationMinutes)&&p.durationMinutes>0){
  const timer=$('timerPanel'),toggle=$('timerToggle'),clock=$('clock');timer.hidden=false;
  const duration=p.durationMinutes*60000;
  const validDeadline=()=>Number.isFinite(s.deadline);
  const tick=()=>{if((eligibility||pcNotes)&&s.finished){toggle.disabled=true;toggle.textContent='Completed';clock.textContent='';return}const left=validDeadline()?Math.max(0,s.deadline-Date.now()):duration;const sec=Math.ceil(left/1000);clock.textContent=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');toggle.textContent=validDeadline()?'Timed attempt started':'Start timer';toggle.disabled=s.finished||validDeadline();if(validDeadline()&&left===0&&!s.finished){s.finished=true;update();}};
  toggle.onclick=()=>{if(!validDeadline()&&!s.finished){s.deadline=Date.now()+duration;save();tick();}};
  tick();setInterval(tick,1000);
 }
}catch{
 $('app').hidden=true;$('title').textContent='Paper unavailable';
 $('info').textContent='Refresh to retry or choose a paper from the PYQ library.';
}
})();
