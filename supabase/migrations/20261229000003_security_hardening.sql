-- ============================================================================
-- BCS Ogrojatra — Security Hardening Migration (Additive & Idempotent)
-- Fixes:
--   1. Hide unpublished study_notes and questions from anon/authenticated SELECT.
--   2. Prevent negative numeric(5,2) overflow in test_attempts -> leaderboard_entries.
--   3. Clamp leaderboard percentages safely into [0, 100].
--   4. Add safe upper bound on user_written_submissions.self_score.
-- ============================================================================

-- 1. Enforce is_published = true on public catalog reads (admins retain full access via *_admin_all)
drop policy if exists "study_notes_select_all" on public.study_notes;
create policy "study_notes_select_all" on public.study_notes
  for select to anon, authenticated
  using (is_published = true);

drop policy if exists "questions_select_all" on public.questions;
create policy "questions_select_all" on public.questions
  for select to anon, authenticated
  using (is_published = true);

-- 2. Guard test_attempts score range against negative overflow manipulation
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'test_attempts_score_lower_bound'
      and conrelid = 'public.test_attempts'::regclass
  ) then
    alter table public.test_attempts
      add constraint test_attempts_score_lower_bound
      check (score >= -(total_questions * 2));
  end if;
end $$;

-- 3. Guard written submission self_score against absurd overflow values
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'written_submissions_self_score_cap'
      and conrelid = 'public.user_written_submissions'::regclass
  ) then
    alter table public.user_written_submissions
      add constraint written_submissions_self_score_cap
      check (self_score >= 0 and self_score <= 500);
  end if;
end $$;

-- 4. Clamp leaderboard avg_pct & best_pct strictly to [0, 100]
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
    coalesce(round(avg(greatest(0, least(100, (t.score / nullif(t.max_score, 0)) * 100))), 2), 0),
    coalesce(round(max(greatest(0, least(100, (t.score / nullif(t.max_score, 0)) * 100))), 2), 0)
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

-- 5. Keep leaderboard percentages constrained at the table level as well
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'leaderboard_entries_pct_bounds'
      and conrelid = 'public.leaderboard_entries'::regclass
  ) then
    alter table public.leaderboard_entries
      add constraint leaderboard_entries_pct_bounds
      check (avg_pct >= 0 and avg_pct <= 100 and best_pct >= 0 and best_pct <= 100);
  end if;
end $$;
