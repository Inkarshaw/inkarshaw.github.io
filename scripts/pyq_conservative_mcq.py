"""Conservative MCQ candidates from recovered source pages, never an answer key.

Only explicit consecutive question boundaries and complete, unique option labels
are accepted. Raw pages remain available; missing numbers are never invented.
A candidate is a source-reading aid, not a verified transcription.
"""
from __future__ import annotations
import re
from collections import Counter

NUMBER = re.compile(r"(?m)^[ \t]*(?:Q(?:uestion)?\.?[ \t]*(?:No\.?[ \t]*)?)?([1-9]\d{0,2})[ \t]*[.)][ \t]*(?=\S)", re.I)
OPTION = re.compile(r"(?m)(?:^|[ \t]{2,}|(?<=\s)(?=\([A-Da-d]\)))(?:\(([A-Da-d])\)|([A-Da-d])[.)])[ \t]*")
VISUAL = re.compile(r"\b(?:figure|diagram|graph|chart|passage|comprehension|underlined|following table|given table|given below|following information|following questions)\b", re.I)

def expected_count(paper_id):
    if "civil-services-prelims" in paper_id:
        return 80 if "csat" in paper_id else 100 if "gs-paper-1" in paper_id else None
    if "combined-defence-services" in paper_id:
        return 120 if "english" in paper_id else 100 if "elementary-mathematics" in paper_id else None
    if "nda-na" in paper_id:
        return 120 if "mathematics" in paper_id else 150 if "general-ability-test" in paper_id else None
    return None

def parse_pages(paper_id, pages):
    maximum = expected_count(paper_id)
    if maximum is None:
        return []
    candidates = []
    for page in pages:
        text = page.get("text", "")
        if not isinstance(text, str):
            continue
        regions = page.get("sourceRegions", [])
        valid_regions = (isinstance(regions, list) and len(regions) == 2 and
                         [r.get("region") for r in regions] == ["left", "right"] and
                         all(r.get("method") in ("native-word-coordinate-column-unverified", "ocr-cropped-column-unverified", "ocr-word-coordinate-column-unverified") and isinstance(r.get("text"), str) for r in regions))
        inputs = [(r["region"], r["text"]) for r in regions] if valid_regions else [(None, text)]
        for region, text in inputs:
            marks = list(NUMBER.finditer(text))
            for first, following in zip(marks, marks[1:]):
                n = int(first.group(1))
                if not 1 <= n <= maximum or int(following.group(1)) != n + 1:
                    continue
                block = text[first.end():following.start()].strip()
                # Preserve literal recovered source strings, without normalizing math or guessing letters.
                opts = list(OPTION.finditer(block))
                if [(m.group(1) or m.group(2)).upper() for m in opts] != list("ABCD"):
                    continue
                stem = block[:opts[0].start()].strip()
                choices = {letter: block[m.end():opts[i+1].start() if i+1 < len(opts) else len(block)].strip()
                           for i, (letter, m) in enumerate(zip("ABCD", opts))}
                if not 8 <= len(stem) <= 3500 or any(not value or len(value) > 1000 for value in choices.values()):
                    continue
                if len(set(v.casefold() for v in choices.values())) != 4 or "\ufffd" in block:
                    continue
                issues = ["Machine-separated from recovered source text; compare the original PDF, including option order and all figures. No verified key."]
                if VISUAL.search(stem):
                    issues.append("May depend on a diagram, passage, table, layout or neighbouring question. Read the source page before answering.")
                candidates.append(dict(number=n, text=stem, options=choices, sourcePdfPage=page["pdfPage"],
                                       fourOptionsDetected=True, textRecovered=True, scoreEligible=False,
                                       correctAnswer=None, acceptedAnswers=[], textStatus="machine-split-complete-unverified",
                                       rawBlock=block, sourceRegion=region, issues=issues + (["Column-separated by PDF or OCR layout; verify original wording and figures."] if region else [])))
    counts = Counter(q["number"] for q in candidates)
    return sorted((q for q in candidates if counts[q["number"]] == 1), key=lambda q: q["number"])
