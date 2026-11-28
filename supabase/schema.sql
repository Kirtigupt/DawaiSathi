-- DawaiSathi (दवाई साथी) Database Schema
-- Note: For new installs, run supabase/fresh-schema.sql which includes
-- users, explanations, profiles, callback_requests, and chats.

create table if not exists public.users (
  id                uuid        references auth.users(id) on delete cascade primary key,
  phone             text        unique,
  explanation_count integer     not null default 0,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger users_updated_at
  before update on public.users
  for each row execute function public.handle_updated_at();

create table if not exists public.explanations (
  id               uuid        default gen_random_uuid() primary key,
  user_id          uuid        references public.users(id) on delete cascade not null,
  medicine_name    text        not null,
  language         text        not null,
  explanation_text text        not null,
  created_at       timestamptz not null default now()
);

create index if not exists explanations_user_id_created_at_idx
  on public.explanations(user_id, created_at desc);

alter table public.users        enable row level security;
alter table public.explanations enable row level security;

create policy "Users can view own profile"
  on public.users for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.users for update
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.users for insert
  with check (auth.uid() = id);

create policy "Users can view own explanations"
  on public.explanations for select
  using (auth.uid() = user_id);

create policy "Users can insert own explanations"
  on public.explanations for insert
  with check (auth.uid() = user_id);

create policy "Users can delete own explanations"
  on public.explanations for delete
  using (auth.uid() = user_id);

create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.users (id, phone, explanation_count)
  values (new.id, new.phone, 0)
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
