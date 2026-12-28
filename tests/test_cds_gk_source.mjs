import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..');
const base=path.join(root,'data','quizzes','cds-gk');
const idx=JSON.parse(fs.readFileSync(path.join(base,'index.json'),'utf8'));
assert.equal(idx.schemaVersion,1);assert.equal(idx.exam,'UPSC CDS');
assert.equal(idx.gradingEnabled,false);assert.equal(idx.officialAnswerKeyMapped,false);
assert.equal(idx.sourceUploadedPapers,16);assert.equal(idx.paperStatuses.length,17);
const seen=new Set();let stems=0,options=0,scans=0;
for(const entry of idx.paperStatuses){
 assert.ok(!seen.has(entry.id),'Duplicate CDS source paper id');seen.add(entry.id);
 assert.match(entry.id,/^cds-(i|ii)-20\d\d-gk$/);
 assert.ok(Number.isInteger(entry.textStems)&&entry.textStems<=120);
 assert.ok(Number.isInteger(entry.provisionalFourOptionSets)&&entry.provisionalFourOptionSets<=entry.textStems);
 assert.equal(entry.textStems+0,entry.textStems);
 const p=JSON.parse(fs.readFileSync(path.join(base,entry.output),'utf8'));
 assert.equal(p.id,entry.id);assert.equal(p.section,'General Knowledge');assert.equal(p.exam,'UPSC CDS');
 assert.equal(p.year,entry.year);assert.equal(p.session,entry.session);assert.equal(p.grading,'disabled');
 assert.equal(p.officialAnswerKeyChecked,false);assert.equal(p.officialOriginalConfirmed,false);
 assert.equal(p.originalQuestionCountExpected,120);assert.equal(p.questions.length,120);
 assert.equal(p.stats.textStems,entry.textStems);assert.equal(p.stats.provisionalFourOptionSets,entry.provisionalFourOptionSets);
 assert.equal(p.unresolvedQuestionNumbers.length,entry.unresolvedPositions);
 assert.equal(entry.textStems,p.questions.filter(q=>q.text.trim()).length,entry.id+' actual recovered stems must match index');
 assert.equal(entry.provisionalFourOptionSets,p.questions.filter(q=>q.extraction==='provisional-four-options').length,entry.id+' actual complete text sets must match index');
 assert.equal(entry.unresolvedPositions,p.questions.filter(q=>q.extraction!=='provisional-four-options').length,entry.id+' actual unresolved positions must match index');
 for(let n=1;n<=120;n++){
  const q=p.questions[n-1];assert.equal(q.number,n);assert.equal(q.scoreEligible,false);assert.equal(q.correctAnswer,null);assert.equal(q.ungraded,true);
  for(const L of 'ABCD')assert.equal(typeof q.options[L],'string');
 }
 if(/scan/i.test(p.textExtractionMethod))scans++;
 stems+=entry.textStems;options+=entry.provisionalFourOptionSets;
}
assert.equal(scans,7);assert.equal(idx.paperStatuses.length-scans,10);
const reviewed=JSON.parse(fs.readFileSync(path.join(base,'cds-ii-2019-gk.json'),'utf8'));
assert.deepEqual(reviewed.questions.slice(0,27).map(q=>q.number),Array.from({length:27},(_,i)=>i+1));
for(const q of reviewed.questions.slice(0,27)){
 assert.equal(q.extraction,'provisional-four-options','Source-checked question should have all four printed alternatives');
 assert.equal(q.sourceMethod,'manual-uploaded-scan-transcription-unverified');
 assert.ok(q.text.length>17);
 assert.equal(q.correctAnswer,null);
 assert.equal(q.scoreEligible,false);
 assert.equal(q.ungraded,true);
 assert.equal(q.issues.some(x=>/answer key/i.test(x)),true);
 assert.equal(q.sourcePages.length,1);
 assert.equal(q.sourcePages[0],q.number<=7?3:q.number<=13?5:q.number<=20?7:9);
 assert.ok('ABCD'.split('').every(l=>q.options[l].trim().length>0));
}
assert.match(reviewed.questions[0].text,/motto of NCC/);
assert.equal(reviewed.questions[0].options.A,'Unity and Discipline');
assert.match(reviewed.questions[7].text,/National Institute of Ayurveda/,'Matching alternatives must retain list definitions');
assert.match(reviewed.questions[8].text,/National Investment Promotion and Facilitation Agency/);
assert.match(reviewed.questions[12].text,/Italian Open Women/);
assert.match(reviewed.questions[20].text,/Vernacular Press Act/);
assert.match(reviewed.questions[26].text,/Mediterranean climate/);
assert.equal(reviewed.stats.provisionalFourOptionSets,120);
assert.equal(reviewed.stats.textStems,120);
assert.equal(reviewed.unresolvedQuestionNumbers.length,0);
assert.equal(idx.paperStatuses.find(x=>x.id===reviewed.id).provisionalFourOptionSets,120);

const repaired2019=JSON.parse(fs.readFileSync(path.join(base,'cds-i-2019-gk.json'),'utf8'));
assert.equal(repaired2019.stats.textStems,120);
assert.equal(repaired2019.stats.provisionalFourOptionSets,120);
assert.deepEqual(repaired2019.unresolvedQuestionNumbers,[]);
assert.match(repaired2019.questions[2].text,/Damin-i-Koh/,'Column-order repair must not replace Q3 with Q46');
assert.match(repaired2019.questions[45].text,/United Nations multidimensional peace keeping/,'Q46 must remain correctly numbered');
assert.ok(repaired2019.questions[8].text.includes('amending powers of the Parliament'),'Q9 must retain numbered statement text');
assert.deepEqual(repaired2019.questions[69].options,{A:'Colombia',B:'Venezuela',C:'Brazil',D:'Guyana'});
assert.equal(repaired2019.questions[61].extraction,'provisional-four-options','Q62 mathematical source transcription must be present but ungraded');
assert.ok('ABCD'.split('').every(l=>repaired2019.questions[61].options[l].trim()),'Q62 mathematical options must be present');
assert.ok(repaired2019.questions.every(q=>q.correctAnswer===null&&q.scoreEligible===false&&q.ungraded===true));

// Guard against two-column source mixing that previously replaced question stems
// with unrelated questions from other pages or columns.
for(const [id,guards] of Object.entries({
 'cds-i-2018-gk':[[1,/atomic clocks/],[2,/water content of the blood/],[3,/gases dissolves in water/],[4,/formation of chlorophyll/]],
 'cds-i-2017-gk':[[2,/DNA into RNA/]],
 'cds-ii-2016-gk':[[1,/released mostly from landfills/],[2,/sensitive to environmental change/],[3,/largest source of electricity/],[4,/weakens the immunity/]],
 'cds-ii-2017-gk':[[1,/‘Blue Mountains’/],[2,/primate city/],[3,/islands is the largest/],[4,/Tiger Reserves/]]
})){
 const p=JSON.parse(fs.readFileSync(path.join(base,id+'.json'),'utf8'));
 for(const [n,expected] of guards){
  const q=p.questions[n-1];assert.match(q.text,expected,id+' Q'+n+' source-order text changed');
  assert.ok('ABCD'.split('').every(c=>q.options[c].trim().length>1),id+' Q'+n+' printed choices missing');
  assert.equal(q.correctAnswer,null);
  assert.equal(q.scoreEligible,false);
 }
}

