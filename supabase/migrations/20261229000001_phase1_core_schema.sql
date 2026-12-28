-- ============================================================================
-- BCS Ogrojatra (বিসিএস অগ্রযাত্রা) — Phase 1 Core Schema
-- 3NF normalized schema with strict RLS, FK integrity, indexes, and least privilege.
-- Security rules followed:
--   - Authorization roles live in public.profiles.role (never user_metadata).
--   - SECURITY DEFINER helpers live in private schema (not exposed via Data API).
--   - No deprecated auth.role(); policies explicitly specify TO authenticated / TO anon.
--   - auth.uid() wrapped in (select auth.uid()) for planner initPlan caching.
--   - UPDATE policies define both USING and WITH CHECK, plus column-level GRANTs.
-- ============================================================================

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Enum / check domain helpers via CHECK constraints (easy to evolve safely)
-- ---------------------------------------------------------------------------

-- 1. Profiles (1:1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 120),
  role text not null default 'learner' check (role in ('learner', 'editor', 'admin')),
  preferred_language text not null default 'bn' check (preferred_language in ('bn', 'en')),
  target_bcs_label text not null default '' check (char_length(target_bcs_label) <= 60),
  target_exam_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_role on public.profiles (role);

-- Private helper: safely check whether the caller has admin role
create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = (select auth.uid())
      and p.role = 'admin'
  );
$$;

revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to authenticated;

-- Private trigger helper: keep updated_at current
create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- Private trigger helper: auto-provision profile row on auth.users signup
-- Never trusts user_metadata for role; role is always initialized to 'learner'.
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, preferred_language, target_bcs_label)
  values (
    new.id,
    left(coalesce(new.raw_user_meta_data ->> 'full_name', ''), 120),
    case
      when new.raw_user_meta_data ->> 'preferred_language' in ('bn', 'en')
        then new.raw_user_meta_data ->> 'preferred_language'
      else 'bn'
    end,
    left(coalesce(new.raw_user_meta_data ->> 'target_bcs_label', ''), 60)
  )
  on conflict (id) do nothing;

  insert into public.user_streaks (user_id, current_streak, longest_streak)
  values (new.id, 0, 0)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

revoke all on function private.handle_new_user() from public, anon, authenticated;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function private.set_updated_at();

-- 2. Exam Stages (DB-driven, editable by admin — NEVER hardcoded in UI)
create table if not exists public.exam_stages (
  id text primary key check (id ~ '^[a-z0-9_]+$'),
  name_bn text not null check (char_length(name_bn) between 1 and 120),
  name_en text not null check (char_length(name_en) between 1 and 120),
  description_bn text not null default '',
  description_en text not null default '',
  total_marks numeric(6, 2) not null check (total_marks > 0),
  total_questions integer check (total_questions is null or total_questions > 0),
  duration_minutes integer check (duration_minutes is null or duration_minutes > 0),
  negative_mark_per_wrong numeric(4, 2) not null default 0 check (negative_mark_per_wrong >= 0),
  sort_order integer not null default 0,
  is_active boolean not null default true,
  source_label text not null default 'BPSC Official Framework (verify against latest circular)',
  source_url text check (source_url is null or source_url ~ '^https?://'),
  is_sample boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_exam_stages_sort on public.exam_stages (sort_order) where is_active = true;

drop trigger if exists trg_exam_stages_updated_at on public.exam_stages;
create trigger trg_exam_stages_updated_at
  before update on public.exam_stages
  for each row execute function private.set_updated_at();

-- 3. Exam Subjects (DB-driven marks & question allocations per stage)
create table if not exists public.exam_subjects (
  id uuid primary key default gen_random_uuid(),
  stage_id text not null references public.exam_stages (id) on delete cascade,
  code text not null check (code ~ '^[a-z0-9_]+$'),
  name_bn text not null check (char_length(name_bn) between 1 and 120),
  name_en text not null check (char_length(name_en) between 1 and 120),
  marks numeric(6, 2) not null check (marks > 0),
  question_count integer check (question_count is null or question_count > 0),
  sort_order integer not null default 0,
  is_active boolean not null default true,
  source_label text not null default 'BPSC Syllabus Structure (verify against latest circular)',
  source_url text check (source_url is null or source_url ~ '^https?://'),
  is_sample boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (stage_id, code)
);

create index if not exists idx_exam_subjects_stage_sort on public.exam_subjects (stage_id, sort_order) where is_active = true;

drop trigger if exists trg_exam_subjects_updated_at on public.exam_subjects;
create trigger trg_exam_subjects_updated_at
  before update on public.exam_subjects
  for each row execute function private.set_updated_at();

-- 4. User Subject Progress (per-user completion tracking)
create table if not exists public.user_subject_progress (
  user_id uuid not null references auth.users (id) on delete cascade,
  subject_id uuid not null references public.exam_subjects (id) on delete cascade,
  completed_topics integer not null default 0 check (completed_topics >= 0),
  total_topics integer not null default 0 check (total_topics >= 0),
  accuracy_pct numeric(5, 2) check (accuracy_pct is null or (accuracy_pct >= 0 and accuracy_pct <= 100)),
  updated_at timestamptz not null default now(),
  primary key (user_id, subject_id),
  check (completed_topics <= total_topics)
);

create index if not exists idx_user_subject_progress_subject on public.user_subject_progress (subject_id);

drop trigger if exists trg_user_subject_progress_updated_at on public.user_subject_progress;
create trigger trg_user_subject_progress_updated_at
  before update on public.user_subject_progress
  for each row execute function private.set_updated_at();

-- 5. Daily Tasks
create table if not exists public.daily_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  subject_id uuid references public.exam_subjects (id) on delete set null,
  title text not null check (char_length(title) between 1 and 180),
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high')),
  due_date date not null default current_date,
  is_completed boolean not null default false,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((is_completed = false and completed_at is null) or is_completed = true)
);

