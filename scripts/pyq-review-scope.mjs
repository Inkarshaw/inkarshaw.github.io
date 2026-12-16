// The eight-paper register measures source-cautious eligibility, not
// later optional practice credit offered by the full-paper quiz.
export function sourceCautiousCount(entry){
  if(entry.ordinaryKeyScorable===undefined)return entry.scorable;
  const ordinary=entry.ordinaryKeyScorable;
  if(!Number.isSafeInteger(ordinary)||ordinary<0||ordinary>entry.scorable||
     entry.historicalKeyScorable!==entry.scorable)
    throw Error('Invalid source-cautious / practice split: '+entry.id);
  return ordinary;
}
export function auditRouteMatches(paper,entry){
  return paper.quizUrl===entry.link||
    (entry.id==='tnpsc-g1-2026'&&paper.quizUrl==='tnpsc-g1-2026-quiz.html'&&
      entry.link==='tnpsc-g1-2026-source-quiz.html'&&entry.scorable===0&&
      entry.keyStatus==='tentative-only'&&entry.practiceOnlyScorable===entry.typed);
}
