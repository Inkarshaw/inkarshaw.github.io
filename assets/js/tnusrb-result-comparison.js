// Compare submitted answer letters to the recorded paper keys. Never alter the practice grade.
(()=>{
 'use strict';
 const sources=new Map([
  ['tnusrb-si-2010-open-a-typed', ['A',140,136,'firstFinal']],
  ['tnusrb-si-2020-open-c-typed', ['C',140,136,'firstFinal']],
  ['tnusrb-si-2022-open-a-typed', ['A',140,133,'separateFinal']],
  ['tnusrb-si-2022-dept-police-a-typed', ['A',170,156,'separateFinal']],
  ['tnusrb-si-2023-open-series-b-final-key-practice', ['B',140,136,'final']],
  ['tnusrb-si-2023-dept-police-a-typed', ['A',170,155,'separateFinal']],
  ['tnusrb-si-2023-dept-fire-a-typed', ['A',170,157,'separateFinal']]
 ]);
 const conflicts=new Map([[119,'C'],[128,'B'],[144,'A']]);
 const normalize=k=>k==='ALL'||k==='All Correct'?'ABCD':
  typeof k==='string'&&/^[A-D](?:\/[A-D]){0,3}$/.test(k)?k.replaceAll('/',''):'';
 // The 2015 table is a secondary source only. Keep it out of final-key scoring.
 function secondaryTable(bank){
  if(bank.series!=='A'||bank.questions?.length!==140)return null;
  const rows=[];
  for(const [i,q] of bank.questions.entries()){
   const key=q?.publishedSecondaryKey;
   if(q?.number!==i+1||(i===29?key!==null:typeof key!=='string'||!lettersOnly(key))||
      !Array.isArray(q.acceptedAnswers)||!q.acceptedAnswers.every(lettersOnly)||
      q.scoreEligible!==Boolean(q.acceptedAnswers.length))return null;
   rows.push({number:q.number,key,practice:q.acceptedAnswers.join(' or '),excluded:!q.scoreEligible,
    differs:!key||!q.scoreEligible||q.acceptedAnswers.length!==1||q.acceptedAnswers[0]!==key});
  }
  if(rows.filter(r=>r.excluded).length!==15)return null;
  return answers=>{
   if(!Array.isArray(answers)||answers.length!==140||!Array.from(answers).every(a=>a===null||lettersOnly(a)))return null;
   const available=rows.filter(r=>r.key);
   const hits=available.filter(r=>answers[r.number-1]===r.key);
   return {secondary:true,matched:hits.length,available:available.length,
    blanks:available.filter(r=>!answers[r.number-1]).length,
    extra:hits.filter(r=>r.excluded).length,
    review:rows.filter(r=>r.differs).map(r=>({...r,answer:answers[r.number-1]}))};
  };
 }
 function lettersOnly(value){return typeof value==='string'&&/^[A-D]$/.test(value)}
 function prepare(bank){
  if(bank?.id==='tnusrb-si-2015-open-a-typed')return secondaryTable(bank);
  const spec=sources.get(bank?.id);
  if(!spec)return null;
  const [series,size,graded,field]=spec;
  if(bank.series!==series||bank.questions?.length!==size||bank.keyRows?.length!==size)return null;
  const police=bank.id==='tnusrb-si-2023-dept-police-a-typed';
  const rows=[];
  for(let i=0;i<size;i++){
   const q=bank.questions[i],r=bank.keyRows[i],number=i+1;
   const record=normalize(q?.publishedFinalKey),separate=normalize(r?.[field]?.[series]);
   if(q?.number!==number||r?.number!==number||!record||!separate||
      new Set(record).size!==record.length||typeof q.scoreEligible!=='boolean'||
      !Array.isArray(q.acceptedAnswers)||q.acceptedAnswers.join('')!==(q.scoreEligible?record:''))return null;
   if(field==='firstFinal'&&normalize(r.secondFinal?.[series])!==record)return null;
   if(field==='separateFinal'&&normalize(r.bookletFinalSeriesA)!==record)return null;
   if(police&&conflicts.has(number)){
    if(record!=='ABCD'||separate!==conflicts.get(number)||q.scoreEligible)return null;
   }else if(record!==separate)return null;
   rows.push({number,record,separate,excluded:!q.scoreEligible});
  }
  if(rows.filter(row=>!row.excluded).length!==graded)return null;
  return answers=>{
   if(!Array.isArray(answers)||answers.length!==size||
     !answers.every(a=>a===null||typeof a==='string'&&/^[A-D]$/.test(a)))return null;
   const matches=(key,answer)=>Boolean(answer)&&key.includes(answer);
   const count=field=>rows.filter((row,i)=>matches(row[field],answers[i])).length;
   const first=count('record'),second=count('separate');
   const extra=rows.filter(r=>r.excluded&&matches(r.record,answers[r.number-1])).length;
   return {series,size,graded,police,first,second,extra,blank:answers.filter(a=>!a).length,
    review:rows.filter(r=>r.excluded).map(r=>({...r,answer:answers[r.number-1],match:matches(r.record,answers[r.number-1])}))};
  };
 }
 function display(box,compare,answers){
  if(!box||!compare)return;
  if(!answers){box.hidden=true;box.replaceChildren();return}
  if(box.childElementCount&&!box.hidden)return;
  const result=compare(answers);
  if(!result)return;
  const node=(name,text)=>{const el=document.createElement(name);el.textContent=text;return el};
  if(result.secondary){
   const heading=node('strong','2015 Series A · Secondary key · '+result.matched+' / '+result.available+' matches');
   const summary=node('p','Q30 is missing from the secondary table. Among the other 139 questions, '+result.blanks+
    ' were blank. '+result.extra+' of the 15 excluded responses matched. Your practice grade is unchanged.');
   const details=document.createElement('details');
   details.append(node('summary','Compare excluded questions and key differences ('+result.review.length+')'));
   details.append(node('p','This table is unofficial. A match only means you chose the same letter as the table.'));
   const list=document.createElement('ul');
   for(const r of result.review){
    list.append(node('li','Q'+r.number+' · '+(r.answer?'You chose '+r.answer:'Blank')+
     ' · Practice '+(r.practice||'excluded')+' · Secondary '+(r.key||'unavailable')));
   }
   details.append(list);
   box.replaceChildren(heading,summary,details);box.hidden=false;
   return;
  }
  const {series,size,police,first,second,extra,blank,review}=result;
  const marks=hits=>(hits/2).toFixed(1)+' / '+size/2;

  const describe=key=>key==='ABCD'?'Any A–D':key.split('').join(' or ');
  const heading=node('strong',police?'Unofficial · Booklet key '+marks(first)+' · Separate key '+marks(second):'Full key comparison (unofficial) · '+marks(first));
  const summary=node('p','Series '+series+' · '+size+' questions · '+first+(first===1?' match':' matches')+(police?' in booklet':'')+' · '+blank+' blank · '+extra+' of '+review.length+' excluded questions matched.');
  const details=document.createElement('details');
  details.append(node('summary','Review '+review.length+' questions excluded from practice marks'));
  details.append(node('p','This unofficial comparison uses the historical answer letters. Each match earns ½ mark, including any listed option on multi-answer questions. Blanks earn zero. Practice wording may differ from the original.'));
  if(police)details.append(node('p','The booklet accepts every option for Q119, Q128 and Q144. The separate key lists single answers. Both totals are shown because the sources disagree.'));
  const ul=document.createElement('ul');
  for(const item of review){
   const dual=item.record!==item.separate;
   ul.append(node('li','Q'+item.number+' · '+(item.answer?'You chose '+item.answer:'Blank')+
    (dual?' · Booklet '+describe(item.record)+' · Separate key '+describe(item.separate):
     ' · Key '+describe(item.record)+' · '+(item.match?'½ mark':'0 marks'))));
  }
  details.append(ul);
  box.replaceChildren(heading,summary,details);box.hidden=false;
 }
 window.tnusrbResults={prepare,display};
})();
