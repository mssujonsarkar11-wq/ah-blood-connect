-- ============================================================
-- AH Blood Connect Rangpur — Admin policies migration (2026-12-23)
-- Supabase Dashboard > SQL Editor-e EKBAAR run korun.
-- Idempotent: abar run korleo data muche na, duplicate hoy na.
-- Whole schema.sql abar run korar dorkar nai.
--
-- Approved policies:
--  * Ekta-i restriction model: restricted_until thakle temporary,
--    na thakle permanent. Unban = restriction tule newa.
--  * Soft delete / restore — hard delete na.
--  * Tier badge auto (total_donations theke), manual na.
--  * Special badge admin create/edit/assign/remove korte parbe.
--  * Emergency request sathe sathe publish; admin hide/manage parbe.
--  * Unverify shudhu super admin, karon shoho, audit shoho.
--  * Female number admin list/export-e masked; reveal audit hobe.
--  * Demo data alada (is_demo), public/stats-e mishbe na.
-- ============================================================

create extension if not exists pgcrypto;

-- ------------------------------------------------------------
-- 1) Admin roles: super_admin / admin
-- ------------------------------------------------------------
alter table public.admins add column if not exists role text not null default 'admin';
alter table public.admins add column if not exists active boolean not null default true;
alter table public.admins add column if not exists updated_at timestamptz not null default now();

do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'admins_role_check') then
    alter table public.admins add constraint admins_role_check
      check (role in ('super_admin','admin'));
  end if;
end $$;

-- Owner-i super admin. (Email seed matro, kono secret na.)
update public.admins set role = 'super_admin', active = true
 where lower(coalesce(email,'')) = 'mssujonsarkar1@gmail.com';

-- Jodi ekhono kono super admin na thake ar admins table-e matro
-- ekjon-i thake, takei super admin dhora holo (lockout erate).
update public.admins set role = 'super_admin'
 where not exists (select 1 from public.admins where role = 'super_admin' and active)
   and (select count(*) from public.admins) = 1;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins
                  where user_id = auth.uid() and coalesce(active,true));
$$;

create or replace function public.is_super_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins
                  where user_id = auth.uid() and coalesce(active,true)
                    and role = 'super_admin');
$$;

create or replace function public.current_admin_role()
returns text language sql stable security definer set search_path = public as $$
  select role from public.admins
   where user_id = auth.uid() and coalesce(active,true) limit 1;
$$;

-- ------------------------------------------------------------
-- 2) Donors / receivers: restriction, soft delete, demo, warning
-- ------------------------------------------------------------
alter table public.donors add column if not exists user_id uuid;
alter table public.donors add column if not exists date_of_birth date;
alter table public.donors add column if not exists current_city text;
alter table public.donors add column if not exists current_area text;
alter table public.donors add column if not exists is_admin boolean not null default false;
alter table public.donors add column if not exists special_badges text[] not null default '{}';
alter table public.donors add column if not exists is_demo boolean not null default false;
alter table public.donors add column if not exists deleted_at timestamptz;
alter table public.donors add column if not exists deleted_by uuid;
alter table public.donors add column if not exists delete_reason text;
alter table public.donors add column if not exists restricted_at timestamptz;
alter table public.donors add column if not exists restricted_until timestamptz;
alter table public.donors add column if not exists restriction_reason text;
alter table public.donors add column if not exists restricted_by uuid;
alter table public.donors add column if not exists status_reason text;
alter table public.donors add column if not exists verified_at timestamptz;
alter table public.donors add column if not exists verified_by uuid;
alter table public.donors add column if not exists warning_count int not null default 0;
alter table public.donors add column if not exists last_warning_at timestamptz;
alter table public.donors add column if not exists last_warning_reason text;

-- Receivers table na thakle baniye newa (schema.sql-er motoi).
create table if not exists public.receivers (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 80),
  blood_group text not null check (blood_group in ('A+','A-','B+','B-','AB+','AB-','O+','O-')),
  gender text not null check (gender in ('male','female')),
  mobile text not null check (mobile ~ '^01[3-9][0-9]{8}$'),
  district text not null,
  upazila text not null,
  area text,
  hide_number boolean not null default false,
  status text not null default 'pending' check (status in ('pending','verified','paused','rejected')),
  created_at timestamptz not null default now(),
  unique (mobile)
);
alter table public.receivers add column if not exists user_id uuid;
alter table public.receivers add column if not exists date_of_birth date;
alter table public.receivers add column if not exists current_city text;
alter table public.receivers add column if not exists current_area text;
alter table public.receivers add column if not exists is_demo boolean not null default false;
alter table public.receivers add column if not exists deleted_at timestamptz;
alter table public.receivers add column if not exists deleted_by uuid;
alter table public.receivers add column if not exists delete_reason text;
alter table public.receivers add column if not exists restricted_at timestamptz;
alter table public.receivers add column if not exists restricted_until timestamptz;
alter table public.receivers add column if not exists restriction_reason text;
alter table public.receivers add column if not exists restricted_by uuid;
alter table public.receivers add column if not exists status_reason text;
alter table public.receivers add column if not exists verified_at timestamptz;
alter table public.receivers add column if not exists verified_by uuid;
alter table public.receivers add column if not exists warning_count int not null default 0;
alter table public.receivers add column if not exists last_warning_at timestamptz;
alter table public.receivers add column if not exists last_warning_reason text;
alter table public.receivers add column if not exists updated_at timestamptz not null default now();

