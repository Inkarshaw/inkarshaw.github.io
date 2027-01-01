(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const revised = document.currentScript?.dataset?.edition === 'revised';
  const path = revised ? 'data/quizzes/tnusrb-si-2025-series-b-revised.json' : 'data/quizzes/tnusrb-si-2025-series-b.json';
  const key = revised ? 'clearexams:si-2025:series-b:revised:v1' : 'clearexams:si-2025:series-b:practice:v1';
  const size = 140, duration = 150 * 60 * 1000, letters = 'ABCD';
  const diagrams = {
    103: ['intersection', 'Triangle contains 9, 5, 2. Circle contains 5, 2, 1. Rectangle contains 2, 1, 8.'],
    106: ['occupations', 'Rectangle regions 30, 22, 3, 8. Circle regions 25, 4, 22, 3. Triangle regions 4, 17, 3, 8.'],
    111: ['triangles', 'A rectangle with both diagonals drawn. Each vertical side also forms the inner edge of a triangular wing resting on the extended baseline. Each bottom corner of the rectangle is joined to a point halfway along the adjacent sloping outer edge.'],
    118: ['marks', 'Maths 90°, English 55°, Science 80°, Social science 65°, Tamil 70°.'],
    119: ['pattern', 'Top, left, bottom and centre. First diagram 9, 6, 14, 40. Second diagram 8, unknown, 10, 38.'],
    123: ['overlaps', 'Circle contains 5, 7, 4, 3, 2, 6, 9, 8, 1. Rectangle contains a separate 1 and 3 plus the circle’s 4, 3 and 2. Triangle contains the circle’s 6, 3 and 9. Hexagon contains the circle’s 9 and 8 plus a separate 4.'],
    125: ['groups', 'Left circle 1, 2, 3, 4. Right circle 2, 3, 5, 6. Bottom circle 3, 4, 5, 7.'],
    128: ['grid'],
    129: ['outlines', 'Rectangle 1, 3, 4, 5, 6, 7. Upright triangle 3, 4. Circle 1, 4, 6, 7. Sideways triangle 2, 6.'],
    136: ['wheel', 'From the top clockwise, 8, 15, 29, 57, 113, unknown.']
  };
  const el = (tag, text) => {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const set = (id, value) => { $(id).textContent = value; };
  const button = (name, fn) => {
    const b = el('button', name);
    b.onclick = fn;
    return b;
  };
  const nonempty = v => typeof v === 'string' && v.trim().length > 0;
  const four = a => Array.isArray(a) && a.length === 4 && a.every(nonempty) && new Set(a).size === 4;
  const validLegacyBank = d => d?.id === 'tnusrb-si-2025-open-series-b' && d.schemaVersion === 1 &&
    d.mode === 'editorial-practice' && d.bookletSeries === 'B' && d.finalKeyMapped === false &&
    d.standardScorable === 0 && d.practiceOnlyScorable === size && d.total === size &&
    /^https:\/\/www\.adda247\.com\//.test(d.sourceBooklet) && /^https:\/\/cdn\.testbook\.com\//.test(d.preliminaryKey) &&
    Array.isArray(d.questions) && d.questions.length === size && d.questions.every((q, i) =>
      q.number === i + 1 && Number.isInteger(q.pdfPage) && q.pdfPage >= 3 && q.pdfPage <= 47 &&
      q.figure === diagrams[i+1]?.[0] && [q.text, q.tamilText, q.explanation].every(nonempty) &&
      four(q.options) && four(q.tamilOptions) && /^[A-D]$/.test(q.practiceAnswer) &&
      /^[A-D]$/.test(q.preliminaryAnswer) &&
      (i === 3 ? q.practiceAnswer === 'A' && q.preliminaryAnswer === 'D' : q.practiceAnswer === q.preliminaryAnswer));
  const excludedRevised = [6,13,17,28,59,66,72,82,88,94,101];
  const comparisonExceptions = {6:'B',13:'A/B/C/D',17:'D',28:'A/B/C/D',59:'B',66:'A/B/C/D',72:'A/B/C/D',82:'D',88:'A/B/C/D',94:'A/B/C/D',101:'A/B/C/D'};
  const validRevisedBank = d => d?.id === 'tnusrb-si-2025-open-series-b-revised' && d.schemaVersion === 1 &&
    d.mode === 'revised-mirror-practice' && d.bookletSeries === 'B' && d.finalKeyMapped === true &&
    d.officialHostAuthenticated === false && d.verbatimCertified === false && d.standardScorable === 0 &&
    d.practiceOnlyScorable === 129 && d.total === size && JSON.stringify(d.excluded) === JSON.stringify(excludedRevised) &&
    /^https:\/\/www\.adda247\.com\//.test(d.sourceBooklet) &&
    d.revisedKeyPdf === 'https://media.9curry.com/uploads/attachment/attachment/87829/tnusrb-tnusrb-si-2025-revised-main-exam-answer-key-revised-answer-key-pdf-66e738.pdf' &&
    Array.isArray(d.keyRows) && d.keyRows.length === size && d.keyRows.every((r,i)=>r.number===i+1&&['A','B','C','D'].every(a=>/^(?:[A-D]|A\/B\/C\/D)$/.test(r.revisedFinal?.[a]))) &&
    Array.isArray(d.questions) && d.questions.length === size && d.questions.every((q,i)=>
      q.number===i+1 && Number.isInteger(q.pdfPage) && q.pdfPage>=3 && q.pdfPage<=47 &&
      q.figure===diagrams[i+1]?.[0] && [q.text,q.tamilText,q.explanation].every(nonempty) && four(q.options) && four(q.tamilOptions) &&
      q.publishedRevisedKey===d.keyRows[i].revisedFinal.B && q.scoreEligible===!excludedRevised.includes(q.number) &&
      (q.scoreEligible ? /^[A-D]$/.test(q.practiceAnswer)&&q.practiceAnswer===q.publishedRevisedKey : q.practiceAnswer===null&&nonempty(q.reviewNote)&&q.publishedRevisedKey===comparisonExceptions[q.number]));
  const validBank = revised ? validRevisedBank : validLegacyBank;
  let paper, state;
  const validState = s => s && Number.isInteger(s.index) && s.index >= 0 && s.index < size &&
    ['en','ta','both'].includes(s.language) && ['active','submitted','expired'].includes(s.status) &&
    (s.deadline === null || (Number.isSafeInteger(s.deadline) && s.deadline > 0)) &&
    Array.isArray(s.answers) && s.answers.length === size && s.answers.every(x => x === null || /^[A-D]$/.test(x)) &&
    Array.isArray(s.flags) && s.flags.length === size && s.flags.every(x => typeof x === 'boolean');
  const finished = () => state.status !== 'active';
  const expired = () => state.deadline !== null && state.deadline <= Date.now();
  const eligible = i => !revised || paper.questions[i].scoreEligible;
  const correct = i => eligible(i) && state.answers[i] === paper.questions[i].practiceAnswer;
  const answered = () => state.answers.filter(Boolean).length;
  function warnStorage() {
    $('storage').hidden = false;
    set('storage', 'Browser storage is unavailable. Keep this tab open to retain your attempt.');
    set('saveState', 'Session only');
  }
  function save() {
    try {
      localStorage.setItem(key, JSON.stringify(state));
      $('storage').hidden = true;
      set('saveState', 'Saved on this device');
    } catch { warnStorage(); }
  }
  function restore() {
    let raw;
    try { raw = localStorage.getItem(key); } catch { warnStorage(); return; }
    if (!raw) return;
    try {
      const record = JSON.parse(raw);
      if (validState(record)) return record;
    } catch { /* Keep the old value until a fresh start. */ }
    $('storage').hidden = false;
    set('storage','The saved attempt could not be read. Starting a paper will replace it.');
  }
  function languageText(parent, en, ta) {
    const lang = $('language').value;
    if (lang !== 'ta' || en === ta) parent.append(el('p', en));
    if (lang !== 'en' && en !== ta) {
      const p = el('p', ta);
      p.lang = 'ta';
      parent.append(p);
    }
  }
  function renderFigure(q) {
    const box = $('visual');
    box.replaceChildren();
    box.hidden = !q.figure;
    if (!q.figure) return;
    if (q.figure === 'grid') {
      const table = el('table');
      table.setAttribute('aria-label','Number pattern in three columns');
      for (const row of [[6,18,15],[3,2,5],[4,3,'?'],[8,27,9]]) {
        const tr = el('tr');
        for (const value of row) tr.append(el('td', value));
        table.append(tr);
      }
      box.append(table);
    } else {
      const img = el('img');
      img.className = 'diagram';
      img.alt = diagrams[q.number][1];
      img.onerror = () => img.replaceWith(el('p', img.alt));
      img.src = 'assets/tnusrb-si-2025/' + (revised ? 'revised/' + q.figure + '.webp' : q.figure + '.svg');
      box.append(img);
    }
  }
  function printedReview(q) {
    const item = q.printed;
    if (!revised || q.scoreEligible || !item) return;
    const panel = el('details');
    panel.className = 'printed-review';
    panel.append(el('summary', 'Series B · Printed question and options · p. ' + (q.pdfPage - 1)));
    if (q.number === 101) {
      languageText(panel, 'The two versions differ. English says boys will think before joining college. Tamil says they do not.',
        'ஆங்கிலத்தில் மாணவர்கள் யோசிப்பார்கள் என்றும் தமிழில் யோசிப்பதில்லை என்றும் அச்சிடப்பட்டுள்ளது.');
    }
    if (q.number === 72) {
      languageText(panel, 'Formulas are reproduced as printed, including apparent errors.',
        'வேதிச் சூத்திரங்கள் அச்சில் உள்ள பிழைகளுடன் தரப்பட்டுள்ளன.');
    }
    if (!item.tamilText && $('language').value !== 'en') {
      panel.append(el('p', 'இந்த வினா ஆங்கிலத்தில் மட்டுமே அச்சிடப்பட்டுள்ளது.'));
    }
    const stem = el('div');
    languageText(stem, item.text, item.tamilText || item.text);
    panel.append(stem);
    for (const [i, choice] of item.options.entries()) {
      const row = el('div');
      row.append(el('strong', letters[i] + '.'));
      const words = el('div');
      languageText(words, choice, item.tamilOptions?.[i] || choice);
      row.append(words);
      panel.append(row);
    }
    $('note').append(panel);
  }
  function drawQuestion() {
    const i = state.index, q = paper.questions[i], answer = state.answers[i], done = finished();
    set('number', 'Question ' + q.number + ' of ' + size);
    set('section', i < 80 ? 'A · General Knowledge' : 'B · Psychology');
    $('pdf').href = paper.sourceBooklet + '#page=' + q.pdfPage;
    set('pdf', 'Page ' + (q.pdfPage - 1) + ' ↗');
    $('pdf').setAttribute('aria-label','Open printed page ' + (q.pdfPage-1) + ' of the Series B scan');
    $('stem').replaceChildren();
    languageText($('stem'), q.text, q.tamilText);
    renderFigure(q);
    $('choices').replaceChildren();
    for (const [n, letter] of [...letters].entries()) {
      const option = button('', () => choose(letter));
      option.className = 'choice';
      option.setAttribute('aria-pressed', String(letter === answer));
      const label = el('span', letter);
      label.className = 'letter';
      const text = el('div');
      languageText(text, q.options[n], q.tamilOptions[n]);
      option.append(label, text);
      option.disabled = done;
      if (done && letter === q.practiceAnswer) option.classList.add('right');
      if (done && eligible(i) && letter === answer && !correct(i)) option.classList.add('wrong');
      $('choices').append(option);
    }
    $('clear').hidden = done;
    $('clear').disabled = !answer;
    $('prev').disabled = i === 0;
    set('next', i === size-1 ? (done ? 'Results ↑' : 'Finish') : 'Next →');
    $('solution').hidden = !done;
    if (done) {
      const result = correct(i) ? 'Correct' : answer ? 'Your answer ' + answer : 'Unanswered';
      set('outcome', eligible(i) ? result + ' · Practice answer ' + q.practiceAnswer : 'Comparison only · ' + (answer ? 'Your answer ' + answer : 'Blank') + ' · Mirrored key ' + q.publishedRevisedKey + ' · ' + (matchesKey(i) ? '½ mark' : '0 marks'));
      set('why', q.explanation);
      set('note', [q.note,q.reviewNote].filter(Boolean).join(' · '));
      printedReview(q);
      for (const [n, url] of (q.references || []).entries()) {
        if (!/^https:\/\/www\.pib\.gov\.in\//.test(url)) continue;
        const link = el('a', n ? 'Sikkim rail project' : 'Meghalaya rail service');
        link.href = url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        $('note').append(' · ', link);
      }
    }
    setFlag();
  }
  function setFlag() {
    const flagged = state.flags[state.index];
    $('flag').setAttribute('aria-pressed', String(flagged));
    set('flag', flagged ? 'Flagged ✓' : 'Flag');
  }
  const filters = {
    all: () => true,
    flagged: i => state.flags[i],
    blank: i => !state.answers[i],
    mistakes: i => eligible(i) && !correct(i),
    incorrect: i => eligible(i) && state.answers[i] && !correct(i),
    excluded: i => !eligible(i),
    correct
  };
  function palette() {
    const box = $('palette'), filter = filters[$('filter').value];
    const top = box.scrollTop, done = finished();
    box.replaceChildren();
    for (const [from, end, title] of [[0,80,'General Knowledge'],[80,140,'Psychology']]) {
      const grid = el('div');
      grid.className = 'grid';
      for (let i = from; i < end; i++) {
        if (!filter(i)) continue;
        const b = button(i+1, () => navigate(i));
        const has = !!state.answers[i];
        const status = done && !eligible(i) ? 'ungraded' : !has ? 'unanswered' : !done ? 'answered' : correct(i) ? 'correct' : 'incorrect';
        b.setAttribute('aria-label','Question ' + (i+1) + ', ' + status + (state.flags[i] ? ', flagged' : ''));
        if (state.index === i) b.setAttribute('aria-current','true');
        if(done && !eligible(i)) b.classList.add('excluded');
        else if (has) b.classList.add(done && !correct(i) ? 'wrong' : 'done');
        if (state.flags[i]) b.classList.add('flagged');
        grid.append(b);
      }
      if (grid.childElementCount) box.append(el('h3', title), grid);
    }
    if (!box.childElementCount) box.append(el('p','No questions match this filter.'));
    box.scrollTop = top;
    set('flags', state.flags.filter(Boolean).length + ' flagged');
    set('legend', (done ? 'Green = correct · Red = incorrect' : 'Green = answered') + ' · White = blank · Dot = flagged' + (done&&revised?' · Grey = comparison only':''));
    set('progressText', answered() + ' / 140 answered');
    $('progress').value = answered();
  }
  function focusQuestion() {
    $('number').focus({preventScroll:true});
    document.querySelector('.question').scrollIntoView({block:'start'});
  }
  function choose(value) {
    if (finished() || tick()) return;
    state.answers[state.index] = value;
    save();
    const choices = [...$('choices').children];
    choices.forEach((b, i) => b.setAttribute('aria-pressed', String(letters[i] === value)));
    $('clear').disabled = !value;
    if (!value) choices[0].focus({preventScroll:true});
    palette();
  }
  function navigate(i) {
    if (tick() || i < 0 || i >= size) return;
    state.index = i;
    save();
    drawQuestion();
    palette();
    focusQuestion();
  }
  function tick() {
    if (!state || finished() || state.deadline === null) return false;
    if (expired()) { finish('expired'); return true; }
    const remaining = Math.max(0, Math.ceil((state.deadline - Date.now()) / 1000));
    const pad = n => String(n).padStart(2,'0');
    set('timer', [Math.floor(remaining / 3600), Math.floor(remaining / 60) % 60, remaining % 60].map(pad).join(':'));
    $('timer').classList.toggle('urgent', remaining <= 300);
    return false;
  }
  function matchesKey(i) {
    const answer = state.answers[i];
    return typeof answer === 'string' && /^[A-D]$/.test(answer) &&
      paper.questions[i].publishedRevisedKey.split('/').includes(answer);
  }
  function showComparison(total) {
    const accepted = excludedRevised.filter(n => matchesKey(n-1));
    const any = accepted.filter(n => comparisonExceptions[n] === 'A/B/C/D').length;
    const matches = total + accepted.length;
    const gk = paper.questions.slice(0,80).filter((_,i)=>matchesKey(i)).length;
    set('comparisonMark', 'Full key comparison · ' + (matches/2).toFixed(1) + ' / 70');
    set('comparisonCounts', matches + ' matched · ' + (answered()-matches) + ' unmatched · ' + (size-answered()) + ' blank');
    set('comparisonExtra', 'Additional credit +' + (accepted.length/2).toFixed(1) + ' · ' + any + '/7 all-option · ' + (accepted.length-any) + '/4 disputed');
    set('comparisonSplit','General Knowledge ' + gk/2 + ' / 40 · Psychology ' + (matches-gk)/2 + ' / 30');
    $('compare').hidden = false;
    $('reviewExcluded').onclick = () => {
      $('filter').value = 'excluded';
      navigate(excludedRevised[0]-1);
      $('palette').scrollTop = 0;
    };
  }
  function showResults() {
    const scores = paper.questions.map((q,i) => Number(correct(i)));
    const total = scores.reduce((a,b) => a+b,0);
    const first = scores.slice(0,80).reduce((a,b) => a+b,0);
    set('finishType', state.status === 'expired' ? 'Time up · Practice score' : 'Paper submitted · Practice score');
    const graded = paper.questions.filter((q,i)=>eligible(i)).length;
    const gradedAnswered = state.answers.filter((a,i)=>a&&eligible(i)).length;
    const firstGraded = paper.questions.slice(0,80).filter((q,i)=>eligible(i)).length;
    set('mark', (total/2).toFixed(1) + ' / ' + graded/2);
    set('breakdown', total + ' correct · ' + (gradedAnswered-total) + ' incorrect · ' + (graded-gradedAnswered) + ' unanswered' + (revised ? ' · '+(size-graded)+' excluded' : ''));
    set('split', 'General Knowledge ' + first/2 + ' / '+firstGraded/2+' · Psychology ' + (total-first)/2 + ' / '+(graded-firstGraded)/2);
    if (revised && $('compare')) showComparison(total);
    $('mistakes').hidden = total === graded;
    for (const [value, label] of [['mistakes','Incorrect and blank'],['incorrect','Incorrect'],['correct','Correct'],...(revised?[['excluded','Comparison only (11)']]:[])]) {
      $('filter').add(new Option(label,value));
    }
  }
  function render() {
    $('intro').hidden = !!state;
    $('attempt').hidden = !state;
    $('filter').options.length = 3;
    $('filter').value = 'all';
    for (const id of ['outcome','why','note']) set(id,'');
    if (!state) return;
    if (tick()) return;
    const done = finished();
    $('language').value = state.language;
    $('summary').hidden = !done;
    $('submit').hidden = $('restart').hidden = done;
    $('timer').hidden = done;
    if (state.deadline === null) {
      set('timer','Untimed');
      $('timer').classList.remove('urgent');
    }
    if (done) showResults();
    drawQuestion();
    palette();
  }
  function start(timed) {
    state = {answers:Array(size).fill(null), flags:Array(size).fill(false), index:0,
      language:$('language').value, deadline:timed ? Date.now()+duration : null, status:'active'};
    save();
    render();
    focusQuestion();
  }
  function finish(reason) {
    if (!state || finished()) return;
    state.status = reason;
    save();
    render();
    $('summary').focus({preventScroll:true});
    $('summary').scrollIntoView();
  }
  function submit() {
    if (finished() || tick()) return;
    const message = 'Submit this practice paper? ' + answered() + ' answered, ' + (size-answered()) +
      ' blank and ' + state.flags.filter(Boolean).length + ' flagged. Answers will be locked.';
    const ok = confirm(message);
    if (!tick() && ok) finish('submitted');
  }
  function reset() {
    if (tick() || !confirm('Clear this Series B practice attempt and return to the start?')) return;
    try { localStorage.removeItem(key); } catch { warnStorage(); }
    state = null;
    render();
    $('timed').focus({preventScroll:true});
    window.scrollTo(0,0);
  }
  $('timed').onclick = () => start(true);
  $('untimed').onclick = () => start(false);
  $('flag').onclick = () => {
    if (tick()) return;
    state.flags[state.index] = !state.flags[state.index];
    save();
    setFlag();
    palette();
  };
  $('language').onchange = () => {
    if (!state || tick()) return;
    state.language = $('language').value;
    save();
    drawQuestion();
  };
  $('clear').onclick = () => choose(null);
  $('prev').onclick = () => navigate(state.index - 1);
  $('next').onclick = () => {
    if (state.index < size-1) navigate(state.index + 1);
    else if (!finished()) submit();
    else { $('summary').focus(); $('summary').scrollIntoView(); }
  };
  $('submit').onclick = submit;
  $('restart').onclick = $('retry').onclick = reset;
  $('filter').onchange = () => { palette(); $('palette').scrollTop = 0; };
  $('mistakes').onclick = () => {
    $('filter').value = 'mistakes';
    navigate(paper.questions.findIndex((_,i) => eligible(i)&&!correct(i)));
    $('palette').scrollTop = 0;
  };
  $('jump').onclick = () => {
    $('navigation').focus({preventScroll:true});
    $('navigation').scrollIntoView({block:'start'});
    $('palette').querySelector('[aria-current]')?.scrollIntoView({block:'nearest'});
  };
  async function load() {
    try {
      const res = await fetch(path, {cache:'no-cache'});
      if (!res.ok) throw Error('Paper unavailable');
      paper = await res.json();
      if (!validBank(paper)) throw Error('Incompatible paper');
      $('book').href = paper.sourceBooklet;
      $('prelim').href = revised ? paper.revisedKeyPdf : paper.preliminaryKey + '#page=6';
      $('book').hidden = $('prelim').hidden = false;
      state = restore();
      render();
      $('loading').hidden = true;
      setInterval(tick, 1000);
      document.addEventListener('visibilitychange', tick);
      window.addEventListener('pageshow', tick);
    } catch {
      $('intro').hidden = $('attempt').hidden = true;
      $('loading').hidden = false;
      set('loading','The question paper could not be loaded or verified. ');
      $('loading').append(button('Try again', () => location.reload()));
    }
  }
  load();
})();
