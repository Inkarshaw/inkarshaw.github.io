/* Group II/IIA 2025: tentative specimen-key practice, not final-key certification. */
(()=>{
'use strict';
const $=id=>document.getElementById(id),variant=document.body.dataset.variant, isTamil=variant==='ta';
if(!['ta','en'].includes(variant))return;
const ids={ta:'tnpsc-group-ii-iia-2025-general-tamil-ccse2-2at-reviewed',en:'tnpsc-group-ii-iia-2025-general-english-ccse2-2ae-reviewed',gs:'tnpsc-group-ii-iia-2025-gs-ccse2-2at-reviewed'};
const study=new URLSearchParams(location.search).get('mode')==='study';
const worked={
  "139": [
    "A",
    "Daily work = 1/3 + 1/4 + 5/12 = 12/12. The team finishes in one day.",
    "ஒரு நாள் வேலை = 1/3 + 1/4 + 5/12 = 1. எனவே ஒரு நாளில் வேலை முடியும்."
  ],
  "140": [
    "B",
    "The radii are 4 cm and 0.15 cm. Equating volumes gives L = (4 × 4³)/(3 × 0.15²) = 3,792.59 cm ≈ 37.9 m.",
    "கோளம், கம்பி ஆகியவற்றின் ஆரங்கள் 4 செ.மீ., 0.15 செ.மீ. கன அளவுகளைச் சமப்படுத்தினால் நீளம் சுமார் 37.9 மீ."
  ],
  "141": [
    "D",
    "The three-year growth factor is 20,070 ÷ 13,380 = 1.5. Divide ₹13,380 by 1.5 to get ₹8,920.",
    "மூன்று ஆண்டுகளுக்கான வளர்ச்சிக் காரணி 1.5. அசல் = ₹13,380 ÷ 1.5 = ₹8,920."
  ],
  "142": [
    "A",
    "Multiply the original counts by 1.4, 1.5 and 1.75 respectively. The new ratio is 7 ∶ 10.5 ∶ 14 = 2 ∶ 3 ∶ 4.",
    "புதிய இடங்களின் விகிதம் 5 × 1.4 ∶ 7 × 1.5 ∶ 8 × 1.75 = 7 ∶ 10.5 ∶ 14 = 2 ∶ 3 ∶ 4."
  ],
  "143": [
    "C",
    "LCM(252, 308, 198) = 2² × 3² × 7 × 11 = 2,772 seconds, or 46 minutes 12 seconds.",
    "மூன்று சுற்று நேரங்களின் மீ.சி.ம. 2,772 வினாடிகள். அதாவது 46 நிமிடம் 12 வினாடிகள்."
  ],
  "144": [
    "C",
    "Per kg the prices are ₹17, ₹95 and ₹26. The total is 18 × 17 + 21 × 95 + 27 × 26 = ₹3,003.",
    "ஒரு கிலோ விலை முறையே ₹17, ₹95, ₹26. மொத்தம் = ₹306 + ₹1,995 + ₹702 = ₹3,003."
  ],
  "145": [
    "A",
    "Starting with 100, a 10% rise gives 110. A 10% fall then removes 11, leaving 99.",
    "100 இலிருந்து 10% உயர்ந்தால் 110. அதிலிருந்து 10% குறைந்தால் 99. நிகரக் குறைவு 1%."
  ],
  "146": [
    "B",
    "The multipliers are 0.5, 1.5, 2.5 and 3.5. Next comes 4.5, so 420 × 4.5 = 1,890.",
    "பெருக்கிகள் 0.5, 1.5, 2.5, 3.5 என அதிகரிக்கின்றன. அடுத்த எண் 420 × 4.5 = 1,890."
  ],
  "147": [
    "D",
    "Only I6K fits. The digit 6 has vowel I on its left and consonant K on its right.",
    "I6K என்ற பகுதியில் மட்டும் 6-க்கு இடப்புறம் உயிரெழுத்தும் வலப்புறம் மெய்யெழுத்தும் உள்ளன."
  ],
  "148": [
    "B",
    "Raj ranks 45 − 18 = 27 from the top. Excluding the two students leaves 27 − 9 − 1 = 17.",
    "ராஜின் தரவரிசை மேலிருந்து 27. இருவருக்கும் இடையில் 27 − 9 − 1 = 17 மாணவர்கள்."
  ],
  "149": [
    "A",
    "The unique order from top is yellow, white, pink, black, green, violet, blue, red, orange. The third and fifth boxes flank black.",
    "மேலிருந்து மஞ்சள், வெள்ளை, இளஞ்சிவப்பு, கருப்பு, பச்சை, ஊதா, நீலம், சிவப்பு, ஆரஞ்சு. கருப்புக்கு மேலே இளஞ்சிவப்பு, கீழே பச்சை."
  ],
  "150": [
    "D",
    "Add 6 to each alphabetical position. MACHINE gives 13, 1, 3, 8, 9, 14, 5 before adding 6 and 19, 7, 9, 14, 15, 20, 11 afterwards.",
    "ஒவ்வோர் எழுத்தின் வரிசை எண்ணுடனும் 6 கூட்டினால் 19, 7, 9, 14, 15, 20, 11 கிடைக்கும்."
  ],
  "151": [
    "D",
    "In option D the decoded equation is 2 × 5 − 6 + 2 = 6. Multiply first.",
    "D-இல் குறிகளை மாற்றினால் 2 × 5 − 6 + 2 = 6. முதலில் பெருக்க வேண்டும்."
  ],
  "189": [
    "A",
    "Together they complete 1/5 daily. After two days 3/5 remains. A and B do 3/20 daily, so the remaining work takes 4 days.",
    "மூவரும் இரு நாட்களில் 2/5 வேலையை முடிப்பர். மீதி 3/5. A, B இருவருக்கும் தேவைப்படும் நாட்கள் = (3/5) ÷ (3/20) = 4."
  ],
  "190": [
    "D",
    "Let the inner side be s. The outer side is s + 4. Then (s + 4)² − s² = 288 gives s = 34 m and perimeter 136 m.",
    "உட்புறப் பக்கம் s எனில் வெளிப்புறப் பக்கம் s + 4. 8s + 16 = 288. பக்கம் 34 மீ. சுற்றளவு 136 மீ."
  ],
  "191": [
    "C",
    "Annual interest is ₹1,920 and ₹2,160. The initial ₹4,000 gap closes by ₹240 each year, taking 16⅔ years.",
    "ஆண்டு வட்டி வித்தியாசம் ₹2,160 − ₹1,920 = ₹240. ஆகவே ₹4,000 ÷ ₹240 = 16⅔ ஆண்டுகள்."
  ],
  "192": [
    "A",
    "Twelve chairs would cost ₹480. Each table adds ₹10, so ₹500 requires 2 tables and 10 chairs. Chairs to tables = 5 ∶ 1.",
    "12 நாற்காலிகளின் விலை ₹480. ஒரு மேசைக்கு ₹10 கூடும். எனவே 2 மேசைகள், 10 நாற்காலிகள். விகிதம் 5 ∶ 1."
  ],
  "193": [
    "C",
    "The LCM is even, so both numbers are even. Their GCD is 2. Thus a(a + 2) = 2,600 = 50 × 52. Consecutive 50 and 51 are coprime, giving 2,550.",
    "மீ.சி.ம. இரட்டைப்படை என்பதால் இரு எண்களும் இரட்டை எண்கள். மீ.பொ.வ. 2. எனவே a(a + 2) = 2,600. a = 50. தேவைப்படும் மீ.சி.ம. 50 × 51 = 2,550."
  ],
  "194": [
    "B",
    "15 and 11 are coprime. Multiply both by the GCD 13 to obtain 195 and 143.",
    "15, 11 ஆகியவற்றின் மீ.பொ.வ. 1. இரண்டையும் 13 ஆல் பெருக்கினால் 195, 143 கிடைக்கும்."
  ],
  "195": [
    "B",
    "The largest usable tile side is GCD(1,517, 902) = 41 cm. Tile count = 37 × 22 = 814.",
    "மிகப்பெரிய சதுர ஓட்டின் பக்கம் 1,517 மற்றும் 902 இன் மீ.பொ.வ. ஆன 41 செ.மீ. ஓடுகள் 37 × 22 = 814."
  ],
  "196": [
    "B",
    "Set a ∶ b ∶ c = 12 ∶ 15 ∶ 16. Then (256 − 144)/(256 + 144) = 112/400 = 7/25.",
    "a ∶ b ∶ c = 12 ∶ 15 ∶ 16. மதிப்பு (16² − 12²)/(16² + 12²) = 7/25."
  ],
  "197": [
    "A",
    "The digit sum is 7 × 5 = 35. The alternating sum is 3 because the signs reverse after each three-digit block. Neither divisibility test passes.",
    "இலக்கங்களின் கூடுதல் 35. மூன்று இலக்கத் தொகுதிகள் மாறி வருவதால் மாற்றுக் கூட்டல் கழித்தலின் மதிப்பு 3. எனவே 3, 11 இரண்டாலும் வகுபடாது."
  ],
  "198": [
    "C",
    "1² + 2³ + 3¹ = 12. The options evaluate to √144 = 12, 19 − 7 = 12, 2 × 5 = 10 and 12. Only C differs.",
    "கொடுக்கப்பட்ட கோவையின் மதிப்பு 12. விடைகளின் மதிப்புகள் முறையே 12, 12, 10, 12. வேறுபட்டது C."
  ],
  "199": [
    "C",
    "The remaining opposite pair is 3 and 6. Face 2 is opposite 5, so it touches both 3 and 6.",
    "மீதமுள்ள எதிரெதிர் முகங்கள் 3, 6. முகம் 2-க்கு எதிரே 5 உள்ளதால் 2 ஆனது 3, 6 ஆகிய இரண்டையும் தொடும்."
  ],
  "200": [
    "C",
    "Oldest to youngest gives T > S > P > R > Q, so Q is youngest.",
    "வயதில் மூத்தவர் முதல் இளையவர் வரை T > S > P > R > Q. இளையவர் Q."
  ]
};
const corrections={
 93:{key:'C',text:'Choose the yes/no question that preserves the obligation in “You have to be there on Monday.”',options:{A:'Will you be there on Monday?',B:'Would you be there on Monday?',C:'Do you have to be there on Monday?',D:'Could you be there on Monday?',E:'Answer not known'},why:'Use do + subject + have to. The original choices ask about intention, willingness or possibility and omit the direct question about obligation.'},
 101:{key:'B',text:'In which geological period and epoch did Homo sapiens first appear, about 300,000 years ago?\nசுமார் 3 இலட்சம் ஆண்டுகளுக்கு முன் ஹோமோ சேப்பியன்ஸ் தோன்றிய காலப்பகுதியும் சகாப்தமும் எவை?',options:{A:'Quaternary – Holocene',B:'Quaternary – Pleistocene',C:'Neogene – Pliocene',D:'Neogene – Miocene',E:'Answer not known'},why:'Homo sapiens arose about 300,000 years ago, during the Pleistocene epoch of the Quaternary period. The source options omit this combination.\nநவீன மனிதர்கள் தோன்றிய காலம் பிளைஸ்டோசீன். இந்த விடை மூலத் தேர்வுகளில் இடம்பெறவில்லை.'}
};
const store='clearexams-group2-2025-'+variant+'-v1'+(study?'-study':''), letters=['A','B','C','D','E'];
let questions=[],state,timer;
const fresh=()=>({answers:Array(200).fill(null),flags:Array(200).fill(false),index:0,deadline:null,submitted:false});
const valid=s=>s&&Array.isArray(s.answers)&&s.answers.length===200&&s.answers.every(a=>a===null||letters.includes(a))&&Array.isArray(s.flags)&&s.flags.length===200&&s.flags.every(x=>typeof x==='boolean')&&Number.isInteger(s.index)&&s.index>=0&&s.index<200&&(s.deadline===null||Number.isFinite(s.deadline))&&typeof s.submitted==='boolean';
function save(){try{localStorage.setItem(store,JSON.stringify(state))}catch{}}
function grade(q,a){return q.key===null?'ungraded':a===null?'blank':a===q.key?'correct':'incorrect'}
function stats(){const r={correct:0,incorrect:0,blank:0,ungraded:0};questions.forEach((q,i)=>r[grade(q,state.answers[i])]++);return r}
function tick(){if(!state||state.deadline===null){$('timer').textContent='Not started';return}if(state.submitted){$('timer').textContent='Submitted';return}const n=Math.max(0,Math.ceil((state.deadline-Date.now())/1000));$('timer').textContent=Math.floor(n/3600)+':'+String(Math.floor(n%3600/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');if(!n)finish(true)}
function finish(expired=false){if(state.submitted)return;if(!expired&&!confirm('Submit and review your practice score?'))return;state.submitted=true;save();render();tick()}
function go(i){state.index=Math.max(0,Math.min(199,i));save();render()}
// These new exercises are independent of both the submitted answers and the timed study attempt.
function renderRevisions(r){
 const box=$('revision');
 if(!box)return;
 box.replaceChildren();
 box.hidden=study||!state.submitted;
 if(box.hidden)return;
 const items=questions.filter(q=>q.key===null);
 const picks=state.revisionPicks||{};
 const locked=state.revisionDone===true;
 function add(tag,text){
  const el=document.createElement(tag);el.textContent=text;box.append(el);return el;
 }
 const heading=add('h2','Revised practice · '+items.map(q=>'Q'+q.number).join(' & '));
 heading.tabIndex=-1;
 add('p','These exercises have different choices. Your submitted answers and tentative score stay unchanged.');
 let right=0;
 for(const {number} of items){
  const item=corrections[number],answer=picks[number];
  add('p','Q'+number+' · '+item.text);
  for(const letter of letters){
   const choice=add('button',letter+'. '+item.options[letter]);
   choice.type='button';
   choice.className='option'+(letter===answer?' chosen':'');
   choice.disabled=locked;
   choice.setAttribute('aria-pressed',String(letter===answer));
   if(locked){
    if(letter===item.key)choice.className+=' correct';
    else if(letter===answer)choice.className+=' incorrect';
   }
   choice.onclick=()=>{
    if(!state.submitted||state.revisionDone)return;
    state.revisionPicks={...state.revisionPicks,[number]:letter};
    save();renderRevisions(r);
    $('revision').querySelector?.('[data-pick="'+number+letter+'"]')?.focus();
   };
   choice.setAttribute('data-pick',number+letter);
  }
  if(locked){
   if(answer===item.key)right++;
   add('p','Revised answer '+item.key+' · '+(answer===item.key?'Correct':'Incorrect')+'\n'+item.why);
  }
 }
 if(locked){
  heading.textContent='Revised exercises '+right+'/'+items.length+' correct · '+(right*1.5).toFixed(1)+' / '+(items.length*1.5).toFixed(1)+' marks';
  add('p','Combined study score '+((r.correct+right)*1.5).toFixed(1)+' / 300 · Includes revised exercises. This is a practice score only.');
 }else{
  const check=add('button','Check revised answers');
  check.className='primary';check.type='button';
  check.disabled=items.some(q=>!letters.includes(picks[q.number]));
  check.onclick=()=>{
   if(check.disabled||state.revisionDone||!state.submitted)return;
   state.revisionDone=true;save();render();
   $('revision').querySelector?.('h2')?.focus();
  };
 }
}
function render(){const q=questions[state.index],a=state.answers[state.index],i=state.index,n=state.answers.filter(Boolean).length;
$('position').textContent='Question '+q.number+' / 200 · '+(q.number<=100?(isTamil?'General Tamil':'General English'):'General Studies & Aptitude');
$('progress').value=n;$('count').textContent=n+' / 200 answered';$('stem').textContent=q.text;$('stem').lang=q.number<=100&&isTamil?'ta':'en';
$('source').href=q.pdf+'#page='+q.sourcePdfPage;$('source').textContent='Original booklet · PDF page '+q.sourcePdfPage+(q.number>100&&!isTamil?' (Tamil-version GS source)':'');
$('caution').textContent=q.editorial?'★ Revised exercise · The linked original has different options.':q.key===null?'Referred to the expert committee. No tentative answer is recorded.':(q.issues||[]).join(' ');
$('caution').hidden=!$('caution').textContent;
$('options').replaceChildren();for(const l of letters){const b=document.createElement('button');b.type='button';b.className='option'+(a===l?' chosen':'')+(state.submitted&&q.key===l?' correct':'')+(state.submitted&&a===l&&q.key!==null&&q.key!==l?' incorrect':'');b.textContent=l+'. '+q.options[l];b.disabled=state.submitted;b.setAttribute('aria-pressed',String(a===l));b.onclick=()=>{tick();if(state.submitted)return;state.answers[i]=l;save();render()};$('options').append(b)}
$('worked').textContent='';
$('reference').hidden=true;
if(state.submitted){
 const solution=worked[q.number];
 if(solution)$('worked').textContent=solution[1]+'\n'+solution[2];
 if(q.editorial||(q.key===null&&state.revisionDone)){
  $('worked').textContent=corrections[q.number].why;
  $('reference').hidden=q.number!==101;
 }
}
$('feedback').textContent=state.submitted&&q.editorial?'Editorial answer '+q.key+' · '+grade(q,a):state.submitted?(q.key===null?(state.revisionDone?'Original item ungraded. See the revised exercise below the score.':'Ungraded. Try the revised exercise below the score.'):'Recorded tentative answer: '+q.key+' · '+grade(q,a)+'. Not a final key or independent factual endorsement.'):'';
$('prev').disabled=i===0;$('next').disabled=i===199;$('clear').disabled=state.submitted||a===null;$('flag').disabled=state.submitted;$('flag').textContent=state.flags[i]?'Remove review flag':'Mark for review';$('submit').disabled=state.submitted;
$('palette').replaceChildren();questions.forEach((v,j)=>{const b=document.createElement('button');b.textContent=v.number+(v.editorial?'★':'');b.className=(state.answers[j]?'answered ':'')+(state.flags[j]?'flagged ':'')+(j===i?'current ':'')+(v.key===null?'ungraded':'');b.setAttribute('aria-label','Question '+v.number+(state.flags[j]?', marked':'')+(state.answers[j]?', answered':''));b.onclick=()=>go(j);$('palette').append(b)});
const r=stats();$('result').textContent=state.submitted?'Tentative practice score: '+(r.correct*1.5).toFixed(1)+' / '+((200-r.ungraded)*1.5).toFixed(1)+' · '+r.correct+' correct · '+r.incorrect+' incorrect · '+r.blank+' unanswered · '+r.ungraded+' ungraded. No negative marking.':'';
if(state.submitted){
 const apt=questions.filter((item,j)=>worked[item.number]&&grade(item,state.answers[j])==='correct').length;
 if(study){
  const extra=questions.filter((item,j)=>item.editorial&&grade(item,state.answers[j])==='correct').length;
  const size=isTamil?1:2;
  $('result').textContent='Study score '+(r.correct*1.5).toFixed(1)+' / 300 · '+r.correct+' correct · '+r.incorrect+' incorrect · '+r.blank+' unanswered\nTentative items '+(r.correct-extra)+'/'+(200-size)+' correct · Revised exercises '+extra+'/'+size+' correct';
 }
 $('result').textContent+='\nAptitude '+apt+'/25 correct · '+(apt*1.5).toFixed(1)+' / 37.5 marks';
}
renderRevisions(r);
$('solutions').hidden=!state.submitted;
}
function begin(){if(state.deadline===null&&!state.submitted){state.deadline=Date.now()+180*60000;save()}$('setup').hidden=true;$('quiz').hidden=false;render();tick()}
$('start').onclick=begin;$('prev').onclick=()=>go(state.index-1);$('next').onclick=()=>go(state.index+1);$('clear').onclick=()=>{tick();if(!state.submitted){state.answers[state.index]=null;save();render()}};$('flag').onclick=()=>{tick();if(!state.submitted){state.flags[state.index]=!state.flags[state.index];save();render()}};$('submit').onclick=()=>finish();$('reset').onclick=()=>{if(confirm('Discard saved responses and restart this paper?')){state=fresh();save();$('setup').hidden=false;$('quiz').hidden=true;$('timer').textContent='Not started';$('start').textContent='Start 180-minute practice';$('status').textContent=$('status').textContent.replace('Saved attempt available.','')}};
async function load(id,start){const r=await fetch('data/quizzes/pyq-reader-drafts/'+id+'.json',{cache:'no-store'});if(!r.ok)throw Error('Source unavailable');const d=await r.json(),a=d.questionCandidates,k=d.tentativeKeyReview?.entries;if(d.id!==id||d.year!==2025||d.tentativeKeyReview?.officialFinalKeyVerified!==false||!k||a?.length!==100||!a.every((q,i)=>q.number===start+i&&q.text?.trim()&&letters.every(l=>q.options[l]?.trim())&&Number.isInteger(q.sourcePdfPage)&&q.sourcePdfPage>0&&Object.hasOwn(k,q.number)&&(k[q.number]===null||/^[ABCD]$/.test(k[q.number]))))throw Error('Source/key validation failed');if(!/^https:\/\/tnpsc\.gov\.in\/Tentative\/Document\//.test(d.sourcePdf))throw Error('Unexpected source URL');return a.map(q=>({...q,key:k[q.number],pdf:d.sourcePdf}))}
Promise.all([load(ids[variant],1),load(ids.gs,101)]).then(([a,b])=>{questions=[...a,...b];const excluded=questions.filter(q=>q.key===null).map(q=>q.number).join(',');if(excluded!==(isTamil?'101':'93,101'))throw Error('Unexpected expert-committee exceptions');if(Object.keys(worked).length!==25||questions.some(q=>worked[q.number]&&worked[q.number][0]!==q.key))throw Error('Aptitude key has changed');
questions=questions.map(q=>{
 if(q.number===1&&!isTamil&&q.options.C==='Enhanced resiliation to market changes')return {...q,options:{...q.options,C:'Enhanced resilience to market changes'},issues:['Editorial spelling correction in option C.']};
 if(q.key===null&&study)return {...q,...corrections[q.number],editorial:true};
 return q;
});
$('modeLink').href=study?location.pathname:'?mode=study';
$('modeLink').textContent=study?'Return to tentative-key practice':'Try all 200 with revised exercises';
if(study){
 $('description').textContent='Study mode · 180 minutes · 300 marks. '+(isTamil?'Q101 is a revised exercise.':'Q93 and Q101 are revised exercises.')+' Stars mark these changes. Results separate their marks from the tentative items. Each mode saves its own attempt.';
 $('variant').href+='?mode=study';
}
$('solutions').onclick=()=>go(138);
try{const prior=JSON.parse(localStorage.getItem(store));state=valid(prior)?prior:fresh()}catch{state=fresh()}$('status').textContent=(study?'200 study questions · 25 bilingual aptitude solutions. ':'200 questions · '+(isTamil?199:198)+' tentative-key grades · '+(isTamil?1:2)+' ungraded. 25 bilingual aptitude solutions. ')+(state.deadline!==null?'Saved attempt available.':'');$('start').disabled=false;$('start').textContent=state.deadline!==null?'Resume / review saved attempt':'Start 180-minute practice';timer=setInterval(()=>{if(!$('quiz').hidden)tick()},1000)}).catch(e=>{$('status').textContent='Cannot load paper: '+e.message});
})();