-- Restriction-er karon lagbei; until thakle seta restricted_at-er pore hote hobe.
do $$ begin
  if not exists (select 1 from pg_constraint where conname='donors_restriction_check') then
    alter table public.donors add constraint donors_restriction_check check (
      restricted_at is null
      or (restriction_reason is not null and char_length(trim(restriction_reason)) >= 3
          and (restricted_until is null or restricted_until > restricted_at)));
  end if;
  if not exists (select 1 from pg_constraint where conname='receivers_restriction_check') then
    alter table public.receivers add constraint receivers_restriction_check check (
      restricted_at is null
      or (restriction_reason is not null and char_length(trim(restriction_reason)) >= 3
          and (restricted_until is null or restricted_until > restricted_at)));
  end if;
end $$;

create unique index if not exists donors_user_id_key
  on public.donors(user_id) where user_id is not null;
create unique index if not exists receivers_user_id_key
  on public.receivers(user_id) where user_id is not null;
create index if not exists donors_status_idx on public.donors(status) where deleted_at is null;
create index if not exists donors_mobile_idx on public.donors(mobile);
create index if not exists receivers_mobile_idx on public.receivers(mobile);

-- Owner donor row-e Admin badge (badge matro, RLS adhikar na).
update public.donors set is_admin = true
 where mobile = '01324001227' and coalesce(is_demo,false) = false;

-- ------------------------------------------------------------
-- 3) Requests / guest responses / notices: soft delete, demo
-- ------------------------------------------------------------
alter table public.requests add column if not exists user_id uuid;
alter table public.requests add column if not exists is_demo boolean not null default false;
alter table public.requests add column if not exists deleted_at timestamptz;
alter table public.requests add column if not exists deleted_by uuid;
alter table public.requests add column if not exists delete_reason text;
alter table public.requests add column if not exists hidden_at timestamptz;
alter table public.requests add column if not exists hidden_by uuid;
alter table public.requests add column if not exists hidden_reason text;
alter table public.requests add column if not exists updated_at timestamptz not null default now();

-- Status: donor_found / completed jog holo (managed purono man rekhe dewa).
do $$ declare c text; begin
  select conname into c from pg_constraint
   where conrelid = 'public.requests'::regclass and contype = 'c'
     and pg_get_constraintdef(oid) ilike '%status%';
  if c is not null then
    execute format('alter table public.requests drop constraint %I', c);
  end if;
  if not exists (select 1 from pg_constraint where conname='requests_status_check') then
    alter table public.requests add constraint requests_status_check
      check (status in ('active','donor_found','managed','completed','expired','hidden'));
  end if;
end $$;
create index if not exists requests_status_exp_idx
  on public.requests(status, expires_at) where deleted_at is null;

alter table public.guest_responses add column if not exists is_demo boolean not null default false;
alter table public.guest_responses add column if not exists deleted_at timestamptz;
alter table public.guest_responses add column if not exists deleted_by uuid;
alter table public.guest_responses add column if not exists delete_reason text;

alter table public.notices add column if not exists is_demo boolean not null default false;
alter table public.notices add column if not exists deleted_at timestamptz;
alter table public.notices add column if not exists deleted_by uuid;
alter table public.notices add column if not exists delete_reason text;

