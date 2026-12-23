-- ============================================================
-- AH Blood Connect Rangpur — Supabase schema
-- Paste this whole file into Supabase Dashboard > SQL Editor > Run.
-- Safe to re-run (uses IF NOT EXISTS / DROP POLICY IF EXISTS).
-- ============================================================

create extension if not exists pgcrypto;

-- ---------- Tables ----------
create table if not exists public.donors (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 80),
  blood_group text not null check (blood_group in ('A+','A-','B+','B-','AB+','AB-','O+','O-')),
  gender text not null check (gender in ('male','female')),
  mobile text not null check (mobile ~ '^01[3-9][0-9]{8}$'),
  whatsapp text check (whatsapp is null or whatsapp ~ '^01[3-9][0-9]{8}$'),
  district text not null check (district in
    ('Rangpur','Dinajpur','Kurigram','Gaibandha','Nilphamari','Lalmonirhat','Thakurgaon','Panchagarh')),
  upazila text not null check (char_length(upazila) between 2 and 60),
  area text check (area is null or char_length(area) <= 80),
  age int check (age is null or age between 18 and 60),
  weight_kg int check (weight_kg is null or weight_kg between 40 and 200),
  last_donation_date date,
  total_donations int not null default 0 check (total_donations >= 0),
  platelet_willing boolean not null default false,
  available boolean not null default true,
  hide_number boolean not null default false,
  note text check (note is null or char_length(note) <= 200),
  photo_url text,
  status text not null default 'pending' check (status in ('pending','verified','paused','rejected')),
  user_id uuid,
  is_admin boolean not null default false, -- badge only, no RLS rights
  special_badges text[] not null default '{}', -- admin-awarded badge slugs
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (mobile)
);

create table if not exists public.requests (
  id uuid primary key default gen_random_uuid(),
  patient_name text check (patient_name is null or char_length(patient_name) <= 80),
  blood_group text not null check (blood_group in ('A+','A-','B+','B-','AB+','AB-','O+','O-')),
  bags int not null default 1 check (bags between 1 and 20),
  hospital text not null check (char_length(hospital) between 2 and 120),
  district text not null check (district in
    ('Rangpur','Dinajpur','Kurigram','Gaibandha','Nilphamari','Lalmonirhat','Thakurgaon','Panchagarh')),
  upazila text check (upazila is null or char_length(upazila) <= 60),
  needed_at timestamptz not null,
  reason text check (reason is null or char_length(reason) <= 120),
  contact_name text not null check (char_length(contact_name) between 2 and 80),
  contact_mobile text not null check (contact_mobile ~ '^01[3-9][0-9]{8}$'),
  status text not null default 'active' check (status in ('active','managed','expired','hidden')),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '48 hours')
);

create table if not exists public.guest_responses (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.requests(id) on delete cascade,
  name text not null check (char_length(name) between 2 and 80),
  blood_group text not null check (blood_group in ('A+','A-','B+','B-','AB+','AB-','O+','O-')),
  mobile text not null check (mobile ~ '^01[3-9][0-9]{8}$'),
  district text,
  upazila text,
  created_at timestamptz not null default now()
);

create table if not exists public.notices (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 2 and 120),
  body text not null check (char_length(body) between 2 and 1000),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Admin allow-list: only these Supabase Auth users get full access.
