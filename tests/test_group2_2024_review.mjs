import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const json=p=>JSON.parse(read(p));
const bank=json('data/quizzes/tnpsc-group2-2024-full-final-keys.json');
// Independent transcription of 08_2024_PE_14092024_FAK, pages 1 and 2.
// X=ALL, Y=A/C, Z=C/D, W=A/B.
const printed={
 gs:'BADBABADAC ABAABCBADB DXCBCABCDC DABBACDAAA ADCDDCCBDB BBBBBAAAAC AADDADCACX DAYDACBBAC BAABDAXABD DCDABBBCXX',
 ta:'DCBDDCDDAX DBDCADABAB CBCBDCCCAC CBBBAACBBD DBADDBC ADB DCDCCBCBBD YCCBCBZDAB DDCAABCDAB AACBBCBDCB BAACBDBAAB',
 en:'YCDBACDCCA CCBABBDABB ABBCABBBXB CCBDDDBAAC DCC DDBDCBC CCCADCBCCA BACCD BDCAB BDCABABCBD ABCBAC CDBD WCACADBCBB'
};
const ids={gs:'studies-ccse2t',ta:'tamil-ccse2t',en:'english-ccse2e'};
const missing={},allRows={};
for(const s of Object.keys(ids)){
 const expected=[...printed[s].replaceAll(' ','')].map(k=>({X:'ALL',Y:'A/C',Z:'C/D',W:'A/B'})[k]||k);
 assert.deepEqual(bank[s],expected);
 const draft=json('data/quizzes/pyq-reader-drafts/tnpsc-group-ii-iia-2024-general-'+ids[s]+'-reviewed.json');
 const old=json('data/quizzes/tnpsc-group2-2024-'+({ta:'gt',en:'ge',gs:'gs'})[s]+'-scored.json');
 const seen=new Set(old.questions.map(q=>q.number));
 allRows[s]=draft.questionCandidates.map((q,i)=>{
  assert.equal(q.number,i+(s==='gs'?1:101));assert.ok(q.text.trim()&&q.sourcePdfPage>0&&q.sourcePdfPage<=draft.totalPdfPages);
  assert.equal(new Set([...'ABCDE'].map(l=>q.options[l].trim()).filter(Boolean)).size,5);
  return {...q,key:expected[i]};
 });
 missing[s]=allRows[s].filter(q=>!seen.has(q.number));
 assert.equal(missing[s].length,s==='en'?39:26);
}
const audit=bank.englishFullReview;
assert.equal(audit.keyMatchedPositions,200);
assert.deepEqual(audit.reviewedGsNumbers,allRows.gs.filter(q=>!missing.gs.some(m=>m.number===q.number)).map(q=>q.number));
assert.deepEqual(audit.reviewedEnglishNumbers,allRows.en.filter(q=>!missing.en.some(m=>m.number===q.number)).map(q=>q.number));
for(const section of ['gs','en']){
 const old=json('data/quizzes/tnpsc-group2-2024-'+(section==='gs'?'gs':'ge')+'-scored.json');
 for(const q of old.questions){
  const full=allRows[section].find(r=>r.number===q.number);
  assert.equal(full.text,q.text);assert.equal(full.sourcePdfPage,q.sourcePdfPage);
  for(const a of 'ABCD')assert.equal(full.options[a],q.options[a]);
  assert(full.key.split('/').includes(q.answer));
 }
}
const code=read('assets/js/pyq-group2-2024-full.js'),store=new Map();
function el(){return {children:[],append(x){this.children.push(x)},replaceChildren(){this.children=[]},setAttribute(){},click(){if(!this.disabled)this.onclick()}}}
for(const [variant,set] of [['ta','gs'],['ta','ta'],['en','en'],['ta',''],['en','']]){
 const path='pyq-group2-2024-'+variant+'-full.html',rows=set?missing[set]:allRows.gs.concat(allRows[variant]);
 async function mount(){
  const e=Object.fromEntries([...read(path).matchAll(/id="([^"]+)"/g)].map(m=>[m[1],el()]));
  vm.runInNewContext(code,{location:{pathname:path,search:'?review='+set},URLSearchParams,document:{body:{dataset:{variant}},getElementById:id=>e[id],createElement:el},setInterval:()=>1,confirm:()=>true,fetch:async p=>({ok:true,json:async()=>json(p)}),localStorage:{getItem:k=>store.get(k),setItem:(k,s)=>store.set(k,s)}});
  await new Promise(r=>setImmediate(r));assert.equal(e.start.disabled,false,e.status.textContent);e.start.click();return e;
 }
 let e=await mount();assert.equal(e.palette.children.length,rows.length);assert.equal(e.count.textContent,'0 / '+rows.length+' answered');
 for(const [i,q] of rows.entries()){
  e.palette.children[i].click();assert.equal(e.stem.textContent,q.text);
  for(const k of ['feedback','worked','caution'])assert.equal(e[k].textContent,'');
  e.options.children['ABCD'.indexOf(q.key==='ALL'?'D':q.key.at(-1))].click();
  if(i===2){e.flag.click();e=await mount();assert.equal(e.flag.textContent,'Remove review flag');assert.equal(e.stem.textContent,q.text)}
 }
 e.submit.click();e=await mount();assert(e.result.textContent.includes(rows.length+' correct'));console.log(variant,set||'full',e.result.textContent);
 if(variant==='en'&&!set)assert.match(e.result.textContent,/Source-cautious comparison: 202\.5 \/ 202\.5 marks · 135 correct/);
 for(const [i,q] of rows.entries()){
  e.palette.children[i].click();if(set)assert.ok(e.worked.textContent.length>30);
  assert(e.feedback.textContent.includes('entry: '+q.key+' '));assert(e.options.children.every(b=>b.disabled))
 }
 e.reset.click();e.start.click();e.options.children[4].click();e.submit.click();assert(e.result.textContent.includes('1 incorrect · '+(rows.length-1)+' unanswered'));
 if(variant==='en'&&!set)assert.match(e.result.textContent,/Source-cautious comparison: 0\.0 \/ 202\.5 marks · 0 correct · 0 attempted/);
}
assert.equal(store.size,5);
