-- Run this once in the Supabase SQL Editor.
create table if not exists public.daily_guesses (
  id bigint generated always as identity primary key,
  day_et date not null,
  league text not null check (league in ('NFL','NBA','MLB','NHL')),
  player_id uuid not null,
  guess_name text not null,
  guess_id text not null,
  result jsonb not null,
  created_at timestamptz not null default now(),
  constraint daily_guesses_one_per_player unique (day_et, league, player_id)
);
alter table public.daily_guesses enable row level security;
-- No client-side policies: only the Netlify Function's service-role key accesses this table.
revoke all on public.daily_guesses from anon, authenticated;
