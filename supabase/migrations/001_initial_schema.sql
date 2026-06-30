-- Jornada BB - Supabase schema
-- Fase 2: estrutura de banco, RLS e policies.
-- Execute este arquivo no SQL Editor do Supabase ou via Supabase CLI.

create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.players (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  checkout_url text,
  support_whatsapp text,
  public_domain text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.players(id) on delete restrict,
  auth_user_id uuid references auth.users(id) on delete set null,
  name text,
  email text not null,
  phone text,
  status text not null default 'active',
  access_status text not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint students_player_email_unique unique (player_id, email),
  constraint students_status_check check (status in ('active', 'inactive', 'blocked', 'cancelled')),
  constraint students_access_status_check check (access_status in ('active', 'inactive', 'blocked', 'expired', 'pending'))
);

create table if not exists public.purchases (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.players(id) on delete restrict,
  student_id uuid references public.students(id) on delete set null,
  buyer_name text,
  buyer_email text,
  buyer_phone text,
  product_name text,
  checkout_provider text,
  transaction_id text,
  status text,
  raw_payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.student_progress (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  auth_user_id uuid not null references auth.users(id) on delete cascade,
  progress_key text not null,
  progress_data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint student_progress_student_key_unique unique (student_id, progress_key)
);

create table if not exists public.user_profiles (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  auth_user_id uuid not null references auth.users(id) on delete cascade,
  study_profile jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint user_profiles_student_unique unique (student_id),
  constraint user_profiles_auth_user_unique unique (auth_user_id)
);

create unique index if not exists purchases_transaction_id_unique
  on public.purchases (transaction_id)
  where transaction_id is not null;

create index if not exists players_slug_idx on public.players (slug);
create index if not exists players_active_idx on public.players (active);

create index if not exists students_email_idx on public.students (lower(email));
create index if not exists students_player_id_idx on public.students (player_id);
create index if not exists students_auth_user_id_idx on public.students (auth_user_id);
create index if not exists students_access_status_idx on public.students (access_status);

create index if not exists purchases_player_id_idx on public.purchases (player_id);
create index if not exists purchases_student_id_idx on public.purchases (student_id);
create index if not exists purchases_buyer_email_idx on public.purchases (lower(buyer_email));
create index if not exists purchases_transaction_id_idx on public.purchases (transaction_id);
create index if not exists purchases_created_at_idx on public.purchases (created_at desc);

create index if not exists student_progress_student_id_idx on public.student_progress (student_id);
create index if not exists student_progress_auth_user_id_idx on public.student_progress (auth_user_id);
create index if not exists student_progress_key_idx on public.student_progress (progress_key);

create index if not exists user_profiles_student_id_idx on public.user_profiles (student_id);
create index if not exists user_profiles_auth_user_id_idx on public.user_profiles (auth_user_id);

drop trigger if exists set_players_updated_at on public.players;
create trigger set_players_updated_at
before update on public.players
for each row
execute function public.set_updated_at();

drop trigger if exists set_students_updated_at on public.students;
create trigger set_students_updated_at
before update on public.students
for each row
execute function public.set_updated_at();

drop trigger if exists set_student_progress_updated_at on public.student_progress;
create trigger set_student_progress_updated_at
before update on public.student_progress
for each row
execute function public.set_updated_at();

drop trigger if exists set_user_profiles_updated_at on public.user_profiles;
create trigger set_user_profiles_updated_at
before update on public.user_profiles
for each row
execute function public.set_updated_at();

alter table public.players enable row level security;
alter table public.students enable row level security;
alter table public.purchases enable row level security;
alter table public.student_progress enable row level security;
alter table public.user_profiles enable row level security;

drop policy if exists "Authenticated users can read active players" on public.players;
create policy "Authenticated users can read active players"
on public.players
for select
to authenticated
using (active = true);

drop policy if exists "Students can read own student record" on public.students;
create policy "Students can read own student record"
on public.students
for select
to authenticated
using (auth_user_id = auth.uid());

create or replace function public.create_free_student(
  player_slug text default 'jornada-bb',
  student_name text default null
)
returns public.students
language plpgsql
security definer
set search_path = public
as $$
declare
  selected_player_id uuid;
  selected_email text;
  created_student public.students;
begin
  if auth.uid() is null then
    raise exception 'AUTH_REQUIRED';
  end if;

  selected_email := auth.email();
  if selected_email is null or length(trim(selected_email)) = 0 then
    raise exception 'AUTH_EMAIL_REQUIRED';
  end if;

  select id
    into selected_player_id
  from public.players
  where slug = player_slug
    and active = true
  limit 1;

  if selected_player_id is null then
    raise exception 'PLAYER_NOT_FOUND';
  end if;

  insert into public.students (
    player_id,
    auth_user_id,
    name,
    email,
    status,
    access_status
  )
  values (
    selected_player_id,
    auth.uid(),
    nullif(trim(coalesce(student_name, '')), ''),
    lower(selected_email),
    'active',
    'pending'
  )
  on conflict (player_id, email) do update
  set
    auth_user_id = coalesce(public.students.auth_user_id, excluded.auth_user_id),
    name = coalesce(excluded.name, public.students.name),
    status = 'active',
    updated_at = now()
  where public.students.auth_user_id is null
     or public.students.auth_user_id = auth.uid()
  returning * into created_student;

  if created_student.id is null then
    raise exception 'STUDENT_EMAIL_ALREADY_LINKED';
  end if;

  return created_student;
end;
$$;

grant execute on function public.create_free_student(text, text) to authenticated;

drop policy if exists "Students can read own purchases" on public.purchases;
create policy "Students can read own purchases"
on public.purchases
for select
to authenticated
using (
  exists (
    select 1
    from public.students s
    where s.id = purchases.student_id
      and s.auth_user_id = auth.uid()
  )
);

drop policy if exists "Students can read own progress" on public.student_progress;
create policy "Students can read own progress"
on public.student_progress
for select
to authenticated
using (auth_user_id = auth.uid());

drop policy if exists "Students can insert own progress" on public.student_progress;
create policy "Students can insert own progress"
on public.student_progress
for insert
to authenticated
with check (
  auth_user_id = auth.uid()
  and exists (
    select 1
    from public.students s
    where s.id = student_progress.student_id
      and s.auth_user_id = auth.uid()
  )
);

drop policy if exists "Students can update own progress" on public.student_progress;
create policy "Students can update own progress"
on public.student_progress
for update
to authenticated
using (auth_user_id = auth.uid())
with check (
  auth_user_id = auth.uid()
  and exists (
    select 1
    from public.students s
    where s.id = student_progress.student_id
      and s.auth_user_id = auth.uid()
  )
);

drop policy if exists "Students can delete own progress" on public.student_progress;
create policy "Students can delete own progress"
on public.student_progress
for delete
to authenticated
using (auth_user_id = auth.uid());

drop policy if exists "Students can read own profile" on public.user_profiles;
create policy "Students can read own profile"
on public.user_profiles
for select
to authenticated
using (auth_user_id = auth.uid());

drop policy if exists "Students can insert own profile" on public.user_profiles;
create policy "Students can insert own profile"
on public.user_profiles
for insert
to authenticated
with check (
  auth_user_id = auth.uid()
  and exists (
    select 1
    from public.students s
    where s.id = user_profiles.student_id
      and s.auth_user_id = auth.uid()
  )
);

drop policy if exists "Students can update own profile" on public.user_profiles;
create policy "Students can update own profile"
on public.user_profiles
for update
to authenticated
using (auth_user_id = auth.uid())
with check (
  auth_user_id = auth.uid()
  and exists (
    select 1
    from public.students s
    where s.id = user_profiles.student_id
      and s.auth_user_id = auth.uid()
  )
);

drop policy if exists "Students can delete own profile" on public.user_profiles;
create policy "Students can delete own profile"
on public.user_profiles
for delete
to authenticated
using (auth_user_id = auth.uid());

insert into public.players (
  slug,
  name,
  checkout_url,
  support_whatsapp,
  public_domain,
  active
)
values (
  'jornada-bb',
  'Jornada BB',
  'https://checkout.example.com/jornada-bb',
  'https://wa.me/5500000000000',
  'https://jornada-bb.example.com',
  true
)
on conflict (slug) do update
set
  name = excluded.name,
  checkout_url = coalesce(public.players.checkout_url, excluded.checkout_url),
  support_whatsapp = coalesce(public.players.support_whatsapp, excluded.support_whatsapp),
  public_domain = coalesce(public.players.public_domain, excluded.public_domain),
  active = true,
  updated_at = now();
