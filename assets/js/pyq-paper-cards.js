// Display one entry per playable paper, keeping distinct language papers and sessions.
window.pyqPapers = function(rows) {
 const papers=new Map();
 for(const row of rows){
  if(row.booklet&&!row.questionText)continue;
  const link=row.id==='tnusrb-si-2025-open-series-b'&&row.revisedPracticeLink==='tnusrb-si-2025-revised-quiz.html'?row.revisedPracticeLink:row.id==='tnpsc-g1-2025'&&row.sourcePracticeUrl==='tnpsc-g1-2025-source-quiz.html'?row.sourcePracticeUrl:row.fullPaperPracticeLink||row.link;
  if(!/^(?:(?:tnpsc|tnusrb|pyq)-[a-z0-9-]+\.html(?:\?year=20\d{2})?|tnpsc-group1-200[79]-paper\.html\?edition=practice|pyq-booklet\.html\?paper=[a-z0-9-]+|pyq-bulk-reader\.html\?paper=[a-z0-9-]+|pyq-cds\.html\?paper=cds-(?:i|ii)-20\d{2}-gk)$/.test(link)||papers.has(link))continue;
  const entry={...row,link};
  const full=link.match(/^pyq-group2-20\d{2}-(ta|en)-full\.html$/);
  if(full){
   entry.paper='Group II / IIA · General '+(full[1]==='ta'?'Tamil':'English')+' + General Studies';
   entry.total=entry.typed=200;
  }
  const graded=full||row.practiceOnlyScorable||row.scorable||row.editorialPracticeScorable;
  entry.notice=graded?'Provisional answer key':'Ungraded practice';
  if(/^tnpsc-g1-(2007|2009|2010)$/.test(row.id))entry.notice='Adapted practice · Unofficial answers';
  if(row.id==='tnusrb-si-2025-open-series-b')entry.notice=row.keyStatus==='revised-mirror-practice'&&row.practiceOnlyScorable===129?'129/140 graded · revised mirror · Practice wording':'Adapted practice · Provisional answer key';
  if(/^tnpsc-g1-(2011|2015|2017|2024)$/.test(row.id))entry.notice='';
  if(row.booklet||row.gk){
   entry.notice=(row.booklet?'Typed practice · ':'')+(row.scorable?row.scorable+'/'+row.total+' provisionally graded':'Ungraded');
   if(row.keyKind==='commission')entry.notice='Typed practice · '+row.scorable+'/'+row.total+' graded with published key';
   if(row.questionText)entry.notice=row.id==='tnusrb-si-2015-open-a-typed'?row.scorable+'/'+row.total+' graded · Editorial practice key':row.scorable+'/'+row.total+' graded with published key · Practice wording';
   if(row.partial)entry.notice='Incomplete · '+(row.scorable?row.scorable+'/'+row.total+' provisionally graded':'Ungraded');
   if(row.written)entry.notice='Written practice · Self-review';
   entry.label=row.total+(row.partial?' of '+row.fullCount:'')+' questions · '+entry.notice;
  }
  if(row.exam==='TNUSRB'){
   const n=row.id==='tnusrb-si-2025-open-series-b'?row.practiceOnlyScorable:row.scorable;
   const note=row.id==='tnusrb-pc-2008-gk-study'?'Adapted GK · Editorial choices':
      row.id==='tnusrb-si-2025-tamil-c'?'Series C':
      row.id==='tnusrb-si-2025-open-series-b'?'Revised key copy':
      row.id==='tnusrb-si-2015-open-a-typed'?'Editorial key':'Practice';
   entry.notice=(row.partial?'Incomplete · ':'')+note+' · '+n+'/'+row.total+' graded';
   entry.label=row.partial?row.total+' of '+row.fullCount+' · '+note:entry.notice;
  }
  if(row.id==='tnusrb-si-2020')entry.paper+=' · 2019 recruitment';
  papers.set(link,entry);
 }
 return [...papers.values()];
};
