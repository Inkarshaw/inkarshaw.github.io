(async function () {
  'use strict';
  const {json,escape,link,syllabusURL,notificationHTML,notificationPlaceholderHTML,formatDate} = window.ClearExams;
  const host = document.getElementById('content');
  const upscPrelims = 'https://www.upsc.gov.in/previous-exam-details/?q=Civil+Services+%28Preliminary%29+Examination';
  const upscMains = 'https://cms.upsc.gov.in/previous-exam-details/?q=Civil+Services+%28Main%29+Examination';

  try {
    const [catalog,routes] = await Promise.all([json('data/exams/exam-catalog.json'),json('data/exams/exam-routes.json')]);
    const id = new URLSearchParams(location.search).get('exam') || 'tnpsc-group-4';
    const exam = Object.values(catalog).flatMap(body => body.items).find(item => item.id === id);

    if (!exam) {
      document.getElementById('examTitle').textContent = 'Choose an examination';
      host.innerHTML = '<section class="panel"><h2>That examination was not found</h2><p>Choose an exam category to continue.</p>' + Object.entries(catalog).map(([key,body]) => link(body.name,'exam-posts.html?exam='+key)).join(' ') + '</section>';
      return;
    }

    const body = catalog[exam.category], route = routes[exam.category] || {};
    try { localStorage.setItem('clearexamsTargetExamV1', exam.category); } catch { /* The preparation page does not require storage. */ }
    const group4 = id === 'tnpsc-group-4';
    const group1 = id === 'tnpsc-group-1';
    const group2 = id === 'tnpsc-group-2' || id === 'tnpsc-group-2a';
    const group2a = id === 'tnpsc-group-2a';
    const policeSI = ['tnusrb-si-taluk','tnusrb-si-ar','tnusrb-si-tsp'].includes(id);
    const policePC = id === 'tnusrb-police-constable';
    const police = policeSI || policePC;
    const civilServices = exam.category === 'upsc' && exam.syllabus === 'upsc-civil-services';
    const rail = exam.category === 'railways' ? railwayPath(id) : null;
    const railSyllabus = rail ? 'syllabus-category.html?exam=rrb#'+rail.syllabus : '';
    const sscExam = id === 'ssc-cgl' ? 'CGL' : id === 'ssc-chsl' ? 'CHSL' : '';
    const sscSyllabus = sscExam ? 'syllabus-category.html?exam=ssc#'+exam.syllabus : '';
    const sscAnswerKeys = 'https://ssc.gov.in/home/answer-key';
    const policePaper = policeSI ? 'tnusrb-si-2020-quiz.html' : 'tnusrb-pc-quiz.html';
    const policePaperLabel = policeSI ? 'Open SI 2020 · Series C practice' : 'Open Police Constable past papers';
    const group1Preview = 'tnpsc-g1-2026-source-quiz.html';
    const group2Practice = 'pyq-bulk-reader.html?paper=tnpsc-group-ii-iia-2025-gs-ccse2-2at-reviewed';
    const quizURL = 'daily-quiz.html?exam=' + encodeURIComponent(route.quizExam || body.name);
    const pyqURL = sscExam ? 'pyq-hub.html?exam=ssc&paperExam='+encodeURIComponent(sscExam)+'#filterHeading' : rail?.index ? 'pyq-hub.html?exam=railways&paperExam='+encodeURIComponent(rail.index)+'#filterHeading' : route.pyqRoute || '#papers';
    const upscQuickStart = civilServices ? `
      <section class="panel" aria-labelledby="upsc-quick-start">
        <p class="eyebrow">UPSC Civil Services study dashboard</p>
        <h2 id="upsc-quick-start">Prepare for Prelims and Mains</h2>
        <p>These study resources are shared across Civil Services. The eligibility section below is specific to the selected service.</p>
        <div class="actions">
          ${link('Prelims practice','#practice','button')}
          ${link('Mains answer writing','answer-writing.html','button')}
          ${link('Read the syllabus','#syllabus')}
          ${link('Study materials','#notes')}
          ${link('Official past papers','#papers')}
        </div>
      </section>` : '';
    const sscQuickStart = sscExam ? `
      <section class="panel" aria-labelledby="ssc-quick-start">
        <p class="eyebrow">SSC ${sscExam} study dashboard</p>
        <h2 id="ssc-quick-start">Prepare for Tier I and Tier II</h2>
        <p>Use the tier-wise syllabus to plan your study, then review ${sscExam} paper references or try short SSC topic quizzes.</p>
        <div class="actions">
          ${link('Open '+sscExam+' syllabus',sscSyllabus,'button')}
          ${link('Browse '+sscExam+' paper references',pyqURL)}
          ${link('SSC topic practice','#practice')}
          ${link('Study materials','#notes')}
          ${link('Timed practice options','#mocks')}
          ${link('Switch to '+(sscExam==='CGL'?'CHSL':'CGL'),'exam-preparation.html?exam='+(sscExam==='CGL'?'ssc-chsl':'ssc-cgl'))}
        </div>
      </section>` : '';
    const railQuickStart = rail ? `
      <section class="panel" aria-labelledby="rrb-quick-start">
        <p class="eyebrow">RRB · ${rail.name} study dashboard</p>
        <h2 id="rrb-quick-start">Prepare for ${rail.name}</h2>
        <p>${rail.index==='NTPC' ? 'Graduate and Undergraduate routes share paper references. Check your post’s notice for later selection stages.' : rail.index==='Group D' ? 'Plan the written test and check the official notice for physical requirements.' : 'Use the JE syllabus and official notice for your engineering discipline.'}</p>
        <div class="actions">
          ${link('Open '+rail.name+' syllabus',railSyllabus,'button')}
          ${rail.index ? link('Browse '+rail.index+' paper references',pyqURL) : link('Official JE notices ↗',rail.official)}
          ${link('Shared Railway practice','#practice')}
          ${link('Study materials','#notes')}
          ${link('Timed practice options','#mocks')}
          ${rail.switchTo ? link('Switch to '+rail.switchName,'exam-preparation.html?exam='+rail.switchTo) : ''}
        </div>
      </section>` : '';
    const quizSubjects = !group1 && !group2 && !police && Array.isArray(route.quizSubjects) ? route.quizSubjects : [];
    const subjectQuizLinks = quizSubjects.length
      ? '<div class="actions">' + quizSubjects.map(subject => link(subject, quizURL + '&subject=' + encodeURIComponent(subject))).join('') + '</div>'
      : '';
    const primaryStudyResource = exam.category === 'tnpsc' ? `<article class="resource"><h3>Indian Polity</h3><p>Constitution, institutions, rights, governance and article-wise revision.</p>${link('Open Polity study material','tnpsc/indian_polity.html')}</article>` : `<article class="resource"><h3>Syllabus-first study</h3><p>Use this exam’s syllabus as the checklist for notes, revision and practice.</p>${link('Open this exam syllabus',syllabusURL(exam))}</article>`;
    const extraPracticeLinks = exam.category === 'tnpsc' ? `${link('Article-wise Polity Practice','exam/indian_polity/all_articles.html')}${link('Prehistoric India Practice','exam/history/prehistoric_india.html')}` : `${link('Open PYQ practice',pyqURL)}`;
    document.title = exam.title + ' Preparation | ClearExams';
    document.getElementById('examTitle').textContent = exam.title;
    document.getElementById('examIntro').textContent = 'Follow the preparation path from syllabus to practice, previous papers and mock-test readiness.';
    document.getElementById('categoryName').textContent = body.name + ' · Preparation path';
    const back = document.getElementById('backLink');
    back.href = 'exam-posts.html?exam=' + exam.category;
    back.textContent = '← All ' + body.name + ' examinations';

    const syllabusBlock = group4
      ? '<div id="group4Reader"></div>'
      : group1 ? `<p>See the unit-wise syllabus, separated into Preliminary and Main examination papers.</p><div class="actions">${link('Open Group I unit-wise syllabus','tnpsc-group1-syllabus.html','button')}</div>`
      : group2 ? `<p>Open the shared preliminary syllabus and Group IIA main syllabus. For Group II main papers, follow the applicable official notification.</p><div class="actions">${link('Open Group II / IIA syllabus','syllabus-category.html?exam=tnpsc#tnpsc-group-2-2a','button')}</div>`
      : police ? `<p>${policeSI ? 'Read the SI syllabus for Tamil eligibility, General Knowledge and Psychology. Check the notification for the rules that apply to your quota and post.' : 'Read the common recruitment syllabus for the Police Constable written stages. Check the applicable notification for eligibility and physical standards.'}</p><div class="actions">${link(policeSI ? 'Open the SI syllabus' : 'Open the Police Constable syllabus','syllabus-category.html?exam=tnusrb#'+exam.syllabus,'button')}</div>`
      : civilServices ? `<p>See the shared Civil Services syllabus for Prelims, Mains and the interview.</p><div class="actions">${link('Open the Civil Services syllabus','syllabus-category.html?exam=upsc#upsc-civil-services','button')}</div>`
      : sscExam ? `<p>Review the Tier I and Tier II topics for SSC ${sscExam}. Use the latest SSC notice for the applicable examination scheme.</p><div class="actions">${link('Read the tier-wise syllabus',sscSyllabus,'button')}</div>`
      : rail ? `<p>Start with the syllabus overview. The relevant RRB notice controls the exact scheme and post-specific requirements.</p><div class="actions">${link('Read the syllabus overview',railSyllabus,'button')}${link('Official recruitment notices ↗',rail.official)}</div>`
      : `<p>${exam.syllabus ? 'Read the syllabus for this examination, organised by stage and subject.' : 'The exact syllabus depends on the current recruitment notice. Use the official source below.'}</p><div class="actions">${link(exam.syllabus ? 'Read this exam’s syllabus' : 'Official syllabus / notice ↗', syllabusURL(exam), 'button')}</div>`;

    const group4QuickStart = group4 ? `
      <section class="panel" aria-labelledby="group4-quick-start">
        <p class="eyebrow">Group IV study dashboard</p>
        <h2 id="group4-quick-start">What do you want to work on today?</h2>
        <p>Start with the free 2024 diagnostic to see where you stand, or go straight to the resource you need.</p>
        <div class="actions">
          ${link('Open free diagnostic','group4-diagnostic.html','button')}
          ${link('Read the syllabus','#syllabus')}
          ${link('Study materials','#notes')}
          ${link('Previous-year questions','#papers')}
          ${link('Timed practice mocks','#mocks')}
        </div>
        <p class="source">Diagnostic: 200 questions, 3 hours, official scanned paper, no sign-in.</p>
      </section>` : '';

    const examQuickStart = group1 || group2 ? `
      <section class="panel" aria-labelledby="tnpsc-quick-start">
        <p class="eyebrow">${group1 ? 'Group I' : group2a ? 'Group IIA' : 'Group II'} study dashboard</p>
        <h2 id="tnpsc-quick-start">What do you want to work on today?</h2>
        <p>${group1 ? 'Use the unit-wise syllabus and practise with the 2026 bilingual paper. The 2026 preview does not award marks.' : 'Open the shared syllabus, topic notes and numbered 2025 prelims practice from here.'}</p>
        <div class="actions">
          ${link(group1 ? 'Open 2026 bilingual preview' : 'Practise 2025 prelims · GS and Aptitude',group1 ? group1Preview : group2Practice,'button')}
          ${link('Read the syllabus','#syllabus')}
          ${link('Study materials','#notes')}
          ${link('Previous-year questions','#papers')}
          ${link('Timed practice options','#mocks')}
          ${group2 ? link(group2a ? 'Switch to Group II' : 'Switch to Group IIA','exam-preparation.html?exam='+(group2a?'tnpsc-group-2':'tnpsc-group-2a')) : ''}
        </div>
      </section>` : '';
    const policeQuickStart = police ? `
      <section class="panel" aria-labelledby="tnusrb-quick-start">
        <p class="eyebrow">TNUSRB · ${policeSI ? 'Sub-Inspector' : 'Police Constable'} study dashboard</p>
        <h2 id="tnusrb-quick-start">What do you want to work on today?</h2>
        <p>${policeSI ? 'Practise the 2020 General Candidates paper, Series C. Its practice score is provisional.' : 'Practise Tamil past papers from the common recruitment. Check each paper’s scoring status before using it as a mock.'}</p>
        <div class="actions">
          ${link(policePaperLabel,policePaper,'button')}
          ${link('Read the syllabus','#syllabus')}
          ${link('Study materials','#notes')}
          ${link('Previous-year questions','#papers')}
          ${link('Timed practice options','#mocks')}
          ${link(policeSI ? 'Switch to Police Constable' : 'Switch to Sub-Inspector','exam-preparation.html?exam='+(policeSI?'tnusrb-police-constable':'tnusrb-si-taluk'))}
        </div>
      </section>` : '';
    const examStudyResource = group1 ? `<article class="resource"><h3>Group I topic practice</h3><p>Pick a topic from the Group I syllabus and revise with focused quizzes.</p>${link('Open Group I topic practice','tnpsc-group1-topic-practice.html')}</article>`
      : group2 ? `<article class="resource"><h3>Group II / IIA topic notes</h3><p>Find syllabus-linked school-book and government-reference notes. Tamil is available on selected topics.</p>${link('Open topic notes','tn-school-notes.html')}</article>` : '';

    const mockBlock = group4
      ? `<p>Four TNPSC Group IV practice mocks are available. Each has 25 questions, a 30-minute timer, a question palette, mark-for-review, results and explanations.</p><div class="grid"><article class="resource"><h3>Mock Test 1</h3><p>Mixed General Studies, Aptitude and Tamil practice.</p>${link('Start Mock Test 1','tnpsc-group4-mock-1.html','button')}</article><article class="resource"><h3>Mock Test 2</h3><p>Polity, History, Geography, Science, Aptitude, Tamil and Tamil Nadu practice.</p>${link('Start Mock Test 2','tnpsc-group4-mock-2.html','button')}</article><article class="resource"><h3>Mock Test 3</h3><p>Another mixed set covering core Group IV preparation areas.</p>${link('Start Mock Test 3','tnpsc-group4-mock-3.html','button')}</article><article class="resource"><h3>Mock Test 4</h3><p>Aptitude and reasoning practice with worked solutions and topic-wise results.</p>${link('Start Mock Test 4','tnpsc-group4-mock-4.html','button')}</article></div><div class="actions">${link('View mock series & saved scores','tnpsc-group4-mocks.html')}</div><p class="source">These are shorter ClearExams practice mocks. Use the ${link('free full-length diagnostic','group4-diagnostic.html','')} for a 3-hour session with an official past paper. Mock progress and best scores are saved in this browser.</p>`
      : group1 ? `<p>Use the optional 180-minute timer in the 2026 bilingual preview for a timed run. It saves selections but does not calculate a score. No dedicated Group I mock series is listed here.</p><div class="actions">${link('Open timed 2026 preview',group1Preview,'button')}${link('Browse Group I past papers','tnpsc-group1-pyq.html')}</div>`
      : group2 ? `<p>No dedicated Group II / IIA full-length mock series is listed here. Use a separate timer with the official prelims booklet and answer key, or open the numbered GS and Aptitude reader for section practice.</p><div class="actions">${link('Open official paper links','#papers','button')}${link('Open 2025 GS and Aptitude reader',group2Practice)}</div>`
      : police ? `<p>No dedicated full-length mock series is listed here. For a timed run, use an original paper with a separate timer and follow that paper’s official instructions. Treat provisional practice marks as a guide, not an official score.</p><div class="actions">${link('Choose a past paper','#papers','button')}</div>`
      : civilServices ? `<p>No dedicated full-length Civil Services mock series is listed here. Use the official Prelims papers with a separate timer. The Mains tool provides a timer and word count for individual answers, not an exam score.</p><div class="actions">${link('Official Prelims papers ↗',upscPrelims,'button')}${link('Open Mains answer writing','answer-writing.html')}</div>`
      : sscExam ? `<p>There is no dedicated full-length ${sscExam} mock listed here. For timed practice, select a paper from the references and use the timing in the relevant SSC notice. The daily SSC quiz is shared topic practice, not a ${sscExam} mock.</p><div class="actions">${link('Open '+sscExam+' paper references',pyqURL,'button')}${link('Open shared SSC daily quiz',quizURL)}</div>`
      : rail ? `<p>No dedicated full-length ${rail.name} mock is listed here. Use the timing in the relevant notice. The shared Railway quiz is general-topic practice, not a simulation or a JE technical test.</p><div class="actions">${rail.index ? link('Open '+rail.index+' paper references',pyqURL,'button') : link('Check official JE notices ↗',rail.official,'button')}${link('Try shared Railway practice',quizURL)}</div>`
      : `<p>A dedicated full-length ${escape(exam.title)} mock-test series is not yet published on ClearExams. Until it is added, use this sequence:</p><ol><li>Finish one full syllabus revision.</li><li>Complete topic quizzes without notes.</li><li>Solve an official previous-year paper under the real time limit.</li><li>Record score, weak topics and time lost.</li><li>Revise only the weak areas and repeat another paper.</li></ol><div class="actions">${link('Practise Daily Quiz',quizURL,'button')}${link('Go to PYQs',pyqURL)}</div><p class="source">Dedicated exam-wise mock tests are coming soon.</p>`;

    host.innerHTML = `
      ${group4QuickStart || examQuickStart || policeQuickStart || upscQuickStart || sscQuickStart || railQuickStart}
      <section class="panel" aria-labelledby="path-title"><p class="eyebrow">Your study roadmap</p><h2 id="path-title">6-step preparation path</h2><div class="grid">
        ${pathCard('1','Syllabus','Know exactly what to study.','#syllabus')}
        ${pathCard('2','Study materials','Build concepts topic by topic.','#notes')}
        ${pathCard('3','Topic quiz','Practise and learn from explanations.','#practice')}
        ${pathCard('4','PYQs','Understand the real exam pattern.','#papers')}
        ${pathCard('5',civilServices ? 'Timed practice' : 'Mock tests',group4 ? 'Open the mock series and track your best score.' : 'Test speed and accuracy.','#mocks')}
        ${pathCard('6','Notification','Track the next application cycle.','#notifications')}
      </div></section>

      <nav class="jump-links" aria-label="On this page"><a href="#eligibility">Eligibility</a><a href="#syllabus">Syllabus</a><a href="#notes">Study materials</a><a href="#practice">Topic quiz</a><a href="#papers">PYQs</a><a href="#mocks">${civilServices ? 'Timed practice' : 'Mock tests'}</a><a href="#notifications">Notifications</a></nav>

      <section class="panel" id="eligibility"><p class="eyebrow">Before you start</p><h2>Eligibility & selection</h2><h3>Posts and services</h3><ul>${exam.roles.map(role=>`<li>${escape(role)}</li>`).join('')}</ul><h3>Minimum educational qualification</h3><p>${escape(exam.qualification)}</p><p class="source">${escape(exam.qualificationNote)}</p>${exam.source ? link(exam.source.label+' ↗',exam.source.url) : link('Official post qualifications ↗',exam.official)}<div id="postQualifications"></div><h3>Selection process</h3><p>${escape(exam.selection.join(' · '))}</p></section>

      <section class="panel" id="syllabus"><p class="eyebrow">Step 1</p><h2>${escape(exam.title)} syllabus</h2>${group4 ? '<div class="stats"><div class="stat"><strong>75</strong><span>General Studies</span></div><div class="stat"><strong>25</strong><span>Aptitude</span></div><div class="stat"><strong>100</strong><span>Language</span></div></div><p class="muted">Single paper at SSLC standard · syllabus code 496.</p>' : ''}${syllabusBlock}</section>

      <section class="panel" id="notes"><p class="eyebrow">Step 2</p><h2>Study materials & revision</h2><p>Study the syllabus topic by topic. Keep one revision page for every topic and add mistakes from practice sessions.</p><div class="grid">${examStudyResource}${primaryStudyResource}<article class="resource"><h3>Current Affairs</h3><p>Read daily current affairs and revise with MCQs.</p>${link('Open Current Affairs','current-affairs/text/')}</article><article class="resource"><h3>NCERT foundation</h3><p>Use official school textbooks for science, social science and mathematics fundamentals.</p>${link('Official NCERT textbooks ↗','https://ncert.nic.in/textbook.php')}</article><article class="resource"><h3>Revision method</h3><p>Write definitions, formulas, dates and one worked example per syllabus topic. Revisit errors before starting the next set.</p></article></div></section>

      <section class="panel" id="practice"><p class="eyebrow">Step 3</p><h2>${civilServices ? 'Prelims topic practice' : sscExam ? 'Shared SSC topic practice' : rail ? 'Shared Railway topic practice' : 'Topic quiz'}</h2><p>Use short topic-wise quizzes for active recall. Every answer should teach you why the correct option is right and the other options are wrong.</p><div class="actions">${group1 ? link('Open Group I topic quizzes','tnpsc-group1-topic-practice.html','button') : group2 ? link('Open Group II / IIA GS and Aptitude practice',group2Practice,'button') : police ? link(policePaperLabel,policePaper,'button') : civilServices ? link('Start UPSC daily practice',quizURL,'button') : link('Start Daily 10-question Quiz',quizURL,'button')}${civilServices ? link('Official GS and CSAT papers ↗',upscPrelims) : sscExam ? link(sscExam+' past-paper references',pyqURL) : rail ? (rail.index ? link(rail.index+' paper references',pyqURL) : link('Official JE notices ↗',rail.official)) : group1 || group2 || police ? '' : extraPracticeLinks}</div>${quizSubjects.length ? '<h3>Quick subject practice</h3><p class="source">Open a complete 10-question subject bank for this exam.</p>'+subjectQuizLinks : ''}</section>

      <section class="panel" id="papers"><p class="eyebrow">Step 4</p><h2>Previous-year questions (PYQs)</h2>${papers(exam,pyqURL,policeSI,policePC,sscExam,sscAnswerKeys,rail)}</section>

      <section class="panel" id="mocks"><p class="eyebrow">Step 5</p><h2>${group4 ? 'TNPSC Group IV mock tests' : civilServices ? 'Timed practice for Prelims and Mains' : 'Mock-test readiness'}</h2>${mockBlock}</section>

      <section class="panel" id="notifications"><p class="eyebrow">Step 6</p><h2>Notifications & application dates</h2><div id="notificationList"><p role="status">Loading dated notices…</p></div><div class="actions">${link('All '+body.name+' notifications','exam-notifications.html?category='+exam.category)}${link('Official recruitment updates ↗',exam.official)}</div></section>`;

    const tasks = [loadNotifications(exam)];
    if (group4) {
      tasks.push(window.mountGroup4Syllabus(document.getElementById('group4Reader')));
      tasks.push(loadGroup4Posts());
    }
    await Promise.all(tasks);

    const anchor = location.hash.slice(1);
    if (['eligibility','syllabus','notes','practice','papers','mocks','notifications'].includes(anchor)) document.getElementById(anchor).scrollIntoView();
  } catch (error) {
    host.innerHTML = '<section class="panel"><h2>Exam resources could not load</h2><p>Please reload or <a href="exam-posts.html">choose an exam</a>. The <a href="syllabus.html">syllabus directory</a> is also available.</p></section>';
  }

  function pathCard(number,title,text,href) {return `<article class="resource"><span class="status-tag open">Step ${number}</span><h3>${escape(title)}</h3><p>${escape(text)}</p><div class="actions"><a class="button secondary" href="${href}">Open step</a></div></article>`;}

  function railwayPath(id) {
    const rrb = 'https://www.rrbcdg.gov.in/';
    if (id==='rrb-ntpc-graduate') return {name:'NTPC Graduate',syllabus:'rrb-ntpc',index:'NTPC',official:rrb,switchTo:'rrb-ntpc-undergraduate',switchName:'Undergraduate'};
    if (id==='rrb-ntpc-undergraduate') return {name:'NTPC Undergraduate',syllabus:'rrb-ntpc',index:'NTPC',official:rrb,switchTo:'rrb-ntpc-graduate',switchName:'Graduate'};
    if (id==='rrc-level-1') return {name:'Group D (Level 1)',syllabus:'rrb-group-d',index:'Group D',official:rrb+'2025-09-level1.php'};
    if (id==='rrb-je') return {name:'Junior Engineer',syllabus:'rrb-je',official:'https://www.rrbbbs.gov.in/cen.php?prmt=TkRJPQ%3D%3D'};
    return null;
  }

  function papers(exam,pyqURL,policeSI,policePC,sscExam,sscAnswerKeys,rail) {
    if (rail) return rail.index
      ? '<p>The index is a set of year-wise references, not scored quizzes. Official response sheets may require candidate login and be available only during a limited window.</p><div class="actions">'+link('View '+rail.index+' paper references',pyqURL,'button')+link('Official RRB notices ↗',rail.official)+'</div>'
      : '<p>A dedicated JE past-paper collection is not listed here. Check the official JE notices for available question papers, response sheets and keys.</p>'+link('Open official JE notices ↗',rail.official,'button');
    if (sscExam) return '<p>Use the '+sscExam+' index for year-wise references. Third-party shift archives are labelled separately, and official SSC response sheets may require candidate login during a limited access window.</p><div class="actions">' + link('View '+sscExam+' paper references',pyqURL,'button') + link('Official SSC answer-key notices ↗',sscAnswerKeys) + '</div>';
    if (policeSI) return '<p>Choose the SI year and booklet series. The 2020 Series C score is provisional; read the source notes before comparing marks.</p><div class="actions">' + link('2020 · General Candidates, Series C','tnusrb-si-2020-quiz.html','button') + link('2015 · Open Quota','tnusrb-si-2015-quiz.html') + link('2010 · Type A','tnusrb-si-2010-quiz.html') + link('TNUSRB paper archive',pyqURL) + '</div>';
    if (policePC) return '<p>Open the Tamil study reader and select the available 2019, 2020 or 2022 common-recruitment paper. Scoring availability varies by year; items with unverified figures are left ungraded.</p><div class="actions">' + link('Open Police Constable papers','tnusrb-pc-quiz.html','button') + link('TNUSRB paper archive',pyqURL) + '</div>';
    if (exam.id === 'tnpsc-group-4') return '<p>Practise online without selecting your exam again. The 2022 text quiz is an editorial draft; not all wording has been verified against the source.</p><div class="actions">' + link('2024 full-length diagnostic','group4-diagnostic.html','button') + link('2022 text quiz · draft','tnpsc-g4-2022-quiz.html') + '</div><h3>Official papers and keys</h3><div class="actions">' + link('2025 Tamil + General Studies paper ↗','https://www.tnpsc.gov.in/Tentative/Document/07_2025_GENEAL_TAMIL_GS.pdf') + link('2025 permitted English + GS paper ↗','https://www.tnpsc.gov.in/Tentative/Document/07_2025_GENEARAL_ENGLISH_GS.pdf') + link('2025 final answer key ↗','https://www.tnpsc.gov.in/Document/Answerkeyfinalresult/07_2025_CCSE_IV_FINAL_ANSWER_KEY.pdf') + link('TNPSC archive ↗','https://www.tnpsc.gov.in/English/answerkeys.aspx') + '</div>';
    if (exam.id === 'tnpsc-group-1') return '<p>Browse original papers by year, or open the ungraded 2026 bilingual preview.</p><div class="actions">' + link('Group I PYQs by year','tnpsc-group1-pyq.html','button') + link('2026 bilingual preview · ungraded','tnpsc-g1-2026-source-quiz.html') + '</div>';
    if (exam.id === 'tnpsc-group-2' || exam.id === 'tnpsc-group-2a') return '<p>Study the 2025 common preliminary paper in numbered sections. Use the official source for the complete booklet and answer keys.</p><div class="actions">' + link('2025 GS and Aptitude · Q101–200','pyq-bulk-reader.html?paper=tnpsc-group-ii-iia-2025-gs-ccse2-2at-reviewed','button') + link('2025 General Tamil · Q1–100','pyq-bulk-reader.html?paper=tnpsc-group-ii-iia-2025-general-tamil-ccse2-2at-reviewed') + link('2025 General English · Q1–100','pyq-bulk-reader.html?paper=tnpsc-group-ii-iia-2025-general-english-ccse2-2ae-reviewed') + link('Official TNPSC papers and keys ↗','https://www.tnpsc.gov.in/English/answerkeys.aspx') + '</div>';
    if (exam.category === 'tnpsc') return '<p>Select the exact group, stage and year in TNPSC’s official question-paper archive.</p>' + link('TNPSC question-paper archive ↗','https://www.tnpsc.gov.in/English/answerkeys.aspx');
    if (exam.category === 'upsc') return '<p>Open UPSC’s official year-wise archives. Any separate ClearExams practice is not a substitute for an official paper or key.</p><div class="actions">' + link('Official Civil Services Prelims papers ↗',upscPrelims,'button') + link('Official Civil Services Mains papers ↗',upscMains) + link('Browse the ClearExams UPSC PYQ index',pyqURL) + '</div>';
    if (exam.category === 'tnusrb') return '<p>Choose the recruitment and year. Police Constable and SI papers have different patterns.</p>' + link('TNUSRB PYQ collection',pyqURL) + ' ' + link('TNUSRB official notices ↗',exam.official);
    return '<p>No downloaded past-paper collection is listed here yet. Check the recruiting body for question papers, answer keys, response sheets or information handouts.</p>' + link('ClearExams PYQ route',pyqURL) + ' ' + link('Official papers / answer-key notices ↗',exam.official);
  }

  async function loadGroup4Posts() {
    const area = document.getElementById('postQualifications');
    try {const data = await json('data/exams/group4-posts.json');area.innerHTML = `<h3>Post-wise qualifications · reference</h3><p class="source">${escape(data.reference)}</p><div class="table-scroll"><table class="post-table"><thead><tr><th>Post / service</th><th>Minimum qualification</th></tr></thead><tbody>${data.rows.map(([name,codes,qualification,page])=>`<tr><td>${escape(name)}<small>Post codes: ${escape(codes)}</small></td><td>${escape(qualification)}<small><a href="${escape(data.source)}#page=${page}" target="_blank" rel="noopener noreferrer">Official notice · page ${page} ↗</a></small></td></tr>`).join('')}</tbody></table></div><p class="notice">${escape(data.note)}</p>`;} catch (error) {area.innerHTML = '<p role="alert">The post-wise table could not load. Use the official qualification notice above.</p>';}
  }

  async function loadNotifications(exam) {
    const area = document.getElementById('notificationList');
    try {const data = await json('data/exams/exam-notifications.json');const entries = data.entries.filter(item => item.exams.includes(exam.id));area.innerHTML = entries.length ? `<p class="source">Dates checked on ${formatDate(data.checkedOn)}. Official amendments take priority.</p>` + entries.map(notificationHTML).join('') : notificationPlaceholderHTML(exam.title);} catch (error) {area.innerHTML = '<p role="alert">Dates could not load. Use the official recruitment updates below.</p>';}
  }
})();