create table if not exists public.admins (
  user_id uuid primary key,
  email text,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

alter table public.donors add column if not exists user_id uuid;
alter table public.donors add column if not exists is_admin boolean not null default false;
alter table public.donors add column if not exists special_badges text[] not null default '{}';

-- ---------- Public donor view ----------
-- Female donors' numbers NEVER leave the database through this view.
-- Male numbers are hidden too when the donor chose hide_number.
-- Only verified donors appear. "ready" applies the 90/120-day gap.
create or replace view public.donor_public as
select
  d.id, d.name, d.blood_group, d.gender, d.district, d.upazila, d.area,
  d.last_donation_date, d.total_donations, d.platelet_willing, d.note, d.photo_url,
  d.available,
  case when d.gender = 'female' or d.hide_number then null else d.mobile end as mobile,
  case when d.gender = 'female' or d.hide_number then null else coalesce(d.whatsapp, d.mobile) end as whatsapp,
  (d.gender = 'female' or d.hide_number) as contact_via_admin,
  case when d.gender = 'female' then 120 else 90 end as gap_days,
  case when d.last_donation_date is null then null
       else d.last_donation_date + (case when d.gender = 'female' then 120 else 90 end) end as next_eligible_date,
  (d.available and (d.last_donation_date is null
     or d.last_donation_date <= current_date - (case when d.gender = 'female' then 120 else 90 end))) as ready,
  (exists (select 1 from public.admins a where a.user_id = d.user_id)
     or coalesce(d.is_admin, false)) as is_admin,
  coalesce(d.special_badges, '{}') as special_badges
from public.donors d
where d.status = 'verified';

-- ---------- Row Level Security ----------
alter table public.donors enable row level security;
alter table public.requests enable row level security;
alter table public.guest_responses enable row level security;
alter table public.notices enable row level security;
alter table public.admins enable row level security;

-- Donors: anyone may register (forced pending), nobody public can read the
-- raw table (the view above is the only public window), admins full access.
drop policy if exists donors_public_insert on public.donors;
create policy donors_public_insert on public.donors
  for insert to anon, authenticated
  with check (status = 'pending' and total_donations = 0);
drop policy if exists donors_admin_all on public.donors;
create policy donors_admin_all on public.donors
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Requests: anyone may post and read active, unexpired requests.
drop policy if exists requests_public_insert on public.requests;
create policy requests_public_insert on public.requests
  for insert to anon, authenticated with check (status = 'active');
drop policy if exists requests_public_read on public.requests;
create policy requests_public_read on public.requests
  for select to anon, authenticated
  using (status = 'active' and expires_at > now());
drop policy if exists requests_admin_all on public.requests;
create policy requests_admin_all on public.requests
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Guest responses: anyone may offer, only admins can read them.
drop policy if exists guest_public_insert on public.guest_responses;
create policy guest_public_insert on public.guest_responses
  for insert to anon, authenticated with check (true);
drop policy if exists guest_admin_all on public.guest_responses;
create policy guest_admin_all on public.guest_responses
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Notices: public reads active ones, admins manage.
drop policy if exists notices_public_read on public.notices;
create policy notices_public_read on public.notices
  for select to anon, authenticated using (active);
drop policy if exists notices_admin_all on public.notices;
create policy notices_admin_all on public.notices
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Admins table: an admin can see the list; changes only via SQL Editor.
drop policy if exists admins_read on public.admins;
create policy admins_read on public.admins
  for select to authenticated using (public.is_admin());

grant select on public.donor_public to anon, authenticated;
grant insert on public.donors to anon, authenticated;
grant select, insert on public.requests to anon, authenticated;
grant insert on public.guest_responses to anon, authenticated;
grant select on public.notices to anon, authenticated;
grant select, insert, update, delete on public.donors, public.requests,
  public.guest_responses, public.notices to authenticated;
grant select on public.admins to authenticated;

-- ============================================================
-- AFTER running this file:
-- 1) Authentication > Users > Add user: create the admin email+password.
-- 2) Copy that user's UUID, then run:
--      insert into public.admins (user_id, email)
--      values ('PASTE-USER-UUID', 'admin-email@example.com');
-- 3) Project Settings > API: copy Project URL + anon public key into
--    assets/config.js in the GitHub repo. Never share service_role.
-- ============================================================

-- ---------- Receivers (রক্তগ্রহীতা নিবন্ধন, Dec 21) ----------
-- Run this block once in Supabase SQL Editor. Receivers are NOT donors:
-- never shown in donor search, never given a Verified Donor badge.
create table if not exists public.receivers (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 80),
  blood_group text not null check (blood_group in ('A+','A-','B+','B-','AB+','AB-','O+','O-')),
  gender text not null check (gender in ('male','female')),
  mobile text not null check (mobile ~ '^01[3-9][0-9]{8}$'),
  district text not null check (district in
    ('Rangpur','Dinajpur','Kurigram','Gaibandha','Nilphamari','Lalmonirhat','Thakurgaon','Panchagarh')),
  upazila text not null check (char_length(upazila) between 2 and 60),
  area text check (area is null or char_length(area) <= 80),
  hide_number boolean not null default false,
  status text not null default 'pending' check (status in ('pending','verified','paused','rejected')),
  created_at timestamptz not null default now(),
  unique (mobile)
);
alter table public.receivers enable row level security;
drop policy if exists receivers_public_insert on public.receivers;
create policy receivers_public_insert on public.receivers
  for insert to anon, authenticated with check (status = 'pending');
drop policy if exists receivers_admin_all on public.receivers;
create policy receivers_admin_all on public.receivers
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
grant insert on public.receivers to anon, authenticated;
grant select, insert, update, delete on public.receivers to authenticated;

-- Optional (run once in Supabase SQL Editor to store DOB in its own column;
-- until then registration safely saves DOB inside donors.note):
-- alter table public.donors add column if not exists date_of_birth date;
-- alter table public.receivers add column if not exists date_of_birth date;


