-- ============================================================
-- DawaiSathi — COMPLETE HARDENED SCHEMA
-- Non-destructive & idempotent for fresh Supabase setup.
-- Creates: users, explanations, profiles, callback_requests, chats.
-- ============================================================


-- ============================================================
-- SHARED HELPERS
-- ============================================================
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql set search_path = public;

-- Returns true ONLY for server service_role JWTs or direct SQL Editor/admin
-- sessions. Uses session_user (immutable under SECURITY DEFINER) and checks
-- JWT role claims first so PostgREST 'authenticated'/'anon' sessions never
-- bypass protection triggers.
create or replace function public.is_server_admin()
returns boolean as $$
declare
  jwt_role text;
begin
  jwt_role := coalesce(
    nullif(auth.role(), ''),
    nullif(current_setting('request.jwt.claim.role', true), '')
  );

  if jwt_role = 'service_role' then
    return true;
  end if;

  if jwt_role is not null then
    return false;
  end if;

  return session_user in ('postgres', 'supabase_admin');
end;
$$ language plpgsql stable set search_path = public;


-- ============================================================
-- 1. USERS (patient metadata & server-managed usage count)
-- ============================================================
create table if not exists public.users (
  id                uuid        references auth.users(id) on delete cascade primary key,
  phone             text        unique,
  explanation_count integer     not null default 0 check (explanation_count >= 0),
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

alter table public.users enable row level security;

drop policy if exists "Users can view own profile" on public.users;
create policy "Users can view own profile"
  on public.users for select
  using (auth.uid() = id);

drop policy if exists "Users can insert own profile" on public.users;
create policy "Users can insert own profile"
  on public.users for insert
  with check (auth.uid() = id and explanation_count = 0);

drop policy if exists "Users can update own profile" on public.users;
create policy "Users can update own profile"
  on public.users for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

create or replace function public.protect_users_fields()
returns trigger as $$
begin
  if public.is_server_admin() then
    return new;
  end if;

  if new.id is distinct from old.id
     or new.created_at is distinct from old.created_at
     or new.explanation_count is distinct from old.explanation_count then
    raise exception 'id, created_at, and explanation_count can only be modified by the server';
  end if;

  return new;
end;
$$ language plpgsql security invoker set search_path = public;

drop trigger if exists users_updated_at on public.users;
create trigger users_updated_at
  before update on public.users
  for each row execute function public.handle_updated_at();

drop trigger if exists users_protect_fields on public.users;
create trigger users_protect_fields
  before update on public.users
  for each row execute function public.protect_users_fields();


-- ============================================================
-- 2. PROFILES (role & pharmacist metadata — strictly protected)
-- ============================================================
create table if not exists public.profiles (
  id           uuid        references auth.users(id) on delete cascade primary key,
  role         text        not null default 'patient'
                           check (role in ('patient', 'pharmacist', 'admin')),
  full_name    text,
  phone        text,
  languages    text[]      not null default '{}',
  is_available boolean     not null default false,
  created_at   timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

-- No client INSERT policy on profiles; rows are created securely by
-- handle_new_user() on auth.users signup or by service_role/admin.

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Prevent self-escalation of role, languages, or pharmacist availability
create or replace function public.protect_profile_privilege_fields()
returns trigger as $$
begin
  if public.is_server_admin() then
    return new;
  end if;

  if tg_op = 'INSERT' then
    if new.role <> 'patient'
       or coalesce(array_length(new.languages, 1), 0) > 0
       or new.is_available = true then
      raise exception 'Unauthorized profile privilege fields on insert';
    end if;
    return new;
  end if;

  if new.id is distinct from old.id
     or new.created_at is distinct from old.created_at then
    raise exception 'Immutable profile fields cannot be modified';
  end if;

  if new.role is distinct from old.role then
    raise exception 'Profile role can only be changed by an administrator';
  end if;

  if new.languages is distinct from old.languages then
    raise exception 'Assigned languages can only be changed by an administrator';
  end if;

  if new.is_available is distinct from old.is_available
     and old.role not in ('pharmacist', 'admin') then
    raise exception 'Only pharmacists can change availability';
  end if;

  return new;
end;
$$ language plpgsql security invoker set search_path = public;

drop trigger if exists profiles_protect_privileges on public.profiles;
create trigger profiles_protect_privileges
  before insert or update on public.profiles
  for each row execute function public.protect_profile_privilege_fields();


-- ============================================================
-- 3. AUTO-CREATE USER & PATIENT PROFILE ON SIGNUP
-- ============================================================
-- SECURITY DEFINER is required here because auth.users inserts run before
-- the new user holds an authenticated session; this function never calls
-- is_server_admin() and always initializes role = 'patient'.
create or replace function public.handle_new_user()
returns trigger as $$
declare
  derived_name text;
begin
  derived_name := coalesce(
    nullif(trim(new.raw_user_meta_data->>'full_name'), ''),
    nullif(trim(new.raw_user_meta_data->>'name'), '')
  );

  insert into public.users (id, phone, explanation_count)
  values (new.id, new.phone, 0)
  on conflict (id) do nothing;

  insert into public.profiles (id, role, full_name, phone, languages, is_available)
  values (new.id, 'patient', derived_name, new.phone, '{}', false)
  on conflict (id) do nothing;

  return new;
end;
$$ language plpgsql security definer set search_path = public;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();


-- ============================================================
-- 4. EXPLANATIONS (cloud history of medicine lookups)
-- ============================================================
create table if not exists public.explanations (
  id               uuid        default gen_random_uuid() primary key,
  user_id          uuid        references public.users(id) on delete cascade not null,
  medicine_name    text        not null,
  language         text        not null,
  explanation_text text        not null,
  created_at       timestamptz not null default now()
);

alter table public.explanations enable row level security;

drop policy if exists "Users can view own explanations" on public.explanations;
create policy "Users can view own explanations"
  on public.explanations for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own explanations" on public.explanations;
create policy "Users can insert own explanations"
  on public.explanations for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own explanations" on public.explanations;
create policy "Users can delete own explanations"
  on public.explanations for delete
  using (auth.uid() = user_id);

create index if not exists explanations_user_id_created_at_idx
  on public.explanations(user_id, created_at desc);


-- ============================================================
-- 5. CALLBACK REQUESTS (patient <-> pharmacist)
-- ============================================================
create table if not exists public.callback_requests (
  id            uuid        default gen_random_uuid() primary key,
  patient_id    uuid        references auth.users(id) on delete cascade not null,
  patient_phone text,
  medicine_name text        not null,
  language      text        not null,
  explanation   text,
  status        text        not null default 'pending'
                            check (status in ('pending', 'accepted', 'completed', 'cancelled')),
  pharmacist_id uuid        references auth.users(id) on delete set null,
  created_at    timestamptz not null default now(),
  accepted_at   timestamptz,
  called_at     timestamptz
);

alter table public.callback_requests enable row level security;

drop policy if exists "Patients can view own requests" on public.callback_requests;
create policy "Patients can view own requests"
  on public.callback_requests for select
  using (auth.uid() = patient_id);

drop policy if exists "Patients can insert own requests" on public.callback_requests;
create policy "Patients can insert own requests"
  on public.callback_requests for insert
  with check (
    auth.uid() = patient_id
    and status = 'pending'
    and pharmacist_id is null
    and accepted_at is null
    and called_at is null
  );

drop policy if exists "Patients can cancel own pending requests" on public.callback_requests;
create policy "Patients can cancel own pending requests"
  on public.callback_requests for update
  using (auth.uid() = patient_id and status = 'pending')
  with check (
    auth.uid() = patient_id
    and status = 'cancelled'
    and pharmacist_id is null
  );

drop policy if exists "Pharmacists can view relevant requests" on public.callback_requests;
create policy "Pharmacists can view relevant requests"
  on public.callback_requests for select
  using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid()
        and p.role in ('pharmacist', 'admin')
        and (
          (
            status = 'pending'
            and (
              p.role = 'admin'
              or lower(language) = any(select lower(l) from unnest(p.languages) as l)
            )
          )
          or pharmacist_id = auth.uid()
        )
    )
  );

