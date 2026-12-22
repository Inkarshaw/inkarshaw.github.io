import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const dataPath='data/quizzes/tnusrb-si-2022-series-c-final-mirror-key.json';
const data=JSON.parse(read(dataPath));
assert.equal(data.bookletSeries,'C');
assert.equal(data.officialHostAuthenticated,false);
assert.equal(data.rows.length,140);
assert.equal(data.rows.filter(r=>r.typedPracticeAccepted.length===0).length,18);
const alternative=Object.fromEntries(data.rows.filter(r=>r.mirroredFinalAccepted.length>1).map(r=>[r.number,r.mirroredFinalAccepted.join('')]));
assert.deepEqual(alternative,{37:'BC',68:'ABC',74:'CD',133:'AC'});

import './test_typed_only_pyq.mjs';
