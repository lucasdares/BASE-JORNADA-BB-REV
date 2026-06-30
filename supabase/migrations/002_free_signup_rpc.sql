-- Jornada BB - Free signup support
-- Allows authenticated free users to create/link their own student record
-- without being able to grant premium access from the frontend.

alter table public.students
  alter column access_status set default 'pending';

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
