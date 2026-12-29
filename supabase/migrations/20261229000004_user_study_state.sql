-- ============================================================================
-- BCS Ogrojatra — Cross-Device User Study State Sync
-- Stores each learner's personal delta (syllabus checkboxes, bookmarks,
-- highlights, error log, written drafts, viva checklist, custom flashcards,
-- custom vocab, routine blocks, spaced-repetition progress & reminder prefs)
-- securely in a single owner-isolated row per user.
-- Zero access for anon or other authenticated users (strict owner-only RLS).
-- ============================================================================

create table if not exists public.user_study_state (
  user_id uuid primary key references auth.users (id) on delete cascade,
  state_json jsonb not null default '{}'::jsonb
    check (octet_length(state_json::text) <= 524288),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_user_study_state_updated_at on public.user_study_state;
create trigger trg_user_study_state_updated_at
  before update on public.user_study_state
  for each row execute function private.set_updated_at();

alter table public.user_study_state enable row level security;

revoke all on table public.user_study_state from anon, authenticated;
grant select, insert, update, delete on table public.user_study_state to authenticated;

drop policy if exists "user_study_state_select_own" on public.user_study_state;
create policy "user_study_state_select_own" on public.user_study_state
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "user_study_state_insert_own" on public.user_study_state;
create policy "user_study_state_insert_own" on public.user_study_state
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "user_study_state_update_own" on public.user_study_state;
create policy "user_study_state_update_own" on public.user_study_state
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "user_study_state_delete_own" on public.user_study_state;
create policy "user_study_state_delete_own" on public.user_study_state
  for delete to authenticated
  using ((select auth.uid()) = user_id);
