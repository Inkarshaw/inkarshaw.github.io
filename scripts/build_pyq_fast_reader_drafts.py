#!/usr/bin/env python3
"""Produce a browser-readable, explicitly unverified PYQ page-text shelf.

Input is the finished fast PDF extraction artifact. Entire source PDFs were
traversed by that job. Only PDFs with readable text layers are exposed, and
conservatively separated MCQ candidates may be retained as ungraded study text.
This module NEVER publishes verified PYQ quizzes or final-key scores.
"""
from __future__ import annotations
import argparse
import json
from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parent))
from pyq_conservative_mcq import parse_pages, expected_count

ROOT = Path(__file__).resolve().parents[1]

def build(source: Path, dest: Path, min_pages: int = 10) -> dict:
    manifest = json.loads((source / "index.json").read_text(encoding="utf-8"))
    if manifest.get("gradingEnabled") is not False or not manifest.get("draftOnly"):
        raise ValueError("Only ungraded source-labelled PDF drafts are accepted")
    dest.mkdir(parents=True, exist_ok=True)
    # Preserve previously published drafts on a failed or partial source run.
    existing_index = dest / "index.json"
    old = json.loads(existing_index.read_text(encoding="utf-8")) if existing_index.is_file() else {}
    entries_by_id = {e["id"]: e for e in old.get("entries", []) if isinstance(e.get("id"), str) and e.get("file") == e["id"] + ".json" and (dest / e["file"]).is_file()}
    entries = []
    for paper in manifest.get("papers", []):
        if paper.get("status") != "extracted-unverified":
            continue
        filename = paper.get("file", "")
        if not filename.endswith(".json") or "/" in filename or "\\" in filename:
            continue
        draft_path = source / filename
        if not draft_path.is_file():
            continue
        draft = json.loads(draft_path.read_text(encoding="utf-8"))
        if draft.get("sourcePdf") != paper.get("url") or draft.get("id") != paper.get("id"):
            raise ValueError("Original PDF and fast-extraction identity mismatch")
        good_pages = [
            {"pdfPage": page["pdfPage"], "text": page["text"],
             "method": page.get("method", "pdf-text-layer"),
             "sourceRegions": page.get("sourceRegions", [])}
            for page in draft.get("pages", [])
            if isinstance(page.get("pdfPage"), int)
            and isinstance(page.get("text"), str) and len(page["text"].strip()) >= 30
        ]
        if len(good_pages) < min_pages:
            continue
        candidates = parse_pages(draft["id"], good_pages)
        clean = {
            "schemaVersion": 1, "id": draft["id"],
            "exam": draft["exam"], "year": draft["year"],
            "sourcePdf": draft["sourcePdf"],
            "sourceFilename": draft.get("sourceFilename"),
            "sourceTextKind": "unverified-original-pdf-text-layer-page-draft",
            "draftOnly": True, "officialFinalKeyMapped": False, "grading": "disabled",
            "questionCandidates": candidates,
            "pages": good_pages,
            "stats": {"pages": len(draft.get("pages", [])), "textPages": len(good_pages),
                      "machineCandidateCount": len(candidates), "expectedQuestionCount": expected_count(draft["id"]),
                      "coordinateColumnPages": sum(len(p.get("sourceRegions", [])) == 2 for p in good_pages),
                      "unreadablePages": [p["pdfPage"] for p in draft.get("pages", []) if not any(g["pdfPage"] == p["pdfPage"] for g in good_pages)]},
            "notes": "Unverified PDF text layer or OCR; displayed by original PDF page, NOT a complete numbered MCQ quiz. Equations, Tamil, choices, tables, figures and column order may be corrupted. No guesses, grading or source certification.",
        }
        out_name = draft["id"] + ".json"
        target = dest / out_name
        if target.is_file():
            prior = json.loads(target.read_text(encoding="utf-8"))
            # Never replace curated questions or higher-quality existing page recovery.
            prior_generated = prior.get("sourceTextKind") == "unverified-original-pdf-page-text-draft"
            if (prior.get("questionCandidates") and not prior_generated) or len(prior.get("pages", [])) > len(good_pages):
                continue
            if prior_generated:
                # Preserve manually recovered/fixed source blocks and the exclusion
                # ledger. New coordinate candidates can fill previously absent
                # numbers, never silently overwrite earlier reviewed text.
                prior_stats = prior.get("stats", {})
                excluded = {x["number"] for x in prior_stats.get("excludedSourceCandidates", [])}
                merged = {q["number"]: q for q in candidates if q["number"] not in excluded}
                merged.update({q["number"]: q for q in prior.get("questionCandidates", []) if q["number"] not in excluded})
                candidates = sorted(merged.values(), key=lambda q: q["number"])
                clean["questionCandidates"] = candidates
                clean["stats"]["machineCandidateCount"] = len(candidates)
                for field in ("excludedSourceCandidates", "storedTextBoundaryReview"):
                    if field in prior_stats:
                        clean["stats"][field] = prior_stats[field]
                # Preserve any previously published source pages that were not
                # recovered by this run. Prefer new coordinates on shared pages.
                merged_pages = {p["pdfPage"]: p for p in prior.get("pages", [])}
                merged_pages.update({p["pdfPage"]: p for p in good_pages})
                good_pages = sorted(merged_pages.values(), key=lambda p: p["pdfPage"])
                clean["pages"] = good_pages
                clean["stats"]["textPages"] = len(good_pages)
                clean["stats"]["coordinateColumnPages"] = sum(len(p.get("sourceRegions", [])) == 2 for p in good_pages)
                clean["stats"]["unreadablePages"] = [p["pdfPage"] for p in draft.get("pages", []) if not any(g["pdfPage"] == p["pdfPage"] for g in good_pages)]
        clean["sourceTextKind"] = "unverified-original-pdf-page-text-draft"
        clean["notes"] = "Unverified PDF text or machine OCR. Detected MCQ candidates are partial, not verified original text; compare the source for wording, options, passages and diagrams. No answer key or grading."
        target.write_text(json.dumps(clean, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
        entries.append({
            "id": draft["id"], "exam": draft["exam"], "year": draft["year"],
            "category": paper.get("category"), "paperName": draft.get("sourceFilename"),
            "sourcePdf": draft["sourcePdf"], "file": out_name,
            "textPages": len(good_pages),
            "totalPdfPages": len(draft.get("pages", [])),
            "machineCandidateCount": len(candidates),
            "coordinateColumnPages": clean["stats"]["coordinateColumnPages"],
            "expectedQuestionCount": expected_count(draft["id"]),
            "status": "machine-extracted-page-text-unverified",
            "ungraded": True,
        })
    entries_by_id.update({e['id']: e for e in entries})
    entries = list(entries_by_id.values())
    entries.sort(key=lambda e: (e["category"] or "", e["exam"], -e["year"], e["id"]))
    output = {
        "schemaVersion": 1, "draftOnly": True, "gradingEnabled": False,
        "description": "Machine-extracted source pages and partial, ungraded MCQ candidates. Not certified original text or complete papers.",
        "availablePapers": len(entries),
        # A retained published reader also represents a checked source, even if absent from this run.
        "sourcePapersChecked": len({paper["id"] for paper in manifest.get("papers", []) if isinstance(paper.get("id"), str)} | {entry["id"] for entry in entries}),
        "entries": entries,
    }
    (dest / "index.json").write_text(json.dumps(output, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    # Curated questions, recovery overlays and separately registered readers are not generated files.
    # Do not delete any existing JSON here.
    return output

def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", type=Path, default=ROOT / "data/quizzes/pyq-fast-drafts")
    parser.add_argument("--output", type=Path, default=ROOT / "data/quizzes/pyq-reader-drafts")
    parser.add_argument("--min-readable-pages", type=int, default=10)
    args = parser.parse_args()
    index = build(args.input, args.output, args.min_readable_pages)
    print("Published ungraded typed PDF page drafts:", index["availablePapers"],
          "/", index["sourcePapersChecked"], "source PDFs checked")

if __name__ == "__main__":
    main()
