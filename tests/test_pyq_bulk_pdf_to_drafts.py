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
