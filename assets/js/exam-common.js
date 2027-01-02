(function () {
  'use strict';
  if (!window.ceTrack && !document.querySelector('script[src$="assets/js/analytics.js"]')) {
    const analytics=document.createElement('script');analytics.src='assets/js/analytics.js';analytics.defer=true;document.head.appendChild(analytics);
  }
  const cache = new Map();
  function json(path) {
    if (!cache.has(path)) cache.set(path, fetch(path).then(r => {
      if (!r.ok) throw new Error('Unable to load ' + path);
      return r.json();
    }).catch(error => { cache.delete(path); throw error; }));
    return cache.get(path);
  }
  const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const prepURL = exam => 'exam-preparation.html?exam=' + encodeURIComponent(exam.id);
  const syllabusURL = exam => exam.syllabus ? 'syllabus.html#' + exam.syllabus : exam.official;
  const link = (label, url, cls = 'button secondary') => `<a class="${escape(cls)}" href="${escape(url)}"${/^https:\/\//.test(url) ? ' target="_blank" rel="noopener noreferrer"' : ''}>${escape(label)}</a>`;
  function formatDate(value, time = false) {
    if (!value) return 'Not listed';
    return new Intl.DateTimeFormat('en-IN', {timeZone:'Asia/Kolkata',day:'numeric',month:'short',year:'numeric',...(time ? {hour:'2-digit',minute:'2-digit',hour12:false} : {})}).format(new Date(value.length === 10 ? value + 'T00:00:00+05:30' : value)) + (time ? ' IST' : '');
  }
  function notificationStatus(item, now = new Date()) {
    if (item.kind === 'archive') return {label:'Archived · applications closed', className:'closed'};
    if (item.kind === 'planned') return {label: now > new Date(item.notificationDate + 'T23:59:59+05:30') ? 'Planner date passed · check official notice' : 'Tentative annual plan', className:'planned'};
    if (!item.applicationStart || !item.applicationEnd) return {label:'Check official notice',className:'planned'};
    const deadline = new Date(item.applicationEnd.length === 10 ? item.applicationEnd + 'T23:59:59+05:30' : item.applicationEnd);
    if (now > deadline) return {label:'Applications closed',className:'closed'};
    if (now < new Date(item.applicationStart + 'T00:00:00+05:30')) return {label:'Applications upcoming',className:'planned'};
    if (deadline - now <= 3 * 24 * 60 * 60 * 1000) return {label:'Closing soon · verify deadline',className:'open'};
    return {label:'Applications open · check amendments',className:'open'};
  }
  function notificationHTML(item) {
    const state = notificationStatus(item);
    const timing = item.examStart && item.examEnd && item.examTimeSource ? `<p class="source">Exam session: ${formatDate(item.examStart,true)} – ${formatDate(item.examEnd,true)} · ${link('Official time source ↗',item.examTimeSource)}</p>` : '';
    const deadlineSource = item.applicationTimeSource ? link('Official closing time ↗',item.applicationTimeSource) : '';
    const admission = item.admissionUpdate;
    const examDay = admission?.examDay;
    const guidance = examDay ? `<section class="resource" aria-label="Group IV exam-day guidance"><div lang="ta"><h4>${escape(examDay.titleTa)}</h4><p>${escape(examDay.arrivalTa)}</p><p>${escape(examDay.omrTa)}</p><p>${escape(examDay.carryTa)}</p><p>உங்கள் அனுமதிச் சீட்டையும், TNPSC-யின் புதிய அறிவுறுத்தல்களையும் சரிபார்க்கவும்.</p></div><p class="muted">${escape(examDay.english)}</p><div class="actions">${link('Official arrival rules ↗',examDay.arrivalSource)}${link('Official OMR rules ↗',examDay.omrSource)}${link('Official deduction rule ↗',examDay.deductionSource)}</div></section>` : '';
    const update = admission ? `<p class="muted">${escape(admission.text)} ${link('Release report ↗',admission.source)}</p><div class="actions">${link('Official OTR · check hall ticket ↗',admission.officialPortal)}${link('Free Group IV practice diagnostic',admission.practice)}</div>` : '';
    return `<article class="notification-card"><span class="status-tag ${state.className}">${escape(state.label)}</span><h3>${escape(item.title)}</h3><dl class="dates"><div><dt>${item.kind === 'planned' ? 'Planned notification' : 'Notification'}</dt><dd>${formatDate(item.notificationDate)}</dd></div><div><dt>${item.kind === 'planned' ? 'Tentative examination' : 'Examination'}</dt><dd>${formatDate(item.examDate)}</dd></div><div><dt>Applications start</dt><dd>${formatDate(item.applicationStart)}</dd></div><div><dt>Application deadline</dt><dd>${formatDate(item.applicationEnd, Boolean(item.applicationEnd && item.applicationEnd.length > 10))}</dd></div></dl>${timing}<p class="muted">${escape(item.note)}</p>${update}${guidance}<div class="actions">${link(item.sourceLabel, item.source)}${deadlineSource}${link('Official updates ↗', item.official)}</div></article>`;
  }
  function notificationPlaceholderHTML(title) {
    return `<article class="notification-card"><span class="status-tag planned">2026 updates coming soon</span><h3>${escape(title)}</h3><p class="muted">Verified 2026 notification details will be added here. Check the official recruitment links below for published notices and the latest application dates.</p></article>`;
  }
  window.ClearExams = {json,escape,prepURL,syllabusURL,link,formatDate,notificationStatus,notificationHTML,notificationPlaceholderHTML};
})();
