# BCS Ogrojatra (বিসিএস অগ্রযাত্রা)

> **প্রস্তুতি থেকে ক্যাডার** — Production responsive web app and Capacitor 9 Android APK from one React 19 + TypeScript + Tailwind v4 + Supabase codebase.

Live App: **https://bcs-ogrojatra.vercel.app**

## Highlights
- **Glassmorphism Design System (WCAG AA)** — `#F7EEE5` cream (light) / `#1E1216` dark canvas with static `#DDAEAD` / `#A65F70` glows, `GlassCard` (`glass`, `reading` 95% no-blur, `compact` no-blur, `tinted`), `GlassButton` (glossy `#713B4B@92%` primary pill & clear glass secondary pill), solid fallbacks, and `prefers-reduced-transparency` support.
- **Bangla (default) + English Toggle** — Self-hosted offline **Kalpurush v0.258** (SIL OFL 1.1) for Bangla paired with **Inter** (`400–700`) for English and math.
- **Database-Driven Exam Structure** — Preliminary (`200` MCQ, `2` hrs, `−0.50` wrong across 10 subjects), Written (`900` marks, 6 papers), and Viva (`100` marks) stored in Supabase & editable by Admin.
- **Complete 12-Feature Preparation Platform**
  1. Guideline & interactive 8-milestone checklist synced with daily study pace & cloud state
  2. Syllabus (`subject > topic > subtopic`, 49 subtopics) with completion tracking
  3. Study Material (36 master chapters, local PDF reader, bookmarks, click-to-highlight)
  4. Downloadable In-App **PDF Library (27 booklets, 13.39 MB)** + 17 official portals
  5. Question Bank (**324 MCQs**, incl. **139 verified PYQs across 25th–46th BCS**, 21 batches)
  6. Timed Model Tests (proportional **BCS Blueprint**, **batch-wise PYQ tests**, full/subject/saved/error-log modes, `−0.50` negative marking, readiness badge, live leaderboard)
  7. Written Practice (18 prompts across 900 marks, private file uploads, model answers, rubrics)
  8. Viva Voce (16 cadre-wise & common questions + persistent checklist)
  9. Current Affairs (8 verified 2025–2026 briefings + 6 quiz MCQs + **automated twice-daily live RSS feed** via GitHub Actions)
  10. Study Tools (Pomodoro focus timer w/ 4-session daily goal, daily routine, 100 flashcards, 85 vocab entries, streaks & live browser notifications)
  11. Dashboard (countdown, daily study pace, KPIs, score trend chart, daily tasks CRUD, subject progress)
  12. Admin Panel & Automation (editable exam structure, CRUD questions/notices, Zod-validated CSV bulk import up to 500 rows/file, CI & Android APK workflows)
- **Cross-Device Sync & Offline Mode** — Owner-only Supabase `user_study_state` cloud sync (1.5s debounce + `Sync Now`), JSON backup export/restore (`<= 2 MB`), IndexedDB study packs, and Service Worker (`bcs-ogrojatra-v5`).
- **Android APK Ready** — Capacitor 9 (`android/`) with automated GitHub Actions build ([`.github/workflows/android-apk.yml`](.github/workflows/android-apk.yml)); see [ANDROID_APK_GUIDE.md](ANDROID_APK_GUIDE.md).

## Content & Security Integrity
- Zero pirated books (only original notes, official public portals like `bpsc.gov.bd`, `nctb.gov.bd`, `bdlaws.minlaw.gov.bd`).
- Zero fabricated questions, exam dates, or circulars; every past-year batch tracks verified count transparently (`x/200` or `x/100`).
- Zero `service_role` keys or secrets in git; strict CSP/HSTS/XFO headers in [vercel.json](vercel.json); `android:allowBackup="false"` and `usesCleartextTraffic="false"`; 0 `npm audit` vulnerabilities.

## Quick Start

```bash
npm install
npm run dev
```

### Scripts
- `npm run dev` — Start Vite dev server
- `npm run typecheck` — Strict TypeScript check (`tsc --noEmit`)
- `npm test` — Run Vitest suite (`9` files, `58` tests)
- `npm run build` — Typecheck + production build to `dist/`
- `npm run auto-feed` — Refresh `public/data/auto-feed.json` from live RSS feeds
- `npm run cap:sync` — Build web bundle & sync into Capacitor Android project
- `npm run cap:android` — Open the Android project in Android Studio

## Supabase Migrations (run in order)
1. `supabase/migrations/20261229000001_phase1_core_schema.sql`
2. `supabase/migrations/20261229000002_phases2_4_full_schema.sql`
3. `supabase/migrations/20261229000003_security_hardening.sql`
4. `supabase/migrations/20261229000004_user_study_state.sql`
5. `supabase/seed.sql`

Configure `.env` (from `.env.example`) with your public `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` (never `service_role`).
