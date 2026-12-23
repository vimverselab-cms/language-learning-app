/* placement.js: twelve questions, one at a time, then the result. Scoring lives in level.js. */
'use strict';
(function () {
  const { $, esc, icon, money } = UI, view = $('#test'), N = QUESTIONS.length; let answers = {}, at = 0;
  const show = (html, focus) => { view.innerHTML = html; UI.icons(); const h = $(focus || 'h1', view); if (h && started) { h.tabIndex = -1; h.focus({ preventScroll: true }); scrollTo(0, 0); } }; let started = false;
  const skillName = { grammar: 'Grammar', speaking: 'Everyday replies', reading: 'Reading', writing: 'Writing' };

  function intro() {
    const saved = Lingo.progress().test, n = saved ? Object.keys(saved).length : 0;
    show('<div class="t-intro"><div><h1>Twelve questions, no timer</h1><p class="lead">This test checks everyday English and takes about ' + CONFIG.test.minutes + ' minutes. Answer without a dictionary, and guess when you have to.</p>' + (n ? '<div class="note-card"><strong>You stopped after ' + n + ' of ' + N + ' answers.</strong><p>They are still saved on this device.</p><div class="btn-row"><button type="button" class="btn btn-primary" data-act="resume">Resume the test</button><button type="button" class="btn btn-ghost" data-act="fresh">Start again</button></div></div>' : '<div class="btn-row"><button type="button" class="btn btn-primary" data-act="fresh">Start the test</button><a class="btn btn-ghost" href="/#courses">Skip to courses</a></div>') + '<p class="hint">It is an internal guide, not an official CEFR or IELTS result. There is no audio, so a tutor checks your listening in the trial session.</p></div><ol class="t-skills">' + Object.values(skillName).map((s) => '<li>' + s + '<span class="mono">3 questions</span></li>').join('') + '</ol></div>');
  }
  function question(moved) {
    const q = QUESTIONS[at], chosen = answers[q.id];
    show('<div class="quiz"><div class="quiz-top"><p id="q-pos" class="mono">Question ' + (at + 1) + ' of ' + N + '</p><span class="tag">' + skillName[q.skill] + '</span></div><div class="bar" role="progressbar" aria-label="Test progress" aria-valuemin="0" aria-valuemax="' + N + '" aria-valuenow="' + at + '"><i style="transform:scaleX(' + at / N + ')"></i></div><form id="q-form"><fieldset><legend>' + esc(q.prompt) + '</legend><div class="answers">' + q.options.map((o, i) => '<label class="ans"><input type="radio" name="a" value="' + o.id + '"' + (o.id === chosen ? ' checked' : '') + '><b>' + 'ABCD'[i] + '</b><span>' + esc(o.label) + '</span></label>').join('') + '</div></fieldset><p class="sr" aria-live="polite" id="q-live"></p><div class="quiz-ft"><button type="button" class="btn btn-ghost" data-act="back"' + (at ? '' : ' disabled') + '>' + icon('arrow-left') + ' Back</button><button type="submit" class="btn btn-primary" id="next"' + (chosen ? '' : ' disabled') + '>' + (at === N - 1 ? 'See my level' : 'Next') + ' ' + icon('arrow-right') + '</button></div></form></div>', moved ? 'legend' : 'legend');
    requestAnimationFrame(() => { const i = $('.bar i', view); if (i) i.style.transform = 'scaleX(' + (at + (chosen ? 1 : 0)) / N + ')'; });
  }
  function result(given) {
    const r = LingoLevel.score(given), b = LingoLevel.band(r), c = LingoLevel.recommend(b), at = BANDS.indexOf(b), li = (l, n) => l.map((x) => '<li>' + icon(n) + '<span>' + esc(x) + '</span></li>').join('');
    show('<div class="result"><div class="badge"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54" pathLength="100"/><circle class="on" cx="60" cy="60" r="54" pathLength="100" style="stroke-dashoffset:' + (100 - (at + 1) * 25) + '"/></svg><strong class="mono">' + b.id + '</strong></div><div><h1>' + esc(b.label) + '</h1><p class="lead">' + esc(b.blurb) + '</p><p class="note-line">' + icon('info') + '<span>This is an internal placement guide, not an official CEFR or IELTS result.</span></p></div></div>' +
      '<div class="r-grid"><section><h2>What went well</h2>' + (r.strengths.length ? '<ul class="ticks">' + li(r.strengths, 'check') + '</ul>' : '<p class="muted">Nothing to list yet, and that is fine. The first course starts from hello.</p>') + '</section><section><h2>' + (r.focus.length ? 'Work on next' : 'Where to go from here') + '</h2><ul class="ticks">' + li(r.focus.length ? r.focus : ['Longer speaking turns without notes', 'Writing against the clock'], 'footprints') + '</ul></section></div>' +
      '<div class="r-course">' + UI.img(c.image, c.alt, 520, 380) + '<div><p class="muted">Suggested course</p><h2>' + esc(c.title) + '</h2><p>' + esc(c.summary) + '</p><p class="muted" style="margin-top:8px">' + c.levels.join(' to ') + ', ' + c.durationWeeks + ' weeks, ' + money(c.price) + '</p><div class="btn-row"><a class="btn btn-primary" href="/path?course=' + c.id + '">Start this path</a><a class="btn btn-ghost" href="/book?plan=trial&amp;course=' + c.id + '">Book a free trial session</a></div></div></div>' +
      '<details class="review"><summary>Check your answers</summary><ol>' + QUESTIONS.map((q) => { const o = LingoLevel.picked(q, given), top = q.options.find((x) => x.points === LingoLevel.best(q)), ok = o === top; return '<li class="' + (ok ? 'ok' : 'no') + '"><p>' + esc(q.prompt) + '</p><p class="chosen">' + icon(ok ? 'check' : 'x') + '<span>You chose: ' + esc(o.label) + '</span></p>' + (ok ? '' : '<p class="right">' + icon('check') + '<span>Better: ' + esc(top.label) + '</span></p>') + '</li>'; }).join('') + '</ol></details><p style="margin-top:26px"><button type="button" class="linkish" data-act="fresh">Retake the test</button></p>');
  }
  const missing = () => show('<div class="empty">' + icon('route') + '<h1 style="font-size:2rem">Take the test first</h1><p>There is no finished test on this device, so there is no result to show.</p><div class="btn-row"><button type="button" class="btn btn-primary" data-act="fresh">Start the test</button><a class="btn btn-ghost" href="/#courses">Browse courses</a></div></div>');

  view.addEventListener('change', (e) => { if (e.target.name !== 'a') return; answers[QUESTIONS[at].id] = e.target.value; Lingo.saveTest(answers); $('#next').disabled = false; $('.bar i', view).style.transform = 'scaleX(' + (at + 1) / N + ')'; $('#q-live').textContent = 'Answer chosen. You can go on.'; });
  view.addEventListener('submit', (e) => {
    e.preventDefault(); if (!answers[QUESTIONS[at].id]) return;
    if (at < N - 1) { at++; question(true); return; }
    const open = QUESTIONS.findIndex((q) => !LingoLevel.picked(q, answers)); if (open >= 0) { at = open; question(true); UI.toast('One question is still open', 'circle-alert'); return; }
    Lingo.saveResult(answers); history.replaceState(null, '', location.pathname + '?view=result'); result(answers);
  });
  const begin = (keep) => { started = true; answers = keep || {}; const open = QUESTIONS.findIndex((q) => !LingoLevel.picked(q, answers)); at = open < 0 ? N - 1 : open; history.replaceState(null, '', location.pathname); question(true); };
  view.addEventListener('click', (e) => { const b = e.target.closest('[data-act]'); if (!b) return; const a = b.dataset.act; if (a === 'fresh') { Lingo.saveTest(null); begin(null); } if (a === 'resume') begin(Lingo.progress().test); if (a === 'back' && at) { at--; question(true); } });
  Lingo.onChange(() => { if (!Lingo.progress().test && !Lingo.progress().result && $('.result', view)) missing(); });
  const p = Lingo.progress();
  if (UI.param('start') && p.test) begin(p.test); else if (UI.param('view') === 'result') { if (p.result) result(p.result.answers); else missing(); } else if (p.result && !p.test) result(p.result.answers); else intro();
})();
