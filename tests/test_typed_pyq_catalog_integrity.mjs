// Catalog-wide arithmetic and eligibility guard; NOT an official-key or browser certification.
// Run: node tests/test_typed_pyq_catalog_integrity.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const catalog = JSON.parse(readFileSync(new URL('../data/quizzes/typed-pyq-catalog.json', import.meta.url), 'utf8'));
assert.equal(catalog.schemaVersion, 1);
assert(Array.isArray(catalog.entries) && catalog.entries.length > 0);
const ids = new Set();
const totals = { typed: 0, scorable: 0, ungraded: 0 };
const families = new Set();
for (const e of catalog.entries) {
  assert(typeof e.id === 'string' && e.id.trim(), 'missing catalog ID');
  assert(!ids.has(e.id), 'duplicate catalog ID: ' + e.id);
  ids.add(e.id);
  for (const field of ['total', 'typed', 'scorable']) {
    assert(Number.isSafeInteger(e[field]) && e[field] >= 0, e.id + ': invalid ' + field);
  }
  assert(e.scorable <= e.typed && e.typed <= e.total, e.id + ': impossible counts');
  assert(!/departmental/i.test([e.id,e.exam,e.paper].join(' ')), e.id + ': departmental exam out of scope');
  const family = e.id.startsWith('upsc-combined-defence') ? 'CDS'
    : e.id.startsWith('upsc') ? 'UPSC'
    : e.id.startsWith('tnusrb') ? 'TNUSRB'
    : e.id.startsWith('tnpsc') ? 'TNPSC' : null;
  assert(family, e.id + ': unknown exam family');
  families.add(family);
  if (e.keyStatus === 'not-graded' || e.keyStatus === 'tentative-only') {
    assert.equal(e.scorable, 0, e.id + ': cannot mark ungraded/tentative key scorable');
  }
  totals.typed += e.typed;
  totals.scorable += e.scorable;
  totals.ungraded += e.typed - e.scorable;
}
assert.deepEqual([...families].sort(), ['CDS','TNPSC','TNUSRB','UPSC']);
assert.equal(totals.typed, totals.scorable + totals.ungraded);
console.log('PASS: ' + ids.size + ' catalog entries; typed=' + totals.typed +
  ', provisionally scorable=' + totals.scorable + ', ungraded=' + totals.ungraded +
  '. Counts are self-reported; official-key and runtime certification remain separate.');
