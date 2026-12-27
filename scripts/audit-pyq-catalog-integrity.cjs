#!/usr/bin/env node
// Catalog arithmetic only: this does NOT certify original text, official keys, or live scoring.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const catalog = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data/quizzes/typed-pyq-catalog.json'), 'utf8'));
const fail = msg => { throw new Error('PYQ catalog integrity: ' + msg); };
if (catalog.schemaVersion !== 1) fail('unsupported or missing catalog schema version');
if (typeof catalog.updatedOn !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(catalog.updatedOn) ||
    Number.isNaN(Date.parse(catalog.updatedOn + 'T00:00:00Z')) ||
    new Date(catalog.updatedOn + 'T00:00:00Z').toISOString().slice(0, 10) !== catalog.updatedOn)
  fail('invalid catalog updatedOn date');
if (!Array.isArray(catalog.entries)) fail('missing entries');
// Explicit statuses prevent an unreviewed key label from silently bypassing the scoring gate.
// These are legacy provisional categories, NOT proof of authenticated final answers.
const knownKeyStatuses = new Set([
  'tentative-only', 'not-graded', 'official-key-mapped-provisional',
  'official-key-mapped-indicative', 'series-c-final-mirror-review',
  'provisional-secondary', 'provisional-mirrored',
  'official-key-mapped-provisional-partial',
  'editorial-practice-only', 'mirrored-key-mapped-indicative', 'provisional-secondary-and-editorial',
  'mirrored-key-with-editorial-practice-adaptations', 'revised-mirror-practice'
]);
const ids = new Set();
const totals = { entries: 0, typed: 0, scorable: 0, ungraded: 0 };
for (const entry of catalog.entries) {
  if (typeof entry.id !== 'string' || !entry.id.trim() || ids.has(entry.id)) fail('missing/duplicate id: ' + entry.id);
  ids.add(entry.id);
  if (!knownKeyStatuses.has(entry.keyStatus)) fail('unknown or missing key status: ' + entry.id);
  if (entry.keyStatus === 'revised-mirror-practice' || entry.revisedPracticeLink !== undefined) {
    if (entry.id !== 'tnusrb-si-2025-open-series-b' || entry.keyStatus !== 'revised-mirror-practice' ||
        entry.link !== 'tnusrb-si-2025-quiz.html' ||
        entry.revisedPracticeLink !== 'tnusrb-si-2025-revised-quiz.html' ||
        entry.typed !== 140 || entry.total !== 140 || entry.scorable !== 0 ||
        entry.practiceOnlyScorable !== 129 || entry.legacyPracticeOnlyScorable !== 140 ||
        !/revised-key mirror/i.test(entry.sourceStatus) || !/Official-host and independent verbatim certification pending/i.test(entry.sourceStatus))
      fail('revised SI practice must remain separately routed and not official-scored: ' + entry.id);
    const bank = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data/quizzes/tnusrb-si-2025-series-b-revised.json'), 'utf8'));
    if (bank.id !== 'tnusrb-si-2025-open-series-b-revised' || bank.standardScorable !== 0 ||
        bank.officialHostAuthenticated !== false || bank.verbatimCertified !== false ||
        bank.questions?.length !== 140 || bank.questions.filter(q=>q.scoreEligible).length !== 129 ||
        bank.excluded?.length !== 11 || !bank.questions.filter(q=>!q.scoreEligible).every(q=>q.practiceAnswer===null))
      fail('revised-key question-bank guard: ' + entry.id);
  }
  if (entry.fullPaperPracticeLink !== undefined &&
      (!/^tnpsc-group-ii-iia-\d{4}-/.test(entry.id) ||
       !new RegExp('^pyq-group2-' + entry.year + '-(?:ta|en)-full[.]html$').test(entry.fullPaperPracticeLink) ||
       entry.fullPaperPracticeLink === entry.link))
    fail('full-paper practice must be separate from reviewed subset: ' + entry.id);
  // A catalog entry must open a local quiz, not an external URL or a parent path.
  // For bulk-reader entries, the query parameter must select this exact paper ID.
  if (typeof entry.link !== 'string' || !entry.link.trim() ||
      !/^[a-z0-9][a-z0-9/_-]*\.html(?:\?[a-z0-9_=&%.-]+)?$/i.test(entry.link) ||
      entry.link.includes('..'))
    fail('invalid or unsafe quiz link: ' + entry.id);
  // A syntactically valid URL is still unusable if its target HTML is absent.
  // Validate companion ungraded readers as well as the primary quiz link.
  for (const [field, link] of [['link', entry.link], ['ungradedLink', entry.ungradedLink], ['fullPaperPracticeLink', entry.fullPaperPracticeLink], ['revisedPracticeLink', entry.revisedPracticeLink]]) {
    if (link === undefined && field !== 'link') continue;
    if (typeof link !== 'string' ||
        !/^[a-z0-9][a-z0-9/_-]*\.html(?:\?[a-z0-9_=&%.-]+)?$/i.test(link) ||
        link.includes('..')) fail('invalid ' + field + ': ' + entry.id);
    const target = link.split('?')[0];
    if (!fs.existsSync(path.join(__dirname, '..', target)))
      fail('missing ' + field + ' HTML target (' + target + '): ' + entry.id);
    if (link.startsWith('pyq-bulk-reader.html?')) {
      const params = new URLSearchParams(link.split('?')[1]);
      if (params.get('paper') !== entry.id || [...params.keys()].some(key => key !== 'paper'))
        fail(field + ' bulk reader paper ID mismatch: ' + entry.id);
    }
  }
  if (entry.link.startsWith('pyq-bulk-reader.html?')) {
    const params = new URLSearchParams(entry.link.split('?')[1]);
    if (params.get('paper') !== entry.id || [...params.keys()].some(key => key !== 'paper'))
      fail('bulk reader link/paper ID mismatch: ' + entry.id);
  }
  if (!['TNPSC', 'TNUSRB', 'UPSC', 'CDS'].includes(entry.exam)) fail('out-of-scope exam: ' + entry.id);
  for (const field of ['total', 'typed', 'scorable']) {
    if (!Number.isSafeInteger(entry[field]) || entry[field] < 0) fail('invalid ' + field + ': ' + entry.id);
  }
  if (entry.typed > entry.total || entry.scorable > entry.typed) fail('count bounds: ' + entry.id);
  if (entry.practiceOnlyScorable !== undefined &&
      (!Number.isSafeInteger(entry.practiceOnlyScorable) ||
       entry.practiceOnlyScorable < 0 || entry.practiceOnlyScorable + entry.scorable > entry.typed))
    fail('practice-only coverage must not overlap mapped scores: ' + entry.id);
  if (entry.keyStatus === 'editorial-practice-only') {
    if (entry.scorable !== 0 || entry.exam !== 'TNPSC' ||
        !/^tnpsc-g1-\d{4}$/.test(entry.id) ||
        !Number.isSafeInteger(entry.practiceOnlyScorable) ||
        entry.practiceOnlyScorable < 1 || entry.practiceOnlyScorable > entry.typed)
      fail('editorial practice must remain separate from standard scoring: ' + entry.id);
  }
  if (['mirrored-key-mapped-indicative','provisional-secondary-and-editorial','mirrored-key-with-editorial-practice-adaptations'].includes(entry.keyStatus)) {
    if (!entry.id.startsWith('upsc-combined-defence-services-') ||
        !['UPSC','CDS'].includes(entry.exam) ||
        !/^pyq-cds-(i|ii)-\d{4}-(english|mathematics)-scored\.html$/.test(entry.link) ||
        !Number.isSafeInteger(entry.scorable) || entry.scorable < 1 ||
        typeof entry.sourceStatus !== 'string' || !/mirror|secondary|editorial|coaching|final key.*pending|official key.*pending|primary key.*pending|inaccessible/i.test(entry.sourceStatus))
      fail('CDS provisional scoring requires a matched practice route and source disclosure: ' + entry.id);
  }
  if (!Number.isSafeInteger(entry.year) || entry.year < 1900 || entry.year > 2100) fail('invalid exam year: ' + entry.id);
  if (entry.keyStatus === 'not-graded' || entry.keyStatus === 'tentative-only') {
    if (entry.scorable !== 0) fail('unverified answer key cannot score: ' + entry.id);
  }
  const expectedExam = entry.id.startsWith('upsc-combined-defence') ? 'CDS'
    : entry.id.startsWith('upsc') ? 'UPSC'
    : entry.id.startsWith('tnusrb') ? 'TNUSRB'
    : entry.id.startsWith('tnpsc') ? 'TNPSC' : null;
  // CDS papers are currently catalogued under the UPSC umbrella in legacy records.
  // Accept that existing taxonomy until a separately validated migration is made.
  if (expectedExam === 'CDS' ? !['CDS', 'UPSC'].includes(entry.exam) : expectedExam !== entry.exam)
    fail('paper ID/exam family mismatch: ' + entry.id);
  totals.entries++;
  totals.typed += entry.typed;
  totals.scorable += entry.scorable;
  totals.ungraded += entry.typed - entry.scorable;
}
console.log(JSON.stringify({ status: 'catalog-arithmetic-only', ...totals }, null, 2));