create index if not exists idx_daily_tasks_user_due on public.daily_tasks (user_id, due_date, is_completed);
create index if not exists idx_daily_tasks_subject on public.daily_tasks (subject_id) where subject_id is not null;

drop trigger if exists trg_daily_tasks_updated_at on public.daily_tasks;
create trigger trg_daily_tasks_updated_at
  before update on public.daily_tasks
  for each row execute function private.set_updated_at();

-- 6. Test Attempts (score trend & analytics)
create table if not exists public.test_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  stage_id text not null references public.exam_stages (id) on delete restrict,
  subject_id uuid references public.exam_subjects (id) on delete set null,
  title_bn text not null check (char_length(title_bn) between 1 and 160),
  title_en text not null check (char_length(title_en) between 1 and 160),
  total_questions integer not null check (total_questions > 0),
  correct_count integer not null check (correct_count >= 0),
  wrong_count integer not null check (wrong_count >= 0),
  skipped_count integer not null check (skipped_count >= 0),
  score numeric(6, 2) not null,
  max_score numeric(6, 2) not null check (max_score > 0),
  duration_seconds integer not null check (duration_seconds >= 0),
  taken_at timestamptz not null default now(),
  is_sample boolean not null default false,
  check (correct_count + wrong_count + skipped_count = total_questions),
  check (score <= max_score)
);

create index if not exists idx_test_attempts_user_taken on public.test_attempts (user_id, taken_at desc);
create index if not exists idx_test_attempts_stage on public.test_attempts (stage_id);
create index if not exists idx_test_attempts_subject on public.test_attempts (subject_id) where subject_id is not null;

