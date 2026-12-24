-- ============================================================
-- AH Blood Connect — Referral / Invite a Friend (2026-12-24)
-- Supabase Dashboard > SQL Editor-e EKBAAR run korun. Idempotent.
-- (20261224_verification_flow.sql-er pore ba age, jekono order-e cholbe)
-- ============================================================

-- 1) Ke kar referral-e register koreche
alter table public.donors add column if not exists referred_by_code text;
alter table public.receivers add column if not exists referred_by_code text;
create index if not exists donors_referred_by_code_idx
  on public.donors (referred_by_code) where referred_by_code is not null;
create index if not exists receivers_referred_by_code_idx
  on public.receivers (referred_by_code) where referred_by_code is not null;

-- 2) Referral link click (Total Referrals)
create table if not exists public.referral_clicks (
  id bigint generated always as identity primary key,
  code text not null check (code ~ '^AH[A-Z0-9]{8}$'),
  created_at timestamptz not null default now()
);
create index if not exists referral_clicks_code_idx
  on public.referral_clicks (code);
alter table public.referral_clicks enable row level security;
drop policy if exists referral_clicks_anon_insert on public.referral_clicks;
create policy referral_clicks_anon_insert on public.referral_clicks
  for insert to anon, authenticated with check (true);
grant insert on public.referral_clicks to anon, authenticated;
grant usage, select on sequence public.referral_clicks_id_seq to anon, authenticated;

-- 3) Stats: total = link click, successful = oi code diye
--    register kora alada mobile-er manush (duplicate gonona nai,
--    mobile unique bole ekjon ekbar-i)
create or replace function public.referral_stats(p_code text)
returns table(total bigint, successful bigint)
language sql security definer set search_path = public stable as $$
  select
    (select count(*) from public.referral_clicks c where c.code = upper(p_code)),
    (select count(*) from (
       select mobile from public.donors
        where referred_by_code = upper(p_code)
          and coalesce(is_demo,false) = false
       union
       select mobile from public.receivers
        where referred_by_code = upper(p_code)
     ) u);
$$;
grant execute on function public.referral_stats(text) to anon, authenticated;

-- 4) User nije referred_by_code bodlate/muchhte parbe na
create or replace function public.guard_referred_by_code()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    new.referred_by_code := old.referred_by_code;
  end if;
  return new;
end $$;
drop trigger if exists donors_guard_referred on public.donors;
create trigger donors_guard_referred before update on public.donors
  for each row execute function public.guard_referred_by_code();
drop trigger if exists receivers_guard_referred on public.receivers;
create trigger receivers_guard_referred before update on public.receivers
  for each row execute function public.guard_referred_by_code();