// Recovered fourteen fully numbered CDS 2008 I/II, 2010 I/II, 2011 II, 2012 I/II, 2013 II, 2016 II, 2017 I/II, 2018 I/II and 2019 I provisional paper transcriptions.
// All 1680 A-D positions are still ungraded source drafts, NOT official certifications.
for(const id of ['cds-i-2008-gk','cds-ii-2008-gk','cds-i-2010-gk','cds-ii-2010-gk','cds-ii-2011-gk','cds-i-2012-gk','cds-ii-2012-gk','cds-ii-2013-gk','cds-ii-2016-gk','cds-i-2017-gk','cds-ii-2017-gk','cds-i-2018-gk','cds-ii-2018-gk','cds-i-2019-gk']){
 const p=JSON.parse(fs.readFileSync(path.join(base,id+'.json'),'utf8'));
 const status=idx.paperStatuses.find(e=>e.id===id);
 assert.deepEqual(p.stats,{textStems:120,provisionalFourOptionSets:120,missingOrPartialPositions:0,numberedPositions:120});
 assert.equal(p.unresolvedQuestionNumbers.length,0);
 assert.equal(status.textStems,120);assert.equal(status.provisionalFourOptionSets,120);assert.equal(status.unresolvedPositions,0);
 assert.ok(p.questions.every(q=>q.text.trim()&&'ABCD'.split('').every(l=>q.options[l].trim())));
 assert.ok(p.questions.every(q=>q.correctAnswer===null&&q.scoreEligible===false&&q.ungraded===true));
 assert.equal(p.grading,'disabled');assert.equal(p.officialOriginalConfirmed,false);assert.equal(p.officialAnswerKeyChecked,false);
}
const sourceI2008=JSON.parse(fs.readFileSync(path.join(base,'cds-i-2008-gk.json'),'utf8'));
assert.equal(sourceI2008.questions.length,120);
assert.deepEqual(sourceI2008.stats,{textStems:120,provisionalFourOptionSets:120,missingOrPartialPositions:0,numberedPositions:120});
assert.deepEqual(sourceI2008.unresolvedQuestionNumbers,[]);
assert.equal(sourceI2008.grading,'disabled');assert.equal(sourceI2008.officialOriginalConfirmed,false);assert.equal(sourceI2008.officialAnswerKeyChecked,false);
assert.ok(sourceI2008.questions.every((q,i)=>q.number===i+1&&q.text?.trim()&&'ABCD'.split('').every(k=>q.options[k]?.trim())&&q.correctAnswer===null&&q.scoreEligible===false&&q.ungraded===true));
assert.match(sourceI2008.questions[1].text,/peaks is the highest/,'Q2 must reflect uploaded source rather than Parliament committee text');
assert.match(sourceI2008.questions[3].text,/pairs is correctly matched/,'Q4 original country-currency question');
assert.match(sourceI2008.questions[6].text,/South-West Monsoon/,'Q7 numbered statements must remain');
assert.equal(sourceI2008.questions[6].options.C,'1 and 3','Q7 source coded choices recovered');
assert.match(sourceI2008.questions[10].text,/Jallianwala Bagh Massacre/,'Q11 original events and four chronological codes');
assert.deepEqual(sourceI2008.questions[16].options,{A:'1',B:'6',C:'7',D:'10'});
assert.equal(sourceI2008.questions[20].options.B,'Rays of light are scattered by the fog droplets','Q21 directions must not bleed into options');
for(const n of [22,23,24,25])assert.deepEqual(sourceI2008.questions[n-1].options,sourceI2008.questions[21].options,'Q22-25 original shared Assertion-Reason choices');
assert.match(sourceI2008.questions[24].text,/before any court/,'Q25 source-copy restoration recorded');
assert.match(sourceI2008.questions[41].text,/Bhortal Nritya/,'Q42 printed matching list');
assert.match(sourceI2008.questions[43].text,/National Institute of Siddha/,'Q44 printed list definitions must be separate');
assert.match(sourceI2008.questions[89].text,/Ninth Schedule/,'Q90 constitutional schedule table remains present');
assert.match(sourceI2008.questions[97].text,/Conjunctivitis/,'Q98 disease/body-part matching list');
assert.equal(sourceI2008.questions[113].options.C,'Both 1 and 2','Q114 study-source printing anomaly recorded');
assert.match(sourceI2008.questions[119].text,/easily digestible source of protein/,'Q120 original final question');
assert.ok(!sourceI2008.questions[119].text.includes('ANSWERS'),'Printed study-paper answer table must not be attached to last question');

const sourceII2008=JSON.parse(fs.readFileSync(path.join(base,'cds-ii-2008-gk.json'),'utf8'));
assert.equal(sourceII2008.questions.length,120);
assert.deepEqual(sourceII2008.stats,{textStems:120,provisionalFourOptionSets:120,missingOrPartialPositions:0,numberedPositions:120});
assert.deepEqual(sourceII2008.unresolvedQuestionNumbers,[]);
assert.equal(sourceII2008.grading,'disabled');assert.equal(sourceII2008.officialOriginalConfirmed,false);assert.equal(sourceII2008.officialAnswerKeyChecked,false);
assert.ok(sourceII2008.questions.every((q,i)=>q.number===i+1&&q.text?.trim()&&'ABCD'.split('').every(k=>q.options[k]?.trim())&&q.correctAnswer===null&&q.scoreEligible===false&&q.ungraded===true));
assert.match(sourceII2008.questions[0].text,/DNA fingerprint/,'Q1 original source stem');
assert.deepEqual(sourceII2008.questions[0].options,{A:'ELISA',B:'RIA',C:'Northern Blotting',D:'Southern Blotting'},'Q1 original third/fourth reprint labels were duplicated');
assert.deepEqual(sourceII2008.questions[4].options,{A:'Red Phosphorus',B:'White Phosphorus',C:'Phosphorus Trioxide (P₂O₃)',D:'Black Phosphorus'},'Q5 reviewed formula and malformed printed fourth label');
assert.match(sourceII2008.questions[8].text,/Sarkaria Commission/,'Q9 missing source question restored');
assert.equal(sourceII2008.questions[7].options.D,'Density','Q8 previously had Q9 stem mixed into option D');
assert.match(sourceII2008.questions[17].text,/Jeev Milkha Singh/,'Q18 sports matching-list definition');
for(const n of [41,42,43,44,45])assert.deepEqual(sourceII2008.questions[n-1].options,sourceII2008.questions[40].options,'Assertion–Reason code shared by Q41–45');
assert.equal(sourceII2008.questions[39].options.B,'Non-Cooperation Movement—Civil Disobedience Movement—Quit India Movement','Q40 shared directions must not bleed into options');
assert.match(sourceII2008.questions[40].text,/Equatorial regions bulge/,'Q41 full assertion should be in text, not option A');
assert.equal(sourceII2008.questions[75].options.D,'Neither 1 nor 2','Q76 source annotations must not override choices');
assert.match(sourceII2008.questions[98].text,/Ranganathittu/,'Q99 independent source original position');
assert.match(sourceII2008.questions[100].text,/Aurangabad/,'Q101 matching-list definitions');
assert.match(sourceII2008.questions[119].text,/Treaty of Amritsar/,'Q120 last numbered question, exclude source answer sheet');
assert.deepEqual(sourceII2008.questions[119].options,{A:'Lord Cornwallis',B:'Lord Dalhousie',C:'Lord Hastings',D:'Lord Minto'});