-- ------------------------------------------------------------
-- 4) Donation history, reports, special badges, audit log
-- ------------------------------------------------------------
create table if not exists public.donations (
  id uuid primary key default gen_random_uuid(),
  donor_id uuid not null references public.donors(id) on delete restrict,
  donated_on date not null check (donated_on <= current_date),
  hospital text check (hospital is null or char_length(hospital) <= 120),
  note text check (note is null or char_length(note) <= 300),
  -- true hole donors.total_donations-e jog hobe; ager itihash
  -- shudhu likhe rakhle false (mot songkhya barbe na).
  count_in_total boolean not null default true,
  source text not null default 'admin_manual'
    check (source in ('admin_manual','legacy_last','self_reported')),
  created_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create index if not exists donations_donor_idx on public.donations(donor_id, donated_on desc);

-- Ager shesh daner tarikh itihashe ekbar likhe rakha (notun tothyo
-- banano na; total_donations bodlay na).
insert into public.donations (donor_id, donated_on, count_in_total, source, note)
select d.id, d.last_donation_date, false, 'legacy_last',
       'আগের শেষ দানের তারিখ থেকে লেখা'
  from public.donors d
 where d.last_donation_date is not null and coalesce(d.total_donations,0) > 0
   and not exists (select 1 from public.donations x
                    where x.donor_id = d.id and x.source = 'legacy_last');

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  target_type text not null check (target_type in ('donor','receiver','request')),
  target_id uuid not null,
  reporter_name text check (reporter_name is null or char_length(reporter_name) between 2 and 80),
  reporter_mobile text check (reporter_mobile is null or reporter_mobile ~ '^01[3-9][0-9]{8}$'),
  category text not null check (category in
    ('wrong_info','fake','fraud','harassment','unreachable','other')),
  details text check (details is null or char_length(details) <= 1000),
  status text not null default 'open'
    check (status in ('open','under_review','resolved','dismissed','rejected')),
  action_taken text check (action_taken is null or action_taken in
    ('dismissed','warned','restricted','hidden','soft_deleted','other')),
  reviewed_by uuid,
  reviewed_at timestamptz,
  review_note text check (review_note is null or char_length(review_note) <= 500),
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists reports_status_idx on public.reports(status, created_at desc);
create index if not exists reports_target_idx on public.reports(target_type, target_id);

create table if not exists public.special_badge_defs (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  label text not null check (char_length(label) between 2 and 80),
  img text not null check (img ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text check (description is null or char_length(description) <= 300),
  active boolean not null default true,
  created_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
insert into public.special_badge_defs (slug, label, img) values
  ('emergency-responder','Emergency Responder','emergency-responder'),
  ('community-hero','Community Hero','community-hero'),
  ('hope-giver','Hope Giver','hope-giver'),
  ('blood-donation-champion','Blood Donation Champion','blood-donation-champion')
on conflict (slug) do nothing;

create table if not exists public.donor_special_badges (
  donor_id uuid not null references public.donors(id) on delete restrict,
  slug text not null references public.special_badge_defs(slug) on delete restrict,
  note text check (note is null or char_length(note) <= 300),
  assigned_by uuid,
  assigned_at timestamptz not null default now(),
  primary key (donor_id, slug)
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid,
  actor_email text,
  action text not null,
  entity_type text not null,
  entity_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists audit_logs_created_idx on public.audit_logs(created_at desc);
create index if not exists audit_logs_entity_idx on public.audit_logs(entity_type, entity_id);

-- Ager donors.special_badges array theke assignment table-e ana
-- (jana badge-gulo; ojana slug array-tei thakbe).
insert into public.donor_special_badges (donor_id, slug)
select d.id, s.slug from public.donors d
  cross join lateral unnest(coalesce(d.special_badges,'{}')) as s(slug)
  join public.special_badge_defs b on b.slug = s.slug
on conflict (donor_id, slug) do nothing;

-- ------------------------------------------------------------
-- 5) Audit helper + triggers (mobile/whatsapp kokhono audit-e na)
-- ------------------------------------------------------------
create or replace function public.log_audit(
  p_action text, p_entity_type text, p_entity_id text,
  p_details jsonb default '{}'::jsonb)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then
    raise exception 'Shudhu admin-i audit likhte parbe';
  end if;
  insert into public.audit_logs (actor_id, actor_email, action, entity_type, entity_id, details)
  select auth.uid(), (select email from public.admins where user_id = auth.uid()),
         p_action, p_entity_type, p_entity_id, coalesce(p_details,'{}'::jsonb);
end $$;

create or replace function public.audit_admin_change()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_action text; v_details jsonb := '{}'::jsonb; v_id text;
  v_new jsonb := '{}'::jsonb; v_old jsonb := '{}'::jsonb;
begin
  if tg_op <> 'DELETE' then v_new := to_jsonb(new); end if;
  if tg_op <> 'INSERT' then v_old := to_jsonb(old); end if;
  -- Shudhu admin-er kaj audit hobe; user-er nijer profile edit na.
  if public.is_admin()
     and coalesce(current_setting('ah.skip_audit', true),'') <> '1' then
    v_id := coalesce(v_new->>'id', v_old->>'id', v_new->>'slug', v_old->>'slug');
    if tg_op = 'INSERT' then
      v_action := tg_table_name || '_created';
      v_details := jsonb_build_object('status', v_new->>'status');
    elsif tg_op = 'DELETE' then
      v_action := tg_table_name || '_hard_deleted';
      v_details := jsonb_build_object('name', v_old->>'name');
    else
      if (v_old->>'status') is distinct from (v_new->>'status') then
        v_action := tg_table_name || '_status_changed';
        v_details := v_details || jsonb_build_object(
          'from', v_old->>'status', 'to', v_new->>'status',
          'reason', coalesce(v_new->>'status_reason', v_new->>'review_note'),
          'action_taken', v_new->>'action_taken');
      end if;
      if (v_old->>'restricted_at') is distinct from (v_new->>'restricted_at')
         or (v_old->>'restricted_until') is distinct from (v_new->>'restricted_until') then
        v_action := case when v_new->>'restricted_at' is null
                         then tg_table_name || '_unrestricted'
                         else tg_table_name || '_restricted' end;
        v_details := v_details || jsonb_build_object(
          'restricted_until', v_new->>'restricted_until',
          'permanent', (v_new->>'restricted_at' is not null
                        and v_new->>'restricted_until' is null),
          'reason', v_new->>'restriction_reason');
      end if;
      if (v_old->>'deleted_at') is distinct from (v_new->>'deleted_at') then
        v_action := case when v_new->>'deleted_at' is null
                         then tg_table_name || '_restored'
                         else tg_table_name || '_soft_deleted' end;
        v_details := v_details || jsonb_build_object(
          'reason', v_new->>'delete_reason');
      end if;
      if tg_table_name = 'requests'
         and (v_old->>'hidden_reason') is distinct from (v_new->>'hidden_reason') then
        v_details := v_details || jsonb_build_object(
          'hidden_reason', v_new->>'hidden_reason');
      end if;
      if v_action is null then
        v_action := tg_table_name || '_updated';
        v_details := jsonb_build_object(
          'available', v_new->>'available',
          'warning_count', v_new->>'warning_count',
          'special_badges', v_new->'special_badges');
      end if;
    end if;
    insert into public.audit_logs (actor_id, actor_email, action, entity_type, entity_id, details)
    select auth.uid(), (select email from public.admins where user_id = auth.uid()),
           v_action, tg_table_name, v_id, v_details;
  end if;
  if tg_op = 'DELETE' then return old; end if;
  return new;
end $$;

drop trigger if exists donors_audit on public.donors;
create trigger donors_audit after insert or update or delete on public.donors
  for each row execute function public.audit_admin_change();
drop trigger if exists receivers_audit on public.receivers;
create trigger receivers_audit after insert or update or delete on public.receivers
  for each row execute function public.audit_admin_change();
drop trigger if exists requests_audit on public.requests;
create trigger requests_audit after insert or update or delete on public.requests
  for each row execute function public.audit_admin_change();
drop trigger if exists notices_audit on public.notices;
create trigger notices_audit after update or delete on public.notices
  for each row execute function public.audit_admin_change();
drop trigger if exists guest_responses_audit on public.guest_responses;
create trigger guest_responses_audit after update or delete on public.guest_responses
  for each row execute function public.audit_admin_change();
drop trigger if exists reports_audit on public.reports;
create trigger reports_audit after update on public.reports
  for each row execute function public.audit_admin_change();
drop trigger if exists special_badge_defs_audit on public.special_badge_defs;
create trigger special_badge_defs_audit after insert or update or delete
  on public.special_badge_defs
  for each row execute function public.audit_admin_change();

-- Badge assignment audit + donors.special_badges array sync (site compat)
create or replace function public.sync_special_badges()
returns trigger language plpgsql security definer set search_path = public as $$
declare v_donor uuid; v_slug text;
begin
  if tg_op = 'DELETE' then v_donor := old.donor_id; v_slug := old.slug;
  else v_donor := new.donor_id; v_slug := new.slug; end if;
  perform set_config('ah.skip_audit','1',true);
  update public.donors d set special_badges = coalesce((
    select array_agg(a.slug order by a.assigned_at)
      from public.donor_special_badges a
      join public.special_badge_defs b on b.slug = a.slug and b.active
     where a.donor_id = v_donor), '{}')
   where d.id = v_donor;
  if public.is_admin() then
    insert into public.audit_logs (actor_id, actor_email, action, entity_type, entity_id, details)
    select auth.uid(), (select email from public.admins where user_id = auth.uid()),
           case when tg_op='INSERT' then 'special_badge_assigned'
                else 'special_badge_removed' end,
           'donors', v_donor::text,
           jsonb_build_object('slug', v_slug);
  end if;
  if tg_op = 'DELETE' then return old; end if;
  return new;
end $$;
drop trigger if exists donor_special_badges_sync on public.donor_special_badges;
create trigger donor_special_badges_sync
  after insert or delete on public.donor_special_badges
  for each row execute function public.sync_special_badges();

-- Donation history theke mot / shesh tarikh sync
create or replace function public.sync_donation_totals()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform set_config('ah.skip_audit','1',true);
  if tg_op = 'INSERT' then
    if new.count_in_total then
      update public.donors set
        total_donations = coalesce(total_donations,0) + 1,
        last_donation_date = greatest(coalesce(last_donation_date, new.donated_on), new.donated_on)
       where id = new.donor_id;
    else
      update public.donors set
        last_donation_date = greatest(coalesce(last_donation_date, new.donated_on), new.donated_on)
       where id = new.donor_id;
    end if;
  elsif tg_op = 'UPDATE' then
    if old.count_in_total is distinct from new.count_in_total then
      update public.donors set total_donations = greatest(0,
        coalesce(total_donations,0) + case when new.count_in_total then 1 else -1 end)
       where id = new.donor_id;
    end if;
    update public.donors set last_donation_date = greatest(
      coalesce(last_donation_date, new.donated_on), new.donated_on)
     where id = new.donor_id;
  end if;
  if public.is_admin() then
    insert into public.audit_logs (actor_id, actor_email, action, entity_type, entity_id, details)
    select auth.uid(), (select email from public.admins where user_id = auth.uid()),
           case when tg_op='INSERT' then 'donation_added' else 'donation_edited' end,
           'donors', new.donor_id::text,
           jsonb_build_object('donation_id', new.id, 'donated_on', new.donated_on,
                              'count_in_total', new.count_in_total);
  end if;
  return new;
end $$;
drop trigger if exists donations_sync on public.donations;
create trigger donations_sync after insert or update on public.donations
  for each row execute function public.sync_donation_totals();

-- ------------------------------------------------------------
-- 6) Guard: user nije status/restriction/delete/badge bodlate parbe na;
--    unverify (verified -> onno status) shudhu super admin.
-- ------------------------------------------------------------
create or replace function public.guard_donor_self_update()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return new; end if; -- service role / SQL Editor
  if public.is_admin() then
    if old.status = 'verified' and new.status <> 'verified'
       and not public.is_super_admin() then
      raise exception 'Verified tule newa (unverify) shudhu super admin parbe';
    end if;
    if new.status = 'verified' and old.status <> 'verified' then
      new.verified_at := now(); new.verified_by := auth.uid();
    end if;
    if new.deleted_at is not null and old.deleted_at is null then
      new.deleted_by := auth.uid();
    end if;
    if new.restricted_at is not null
       and (old.restricted_at is distinct from new.restricted_at
            or old.restricted_until is distinct from new.restricted_until) then
      new.restricted_by := auth.uid();
    end if;
  else
    if old.restricted_at is not null
       and (old.restricted_until is null or old.restricted_until > now()) then
      raise exception 'Apnar account-e samoyik/sthayi simaboddhta ache, admin-er sathe jogajog korun';
    end if;
    if old.deleted_at is not null then
      raise exception 'Ei account bondho kora ache';
    end if;
    new.status := old.status;
    new.total_donations := old.total_donations;
    new.last_donation_date := old.last_donation_date;
    new.mobile := old.mobile;
    new.is_admin := old.is_admin;
    new.is_demo := old.is_demo;
    new.special_badges := old.special_badges;
    new.deleted_at := old.deleted_at; new.deleted_by := old.deleted_by;
    new.delete_reason := old.delete_reason;
    new.restricted_at := old.restricted_at;
    new.restricted_until := old.restricted_until;
    new.restriction_reason := old.restriction_reason;
    new.restricted_by := old.restricted_by;
    new.status_reason := old.status_reason;
    new.verified_at := old.verified_at; new.verified_by := old.verified_by;
    new.warning_count := old.warning_count;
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
  if auth.uid() is null then return new; end if; -- service role / SQL Editor
  if public.is_admin() then
    if old.status = 'verified' and new.status <> 'verified'
       and not public.is_super_admin() then
      raise exception 'Verified tule newa (unverify) shudhu super admin parbe';
    end if;
    if new.status = 'verified' and old.status <> 'verified' then
      new.verified_at := now(); new.verified_by := auth.uid();
    end if;
    if new.deleted_at is not null and old.deleted_at is null then
      new.deleted_by := auth.uid();
    end if;
    if new.restricted_at is not null
       and (old.restricted_at is distinct from new.restricted_at
            or old.restricted_until is distinct from new.restricted_until) then
      new.restricted_by := auth.uid();
    end if;
  else
    if old.restricted_at is not null
       and (old.restricted_until is null or old.restricted_until > now()) then
      raise exception 'Apnar account-e samoyik/sthayi simaboddhta ache, admin-er sathe jogajog korun';
    end if;
    if old.deleted_at is not null then
      raise exception 'Ei account bondho kora ache';
    end if;
    new.status := old.status;
    new.mobile := old.mobile;
    new.is_demo := old.is_demo;
    new.deleted_at := old.deleted_at; new.deleted_by := old.deleted_by;
    new.delete_reason := old.delete_reason;
    new.restricted_at := old.restricted_at;
    new.restricted_until := old.restricted_until;
    new.restriction_reason := old.restriction_reason;
    new.restricted_by := old.restricted_by;
    new.status_reason := old.status_reason;
    new.verified_at := old.verified_at; new.verified_by := old.verified_by;
    new.warning_count := old.warning_count;
    if old.user_id is not null then new.user_id := old.user_id; end if;
  end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists receivers_guard_self_update on public.receivers;
create trigger receivers_guard_self_update before update on public.receivers
  for each row execute function public.guard_receiver_self_update();

-- Restricted / soft-deleted keu notun emergency request ba guest
-- response dite parbe na (mobile ba user_id millei).
create or replace function public.guard_restricted_request()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or public.is_admin() then return new; end if;
  if exists (select 1 from public.donors d
              where (d.mobile = new.contact_mobile
                     or (new.user_id is not null and d.user_id = new.user_id))
                and (d.deleted_at is not null
                     or (d.restricted_at is not null
                         and (d.restricted_until is null or d.restricted_until > now()))))
     or exists (select 1 from public.receivers r
              where (r.mobile = new.contact_mobile
                     or (new.user_id is not null and r.user_id = new.user_id))
                and (r.deleted_at is not null
                     or (r.restricted_at is not null
                         and (r.restricted_until is null or r.restricted_until > now())))) then
    raise exception 'Ei number/account-e simaboddhta thakay notun onurodh dewa jacche na';
  end if;
  new.is_demo := false; new.deleted_at := null;
  return new;
end $$;
drop trigger if exists requests_guard_restricted on public.requests;
create trigger requests_guard_restricted before insert on public.requests
  for each row execute function public.guard_restricted_request();

create or replace function public.guard_restricted_guest()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or public.is_admin() then return new; end if;
  if exists (select 1 from public.donors d where d.mobile = new.mobile
              and (d.deleted_at is not null
                   or (d.restricted_at is not null
                       and (d.restricted_until is null or d.restricted_until > now()))))
     or exists (select 1 from public.receivers r where r.mobile = new.mobile
              and (r.deleted_at is not null
                   or (r.restricted_at is not null
                       and (r.restricted_until is null or r.restricted_until > now())))) then
    raise exception 'Ei number-e simaboddhta thakay sara dewa jacche na';
  end if;
  new.is_demo := false; new.deleted_at := null;
  return new;
end $$;
drop trigger if exists guest_guard_restricted on public.guest_responses;
create trigger guest_guard_restricted before insert on public.guest_responses
  for each row execute function public.guard_restricted_guest();

-- ------------------------------------------------------------
-- 7) RPC: unverify (super only), admin role (super only),
--    female number reveal (audit shoho)
-- ------------------------------------------------------------
create or replace function public.admin_unverify(
  p_table text, p_id uuid, p_reason text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_super_admin() then
    raise exception 'Verified tule newa shudhu super admin parbe';
  end if;
  if p_reason is null or char_length(trim(p_reason)) < 3 then
    raise exception 'Unverify-er karon likhte hobe';
  end if;
  if p_table = 'donors' then
    update public.donors set status = 'pending', status_reason = trim(p_reason)
     where id = p_id and status = 'verified';
  elsif p_table = 'receivers' then
    update public.receivers set status = 'pending', status_reason = trim(p_reason)
     where id = p_id and status = 'verified';
  else
    raise exception 'Bhull table';
  end if;
  if not found then raise exception 'Verified user pawa jayni'; end if;
  -- Audit trigger status change likhbe (reason shoho).
end $$;

create or replace function public.admin_set_admin_role(
  p_email text, p_role text, p_active boolean default true)
returns void language plpgsql security definer set search_path = public as $$
declare v_uid uuid; v_supers int;
begin
  if not public.is_super_admin() then
    raise exception 'Admin role shudhu super admin bodlate parbe';
  end if;
  if p_role not in ('super_admin','admin') then
    raise exception 'Bhull role';
  end if;
  select id into v_uid from auth.users where lower(email) = lower(trim(p_email)) limit 1;
  if v_uid is null then
    raise exception 'Ei email-e kono account nai — age Supabase Auth-e user banan';
  end if;
  -- Shesh super admin-ke namano/bondho kora jabe na (lockout).
  if p_role <> 'super_admin' or not p_active then
    select count(*) into v_supers from public.admins
     where role = 'super_admin' and active and user_id <> v_uid;
    if v_supers = 0 and exists (select 1 from public.admins
        where user_id = v_uid and role = 'super_admin' and active) then
      raise exception 'Shesh super admin-ke namano jabe na';
    end if;
  end if;
  insert into public.admins (user_id, email, role, active, updated_at)
  values (v_uid, lower(trim(p_email)), p_role, p_active, now())
  on conflict (user_id) do update
    set email = excluded.email, role = excluded.role,
        active = excluded.active, updated_at = now();
  insert into public.audit_logs (actor_id, actor_email, action, entity_type, entity_id, details)
  select auth.uid(), (select email from public.admins where user_id = auth.uid()),
         'admin_role_changed', 'admins', v_uid::text,
         jsonb_build_object('email', lower(trim(p_email)), 'role', p_role, 'active', p_active);
end $$;

create or replace function public.admin_reveal_mobile(
  p_table text, p_id uuid, p_reason text)
returns text language plpgsql security definer set search_path = public as $$
declare v_mobile text; v_gender text;
begin
  if not public.is_admin() then
    raise exception 'Shudhu admin-i number dekhte parbe';
  end if;
  if p_reason is null or char_length(trim(p_reason)) < 3 then
    raise exception 'Number dekhar karon likhte hobe';
  end if;
  if p_table = 'donors' then
    select mobile, gender into v_mobile, v_gender from public.donors where id = p_id;
  elsif p_table = 'receivers' then
    select mobile, gender into v_mobile, v_gender from public.receivers where id = p_id;
  else
    raise exception 'Bhull table';
  end if;
  if v_mobile is null then raise exception 'User pawa jayni'; end if;
  perform public.log_audit('mobile_revealed', p_table, p_id::text,
    jsonb_build_object('gender', v_gender, 'reason', trim(p_reason)));
  return v_mobile;
end $$;

-- ------------------------------------------------------------
-- 8) Public donor view: restricted / deleted / demo baad.
--    Column order ager motoi rekhe sheshe current_city/area jog.
--    Live view-er order alada hole replace fail korte pare — tokhon
--    migration thambe na, NOTICE ashbe; view haate thik korte hobe.
-- ------------------------------------------------------------
do $$ begin
  execute $view$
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
      (exists (select 1 from public.admins a where a.user_id = d.user_id and coalesce(a.active,true))
         or coalesce(d.is_admin, false)) as is_admin,
      coalesce((
        select array_agg(distinct s order by s) from (
          select s.slug as s from unnest(coalesce(d.special_badges,'{}')) as s(slug)
          where not exists (select 1 from public.special_badge_defs b
                             where b.slug = s.slug and not b.active)
          union
          select a.slug from public.donor_special_badges a
            join public.special_badge_defs b on b.slug = a.slug and b.active
           where a.donor_id = d.id
        ) u), '{}') as special_badges,
      d.current_city,
      d.current_area
    from public.donors d
    where d.status = 'verified'
      and d.deleted_at is null
      and coalesce(d.is_demo,false) = false
      and (d.restricted_at is null
           or (d.restricted_until is not null and d.restricted_until <= now()))
  $view$;
exception when others then
  raise notice 'donor_public view update hoy ni (%). Live view-er column order dekhe haate recreate korun — restricted/demo/deleted baad dewa ongsho-ta obosshoi rakhben.', sqlerrm;
end $$;

-- ------------------------------------------------------------
-- 9) RLS + grants
-- ------------------------------------------------------------
alter table public.donors enable row level security;
alter table public.receivers enable row level security;
alter table public.requests enable row level security;
alter table public.guest_responses enable row level security;
alter table public.notices enable row level security;
alter table public.admins enable row level security;
alter table public.donations enable row level security;
alter table public.reports enable row level security;
alter table public.special_badge_defs enable row level security;
alter table public.donor_special_badges enable row level security;
alter table public.audit_logs enable row level security;

