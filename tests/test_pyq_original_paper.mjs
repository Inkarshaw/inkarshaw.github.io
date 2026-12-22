// Verify complete original PDF companion quizzes without misleading transcription or auto-scoring claims.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const allOriginalPapers=JSON.parse(read('data/quizzes/original-paper-practice.json'));
const newGroupIPapers=allOriginalPapers.papers.filter(p=>p.exam==='Group I');
assert.deepEqual(newGroupIPapers.map(p=>p.year).sort((a,b)=>a-b),
 [2015,2017,2019,2021,2022,2024,2025,2026],
 'New Group I original-PDF companion sessions');
for(const p of newGroupIPapers){
 assert.equal(p.questionCount,200);
 const expectedKeyStatus={2015:'official-final-key-GS0811-omega',2024:'official-final-key-mapped-subject-003'};
 assert.equal(p.answerKeyStatus,expectedKeyStatus[p.year]??'official-pdf-only','Group I companion key status must match the recorded official source mapping');
 assert.equal(p.transcriptionStatus,'not-transcribed');
 assert.equal(p.optionLetters.length,p.year<=2019?4:5);
 assert.match(p.paperUrl,/^https:\/\/(?:www\.)?tnpsc\.gov\.in\/.*\.pdf$/i);
 assert.ok(p.answerKeyUrl.startsWith('https://www.tnpsc.gov.in/'));
}

import './test_typed_only_pyq.mjs';
