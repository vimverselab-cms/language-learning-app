/* level.js: placement scoring and level bands. Every page uses this file, so the rules live in one place. */
'use strict';
window.LingoLevel = (function () {
  const best = (q) => Math.max(...q.options.map((o) => o.points));
  const picked = (q, answers) => q.options.find((o) => answers && o.id === answers[q.id]) || null;
  /* answers: { questionId: optionId }. Missing or unknown answers count as zero. */
  function score(answers) {
    const skills = {}; let total = 0, max = 0;
    const right = [], wrong = [];
    QUESTIONS.forEach((q) => {
      const o = picked(q, answers), got = o ? o.points : 0, top = best(q), s = skills[q.skill] = skills[q.skill] || { got: 0, max: 0 };
      total += got; max += top; s.got += got; s.max += top; (got === top ? right : wrong).push(q);
    });
    Object.values(skills).forEach((s) => { s.percent = s.max ? Math.round(s.got / s.max * 100) : 0; });
    const pct = (q) => skills[q.skill].percent;
    return {
      total, max, scaled: max ? Math.round(total / max * QUESTIONS.length) : 0, skills,
      strengths: right.filter((q) => pct(q) >= CONFIG.test.passMark).concat(right.filter((q) => pct(q) < CONFIG.test.passMark)).sort((a, b) => pct(b) - pct(a) || b.difficulty - a.difficulty).slice(0, 3).map((q) => q.can),
      focus: wrong.sort((a, b) => a.difficulty - b.difficulty || pct(a) - pct(b)).slice(0, 2).map((q) => q.can)
    };
  }
  const get = (id) => BANDS.find((b) => b.id === id) || null;
  /* Takes the result of score() or a number of points out of 12. */
  function band(s) {
    const n = typeof s === 'number' ? s : s.scaled;
    return BANDS.filter((b) => n >= b.min).pop() || BANDS[0];
  }
  const recommend = (b) => { const x = typeof b === 'string' ? get(b) : b; return COURSES.find((c) => x && c.id === x.pathStart) || COURSES[0]; };
  return { score, band, recommend, get, best, picked, complete: (a) => QUESTIONS.every((q) => picked(q, a)) };
})();
