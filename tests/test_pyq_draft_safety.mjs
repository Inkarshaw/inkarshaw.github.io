// Machine-extracted PYQ drafts must never be mistaken for source-certified, scorable questions.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const index = JSON.parse(readFileSync(new URL('../data/quizzes/pyq-reader-drafts/index.json', import.meta.url), 'utf8'));
assert.equal(index.draftOnly, true, 'draft index must remain draft-only');
assert.equal(index.gradingEnabled, false, 'draft index must not enable grading');
assert(Array.isArray(index.entries), 'missing draft entries');
const ids = new Set();
for (const entry of index.entries) {
  assert(typeof entry.id === 'string' && entry.id.trim(), 'missing draft ID');
  assert(!ids.has(entry.id), 'duplicate draft ID: ' + entry.id);
  ids.add(entry.id);
  assert.equal(entry.ungraded, true, entry.id + ': machine draft marked graded');
  assert(typeof entry.sourcePdf === 'string' && /^https:\/\//.test(entry.sourcePdf), entry.id + ': missing source PDF');
  assert(Number.isSafeInteger(entry.totalPdfPages) && entry.totalPdfPages > 0, entry.id + ': invalid PDF page count');
  assert(Number.isSafeInteger(entry.textPages) && entry.textPages >= 0 && entry.textPages <= entry.totalPdfPages, entry.id + ': invalid extracted page count');
  assert(!/departmental/i.test([entry.id, entry.exam, entry.paperName].join(' ')), entry.id + ': departmental exam excluded');
}
assert(index.availablePapers >= 0 && index.sourcePapersChecked >= index.availablePapers, 'invalid source coverage counts');
console.log('PASS: ' + ids.size + ' unique ungraded machine-extracted source drafts; no grading enabled.');
