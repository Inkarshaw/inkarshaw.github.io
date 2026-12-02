"""Keep PDF-to-text machine drafts source-linked and ungraded."""
import importlib.util
import json
from pathlib import Path
from tempfile import TemporaryDirectory
root=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location("bulk",root/"scripts/pyq_bulk_pdf_to_drafts.py")
module=importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)
sources=module.source_papers(root/"data/quizzes/pyq-yearwise-catalog.json")
assert len(sources)>=12
assert len({p["id"] for p in sources})==len(sources)
assert all("dept" not in p["filename"].lower() for p in sources)
assert any(p["category"]=="TNUSRB" and p["year"]==2023 for p in sources)
assert any(p["exam"]=="Group II / IIA" for p in sources)
pages=[
 {"pdfPage":1,"text":"1. A source question?\n(A) Alpha\n(B) Beta\n(C) Gamma\n(D) Delta"},
 {"pdfPage":2,"text":"2. தமிழ் வினா என்ன?\n(அ) ஒன்று\n(ஆ) இரண்டு\n(இ) மூன்று\n(ஈ) நான்கு"}]
qs=module.question_candidates(pages)
assert [q["number"] for q in qs]==[1,2]
assert all(q["fourOptionsDetected"] for q in qs)
assert qs[1]["options"]["D"]=="நான்கு"
assert all(q["scoreEligible"] is False and q["acceptedAnswers"]==[] for q in qs)
with TemporaryDirectory() as td:
 p=Path(td)/"catalog.json"
 p.write_text(json.dumps({"entries":[{"category":"TNUSRB","exam":"SI","year":2023,"documents":[
  {"type":"paper","url":"https://www.tnusrb.tn.gov.in/pdfs/SI_Open.pdf"},
  {"type":"paper","url":"https://www.tnusrb.tn.gov.in/pdfs/SI_DEPT_Qns.pdf"},
  {"type":"paper","url":"https://evil.invalid/papers/other.pdf"}]}]}))
 assert len(module.source_papers(p))==1
print("Bulk official PDF importer: source list, Tamil options, no answers invented.")

# Both 2019 source scans must be enumerated independently, with distinct IDs.
mirrors=[p for p in sources if p['year']==2019 and p['exam']=='Group IV' and p['url'].startswith('https://tamilnaducareerservices.tn.gov.in/')]
assert {p['filename'] for p in mirrors}=={'General_Tamil.pdf','General_Studies.pdf'}
assert len({p['id'] for p in mirrors})==2

# Every added Civil Services Prelims year has two independently enumerated scan sources.
for year in range(2017, 2026):
    candidates = [p for p in sources if p['year'] == year and p['exam'] == 'Civil Services Prelims' and p['url'] in module.APPROVED_SECONDARY_PDFS]
    assert len(candidates) == 2, (year, candidates)
    assert len({p['id'] for p in candidates}) == 2

# CDS English and Mathematics retain separate sources for both annual sessions.
for year in range(2017, 2027):
    cds = [p for p in sources if p['year'] == year and p['exam'] == 'Combined Defence Services' and p['url'].startswith('https://cdn.ndaxdefence.com/downloads/cds/')]
    assert len(cds) == 4, (year, cds)
    assert len({p['id'] for p in cds}) == 4
    assert {p['filename'] for p in cds} == {f'cds-{session}-{year}-{subject}.pdf' for session in ('i', 'ii') for subject in ('english', 'elementary-mathematics')}

# NDA 2020 had one combined sitting; never duplicate its two source papers.
for year in range(2017, 2027):
    nda = [p for p in sources if p['year'] == year and p['exam'] == 'NDA / NA' and p['url'].startswith('https://cdn.ndaxdefence.com/downloads/nda/')]
    assert len(nda) == (2 if year == 2020 else 4), (year, nda)
    assert len({p['id'] for p in nda}) == len(nda)

# Real PDF geometry regression, with synthetic content only. The word
# coordinates must split two independent question columns without interleave.
import fitz
from pyq_pdf_columns import native_regions
with fitz.open() as doc:
    page = doc.new_page(width=600, height=800)
    for col, start in [(45, 1), (320, 4)]:
        for i in range(3):
            y = 100+i*170
            page.insert_text((col,y),f"{start+i}. Which sample description matches?",fontsize=9)
            for k, letter in enumerate("abcd"):
                page.insert_text((col+10,y+24+k*21),f"({letter}) Column {col} sample alternative {letter}",fontsize=9)
    regions = native_regions(page)
    assert len(regions)==2
    assert "1. Which" in regions[0]["text"] and "4. Which" not in regions[0]["text"]
    assert "4. Which" in regions[1]["text"] and "1. Which" not in regions[1]["text"]
    assert "Column 320" not in regions[0]["text"] and "Column 45" not in regions[1]["text"]
with fitz.open() as doc:
    page=doc.new_page(width=600,height=800)
    for i in range(4):
        y=80+i*170
        page.insert_text((40,y),f"{i+1}. A normal single column source question?",fontsize=10)
        for k, letter in enumerate("abcd"):
            page.insert_text((50,y+22+k*20),f"({letter}) A single column alternative",fontsize=10)
    assert native_regions(page)==[]
print("PASS PDF geometry separates two columns and rejects single-column layout")


# Synthetic TSV regression: interleaved line records from independent columns.
from pyq_pdf_columns import ocr_text_and_regions
rows = ["level\tpage_num\tblock_num\tpar_num\tline_num\tword_num\tleft\ttop\twidth\theight\tconf\ttext"]
line = 0
for i in range(3):
    for k, (col, start) in enumerate([(45, 1), (320, 4)]):
        line += 1
        for j, parts in enumerate([[str(start+i)+".","Which","sample","question?"]]+
                                  [[f"({letter})","Column",str(col),"sample","alternative"] for letter in "abcd"]):
            for t, token in enumerate(parts):
                rows.append("\t".join(map(str,[5,1,k+1,1,line*5+j,t+1,col+t*40,100+i*170+j*22,35,10,95,token])))
raw, regions = ocr_text_and_regions("\n".join(rows),600,800)
assert len(regions)==2
assert all(r["method"]=="ocr-word-coordinate-column-unverified" for r in regions)
assert "Column 320" not in regions[0]["text"] and "Column 45" not in regions[1]["text"]
assert "Column 320" in raw and "Column 45" in raw
assert ocr_text_and_regions("\n".join(rows),600,800,False)[1]==[]
print("PASS OCR TSV source regions and raw text preservation")
