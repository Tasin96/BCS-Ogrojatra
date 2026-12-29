-- ============================================================================
-- BCS Ogrojatra (বিসিএস অগ্রযাত্রা) — Phases 2–4 Complete Schema
-- Adds Syllabus tree, Study Notes & Annotations, Question Bank, Written Practice,
-- Viva Voce, Current Affairs, Tools (Routine, Flashcards, Vocabulary),
-- Offline Sync Idempotency log, and Storage policies.
-- ============================================================================

-- 1. Syllabus Tree (subject > topic > subtopic)
create table if not exists public.syllabus_nodes (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.exam_subjects (id) on delete cascade,
  parent_id uuid references public.syllabus_nodes (id) on delete cascade,
  level text not null check (level in ('topic', 'subtopic')),
  title_bn text not null check (char_length(title_bn) between 1 and 200),
  title_en text not null check (char_length(title_en) between 1 and 200),
  sort_order integer not null default 0,
  source_label text not null default 'নির্ধারিত সিলেবাস কাঠামো (নমুনা)',
  source_url text check (source_url is null or source_url ~ '^https?://'),
  is_sample boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_syllabus_nodes_subject on public.syllabus_nodes (subject_id, sort_order);
create index if not exists idx_syllabus_nodes_parent on public.syllabus_nodes (parent_id) where parent_id is not null;

drop trigger if exists trg_syllabus_nodes_updated_at on public.syllabus_nodes;
create trigger trg_syllabus_nodes_updated_at before update on public.syllabus_nodes
  for each row execute function private.set_updated_at();

create table if not exists public.user_syllabus_progress (
  user_id uuid not null references auth.users (id) on delete cascade,
  node_id uuid not null references public.syllabus_nodes (id) on delete cascade,
  is_completed boolean not null default true,
  completed_at timestamptz default now(),
  primary key (user_id, node_id)
);

create index if not exists idx_user_syllabus_progress_node on public.user_syllabus_progress (node_id);

-- 2. Study Materials (notes, PDF refs, video links)
create table if not exists public.study_notes (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.exam_subjects (id) on delete cascade,
  topic_node_id uuid references public.syllabus_nodes (id) on delete set null,
  title_bn text not null check (char_length(title_bn) between 1 and 200),
  title_en text not null check (char_length(title_en) between 1 and 200),
  summary_bn text not null default '',
  summary_en text not null default '',
  body_bn text not null default '',
  body_en text not null default '',
  pdf_url text check (pdf_url is null or pdf_url ~ '^https?://'),
  video_url text check (video_url is null or video_url ~ '^https?://'),
  source_label text not null default 'মৌলিক / নমুনা পাঠ উপকরণ',
  source_url text check (source_url is null or source_url ~ '^https?://'),
  is_sample boolean not null default false,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_study_notes_subject on public.study_notes (subject_id) where is_published = true;
create index if not exists idx_study_notes_topic on public.study_notes (topic_node_id) where topic_node_id is not null;

drop trigger if exists trg_study_notes_updated_at on public.study_notes;
create trigger trg_study_notes_updated_at before update on public.study_notes
  for each row execute function private.set_updated_at();

create table if not exists public.user_note_annotations (
  user_id uuid not null references auth.users (id) on delete cascade,
  note_id uuid not null references public.study_notes (id) on delete cascade,
  is_bookmarked boolean not null default false,
  highlights_json jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, note_id)
);

-- 3. Question Bank (MCQ with options, answer, explanation, source)
create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.exam_subjects (id) on delete cascade,
  topic_node_id uuid references public.syllabus_nodes (id) on delete set null,
  question_type text not null default 'practice' check (question_type in ('previous_year', 'practice', 'current_affairs')),
  exam_year_label text not null default '' check (char_length(exam_year_label) <= 40),
  difficulty text not null default 'medium' check (difficulty in ('easy', 'medium', 'hard')),
  prompt_bn text not null check (char_length(prompt_bn) between 1 and 1000),
  prompt_en text not null default '',
  options_json jsonb not null,
  correct_option_index smallint not null check (correct_option_index between 0 and 3),
  explanation_bn text not null default '',
  explanation_en text not null default '',
  source_label text not null default 'নমুনা প্রশ্ন (যাচাইকৃত নয়)',
  source_url text check (source_url is null or source_url ~ '^https?://'),
  is_sample boolean not null default false,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_questions_subject_type on public.questions (subject_id, question_type) where is_published = true;
create index if not exists idx_questions_topic on public.questions (topic_node_id) where topic_node_id is not null;

drop trigger if exists trg_questions_updated_at on public.questions;
create trigger trg_questions_updated_at before update on public.questions
  for each row execute function private.set_updated_at();

create table if not exists public.user_question_bookmarks (
  user_id uuid not null references auth.users (id) on delete cascade,
  question_id uuid not null references public.questions (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, question_id)
);

-- 4. Written Practice (prompts, model answers, rubric, user submissions)
create table if not exists public.written_prompts (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid references public.exam_subjects (id) on delete set null,
  category_bn text not null,
  category_en text not null,
  prompt_bn text not null,
  prompt_en text not null default '',
  marks numeric(5, 2) not null check (marks > 0),
  model_answer_bn text not null default '',
  model_answer_en text not null default '',
  rubric_json jsonb not null default '[]'::jsonb,
  source_label text not null default 'নমুনা লিখিত প্রশ্ন',
  is_sample boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_written_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  prompt_id uuid not null references public.written_prompts (id) on delete cascade,
  answer_text text not null default '',
  attachment_path text,
  checked_rubric_ids jsonb not null default '[]'::jsonb,
  self_score numeric(5, 2) not null default 0 check (self_score >= 0),
  updated_at timestamptz not null default now(),
  unique (user_id, prompt_id)
);

-- 5. Viva Voce questions & checklist
create table if not exists public.viva_questions (
  id uuid primary key default gen_random_uuid(),
  cadre_code text not null default 'common',
  cadre_bn text not null,
  cadre_en text not null,
  question_bn text not null,
  question_en text not null default '',
  guidance_bn text not null default '',
  guidance_en text not null default '',
  source_label text not null default 'নমুনা ভাইভা প্রশ্ন',
  is_sample boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.user_viva_checklist (
  user_id uuid not null references auth.users (id) on delete cascade,
  item_key text not null check (char_length(item_key) between 1 and 80),
  is_checked boolean not null default true,
  updated_at timestamptz not null default now(),
  primary key (user_id, item_key)
);

-- 6. Current Affairs
create table if not exists public.current_affairs (
  id uuid primary key default gen_random_uuid(),
  period_type text not null check (period_type in ('daily', 'monthly')),
  period_label text not null,
  category text not null check (category in ('bangladesh', 'international', 'economy', 'science_tech', 'sports')),
  title_bn text not null,
  title_en text not null,
  summary_bn text not null default '',
  summary_en text not null default '',
  source_label text not null default 'অফিশিয়াল সূত্র সংযুক্ত করুন',
  source_url text check (source_url is null or source_url ~ '^https?://'),
  is_sample boolean not null default true,
  published_at timestamptz,
  updated_at timestamptz not null default now()
);

-- 7. Tools: Daily Routine, Flashcards, Vocabulary
create table if not exists public.routine_blocks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  start_time text not null check (start_time ~ '^\d{2}:\d{2}$'),
  end_time text not null check (end_time ~ '^\d{2}:\d{2}$'),
  label text not null check (char_length(label) between 1 and 120),
  subject_id uuid references public.exam_subjects (id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_routine_blocks_user on public.routine_blocks (user_id, start_time);

create table if not exists public.flashcards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  subject_id uuid references public.exam_subjects (id) on delete set null,
  front text not null check (char_length(front) between 1 and 400),
  back text not null check (char_length(back) between 1 and 800),
  confidence text not null default 'new' check (confidence in ('new', 'again', 'good', 'easy')),
  review_count integer not null default 0 check (review_count >= 0),
  next_review_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists idx_flashcards_user_review on public.flashcards (user_id, next_review_at);

create table if not exists public.vocabulary_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  language text not null check (language in ('bn', 'en')),
  word text not null check (char_length(word) between 1 and 120),
  meaning text not null check (char_length(meaning) between 1 and 300),
  synonym text not null default '',
  example text not null default '',
  is_bookmarked boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_vocabulary_user on public.vocabulary_items (user_id, language);

-- 8. Offline Sync Idempotency Log
create table if not exists public.sync_idempotency_log (
  idempotency_key text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  entity_type text not null,
  processed_at timestamptz not null default now()
);

create index if not exists idx_written_prompts_subject on public.written_prompts (subject_id) where subject_id is not null;
create index if not exists idx_user_written_submissions_prompt on public.user_written_submissions (prompt_id);
create index if not exists idx_routine_blocks_subject on public.routine_blocks (subject_id) where subject_id is not null;
create index if not exists idx_flashcards_subject on public.flashcards (subject_id) where subject_id is not null;
create index if not exists idx_sync_idempotency_user on public.sync_idempotency_log (user_id);

drop trigger if exists trg_user_note_annotations_updated_at on public.user_note_annotations;
create trigger trg_user_note_annotations_updated_at before update on public.user_note_annotations
  for each row execute function private.set_updated_at();

drop trigger if exists trg_user_written_submissions_updated_at on public.user_written_submissions;
create trigger trg_user_written_submissions_updated_at before update on public.user_written_submissions
  for each row execute function private.set_updated_at();

drop trigger if exists trg_viva_questions_updated_at on public.viva_questions;
create trigger trg_viva_questions_updated_at before update on public.viva_questions
  for each row execute function private.set_updated_at();

drop trigger if exists trg_user_viva_checklist_updated_at on public.user_viva_checklist;
create trigger trg_user_viva_checklist_updated_at before update on public.user_viva_checklist
  for each row execute function private.set_updated_at();

drop trigger if exists trg_current_affairs_updated_at on public.current_affairs;
create trigger trg_current_affairs_updated_at before update on public.current_affairs
  for each row execute function private.set_updated_at();

-- 9. Privacy-safe Leaderboard Projection (zero PII/email; readable by authenticated users)
create table if not exists public.leaderboard_entries (
  user_id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default 'Candidate' check (char_length(display_name) between 1 and 120),
  attempts_count integer not null default 0 check (attempts_count >= 0),
  avg_pct numeric(5, 2) not null default 0,
  best_pct numeric(5, 2) not null default 0,
  updated_at timestamptz not null default now()
);

create index if not exists idx_leaderboard_avg_pct on public.leaderboard_entries (avg_pct desc);

create or replace function private.refresh_leaderboard_entry()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_user_id uuid := coalesce(new.user_id, old.user_id);
  v_display_name text;
  v_count integer;
  v_avg numeric(5, 2);
  v_best numeric(5, 2);
begin
  select coalesce(nullif(p.full_name, ''), 'Candidate')
    into v_display_name
    from public.profiles p
    where p.id = target_user_id;

  select
    count(*)::integer,
    coalesce(round(avg((t.score / nullif(t.max_score, 0)) * 100), 2), 0),
    coalesce(round(max((t.score / nullif(t.max_score, 0)) * 100), 2), 0)
    into v_count, v_avg, v_best
    from public.test_attempts t
    where t.user_id = target_user_id and t.is_sample = false;

  if v_count = 0 then
    delete from public.leaderboard_entries where user_id = target_user_id;
  else
    insert into public.leaderboard_entries (user_id, display_name, attempts_count, avg_pct, best_pct, updated_at)
    values (target_user_id, coalesce(v_display_name, 'Candidate'), v_count, v_avg, v_best, now())
    on conflict (user_id) do update set
      display_name = excluded.display_name,
      attempts_count = excluded.attempts_count,
      avg_pct = excluded.avg_pct,
      best_pct = excluded.best_pct,
      updated_at = now();
  end if;
  return null;
end;
$$;

revoke all on function private.refresh_leaderboard_entry() from public, anon, authenticated;

drop trigger if exists trg_test_attempts_leaderboard on public.test_attempts;
create trigger trg_test_attempts_leaderboard
  after insert or update or delete on public.test_attempts
  for each row execute function private.refresh_leaderboard_entry();

-- ============================================================================
-- Enable RLS + Least-Privilege Grants
-- ============================================================================
alter table public.syllabus_nodes enable row level security;
alter table public.user_syllabus_progress enable row level security;
alter table public.study_notes enable row level security;
alter table public.user_note_annotations enable row level security;
alter table public.questions enable row level security;
alter table public.user_question_bookmarks enable row level security;
alter table public.written_prompts enable row level security;
alter table public.user_written_submissions enable row level security;
alter table public.viva_questions enable row level security;
alter table public.user_viva_checklist enable row level security;
alter table public.current_affairs enable row level security;
alter table public.routine_blocks enable row level security;
alter table public.flashcards enable row level security;
alter table public.vocabulary_items enable row level security;
alter table public.sync_idempotency_log enable row level security;
alter table public.leaderboard_entries enable row level security;

-- Public readable catalog tables (admin-writable)
grant select on table public.syllabus_nodes, public.study_notes, public.questions, public.written_prompts, public.viva_questions, public.current_affairs to anon, authenticated;
grant insert, update, delete on table public.syllabus_nodes, public.study_notes, public.questions, public.written_prompts, public.viva_questions, public.current_affairs to authenticated;

-- User-owned tables
grant select, insert, update, delete on table
  public.user_syllabus_progress,
  public.user_note_annotations,
  public.user_question_bookmarks,
  public.user_written_submissions,
  public.user_viva_checklist,
  public.routine_blocks,
  public.flashcards,
  public.vocabulary_items
to authenticated;

grant select, insert on table public.sync_idempotency_log to authenticated;
grant select on table public.leaderboard_entries to authenticated;

create policy "leaderboard_select_authenticated" on public.leaderboard_entries
  for select to authenticated using (true);

-- Catalog RLS policies
do $$
declare
  tbl text;
begin
  foreach tbl in array array['syllabus_nodes','study_notes','questions','written_prompts','viva_questions','current_affairs']
  loop
    execute format('create policy %I on public.%I for select to anon, authenticated using (true)', tbl || '_select_all', tbl);
    execute format('create policy %I on public.%I for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()))', tbl || '_admin_all', tbl);
  end loop;
end $$;

-- User-owned RLS policies
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'user_syllabus_progress',
    'user_note_annotations',
    'user_question_bookmarks',
    'user_written_submissions',
    'user_viva_checklist',
    'routine_blocks',
    'flashcards',
    'vocabulary_items'
  ]
  loop
    execute format('create policy %I on public.%I for select to authenticated using ((select auth.uid()) = user_id)', tbl || '_select_own', tbl);
    execute format('create policy %I on public.%I for insert to authenticated with check ((select auth.uid()) = user_id)', tbl || '_insert_own', tbl);
    execute format('create policy %I on public.%I for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)', tbl || '_update_own', tbl);
    execute format('create policy %I on public.%I for delete to authenticated using ((select auth.uid()) = user_id)', tbl || '_delete_own', tbl);
  end loop;
end $$;

create policy "sync_log_select_own" on public.sync_idempotency_log
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "sync_log_insert_own" on public.sync_idempotency_log
  for insert to authenticated with check ((select auth.uid()) = user_id);

-- Private storage bucket for user written answer uploads (upsert needs INSERT + SELECT + UPDATE)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('written-answers', 'written-answers', false, 5242880, array['application/pdf', 'image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do nothing;

create policy "written_answers_select_own" on storage.objects
  for select to authenticated
  using (bucket_id = 'written-answers' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "written_answers_insert_own" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'written-answers' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "written_answers_update_own" on storage.objects
  for update to authenticated
  using (bucket_id = 'written-answers' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'written-answers' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "written_answers_delete_own" on storage.objects
  for delete to authenticated
  using (bucket_id = 'written-answers' and (storage.foldername(name))[1] = (select auth.uid())::text);
