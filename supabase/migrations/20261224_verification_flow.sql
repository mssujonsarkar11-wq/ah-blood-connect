-- ============================================================
-- AH Blood Connect — Verification flow (2026-12-24)
-- Supabase Dashboard > SQL Editor-e EKBAAR run korun. Idempotent.
-- Flow: pending -> approved (website-e ache, Verified NA)
--       -> user Verified abedon -> verified (tick + badge).
-- ============================================================

-- 1) Notun column: Verified abedon + admin manual badge
alter table public.donors add column if not exists verification_applied_at timestamptz;
alter table public.receivers add column if not exists verification_applied_at timestamptz;
alter table public.donors add column if not exists manual_badges text[] not null default '{}';

-- 2) Status-e 'approved' jog (pending/approved/verified/paused/rejected)
do $$ declare c text;
begin
  select conname into c from pg_constraint
   where conrelid='public.donors'::regclass and contype='c'
     and pg_get_constraintdef(oid) ilike '%status%';
  if c is not null then execute format('alter table public.donors drop constraint %I', c); end if;
  if not exists (select 1 from pg_constraint where conname='donors_status_check') then
    alter table public.donors add constraint donors_status_check
      check (status in ('pending','approved','verified','paused','rejected'));
  end if;
  select conname into c from pg_constraint
   where conrelid='public.receivers'::regclass and contype='c'
     and pg_get_constraintdef(oid) ilike '%status%';
  if c is not null then execute format('alter table public.receivers drop constraint %I', c); end if;
  if not exists (select 1 from pg_constraint where conname='receivers_status_check') then
    alter table public.receivers add constraint receivers_status_check
      check (status in ('pending','approved','verified','paused','rejected'));
  end if;
end $$;

-- 3) Unverify hole pending na, approved (website-e thakbe, Verified na)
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
    update public.donors set status='approved', status_reason=trim(p_reason),
      verification_applied_at=null where id=p_id and status='verified';
  elsif p_table = 'receivers' then
    update public.receivers set status='approved', status_reason=trim(p_reason),
      verification_applied_at=null where id=p_id and status='verified';
  else raise exception 'Bhull table'; end if;
  if not found then raise exception 'Verified user pawa jayni'; end if;
end $$;

-- 4) Guard: user nije status/badge bodlate parbe na; shudhu approved
--    obosthay Verified abedon (verification_applied_at) dite parbe.
create or replace function public.guard_donor_self_update()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return new; end if;
  if public.is_admin() then
    if old.status='verified' and new.status<>'verified'
       and not public.is_super_admin() then
      raise exception 'Verified tule newa (unverify) shudhu super admin parbe';
    end if;
    if new.status='verified' and old.status<>'verified' then
      new.verified_at:=now(); new.verified_by:=auth.uid();
      new.verification_applied_at:=null;
    end if;
    if new.deleted_at is not null and old.deleted_at is null then
      new.deleted_by:=auth.uid();
    end if;
    if new.restricted_at is not null
       and (old.restricted_at is distinct from new.restricted_at
            or old.restricted_until is distinct from new.restricted_until) then
      new.restricted_by:=auth.uid();
    end if;
  else
    if old.restricted_at is not null
       and (old.restricted_until is null or old.restricted_until > now()) then
      raise exception 'Apnar account-e simaboddhta ache, admin-er sathe jogajog korun';
    end if;
    if old.deleted_at is not null then
      raise exception 'Ei account bondho kora ache';
    end if;
    -- Verified abedon: approved holei, ekbar-i
    if old.status='approved' and old.verification_applied_at is null
       and new.verification_applied_at is not null then
      new.verification_applied_at:=now();
    else
      new.verification_applied_at:=old.verification_applied_at;
    end if;
    new.status:=old.status;
    new.total_donations:=old.total_donations;
    new.last_donation_date:=old.last_donation_date;
    new.mobile:=old.mobile;
    new.is_admin:=old.is_admin;
    new.is_demo:=old.is_demo;
    new.special_badges:=old.special_badges;
    new.manual_badges:=old.manual_badges;
    new.deleted_at:=old.deleted_at; new.deleted_by:=old.deleted_by;
    new.delete_reason:=old.delete_reason;
    new.restricted_at:=old.restricted_at;
    new.restricted_until:=old.restricted_until;
    new.restriction_reason:=old.restriction_reason;
    new.restricted_by:=old.restricted_by;
    new.status_reason:=old.status_reason;
    new.verified_at:=old.verified_at; new.verified_by:=old.verified_by;
    new.warning_count:=old.warning_count;
    if old.user_id is not null then new.user_id:=old.user_id; end if;
  end if;
  new.updated_at:=now();
  return new;
