#!/usr/bin/env node
// Fail closed: an official key transcription is NOT a certified booklet-series crosswalk.
const fs = require('node:fs');
const path = require('node:path');
const file = path.join(__dirname, '..', 'data/quizzes/tnpsc-group1-2022-final-key-source.json');
const d = JSON.parse(fs.readFileSync(file, 'utf8'));
const fail = message => { throw new Error('TNPSC Group I 2022 key-source audit: ' + message); };
if (d.paperId !== 'tnpsc-group-i-2022-preliminary-general-studies' || d.bookletCode !== 'CCS1P/22') fail('unexpected paper');
if (d.questionCount !== 200 || !Array.isArray(d.answers) || d.answers.length !== 200) fail('expected 200 key positions');
if (d.mappingStatus !== 'unapproved-version-crosswalk' || d.scoringEnabled !== false) fail('unapproved series mapping must remain unscorable');
const allowed = /^(?:[ABCD]|ALL|[ABCD](?:\/[ABCD]){1,3})$/;
d.answers.forEach((answer, index) => {
  if (typeof answer !== 'string' || !allowed.test(answer)) fail('invalid key cell at Q' + (index + 1));
  if (answer.includes('/')) {
    const values = answer.split('/');
    if (new Set(values).size !== values.length || values.join('') !== [...values].sort().join('')) fail('invalid multi-answer cell at Q' + (index + 1));
  }
});
const positions = predicate => d.answers.flatMap((v, i) => predicate(v) ? [i + 1] : []);
for (const [field, actual] of Object.entries({
  all: positions(v => v === 'ALL'),
  multipleAccepted: positions(v => v.includes('/'))
})) {
  const recorded = d.exceptions?.[field];
  if (!Array.isArray(recorded) || JSON.stringify(recorded) !== JSON.stringify(actual)) fail('exception positions mismatch: ' + field);
}
if (d.printedKeyVersion !== 'A' || d.paperSeries !== 'β') fail('source/key series identification changed: reauthenticate crosswalk');
console.log('PASS: 200 key cells and exception positions internally consistent; scoring remains disabled pending full booklet-series authentication.');