const sourceI2010=JSON.parse(fs.readFileSync(path.join(base,'cds-i-2010-gk.json'),'utf8'));
assert.equal(sourceI2010.questions.length,120);
assert.deepEqual(sourceI2010.unresolvedQuestionNumbers,[]);
assert.deepEqual(sourceI2010.stats,{textStems:120,provisionalFourOptionSets:120,missingOrPartialPositions:0,numberedPositions:120});
assert.deepEqual(sourceI2010.unresolvedSourceVisualNumbers,[92]);
assert.deepEqual(idx.paperStatuses.find(x=>x.id==='cds-i-2010-gk').unresolvedSourceVisualNumbers,[92]);
assert.equal(sourceI2010.questions[91].diagramRequired,true);
assert.equal(sourceI2010.questions[91].diagramStatus,'unresolved-original-figure');
assert.equal(sourceI2010.questions[91].sourceVisualVerified,false);
assert.match(sourceI2010.questions[3].text,/coil in a heater/,'Q4 must retain original source question not corrupted Tata Steel Q80');
assert.match(sourceI2010.questions[20].text,/current global economic crisis/,'Q21 must contain full original statements');
assert.match(sourceI2010.questions[41].text,/Hydrosphere/,'Q42 source matching table must remain in the stem');
assert.deepEqual(sourceI2010.questions[52].options,{A:'4 3 2 1',B:'1 2 3 4',C:'4 2 3 1',D:'1 3 2 4'},'Q53 original code alternatives');
assert.match(sourceI2010.questions[77].text,/Cotton|crops/,'Q78 source order');
assert.match(sourceI2010.questions[96].text,/year 2008/,'Q97 source correction from 2020 PDF reprint error');
assert.ok(!sourceI2010.questions[96].text.includes('Rohit Sharma'));
assert.match(sourceI2010.questions[99].text,/aircraft carrier/,'Q100 original aircraft-carrier item restored');
assert.match(sourceI2010.questions[109].text,/organic farming/,'Q110 original true-false table');
assert.match(sourceI2010.questions[110].text,/CFL lamp/,'Q111 full source table');
assert.match(sourceI2010.questions[113].text,/Solder/,'Q114 alloys table');
assert.equal(sourceI2010.questions[119].options.C,'45°');
assert.ok(sourceI2010.questions.every(q=>q.text.trim()&&'ABCD'.split('').every(k=>q.options[k].trim())));
assert.ok(sourceI2010.questions.every(q=>q.correctAnswer===null&&q.scoreEligible===false&&q.ungraded===true));
assert.equal(sourceI2010.grading,'disabled');assert.equal(sourceI2010.officialOriginalConfirmed,false);assert.equal(sourceI2010.officialAnswerKeyChecked,false);

const sourceII2010=JSON.parse(fs.readFileSync(path.join(base,'cds-ii-2010-gk.json'),'utf8'));
assert.equal(sourceII2010.questions.length,120);
assert.deepEqual(sourceII2010.stats,{textStems:120,provisionalFourOptionSets:120,missingOrPartialPositions:0,numberedPositions:120});
assert.deepEqual(sourceII2010.unresolvedQuestionNumbers,[]);
assert.deepEqual(sourceII2010.transcribedLanguages,['English']);
assert.deepEqual(sourceII2010.unresolvedSourceLanguages,['Hindi'],'Original scanned booklet Hindi remains untyped');
assert.deepEqual(idx.paperStatuses.find(x=>x.id==='cds-ii-2010-gk').unresolvedSourceLanguages,['Hindi']);
assert.match(sourceII2010.questions[0].text,/Mauritius/,'Q1 original source order must not be replaced by later cloud computing item');
assert.match(sourceII2010.questions[1].text,/Super phosphate of lime/,'Q2 original Statement I and Statement II');
assert.deepEqual(sourceII2010.questions.slice(0,6).map(q=>q.options),Array(6).fill(sourceII2010.questions[0].options),'Original Q1–6 share same Statement I/II code');
assert.match(sourceII2010.questions[6].text,/Armed Forces \(Special Powers\) Act/,'Q7 original source question');
assert.match(sourceII2010.questions[15].text,/cartoon character/,'Q16 source passage');
assert.match(sourceII2010.questions[19].options.D,/internet-based service/,'Q20 cloud computing should be numbered correctly');
assert.match(sourceII2010.questions[40].text,/Cellulose/,'Q41 sugar matching table');
assert.deepEqual(sourceII2010.questions[40].options,{A:'3 1 4 2',B:'3 4 1 2',C:'2 1 4 3',D:'2 4 1 3'});
for(const n of [58,59,60,64,65,66])assert.ok(sourceII2010.questions[n-1].text.length>700,'Original shared source passage must be present on Q'+n);
assert.match(sourceII2010.questions[77].text,/Inter-State Council/,'Q78 Council question belongs here, not Q2');
assert.match(sourceII2010.questions[92].text,/Santhal rebellion/,'Q93 chronology source number');
assert.match(sourceII2010.questions[95].text,/Selvas/,'Q96 matching list');
assert.match(sourceII2010.questions[103].text,/Industrial policy/,'Q104 source table');
assert.match(sourceII2010.questions[119].text,/Russian revolutionaries/,'Q120 final source position');
assert.ok(sourceII2010.questions.every(q=>q.correctAnswer===null&&q.scoreEligible===false&&q.ungraded===true),'No official key inferred for CDS II 2010');
assert.equal(sourceII2010.grading,'disabled');assert.equal(sourceII2010.officialOriginalConfirmed,false);assert.equal(sourceII2010.officialAnswerKeyChecked,false);

const sourceII2011=JSON.parse(fs.readFileSync(path.join(base,'cds-ii-2011-gk.json'),'utf8'));
assert.equal(sourceII2011.questions.length,120);
assert.deepEqual(sourceII2011.unresolvedQuestionNumbers,[]);
assert.equal(sourceII2011.stats.provisionalFourOptionSets,120);
assert.deepEqual(sourceII2011.transcribedLanguages,['English']);
assert.deepEqual(sourceII2011.unresolvedSourceLanguages,['Hindi'],'Bilingual scanned source has untranslated Hindi portion');
assert.deepEqual(idx.paperStatuses.find(x=>x.id==='cds-ii-2011-gk').unresolvedSourceLanguages,['Hindi']);
assert.match(sourceII2011.questions[0].text,/El Nino/,'Q1 must reflect original scan rather than cross-column CCTNS text');
assert.match(sourceII2011.questions[1].text,/Anticyclone/);
assert.deepEqual(sourceII2011.questions.slice(0,7).map(q=>q.options),Array(7).fill(sourceII2011.questions[0].options),'Q1–7 original shared Assertion–Reason code');
assert.deepEqual(sourceII2011.questions[8].options,{A:'321 km',B:'211 km',C:'111 km',D:'91 km'},'Q9 latitude alternatives');
assert.match(sourceII2011.questions[26].text,/Chinook/,'Q27 list mappings');
assert.match(sourceII2011.questions[62].text,/drain theory/,'Q63 previously misassigned text must be restored to its source number');
assert.match(sourceII2011.questions[89].text,/Crime and Criminal Tracking Network System/,'Q90 CCTNS originally mixed into Q1');
assert.deepEqual(sourceII2011.questions[91].options,{A:'1 2 4 3',B:'1 4 2 3',C:'3 2 4 1',D:'3 4 2 1'},'Q92 plan matching codes');
assert.match(sourceII2011.questions[109].text,/Lactic acid/,'Q110 matching tables preserved');
assert.match(sourceII2011.questions[119].text,/HIV\/AIDS/,'Q120 original last position');
assert.equal(sourceII2011.grading,'disabled');
assert.ok(sourceII2011.questions.every(q=>q.correctAnswer===null&&q.scoreEligible===false&&q.ungraded===true));