drop policy if exists "Pharmacists can update requests" on public.callback_requests;
create policy "Pharmacists can update requests"
  on public.callback_requests for update
  using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid()
        and p.role in ('pharmacist', 'admin')
        and (
          (
            status = 'pending'
            and pharmacist_id is null
            and (
              p.role = 'admin'
              or lower(language) = any(select lower(l) from unnest(p.languages) as l)
            )
          )
          or (status = 'accepted' and pharmacist_id = auth.uid())
        )
    )
  )
  with check (
    pharmacist_id = auth.uid()
    and status in ('accepted', 'completed', 'cancelled')
  );

-- Enforce strict state transitions & immutable request metadata
create or replace function public.validate_callback_request_update()
returns trigger as $$
declare
  actor_role text;
  actor_langs text[];
begin
  if public.is_server_admin() then
    return new;
  end if;

  if new.id is distinct from old.id
     or new.patient_id is distinct from old.patient_id
     or new.patient_phone is distinct from old.patient_phone
     or new.medicine_name is distinct from old.medicine_name
     or new.language is distinct from old.language
     or new.explanation is distinct from old.explanation
     or new.created_at is distinct from old.created_at then
    raise exception 'Callback request details cannot be modified after creation';
  end if;

  if old.status in ('completed', 'cancelled') then
    raise exception 'Completed or cancelled requests cannot be modified';
  end if;

  -- Patient cancelling their own pending request (works even if patient also has another role)
  if auth.uid() = old.patient_id
     and old.status = 'pending'
     and new.status = 'cancelled'
     and new.pharmacist_id is null then
    return new;
  end if;

  select role, languages into actor_role, actor_langs
  from public.profiles
  where id = auth.uid();

  if actor_role not in ('pharmacist', 'admin') then
    raise exception 'Only authorized pharmacists can accept or complete requests';
  end if;

  if old.status = 'pending' then
    if new.status <> 'accepted'
       or new.pharmacist_id is distinct from auth.uid()
       or old.pharmacist_id is not null then
      raise exception 'Pending requests can only transition to accepted by the accepting pharmacist';
    end if;
    if actor_role <> 'admin' and old.patient_id = auth.uid() then
      raise exception 'Pharmacists cannot accept their own patient requests';
    end if;
    if actor_role <> 'admin'
       and not (lower(old.language) = any(select lower(l) from unnest(coalesce(actor_langs, '{}')) as l)) then
      raise exception 'Pharmacist is not assigned to this request language';
    end if;
    new.accepted_at := coalesce(new.accepted_at, now());
    return new;
  end if;

  if old.status = 'accepted' then
    if old.pharmacist_id is distinct from auth.uid() then
      raise exception 'Only the assigned pharmacist can update this consultation';
    end if;
    if new.status not in ('completed', 'cancelled')
       or new.pharmacist_id is distinct from old.pharmacist_id
       or new.accepted_at is distinct from old.accepted_at then
      raise exception 'Invalid state transition from accepted request';
    end if;
    if new.status = 'completed' then
      new.called_at := coalesce(new.called_at, now());
    end if;
    return new;
  end if;

  raise exception 'Invalid callback request transition';