drop policy if exists donors_public_insert on public.donors;
create policy donors_public_insert on public.donors
  for insert to anon, authenticated
  with check (status = 'pending' and total_donations = 0
              and coalesce(is_demo,false) = false and deleted_at is null
              and restricted_at is null and coalesce(is_admin,false) = false
              and coalesce(special_badges,'{}') = '{}' and coalesce(warning_count,0) = 0);
drop policy if exists donors_admin_all on public.donors;
create policy donors_admin_all on public.donors
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists donors_own_select on public.donors;
create policy donors_own_select on public.donors
  for select to authenticated using (user_id = auth.uid() and deleted_at is null);
drop policy if exists donors_own_update on public.donors;
create policy donors_own_update on public.donors
  for update to authenticated using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists receivers_public_insert on public.receivers;
create policy receivers_public_insert on public.receivers
  for insert to anon, authenticated
  with check (status = 'pending' and coalesce(is_demo,false) = false
              and deleted_at is null and restricted_at is null
              and coalesce(warning_count,0) = 0);
drop policy if exists receivers_admin_all on public.receivers;
create policy receivers_admin_all on public.receivers
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists receivers_own_select on public.receivers;
create policy receivers_own_select on public.receivers
  for select to authenticated using (user_id = auth.uid() and deleted_at is null);
