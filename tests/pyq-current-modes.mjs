// Current quiz input checks. Passing does not certify wording or authenticate keys.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const file=p=>new URL('../'+p,import.meta.url);
const read=p=>readFileSync(file(p),'utf8');
const json=p=>JSON.parse(read('data/quizzes/'+p+'.json'));
const draft=(id,y)=>json('pyq-reader-drafts/'+(existsSync(file('data/quizzes/pyq-reader-drafts/'+id+'.json'))?id:y+'/'+id));
const seq=(rows,start,count,id)=>assert.deepEqual(rows.map(q=>q.number),Array.from({length:count},(_,i)=>start+i),id+' question positions');
const token=k=>typeof k==='string'&&/^(?:ALL|[A-E](?:\/[A-E])*)$/.test(k);
const src=(html,name)=>assert.ok(html.includes(name),'Page does not load '+name);
export function checkCurrentMode(e){
  const y=e.year,id=e.id;
  if(e.fullPaperPracticeLink||/^pyq-group2-\d{4}-(ta|en)-full\.html$/.test(e.link)){
    const href=e.fullPaperPracticeLink??e.link,html=read(href),jsPath='assets/js/pyq-group2-'+y+'-full.js';
    src(html,jsPath);
    const js=read(jsPath);
    src(js,id);
    const part=id.includes('-general-english-')?'en':id.includes('-general-tamil-')?'ta':'gs';
    const d=draft(id,y), rows=d.questionCandidates;
    assert.equal(d.id,id);
    const start=rows[0].number;
    seq(rows,start,100,id);
    assert.equal(e.typed,100);
    if(y===2025){
      assert.equal(d.tentativeKeyReview.officialFinalKeyVerified,false);
      const keys=rows.map(q=>d.tentativeKeyReview.entries[q.number]);
      assert.ok(keys.every(k=>k===null||/^[A-D]$/.test(k)),id+' tentative key slots');
      assert.equal(e.practiceOnlyScorable,keys.filter(Boolean).length);
      assert.equal(e.scorable,0);
      assert.equal(e.keyStatus,'tentative-only');
    }else{
      const name='tnpsc-group2-'+y+'-full-'+(y===2017?'practice':'final')+'-keys';
      src(js,name+'.json');
      const bank=json(name),keys=bank[part];
      assert.equal(bank.year,y);
      assert.equal(keys.length,100);
      assert.ok(keys.every(x=>token(y===2017?x.key:x)),id+' full-paper key slots');
      if(y===2017){
        seq(keys,start,100,id+' tentative key');
        assert.equal(bank.finalKeyVerified,false);
        assert.equal(e.scorable,0);
        assert.equal(e.practiceOnlyScorable,100);
        assert.equal(e.keyStatus,'tentative-only');
      }else{
        assert.notEqual(e.link,href,id+' reviewed/reader link must not be replaced with broader grading');
        assert.ok(/^https:\/\/(?:www\.)?tnpsc\.gov\.in\//i.test(bank.source),id+' official key source');
        if(e.historicalKeyScorable!==undefined)assert.equal(e.historicalKeyScorable,keys.length);
      }
    }
    // Continue with the legacy per-question source/subset comparison when applicable.
    return !e.fullPaperPracticeLink;
  }
  if(/^pyq-upsc-\d{4}-(?:gs1|csat)-scored\.html$/.test(e.link)){
    const html=read(e.link),key=html.match(/\bconst KEY='([A-DX]+)'/)?.[1];
    const d=y===2026?json(id):draft(id,y), q=d.questions??d.questionCandidates;
    assert.equal(d.id,id);
    seq(q,1,e.typed,id);
    assert.equal(key?.length,e.typed,id+' key slot count');
    const graded=[...key].filter(a=>a!=='X').length;
    if(y===2026){
      src(html,'assets/js/upsc-2026-pyq-data.js');
      assert.equal(e.keyStatus,'tentative-only');
      assert.equal(e.scorable,0);
      assert.equal(e.practiceOnlyScorable,graded);
    }else{
      src(html,'pyq-reader-drafts/'+id+'.json');
      assert.equal(e.scorable,graded);
    }
    return true;
  }
  if(/^tnpsc-g1-(2022|2024|2026)-source-quiz\.html$/.test(e.link)){
    const d=json('tnpsc-group1-'+y+'-source-transcription');
    seq(d.questions,1,e.typed,id);
    if(y===2026){
      assert.ok(d.questions.every(q=>/^[A-E]$/.test(q.observedBookletMark)&&q.accepted.length===0),id+' tentative marks cannot become formal answers');
      assert.equal(e.scorable,0);
      assert.equal(e.keyStatus,'tentative-only');
      assert.equal(e.practiceOnlyScorable,d.questions.length);
    }else if(y===2022){
      assert.ok(d.questions.every(q=>q.accepted.length===0),id+' original key crosswalk must not confer formal marks');
      assert.equal(e.scorable,0);
      assert.equal(e.practiceOnlyScorable,d.questions.length);
      assert.match(read(e.link),/provisional/i);
    }else{
      assert.equal(e.ordinaryKeyScorable,d.questions.filter(q=>q.accepted.length).length);
      assert.equal(e.scorable,d.questions.length);
      assert.equal(e.allOptionPracticeScorable,d.questions.filter(q=>!q.accepted.length).length);
    }
    return true;
  }
  if(/^pyq-group1-\d{4}-full\.html$/.test(e.link)){
    const jsPath='assets/js/pyq-group1-'+y+'-full.js';
    src(read(e.link),jsPath);
    const js=read(jsPath);
    const path=js.match(/tnpsc-g1-\d{4}-[a-z0-9-]+-final-keys\.json/)?.[0];
    assert.ok(path,id+' timed route must load an identifiable key bank');
    const k=json(path.slice(0,-5)),d=json('tnpsc-group1-multiyear-typed-draft').papers.find(p=>p.year===y);
    seq(d.questions,1,e.typed,id);
    assert.equal(k.year,y);
    assert.equal(k.keys.length,e.typed);
    assert.ok(k.keys.every(token),id+' key slots');
    assert.equal(k.keys.filter(q=>q==='ALL').length,e.allOptionPracticeScorable);
    if(e.sourceRequiredCount!==undefined&&k.sourceRequired)assert.equal(k.sourceRequired.length,e.sourceRequiredCount);
    if(y===2025){
      const review=json('tnpsc-g1-2025-reviewed-study');
      assert.equal(review.corrections.length,e.scorable);
      assert.equal(review.corrections.length+e.provisionalPracticeScorable,e.typed);
      assert.equal(new Set(review.corrections.map(q=>q.number)).size,e.scorable);
    }else if([2015,2017].includes(y)){
      const review=json('tnpsc-g1-'+y+'-corrected-study');
      assert.equal(e.ordinaryKeyScorable,e.typed-k.sourceRequired.length);
      assert.equal(e.correctedStudyScorable,e.ordinaryKeyScorable+review.corrections.length);
    }else{
      assert.equal(e.scorable,0);
      assert.equal(e.practiceOnlyScorable,k.keys.length);
    }
    return true;
  }
  if(/^tnpsc-group1-(2007|2009|2010)-paper\.html/.test(e.link)){
    const h=read(e.link.split('?')[0]);
    const path=h.match(/tnpsc-g1-\d{4}-series-[a-z]-editorial-keys\.json/)?.[0];
    assert.ok(path,id+' missing editorial key manifest');
    const k=json(path.slice(0,-5));
    assert.equal(k.officialKeyVerified,false);
    assert.equal(k.year,y);
    assert.equal(k.entries.length,e.typed);
    assert.equal(e.keyStatus,'editorial-practice-only');
    assert.equal(e.scorable,0);
    assert.equal(e.practiceOnlyScorable,k.entries.length);
    return true;
  }
  return false;
}
