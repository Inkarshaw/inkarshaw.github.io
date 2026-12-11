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

## Deployment verification checkpoint — 2026-12-09 18:25 IST

GitHub Actions was queried for default-branch commit `62196aa0d0b6866209377ab88712a436e75a4418` (the commit adding full PYQ scoring reconciliation to the Pages build). The push-triggered runs have completed successfully:

- [GitHub Pages deployment workflow](https://github.com/Inkarshaw/inkarshaw.github.io/actions/runs/48295273136): completed, success.
- [ClearExams site health](https://github.com/Inkarshaw/inkarshaw.github.io/actions/runs/48295273164): completed, success.
- [Sitemap file existence check](https://github.com/Inkarshaw/inkarshaw.github.io/actions/runs/48295273252): completed, success.

The public `https://clearexams.ink/` endpoint could not be independently opened in this verification environment; successful GitHub Actions alone does not certify live question delivery or browser-level scoring. Do not set `liveDomainVerified` or increment live-verified publication counts based on CI success.

**This checkpoint delta:** newly typed **0**, independently source-validated **0**, newly certified scorable **0**, independently live-verified published **0**. Catalog remains **11,800 typed / 2,767 provisionally scorable / 9,033 ungraded** (repository-reported, not independently certified). The eight-paper subset remains **1,156 provisionally scorable / 264 ungraded**. Next actionable work: select a source-accessible ungraded paper outside the blocked Group I 2026 and SI 2020 figure/series cases, compare its original question/option order to the matching final key, and add deterministic scoring tests before changing counts.

## Deployment recovery verification — 2026-12-10 21:16 IST

Checked default-branch HEAD `c7db22b836f11531808d6c6b5b1e22b76e5efc38` and its push-triggered workflows. All three **completed successfully**: [Pages build/deploy](https://github.com/Inkarshaw/inkarshaw.github.io/actions/runs/48573345671), [site health](https://github.com/Inkarshaw/inkarshaw.github.io/actions/runs/48573345592), and [sitemap check](https://github.com/Inkarshaw/inkarshaw.github.io/actions/runs/48573345775). This resolves the previously failing homepage/commercial-readiness CI gate for that commit, but does **not** establish browser-level PYQ delivery. Independent retrieval of `https://clearexams.ink/` still failed in the verification environment. The current checkpoint-document commit itself requires separate workflow verification.

Latest repository history also includes [2022 bilingual Q1–66 second-pass proofreading](https://github.com/Inkarshaw/inkarshaw.github.io/commit/1164ead284bd1a85cdb98f315078a2a57c911bf2) and its [66-question validation record](https://github.com/Inkarshaw/inkarshaw.github.io/commit/be2bbbb313b7d0637b3bd8d4ba5a9a6a2c21afee). Those are **pre-existing changes**, not new certifications this run; remaining Q67–200 need second-pass review, and provisional grading must not be upgraded without the matching official final-key series. Avoid repeating already compared CDS II 2019 GK Series B Q1–20; select Q21 onward or a different source-ready ungraded paper if its official key is available.

**This run's question delta:** newly typed **0**, independently original-source validated **0**, newly certified scorable **0**, independently live-verified published **0**. Last catalog baseline remains **97 entries / 11,800 typed / 2,767 provisionally scorable / 9,033 ungraded**; not recalculated from all quiz files this run. No departmental examinations are included. The project remains incomplete.

## Latest deployment evidence — 2026-12-10 22:22 IST

Verified push workflows for checkpoint commit [`a1e77cf`](https://github.com/Inkarshaw/inkarshaw.github.io/commit/a1e77cfb63fec13bf2d4a1eec00576ab9a5f2a89): [Pages success](https://github.com/Inkarshaw/inkarshaw.github.io/actions/runs/48584667118), [site health success](https://github.com/Inkarshaw/inkarshaw.github.io/actions/runs/48584667216), and [sitemap success](https://github.com/Inkarshaw/inkarshaw.github.io/actions/runs/48584667059). Also checked the subsequent current-affairs commit [`7631a64`](https://github.com/Inkarshaw/inkarshaw.github.io/commit/7631a648f59868c10409d418dfaeb891c559e5cb): [Pages success](https://github.com/Inkarshaw/inkarshaw.github.io/actions/runs/48588079344), [site health success](https://github.com/Inkarshaw/inkarshaw.github.io/actions/runs/48588079239), and [sitemap success](https://github.com/Inkarshaw/inkarshaw.github.io/actions/runs/48588079315). These prove successful GitHub workflows, **not** independent browser-level question publication. Direct access to `https://clearexams.ink/` again failed; do not increment live-verified publication counts.

No primary-source booklet/key crosswalk was authenticated this run; no quiz data or scoring flags were changed. Newly typed **0**, newly original-source validated **0**, newly certified scorable **0**, independently live-verified published **0**. The 97-entry catalog's last reported counts remain **11,800 typed / 2,767 provisional scorable / 9,033 ungraded**, not recalculated this run. For the next content batch, prioritize source-ready ungraded questions with an official booklet-matched final key; do not repeat blocked or previously reviewed ranges. Project remains incomplete.

## Automated catalog arithmetic guard — 2026-12-10 23:19 IST

Added [`scripts/audit-pyq-catalog-integrity.cjs`](../scripts/audit-pyq-catalog-integrity.cjs) in commit [`146b47f`](https://github.com/Inkarshaw/inkarshaw.github.io/commit/146b47f55de904dcb14f500e497dc785304ff6d1). A connector-side independent evaluation of the current catalog with equivalent checks found **97 unique in-scope entries, 11,800 typed, 2,767 provisionally scorable, 9,033 ungraded**, with no duplicate IDs, invalid count bounds or out-of-scope exam labels. This verifies catalog **arithmetic only**, not original text, official key mappings or quiz scoring. The new Node script has **not yet been executed by CI**; do not describe it as a passing CI test.

Verified the preceding `f890aaf` push workflows all completed successfully: [Pages](https://github.com/Inkarshaw/inkarshaw.github.io/actions/runs/48598318838), [site health](https://github.com/Inkarshaw/inkarshaw.github.io/actions/runs/48598316550), [sitemap](https://github.com/Inkarshaw/inkarshaw.github.io/actions/runs/48598316118). The public domain remains inaccessible to the independent web retrieval tool. New question delta: **0 typed, 0 original-source certified, 0 newly certified scorable, 0 independently live-verified published**. New script/checkpoint commits require their own workflow checks. Next work: wire the arithmetic script into CI, then compare source-ready ungraded questions with authenticated final keys; avoid repeated blocked paper ranges.

## CI and source-readiness checkpoint — 2026-12-11 13:19 IST

Verified push-triggered workflows for commit [843f5e3](https://github.com/Inkarshaw/inkarshaw.github.io/commit/843f5e3ff2a99a595f77022a87df83dcc95db1ea): [PYQ catalog integrity](https://github.com/Inkarshaw/inkarshaw.github.io/actions/runs/48731683960), [Pages deployment](https://github.com/Inkarshaw/inkarshaw.github.io/actions/runs/48731683840), [site health](https://github.com/Inkarshaw/inkarshaw.github.io/actions/runs/48731683937), and [sitemap](https://github.com/Inkarshaw/inkarshaw.github.io/actions/runs/48731683831) all completed with success. The public PYQ scoring review page could not be independently retrieved; this is **not** live question or browser scoring verification.

Read the eight-paper scoring ledger and the full-catalog audit again. The eight-paper ledger still reports 1,420 playable / 1,156 provisionally scorable / 264 ungraded, including eight disputed TNUSRB SI 2020 positions and 200 unmapped TNPSC Group I 2026 positions. The full catalog's last audited arithmetic remains 97 entries / 11,800 typed / 2,767 provisionally scorable / 9,033 ungraded; these figures are **not newly source-certified**. Do not upgrade the historical 1,157 claim or enable answers for disputed questions.

**Next non-repeated content batch:** Resume TNPSC Group IV 2022 **Q67–200 second-pass original bilingual text/figure comparison**, starting Q67, only when its authentic source scan is accessible. Q1–66 already have an earlier proofreading record; do not reprocess them. Separately, CDS II 2019 GK Series B **Q21 onward** is eligible for review if both original question booklet and its matching official final key are accessible; Q1–20 were already compared. If neither primary-source pair can be retrieved, switch to another source-ready ungraded paper instead of guessing. Exclude departmental exams. Source and booklet-key verification, schema tests, scoring regression, and live browser delivery must precede any certified-scorable or published increment.

**This run delta:** newly typed 0; newly original-source validated 0; newly certified scorable 0; independently live-verified published 0. No quiz answer or grading flag changed. CI is confirmed for 843f5e3 only; the checkpoint commit itself awaits separate verification. Project incomplete.