drop policy if exists receivers_own_update on public.receivers;
create policy receivers_own_update on public.receivers
  for update to authenticated using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- Emergency request: sathe sathe publish (active), admin hide/manage.
drop policy if exists requests_public_insert on public.requests;
create policy requests_public_insert on public.requests
  for insert to anon, authenticated
  with check (status = 'active' and coalesce(is_demo,false) = false
              and deleted_at is null
              and (user_id is null or user_id = auth.uid()));
drop policy if exists requests_public_read on public.requests;
create policy requests_public_read on public.requests
  for select to anon, authenticated
  using (status in ('active','donor_found') and expires_at > now()
         and deleted_at is null and coalesce(is_demo,false) = false);
drop policy if exists requests_admin_all on public.requests;
create policy requests_admin_all on public.requests
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists guest_public_insert on public.guest_responses;
create policy guest_public_insert on public.guest_responses
  for insert to anon, authenticated
  with check (coalesce(is_demo,false) = false and deleted_at is null);
drop policy if exists guest_admin_all on public.guest_responses;
create policy guest_admin_all on public.guest_responses
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists notices_public_read on public.notices;
create policy notices_public_read on public.notices
  for select to anon, authenticated
  using (active and deleted_at is null);
drop policy if exists notices_admin_all on public.notices;
create policy notices_admin_all on public.notices
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Admins list admin-ra dekhte parbe; role bodol shudhu RPC diye (super).
drop policy if exists admins_read on public.admins;
create policy admins_read on public.admins
  for select to authenticated using (public.is_admin());

