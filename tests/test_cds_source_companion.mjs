/* CDS II 2020 original-PDF response-sheet safety and browser interaction test. */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
const root=path.resolve(import.meta.dirname,'..');
const read=p=>readFileSync(path.join(root,p),'utf8');
const coverage=JSON.parse(read('data/quizzes/cds-gk/coverage-gaps-2008-2020.json'));
const source=coverage.slots.find(p=>p.year===2020&&p.session==='II');
assert.equal(source.status,'provisional-english-text-available');
assert.equal(source.paperId,'cds-ii-2020-gk');
assert.equal(source.questionPositions,120);
assert.equal(source.responseSheetPositions,120);
assert.equal(source.sourcePaperId,'cds-ii-2020-gk');
assert.equal(source.officialBookletSeries,'A');
assert.equal(source.officialSourceInspected,true);
assert.equal(source.officialFinalAnswerKeyVerified,false);
assert.equal(source.scoringEnabled,false);
assert.equal(source.originalPaperResponseSheetUrl,'pyq-cds-source.html?paper=cds-ii-2020-gk');
assert.equal(source.officialSourcePdf,'https://www.upsc.gov.in/sites/default/files/QP-CDS2-20-GENERAL_KNOWLEDGE.pdf');

import './test_typed_only_pyq.mjs';
