/* Restore the existing anonymous Group IV diagnostic metrics on the typed route only. */
(()=>{
'use strict';
const query=new URLSearchParams(location.search);
if(!/\/tnpsc-g4-typed-review\.html$/.test(location.pathname)||query.get('year')!=='2024'||query.get('diagnostic')!=='group4')return;
const KEY='clearexamsGroup4TypedDiagnosticV1',SESSION='clearexamsGroup4TypedDiagnosticBrowserSessionV1';
const DAY=86400000,WEEK=7*DAY,GAP=30*60000;
let memory=null,sessionMemory=null,ready=false;
function read(){try{const s=JSON.parse(localStorage.getItem(KEY)||'null');return s&&typeof s==='object'?s:memory}catch{return memory}}
function save(s){memory=s;try{localStorage.setItem(KEY,JSON.stringify(s))}catch{}}
function session(){
 try{let s=sessionStorage.getItem(SESSION);if(!s){s=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);sessionStorage.setItem(SESSION,s)}return s}
 catch{return sessionMemory||(sessionMemory=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2))}
}
function send(name,params){
 try{
  // Same existing measurement property; initialize only when an existing diagnostic event is due.
  // No new generic page views, click tracking, answer text or browser-session tokens transmitted.
  if(typeof window.gtag!=='function'){
   window.dataLayer=window.dataLayer||[];
   window.gtag=function(){window.dataLayer.push(arguments)};
   const script=document.createElement('script');script.async=true;script.src='https://www.googletagmanager.com/gtag/js?id=G-SS34PK7RL0';
   document.head.appendChild(script);
   window.gtag('js',new Date());window.gtag('config','G-SS34PK7RL0',{send_page_view:false});
  }
  window.gtag('event',name,{exam_name:'TNPSC Group IV',paper_year:2024,question_count:200,diagnostic_format:'typed_text_practice',transport_type:'beacon',...params});
  return true;
 }catch{return false}
}
function active(){const s=read();return !!(s?.last_started_at&&!s.attempt_completed)}
function start(entryPoint){
 if(!ready||active())return;
 const now=Date.now(),old=read()||{},fresh=!old.first_started_at||now-old.first_started_at>WEEK;
 const s=fresh?{}:{...old};
 s.first_started_at=fresh?now:s.first_started_at;s.returned_at=fresh?null:s.returned_at||null;
 s.attempt_number=(Number(s.attempt_number)||0)+1;s.last_started_at=now;s.attempt_completed=false;s.launch_session=session();
 if(fresh)s.first_completed_at=null;
 if(send('g4_diagnostic_start',{entry_point:entryPoint,attempt_number:s.attempt_number}))save(s);
}
function complete(p){
 const s=read();
 if(!ready||!s?.last_started_at||s.attempt_completed||!p.answered)return false;
 if(!send('g4_diagnostic_complete',{answered_count:p.answered,graded_count:p.graded,correct_count:p.correct,score_percent:p.accuracy,auto_submit:false,attempt_number:s.attempt_number}))return false;
 s.attempt_completed=true;
 if(!s.first_completed_at)s.first_completed_at=Date.now();
 save(s);return true;
}
function reset(){
 const s=read();
 if(s){s.last_started_at=null;s.attempt_completed=false;save(s)}
}
function onReady(){
 ready=true;
 const s=read(),now=Date.now();
 if(!s?.first_started_at||s.returned_at||now-s.first_started_at<GAP||now-s.first_started_at>WEEK||s.launch_session===session())return;
 if(send('g4_diagnostic_return_7d',{days_since_first_start:Math.floor((now-s.first_started_at)/DAY),completed_before_return:!!s.first_completed_at})){s.returned_at=now;save(s)}
}
window.ceGroup4TypedDiagnostic={onReady,start,complete,reset,hasActiveAttempt:active};
})();
