/* store.js: progress, streak, booking draft and slots. Everything stays in this browser. */
'use strict';
window.Lingo = (function () {
  const K = CONFIG.storageKeys, S = UI.store, HOUR = 36e5, listeners = [];
  const obj = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
  /* Dhaka is UTC+6 all year, so a day is a shifted UTC day. */
  const dayOf = (ts) => new Date(ts + 6 * HOUR).toISOString().slice(0, 10);
  const dayNo = (iso) => Math.round(Date.parse(iso + 'T00:00:00Z') / 864e5);
  const shift = (iso, n) => new Date((dayNo(iso) + n) * 864e5).toISOString().slice(0, 10);
  const isDay = (d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) && Number.isFinite(Date.parse(d));
  const now = () => Date.now(), today = () => dayOf(now());
  const course = (id) => COURSES.find((c) => c.id === id) || null;
  const LESSONS = new Set(COURSES.flatMap((c) => c.lessons.map((l) => l.id)));
  const emit = () => listeners.forEach((f) => f());

  /* ---------- progress ---------- */
  const cleanAnswers = (a) => Object.fromEntries(QUESTIONS.filter((q) => LingoLevel.picked(q, obj(a))).map((q) => [q.id, a[q.id]]));
  function progress() {
    const p = obj(S.get(K.progress, {})), done = {};
    Object.entries(obj(p.done)).forEach(([id, ts]) => { if (LESSONS.has(id) && Number.isFinite(ts) && ts > 0) done[id] = ts; });
    const answers = cleanAnswers(p.test), r = obj(p.result), given = cleanAnswers(r.answers);
    return {
      course: course(p.course) ? p.course : '', done,
      test: Object.keys(answers).length ? answers : null,
      result: LingoLevel.complete(given) ? { at: Number.isFinite(r.at) ? r.at : 0, answers: given } : null
    };
  }
  const saveProgress = (p) => { const ok = S.set(K.progress, p); emit(); return ok; };
  function update(change) { const p = progress(); change(p); return saveProgress(p); }
  const band = () => { const r = progress().result; return r ? LingoLevel.band(LingoLevel.score(r.answers)) : null; };
  /* One summary for a course, used by every page that shows progress. */
  function summary(c, p) {
    const done = (p || progress()).done, n = c.lessons.filter((l) => done[l.id]).length, at = c.lessons.findIndex((l) => !done[l.id]);
    return { done: n, total: c.lessons.length, percent: Math.round(n / c.lessons.length * 100), current: at, next: at < 0 ? null : c.lessons[at], state: (i) => (done[c.lessons[i].id] ? 'done' : i === at ? 'current' : 'locked') };
  }
  const activeCourse = () => { const p = progress(); return course(p.course) || (p.result ? LingoLevel.recommend(band()) : null); };
  function markLessonDone(id, at) {
    if (!LESSONS.has(id)) return false;
    const ts = at || now(), c = COURSES.find((x) => x.lessons.some((l) => l.id === id));
    const ok = update((p) => { if (!p.done[id]) p.done[id] = ts; p.course = c.id; });
    touchStreak(ts); return ok;
  }
  const undoLesson = (id) => update((p) => { delete p.done[id]; });
  function resetProgress() { [K.progress, K.streak].forEach(S.del); emit(); }

  /* ---------- streak ---------- */
  function rawStreak(at) {
    const s = obj(S.get(K.streak, {})), t = dayOf(at), days = (Array.isArray(s.days) ? [...new Set(s.days)] : []).filter((d) => isDay(d) && d <= t).sort().slice(-60);
    const last = Number.isFinite(s.last) && s.last > 0 && s.last <= at + 864e5 ? s.last : 0, count = last && days.length ? Math.max(1, Math.min(9999, Math.floor(s.count) || 1)) : 0;
    return { days, last, count, best: Math.max(count, Math.min(9999, Math.floor(s.best) || 0)) };
  }
  function broken(s, at) { return CONFIG.streak.resetOnMiss && dayNo(dayOf(at)) - dayNo(dayOf(s.last)) > 1 && at - s.last > CONFIG.streak.graceHours * HOUR; }
  function streak(at) {
    const t = at || now(), s = rawStreak(t);
    return { count: s.count && !broken(s, t) ? s.count : 0, best: s.best, today: s.days.includes(dayOf(t)), days: s.days };
  }
  function touchStreak(at) {
    const t = at || now(), s = rawStreak(t), d = dayOf(t);
    if (!s.days.includes(d)) { s.count = s.count && !broken(s, t) ? s.count + 1 : 1; s.days.push(d); }
    s.last = Math.max(s.last, t); s.best = Math.max(s.best, s.count);
    S.set(K.streak, { days: s.days.slice(-60), last: s.last, count: s.count, best: s.best }); emit(); return streak(t);
  }
  /* The last 14 days, oldest first. */
  function strip(at) {
    const t = at || now(), d = dayOf(t), days = streak(t).days, first = days[0];
    return Array.from({ length: 14 }, (_, i) => shift(d, i - 13)).map((x) => ({ day: x, state: days.includes(x) ? 'done' : x === d ? 'today' : first && x > first ? 'missed' : 'none' }));
  }

  /* ---------- slots: worked out from the weekly hours of a tutor ---------- */
  const NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const stamp = (day, time) => Date.parse(day + 'T' + time + ':00+06:00');
  /* About one slot in five looks taken, so that a buyer sees the disabled state. It is a demo, not real availability. */
  const taken = (id) => Array.from(id).reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 9973, 7) % 5 === 0;
  function slots(tutor, week, at) {
    const t = at || now(), start = shift(dayOf(t), 7 * week), out = [];
    for (let i = 0; i < 7; i++) {
      const day = shift(start, i), name = NAMES[new Date(dayNo(day) * 864e5).getUTCDay()];
      const list = tutor.slots.filter((s) => s.startsWith(name + ' ')).map((s) => s.slice(4)).sort().filter((time) => stamp(day, time) - t >= CONFIG.booking.leadHours * HOUR).map((time) => ({ time, taken: taken(tutor.id + day + time) }));
      if (list.length) out.push({ day, times: list });
    }
    return out;
  }
  const slotOk = (tutor, day, time, at) => isDay(day) && Array.from({ length: CONFIG.booking.weeksAhead }, (_, w) => slots(tutor, w, at)).flat().some((d) => d.day === day && d.times.some((x) => x.time === time && !x.taken));
  const fee = (kind, c) => ({ trial: CONFIG.fees.trialSession, single: CONFIG.fees.singleSession, pack4: CONFIG.fees.pack4, course: c ? c.price : CONFIG.fees.fullCourseFrom })[kind];

  /* ---------- the rest ---------- */
  const recent = () => { const r = S.get(K.recent, []); return Array.isArray(r) ? r.filter(course).slice(0, 4) : []; };
  window.addEventListener('storage', (e) => { if (e.key === K.progress || e.key === K.streak) emit(); });
  function paint() { const s = streak(); UI.$$('[data-streak]').forEach((e) => { e.textContent = s.count; }); UI.$$('.streak-chip').forEach((e) => { e.style.setProperty('--grow', 1 + Math.min(s.count, 14) * 0.025); e.classList.toggle('lit', s.count > 0); e.setAttribute('aria-label', 'My path, streak ' + s.count + (s.count === 1 ? ' day' : ' days')); }); }
  listeners.push(paint); document.addEventListener('DOMContentLoaded', paint);
  document.addEventListener('click', (e) => { if (!e.target.closest('[data-reset-progress]')) return; resetProgress(); UI.close(); UI.toast('Your progress on this device was deleted', 'trash-2'); });

  return {
    progress, markLessonDone, undoLesson, resetProgress, streak, touchStreak, strip, summary, course, activeCourse, band,
    setCourse: (id) => update((p) => { p.course = id; }),
    saveTest: (answers) => update((p) => { p.test = answers; }),
    saveResult: (answers) => update((p) => { p.test = null; p.result = { at: now(), answers }; }),
    draft: () => { const d = S.get(K.draft, null); return d && typeof d === 'object' && !Array.isArray(d) ? d : null; },
    saveDraft: (d) => (d ? S.set(K.draft, d) : S.del(K.draft)),
    bookings: () => { const h = S.get(K.history, []); return Array.isArray(h) ? h : []; },
    addBooking: (text, record) => UI.send(text, record),
    profile: () => obj(S.get(K.profile, {})), saveProfile: (p) => (p ? S.set(K.profile, p) : S.del(K.profile)),
    recent, addRecent: (id) => S.set(K.recent, [id].concat(recent().filter((x) => x !== id)).slice(0, 4)),
    slots, slotOk, fee, today, shift, toast: UI.toast, onChange: (f) => { listeners.push(f); }
  };
})();