end $$;
drop trigger if exists donors_guard_self_update on public.donors;
create trigger donors_guard_self_update before update on public.donors
  for each row execute function public.guard_donor_self_update();

create or replace function public.guard_receiver_self_update()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return new; end if;
  if public.is_admin() then
    if old.status='verified' and new.status<>'verified'
       and not public.is_super_admin() then
      raise exception 'Verified tule newa (unverify) shudhu super admin parbe';
    end if;
    if new.status='verified' and old.status<>'verified' then
      new.verified_at:=now(); new.verified_by:=auth.uid();
      new.verification_applied_at:=null;
    end if;
    if new.deleted_at is not null and old.deleted_at is null then
      new.deleted_by:=auth.uid();
    end if;
    if new.restricted_at is not null
       and (old.restricted_at is distinct from new.restricted_at
            or old.restricted_until is distinct from new.restricted_until) then
      new.restricted_by:=auth.uid();
    end if;
  else
    if old.restricted_at is not null
       and (old.restricted_until is null or old.restricted_until > now()) then
      raise exception 'Apnar account-e simaboddhta ache, admin-er sathe jogajog korun';
    end if;
    if old.deleted_at is not null then
      raise exception 'Ei account bondho kora ache';
    end if;
    if old.status='approved' and old.verification_applied_at is null
       and new.verification_applied_at is not null then
      new.verification_applied_at:=now();
    else
      new.verification_applied_at:=old.verification_applied_at;
    end if;
    new.status:=old.status;
    new.mobile:=old.mobile;
    new.is_demo:=old.is_demo;
    new.deleted_at:=old.deleted_at; new.deleted_by:=old.deleted_by;
    new.delete_reason:=old.delete_reason;
    new.restricted_at:=old.restricted_at;
    new.restricted_until:=old.restricted_until;
    new.restriction_reason:=old.restriction_reason;
    new.restricted_by:=old.restricted_by;
    new.status_reason:=old.status_reason;
    new.verified_at:=old.verified_at; new.verified_by:=old.verified_by;
    new.warning_count:=old.warning_count;
    if old.user_id is not null then new.user_id:=old.user_id; end if;
  end if;
  new.updated_at:=now();
  return new;
end $$;
drop trigger if exists receivers_guard_self_update on public.receivers;
create trigger receivers_guard_self_update before update on public.receivers
  for each row execute function public.guard_receiver_self_update();

-- 5) Public view: approved + verified duijon-i dekhabe.
--    is_verified diye site tick/badge bujhbe. Column sheshe jog.
create or replace view public.donor_public as
select
  d.id, d.name, d.blood_group, d.gender, d.district, d.upazila, d.area,
  d.last_donation_date, d.total_donations, d.platelet_willing, d.note, d.photo_url,
  d.available,
  case when d.gender='female' or d.hide_number then null else d.mobile end as mobile,
  case when d.gender='female' or d.hide_number then null else coalesce(d.whatsapp,d.mobile) end as whatsapp,
  (d.gender='female' or d.hide_number) as contact_via_admin,
  case when d.gender='female' then 120 else 90 end as gap_days,
  case when d.last_donation_date is null then null
       else d.last_donation_date + (case when d.gender='female' then 120 else 90 end) end as next_eligible_date,
  (d.available and (d.last_donation_date is null
     or d.last_donation_date <= current_date - (case when d.gender='female' then 120 else 90 end))) as ready,
  (exists (select 1 from public.admins a where a.user_id=d.user_id and coalesce(a.active,true))
     or coalesce(d.is_admin,false)) as is_admin,
  coalesce((
    select array_agg(distinct s order by s) from (
      select s.slug as s from unnest(coalesce(d.special_badges,'{}')) as s(slug)
      where not exists (select 1 from public.special_badge_defs b
                         where b.slug=s.slug and not b.active)
      union
      select a.slug from public.donor_special_badges a
        join public.special_badge_defs b on b.slug=a.slug and b.active
       where a.donor_id=d.id
    ) u), '{}') as special_badges,
  d.current_city,
  d.current_area,
  (d.status='verified') as is_verified,
  d.status,
  coalesce(d.manual_badges,'{}') as manual_badges
from public.donors d
where d.status in ('approved','verified')
  and d.deleted_at is null
  and coalesce(d.is_demo,false)=false
  and (d.restricted_at is null
       or (d.restricted_until is not null and d.restricted_until <= now()));
grant select on public.donor_public to anon, authenticated;
