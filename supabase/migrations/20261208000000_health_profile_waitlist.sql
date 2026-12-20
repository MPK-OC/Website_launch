-- Ova Cure: v2
--   1. health_profiles  : answers to the onboarding questionnaire (last 6 months) + the longer health profile
--   2. health_flags     : new source 'profile' for warnings raised from questionnaire answers
--   3. waitlist         : "coming soon" early-access / contact form (PCOS/PCOD, pregnancy, menopause)
--   4. admin_profile_stats(): anonymous totals for profiling (admins never see one person's answers)
--
-- Cloud: Supabase → SQL Editor → paste this whole file → Run. Safe to run more than once.

-- ---------------------------------------------------------------------
-- 1. HEALTH PROFILE
-- ---------------------------------------------------------------------
create table if not exists public.health_profiles (
  user_id             uuid primary key references public.profiles (id) on delete cascade,
  version             text not null default 'v1',          -- questionnaire version (see src/lib/questionnaire.ts)
  answers             jsonb not null default '{}',         -- { question_key: "option" | ["option", ...] | number | text }
  quick_completed_at  timestamptz,                         -- the ~8 questions at sign-up
  full_completed_at   timestamptz,                         -- the longer "complete your health profile"
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

drop trigger if exists trg_health_profiles_updated on public.health_profiles;
create trigger trg_health_profiles_updated before update on public.health_profiles
  for each row execute function public.set_updated_at();

alter table public.health_profiles enable row level security;
drop policy if exists "health_profiles: own" on public.health_profiles;
drop policy if exists "health_profiles: doctor" on public.health_profiles;
create policy "health_profiles: own"    on public.health_profiles for all    using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "health_profiles: doctor" on public.health_profiles for select using (public.doctor_has_patient(user_id));
grant select, insert, update, delete on public.health_profiles to authenticated;

-- ---------------------------------------------------------------------
-- 2. FLAGS FROM THE QUESTIONNAIRE
-- ---------------------------------------------------------------------
alter table public.health_flags drop constraint if exists health_flags_source_check;
alter table public.health_flags add constraint health_flags_source_check
  check (source in ('tracker', 'menopause', 'pcod', 'ttc', 'doctor', 'profile'));

-- ---------------------------------------------------------------------
-- 3. WAITLIST / CONTACT FORM (works without logging in)
-- ---------------------------------------------------------------------
create table if not exists public.waitlist (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references public.profiles (id) on delete cascade,
  name        text not null check (char_length(btrim(name)) between 1 and 100),
  email       text check (email is null or (char_length(email) <= 200 and email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$')),
  phone       text check (phone is null or phone ~ '^[0-9+ ()-]{7,20}$'),
  interests   text[] not null default '{}' check (interests <@ array['pcod', 'pregnancy', 'menopause', 'other']::text[]),
  message     text check (message is null or char_length(message) <= 1000),
  source      text check (source is null or char_length(source) <= 50),   -- landing / pcod / pregnancy / menopause
  created_at  timestamptz not null default now(),
  check (email is not null or phone is not null)
);
create index if not exists waitlist_created_idx on public.waitlist (created_at desc);

alter table public.waitlist enable row level security;
drop policy if exists "waitlist: anyone can join" on public.waitlist;
drop policy if exists "waitlist: admin read" on public.waitlist;
drop policy if exists "waitlist: admin delete" on public.waitlist;
create policy "waitlist: anyone can join" on public.waitlist for insert to anon, authenticated
  with check (user_id is null or user_id = auth.uid());
create policy "waitlist: admin read"   on public.waitlist for select using (public.is_admin());
create policy "waitlist: admin delete" on public.waitlist for delete using (public.is_admin());
grant insert on public.waitlist to anon, authenticated;
grant select, delete on public.waitlist to authenticated;

-- ---------------------------------------------------------------------
-- 4. ANONYMOUS PROFILE TOTALS FOR ADMINS
--    Returns { profiles, full_profiles, answers: { question: { option: count } } }.
--    Free-text and exact body measurements are left out on purpose.
-- ---------------------------------------------------------------------
create or replace function public.admin_profile_stats() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  result jsonb;
begin
  if not public.is_admin() then
    raise exception 'Only admins can see profile statistics';
  end if;
  select jsonb_build_object(
    'profiles',      (select count(*) from public.health_profiles where quick_completed_at is not null),
    'full_profiles', (select count(*) from public.health_profiles where full_completed_at is not null),
    'answers', coalesce((
      select jsonb_object_agg(q, counts)
      from (
        select q, jsonb_object_agg(a, n) as counts
        from (
          select kv.key as q, vals.v as a, count(*) as n
          from public.health_profiles hp
          cross join lateral jsonb_each(hp.answers) kv
          cross join lateral (
            select jsonb_array_elements_text(kv.value) as v where jsonb_typeof(kv.value) = 'array'
            union all
            select kv.value #>> '{}' where jsonb_typeof(kv.value) in ('string', 'boolean')
          ) vals
          where kv.key not in ('medications', 'height_cm', 'weight_kg', 'notes')
          group by kv.key, vals.v
        ) t
        group by q
      ) s), '{}'::jsonb)
  ) into result;
  return result;
end $$;
revoke execute on function public.admin_profile_stats() from public, anon;
grant execute on function public.admin_profile_stats() to authenticated;
