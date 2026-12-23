/* book.js: session booking, tutor and slot picker, fee and the WhatsApp message. */
'use strict';
(function () {
  const { $, $$, esc, money, icon } = UI, B = CONFIG.booking, form = $('#book-form'); let done = false, week = 0;
  const st = { tutor: '', slot: null }, KINDS = { trial: 'Free trial session', single: 'Single session', pack4: '4-session pack', course: 'Full course' };
  const el = (n) => form.elements[n], course = () => Lingo.course(el('course').value), tutor = () => TUTORS.find((t) => t.id === st.tutor) || null, lang = (id) => LANGUAGES.find((l) => l.id === id).name;
  const sameMode = (t, m) => t.mode === 'both' || t.mode === m;
  el('course').insertAdjacentHTML('beforeend', LANGUAGES.map((l) => '<optgroup label="' + l.name + '">' + COURSES.filter((c) => c.language === l.id).map((c) => '<option value="' + c.id + '">' + esc(c.title) + ', ' + c.levels.join(' to ') + '</option>').join('') + '</optgroup>').join(''));
  $('#level').insertAdjacentHTML('beforeend', BANDS.map((b) => '<option value="' + b.id + '">' + b.id + ', ' + esc(b.label) + '</option>').join(''));
  $('#district').insertAdjacentHTML('beforeend', UI.DISTRICTS.map((d) => '<option>' + esc(d) + '</option>').join(''));
  $$('[data-fee]').forEach((x) => { const k = x.dataset.fee, f = Lingo.fee(k); x.textContent = (k === 'course' ? 'from ' : '') + (f ? money(f) : 'Free'); });
  $('#start').min = Lingo.today();
  UI.fill(form, Lingo.profile());

  function start() {
    const q = { course: UI.param('course'), plan: UI.param('plan'), tutor: UI.param('tutor') }, t = TUTORS.find((x) => x.id === q.tutor), last = Lingo.activeCourse();
    if (Lingo.course(q.course)) el('course').value = q.course; else if (t) el('course').value = COURSES.find((c) => t.languages.includes(c.language)).id; else if (last) el('course').value = last.id;
    if (t) st.tutor = t.id; if (KINDS[q.plan]) el('kind').value = q.plan;
  }
  start(); let ownLevel = false; const band = Lingo.band();
  /* The test covers English, so its result only fills in the level of an English course. */
  const prefill = () => { const c = course(); if (!ownLevel) $('#level').value = band && c && c.language === 'english' ? band.id : ''; };
  const draft = Lingo.draft(); if (draft) $('#resume').hidden = false;

  function tutors() {
    const c = course(), m = el('mode').value, list = c ? TUTORS.filter((t) => t.languages.includes(c.language) && sameMode(t, m)) : [];
    if (!list.some((t) => t.id === st.tutor)) { st.tutor = list.length === 1 ? list[0].id : ''; st.slot = null; }
    $('#tutors').innerHTML = list.length ? list.map((t) => '<label class="opt t-opt">' + UI.img(t.image, '', 120, 120) + '<input type="radio" name="tutor" value="' + t.id + '"' + (t.id === st.tutor ? ' checked' : '') + '><span><b>' + esc(t.name) + '</b><span>' + t.languages.map(lang).join(' and ') + ', ' + t.focus.join('–') + ', ' + t.years + ' years</span></span></label>').join('') : '<p class="note-line">' + icon('info') + '<span>' + (c ? 'Nobody teaches ' + lang(c.language) + ' this way at the moment. Choose the other mode in step 1.' : 'Choose a course first, then you will see its tutors here.') + '</span></p>';
  }
  function slots() {
    const t = tutor(), box = $('#slots'); $('#slot-nav').hidden = !t;
    if (!t) { box.innerHTML = '<p class="muted">Choose a tutor to see times.</p>'; return; }
    if (st.slot && !Lingo.slotOk(t, st.slot.day, st.slot.time)) st.slot = null;
    const days = Lingo.slots(t, week), a = Lingo.shift(Lingo.today(), week * 7); $('#week').textContent = UI.niceDate(a) + ' to ' + UI.niceDate(Lingo.shift(a, 6)); $('[data-week="-1"]').disabled = week === 0; $('[data-week="1"]').disabled = week >= B.weeksAhead - 1;
    box.innerHTML = days.length ? days.map((d) => '<div class="day"><h3>' + UI.niceDate(d.day) + '</h3>' + d.times.map((x) => { const on = !!st.slot && st.slot.day === d.day && st.slot.time === x.time; return '<button type="button" class="time" data-slot="' + d.day + '|' + x.time + '" aria-pressed="' + on + '"' + (x.taken ? ' disabled' : '') + '>' + x.time + (x.taken ? '<span>taken</span>' : '') + '</button>'; }).join('') + '</div>').join('') : '<p class="muted">No times left this week. Look at the next one.</p>';
  }
  const when = () => (st.slot ? UI.niceDate(st.slot.day).replace(',', '') + ', ' + st.slot.time : '');
  const fee = () => Lingo.fee(el('kind').value, course()), feeText = () => (fee() ? money(fee()) : 'Free');
  function sum() {
    const c = course(), t = tutor(), k = el('kind').value;
    $('#sum').innerHTML = [['Session', KINDS[k]], ['Course', c ? c.title : 'Not chosen'], ['Tutor', t ? t.name : 'Not chosen'], ['Time', when() || 'Not chosen'], ['Length', B.sessionMinutes + ' min'], ['Mode', B.modes[el('mode').value]]].map((r) => '<div><dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd></div>').join('') + '<div class="t"><dt>Fee shown</dt><dd>' + feeText() + '</dd></div>';
    $('#kind-note').textContent = { trial: 'One free trial for each student.', single: '', pack4: 'Choose the first slot here. We plan the other three with you on WhatsApp.', course: c ? 'The next batch starts ' + UI.niceDate(c.nextBatch) + '. The slot below is a first meeting with the tutor.' : 'The slot below is a first meeting with the tutor.' }[k];
    $('#bar-sum').textContent = when() || feeText();
  }
  const render = () => { prefill(); tutors(); slots(); sum(); UI.icons(); };
  render();
  const keep = () => { if (done) return; const v = UI.values(form); delete v.ack; delete v.tutor; Lingo.saveDraft(Object.assign(v, { tutorId: st.tutor, slot: st.slot })); };
  function take(d) {
    ['course', 'kind', 'mode', 'level', 'name', 'phone', 'email', 'district', 'area', 'start', 'goal', 'gender'].forEach((k) => { const f = el(k), v = d[k]; if (!f || typeof v !== 'string') return; const old = f.value; f.value = v; if (f.value !== v && !['name', 'phone', 'email', 'area', 'goal'].includes(k)) f.value = old; });
    if ($('#start').value && $('#start').value < $('#start').min) $('#start').value = '';
    st.tutor = String(d.tutorId || ''); const s = d.slot, t = tutor(); st.slot = t && s && Lingo.slotOk(t, s.day, s.time) ? { day: s.day, time: s.time } : null; if (!st.slot && s) UI.toast('Your saved time has passed. Pick a new one.', 'clock');
    if (st.slot) week = Math.floor((Date.parse(st.slot.day) - Date.parse(Lingo.today())) / 6048e5); ownLevel = true; render();
  }
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-slot],[data-week],#resume-yes,#resume-no'); if (!t || done) return;
    if (t.dataset.slot) { const [day, time] = t.dataset.slot.split('|'); st.slot = { day, time }; slots(); sum(); const n = $('[data-slot="' + t.dataset.slot + '"]'); if (n) n.focus(); keep(); }
    else if (t.dataset.week) { week = UI.clamp(week + +t.dataset.week, 0, B.weeksAhead - 1); slots(); if (t.disabled) $('[data-week="' + -t.dataset.week + '"]').focus(); }
    else { if (t.id === 'resume-yes') take(draft); else Lingo.saveDraft(null); $('#resume').hidden = true; $('#course').focus({ preventScroll: true }); }
  });
  form.addEventListener('input', (e) => {
    if (done) return; const n = e.target.name;
    if (n === 'level') ownLevel = true;
    if (n === 'tutor') { st.tutor = e.target.value; st.slot = null; week = 0; slots(); sum(); } else if (n === 'course' || n === 'mode') { render(); } else if (n === 'kind') sum();
    keep();
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault(); if (done) return; slots(); sum(); const v = UI.values(form), err = [], c = course(), t = tutor();
    if (!c) err.push(['course', 'Choose a course']); if (!t) err.push([c ? 'tutors' : 'course', 'Choose a tutor']); if (!st.slot) err.push(['slots', 'Choose a time']);
    if (v.name.length < 2) err.push(['name', 'Enter the student\'s name']); if (!UI.phoneOk(v.phone)) err.push(['phone', 'Enter an 11 digit mobile number that starts with 01']); if (v.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email)) err.push(['email', 'Check the email address, or leave it empty']);
    if (!v.district) err.push(['district', 'Choose a district']); if (v.start && v.start < Lingo.today()) err.push(['start', 'Choose today or a later start date']); if (!v.ack) err.push(['ack', 'Confirm that the school has to reply first']);
    if (!UI.report($('#errors'), err)) return;
    const id = UI.ref(), F = UI.fields, goal = Array.from(v.goal.replace(/\s+/g, ' ')), tested = band && band.id === v.level && c.language === 'english';
    /* When a message is too long, the goal is shortened first, then the email and the area are left out. */
    const text = UI.fit((n) => UI.lines('🎓 SESSION BOOKING — Ref: ' + id, '', F(['👤 Student', v.name], ['📞', UI.cleanPhone(v.phone)], ['✉️', n > 1 ? v.email : '']), '📚 Course: ' + c.title + ' — ' + c.levels.join(' to '), v.level ? (tested ? '🧭 Placement band: ' + v.level + ' (self-tested in browser)' : '🧭 Level: ' + v.level + ' (chosen by student)') : null, F(['👩‍🏫 Tutor', t.name], ['💻 Mode', B.modes[v.mode]]), '🗓️ Slot: ' + when() + ' · ' + B.sessionMinutes + ' min', F(['📍 Area', [n > 0 ? v.area : '', v.district].filter(Boolean).join(', ')]), F(['🎯 Goal', goal.slice(0, Math.max(0, n - 2)).join('') + (n - 2 < goal.length ? '…' : '')]), F(['📅 Course start', v.start ? UI.niceDate(v.start) : ''], ['Tutor preference', v.gender]), '🎟️ Plan: ' + KINDS[v.kind], '💰 Fee shown: ' + (fee() ? money(fee()) : money(0)) + ' · Trial: ' + (v.kind === 'trial' ? 'Yes' : 'No'), '✅ Understood: slot confirmed by the school on WhatsApp'), goal.length + 2);
    if (v.save) Lingo.saveProfile({ name: v.name, phone: v.phone, email: v.email, district: v.district, area: v.area, save: true }); else Lingo.saveProfile(null);
    done = true; const link = Lingo.addBooking(text, { ref: id, kind: v.kind, course: c.id, tutor: t.id, slot: st.slot }), slot = st.slot;
    UI.success($('#book-view'), { title: 'Your booking is ready to send', text: 'Press send in WhatsApp. The time is yours only after the school replies.', ref: id, link, extra: '<dl class="slip">' + [['Student', v.name], ['Course', c.title], ['Tutor', t.name], ['Requested time', when() + ', ' + B.sessionMinutes + ' min'], ['Mode', B.modes[v.mode]], ['Fee shown', feeText()], ['Status', 'Waiting for the school to confirm']].map((r) => '<div><dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd></div>').join('') + '</dl>', actions: '<a class="btn btn-ghost" href="/path">Go to my path</a><button type="button" class="btn btn-ghost" id="ics">Add to calendar</button><button type="button" class="btn btn-ghost" id="print">Print slip</button><a class="btn btn-ghost" href="/book">Book another session</a>' });
    $('#ics').addEventListener('click', () => { const d = UI.fromIso(slot.day), [h, m] = slot.time.split(':'), a = new Date(d.getFullYear(), d.getMonth(), d.getDate(), +h, +m); UI.ics({ id, start: a, end: new Date(+a + B.sessionMinutes * 6e4), title: CONFIG.brandName + ': ' + c.title, text: 'Reference ' + id + '. Requested time, held after the school confirms.', place: B.modes[v.mode] === B.modes.oncampus ? CONFIG.contact.address : 'Online' }); });
    $('#print').addEventListener('click', () => print());
    const bar = $('.action-bar'); if (bar) bar.remove(); document.body.classList.remove('has-bar'); Lingo.saveDraft(null);
  });
})();