-- 7. User Streaks
create table if not exists public.user_streaks (
  user_id uuid primary key references auth.users (id) on delete cascade,
  current_streak integer not null default 0 check (current_streak >= 0),
  longest_streak integer not null default 0 check (longest_streak >= 0 and longest_streak >= current_streak),
  last_study_date date,
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_user_streaks_updated_at on public.user_streaks;
create trigger trg_user_streaks_updated_at
  before update on public.user_streaks
  for each row execute function private.set_updated_at();

-- 8. Notices (PSC circulars, exam dates, results with official source links)
create table if not exists public.notices (
  id uuid primary key default gen_random_uuid(),
  title_bn text not null check (char_length(title_bn) between 1 and 200),
  title_en text not null check (char_length(title_en) between 1 and 200),
  summary_bn text not null default '',
  summary_en text not null default '',
  category text not null default 'circular' check (category in ('circular', 'exam_date', 'result', 'announcement')),
  source_label text not null default 'Bangladesh Public Service Commission (BPSC)',
  source_url text not null check (source_url ~ '^https?://'),
  published_at timestamptz,
  is_sample boolean not null default false,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_notices_published on public.notices (is_published, published_at desc) where is_published = true;

drop trigger if exists trg_notices_updated_at on public.notices;
create trigger trg_notices_updated_at
  before update on public.notices
  for each row execute function private.set_updated_at();

-- Trigger on auth.users (must run after user_streaks exists)
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- ============================================================================
-- Enable Row Level Security on EVERY table in public schema
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.exam_stages enable row level security;
alter table public.exam_subjects enable row level security;
alter table public.user_subject_progress enable row level security;
alter table public.daily_tasks enable row level security;
alter table public.test_attempts enable row level security;
alter table public.user_streaks enable row level security;
alter table public.notices enable row level security;

-- Explicit least-privilege table grants
revoke all on table public.profiles from anon, authenticated;
revoke all on table public.exam_stages from anon, authenticated;
revoke all on table public.exam_subjects from anon, authenticated;
revoke all on table public.user_subject_progress from anon, authenticated;
revoke all on table public.daily_tasks from anon, authenticated;
revoke all on table public.test_attempts from anon, authenticated;
revoke all on table public.user_streaks from anon, authenticated;
revoke all on table public.notices from anon, authenticated;

-- Public catalog tables: readable by anon & authenticated; writable only by admins
grant select on table public.exam_stages to anon, authenticated;
grant insert, update, delete on table public.exam_stages to authenticated;

grant select on table public.exam_subjects to anon, authenticated;
grant insert, update, delete on table public.exam_subjects to authenticated;

grant select on table public.notices to anon, authenticated;
grant insert, update, delete on table public.notices to authenticated;

-- Profiles: user can read own profile and update ONLY safe non-role columns
grant select on table public.profiles to authenticated;
grant update (full_name, preferred_language, target_bcs_label, target_exam_date, updated_at) on table public.profiles to authenticated;

-- User-owned tables
grant select, insert, update, delete on table public.user_subject_progress to authenticated;
grant select, insert, update, delete on table public.daily_tasks to authenticated;
grant select, insert, update, delete on table public.test_attempts to authenticated;
grant select, insert, update on table public.user_streaks to authenticated;

-- ============================================================================
-- RLS Policies
-- ============================================================================

-- profiles
create policy "profiles_select_own" on public.profiles
  for select to authenticated
  using ((select auth.uid()) = id);

create policy "profiles_update_own" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check (
    (select auth.uid()) = id
    and role = (select p.role from public.profiles p where p.id = (select auth.uid()))
  );

-- exam_stages
create policy "exam_stages_select_active" on public.exam_stages
  for select to anon, authenticated
  using (is_active = true);

create policy "exam_stages_admin_all" on public.exam_stages
  for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- exam_subjects
create policy "exam_subjects_select_active" on public.exam_subjects
  for select to anon, authenticated
  using (is_active = true);

create policy "exam_subjects_admin_all" on public.exam_subjects
  for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- notices
create policy "notices_select_published" on public.notices
  for select to anon, authenticated
  using (is_published = true);

create policy "notices_admin_all" on public.notices
  for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- user_subject_progress
create policy "subject_progress_select_own" on public.user_subject_progress
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "subject_progress_insert_own" on public.user_subject_progress
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "subject_progress_update_own" on public.user_subject_progress
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "subject_progress_delete_own" on public.user_subject_progress
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- daily_tasks
create policy "daily_tasks_select_own" on public.daily_tasks
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "daily_tasks_insert_own" on public.daily_tasks
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "daily_tasks_update_own" on public.daily_tasks
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "daily_tasks_delete_own" on public.daily_tasks
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- test_attempts
create policy "test_attempts_select_own" on public.test_attempts
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "test_attempts_insert_own" on public.test_attempts
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "test_attempts_update_own" on public.test_attempts
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "test_attempts_delete_own" on public.test_attempts
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- user_streaks
create policy "user_streaks_select_own" on public.user_streaks
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "user_streaks_insert_own" on public.user_streaks
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "user_streaks_update_own" on public.user_streaks
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