end;
$$ language plpgsql security invoker set search_path = public;

drop trigger if exists callback_requests_validate_update on public.callback_requests;
create trigger callback_requests_validate_update
  before update on public.callback_requests
  for each row execute function public.validate_callback_request_update();

create index if not exists callback_requests_status_language_idx
  on public.callback_requests(status, language);
create index if not exists callback_requests_pharmacist_id_idx
  on public.callback_requests(pharmacist_id);
create index if not exists callback_requests_patient_id_idx
  on public.callback_requests(patient_id, created_at desc);


-- ============================================================
-- 6. CHATS (pharmacist <-> patient messages)
-- ============================================================
create table if not exists public.chats (
  id                  uuid        default gen_random_uuid() primary key,
  callback_request_id uuid        references public.callback_requests(id) on delete cascade not null,
  sender_id           uuid        references auth.users(id) on delete cascade not null,
  sender_role         text        not null check (sender_role in ('patient', 'pharmacist')),
  message             text        not null check (char_length(trim(message)) > 0),
  created_at          timestamptz not null default now()
);

alter table public.chats enable row level security;

drop policy if exists "Chat participants can read" on public.chats;
create policy "Chat participants can read"
  on public.chats for select
  using (
    exists (
      select 1 from public.callback_requests cr
      where cr.id = callback_request_id
        and (cr.patient_id = auth.uid() or cr.pharmacist_id = auth.uid())
    )
  );

drop policy if exists "Authenticated users can insert" on public.chats;
drop policy if exists "Authorized participants can send messages" on public.chats;
create policy "Authorized participants can send messages"
  on public.chats for insert
  with check (
    auth.uid() = sender_id
    and (
      (
        sender_role = 'patient'
        and exists (
          select 1 from public.callback_requests cr
          where cr.id = callback_request_id
            and cr.patient_id = auth.uid()
            and cr.status in ('pending', 'accepted')
        )
      )
      or (
        sender_role = 'pharmacist'
        and exists (
          select 1 from public.callback_requests cr
          join public.profiles p on p.id = auth.uid()
          where cr.id = callback_request_id
            and cr.pharmacist_id = auth.uid()
            and cr.status = 'accepted'
            and p.role in ('pharmacist', 'admin')
        )
      )
    )
  );

create index if not exists chats_callback_request_id_idx
  on public.chats(callback_request_id, created_at asc);


-- ============================================================
-- 7. REALTIME (idempotent publication setup)
-- ============================================================
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'callback_requests'
  ) then
    alter publication supabase_realtime add table public.callback_requests;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'chats'
  ) then
    alter publication supabase_realtime add table public.chats;
  end if;
exception
  when undefined_object then null;
end $$;


-- ============================================================
-- 8. TABLE PRIVILEGES (least-privilege grants alongside RLS)
-- ============================================================
grant usage on schema public to authenticated, service_role;

grant all privileges on table
  public.users,
  public.profiles,
  public.explanations,
  public.callback_requests,
  public.chats
to service_role;

grant select, insert, update on table public.users to authenticated;
grant select, update on table public.profiles to authenticated;
grant select, insert, delete on table public.explanations to authenticated;
grant select, insert, update on table public.callback_requests to authenticated;
grant select, insert on table public.chats to authenticated;

revoke all on table
  public.users,
  public.profiles,
  public.explanations,
  public.callback_requests,
  public.chats
from anon;


-- ============================================================
-- 9. ONBOARD A PHARMACIST (run manually in SQL Editor as admin)
-- ============================================================
-- Step 1: find user UUID after they sign in:
--   select id, email from auth.users where email = 'pharmacist@example.com';
-- Step 2: promote their profile:
--   insert into public.profiles (id, role, full_name, languages, is_available)
--   values ('their-uuid', 'pharmacist', 'Dr. Name', array['hindi', 'english'], false)
--   on conflict (id) do update
--     set role = excluded.role,
--         full_name = excluded.full_name,
--         languages = excluded.languages;
