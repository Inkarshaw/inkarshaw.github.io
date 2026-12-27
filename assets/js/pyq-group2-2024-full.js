/* Group II/IIA 2024: official final-key practice; study text is editorial, ALL credit is a practice convention. */
(()=>{
'use strict';
const $=id=>document.getElementById(id),variant=document.body.dataset.variant, isTamil=variant==='ta';
if(!['ta','en'].includes(variant))return;
const ids={ta:'tnpsc-group-ii-iia-2024-general-tamil-ccse2t-reviewed',en:'tnpsc-group-ii-iia-2024-general-english-ccse2e-reviewed',gs:'tnpsc-group-ii-iia-2024-general-studies-ccse2t-reviewed'};
const notes={
  "gs": {
    "1": "The two mismatches are Santhal and Kittur. The Santhal uprising centred on the Rajmahal Hills region, and Kittur is in Karnataka. The final key supersedes the specimen tick.",
    "14": "The question concerns the gold coinage of the early Gupta rulers. Avoid extending the claim to every metal or every Gupta reign.",
    "17": "Compaction reduces the volume that must be stored and moved. The final key emphasises the transfer station’s transport and storage function.",
    "18": "Silver iodide and dry ice are associated with ice formation. Salt particles attract moisture. Together they correspond to statements 1, 2 and 3.",
    "22": "This item concerns competing names for crew members. TNPSC accepted all options, so the result does not establish a preferred scientific term.",
    "25": "Assume a red rose under green light alone. Red petals absorb most green light and therefore appear dark. The source does not specify the petal colour.",
    "29": "Keep the historical mark separate from the historical fact. The keyed sequence ends with Shahu Maharaj, but Jyotirao Phule founded the Satyashodhak Samaj. None of the sequences combines the expected last three matches 2, 3, 1.",
    "34": "The contrast is between a tiny millet grain and a tall palm. The couplet uses that difference in size to illustrate gratitude.",
    "35": "The lines urge readers to make education available to people denied it. The exam attributes them to Bharathidasan.",
    "42": "The example gives f → c, o → a and x → t. In xerox, positions 1, 4 and 5 must therefore be t, a and t. Only one listed option fits, even though other mappings are undetermined.",
    "54": "The key treats the reason as explanatory. For historical study distinguish the Ramakrishna Math, a monastic order, from the Mission’s organised service activities.",
    "56": "Statement I combines technology development and dissemination with policy changes and development programmes. The narrower proposals repeat only parts of that list.",
    "62": "Gulbadan Begum wrote the Humayun-nama, an account of the Mughal court and Humayun’s life.",
    "66": "The paper associates the figure with the Sundarbans. An observation period and denominator would be needed to interpret the percentage independently.",
    "67": "The exam associates Ekalavya with the Bhils. Treat this as a textbook attribution specific to the question.",
    "68": "The key gives Malnad. In general geography, Malnad describes the western hill region of Karnataka. The directional wording in the question needs caution.",
    "69": "DIP and Chakshu were introduced by the Department of Telecommunications under the Ministry of Communications. The official option uses a less precise ministry label.",
    "70": "The question does not identify one consistent type of national symbol. All options received credit in the key.",
    "72": "The simplified model treats the axis as nearly perpendicular to incoming sunlight. Low solar elevation and crater rims can keep polar crater floors in shadow.",
    "73": "CO₂ is associated with warming, nitrogen oxides with acid rain, lead with contamination and hydrocarbons with smog formation. This gives 2, 3, 1, 4. TNPSC also accepts C.",
    "74": "The ability to induce fruit formation without fertilisation does not explain herbicidal action. The question tests whether the reason explains the assertion.",
    "82": "The exam uses the term in option A. Check the Tamil wording on the linked page before applying this label to other literary contexts.",
    "86": "The couplet links envy of another’s prosperity to neglect of one’s own virtue and material welfare. The answer contains both ideas.",
    "87": "The lullaby is not uniquely identified. The ALL ruling does not establish one particular fabric as the answer.",
    "99": "In English, Sunil arrives at 8:30. The other person arrives at 9:00, forty minutes late. Subtracting forty minutes gives 8:20. The Tamil wording differs, and the key credits all choices.",
    "100": "B works at 1.2 times A’s rate. Time is inversely proportional to rate, so 7.5 ÷ 1.2 = 6.25 hours, or 6 hours 15 minutes. That result is absent from the options."
  },
  "en": {
    "101": "Describing bark as bleeding and healing gives the tree human qualities. The same image can also be read as a metaphor for an injury. Both readings receive credit.",
    "102": "The exam selects “flicker” for the intermittent lights. It normally describes a visual effect, so it is a weak example of a word imitating a sound.",
    "106": "Success, failure and ordeals are situations that reveal a quality. The pronoun refers to courage, the quality being tested.",
    "120": "Fiction is the broader category. A novel is the more specific literary form of Mark Twain’s extended prose narrative.",
    "121": "Alluvium is sediment deposited by flowing water. Alluvial is the adjective used for land or soil formed from those deposits.",
    "124": "The key attributes the passage to Gandhi’s biography. The isolated pronoun “them” does not supply enough context to identify the speaker independently.",
    "128": "The preliminary proclamation was issued in September 1862. The question asks when the Emancipation Proclamation took effect, on 1 January 1863.",
    "129": "Friendly relations → get along with, chance encounter → come across, exhaust a supply → run out, depart → go away. The resulting order 2, 4, 1, 3 is missing.",
    "131": "Affluent means wealthy and dilate means widen. Only one option starts 3, 1. The other two word pairs are less exact.",
    "135": "A positive statement with “this is” takes a negative tag with the same auxiliary and the pronoun “it”.",
    "137": "“Walking” functions as a noun in the first sentence. “To walk” is an infinitive. The key uses its listed categories for the rest, although “having walked” is a perfect participial construction.",
    "138": "She is the subject, painted the verb, the door the object and green the resulting colour of the object. That final element is an object complement.",
    "142": "The key chooses sun. Walk and call can also function as nouns in phrases such as “a walk” or “a call”. A sentence would remove that ambiguity.",
    "143": "A flock is a group of birds. The expression already includes “of”, so the completed sentence needs it only once.",
    "144": "Crises is the plural of crisis. Media is traditionally the plural of medium, though it can function as a collective singular in modern usage.",
    "148": "In the textbook classification, bleaching describes the use of the powder. The second element is the noun.",
    "150": "The repeated initial /s/ sound in “sunned” and “smiles” creates alliteration. The singular form in the choice retains that sound.",
    "152": "Calling words “gems” equates one thing with another directly. The other choices signal resemblance or use an explicit comparison.",
    "153": "Dash rhymes with flash and thing with spring. Each adjacent pair has its own sound, giving AABB.",
    "155": "Flying and crying share the stressed vowel and the following ending, making them a rhyming pair.",
    "157": "The phrase evokes a life of travel without a fixed home. Interpret it in the poem’s context.",
    "159": "The speaker imagines a divine choice of the father. The key therefore selects God.",
    "160": "The poem imagines a computer virus as an illness and a repair as medical treatment. That personification explains the doctor.",
    "164": "The prescribed lesson credits George Eliot. This is an attribution question, so use the linked extract to check the wording.",
    "169": "The story identifies Little Czar as a European brown bear. It asks for the description in the story.",
    "171": "The question asks for the printed plural form “eyes”. The familiar version of the proverb often uses the singular “eye”.",
    "177": "Raj’s disappointment with his English result shows that he performed poorly.",
    "178": "The grandmother gives Raj a pencil and uses it to illustrate how he can respond to setbacks.",
    "179": "The grandmother draws a parallel between Raj’s own experience and what happens to the pencil.",
    "180": "Sharpening removes material but creates a usable point. It represents the difficulty of learning from disappointment.",
    "181": "The story ends with Raj deciding to improve. The lesson is that sustained effort after a setback can lead to success.",
    "186": "The prefix mis- means wrongly. Adding it to understand produces misunderstand.",
    "187": "The first conditional here combines a present-tense condition with “will” and a base verb to express the expected result.",
    "189": "Keep the past perfect and make the letter the subject. The passive verb phrase becomes “had already been posted”.",
    "191": "“Stopped to talk” means pausing another activity to speak. “Stopped talking” means ending a conversation. Both are grammatical.",
    "193": "Choose the article by sound. “One” begins with the consonant sound /w/, so write “a one-rupee coin”.",
    "194": "The description introduces a voice but assumes a particular hammer and courtroom. That reading gives a, the, the.",
    "195": "The source expression is “hung upon”. The more usual “hung on” can also make sense outside this quotation.",
    "196": "News is grammatically singular despite its final s. The matching singular verb is comes."
  },
  "ta": {
    "107": "“தமிழர்களின் தொன்மையான வீரவிளையாட்டு ஏறுதழுவுதல்” என அமைக்க வேண்டும். வரிசை 1, 3, 2, 4.",
    "108": "கணையின் நேரான வடிவத்தையும் யாழின் வளைந்த வடிவத்தையும் ஒப்பிட்டுச் செயலால் மதிப்பிட வேண்டும் எனக் குறள் உணர்த்துகிறது. கொடுக்கப்பட்ட சொற்கள் 1 முதல் 8 வரை வரிசையாக அமையும்.",
    "109": "த, தா, தி, தீ, து, தூ என்ற உயிர்மெய் வரிசையில் சொற்களை அடுக்கினால் 3, 6, 2, 4, 5, 1 கிடைக்கும்.",
    "110": "இறுதி விடைக்குறிப்பில் அனைத்து விடைகளும் ஏற்கப்பட்டுள்ளன. மாதிரி வினாத்தாளில் குறிக்கப்பட்ட ஒன்றை மட்டும் சரியான வேர்ச்சொல்லாகக் கருத வேண்டாம்.",
    "116": "உப்புக் காய்ச்சுதல், மலைப் பகுதிகள், மலைப் பயிர்கள், நிலப் பகுதிகள், உழவுத் தொழில் ஆகிய தொடர்களில் வரும் ஒற்றுகளை ஒப்பிடுக.",
    "124": "தம்பியை விளித்துக் காட்சி ஒன்றை விரிவாகச் சொல்லும் கடிதம் அறிஞர் அண்ணாவின் எழுத்தாக இவ்வினாவில் குறிப்பிடப்படுகிறது.",
    "125": "இத்தொடரில் “குமரி” என்பது பெண்ணைக் குறிக்கவில்லை. கற்றாழைக்குரிய பெயராக வருகிறது.",
    "126": "முத்துலட்சுமி அம்மையார் – புற்றுநோய் மருத்துவமனை, மூவலூர் இராமாமிர்தம் – தேவதாசி முறை ஒழிப்பு, ரமாபாய் – சமூகப் பணி, மலாலா – பெண் கல்வி. வரிசை 4, 1, 2, 3.",
    "129": "தம்பியை விளித்துப் பொங்கல் மகிழ்ச்சியைப் பகிரும் கடிதம் அறிஞர் அண்ணாவுடன் தொடர்புடையது.",
    "132": "பாரிசில் பாதுகாக்கப்பட்ட சுவடிகளைப் பற்றிய கூற்றில் நூல் ஆனந்தரங்கர் நாட்குறிப்பு. கூற்றைச் சொன்னவர் உ.வே. சாமிநாதர்.",
    "136": "தம்மைவிடப் பெரியவர்களைத் துணையாகக் கொள்வதே வலிமைகளுள் சிறந்தது. அதனால் “வன்மையுள் எல்லாம் தலை” எனக் குறள் முடிகிறது.",
    "138": "யானையின் துதிக்கையின் வடிவத்தைப் பாம்பின் தோற்றத்துடன் ஒப்பிடுவதால் இது மெய்ப்படிமம்.",
    "140": "இவ்வினாவில் “சித்வல்” என்ற அரிய சொல்லுக்குத் தலைப்பாகை என்ற பொருள் தரப்பட்டுள்ளது.",
    "146": "எள்ளுக்குள் எண்ணெய் இருப்பதுபோல் இறைப்பொருள் நிறைந்திருப்பதைச் சொல்வது இடைக்காட்டுச் சித்தரின் பாடலாகக் குறிப்பிடப்படுகிறது.",
    "152": "முதல் சீரான “பன்னரும்” என்பதிலும் மூன்றாம் சீரான “நன்னலம்” என்பதிலும் இரண்டாம் எழுத்து ஒன்றுகிறது. இடையில் ஒரு சீர் விடுவதால் பொழிப்பெதுகை.",
    "153": "“நீங்கினான்” என்பதில் செயலை எழுவாயே செய்கிறது. மற்றொருவரைச் செய்ய வைக்காததால் தன்வினை.",
    "154": "“நான் ஓடினேன்” என்பதில் ஓடும் செயலை நானே செய்கிறேன். தன்வினை, பிறவினை என்ற அடிப்படையில் இது தன்வினை.",
    "159": "கோமேதகம், நீலம், பவளம், புஷ்பராகம், மரகதம், மாணிக்கம், முத்து, வைடூரியம், வைரம் என வரிசைப்படுத்துக. கடைசி இரண்டில் ட, ர ஆகியவற்றை ஒப்பிடுக.",
    "161": "“வந்தனன்”, “வந்தான்” இரண்டும் செயல் முடிவைக் காட்டும் வினைமுற்றுகள். “வந்து” வினையெச்சம். “வந்த” பெயரெச்சம்.",
    "167": "“அம் + சில் + ஓதி”, “அம் + சில + ஓதி” ஆகிய இரு பிரிப்புகளையும் இறுதி விடைக்குறிப்பு ஏற்கிறது.",
    "176": "உணவு, உடைக்கு அடுத்ததாக நூலகத்திற்கு முன்னுரிமை தர வேண்டும் என்ற கருத்து அறிஞர் அண்ணாவுடன் தொடர்புடையது.",
    "178": "காவிரியால் வளம் பெற்ற சோழநாட்டின் உணவுச் சிறப்பைப் புலவர் மேற்கோள்களுடன் விளக்கியவர் ரா.பி. சேதுப்பிள்ளை.",
    "179": "பாடப்பகுதியின் அடிப்படையில் முதல் இரண்டு கூற்றுகளை விடைக்குறிப்பு ஏற்கிறது. மூன்றாவது கூற்றின் மதிப்பீட்டை உலக மொழிகள் பற்றிய பொதுமுடிவாகக் கொள்ள வேண்டாம்.",
    "192": "பேரியாழ், மகரயாழ், சகோடயாழ், செங்கோட்டியாழ் என நான்கு வகைகள்.",
    "194": "காற்றில் கொடி அசைவது இயல்பு. அதற்கு வரவேண்டாம் என்று தடுக்கும் நோக்கத்தைப் புலவர் ஏற்றிக் கூறுவதால் தற்குறிப்பேற்ற அணி.",
    "200": "பல சித்தர்கள் நிலையாமையைப் பாடியுள்ளனர். இவ்வினாவின் மூலத் தொடருக்கு விடைக்குறிப்பு குதம்பைச் சித்தரைத் தேர்ந்தெடுக்கிறது."
  }
};
const request=new URLSearchParams(location.search).get('review');
const review=request==='gs'||request===variant?request:null;
const label={gs:'General Studies',en:'General English',ta:'General Tamil'};
const store='clearexams-group2-2024-'+(review?'review-'+review:variant)+'-v1', letters=['A','B','C','D','E'];
let questions=[],state,timer,englishAudit=null,reviewedNumbers=new Set();
const fresh=()=>({answers:Array(questions.length).fill(null),flags:Array(questions.length).fill(false),index:0,deadline:null,submitted:false});
const valid=s=>s&&Array.isArray(s.answers)&&s.answers.length===questions.length&&s.answers.every(a=>a===null||letters.includes(a))&&Array.isArray(s.flags)&&s.flags.length===questions.length&&s.flags.every(x=>typeof x==='boolean')&&Number.isInteger(s.index)&&s.index>=0&&s.index<questions.length&&(s.deadline===null||Number.isFinite(s.deadline))&&typeof s.submitted==='boolean';
function save(){try{localStorage.setItem(store,JSON.stringify(state))}catch{}}
function accepted(q){return q.key==='ALL'?['A','B','C','D']:q.key.split('/')}
function grade(q,a){return a===null?'blank':accepted(q).includes(a)?'correct':'incorrect'}
function stats(){const r={correct:0,incorrect:0,blank:0,ungraded:0};questions.forEach((q,i)=>r[grade(q,state.answers[i])]++);r.allMarks=questions.filter((q,i)=>q.key==='ALL'&&grade(q,state.answers[i])==='correct').length*1.5;return r}
function tick(){if(review){$('timer').textContent=state.submitted?'Submitted':'Untimed';return}if(!state||state.deadline===null){$('timer').textContent='Not started';return}if(state.submitted){$('timer').textContent='Submitted';return}const n=Math.max(0,Math.ceil((state.deadline-Date.now())/1000));$('timer').textContent=Math.floor(n/3600)+':'+String(Math.floor(n%3600/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');if(!n)finish(true)}
function finish(expired=false){if(state.submitted)return;if(!expired&&!confirm('Submit and view final-key practice marks?'))return;state.submitted=true;save();render();tick()}
function go(i){state.index=Math.max(0,Math.min(questions.length-1,i));save();render()}
function render(){const q=questions[state.index],a=state.answers[state.index],i=state.index,n=state.answers.filter(Boolean).length;
$('position').textContent='Question '+q.number+' · '+(i+1)+' / '+questions.length+' · '+(q.number<=100?'General Studies & Aptitude':(isTamil?'General Tamil':'General English'));
$('progress').max=questions.length;$('progress').value=n;$('count').textContent=n+' / '+questions.length+' answered';$('stem').textContent=q.text;$('stem').lang=q.number>100&&isTamil?'ta':'en';
$('source').href=q.pdf+'#page='+q.sourcePdfPage;$('source').textContent='Original booklet · PDF page '+q.sourcePdfPage+(q.number<=100&&!isTamil?' (Tamil-version GS source)':'');
const explanation=notes[q.number<=100?'gs':variant][q.number];
$('worked').textContent=state.submitted&&explanation?explanation:'';
$('worked').hidden=!$('worked').textContent;
$('worked').lang=q.number>100&&isTamil?'ta':'en';
$('caution').textContent=state.submitted?(q.issues||[]).slice(1).map(x=>x.replace(/(?:; | )(?:no grading|no scoring|No scoring|no independent certification or grading)\./gi,'.').replace('retained without grading','retained for historical review')).join(' '):'';
if(state.submitted&&englishAudit&&!review&&!reviewedNumbers.has(q.number))$('caution').textContent=(q.key==='ALL'?'ALL-key exception. ':'Historical practice only; excluded from source-cautious comparison. ')+$('caution').textContent;
$('caution').hidden=!$('caution').textContent;
$('options').replaceChildren();for(const l of letters){const b=document.createElement('button');b.type='button';b.className='option'+(a===l?' chosen':'')+(state.submitted&&accepted(q).includes(l)?' correct':'')+(state.submitted&&a===l&&!accepted(q).includes(l)?' incorrect':'');b.textContent=l+'. '+q.options[l];b.disabled=state.submitted;b.setAttribute('aria-pressed',String(a===l));b.onclick=()=>{tick();if(state.submitted)return;state.answers[i]=l;save();render()};$('options').append(b)}
$('feedback').textContent=state.submitted?('Official final-key entry: '+q.key+' · '+grade(q,a)+'. '+(q.key==='ALL'?'ALL practice credit only; E/blank treatment unconfirmed.':'Historical exam answer, not an independent factual endorsement.')):'';
$('prev').disabled=i===0;$('next').disabled=i===questions.length-1;$('clear').disabled=state.submitted||a===null;$('flag').disabled=state.submitted;$('flag').textContent=state.flags[i]?'Remove review flag':'Mark for review';$('submit').disabled=state.submitted;
$('palette').replaceChildren();questions.forEach((v,j)=>{const b=document.createElement('button');b.textContent=v.number;b.className=(state.answers[j]?'answered ':'')+(state.flags[j]?'flagged ':'')+(j===i?'current ':'')+(v.key===null?'ungraded':'');b.setAttribute('aria-label','Question '+v.number+(state.flags[j]?', marked':'')+(state.answers[j]?', answered':''));b.onclick=()=>go(j);$('palette').append(b)});
const r=stats();$('result').textContent=state.submitted?'Final-key practice score: '+(r.correct*1.5).toFixed(1)+' / '+(questions.length*1.5)+' · '+r.correct+' correct · '+r.incorrect+' incorrect · '+r.blank+' unanswered. ALL practice credit: '+r.allMarks+' marks. No negative marking.':'';
if(state.submitted){
 const regular=questions.filter(v=>v.key!=='ALL').length;
 $('result').textContent+='\nExcluding ALL entries: '+(r.correct*1.5-r.allMarks)+' / '+regular*1.5+' marks.';
 if(englishAudit&&!review){
  const sourceChecked=questions.filter(q=>reviewedNumbers.has(q.number));
  const matched=questions.reduce((sum,q,i)=>sum+(reviewedNumbers.has(q.number)&&grade(q,state.answers[i])==='correct'?1:0),0);
  const attempted=questions.filter((q,i)=>reviewedNumbers.has(q.number)&&state.answers[i]!==null).length;
  $('result').textContent+='\nSource-cautious comparison: '+(matched*1.5).toFixed(1)+' / '+(sourceChecked.length*1.5).toFixed(1)+' marks · '+matched+' correct · '+attempted+' attempted of '+sourceChecked.length+' separately reviewed positions. The other '+(questions.length-sourceChecked.length)+' are historical practice only, not independently certified.';
 }
}
}
function begin(){if(!review&&state.deadline===null&&!state.submitted){state.deadline=Date.now()+180*60000;save()}$('setup').hidden=true;$('quiz').hidden=false;render();tick()}
$('start').onclick=begin;$('prev').onclick=()=>go(state.index-1);$('next').onclick=()=>go(state.index+1);$('clear').onclick=()=>{tick();if(!state.submitted){state.answers[state.index]=null;save();render()}};$('flag').onclick=()=>{tick();if(!state.submitted){state.flags[state.index]=!state.flags[state.index];save();render()}};$('submit').onclick=()=>finish();$('reset').onclick=()=>{if(confirm('Discard saved responses and restart this paper?')){state=fresh();save();$('setup').hidden=false;$('quiz').hidden=true;$('timer').textContent='Not started';setupLabel()}};
function setupLabel(){
 const saved=state.deadline!==null||state.submitted||state.answers.some(Boolean)||state.flags.some(Boolean)||state.index!==0;
 const all=questions.filter(q=>q.key==='ALL').length;
 $('status').textContent=questions.length+' questions · '+all+' ALL entries · '+questions.filter(q=>q.key.includes('/')).length+' multiple-answer entries.'+(englishAudit&&!review?' 135 separately reviewed positions; 65 historical practice cautions. All 200 key entries cross-checked.':'')+(saved?' Saved attempt available.':'');
 $('start').textContent=saved?'Resume / review saved attempt':review?'Start untimed review':'Start 180-minute practice';
}
async function load(id,start,keys){const r=await fetch('data/quizzes/pyq-reader-drafts/'+id+'.json',{cache:'no-store'});if(!r.ok)throw Error('Source unavailable');const d=await r.json(),a=d.questionCandidates;if(d.id!==id||d.year!==2024||a?.length!==100||keys?.length!==100||!keys.every(k=>/^(ALL|[A-D](\/[A-D])*)$/.test(k))||!a.every((q,i)=>q.number===start+i&&q.text?.trim()&&letters.every(l=>q.options[l]?.trim())&&Number.isInteger(q.sourcePdfPage)&&q.sourcePdfPage>0))throw Error('Source/key validation failed');if(!/^https:\/\/(www\.)?tnpsc\.gov\.in\/Tentative\/Document\//.test(d.sourcePdf))throw Error('Unexpected source URL');return a.map((q,i)=>({...q,key:keys[i],pdf:d.sourcePdf}))}
fetch('data/quizzes/tnpsc-group2-2024-full-final-keys.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('Final key unavailable');return r.json()}).then(k=>{if(k.year!==2024||k.booklets?.ta!=='CCSE2T/2024'||k.booklets?.en!=='CCSE2E/2024')throw Error('Unexpected booklet');if(!isTamil){
 const a=k.englishFullReview, all=[...k.gs,...k.en];
 if(!a||a.keyMatchedPositions!==200||a.verbatimCertified!==false||a.reviewedTotal!==135||a.cautionTotal!==65||a.reviewedGsNumbers?.length!==74||a.reviewedEnglishNumbers?.length!==61)throw Error('English source audit unavailable');
 const n=[...a.reviewedGsNumbers,...a.reviewedEnglishNumbers];
 if(new Set(n).size!==135||!a.reviewedGsNumbers.every(i=>Number.isInteger(i)&&i>=1&&i<=100)||!a.reviewedEnglishNumbers.every(i=>Number.isInteger(i)&&i>=101&&i<=200)||n.some(i=>all[i-1]==='ALL')||JSON.stringify(a.allNumbers)!==JSON.stringify(all.flatMap((key,i)=>key==='ALL'?[i+1]:[])))throw Error('English source audit coverage mismatch');
 englishAudit=a;reviewedNumbers=new Set(n);
}return Promise.all([load(ids.gs,1,k.gs),load(ids[variant],101,k[variant])])}).then(([a,b])=>{questions=[...a,...b];if(questions.length!==200||questions.some((q,i)=>q.number!==i+1)||questions.filter(q=>q.key==='ALL').length!==6)throw Error('Unexpected final-key coverage');if(review){
 questions=questions.filter(q=>Object.hasOwn(notes[review],q.number));
 if(questions.length!==(review==='en'?39:26))throw Error('Review set mismatch');
 $('title').textContent='Group II / IIA · 2024 review';
 $('subtitle').textContent=label[review]+' · '+questions.length+' questions';
 document.title=label[review]+' review · TNPSC 2024 | ClearExams';
 $('intro').textContent='These questions are omitted from the shorter section quiz because of source or wording cautions. Original question numbers are preserved. Each accepted answer earns 1.5 practice marks. ALL entries credit A–D only. Submit for explanations and a score excluding ALL entries. Each set saves separately.';
 $('back').hidden=false;$('back').href=location.pathname;
}
try{const prior=JSON.parse(localStorage.getItem(store));state=valid(prior)?prior:fresh()}catch{state=fresh()}setupLabel();$('start').disabled=false;timer=setInterval(()=>{if(!$('quiz').hidden)tick()},1000)}).catch(e=>{$('status').textContent='Cannot load paper: '+e.message});
})();