/* Drawn the same way on the home page and on the path page. */
window.LingoSteps = {
  icon: { speaking: 'mic', listening: 'headphones', reading: 'book-open', writing: 'pen-line', grammar: 'puzzle' },
  render(el, c, count) {
    const { esc, icon } = UI, s = Lingo.summary(c), list = c.lessons.slice(0, count || c.lessons.length);
    el.innerHTML = '<div class="spine-line" aria-hidden="true"><i></i></div>' + (count ? '' : '<span class="here" aria-hidden="true"><span>you are here</span></span>') + '<ol>' + list.map((l, i) => {
      const st = s.state(i), label = { done: 'Done', current: 'Next up', locked: 'Later' }[st];
      const act = count ? '<a class="step-go" href="/path?course=' + c.id + '">' : '<button type="button" class="step-go" data-lesson="' + l.id + '">', end = count ? '</a>' : '</button>';
      return '<li class="' + st + '"><span class="dot">' + (st === 'done' ? icon('check') : i + 1) + '</span><div class="step-card"><p class="step-meta"><span>' + icon(this.icon[l.skill]) + ' ' + l.skill + '</span><span class="mono">' + l.minutes + ' min</span><span class="st">' + (st === 'locked' ? icon('lock') : '') + label + '</span></p><h3>' + act + esc(l.title) + end + '</h3>' + (st === 'locked' && !count ? '<p class="soft">Finish the previous lesson first, or open it anyway.</p>' : '') + '</div></li>';
    }).join('') + '</ol>';
    UI.icons(); this.fill(el, s.current < 0 ? list.length - 1 : Math.min(s.current, list.length - 1));
  },
  fill(el, index) {
    const dots = UI.$$('.dot', el), line = UI.$('.spine-line', el); if (!dots.length) return;
    const mid = (d) => { const r = d.getBoundingClientRect(), b = el.getBoundingClientRect(); return r.top - b.top + r.height / 2; };
    const top = mid(dots[0]), end = mid(dots[dots.length - 1]); line.style.top = top + 'px'; line.style.height = end - top + 'px';
    el.dataset.top = top; el.dataset.end = end;
    requestAnimationFrame(() => { UI.$('i', line).style.transform = 'scaleY(' + (end > top ? (mid(dots[index]) - top) / (end - top) : 0) + ')'; });
  }
};
