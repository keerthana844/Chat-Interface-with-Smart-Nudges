-- Enable pgcrypto (for gen_random_uuid) if not already enabled
create extension if not exists pgcrypto;

-- FAQ entries
create table if not exists faq_entries (
  id serial primary key,
  category text,
  question text,
  answer text,
  keywords text[],
  related_questions int[]
);

-- Chat sessions
create table if not exists chat_sessions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamp default now(),
  user_profile jsonb,
  pathway text
);

-- User interactions
create table if not exists user_interactions (
  id serial primary key,
  session_id uuid references chat_sessions(id) on delete cascade,
  question text,
  answer text,
  nudge_response text,
  created_at timestamp default now()
);

-- Conversion events
create table if not exists conversion_events (
  id serial primary key,
  session_id uuid references chat_sessions(id) on delete cascade,
  action text,
  created_at timestamp default now()
);

