import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const bank=JSON.parse(fs.readFileSync('data/quizzes/tnusrb-si-2023-series-b-final-key-practice.json'));
assert.equal(bank.questions.length,140);assert.equal(bank.keyRows.length,140);
assert.deepEqual(bank.questions.filter(q=>!q.scoreEligible).map(q=>q.number),[50,80,87,103]);
assert.equal(bank.questions.filter(q=>q.scoreEligible).length,136);
for(const [i,q] of bank.questions.entries()){
 assert.equal(q.number,i+1);assert.ok(q.text.trim());
 assert.ok([... 'ABCD'].every(a=>q.options[a]?.trim()&&!q.options[a].includes('Read source')));
 assert.equal(q.publishedFinalKey,bank.keyRows[i].final.B);
 assert.deepEqual(q.acceptedAnswers,q.scoreEligible?q.publishedFinalKey.split('/'):[]);
}
assert.deepEqual(bank.questions[37].acceptedAnswers,['A','B']);
assert.deepEqual(bank.questions[107].acceptedAnswers,['C','D']);
assert.deepEqual(bank.questions[135].acceptedAnswers,['B','D']);
assert.equal(bank.keyRows.flatMap(q=>[...'ABCD'].filter(a=>q.preliminary[a]!==q.final[a])).length,20);
const html=fs.readFileSync('tnusrb-si-2023-quiz.html','utf8');
const code=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const old=JSON.parse(fs.readFileSync('data/quizzes/pyq-reader-drafts/tnusrb-si-2023-open-series-b-reviewed.json'));
const storage=new Map();
function make(mode){
 const nodes={};function el(){return {textContent:'',children:[],href:'https://cdn-images.prepp.in/public/image/SI_question_paper_2023_08_26__1a1afb375a9cef66e0af77730c65f747.pdf',replaceChildren(){this.children=[]},append(x){this.children.push(x)},setAttribute(){}}}
 const ctx={document:{getElementById(id){return nodes[id]??=el()},createElement:el,querySelector:el},location:{search:mode},URLSearchParams,localStorage:{setItem(k,v){storage.set(k,v)},getItem(k){return storage.get(k)||null}},fetch:async s=>({ok:true,json:async()=>s.includes('final-key-practice')?bank:old}),setInterval(){},confirm:()=>true,Date,console};
 vm.createContext(ctx);vm.runInContext(code,ctx);return new Promise(res=>setTimeout(()=>res({ctx,nodes}),0));
}
let {ctx,nodes}=await make('');
assert.equal(nodes.quiz.hidden,false);assert.match(nodes.summary.textContent,/136|withheld/);
for(const [n,a] of [[1,'D'],[38,'B'],[108,'D'],[136,'D'],[50,'B']]){vm.runInContext('go('+ (n-1)+')',ctx);nodes.options.children['ABCD'.indexOf(a)].onclick();}
nodes.flag.onclick();({ctx,nodes}=await make(''));assert.equal(vm.runInContext('state.index',ctx),49);
assert.equal(vm.runInContext('state.flags[49]',ctx),true);nodes.submit.onclick();
assert.match(nodes.result.textContent,/2\.00 \/ 68.*4 correct/);
assert.match(nodes.feedback.textContent,/Not scored/);
vm.runInContext('go(37)',ctx);assert.match(nodes.feedback.textContent,/A\/B.*Correct/);
for(const mode of ['?mode=editorial','?mode=practice']){const {nodes}=await make(mode);assert.equal(nodes.quiz.hidden,false);}
console.log('PASS 140 final-key positions, 136 scored, 3 alternate-answer cells, 4 withheld, saved attempts, legacy modes.');
