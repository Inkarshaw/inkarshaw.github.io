import assert from 'node:assert/strict';
import fs from 'node:fs';
const id='tnusrb-si-2015-open-a-typed';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const p=read('data/quizzes/pyq-booklets.json').entries.find(e=>e.id===id);
const b=read('data/quizzes/'+id+'.json'), legacy=read('data/quizzes/tnusrb-si-2015-open.json');
assert.equal(p.total,140);assert.equal(p.scorable,125);assert.equal(p.durationMinutes,150);
assert.equal(p.marksPerQuestion,.5);assert.equal(p.negativeMarksPerWrong,0);
assert.equal(b.sourcePdf,p.pdf);assert.equal(b.secondaryKeyUrl,p.source);assert.equal(b.series,'A');
assert.equal(b.questions.length,140);assert.equal(b.officialHostAuthenticated,false);
assert.equal(b.verifiedOriginalWording,false);assert.equal(p.keyKind,'editorial');
assert.deepEqual(b.excluded,[40,58,60,62,73,80,98,100,102,103,104,106,120,136,138]);
assert.deepEqual(p.alternatives,{'96':'AC','97':'AD','132':'AC','133':'CD'});
for(const [i,q] of b.questions.entries()){
 assert.equal(q.number,i+1);assert.ok(q.text.trim());assert.equal(Object.keys(q.options).join(''),'ABCD');
 assert.equal(new Set(Object.values(q.options)).size,4);assert.ok(Object.values(q.options).every(s=>s.trim()));
 assert.equal(q.publishedSecondaryKey,legacy.questions[i].answerKeyToken);
 assert.equal(q.sourcePdfPage,Object.entries(p.pageStarts).filter(([n])=>Number(n)<=q.number).at(-1)[1]);
 assert.equal(q.scoreEligible,p.key[i]!=='X');assert.equal(q.answer,p.key[i]==='X'?null:p.key[i]);
 assert.deepEqual(q.acceptedAnswers,q.scoreEligible?[...(p.alternatives[q.number]||p.key[i])]:[]);
 if(q.number>=16||q.number===13){assert.ok(q.tamilText);assert.deepEqual(Object.keys(q.tamilOptions),['A','B','C','D']);assert.ok(Object.values(q.tamilOptions).every(s=>s.trim()));}
 if(!q.scoreEligible||q.keyBasis.startsWith('editorial'))assert.ok(q.reviewNote);
}
assert.deepEqual(b.questions.filter(q=>q.visualIds).map(q=>q.number),[99,100,101,102,103,104,109,119,120,129]);
for(const q of b.questions.filter(q=>q.visualIds)){const f=b.figures[q.visualIds[0]];assert.equal(f.page,q.visualIds[0]==='production'?10:q.sourcePdfPage);assert.match(f.webp,/^UklGR/);assert.ok(f.webp.length<150000);}
assert.equal(b.questions[99].options.C,'1995');
assert.equal(b.questions[8].options.C,'receive');
assert.equal(b.questions[14].options.B,'Sea-bird');
assert.equal(b.questions[29].answer,'D');
assert.equal(b.questions[126].answer,'C');
assert.match(b.questions[96].text,/facing east/);assert.match(b.questions[131].text,/Seven children/);
assert.equal(b.restoredGrades.length,16);assert.equal(b.newWithholds.length,7);
assert.equal(legacy.provisionallyScoreableQuestionCount,116);
console.log('PASS 140 source-numbered rows, 560 choices, 125 practice grades, 15 excluded, 20 editorial decisions, recovered figures and bilingual study text.');
