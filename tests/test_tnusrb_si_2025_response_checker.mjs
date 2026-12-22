import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const dataPath='data/quizzes/tnusrb-si-2025-main-preliminary-key.json';
const data=JSON.parse(read(dataPath));
const proof=data.wholePaperCrossCheck;
assert.equal(proof.preliminaryCellsMatched,560);
assert.equal(proof.seriesBQuestionPageLinksMatched,140);
assert.deepEqual(proof.visuallyResolvedOcrMisses,[113,118,123]);
assert.equal(data.finalKeyMapped,false);
assert.equal(data.standardScorable,0);
assert.equal(data.typedQuestions,0);

import './test_typed_only_pyq.mjs';
