// Regression checks for the 39 included G2E/15 study items.
// Run: node tests/tnpsc-group2-2015-ge-scoring.test.cjs
// This is NOT a browser/end-to-end or official source-fidelity test.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const data = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/quizzes/tnpsc-group2-2015-ge-scored.json'), 'utf8'));
const letters = ['A','B','C','D'];
const progress = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/quizzes/tnpsc-group2-2015-ge-source-review-progress.json'), 'utf8'));
assert.equal(progress.paperId, data.id, 'progress must refer to the scored paper');
assert.equal(progress.booklet, data.booklet);
assert.equal(progress.questionFile, 'data/quizzes/tnpsc-group2-2015-ge-scored.json');
assert.equal(progress.sourcePdf, data.sourcePdf);
assert.equal(progress.finalKey, data.officialFinalKeyUrl);
assert.equal(progress.questionRecords, data.questions.length);
assert.equal(progress.excludedPositions, data.totalSourcePositions - data.questions.length);
assert.equal(progress.officialFinalKeyVerifiedRecordCount, data.questions.length);
assert.equal(progress.officialFinalKeyVersion, 'G2E/15 VERSION KEY - A');
assert.equal(progress.officialFinalKeyIndependentlyAuthenticated, true);
// Verification flags may legitimately become true in later runs; require traceable evidence.
assert.equal(typeof progress.liveQuizScoringVerified, 'boolean');
assert.equal(typeof progress.latestRun.liveDeploymentVerified, 'boolean');
if (progress.liveQuizScoringVerified) {
 assert(typeof progress.liveQuizScoringEvidenceUrl === 'string' && /^https:\/\//.test(progress.liveQuizScoringEvidenceUrl), 'browser scoring certification requires evidence URL');
}
if (progress.latestRun.liveDeploymentVerified) {
 assert(typeof progress.latestRun.liveDeploymentEvidenceUrl === 'string' && /^https:\/\//.test(progress.latestRun.liveDeploymentEvidenceUrl), 'live production certification requires evidence URL');
}
assert.deepEqual(progress.remainingSourceTextReview, []);
const reviewed = progress.previouslyReportedSourceTextCorrections;
assert.equal(new Set(reviewed).size, reviewed.length, 'duplicate source-review positions');
assert.deepEqual([...reviewed].sort((a,b)=>a-b), data.questions.map(q=>q.number).sort((a,b)=>a-b), 'review ledger must match included original question numbers');
assert.equal(data.schemaVersion,1);
assert.equal(data.booklet,'G2E/15');
assert.equal(data.questions.length,39);
assert.equal(data.totalSourcePositions,100);
const numbers = new Set();
for(const q of data.questions){
 assert(Number.isInteger(q.number) && q.number>=1 && q.number<=100);
 assert(!numbers.has(q.number), 'duplicate original question '+q.number);
 numbers.add(q.number);
 assert(Number.isInteger(q.sourcePdfPage) && q.sourcePdfPage>=1);
 assert(typeof q.text==='string' && q.text.trim());
 assert.deepEqual(Object.keys(q.options).sort(),letters);
 for(const key of letters)assert(typeof q.options[key]==='string' && q.options[key].trim());
 assert(letters.includes(q.answer));
}
function grade(answers){
 const attempted=data.questions.filter(q=>letters.includes(answers[q.number])).length;
 const correct=data.questions.filter(q=>answers[q.number]===q.answer).length;
 return {attempted,correct,incorrect:attempted-correct,blank:data.questions.length-attempted};
}
const correct=Object.fromEntries(data.questions.map(q=>[q.number,q.answer]));
const wrong=Object.fromEntries(data.questions.map(q=>[q.number,letters[(letters.indexOf(q.answer)+1)%4]]));
assert.deepEqual(grade({}),{attempted:0,correct:0,incorrect:0,blank:39});
assert.deepEqual(grade(correct),{attempted:39,correct:39,incorrect:0,blank:0});
assert.deepEqual(grade(wrong),{attempted:39,correct:0,incorrect:39,blank:0});
assert.deepEqual(grade({[data.questions[0].number]:data.questions[0].answer}),{attempted:1,correct:1,incorrect:0,blank:38});
console.log('PASS: 39 unique items, schema/options, four scoring cases; 61 source positions remain excluded.');
