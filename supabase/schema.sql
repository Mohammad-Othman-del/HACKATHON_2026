-- Run this once in the Supabase SQL editor.
-- Spots live in data/spots.json for now; only stamps go in the database.

create table if not exists user_stamps (
  id bigint generated always as identity primary key,
  visitor_id text not null,
  spot_id text not null,
  created_at timestamptz not null default now(),
  unique (visitor_id, spot_id)
);

alter table user_stamps enable row level security;

-- Hackathon-level rules: anyone with the anon key can add and read stamps.
create policy "anyone can add a stamp" on user_stamps
  for insert to anon with check (true);

create policy "anyone can read stamps" on user_stamps
  for select to anon using (true);