const sourceI2012=JSON.parse(fs.readFileSync(path.join(base,'cds-i-2012-gk.json'),'utf8'));
assert.deepEqual(sourceI2012.stats,{textStems:120,provisionalFourOptionSets:120,missingOrPartialPositions:0,numberedPositions:120});
assert.equal(sourceI2012.questions.length,120);
assert.deepEqual(sourceI2012.unresolvedQuestionNumbers,[]);
assert.equal(sourceI2012.grading,'disabled');assert.equal(sourceI2012.officialOriginalConfirmed,false);assert.equal(sourceI2012.officialAnswerKeyChecked,false);
assert.ok(sourceI2012.questions.every((q,i)=>q.number===i+1&&q.text.trim()&&'ABCD'.split('').every(l=>q.options[l].trim())&&q.correctAnswer===null&&q.ungraded===true&&q.scoreEligible===false));
assert.match(sourceI2012.questions[0].text,/Lack of atmosphere around the Moon/,'Q1 from uploaded original paper, not misassigned Q57 Kalinga text');
assert.match(sourceI2012.questions[3].text,/piano wires/,'Q4 must have correct stem, not legacy Q114 Kanishka material');
assert.match(sourceI2012.questions[6].text,/inflationary pressures/,'Q7 multiple-statements recovered');
assert.deepEqual(sourceI2012.questions[7].options,{A:'Maastricht Treaty',B:'Treaty of Paris',C:'Treaty of Rome',D:'Treaty of Lisbon'});
assert.deepEqual(sourceI2012.questions[22].options,{A:'4.5–5.5',B:'5.5–6.5',C:'7.5–8.0',D:'8.5–9.0'});
assert.match(sourceI2012.questions[35].text,/NIFTY/,'Q36 three numbered statements recovered');
assert.equal(sourceI2012.questions[43].options.B,'Bangladesh','Q44 longest-border source number and option order');
assert.match(sourceI2012.questions[56].text,/Kalinga Prize/,'Q57 earlier misplaced in Q1');
assert.match(sourceI2012.questions[58].text,/Bharathipura/,'Q59 original matching book list recovered');
assert.deepEqual(sourceI2012.questions[58].options,{A:'4 2 3 1',B:'1 2 3 4',C:'4 3 2 1',D:'1 3 2 4'});
assert.match(sourceI2012.questions[64].text,/Indravati/,'Q65 original Tiger Reserve list');
assert.match(sourceI2012.questions[68].text,/Third Carnatic War/,'Q69 original battle/treaty codes');
assert.match(sourceI2012.questions[72].text,/Permanent Settlement/,'Q73 four original statements');
assert.match(sourceI2012.questions[97].text,/Konkan/,'Q98 naval exercise matching lists');
assert.match(sourceI2012.questions[103].text,/Coriolis/,'Q104 original four numbered statements');
assert.match(sourceI2012.questions[110].text,/Iyothee Thass/,'Q111 original source matching list');
assert.deepEqual(sourceI2012.questions[110].options,{A:'4 2 1 3',B:'4 3 2 1',C:'4 1 2 3',D:'3 2 1 4'});
assert.equal(sourceI2012.questions[114].options.B,'reptiles','Q115 source copy dropped option B in text layer');
assert.match(sourceI2012.questions[119].text,/PRAHAR/,'Q120 correctly numbered final question');

const sourceII2012=JSON.parse(fs.readFileSync(path.join(base,'cds-ii-2012-gk.json'),'utf8'));
assert.equal(sourceII2012.questions.length,120);
assert.deepEqual(sourceII2012.stats,{textStems:120,provisionalFourOptionSets:120,missingOrPartialPositions:0,numberedPositions:120});
assert.deepEqual(sourceII2012.unresolvedQuestionNumbers,[]);
assert.deepEqual(sourceII2012.unresolvedSourceVisualNumbers,[26,107,116],'Original scanned 2012 booklet has three map/diagram questions without embedded figures');
assert.deepEqual(idx.paperStatuses.find(p=>p.id==='cds-ii-2012-gk').unresolvedSourceVisualNumbers,[26,107,116]);
assert.match(sourceII2012.questions[0].text,/planet Neptune appears blue/,'Q1 must follow the uploaded original booklet, not misnumbered bus-speed text');
assert.match(sourceII2012.questions[1].text,/Comets revolve round the Sun/,'Q2 original source order');
assert.match(sourceII2012.questions[46].text,/A bus travels at a speed of 50/,'Q47 source-number recovery');
assert.match(sourceII2012.questions[102].text,/Indian Councils Act, 1892/,'Q103 original matching lists');
assert.match(sourceII2012.questions[106].text,/Copper/,'Q107 map-linked mineral codes');
assert.deepEqual(sourceII2012.questions[0].options,sourceII2012.questions[6].options,'Q1–7 printed Statement I/II answer code must be the same');
assert.equal(sourceII2012.questions[25].diagramStatus,'unresolved-original-figure');
assert.equal(sourceII2012.questions[106].diagramStatus,'unresolved-original-figure');
assert.equal(sourceII2012.questions[115].diagramStatus,'unresolved-original-figure');
assert.equal(sourceII2012.questions[106].sourceVisualVerified,false);
assert.ok(sourceII2012.questions.every(q=>q.text.trim()&&'ABCD'.split('').every(l=>q.options[l].trim())));
assert.ok(sourceII2012.questions.every(q=>q.correctAnswer===null&&q.scoreEligible===false&&q.ungraded===true));
assert.equal(sourceII2012.grading,'disabled');assert.equal(sourceII2012.officialOriginalConfirmed,false);assert.equal(sourceII2012.officialAnswerKeyChecked,false);

