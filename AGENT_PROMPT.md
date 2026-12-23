# AGENT PROMPT: Language Learning Studio (Placement Test, Lesson Path, Streak, Tutor Booking, WhatsApp Handoff)

## Step 0: Work inside this folder
This `AGENT_PROMPT.md` is already inside the project folder `language-learning-app/`. Write every file **inside this same folder**. Do not create another project folder.

```
language-learning-app/
├── AGENT_PROMPT.md     # this file (leave it)
├── README.md           # how to customise (brand, courses, prices, tutors, WhatsApp)
├── index.html          # landing (hero, placement teaser, path, tutors, pricing, footer)
├── course.html         # course detail + lesson list (reads ?id=...)
├── placement.html       # 12-question level placement test → level + recommended path
├── path.html            # lesson path with progress + streak (localStorage)
├── book.html            # tutor booking form + slot picker + WhatsApp handoff
├── policy.html          # privacy, terms, refund, progress-data and class policy (tabs)
└── assets/
    ├── CREDITS.md       # source + licence of every online image used
    ├── css/style.css    # design tokens, path line, step motifs, animations
    ├── img/             # fallback SVGs, logo, favicon
    └── js/
        ├── config.js    # brand, WhatsApp number, fees, level bands, storage keys (EDIT HERE ONLY)
        ├── data.js      # languages, courses, lessons, questions, tutors, slots, reviews
        ├── level.js     # shared placement scoring + level bands (single source of truth)
        ├── store.js     # progress/streak/booking-booking store + toasts (window.Lingo)
        ├── app.js       # landing UI
        ├── course.js    # course page logic
        ├── placement.js # quiz engine + result screen
        ├── path.js      # lesson path, lesson completion, streak calendar
        └── book.js      # slot picker + reference ID + WhatsApp message
```

## Goal
A bright, encouraging **language-learning studio website** for a Dhaka language school: English (IELTS and spoken), Bangla for expats, Arabic reading, Korean beginner, Japanese N5 and Hindi conversation. A visitor takes a **12-question placement test**, gets a level (A1–B2 style band) and a recommended lesson path, then works through the path where each completed lesson is saved in this browser and builds a **daily streak**. To get speaking practice, the visitor **books a tutor session** (slot, mode, tutor) and the booking is sent to the school on **WhatsApp** with a reference ID.

Out of scope: real class streaming, video calls, payments, accounts and a server-side leaderboard. Progress is stored **only in this browser** and is clearly labelled as local. No guaranteed exam score or fluency promises.

## Quality bar: this is a premium, sellable theme
This site is sold as a **commercial website theme**, so it must look and feel like a top template on a premium marketplace, not a quick demo.
- **Own visual identity.** Follow the design direction below exactly. It must not look like a generic Tailwind starter (no default indigo, no centred everything, no identical card grids). Use a visible "path" spine, offset step cards and playful type moments.
- **Design tokens in one place.** Put colours, fonts, radius and shadows in `tailwind.config` (inline `<script>` before the Tailwind CDN config runs) **and** as CSS variables in `style.css`, so a buyer rebrands the whole theme by changing a few values.
- **Typography.** Maximum two families plus one mono for level codes, streak counts and reference IDs. Fluid sizes with `clamp()`. Tight letter-spacing on large headings, comfortable line-height (1.6–1.7), max ~70 characters per line.
- **Spacing and depth.** 8px rhythm, consistent radius, soft layered shadows, hairline borders. Sections breathe (96–128px vertical padding on desktop).
- **States.** Every interactive element has hover, `focus-visible`, active and disabled states. Design empty, error, loading and success states — including "no lessons completed yet" and "no booking yet".
- **Micro-interactions.** Answer cards with a satisfying press, progress rings that draw, a streak flame that grows by day count, an animated path line that fills as lessons complete, image fade-in, animated toasts. Animate only `transform` and `opacity`, 150–600ms, easing `cubic-bezier(.22,1,.36,1)`.
- **Mobile first.** Full-screen mobile menu with staggered links, sticky bottom bar ("Continue path" / "Book a session") on path and booking pages, 44px minimum tap targets, no horizontal scroll at 360px.
- **Real content.** No lorem ipsum. Realistic Bangladesh-context copy, course names, BDT prices (৳) with Bangladeshi grouping (`৳4,500`), tutor bios in plain language.
- **Consistency.** Header, footer, drawer, WhatsApp bubble and toasts look and behave identically on every page.
- **SEO and sharing.** Unique `<title>` and meta description per page, Open Graph tags, SVG favicon, and JSON-LD (`EducationalOrganization` + `Course`) that fits the business.
- **Accessibility.** WCAG AA contrast, semantic landmarks, `alt` text, `aria-label` on icon buttons, keyboard navigation, focus trap in drawers/modals, `Esc` closes overlays, `aria-live` for quiz feedback and streak messages, respect `prefers-reduced-motion`.
- **Performance.** No heavy libraries. Lazy-load images, set `width`/`height`, size CDN images through URL parameters.