drop policy if exists donations_admin_all on public.donations;
create policy donations_admin_all on public.donations
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists donations_own_select on public.donations;
create policy donations_own_select on public.donations
  for select to authenticated using (exists (
    select 1 from public.donors d
     where d.id = donations.donor_id and d.user_id = auth.uid()));

-- Report: keu report korte parbe (open hishebe), queue shudhu admin.
drop policy if exists reports_public_insert on public.reports;
create policy reports_public_insert on public.reports
  for insert to anon, authenticated
  with check (status = 'open' and coalesce(is_demo,false) = false
              and action_taken is null and reviewed_by is null);
drop policy if exists reports_admin_all on public.reports;
create policy reports_admin_all on public.reports
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists badge_defs_public_read on public.special_badge_defs;
create policy badge_defs_public_read on public.special_badge_defs
  for select to anon, authenticated using (active);
drop policy if exists badge_defs_admin_all on public.special_badge_defs;
create policy badge_defs_admin_all on public.special_badge_defs
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists donor_badges_admin_all on public.donor_special_badges;
create policy donor_badges_admin_all on public.donor_special_badges
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists donor_badges_own_select on public.donor_special_badges;
create policy donor_badges_own_select on public.donor_special_badges
  for select to authenticated using (exists (
    select 1 from public.donors d
     where d.id = donor_special_badges.donor_id and d.user_id = auth.uid()));

