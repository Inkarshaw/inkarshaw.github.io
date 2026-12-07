(()=>{
'use strict';
const $=id=>document.getElementById(id),letters=['A','B','C','D'];
const storageKey='clearexams-g4-2014-gs-scored-v1';
let bank,index=0,answers={};
function validate(d){
 if(d?.schemaVersion!==1||d.id!=='tnpsc-group-iv-2014-general-studies-provisional'||
 d.booklet!=='JSTT3 · A series'||d.gradeStatus!=='provisional-source-reviewed-final-key'||d.totalSourcePositions!==100||
 d.sourcePdf!=='https://maruthusaroeducationacademy.weebly.com/uploads/1/2/4/9/124995440/21_12_2014_general_studies_www.tnpscguru.in.pdf'||
 d.officialFinalKeyUrl!=='https://tnpsc.gov.in/Document/Answerkeyfinalresult/21_12_2014_g4_2015_fin_anskeys.pdf'||
 !Array.isArray(d.questions)||d.questions.length!==58)throw Error('Scoring data failed its source check');
 const seen=new Set();
 for(const q of d.questions){
  if(!Number.isInteger(q.number)||q.number<101||q.number>200||seen.has(q.number)||
   !Number.isInteger(q.sourcePdfPage)||q.sourcePdfPage<1||q.sourcePdfPage>96||
   typeof q.text!=='string'||!q.text.trim()||!letters.includes(q.answer)||
   !q.options||letters.some(k=>typeof q.options[k]!=='string'||!q.options[k].trim()))throw Error('Invalid scored item');
  seen.add(q.number);
 }
 return d;
}
function save(){try{localStorage.setItem(storageKey,JSON.stringify(answers))}catch{}}
function read(){try{const d=JSON.parse(localStorage.getItem(storageKey)||'{}');if(d&&typeof d==='object'&&!Array.isArray(d))answers=d}catch{answers={}}}
function el(tag,content){const x=document.createElement(tag);x.textContent=content;return x}
function render(){
 const q=bank.questions[index];$('quiz').hidden=false;$('results').hidden=true;
 $('position').textContent='Original question '+q.number+' · '+(index+1)+' of '+bank.questions.length;
 $('stem').textContent=q.text;
 $('paperLink').href=bank.sourcePdf+'#page='+q.sourcePdfPage;
 $('keyLink').href=bank.officialFinalKeyUrl+'#page=5';
 const choices=$('choices');choices.replaceChildren();
 for(const k of letters){const label=document.createElement('label');label.className='option';const input=document.createElement('input');input.type='radio';input.name='answer';input.value=k;input.checked=answers[q.number]===k;input.addEventListener('change',()=>{answers[q.number]=k;save();render()});label.append(input,el('strong',k),el('span',q.options[k]));choices.append(label)}
 $('previous').disabled=index===0;$('next').disabled=index===bank.questions.length-1;
 const palette=$('palette');palette.replaceChildren();
 bank.questions.forEach((entry,i)=>{const b=el('button',String(entry.number));b.type='button';if(answers[entry.number])b.classList.add('answered');if(i===index)b.classList.add('current');b.setAttribute('aria-label','Question '+entry.number+(answers[entry.number]?' answered':''));b.addEventListener('click',()=>{index=i;render()});palette.append(b)});
 $('status').textContent=Object.keys(answers).filter(n=>bank.questions.some(q=>String(q.number)===n)).length+' / 58 answered';
}
function grade(){
 const attempted=bank.questions.filter(q=>letters.includes(answers[q.number])).length;
 const correct=bank.questions.filter(q=>answers[q.number]===q.answer).length;
 $('quiz').hidden=true;$('results').hidden=false;
 $('score').textContent=correct+' / 58 correct';
 $('summary').textContent=attempted+' attempted · '+(attempted-correct)+' incorrect · '+(58-attempted)+' blank. This is an indicative score for the 58 reviewed study items only.';
 const list=$('review');list.replaceChildren();
 bank.questions.forEach(q=>list.append(el('span','Q'+q.number+': '+(answers[q.number]||'blank')+' · '+(answers[q.number]===q.answer?'correct':'key '+q.answer))));
}
 $('previous').addEventListener('click',()=>{index--;render()});$('next').addEventListener('click',()=>{index++;render()});
 $('submit').addEventListener('click',grade);$('return').addEventListener('click',render);
 $('reset').addEventListener('click',()=>{if(!confirm('Clear your saved responses?'))return;answers={};save();index=0;render()});
 fetch('data/quizzes/tnpsc-group4-2014-gs-scored.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('Question bank unavailable');return r.json()}).then(d=>{bank=validate(d);read();render()}).catch(e=>{$('status').textContent=e.message});
})();
