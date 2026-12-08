# Full typed PYQ catalog scope audit — 2026-12-08

Source: `data/quizzes/typed-pyq-catalog.json` on default branch, read on 2026-12-08. This is a **catalog arithmetic audit**, not an independent original-paper, official-key, or live-deployment verification. Catalog `updatedOn`: 2026-12-07.

| Catalog family (ID prefix) | Entries | Listed typed | Listed scorable | Listed ungraded |
| --- | ---: | ---: | ---: | ---: |
| TNPSC | 50 | 6,700 | 2,387 | 4,313 |
| TNUSRB | 5 | 700 | 380 | 320 |
| UPSC (excluding CDS) | 11 | 1,080 | 0 | 1,080 |
| CDS | 31 | 3,320 | 0 | 3,320 |
| **Total** | **97** | **11,800** | **2,767** | **9,033** |

Classification uses `id` prefixes: `upsc-combined-defence` is CDS, other `upsc` is UPSC, `tnusrb` is TNUSRB, and `tnpsc` is TNPSC. These are catalog entries, **not necessarily distinct original papers**: sections and adapted/derived study entries can appear separately. “Typed” and “scorable” are self-reported catalog fields; they do **not** establish verbatim source certification or correctness of a booklet-series answer key. “Ungraded” is `typed - scorable`, not proof that an official answer is unavailable.

The separate eight-paper `pyq-scoring-review.json` audit reports 1,420 playable, 1,156 provisionally scorable, 264 ungraded; **do not substitute that subset for the full catalog**. The 200 unmapped TNPSC Group I 2026 positions and the disputed TNUSRB SI 2020 original booklet figures remain blocked. Earlier source reviews and newer scored TNPSC Group II/IV subsets should be consulted before choosing work; do not reprocess a blocked source without new primary evidence.

## Next validation gate

1. Reconcile each catalog `scorable` count against actual quiz JSON and a valid displayed answer option, preserving dropped/ALL positions.
2. Independently verify original question/option/figure transcription and official final answer key **for the same booklet series** before changing grading eligibility. Tentative or third-party keys cannot establish final scoring.
3. Prioritize existing TNPSC scored subsets for regression tests, then a source-accessible ungraded paper; avoid the blocked 2020 SI visuals until authentic scans are available.
4. Update this full-catalog audit and the eight-paper audit separately after material changes. Record newly typed, source-validated, scorable, and **live-verified published** counts independently.

## This checkpoint

Newly typed: **0**. Newly original-source validated: **0**. Newly scorable: **0**. Newly live-verified published: **0**. No official answers were inferred or enabled. Live `https://clearexams.ink/pyq-scoring-review.html` was inaccessible through the verification service; a local repository clone also failed because DNS resolution of github.com was unavailable, so Node/browser tests could not be run here. Deployment remains unverified.
