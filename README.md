# BCS Ogrojatra (বিসিএস অগ্রযাত্রা)

> **প্রস্তুতি থেকে ক্যাডার** — Responsive web app and Android APK (Capacitor) from one React + TypeScript + Tailwind CSS + Supabase codebase.

## Highlights
- **Glassmorphism Design System (WCAG AA)** — `#F7EEE5` cream (light) / `#1E1216` dark canvas with static `#DDAEAD` / `#A65F70` ambient glows, `GlassCard` (`glass`, `reading` 95% no-blur, `compact` no-blur, `tinted`), `GlassButton` (glossy `#713B4B@92%` primary pill & clear glass secondary pill), solid fallbacks where `backdrop-filter` is unsupported, and `prefers-reduced-transparency` support.
- **Bangla (default) + English Toggle** — Offline-bundled `Hind Siliguri` & `Inter` fonts (`400–700`).
- **Database-Driven Exam Structure** — Preliminary (`200` MCQ, `2` hrs, `−0.50` negative mark across 10 subjects), Written (`900` marks), and Viva (`100` marks) stored in Supabase & editable in Admin (never hardcoded).
- **All 12 Features Implemented**
  1. Guideline (eligibility, application, cadre list & choice guide, roadmaps, 3/6/12-month plans, official booklist, time management)
  2. Syllabus (`subject > topic > subtopic` tree with live completion checkboxes synced to Dashboard)
  3. Study Material (reading-surface notes, local PDF viewer, video links, bookmarks, click-to-highlight paragraphs)
  4. Question Bank (filters, previous-year template, practice MCQs with explanations, bookmarks, source & date)
  5. Timed Model Tests (full & subject-wise, DB-driven negative marking, question palette, auto-submit, weak-topic detection, leaderboard)
  6. Written Practice (prompts, answer upload, model answers, interactive self-check rubric)
  7. Viva Voce (common & cadre-wise questions, persistent mock interview checklist)
  8. Current Affairs (daily/monthly briefings, official links, quick quiz)
  9. Study Tools (daily routine planner, flashcards with confidence ratings, vocabulary builder, streaks & reminders)
  10. Dashboard (live KPIs, editable exam countdown, exam structure, score trend chart, daily tasks CRUD, subject progress, quick pills)
  11. Notices (searchable PSC circulars with official `bpsc.gov.bd` links)
  12. Admin Panel (editable exam structure, CRUD questions/notices, **CSV bulk import** with Zod validation & downloadable template)
- **Offline Mode & Sync** — IndexedDB cached study packs + mutation outbox (`src/data/offline/indexedDb.ts`) + production Service Worker (`public/sw.js`).
- **Android APK Ready** — Capacitor configured in [capacitor.config.ts](capacitor.config.ts); step-by-step build instructions in [docs/ANDROID_APK_GUIDE.md](docs/ANDROID_APK_GUIDE.md).

## Content Integrity Rules
- Zero pirated books (only official/public resources such as NCTB, `bdlaws.minlaw.gov.bd`, and `bpsc.gov.bd`).
- Zero invented real BCS exam dates, circular numbers, or fake past-year papers — all sample items are explicitly marked with **`নমুনা তথ্য / Sample Data`** badges, sources, and last-updated dates.

## Quick Start

```bash
npm install
npm run dev
```

### Scripts
- `npm run dev` — Start Vite dev server
- `npm run typecheck` — Strict TypeScript check (`tsc --noEmit`)
- `npm test` — Run Vitest unit & WCAG contrast tests
- `npm run build` — Typecheck + build production bundle to `dist/`
- `npm run cap:sync` — Build web bundle & sync into Capacitor Android project
- `npm run cap:android` — Open the Android project in Android Studio

## Supabase Setup
Apply migrations in order:
1. `supabase/migrations/20261229000001_phase1_core_schema.sql`
2. `supabase/migrations/20261229000002_phases2_4_full_schema.sql`
3. `supabase/seed.sql`

Configure `.env` (from `.env.example`) with your public `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. When unconfigured, the app runs seamlessly in **Demo Preview Mode** with clearly labeled local sample data.
