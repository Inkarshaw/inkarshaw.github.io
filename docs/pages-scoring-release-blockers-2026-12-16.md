# ClearExams Pages release — 16 December 2026

This branch does not change any quiz answers, grading behavior or live routes, and is not ready to deploy.

## Verified locally

- Catalog arithmetic and status/route rules pass for 91 entries using `node scripts/audit-pyq-catalog-integrity.cjs`.
- `node tests/test_tnpsc_g1_2011_typed.mjs` retains checks for the 192 historical grades and tests the disclosed 200-position practice mode.
- `node tests/test_pyq_release_key_inputs.mjs` checks the stored grading inputs for 31 CDS and two SI routes. Both SI pages were also run against the stored data through answer selection, persistence, reload, and submission: 61/61 practice marks, 18 withheld. This is not primary key authentication or production-browser verification.

## Keep the release blocked until these agree

1. The eight-paper review (13 December, 264 exclusions) is being treated as current by the Pages audit and related queue/export checks. Its historical counts and question-level exclusions need to be retained as such. Current scoring must separately account for practice credit in Group IV 2022/2024/2025 and Group I 2011, and for the Group I 2026 ungraded versus tentative-preview routes. Do not advance the audit date to make the test pass.
2. Group II/IIA 2024 catalog entries advertise the reviewed subsets (Tamil 74, English 61, GS 74), but point to new full-paper routes whose current scoring code consumes 100 key slots per section. Establish separately labeled practice and reviewed-subset routes/counts, and keep the reviewed text/key/exclusion tests for the subsets.
3. Update and run the CDS library smoke test against the current archive and typed-catalog routes without conflating ungraded GK and scored English/Mathematics. Run all Pages gates on current main before merging or publishing.

## After a green publish

Verify the free Group IV diagnostic and newer SI 2022, SI 2023 and CDS quiz routes on clearexams.ink; exercise answer, refresh/resume, and submission. At the check for this note, the diagnostic returned 200 and the three new quiz routes returned 404. SI 2025 remains a separate paper requiring booklet-series alignment and primary final-key verification before final scoring.
