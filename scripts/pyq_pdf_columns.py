"""Read two-column PDF pages without interleaving their question blocks.

This is a conservative geometry detector, not visual certification. The
original whole-page extraction is always retained separately.
"""
from __future__ import annotations
import re
import csv
from io import StringIO
from collections import defaultdict

QUESTION = re.compile(r"^\s*[1-9]\d{0,2}[.)]\s+\S")
OPTION = re.compile(r"^\s*\([a-dA-D]\)\s*\S")
BOOKLET_FOOTER = re.compile(r"^\s*(?:\d{1,3}|(?:[A-Z]{3,}(?:[- /][A-Z0-9]+){1,6})(?:\s+\d{1,3})?|\[?\s*P\.T\.[O0]\.?\]?)\s*$")

def lines_for(words):
    # Native word tuples contain x0,y0,x1,y1,word,block,line,word_index.
    # A PDF producer can put two columns in one line object. Split BEFORE
    # reconstructing those line objects, not after converting to plain text.
    groups = defaultdict(list)
    for w in words:
        groups[(w[5], w[6])].append(w)
    lines = []
    for row in groups.values():
        row.sort(key=lambda w: w[0])
        lines.append((min(w[1] for w in row), row[0][0], max(w[3] for w in row),
                      " ".join(str(w[4]) for w in row)))
    return sorted(lines, key=lambda l: (round(l[0], 1), l[1]))

def native_regions(page):
    """Return [] unless there is substantial independent question evidence
    on both sides of a central gutter. Preserve shared directions separately
    on the raw page; do not guess a question from text across the gutter.
    """
    return coordinate_regions(page.get_text("words", sort=False), page.rect.x0, page.rect.y0,
                              page.rect.width, page.rect.height,
                              "native-word-coordinate-column-unverified")


def coordinate_regions(words, x0, y0, width, height, method):
    body = [w for w in words if len(w) >= 8 and w[4].strip() and
            y0 + height * .035 <= (w[1]+w[3])/2 <= y0 + height * .965]
    if len(body) < 45 or width < 200:
        return []
    # A true two-column page usually has a near-centre low-occupancy gutter.
    # Penalize words crossing the proposed gap; never cut those words in half.
    best = None
    for fraction in (.46, .48, .50, .52, .54):
        cut = x0 + width*fraction
        gutter = max(3, width*.008)
        left = [w for w in body if w[2] <= cut-gutter]
        right = [w for w in body if w[0] >= cut+gutter]
        crossing = len(body)-len(left)-len(right)
        if min(len(left),len(right)) < 20 or crossing/len(body) > .055:
            continue
        sides = [lines_for(left), lines_for(right)]
        q = [sum(bool(QUESTION.match(l[3])) for l in side) for side in sides]
        o = [sum(bool(OPTION.match(l[3])) for l in side) for side in sides]
        if min(q) < 2 or min(o) < 4:
            continue
        # Each half must have question/option content with substantial common
        # vertical extent; this rejects many full-page tables and layouts.
        spans = [(min(l[0] for l in side),max(l[2] for l in side)) for side in sides]
        overlap = min(s[1] for s in spans)-max(s[0] for s in spans)
        if overlap < height*.18:
            continue
        score = (sum(q)*3+sum(o), -crossing, -abs(fraction-.5))
        if best is None or score > best[0]:
            best = (score, sides, crossing)
    if best is None:
        return []
    regions = []
    for name, side in zip(("left","right"), best[1]):
        # Raw page is unchanged. Only clearly recognizable standalone footer
        # lines at the bottom of a region are excluded from candidate input.
        while side and side[-1][0] > y0+height*.83 and BOOKLET_FOOTER.fullmatch(side[-1][3]):
            side.pop()
        text = "\n".join(l[3] for l in side).strip()
        if text:
            regions.append({"region":name,"method":method,
                            "text":text})
    return regions if len(regions)==2 else []

def ocr_text_and_regions(tsv, width, height, detect_columns=True):
    """Obtain original OCR text and optional column text from one TSV pass."""
    words = []
    for row in csv.DictReader(StringIO(tsv), delimiter="\t", quoting=csv.QUOTE_NONE):
        try:
            if int(row["level"]) != 5 or not row.get("text", "").strip():
                continue
            x, y, w, h = (int(row[key]) for key in ("left","top","width","height"))
            if w <= 0 or h <= 0:
                continue
            block = (int(row["block_num"]), int(row["par_num"]))
            words.append((x, y, x+w, y+h, row["text"].strip(),
                          block, int(row["line_num"]), int(row["word_num"])))
        except (ValueError, TypeError, KeyError, AttributeError):
            continue
    groups = defaultdict(list)
    for word in words:
        groups[(word[5],word[6])].append(word)
    text = "\n".join(" ".join(w[4] for w in sorted(line,key=lambda w:w[7]))
                     for line in groups.values()).strip()
    regions = coordinate_regions(words, 0, 0, width, height,
                                 "ocr-word-coordinate-column-unverified") if detect_columns else []
    return text, regions
