/* config.js: the only file you need to edit for business settings. All prices are indicative samples. */
'use strict';
const CONFIG = {
  brandName: "Kothapath",
  tagline: "Find your level. Keep your streak.",
  refPrefix: "LL",
  whatsappNumber: "8801817807594",        // international format, no + or spaces
  whatsappHello: "Assalamu alaikum, I want to know about your language courses",
  currency: "৳",
  contact: { phone: "01817807594", email: "hello@kothapath.example", address: "Level 4, Road 7A, Dhanmondi, Dhaka 1209", hours: "Sat–Thu, 9:00–21:00" },
  mapUrl: "https://www.openstreetmap.org/search?query=Dhanmondi%20Dhaka",
  test: { minutes: 4, passMark: 55 },     // a skill at or above this percentage counts as a strength
  booking: {
    sessionMinutes: 50,
    modes: { online: "Online (Google Meet)", oncampus: "On-campus" },
    cancellationHours: 12, freeReschedule: 1,
    leadHours: 12, weeksAhead: 4          // earliest slot from now, and how far ahead the calendar goes
  },
  fees: { trialSession: 0, singleSession: 900, pack4: 3200, fullCourseFrom: 6500 },
  /* A new day always continues the streak. After a skipped day it continues only within graceHours of the last lesson. */
  streak: { graceHours: 36, resetOnMiss: true },
  storageKeys: { progress: "ll.progress.v1", streak: "ll.streak.v1", draft: "ll.draft.v1", profile: "ll.profile.v1", recent: "ll.recent.v1", history: "ll.history.v1", tip: "ll.tip.v1", theme: "ll.theme.v1" }
};