## Dual theme: light and dark (required)
Every page ships with **both a light and a dark theme** of equal quality. Neither may look like an afterthought.
- The palette in the design direction defines this theme's **default** mood. Design the other theme as a true counterpart with the same identity (same ink/violet/lime accent hues, tuned for contrast). It must not be a simple colour inversion.
- Tailwind `darkMode: 'class'` on `<html>`. All colours come from CSS variables (`--bg`, `--surface`, `--surface-2`, `--text`, `--muted`, `--border`, `--primary`, `--accent`, `--streak`, `--shadow` …) defined for `:root` and `.dark`, and mapped into `tailwind.config` colours, so components never hardcode a theme colour.
- **Theme toggle** in the navbar and mobile menu (sun/moon icon with a smooth rotate/morph animation). First visit follows `prefers-color-scheme`; the choice is saved in `localStorage` (`ll.theme.v1`) and shared by all pages.
- **No flash:** a tiny inline script in `<head>` (before CSS paints) applies the saved/system theme class. Theme changes cross-fade colours in ~250ms (respect reduced motion).
- Check both themes for: AA contrast, the path spine, step cards, quiz answer states (correct / wrong / chosen), streak calendar cells, form fields, focus rings, toasts, drawer, WhatsApp bubble, footer and the logo (provide light and dark variants).
- Set `<meta name="theme-color">` for both schemes and update it on toggle. Print styles (`@media print`) always use the light theme (the booked-session slip must print cleanly).

## Tech rules (strict)
- Pure HTML, CSS, vanilla JavaScript. No frameworks, no build tools, no chart libraries.
- Tailwind CSS via CDN: `https://cdn.tailwindcss.com` (configure theme tokens with `tailwind.config`).
- Lucide icons via CDN, pinned: `https://unpkg.com/lucide@0.460.0/dist/umd/lucide.min.js`. Call `lucide.createIcons()` after every dynamic render.
- Google Fonts: **"Gabarito"** for headings, **"Inter"** for body, **"Space Mono"** for level codes, streak numbers and reference IDs.
- Opens by double-clicking `index.html`, no server needed (no `fetch` of local JSON; data lives in JS files).
- Fully responsive (test at 360px, 768px, 1024px, 1440px).

