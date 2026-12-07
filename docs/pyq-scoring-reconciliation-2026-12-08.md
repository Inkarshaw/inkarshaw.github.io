# PYQ scoring reconciliation checkpoint — 2026-12-08

## Live data vs historical narrative

Directly fetched from repository default branch on 8 December 2026:

- `data/quizzes/pyq-scoring-review.json`: 8 papers, 1,420 playable, **1,156 provisionally scorable**, **264 ungraded**, 200 unmapped Group I 2026, 31 ALL exclusions, **33 disputes**.
- `data/quizzes/typed-pyq-catalog.json`: the eight corresponding entries total **1,156 scorable** (0+192+196+196+192+129+116+135).
- `pyq-scoring-review.html` and `assets/js/pyq-scoring-review.js` currently agree with those JSON values.
- Older editorial documentation, notably `docs/pyq-scoring-verification-2026-11-13.md`, claims 1,157/263/32. **That claim is not reflected in the active machine-readable scoring data.** Do not propagate it as a verified current tally.

## Precise discrepancy to investigate

The active 2020 TNUSRB SI paper has 8 source disputes and 129 scorable, whereas the historical documentation says 7 disputes (implying one additional scorable question). Resolve by comparing the exact original-numbered item, options/figures, booklet series and official key. Do not alter scoring to force totals to match a narrative.

## Gate for next run

1. Inspect the eight 2020 SI dispute records and corresponding actual quiz eligibility, focusing on whether any one was legitimately resolved in an earlier patch but omitted from the audit ledger.
2. If source and key independently support a correction, update quiz, review JSON, typed catalog, queue CSV, public summary, and tests in one consistent change.
3. Otherwise preserve 1,156/264/33 and mark the older narrative as historical/unreconciled.
4. The 200 Group I 2026 mappings remain ungraded until matched against TNPSC's authentic tick-marked specimen.

No additional answers were authenticated or made scorable in this checkpoint. The project is incomplete. Website delivery was not independently confirmed (public domain inaccessible to the verification tool).
