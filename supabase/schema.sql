-- Run this once in Supabase Dashboard → SQL Editor → New query.
create extension if not exists pgcrypto;

create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 1 and 80),
  email text not null unique check (email = lower(email)),
  password_hash text not null,
  role text not null default 'student' check (role in ('admin', 'student')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 1 and 100),
  email text not null unique check (email = lower(email)),
  course text not null check (char_length(trim(course)) between 1 and 100),
  semester integer not null check (semester between 1 and 12),
  created_by uuid not null references public.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists students_created_at_idx on public.students (created_at desc);
create index if not exists students_email_idx on public.students (email);

-- API uses the server-only service role key. Keep RLS enabled so anon clients
-- cannot read these tables; the backend is the only intended access path.
alter table public.users enable row level security;
alter table public.students enable row level security;