-- ============================================================
-- Current location (বর্তমান ঠিকানা) — optional, run once before
-- Public Launch if you want it as real columns (site already
-- stores it safely in donors.note as "বর্তমানে: ..." until then):
--   alter table public.donors add column if not exists current_city text;
--   alter table public.donors add column if not exists current_area text;
--   alter table public.receivers add column if not exists current_city text;
--   alter table public.receivers add column if not exists current_area text;
-- Then add current_city/current_area to the donor_public view.
-- ============================================================

-- OTP login (run once before deploying otp-login Edge Function)
create table if not exists public.otp_codes(
  id uuid primary key default gen_random_uuid(),
  phone text not null, code_hash text not null,
  expires_at timestamptz not null, used_at timestamptz,
  created_at timestamptz not null default now());
alter table public.otp_codes enable row level security;
grant select, insert, update, delete on public.otp_codes to service_role;
-- No public policies: only Edge Function service role can access.

-- ============================================================
-- Backend account (Dec 21): number+password login jekono device-e.
-- Registration-e OTP verify-er por Edge Function confirmed Supabase
-- Auth user banay (email = p<number>@ahbloodconnect.app) ar donor/
-- receiver row user_id diye link kore. Nicher block-ta SQL Editor-e
-- ekbar run koro — na korleo account/login/profile (metadata) cholbe,
-- kintu nijer row pora/edit ar verified status sync hobe na.
-- ============================================================
alter table public.donors add column if not exists user_id uuid references auth.users(id) on delete set null;
alter table public.receivers add column if not exists user_id uuid references auth.users(id) on delete set null;
alter table public.donors add column if not exists date_of_birth date;
alter table public.receivers add column if not exists date_of_birth date;
alter table public.donors add column if not exists current_city text;
alter table public.donors add column if not exists current_area text;
alter table public.receivers add column if not exists current_city text;
alter table public.receivers add column if not exists current_area text;
create unique index if not exists donors_user_id_key on public.donors(user_id) where user_id is not null;
create unique index if not exists receivers_user_id_key on public.receivers(user_id) where user_id is not null;

-- Nijer row nije porte/edit korte parbe (onno karo ta na)
drop policy if exists donors_own_select on public.donors;
create policy donors_own_select on public.donors
  for select to authenticated using (user_id = auth.uid());
drop policy if exists donors_own_update on public.donors;
create policy donors_own_update on public.donors
  for update to authenticated using (user_id = auth.uid())
  with check (user_id = auth.uid());
drop policy if exists receivers_own_select on public.receivers;
create policy receivers_own_select on public.receivers
  for select to authenticated using (user_id = auth.uid());
drop policy if exists receivers_own_update on public.receivers;
create policy receivers_own_update on public.receivers
  for update to authenticated using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- User nijer status/total/mobile/user_id bodlate parbe na (admin parbe)
create or replace function public.guard_donor_self_update()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then
    new.status := old.status;
    new.total_donations := old.total_donations;
    new.mobile := old.mobile;
    if old.user_id is not null then new.user_id := old.user_id; end if;
  end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists donors_guard_self_update on public.donors;
create trigger donors_guard_self_update before update on public.donors
  for each row execute function public.guard_donor_self_update();

create or replace function public.guard_receiver_self_update()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then
    new.status := old.status;
    new.mobile := old.mobile;
    if old.user_id is not null then new.user_id := old.user_id; end if;
  end if;
  return new;
end $$;
drop trigger if exists receivers_guard_self_update on public.receivers;
create trigger receivers_guard_self_update before update on public.receivers
  for each row execute function public.guard_receiver_self_update();

grant select, update on public.donors to authenticated;
grant select, update on public.receivers to authenticated;


-- ============================================================
-- Admin badge (Dec 23): badge-only flag on donor row.
-- This does NOT grant admin RLS rights (that stays public.admins).
-- Run once in Supabase SQL Editor, then set the owner row:
--   alter table public.donors add column if not exists is_admin boolean not null default false;
--   update public.donors set is_admin=true where mobile='01324001227';
-- Then recreate donor_public adding this column at the END:
--   exists (select 1 from public.admins a where a.user_id=d.user_id)
--     or coalesce(d.is_admin,false) as is_admin
-- Until the view is updated, the site shows the badge via the
-- ADMIN_MOBILES fallback in index.html / profile/index.html.
-- ============================================================
alter table public.donors add column if not exists is_admin boolean not null default false;

-- ============================================================
-- Admin policies (2026-12-23): restriction/unban, soft delete,
-- special badges, reports, audit log, admin roles, female number
-- masking/reveal, demo isolation.
-- Run supabase/migrations/20261223_admin_policies.sql once in
-- Supabase SQL Editor (idempotent). Do NOT re-run this whole file.
-- ============================================================
