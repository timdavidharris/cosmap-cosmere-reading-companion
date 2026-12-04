-- Run in the Supabase SQL Editor. Safe to run on an existing installation.
create table if not exists public.user_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  completed text[] not null default '{}',
  reading_ids text[] not null default '{}',
  up_next_ids text[] not null default '{}',
  updated_at timestamptz not null default now()
);

-- Add the new array columns to installations created with the former scalar schema.
alter table public.user_progress
  add column if not exists reading_ids text[] not null default '{}',
  add column if not exists up_next_ids text[] not null default '{}';

-- Preserve existing account progress when upgrading from reading_id/up_next_id.
do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'user_progress' and column_name = 'reading_id'
  ) then
    execute $migration$
      update public.user_progress
      set reading_ids = array[reading_id]
      where reading_id is not null and cardinality(reading_ids) = 0
    $migration$;
  end if;

  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'user_progress' and column_name = 'up_next_id'
  ) then
    execute $migration$
      update public.user_progress
      set up_next_ids = array[up_next_id]
      where up_next_id is not null and cardinality(up_next_ids) = 0
    $migration$;
  end if;
end $$;

alter table public.user_progress enable row level security;

drop policy if exists "Users can read their own progress" on public.user_progress;
create policy "Users can read their own progress"
  on public.user_progress for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert their own progress" on public.user_progress;
create policy "Users can insert their own progress"
  on public.user_progress for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update their own progress" on public.user_progress;
create policy "Users can update their own progress"
  on public.user_progress for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
