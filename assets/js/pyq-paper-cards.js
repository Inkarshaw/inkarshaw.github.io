// Display one entry per playable paper, keeping distinct language papers and sessions.
window.pyqPapers = function(rows) {
 const papers=new Map();
 for(const row of rows){
  const link=row.fullPaperPracticeLink||row.link;
  if(!/^(?:(?:tnpsc|tnusrb|pyq)-[a-z0-9-]+\.html(?:\?year=20\d{2})?|tnpsc-group1-200[79]-paper\.html\?edition=practice|pyq-bulk-reader\.html\?paper=[a-z0-9-]+|pyq-cds\.html\?paper=cds-(?:i|ii)-20\d{2}-gk)$/.test(link)||papers.has(link))continue;
  const entry={...row,link};
  const full=link.match(/^pyq-group2-20\d{2}-(ta|en)-full\.html$/);
  if(full){
   entry.paper='Group II / IIA · General '+(full[1]==='ta'?'Tamil':'English')+' + General Studies';
   entry.total=entry.typed=200;
  }
  const graded=full||row.practiceOnlyScorable||row.scorable||row.editorialPracticeScorable;
  entry.notice=graded?'Provisional answer key':'Ungraded practice';
  if(/^tnpsc-g1-(2007|2009|2010)$/.test(row.id))entry.notice='Adapted practice · Unofficial answers';
  if(row.id==='tnusrb-si-2025-open-series-b')entry.notice='Adapted practice · Provisional answer key';
  if(/^tnpsc-g1-(2011|2015|2017|2024)$/.test(row.id))entry.notice='';
  papers.set(link,entry);
 }
 return [...papers.values()];
};
