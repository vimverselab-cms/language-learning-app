/* path.js: the lesson path, lesson sheet, streak and progress. */
'use strict';
(function () {
  const { $, $$, esc, icon, money } = UI, view = $('#path'), asked = Lingo.course(UI.param('course'));
  if (asked) { if (Lingo.progress().course !== asked.id) Lingo.setCourse(asked.id); }
  let open = null;
  const words = { done: 'lesson done', missed: 'no lesson', today: 'today, not counted yet', none: 'before you started' };
  function empty() {
    view.innerHTML = '<div class="container page-head"><h1>My path</h1></div><div class="container" style="padding-bottom:110px"><div class="empty">' + icon('route') + '<h2>Your path has no first step yet</h2><p>Take the 12-question test and we will suggest where to begin, or pick a course that suits a beginner.</p><a class="btn btn-primary" href="/placement">Take the placement test</a></div><h2 style="margin:56px 0 20px">Good places to start</h2><div class="minis">' + ['english-start', 'arabic-reading', 'korean-beginner'].map(Lingo.course).filter(Boolean).map((c) => '<a class="mini" href="/path?course=' + c.id + '">' + UI.img(c.image, '', 160, 120) + '<span><b>' + esc(c.title) + '</b><span class="muted">' + c.lessons.length + ' lessons, ' + c.levels[0] + '</span></span></a>').join('') + '</div></div>';
    UI.icons(); document.body.classList.remove('has-bar');
  }
  function draw() {
    const c = Lingo.activeCourse(); if (!c) return empty();
    const s = Lingo.summary(c), st = Lingo.streak(), started = Object.keys(Lingo.progress().done), mine = COURSES.filter((x) => x === c || x.lessons.some((l) => started.includes(l.id)));
    view.innerHTML = '<div class="container path-head"><div><h1>' + esc(c.title) + '</h1><p class="lead">' + (s.next ? 'Next is ' + esc(s.next.title) + ', about ' + s.next.minutes + ' minutes.' : 'You finished every lesson on this path.') + '</p><div class="field switch"><label for="switch">Path</label><select class="input" id="switch">' + (mine.length > 1 ? '<optgroup label="Started">' + mine.map((x) => '<option value="' + x.id + '"' + (x === c ? ' selected' : '') + '>' + esc(x.title) + '</option>').join('') + '</optgroup><optgroup label="Other courses">' + COURSES.filter((x) => !mine.includes(x)).map((x) => '<option value="' + x.id + '">' + esc(x.title) + '</option>').join('') + '</optgroup>' : COURSES.map((x) => '<option value="' + x.id + '"' + (x === c ? ' selected' : '') + '>' + esc(x.title) + '</option>').join('')) + '</select></div></div>' +
      '<div class="tally"><div class="dial"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" pathLength="100"/><circle class="on" cx="60" cy="60" r="52" pathLength="100" style="stroke-dashoffset:' + (100 - s.percent) + '"/></svg><p><strong class="mono" id="done-count">' + s.done + '/' + s.total + '</strong>lessons</p></div><div class="flame" style="--grow:' + (0.7 + Math.min(st.count, 14) * 0.045) + '"><span class="' + (st.count ? 'lit' : '') + '">' + icon('flame') + '</span><p><strong class="mono" id="streak-count">' + st.count + (st.count === 1 ? ' DAY' : ' DAYS') + '</strong>' + (st.count ? (st.today ? 'Today is counted.' : 'Finish a lesson today.') : st.best ? 'The streak ended. Start a new one.' : 'No streak yet.') + '<span class="muted">Best: ' + st.best + '</span></p></div>' +
      '<ol class="days" aria-label="Last 14 days">' + Lingo.strip().map((d) => '<li class="' + d.state + '" title="' + UI.niceDate(d.day) + '"><span aria-hidden="true">' + +d.day.slice(8) + '</span><span class="sr">' + UI.niceDate(d.day) + ', ' + words[d.state] + '</span></li>').join('') + '</ol><p class="hint">Saved in this browser only. A skipped day ends the streak once ' + CONFIG.streak.graceHours + ' hours have passed since your last lesson.</p></div></div>' +
      (s.next ? '' : '<div class="container"><div class="note-card done-card"><h2>Path finished</h2><p>Book a session to check what stayed, or choose another course above.</p><div class="btn-row"><a class="btn btn-primary" href="/book?course=' + c.id + '">Book a session</a><a class="btn btn-ghost" href="/#courses">More courses</a></div></div></div>') +
      '<div class="container"><div class="spine" id="spine"></div><div class="path-end"><div><h2>Practise with a person</h2><p class="muted">One tutor, ' + CONFIG.booking.sessionMinutes + ' minutes, from ' + money(CONFIG.fees.singleSession) + '. The first trial is ' + (CONFIG.fees.trialSession ? money(CONFIG.fees.trialSession) : 'free') + '.</p><a class="btn btn-ghost" href="/book?course=' + c.id + '">Book a session</a></div><div><h2>Start over</h2><p class="muted">Deletes lessons, streak and test result on this device. Bookings already sent on WhatsApp are not affected.</p><button type="button" class="btn btn-danger" data-open="reset">Reset my progress</button></div></div></div>' +
      '<div class="action-bar"><a class="bar-streak" href="#main">' + icon('flame') + '<span class="mono">' + st.count + '</span><span class="sr"> day streak</span></a>' + (s.next ? '<button type="button" class="btn btn-primary btn-sm" data-lesson="' + s.next.id + '">Continue lesson ' + (s.current + 1) + '</button>' : '<a class="btn btn-primary btn-sm" href="/book?course=' + c.id + '">Book a session</a>') + '</div>';
    document.body.classList.add('has-bar'); LingoSteps.render($('#spine'), c); follow();
  }
  /* The marker follows the reader along the line. */
  function follow() {
    const sp = $('#spine'), h = sp && $('.here', sp); if (!h) return; const top = +sp.dataset.top, end = +sp.dataset.end;
    h.style.transform = 'translate(-50%,' + UI.clamp(innerHeight * 0.45 - sp.getBoundingClientRect().top, top, end) + 'px)';
  }
  addEventListener('scroll', () => requestAnimationFrame(follow), { passive: true });
  const refill = () => { const c = Lingo.activeCourse(), sp = $('#spine'); if (!c || !sp) return; const s = Lingo.summary(c); LingoSteps.fill(sp, s.current < 0 ? c.lessons.length - 1 : s.current); follow(); };
  addEventListener('resize', refill); addEventListener('load', refill);

  function sheet(id) {
    const c = COURSES.find((x) => x.lessons.some((l) => l.id === id)); if (!c) return;
    const s = Lingo.summary(c), i = c.lessons.findIndex((l) => l.id === id), l = c.lessons[i], st = s.state(i); open = id;
    $('#lesson-title').textContent = 'Lesson ' + (i + 1);
    $('#lesson-body').innerHTML = '<p class="step-meta"><span>' + icon(LingoSteps.icon[l.skill]) + ' ' + l.skill + '</span><span class="mono">' + l.minutes + ' min</span></p><h3>' + esc(l.title) + '</h3><div class="task"><strong>Home practice</strong><p>' + esc(l.task) + '</p></div>' + (st === 'locked' ? '<p class="note-line">' + icon('lock') + '<span>Lesson ' + (s.current + 1) + ' comes first. You can still do this one now.</span></p>' : '') + (st === 'done' ? '<p class="note-line">' + icon('check') + '<span>Done on ' + UI.niceDate(new Date(Lingo.progress().done[id])) + '.</span></p>' : '');
    $('#lesson-foot').innerHTML = st === 'done' ? '<button type="button" class="btn btn-ghost btn-block" data-undo="' + id + '">Mark as not done</button>' : '<button type="button" class="btn btn-primary btn-block" data-done="' + id + '">' + icon('check') + ' I did it, mark as done</button>';
    UI.icons(); UI.open('lesson');
  }
  view.addEventListener('change', (e) => { if (e.target.id !== 'switch') return; Lingo.setCourse(e.target.value); history.replaceState(null, '', location.pathname + '?course=' + e.target.value); $('#switch').focus(); });
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-lesson],[data-done],[data-undo]'); if (!t) return;
    if (t.dataset.lesson) return sheet(t.dataset.lesson);
    const id = open, back = () => { const b = $('#spine [data-lesson="' + id + '"]'); if (b) b.focus({ preventScroll: true }); };
    if (t.dataset.done) { const had = Lingo.streak().today; UI.close(); if (!Lingo.markLessonDone(id)) UI.toast('This browser blocks saving, so progress will be lost', 'circle-alert'); else { const n = Lingo.streak().count; UI.toast(had ? 'Lesson done' : 'Lesson done. Streak: ' + n + (n === 1 ? ' day' : ' days'), had ? 'check' : 'flame'); } back(); }
    else { UI.close(); Lingo.undoLesson(id); UI.toast('Marked as not done. Your streak stays.', 'undo-2'); back(); }
  });
  Lingo.onChange(draw); draw();
  const want = UI.param('lesson'); if (want) setTimeout(() => sheet(want), 60);
})();