-- Audit: admin porte parbe; lekha trigger/RPC/log_audit diye.
-- Update/delete policy nai — audit bodlano/mucha jabe na.
drop policy if exists audit_admin_read on public.audit_logs;
create policy audit_admin_read on public.audit_logs
  for select to authenticated using (public.is_admin());

grant select on public.donor_public to anon, authenticated;
grant insert on public.donors to anon, authenticated;
grant insert on public.receivers to anon, authenticated;
grant select, insert on public.requests to anon, authenticated;
grant insert on public.guest_responses to anon, authenticated;
grant select on public.notices to anon, authenticated;
grant insert on public.reports to anon, authenticated;
grant select on public.special_badge_defs to anon, authenticated;
grant select, insert, update, delete on public.donors, public.receivers,
  public.requests, public.guest_responses, public.notices,
  public.donations, public.reports, public.special_badge_defs,
  public.donor_special_badges to authenticated;
grant select on public.admins, public.audit_logs to authenticated;
grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.is_super_admin() to authenticated;
grant execute on function public.current_admin_role() to authenticated;
grant execute on function public.log_audit(text,text,text,jsonb) to authenticated;
grant execute on function public.admin_unverify(text,uuid,text) to authenticated;
grant execute on function public.admin_set_admin_role(text,text,boolean) to authenticated;
grant execute on function public.admin_reveal_mobile(text,uuid,text) to authenticated;

-- ============================================================
-- Run shesh hole check korun:
--   select email, role, active from public.admins;
-- Owner-er row-te role = 'super_admin' thakte hobe. Na thakle:
--   update public.admins set role='super_admin'
--    where lower(email) = 'mssujonsarkar1@gmail.com';
-- ============================================================
