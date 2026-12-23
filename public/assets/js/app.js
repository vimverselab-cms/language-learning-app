/* app.js: hero path, language filter, course list, path preview, tutors and prices on the landing page. */
'use strict';
(function () {
  const { $, $$, esc, money, icon } = UI, lang = (id) => LANGUAGES.find((l) => l.id === id);

  /* ---------- hero path: four lessons sit on the line, the marker fills it ---------- */
  const line = $('#route-fill'), nodes = $('#route-nodes'), AT = [0.13, 0.4, 0.655, 0.9]; let reached = 0;
  const go = (i) => { line.style.strokeDashoffset = 100 - AT[i] * 100; $$('.node', nodes).forEach((n, k) => n.classList.toggle('lit', k <= i)); };
  ['pointerover', 'focusin', 'click'].forEach((t) => nodes.addEventListener(t, (e) => { const n = e.target.closest('[data-node]'); if (n) go(+n.dataset.node); }));
  nodes.addEventListener('pointerleave', () => go(reached));
  function hero() {
    const c = Lingo.activeCourse() || COURSES[0], s = Lingo.summary(c), from = Math.min(Math.max(0, (s.current < 0 ? c.lessons.length : s.current) - 1), c.lessons.length - 4), four = c.lessons.slice(from, from + 4), len = line.getTotalLength();
    reached = s.current < 0 ? 3 : s.current - from;
    nodes.innerHTML = four.map((l, i) => { const p = line.getPointAtLength(len * AT[i]); return '<button type="button" class="node n' + i + '" data-node="' + i + '" style="left:' + (p.x / 6).toFixed(2) + '%;top:' + (p.y / 6.4).toFixed(2) + '%"><b>' + (from + i + 1) + '</b><span><em>' + l.minutes + ' min ' + l.skill + '</em>' + esc(l.title) + '</span></button>'; }).join('');
    setTimeout(() => go(reached), UI.reduced() ? 0 : 350);
    const st = Lingo.streak();
    $('.now-flame').classList.toggle('lit', st.count > 0); $('#now-streak').textContent = st.count + (st.count === 1 ? ' day' : ' days'); $('#now-label').textContent = st.count ? (st.today ? 'Today is counted' : 'Finish a lesson today to keep it') : 'Your streak starts with one lesson';
    $('#now-next').textContent = s.next ? 'Next: ' + s.next.title : 'Path finished. Pick a new course.'; $('#now-link').href = '/path?course=' + c.id;
    LingoSteps.render($('#preview'), c, 5); $('#preview-name').textContent = c.title; $('#preview-go').href = '/path?course=' + c.id;
  }
  hero(); Lingo.onChange(hero);

  /* ---------- first question ---------- */
  const q = QUESTIONS[0]; $('#t-prompt').textContent = q.prompt;
  $('#t-options').innerHTML = q.options.map((o, i) => '<button type="button" class="ans" data-answer="' + o.id + '"><b>' + 'ABCD'[i] + '</b><span>' + esc(o.label) + '</span></button>').join('');
  $('#ladder').innerHTML = BANDS.map((b, i) => '<li style="--n:' + i + '"><b class="mono">' + b.id + '</b><span>' + esc(b.label) + '</span></li>').join('');
  $('#levels').innerHTML = BANDS.map((b) => '<div><dt class="mono">' + b.id + '</dt><dd>' + esc(b.blurb) + '</dd></div>').join('');

  /* ---------- courses ---------- */
  const f = { q: UI.param('q').slice(0, 60), language: lang(UI.param('language')) ? UI.param('language') : '', level: '', sort: 'soon' }; let all = false;
  $('#langs').innerHTML = LANGUAGES.map((l) => '<button type="button" class="lang" data-lang="' + l.id + '"><b lang="' + l.lang + '"' + (l.id === 'arabic' ? ' dir="rtl"' : '') + '>' + l.sample + '</b><span>' + l.name + '<small>' + l.script + '</small></span></button>').join('');
  $('#c-level').insertAdjacentHTML('beforeend', BANDS.map((b) => '<option>' + b.id + '</option>').join('')); $('#c-q').value = f.q;
  const batchName = { online: 'Online', oncampus: 'On campus', both: 'Online or campus' };
  function courses() {
    const words = f.q.toLowerCase().split(/\s+/).filter(Boolean);
    const list = COURSES.filter((c) => { const hay = [c.title, lang(c.language).name, c.summary, c.levels.join(' ')].join(' ').toLowerCase(); return (!f.language || c.language === f.language) && (!f.level || c.levels.includes(f.level)) && words.every((w) => hay.includes(w)); });
    list.sort({ soon: (a, b) => (a.nextBatch < b.nextBatch ? -1 : a.nextBatch > b.nextBatch ? 1 : 0), low: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price, short: (a, b) => a.durationWeeks - b.durationWeeks }[f.sort]);
    const show = all ? list : list.slice(0, 6);
    $$('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === f.language)));
    $('#c-count').textContent = list.length + (list.length === 1 ? ' course' : ' courses');
    $('#c-chip').innerHTML = f.q ? '<button type="button" class="chip" data-clear-q aria-label="Remove search ' + esc(f.q) + '">"' + esc(f.q) + '" ' + icon('x') + '</button>' : '';
    $('#c-reset').hidden = !(f.q || f.language || f.level);
    $('#c-list').innerHTML = show.map((c) => '<article class="course"><div class="course-img">' + UI.img(c.image, c.alt, 640, 420) + '<span class="mono lvl">' + c.levels.join('–') + '</span></div><div class="course-in"><h3><a href="/course?id=' + c.id + '">' + esc(c.title) + '</a></h3><p>' + esc(c.summary) + '</p><dl><div><dt>Length</dt><dd>' + c.durationWeeks + ' weeks</dd></div><div><dt>Where</dt><dd>' + batchName[c.batch] + '</dd></div><div><dt>Next batch</dt><dd>' + UI.niceDate(c.nextBatch) + '</dd></div></dl><p class="course-ft"><strong>' + money(c.price) + '</strong><span class="more">Details ' + icon('arrow-right') + '</span></p></div></article>').join('');
    $('#c-none').hidden = !!list.length; $('#c-more').hidden = all || list.length <= 6; $('#c-more').textContent = 'Show all ' + list.length + ' courses'; UI.icons();
  }
  courses();
  $('#c-q').addEventListener('input', (e) => { f.q = e.target.value.trim(); all = false; courses(); });
  $('#c-level').addEventListener('change', (e) => { f.level = e.target.value; courses(); }); $('#c-sort').addEventListener('change', (e) => { f.sort = e.target.value; courses(); });
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-lang],[data-answer],[data-reset],[data-clear-q],#c-more'); if (!t) return;
    if (t.dataset.lang) { f.language = f.language === t.dataset.lang ? '' : t.dataset.lang; all = false; courses(); }
    else if (t.dataset.answer) { Lingo.saveTest(Object.assign({}, Lingo.progress().test, { [q.id]: t.dataset.answer })); location.href = '/placement?start=1'; }
    else if (t.id === 'c-more') { all = true; courses(); const a = $$('#c-list h3 a')[6]; if (a) a.focus(); }
    else { f.q = ''; $('#c-q').value = ''; if (t.dataset.reset !== undefined) { f.language = f.level = ''; $('#c-level').value = ''; } courses(); $('#c-q').focus({ preventScroll: true }); }
  });
  if (f.q || f.language) setTimeout(() => $('#courses').scrollIntoView(), 80);

  /* ---------- tutors and prices ---------- */
  $('#t-list').innerHTML = TUTORS.map((t) => '<article class="tutor">' + UI.img(t.image, 'Portrait used for ' + t.name + ', sample tutor', 220, 260) + '<div><h3>' + esc(t.name) + '</h3><p class="tutor-l">' + t.languages.map((l) => lang(l).name).join(' and ') + ' <span class="mono">' + t.focus.join('–') + '</span></p><p>' + esc(t.about) + '</p><p class="muted">' + t.years + ' years of teaching. ' + (t.mode === 'both' ? 'Online or on campus.' : 'Online only.') + ' ' + t.slots.length + ' slots a week.</p><a href="/book?tutor=' + t.id + '">Book with ' + esc(t.name.split(' ')[0]) + '</a></div></article>').join('');
  $('#plans').innerHTML = PLANS.map((p) => '<article class="plan" data-plan="' + p.id + '"><h3>' + esc(p.name) + '</h3><p class="price">' + (p.from ? '<small>from</small> ' : '') + money(p.price) + '</p><p>' + esc(p.validity) + '</p><ul>' + p.includes.map((x) => '<li>' + icon('check') + '<span>' + esc(x) + '</span></li>').join('') + '</ul><a class="btn ' + (p.id === 'pack4' ? 'btn-lime' : 'btn-ghost') + '" href="' + (p.id === 'course' ? '#courses' : '/book?plan=' + p.id) + '">' + (p.id === 'course' ? 'Choose a course' : 'Book ' + (p.id === 'pack4' ? 'the pack' : 'one session')) + '</a></article>').join('');
  addEventListener('resize', () => { const s = Lingo.summary(Lingo.activeCourse() || COURSES[0]); LingoSteps.fill($('#preview'), s.current < 0 ? 4 : Math.min(s.current, 4)); });
  UI.icons();
})();