## Proven patterns to reuse (reference theme)
A reviewed theme in this kit already solves the shop mechanics well: `shopkhana/` in this repo (branch `main`: https://github.com/SyedAmirAli/templates/tree/main/shopkhana) (read `js/store.js`, `js/checkout.js` and the scripts at the bottom of `index.html` and `product.html`). **Learn the patterns, do not copy its look, copy or brand.**
- **One shared store module** — an IIFE exposing `window.Lingo = { progress, markLessonDone, resetProgress, streak, touchStreak, draft, saveDraft, bookings, addBooking, profile, saveProfile, toast, onChange }` — used by every page so the path, streak and booking stay in sync.
- **One shared scoring module** — `level.js` exposes `window.LingoLevel = { score(answers), band(score), recommend(band) }`. `placement.html` and the path page both use it; never duplicate the banding in page scripts.
- **Event delegation with data attributes** (`data-answer`, `data-lesson`, `data-slot`, `data-copy`, `data-open-drawer`) on `document`, so dynamically rendered steps work without re-binding.
- **Safe storage:** versioned keys (`ll.progress.v1`, `ll.streak.v1`, `ll.draft.v1`, `ll.profile.v1`), every `localStorage` read/write wrapped in `try/catch`, parsed data validated, unknown lesson IDs and stale dates dropped.
- **Escape every string** inserted with `innerHTML` through an `esc()` helper (names, notes, tutor names).
- **Forms:** 16px input text on mobile (prevents iOS zoom), correct `type`, `inputmode` and `autocomplete`, Bangladesh district `<select>`, inline errors in one error box that scrolls into view.
- **Overlays:** drawer/modal/menu share one scrim, lock body scroll only while an overlay is open, return focus to the trigger on close, `Esc` closes the top one.
- **Listing UX:** search with a removable query chip, live result count, filter reset, designed "nothing found" state, "Show more" pagination, sort select.
- **Detail UX:** breadcrumb, tabs, sticky summary card, related courses, "recently viewed" strip from `localStorage`.
- **Engagement:** trust marquee that pauses on hover, guarantee badges, testimonial slider, "load more" reviews, FAQ accordion.

## Images and video assets (important)
- When the design needs photos, **search the internet and use copyright-free assets loaded straight from their CDN**. Do not download them into the project.
- Allowed sources: **Unsplash** (`images.unsplash.com`), **Pexels** (`images.pexels.com`, `videos.pexels.com`), **Pixabay** (`cdn.pixabay.com`), **Mixkit** (free video). For avatars use Unsplash portraits or `i.pravatar.cc`.
- **Every asset must match its context.** Spoken-English course shows two adults talking across a table, IELTS prep shows a desk with notes and a timer, Korean/Japanese shows the relevant script on paper or a book, Bangla-for-expats shows a board with Bangla letters, tutors show a friendly portrait in daylight. Keep a bright, warm study mood (cream, ink, a little violet) across all photos.
- Open every URL once to confirm it loads and shows the right subject. Add size parameters (for example `?w=900&q=80&auto=format&fit=crop`) so pages load fast.
- No assets from Google Images, brand websites, watermarked stock, or anything needing attribution you cannot give. **No real brand logos** (no IELTS/British Council/Cambridge logos, no Duolingo-style mascots): show exam names as styled text only, and add "not affiliated with any exam board".
- Every `<img>` needs `alt` text, `loading="lazy"` (except the hero), and an `onerror` fallback to a local SVG in `assets/img/`. Videos need a `poster` and `muted autoplay loop playsinline`.
- List every asset in `assets/CREDITS.md` (URL, source, what it shows, licence).

## Design direction: "Study Path"
- Mood: a bright study desk with a hand-drawn route across it — paper cream, ink outlines, one violet marker and one lime highlighter. Optimistic and ordered, never childish.
- Palette (light): cream `#FBF7EE`, surface `#FFFFFF`, ink `#171A2B`, muted `#6A6E85`, hairline `#E5DFD0`, primary violet `#5B4BE0`, lime highlighter `#C9F26B`, warm coral `#F2795E` (wrong answers / caution).
- Palette (dark): base `#121327`, surface `#191B33`, surface-2 `#212341`, text `#EEF0FA`, muted `#9BA0BD`, border `#2C2F52`; violet becomes a lighter glow `#8A7BFF`, lime stays the streak/highlight colour.
- Type: Gabarito headlines (round, friendly), Inter body, Space Mono for `A2`, `14 DAYS`, `LL-261205-K7Q2`.
- Shape: 12–16px radius, thick 2px outlines on interactive cards, dashed lines for future lessons, solid lines for completed ones. One highlighter smear per section maximum.
- **Hero signature:** a large "path" that curves down the hero with 4 lesson nodes at different rotations; passing lessons fill the line and light the node. A floating card shows the visitor's streak and next lesson. Highlighter smear sits behind one key phrase only.
- **Step cards:** flat, 2px outlined, mono step number in a circle, hover slides 3px to the right and the outline thickens. Completed steps get a lime tick and a struck-through label.
- **Signature component:** the **lesson path spine** — a vertical dashed line with alternating left/right step cards, a progress fill that animates to the last completed lesson, and a "you are here" marker that follows the visitor through the page.

## Landing page sections (index.html)
1. Navbar: logo, links (Courses, Placement test, My path, Tutors, Pricing, About), **theme toggle**, **"My path"** ghost button and a violet **"Take the placement test"** button.
2. Path hero: headline with one highlighter smear, sub-line, two CTAs ("Find my level" → `placement.html`, "Browse courses" → `#courses`), plus the floating streak/next-lesson card on the path graphic.
3. Infinite trust marquee (free placement test, small batches, female tutors available, weekend batches, progress saved on your device) that pauses on hover.
4. **Placement teaser:** a 12-question test preview (shows question 1 of 12, the level band ladder A1→B2, time estimate ~4 minutes) with "Start the test" and "What the levels mean" disclosure.
5. **Languages strip:** English, Bangla, Arabic, Korean, Japanese, Hindi — text chips with script samples (no flags-only gimmicks), each filtering the course grid.
6. **Course grid:** 8–10 courses with image, level range, duration, batch type (online/on-campus), price, next batch date and "Details" → `course.html?id=`. Search, language filter, level filter, sort.
7. **Lesson path preview:** the spine with the first 5 steps of the recommended starter path and a "Continue my path" button → `path.html`.
8. **Streak & progress demo:** a small honest explainer — "your progress is stored in this browser, no account needed" — with a sample 14-day streak calendar, and a "reset my progress" link that is clearly visible.
9. **Tutors strip:** 4–6 tutor cards (name placeholder, languages, level focus, years, availability) and a "Book a session" CTA. No fake credentials or "certified" claims.
10. **Pricing table:** 3 plans (single session, 4-session pack, full course) with BDT prices, what is included, and a footnote that prices are indicative and confirmed on WhatsApp.
11. Reviews (4–6, name, course, stars) and FAQ accordion (test accuracy, no account, streak rules, missed class, refunds, online tools used).
12. **Big footer**.

## Data (data.js)
```js
languages: [{ id: "english", name: "English", sample: "Hello", script: "Latin" }]   // 6 items

courses:   [{ id, title, language, levels: ["A1","A2"], image, price, durationWeeks,
              classesPerWeek, batch: "online" | "oncampus" | "both",
              nextBatch: "2026-01-10", summary, outcomes: [], includes: [],
              lessons: [{ id, title, minutes, skill: "speaking"|"listening"|"reading"|"writing"|"grammar" }],
              faq: [{ q, a }] }]                                 // 8–10 courses, 8+ lessons each

questions: [{ id, prompt, options: [{ id, label, points }], skill, difficulty }]   // exactly 12

bands:     [{ id: "A1", label, min, max, blurb, pathStart }, ...]                  // 4 bands

tutors:    [{ id, name, initials, languages: [], focus: [], years, mode, slots: ["Sat 10:00", ...] }]  // 6 tutors

plans:     [{ id, name, price, sessions, validity, includes: [] }]                  // 3 plans

reviews:   [{ name, course, rating, text, date }]
faq:       [{ q, a }]
```
At least 8 courses with 8 lessons each, exactly 12 placement questions spread across 4 skills and 3 difficulty levels, 6 tutors with 6+ slots each, 3 plans and 8 FAQ entries. Prices are **indicative** and level labels are **this school's internal bands mapped to CEFR-style letters**, not an official exam result.

## Config (config.js): the owner edits only this
```js
const CONFIG = {
  brandName: "YOUR LINGO STUDIO",
  tagline: "Find your level. Keep your streak.",
  refPrefix: "LL",
  whatsappNumber: "8801XXXXXXXXX",   // international format, no + or spaces
  currency: "৳",
  school: { address: "Studio address, Dhanmondi, Dhaka", hours: "Sat–Thu 09:00–21:00", email: "hello@example.com" },
  bands: { passMark: 55, bandSize: 3 },        // 12 questions → 4 bands of 3
  booking: { sessionMinutes: 50, modes: ["Online (Google Meet)", "On-campus"], cancellationHours: 12, freeReschedule: 1 },
  fees: { trialSession: 0, singleSession: 900, pack4: 3200, fullCourseFrom: 6500 },
  streak: { graceHours: 36, resetOnMiss: true },
  storageKeys: { progress: "ll.progress.v1", streak: "ll.streak.v1", draft: "ll.draft.v1", profile: "ll.profile.v1", theme: "ll.theme.v1" }
};
```
Never hardcode these values elsewhere. Read them everywhere through `CONFIG`. Show the session length, mode, price and cancellation window **before** submit, and state that the slot is confirmed by the school on WhatsApp, not instantly reserved.

## Placement test (placement.html)
- 12 questions, one screen each: a progress bar (`Question 4 of 12`), the skill tag, the prompt, 4 answer cards, and a "Next" that only enables once an answer is chosen. Allow going back one question.
- No timer pressure; show an estimated time (~4 minutes) instead. Answers are stored in memory and in `ll.progress.v1` so a reload mid-test can offer "resume the test".
- Scoring via `LingoLevel.score()`: each option carries points; the total maps to a band (A1 / A2 / B1 / B2 style). Never show a raw percentage as an "official level".
- **Result screen:** band badge, what the band means in one sentence, 3 strengths and 2 focus areas derived from the per-skill points, a recommended course card and "Start this path" → `path.html?course=<id>`.
- Clearly label the result: "This is an internal placement guide, not an official CEFR or IELTS result." Offer "Retake" and "Book a free trial session".
- Edge cases: all correct, all wrong, resumed test, direct link with no answers → a designed "take the test first" state.

## Lesson path (path.html)
- If no placement result and no `?course=`, show a designed empty state with the placement CTA and 3 starter courses.
- Path spine: lesson steps in order with skill icon, title, minutes, state (done / current / locked). Locked steps show a lock and a tooltip "finish the previous lesson to unlock" — but keep the lock soft (the user can still open it) and say so.
- **Mark done:** a clear button per current step; saving writes to `ll.progress.v1` with a timestamp, updates the path fill, the ring on the hero card and the streak.
- **Streak logic (`touchStreak`):** a day counts once when a lesson is completed or a lesson is opened and marked done. Consecutive days build the streak; a gap longer than `CONFIG.streak.graceHours` resets it to 1. Show a 14-day strip (done / missed / today) and the best streak. Never invent server-side leaderboards.
- **Reset:** a visible "Reset my progress" button behind a confirm dialog, with clear copy that this deletes local data only.
- Progress is shared across pages through the store; every page that shows progress must read from the store, not recompute.
- Mobile: sticky bottom bar with "Continue lesson N" and the streak chip.

## Course page (course.html?id=...)
- Breadcrumb, title, language + level chips, image panel, mono spec strip (duration, classes per week, batch mode, next batch, price from).
- Outcomes list, "what's included", lesson list (grouped by week) with minutes and skill tags — each lesson links into the path.
- **Sticky booking card:** price from, next batch, trial session note, "Book a session" → `book.html?course=<id>`, "Take the placement test". Related courses and a designed "not found" state.

## Booking page (book.html)
- Step 1 — **Course & mode:** course select (pre-filled from the query string), mode (online / on-campus), level (pre-filled from the placement band if one exists).
- Step 2 — **Tutor & slot:** tutor cards filtered by the chosen language, then a slot grid (days × times) built from `data.js` slots. Booked-looking slots are a **simulated availability display** and must be labelled "shown availability is a demo snapshot — the school confirms the real slot".
- Step 3 — **Details:** name, phone (valid BD `01XXXXXXXXX`), email (optional), district + area, preferred start date, goal note ("IELTS in March", "speaking confidence"), gender preference for tutor (optional, respectful copy).
- Step 4 — **Review & send:** summary with course, tutor, slot, mode, session length, price (or "trial — free"), cancellation window and a required acknowledgement that the slot is confirmed manually.
- Validate everything, show one error box, and only then build the WhatsApp message. Save the draft as the visitor types; on reload offer a "resume draft?" chip.
- Never claim a slot is reserved, never imply payment has been taken and never promise a score improvement.

## WhatsApp handoff and bubble
- Every booking opens `https://wa.me/<CONFIG.whatsappNumber>?text=<encodeURIComponent(message)>` in a new tab. Nothing is sent until the customer presses send in WhatsApp. The school confirms slots and payment **manually**.
- Build the message with line breaks and emoji exactly in this format, skip empty optional fields, and include the reference ID:
  ```text
  🎓 SESSION BOOKING — Ref: LL-261205-K7Q2

  👤 Student: ... · 📞 ...
  📚 Course: Spoken English — A2 to B1
  🧭 Placement band: A2 (self-tested in browser)
  👩‍🏫 Tutor: ... · 💻 Mode: Online (Google Meet)
  🗓️ Slot: Sat 6 Dec, 10:00 · 50 min
  📍 Area: ...
  💰 Fee shown: ৳900 · Trial: No
  ✅ Understood: slot confirmed by the school on WhatsApp
  ```
- Every submission gets a **reference ID** (prefix + date + 4 random characters, e.g. `LL-261205-K7Q2`), shown on the success screen and at the top of the message, and kept in the local booking list. Keep the encoded message under ~1,800 characters.
- Success screen: animated tick, the reference ID with a **copy** button, "Open WhatsApp again", "Go to my path" and "Book another session".
- Next to the send button: a short line saying nothing is charged here, plus links to the refund and privacy tabs of `policy.html`.
- **Floating WhatsApp bubble** on every page: fixed bottom-right, official WhatsApp green, soft pulse ring, tooltip ("Not sure which level? Ask us") on hover and once after 4s on first visit. Opens `wa.me/<number>?text=Assalamu alaikum, I want to know about your language courses`. It must never overlap back-to-top, toasts or the mobile sticky bar.

## Big footer
Dark, rich, multi-column footer (it is a selling point of the theme):
- Brand column: logo, one-line about text, social icons (Facebook, Instagram, YouTube, TikTok, WhatsApp).
- Courses column: the 6 languages, IELTS prep, spoken English, kids' batch.
- Learn column: placement test, lesson path, streak rules, study tips placeholder, FAQ.
- Help column: book a session, pricing, refund policy, progress data, privacy, terms.
- Contact column: WhatsApp (click to chat), email and address placeholders, opening hours, "Get directions".
- A mini strip ("Try the 4-minute placement test") with a CTA and a note that progress stays on this device.
- Bottom bar: copyright with auto year, links to `policy.html` tabs, trust chips as styled text (no real logos, no exam-board affiliation), back-to-top button.

## policy.html and README.md
- `policy.html` with tabs: Privacy, Terms of service, Fees & refunds, Class & cancellation, Progress data (local storage), Placement test disclaimer. Plain, honest wording — a demo theme, not legal advice. The disclaimer tab must state the test is an internal guide, not an official CEFR/IELTS result, and that the site is not affiliated with any exam board.
- `README.md`: what the theme is, file map, how to change brand/colours/fonts, how to edit courses and lessons, how to edit placement questions and band cut-offs, how the streak and progress storage work (and how to reset), how slots and tutors work (demo availability), how WhatsApp works, image sources, and a short "sell this theme" checklist.

## Quality checklist (verify every item before finishing)
- [ ] All files inside `language-learning-app/`; works by opening `index.html`; no console errors.
- [ ] Placement test scores every answer path correctly, handles all-correct / all-wrong / resumed / missing data, and never claims an official CEFR or IELTS result.
- [ ] Path state (done / current / locked) matches storage, the spine fill animates to the right step, and lesson counts are consistent everywhere.
- [ ] Streak builds on consecutive days, resets after the grace window, survives a reload, and the reset button clears local data only.
- [ ] No page claims a reserved slot, guaranteed fluency, guaranteed score or verified tutor credentials.
- [ ] Booking validation, draft restore, fee display and the WhatsApp message all match this prompt.
- [ ] Both themes polished; toggle saved across pages; no flash; system preference respected.
- [ ] Images match context, load, have fallbacks and complete credits.
- [ ] Meta, Open Graph, JSON-LD, favicon, README and policy complete.
- [ ] Layout checked at 360px, 768px, 1024px, 1440px; no horizontal scroll; keyboard, `aria-live` and reduced motion respected.

## Output
Build in this order: `index.html` → `course.html` → `placement.html` → `path.html` → `book.html` → `policy.html` → `README.md`. Write files in full (no TODO placeholders). Finish with a short guide to editing courses, lessons, placement questions, band cut-offs, tutors, slots, fees and WhatsApp.