const sourceII2013=JSON.parse(fs.readFileSync(path.join(base,'cds-ii-2013-gk.json'),'utf8'));
assert.equal(sourceII2013.questions.length,120,'CDS II 2013 must retain all 120 original-numbered positions');
assert.deepEqual(sourceII2013.stats,{textStems:120,provisionalFourOptionSets:120,missingOrPartialPositions:0,numberedPositions:120});
assert.deepEqual(sourceII2013.unresolvedSourceVisualNumbers,[],'CDS II 2013 Q42 map was restored; no unresolved visual remains');
assert.deepEqual(idx.paperStatuses.find(x=>x.id==='cds-ii-2013-gk').unresolvedSourceVisualNumbers,[]);
assert.match(sourceII2013.questions[0].text,/Typical laterite soils/);
assert.deepEqual(sourceII2013.questions.slice(0,7).map(q=>q.options),Array(7).fill(sourceII2013.questions[0].options),'Q1–7 original shared Assertion–Reason choices');
assert.match(sourceII2013.questions[37].text,/Brassware/,'Q38 printed matching list should remain in the question');
assert.match(sourceII2013.questions[41].text,/Nagarjuna Sagar/);
assert.equal(sourceII2013.questions[41].diagramRequired,true);
assert.equal(sourceII2013.questions[41].diagramStatus,'verified-original-figure');
assert.equal(sourceII2013.questions[41].sourceVisualVerified,true);
const q42map=sourceII2013.questions[41];
assert.match(q42map.sourceVisualLink,/^https:\/\/www\.careerpower\.in\/2018\/CDS_2013_Set_II\.pdf#page=5$/);
assert.match(q42map.sourceVisualAttribution,/CDS-II-2013\.pdf, page 12/);
assert.match(q42map.sourceVisualAlt,/markers 1–4/);
assert.match(q42map.sourceVisualData,/^data:image\/png;base64,/);
const png=Buffer.from(q42map.sourceVisualData.split(',')[1],'base64');
assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
assert.ok(png.length>1000);
assert.equal(q42map.correctAnswer,null,'A recovered visual does not authenticate an answer key');
assert.equal(q42map.scoreEligible,false);
assert.equal(q42map.ungraded,true);
assert.deepEqual(sourceII2013.questions[41].options,{A:'3 4 1 2',B:'3 1 4 2',C:'2 1 4 3',D:'2 4 1 3'});
assert.match(sourceII2013.questions[69].text,/decontrol the sugar industry/,'Q70 damaged OCR must be repaired');
assert.match(sourceII2013.questions[87].text,/Khasi and Jaintia/,'Q88 original numbered statements must remain');
assert.match(sourceII2013.questions[110].text,/Sachar Committee/,'Q111 committee matching lists recovered');
assert.match(sourceII2013.questions[119].text,/Nadal/,'Q120 final position recovered');
assert.equal(sourceII2013.questions[119].options.D,'Neither 1 nor 2');
assert.ok(sourceII2013.questions.every(q=>q.correctAnswer===null&&q.scoreEligible===false&&q.ungraded===true),'No study-source key used for scoring');
assert.equal(sourceII2013.grading,'disabled');
assert.equal(sourceII2013.officialAnswerKeyChecked,false);
assert.equal(sourceII2013.officialOriginalConfirmed,false);

const sourceII2016=JSON.parse(fs.readFileSync(path.join(base,'cds-ii-2016-gk.json'),'utf8'));
assert.deepEqual(sourceII2016.questions[5].options,{A:'1 only',B:'2 only',C:'2 and 3 only',D:'1, 2 and 3'},'Q6 original enumeration must be preserved');
assert.match(sourceII2016.questions[13].text,/hypocentre/,'Q14 four earthquake statements must remain in the stem');
assert.match(sourceII2016.questions[25].text,/Mg/,'Q26 matching-list definitions must remain present');
assert.deepEqual(sourceII2016.questions[28].options,{A:'C > O > H > N',B:'O > C > H > N',C:'N > C > H > O',D:'N > C > O > H'},'Q29 damaged study-PDF options must stay source-corrected');
assert.equal(sourceII2016.questions[33].options.A,'4 2 3 1','Q34 matching-code correction');
assert.deepEqual(sourceII2016.questions[50].options,sourceII2016.questions[52].options,'Q51–53 use same shared Assertion–Reason code');
assert.deepEqual(sourceII2016.questions[75].options,{A:'1 only',B:'1 and 3',C:'2 and 4 only',D:'1, 2 and 4'},'Q76 source-truncated D option restored');
assert.equal(sourceII2016.questions[95].options.C,'1, 3 and 4','Q96 study PDF duplicated option; retain alternative print comparison');
assert.deepEqual(sourceII2016.questions[107].options,{A:'CRISIL',B:'CARE',C:'ICRA',D:'All of the above'});
assert.match(sourceII2016.questions[115].text,/Kurinchi/,'Q116 matching-list definitions must remain present');
assert.ok(sourceII2016.questions.every(q=>q.correctAnswer===null&&q.scoreEligible===false&&q.ungraded===true));

const sourceII2017=JSON.parse(fs.readFileSync(path.join(base,'cds-ii-2017-gk.json'),'utf8'));
assert.deepEqual(sourceII2017.unresolvedSourceVisualNumbers,[82,101],'Undigitized source maps must stay explicitly flagged');
assert.deepEqual(idx.paperStatuses.find(p=>p.id===sourceII2017.id).unresolvedSourceVisualNumbers,[82,101]);
assert.match(sourceII2017.questions[15].text,/frictionless horizontal ground/,'Q16 misprinted source number must be restored');
assert.equal(sourceII2017.questions[15].sourcePages[0],3);
assert.deepEqual(sourceII2017.questions.slice(31,36).map(q=>q.options),Array(5).fill(sourceII2017.questions[31].options),'Q32–36 share original assertion-reason answer code');
assert.match(sourceII2017.questions[51].text,/NH-2/,'Q52 matching lists must not be lost to OCR');
assert.match(sourceII2017.questions[6].text,/Mitochondria/,'Q7 matching list must remain in stem');
assert.deepEqual(sourceII2017.questions[81].options,{A:'4 2 1 3',B:'3 1 2 4',C:'3 2 1 4',D:'4 1 2 3'});
for(const n of [82,101]){
 const q=sourceII2017.questions[n-1];
 assert.equal(q.diagramRequired,true);
 assert.equal(q.diagramStatus,'unresolved-original-figure');
 assert.equal(q.sourceVisualVerified,false);
 assert.ok(q.issues.some(x=>/map/i.test(x)));
 assert.ok(q.text.includes('original numbered map not digitized'));
 assert.equal(q.correctAnswer,null);assert.equal(q.scoreEligible,false);
}
assert.match(sourceII2017.questions[57].options.A,/ferromagnetic/);
assert.equal(sourceII2017.questions[57].options.A,sourceII2017.questions[57].options.B,'Do not silently rewrite duplicate options in an unverified study PDF');
const sourceI2017=JSON.parse(fs.readFileSync(path.join(base,'cds-i-2017-gk.json'),'utf8'));
assert.match(sourceI2017.questions[1].text,/DNA into RNA/);
assert.equal(sourceI2017.questions[10].options.B,'C/7','Q11 capacitor fraction recovered from printed source');
assert.equal(sourceI2017.questions[27].options.D,'R/5','Q28 parallel-wire printed fraction must remain readable');
assert.match(sourceI2017.questions[80].text,/Rowlatt Act/,'Q81 matching-list definitions must remain inside stem');
assert.deepEqual(sourceI2017.questions[110].options,sourceI2017.questions[111].options,'Q111–112 shared Assertion–Reason options');
assert.match(sourceI2017.questions[112].options.B,/Dr\. B\. R\. Ambedkar/,'Q113 initials must not split the option');
assert.equal(sourceI2017.questions[119].options.A,'The Supreme Court of India');
assert.ok(sourceI2017.questions.every(q=>q.correctAnswer===null&&q.scoreEligible===false&&q.ungraded===true));

const source2018=JSON.parse(fs.readFileSync(path.join(base,'cds-i-2018-gk.json'),'utf8'));
assert.match(source2018.questions[11].text,/sinkhole/);
assert.match(source2018.questions[33].text,/horizon/);
assert.match(source2018.questions[34].text,/Cloud/);
assert.match(source2018.questions[76].text,/World Soil Day/);
assert.match(source2018.questions[85].text,/Sikkim/);
assert.match(source2018.questions[113].text,/Kharoshthi/);
assert.deepEqual(source2018.questions[11].options,source2018.questions[17].options,'Original Q12–18 share the printed answer code');
const sourceII2018=JSON.parse(fs.readFileSync(path.join(base,'cds-ii-2018-gk.json'),'utf8'));
assert.match(sourceII2018.questions[1].text,/How many moles of CO/,'CDS II 2018 Q2 must be correctly numbered');
assert.match(sourceII2018.questions[7].text,/two miscible liquids/);
assert.match(sourceII2018.questions[7].options.B,/ρ1/);
assert.deepEqual(sourceII2018.questions[71].options,sourceII2018.questions[74].options,'Shared printed directions must apply to Q72–75');
assert.deepEqual(sourceII2018.questions[70].options,{A:'Jowar (Hybrid)',B:'Bajra',C:'Maize',D:'Soya bean'},'Q71 must not absorb the next four questions directions');
assert.match(sourceII2018.questions[113].text,/SWAYAM/);
assert.match(sourceII2018.questions[119].text,/Haridwar Kumbh Mela/);
assert.match(sourceII2018.questions[1].text,/CH4\(g\)/,'Cross-checked CH4 formula retained');
assert.ok(sourceII2018.questions[1].issues.some(x=>/CH4.*original scan image retrieval failed/.test(x)),'Distinguish secondary cross-check from original image verification');
const source2019=JSON.parse(fs.readFileSync(path.join(base,'cds-i-2019-gk.json'),'utf8'));
assert.match(source2019.questions[61].text,/vectors/);
assert.match(source2019.questions[61].options.B,/>/);
assert.match(source2019.questions[61].options.C,/</);
assert.match(source2019.questions[61].options.D,/−/);

assert.match(fs.readFileSync(path.join(root,'pyq-cds.html'),'utf8'),/120 questions per paper/);
const js=fs.readFileSync(path.join(root,'assets','js','pyq-cds.js'),'utf8');
assert.match(js,/correctAnswer!==null/);assert.match(js,/scoreEligible!==false/);
assert.match(js,/cacheKey/);assert.match(js,/exportResponses/);
assert.match(js,/officialAnswerKeyChecked!==false/);
assert.match(js,/diagramStatus==='unresolved-original-figure'/,'Missing maps must block answer selection');
assert.match(js,/btn.disabled=missingFigure/,'Undigitized source maps should not be answerable');
assert.match(js,/Source PDF page not yet mapped/,'Retyped source pages without precise map must not be called missing text');
console.log(`PASS: ${idx.paperStatuses.length} CDS source papers, ${stems} machine-recovered stems, ${options} provisional A-D blocks, 0 official keys and no scores`);
// Incomplete OCR positions must not count as attempted answers in the reader.
const cdsReader=fs.readFileSync(path.join(root,'assets','js','pyq-cds.js'),'utf8');
assert.ok(cdsReader.includes("btn.disabled=missingFigure||needsSourceReview(q)||!content.trim();"),'Reader must disable answers for incomplete text or missing alternatives');
assert.ok(cdsReader.includes("active.questions[Number(n)-1]?.extraction==='provisional-four-options'"),'Reader must discard locally saved answers for incomplete source positions');

// English scanned pages 12–18 of CDS II 2019 recovered Q28–54 in printed sequence.
for(let n=28;n<=54;n++){
 const q=reviewed.questions[n-1];
 assert.equal(q.extraction,'provisional-four-options',`Q${n} must have complete provisional choices`);
 assert.ok(q.text.trim().length>12);
 assert.ok('ABCD'.split('').every(l=>q.options[l].trim()));
 assert.equal(q.sourcePages[0],n<=34?12:n<=40?14:n<=47?16:18);
 assert.equal(q.correctAnswer,null);assert.equal(q.scoreEligible,false);
}

// Further English scan recovery: pages 20–28, preserving Q66 as unresolved.
for(const [start,end,page] of [[55,60,20],[61,65,22],[67,73,24],[74,80,26],[81,89,28]]){
 for(let n=start;n<=end;n++){
  const q=reviewed.questions[n-1];
  assert.equal(q.extraction,'provisional-four-options',`Q${n} needs the four A-D options`);
  assert.equal(q.sourcePages[0],page);
  assert.ok(q.text.trim().length>0,'Source short stems are valid when A–D choices are present');
  assert.ok('ABCD'.split('').every(l=>q.options[l].trim().length));
  assert.equal(q.correctAnswer,null);assert.equal(q.scoreEligible,false);
 }
}
assert.equal(reviewed.questions[65].extraction,'provisional-four-options','Recovered Q66 matching code should now be complete');

for(let n=90;n<=97;n++){
 const q=reviewed.questions[n-1];
 assert.equal(q.extraction,'provisional-four-options');assert.equal(q.sourcePages[0],30);
 assert.ok('ABCD'.split('').every(l=>q.options[l].trim()));
 assert.equal(q.correctAnswer,null);assert.equal(q.scoreEligible,false);
}

// CDS II 2019 is now structurally complete in English (not official-key certified).
assert.deepEqual(reviewed.stats,{textStems:120,provisionalFourOptionSets:120,missingOrPartialPositions:0,numberedPositions:120});
assert.deepEqual(reviewed.unresolvedQuestionNumbers,[]);
for(const n of [66,98,99,102,103,104,105,107,108,109,110,111,112,114,117,118,119,120]){
 const q=reviewed.questions[n-1];
 assert.equal(q.extraction,'provisional-four-options',`CDS II 2019 Q${n} must be recovered`);
 assert.ok(q.text.trim());assert.ok('ABCD'.split('').every(l=>q.options[l].trim()));
 assert.equal(q.correctAnswer,null);assert.equal(q.scoreEligible,false);assert.equal(q.ungraded,true);
}
for(let n=107;n<=110;n++)assert.match(reviewed.questions[n-1].options.A,/Statement II is the correct explanation/);

// CDS I 2020 opening scan pages: answer marks are not treated as an official key.
const c2020=JSON.parse(fs.readFileSync(path.join(base,'cds-i-2020-gk.json'),'utf8'));
assert.equal(c2020.stats.textStems,120);
assert.equal(c2020.stats.provisionalFourOptionSets,120);
assert.equal(c2020.unresolvedQuestionNumbers.length,0);
for(const [start,end,page] of [[1,5,3],[7,7,3],[8,8,5],[10,14,5],[16,16,5],[17,20,7],[22,22,7]]){
 for(let n=start;n<=end;n++){
  const q=c2020.questions[n-1];
  assert.equal(q.extraction,'provisional-four-options');assert.equal(q.sourcePages[0],page);
  assert.ok(q.text.trim());assert.ok('ABCD'.split('').every(l=>q.options[l].trim()));
  assert.equal(q.correctAnswer,null);assert.equal(q.scoreEligible,false);
 }
}

// CDS I 2020 source scan pages 9–17; avoid hallucinating Q24 and Q27.
for(const [start,end,page] of [[23,23,9],[25,26,9],[28,29,9],[34,36,11],[37,42,13],[45,46,15],[48,50,15],[51,57,17]]){
 for(let n=start;n<=end;n++){
  const q=c2020.questions[n-1];
  assert.equal(q.extraction,'provisional-four-options',`Q${n} source needs four options`);
  assert.equal(q.sourcePages[0],page);
  assert.ok(q.text.trim());assert.ok('ABCD'.split('').every(l=>q.options[l].trim()));
  assert.equal(q.correctAnswer,null);assert.equal(q.scoreEligible,false);
 }
}
assert.equal(c2020.questions[23].options.B,'x = 273 + y');
assert.match(c2020.questions[26].text,/path of urine flow/);
assert.equal(c2020.questions[1].options.B,'¹₁H and ²₁H');
assert.equal(c2020.questions[1].options.C,'¹²₆C and ¹⁴₆C');
assert.equal(c2020.questions[10].options.B,'⁹⁄₄ × 10⁸ m/s');
assert.equal(c2020.questions[10].options.C,'³⁄₂ × 10⁸ m/s');
assert.equal(c2020.questions[12].options.A,'N·m');
assert.equal(c2020.questions[12].options.B,'N/m');
assert.equal(c2020.questions[21].options.A,'2');
assert.equal(c2020.questions[24].options.D,'ohm·cm²');
assert.match(c2020.questions[86].text,/82 mining areas/);


// All sixteen CDS GK papers now have 120 provisional English A-D text positions.
assert.ok(idx.paperStatuses.every(e=>e.textStems===120&&e.provisionalFourOptionSets===120&&e.unresolvedPositions===0));
assert.equal(idx.paperStatuses.length*120,2040);
assert.deepEqual(c2020.stats,{textStems:120,provisionalFourOptionSets:120,missingOrPartialPositions:0,numberedPositions:120});
for(let n=1;n<=120;n++){
 const q=c2020.questions[n-1];
 assert.equal(q.extraction,'provisional-four-options',`CDS I 2020 Q${n} missing A-D`);
 assert.ok(q.text.trim());assert.ok('ABCD'.split('').every(l=>q.options[l].trim()));
 assert.equal(q.correctAnswer,null);assert.equal(q.scoreEligible,false);
}

// Official-source review is independent of OCR/transcription structural completeness.
const verification=JSON.parse(fs.readFileSync(path.join(base,'official-verification-status.json'),'utf8'));
assert.equal(verification.schemaVersion,1);
assert.equal(verification.gradingEnabled,false);
assert.equal(verification.paperCount,17);
assert.equal(verification.expectedQuestions,2040);
assert.equal(verification.papers.length,idx.paperStatuses.length);
for(const item of verification.papers){
 const paper=idx.paperStatuses.find(e=>e.id===item.id);
 assert.ok(paper,'Official-review manifest references unindexed source: '+item.id);
 assert.equal(item.sourceJson,'data/quizzes/cds-gk/'+paper.output);
 assert.equal(item.numberedPositions,120);
 assert.equal(item.provisionalFourOptionSets,paper.provisionalFourOptionSets);
 assert.equal(item.officialQuestionPaperMatched,false);
 assert.equal(item.officialFinalAnswerKeyMatched,false);
 assert.equal(item.officiallyScoreEligibleQuestions,0);
 assert.ok(['not-officially-verified','official-key-source-authenticated-source-paper-series-not-yet-fully-verified','candidate-full-series-a-key-unverified-two-source-conflicts','complete-third-party-english-typeset-120-questions-awaits-original-series-a-proofing'].includes(item.reviewStatus));
}

// Candidate series matching is evidence only, never an authorization to score.
for(const [id,series,anchorOptions] of [
 ['cds-i-2020-gk','A','C,D,C,B,D'],
 ['cds-ii-2019-gk','B','A,D,A,C,D']
]){
 const v=verification.papers.find(p=>p.id===id);
 assert.ok(v);
 assert.equal(v.candidateBookletSeries,series);
 assert.equal(v.seriesMatchStatus,'candidate-matched-not-officially-authenticated');
 assert.deepEqual(v.seriesMatchEvidence.slice(0,5).map(a=>a.question),[1,2,3,4,5]);
 assert.equal(v.seriesMatchEvidence.slice(0,5).map(a=>a.option).join(','),anchorOptions);
 assert.equal(v.officialQuestionPaperMatched,false);
 assert.equal(v.officialFinalAnswerKeyMatched,false);
 assert.equal(v.officiallyScoreEligibleQuestions,0);
 assert.match(v.candidateKeyMirror,/^https:\/\//);
}
assert.deepEqual(verification.papers.find(p=>p.id==='cds-ii-2019-gk').candidateSeriesDroppedQuestionNumbers,[53]);

// Separately archived UPSC-hosted Series B key is not an authorization to grade the text transcription.
const key2019=JSON.parse(fs.readFileSync(path.join(base,'official-key-candidates','cds-ii-2019-series-b.json'),'utf8'));
assert.equal(key2019.keySourceAuthenticated,true);
assert.equal(key2019.enabledForScoring,false);
assert.equal(key2019.scoreEligibleCount,0);
assert.equal(key2019.series,'B');
assert.equal(key2019.answers.length,120);
assert.deepEqual(key2019.answers.map(x=>x.number),Array.from({length:120},(_,i)=>i+1));
assert.ok(key2019.answers.every(x=>/^[ABCDX]$/.test(x.answer)));
assert.deepEqual(key2019.answers.filter(x=>x.answer==='X').map(x=>x.number),[53]);
for(const [n,a] of [[1,'A'],[2,'D'],[3,'A'],[4,'C'],[5,'D'],[46,'C'],[83,'C'],[98,'C'],[120,'A']])
 assert.equal(key2019.answers[n-1].answer,a);
const status2019=verification.papers.find(x=>x.id==='cds-ii-2019-gk');
assert.equal(status2019.officialFinalAnswerKeySourceAuthenticated,true);
assert.equal(status2019.officialFinalAnswerKeyMatched,false);
assert.equal(status2019.officiallyScoreEligibleQuestions,0);
assert.equal(status2019.officialSeriesBKeyTranscription,'data/quizzes/cds-gk/official-key-candidates/cds-ii-2019-series-b.json');

// Separate 15-row-by-8-series-column re-entry from published CDS II 2019 Series B
// key table (mirrored by Prepp); ensures the archived candidate key was not
// silently changed or misaligned by column-group order. This alone does not
// establish official question-booklet series alignment.
const seriesBPublishedRows=[
 'ABACBCCD','DAACBCCB','ABCCCAAB','CACDDBBD','DDBCCABB',
 'BADBCBBA','CAACDDAD','CDDXDCCB','CCADCBDB','CBDDCADA',
 'BDABACCA','CBABCBCB','ADDCBABB','BDBCBCBD','DCBACCDA'
];
assert.equal(seriesBPublishedRows.length,15);
assert.ok(seriesBPublishedRows.every(r=>/^[ABCDX]{8}$/.test(r)));
const seriesBSecondPass=Array.from({length:120},(_,i)=>seriesBPublishedRows[i%15][Math.floor(i/15)]);
assert.deepEqual(key2019.answers.map(e=>e.answer),seriesBSecondPass,
 'All 120 Series B answers must match independently entered published table');
assert.deepEqual(seriesBSecondPass.flatMap((v,i)=>v==='X'?[i+1]:[]),[53]);

// Source filter must include manually transcribed scan items as well as OCR scans.
assert.ok(js.includes("source==='scan'?p.sourceMode.includes('scan'):p.sourceMode.includes('pdf-text')"));
assert.ok(js.includes("Provisional answer key"));
for(const id of ['cds-ii-2019-gk','cds-i-2020-gk']){
 const e=idx.paperStatuses.find(x=>x.id===id);
 assert.ok(e.sourceMode.includes('scan'));
}

// CDS I 2020 Series A third-party table must remain isolated from scored questions.
// Official UPSC answer-key URL was not retrievable; mirror conflicts are unresolved.
const key2020=JSON.parse(fs.readFileSync(path.join(base,'official-key-candidates','cds-i-2020-series-a-third-party.json'),'utf8'));
assert.equal(key2020.series,'A');
assert.equal(key2020.sourceStatus,'third-party-mirrored-answer-table-not-independently-authenticated');
assert.equal(key2020.officialUPSCSourceAccessible,false);
assert.equal(key2020.enabledForScoring,false);assert.equal(key2020.scoreEligibleCount,0);
assert.equal(key2020.answers.length,120);
assert.deepEqual(key2020.answers.map(q=>q.number),Array.from({length:120},(_,i)=>i+1));
assert.ok(key2020.answers.every(q=>/^[ABCD]$/.test(q.answer)));
assert.deepEqual(key2020.discrepancyReviewRequired.map(q=>q.number),[10,87]);
assert.equal(key2020.answers[9].answer,'D'); // candidate mirror, NOT an adjudicated correct answer
assert.equal(key2020.answers[86].answer,'D'); // candidate mirror, NOT an adjudicated correct answer
const status2020=verification.papers.find(p=>p.id==='cds-i-2020-gk');
assert.equal(status2020.candidateSeriesAAnswerEntries,120);
assert.equal(status2020.officialFinalAnswerKeySourceAuthenticated,false);
assert.equal(status2020.officialFinalAnswerKeyMatched,false);
assert.equal(status2020.officiallyScoreEligibleQuestions,0);
assert.deepEqual(status2020.candidateKeyConflicts.map(q=>q.number),[10,87]);

// CDS discoverability regression: main PYQ entry, searchable typed library, per-paper routes.
const hub=fs.readFileSync(path.join(root,'pyq-hub.html'),'utf8');
const typedLibrary=fs.readFileSync(path.join(root,'pyq-typed-library.html'),'utf8');
const typedCatalogJS=fs.readFileSync(path.join(root,'assets','js','typed-pyq-catalog.js'),'utf8');
assert.ok(hub.includes('class="pyq-exam-tile" href="pyq-cds.html"'));
assert.ok(hub.includes('action("General Knowledge","pyq-cds.html?year="+x.year)'),'Open CDS GK for the selected year');
assert.ok(hub.includes('availableCDSYears.has(x.year)'),'Only uploaded CDS years may advertise text quizzes');
const cdsYearsFromHub=hub.split('availableCDSYears=new Set([')[1]?.split('])')[0];
assert.ok(cdsYearsFromHub,'Hub must declare the set of available CDS years');
assert.deepEqual(cdsYearsFromHub.split(',').map(Number).sort((a,b)=>a-b),
 [...new Set(idx.paperStatuses.map(p=>p.year))].sort((a,b)=>a-b));
assert.ok(js.includes("const year=params.get('year'),session=params.get('session')"),'CDS reader must accept year/session deep links');
assert.ok(js.includes("if(linked){$('yearFilter').value=String(linked.year);$('sessionFilter').value=linked.session;}"),'Direct paper links must focus the correct year and session');
assert.ok(typedLibrary.includes('assets/js/pyq-paper-cards.js'));
assert.ok(typedLibrary.includes('value="UPSC"'));
assert.ok(typedCatalogJS.includes("fetchJSON('data/quizzes/cds-gk/index.json')"));
assert.ok(typedCatalogJS.includes("paper:'CDS '+e.session+' · General Knowledge'"));
assert.ok(typedCatalogJS.includes(":'pyq-cds.html?paper='+e.id"),'Ungraded reader remains the fallback');
assert.ok(typedCatalogJS.includes("cds.gradingEnabled===false"),'Source inventory cannot confer scoring');
for(const p of idx.paperStatuses.filter(x=>x.scoredLink)){
 assert.match(p.scoredLink,/^pyq-cds-(?:i|ii)-20\d{2}-gk-scored\.html$/);
 assert.ok(fs.existsSync(path.join(root,p.scoredLink)));
 assert.ok(Number.isInteger(p.indicativeScorable)&&p.indicativeScorable>0&&p.indicativeScorable<=p.provisionalFourOptionSets);
}

assert.ok(typedCatalogJS.includes("sort((a,b)=>b.year-a.year"),'Recent CDS papers should not be buried beneath older entries');
assert.ok(idx.paperStatuses.every(p=>fs.existsSync(path.join(root,'data','quizzes','cds-gk',p.output))));

// Coverage inventory may not advertise source-missing CDS GK sittings as playable.
const coverage=JSON.parse(fs.readFileSync(path.join(base,'coverage-gaps-2008-2020.json'),'utf8'));
assert.equal(coverage.schemaVersion,1);
assert.equal(coverage.totalPossibleSessions,26);
assert.equal(coverage.locallyIndexedSessionPapers,17);
assert.equal(coverage.missingLocalSessionPapers,9);
assert.equal(coverage.slots.length,26);
const availableSlots=coverage.slots.filter(x=>x.status==='provisional-english-text-available');
const unavailableSlots=coverage.slots.filter(x=>x.status==='no-local-text-paper');
assert.equal(availableSlots.length,17);assert.equal(unavailableSlots.length,9);
assert.deepEqual(availableSlots.map(x=>x.paperId).sort(),idx.paperStatuses.map(x=>x.id).sort());
assert.ok(availableSlots.every(x=>x.quizUrl==='pyq-cds.html?paper='+x.paperId&&x.questionPositions===120&&!x.scoringEnabled));
assert.ok(unavailableSlots.every(x=>x.paperId===null&&x.quizUrl===null&&x.questionPositions===0&&!x.scoringEnabled));
assert.deepEqual(coverage.missingSessionLabels,[
 'CDS I 2009','CDS II 2009','CDS I 2011','CDS I 2013',
 'CDS I 2014','CDS II 2014','CDS I 2015','CDS II 2015',
 'CDS I 2016'
]);
const readerHtml=fs.readFileSync(path.join(root,'pyq-cds.html'),'utf8');
const bookletGK=[...readerHtml.matchAll(/href="pyq-booklet\.html\?paper=(cds-(?:i|ii)-20\d{2}-gk)"/g)].map(m=>m[1]);
const gkIds=[...idx.paperStatuses.map(p=>p.id),...bookletGK];
assert.equal(new Set(gkIds).size,gkIds.length,'Do not double count source and booklet practice editions');
assert.equal(bookletGK.length,17,'12 recent and 5 historical booklet practice routes');
assert.ok(readerHtml.includes(gkIds.length+' GK papers'));
assert.match(readerHtml,/2008–2026/);
assert.ok(readerHtml.includes('2008–2020'));
const institutional2020=verification.papers.find(p=>p.id==='cds-i-2020-gk').institutionalQuestionPaperListing;
assert.match(institutional2020.url,/ndl\.iitkgp\.ac\.in/);
assert.equal(institutional2020.questionPaperPdfInspected,false);
assert.equal(institutional2020.finalAnswerKeyAuthenticated,false);
assert.equal(verification.gradingEnabled,false);

const typedII2020=JSON.parse(fs.readFileSync(path.join(base,'cds-ii-2020-gk.json'),'utf8'));
assert.equal(typedII2020.questions.length,120);
assert.equal(typedII2020.grading,'disabled');
assert.equal(typedII2020.officialAnswerKeyChecked,false);
assert.equal(typedII2020.officialOriginalConfirmed,false);
assert.equal(typedII2020.sourceType,'commission-hosted-original-pdf-reference-with-third-party-typed-text');
assert.match(typedII2020.questions[0].text,/Budget Estimates of 2019-20/);
assert.equal(typedII2020.questions[0].options.A,'1, 2, 3, 4');
assert.equal(typedII2020.questions[81].text,'ASEEM is');
assert.match(typedII2020.questions[101].text,/converging lens/);
assert.match(typedII2020.questions[119].text,/environmental emergency/);
assert.equal(typedII2020.questions[119].options.B,'Mauritius');
assert.ok(typedII2020.questions.every(q=>q.correctAnswer===null&&q.scoreEligible===false&&q.ungraded===true&&q.extraction==='provisional-four-options'&&q.issues.length>=2));
assert.ok(js.includes("if(scored)start.href=p.scoredLink"));
assert.ok(js.includes("()=>openPaper(p.id)"));

const simplifiedReaderHTML=fs.readFileSync(path.join(root,'pyq-cds.html'),'utf8');
const simplifiedReaderJS=fs.readFileSync(path.join(root,'assets/js/pyq-cds.js'),'utf8');
for(const obsolete of ['quizHead','questionFilter','questionSearch','jumpNumber','jumpButton','attemptMeter']){
 assert.doesNotMatch(simplifiedReaderHTML,new RegExp('id="'+obsolete+'"'),'CDS reader must not expose obsolete toolbar '+obsolete);
 assert.doesNotMatch(simplifiedReaderJS,new RegExp('\\$\\(\\x27'+obsolete+'\\x27\\)'),'CDS JS must not require obsolete toolbar '+obsolete);
}
for(const retained of ['quizLayout','paperName','paperStats','palette','prev','next','nextIncomplete','attemptText','exportResponse','exportSource','clearResponse']){
 assert.ok(simplifiedReaderHTML.includes('id="'+retained+'"'),'Keep playable reader element '+retained);
}
assert.match(simplifiedReaderHTML,/Next unanswered/);
assert.match(simplifiedReaderHTML,/<details class="paper-tools">/);
assert.match(simplifiedReaderJS,/visible=Array\.from\(\{length:active\.questions\.length\}/);
assert.match(simplifiedReaderJS,/No official scoring/);
assert.doesNotMatch(simplifiedReaderHTML,/Ungraded \/ source review pending/);


// A verified candidate key is not a licence to score unverified booklet text.
// Keep all 120 numbered Series B positions aligned, and preserve the dropped
// Q53 marker until official-original transcription and option order are checked.
const candidate2019B=JSON.parse(fs.readFileSync(path.join(base,'official-key-candidates','cds-ii-2019-series-b.json'),'utf8'));
assert.equal(candidate2019B.year,2019);
assert.equal(candidate2019B.session,'II');
assert.equal(candidate2019B.series,'B');
assert.equal(candidate2019B.enabledForScoring,false);
assert.equal(candidate2019B.scoreEligibleCount,0);
assert.equal(candidate2019B.answers.length,120);
assert.deepEqual(candidate2019B.answers.map(a=>a.number),Array.from({length:120},(_,i)=>i+1),
 'Official candidate key must retain original Series B item numbering without gaps or duplicates');
assert.ok(candidate2019B.answers.every(a=>['A','B','C','D','X'].includes(a.answer)),
 'Candidate answer letters must be valid, with X reserved for dropped questions');
const dropped2019B=candidate2019B.answers.filter(a=>a.answer==='X').map(a=>a.number);
assert.deepEqual(dropped2019B,[53],'UPSC Series B Q53 is dropped, not a wrong answer');
assert.deepEqual(candidate2019B.droppedQuestionNumbers,dropped2019B);
assert.ok(reviewed.questions.every((q,i)=>q.number===candidate2019B.answers[i].number &&
 q.correctAnswer===null && q.scoreEligible===false && q.ungraded===true),
 'Do not silently apply the candidate key before all official original questions and options are checked');
