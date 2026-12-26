"""Machine-extracted page-text publication remains unverified and ungraded."""
import importlib.util
import json
from pathlib import Path
from tempfile import TemporaryDirectory
root=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location("publisher",root/"scripts/build_pyq_fast_reader_drafts.py")
module=importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)
with TemporaryDirectory() as temp:
 src=Path(temp)/"input";dst=Path(temp)/"output";src.mkdir()
 paper={"schemaVersion":1,"id":"example-2022","exam":"TNPSC Group II / IIA","year":2022,
 "sourcePdf":"https://tnpsc.gov.in/test.pdf","sourceFilename":"test.pdf",
 "pages":[{"pdfPage":1,"text":"1. Example question text extracted by machine.\\nA) First\\nB) Second\\nC) Third\\nD) Fourth","method":"pdf-text-layer"},
 {"pdfPage":2,"text":"2. Another question text from the same original source page.\\nA) Alpha\\nB) Beta\\nC) Gamma\\nD) Delta","method":"pdf-text-layer"},
 {"pdfPage":3,"text":"","method":"unreadable-text-layer"}],
 "questionCandidates":[{"number":1,"options":{"A":"WRONG"}}]}
 (src/"example.json").write_text(json.dumps(paper),encoding="utf-8")
 manifest={"draftOnly":True,"gradingEnabled":False,"papers":[
  {"id":"example-2022","status":"extracted-unverified","url":paper["sourcePdf"],"file":"example.json","category":"TNPSC"},
  {"id":"source-missing","status":"source-unavailable","url":"https://tnpsc.gov.in/missing.pdf","file":"missing.json"}
 ]}
 (src/"index.json").write_text(json.dumps(manifest),encoding="utf-8")
 out=module.build(src,dst,min_pages=2)
 assert out["availablePapers"]==1 and out["sourcePapersChecked"]==2
 content=json.loads((dst/"example-2022.json").read_text())
 assert content["questionCandidates"]==[] and content["grading"]=="disabled"
 assert content["officialFinalKeyMapped"] is False and content["draftOnly"] is True
 assert len(content["pages"])==2 and content["pages"][0]["pdfPage"]==1
 assert content["sourcePdf"]==paper["sourcePdf"]
 assert not (dst/"source-missing.json").exists()
 # Regression: failed source run must not erase a previous reader or any curated quiz/overlay.
 (dst/"curated.json").write_text(json.dumps({"questionCandidates":[{"number":1}]}))
 (dst/"review-overlay.json").write_text("{}")
 (src/"index.json").write_text(json.dumps({**manifest,"papers":[manifest["papers"][1]]}))
 preserved=module.build(src,dst,min_pages=2)
 assert preserved["availablePapers"]==1 and preserved["sourcePapersChecked"]==2
 assert (dst/"curated.json").exists() and (dst/"review-overlay.json").exists()
 assert (dst/"example-2022.json").exists()
 (src/"index.json").write_text(json.dumps({**manifest,"gradingEnabled":True}))
 try:
  module.build(src,dst,min_pages=2)
 except ValueError:
  pass
 else:
  raise AssertionError("Graded paper must be rejected")
print("PASS fast PDF text draft shelf is source-linked, page-preserving and ungraded")

# Conservative generic UPSC parser: accept only a fully bounded explicit A–D set.
from pyq_conservative_mcq import parse_pages
page = {"pdfPage": 3, "text": "1. Which description matches the source example?\n(a) Alpha\n(b) Beta\n(c) Gamma\n(d) Delta\n2. Another source question follows?\n(A) One\n(B) Two\n(D) Four\n3. Last unbounded example question?\n(A) A\n(B) B\n(C) C\n(D) D"}
good = parse_pages("upsc-civil-services-prelims-2023-upsc-prelims-2023-gs-paper-1-30815be5", [page])
assert [q["number"] for q in good] == [1]
assert good[0]["options"] == dict(A="Alpha", B="Beta", C="Gamma", D="Delta")
assert good[0]["sourcePdfPage"] == 3
assert good[0]["scoreEligible"] is False and good[0]["correctAnswer"] is None and good[0]["acceptedAnswers"] == []
assert parse_pages("upsc-civil-services-mains-2025", [page]) == []
assert parse_pages("upsc-civil-services-prelims-2023-upsc-prelims-2023-gs-paper-1-30815be5", [page, {**page, "pdfPage": 4}]) == []
with TemporaryDirectory() as td:
    source = Path(td) / "input"; source.mkdir()
    dest = Path(td) / "output"
    pid = "upsc-civil-services-prelims-2023-upsc-prelims-2023-gs-paper-1-30815be5"
    url = "https://upsc.gov.in/sample.pdf"
    data = dict(id=pid, exam="UPSC Civil Services Prelims", year=2023, sourcePdf=url, sourceFilename="sample.pdf", pages=[page])
    (source / (pid + ".json")).write_text(json.dumps(data))
    (source / "index.json").write_text(json.dumps(dict(draftOnly=True, gradingEnabled=False, papers=[dict(id=pid, url=url, file=pid+".json", status="extracted-unverified", category="UPSC")])))
    result = module.build(source, dest, min_pages=1)
    assert result["entries"][0]["machineCandidateCount"] == 1
    parsed = json.loads((dest / (pid + ".json")).read_text())
    assert len(parsed["questionCandidates"]) == 1 and parsed["pages"][0]["text"] == page["text"]
    assert parsed["grading"] == "disabled" and parsed["officialFinalKeyMapped"] is False
print("PASS strict candidate extraction, source preservation and disabled scoring")

# A column-separated page must not be parsed as one mixed horizontal stream.
columns = {"pdfPage": 8, "text": "Unreliable mixed row order",
           "sourceRegions": [
               {"region": "left", "method": "native-word-coordinate-column-unverified",
                "text": "11. First left-column question?\n(a) Alpha\n(b) Beta\n(c) Gamma\n(d) Delta\n12. Next left-column question?"},
               {"region": "right", "method": "native-word-coordinate-column-unverified",
                "text": "14. First right-column question?\n(a) Red\n(b) Green\n(c) Blue\n(d) White\n15. Next right-column question?"}]}
separated = parse_pages("upsc-civil-services-prelims-2023-gs-paper-1", [columns])
assert [(q["number"], q["sourceRegion"]) for q in separated] == [(11, "left"), (14, "right")]
assert separated[0]["options"]["D"] == "Delta" and separated[1]["options"]["D"] == "White"
assert all(q["sourcePdfPage"] == 8 and not q["scoreEligible"] for q in separated)
print("PASS independent column question boundaries")

ocr_columns={**columns, "sourceRegions":[{**r,"method":"ocr-cropped-column-unverified"} for r in columns["sourceRegions"]]}
ocr_questions=parse_pages("upsc-civil-services-prelims-2023-gs-paper-1",[ocr_columns])
assert [(q["number"],q["sourceRegion"]) for q in ocr_questions]==[(11,"left"),(14,"right")]
assert all(not q["scoreEligible"] and q["correctAnswer"] is None for q in ocr_questions)
print("PASS source-labelled cropped OCR candidates are ungraded")

for region in columns["sourceRegions"]:
    region["method"]="ocr-word-coordinate-column-unverified"
ocr_separated=parse_pages("upsc-civil-services-prelims-2023-gs-paper-1",[columns])
assert [(q["number"],q["sourceRegion"]) for q in ocr_separated]==[(11,"left"),(14,"right")]
assert all(q["correctAnswer"] is None and not q["scoreEligible"] for q in ocr_separated)
print("PASS single-pass OCR regions remain ungraded")
