-- Chimera Email AI - Supabase Database Schema
-- Run this SQL in your Supabase SQL Editor

-- Enable necessary extensions
create extension if not exists "uuid-ossp";

-- ============================================
-- USER TOKENS TABLE
-- Stores Google OAuth tokens for each user
-- ============================================
create table if not exists public.user_tokens (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  provider text not null default 'google',
  access_token text not null,
  refresh_token text,
  expires_at timestamptz not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),

  -- Ensure one token per user per provider
  unique(user_id, provider)
);

-- Index for faster lookups
create index if not exists user_tokens_user_id_idx on public.user_tokens(user_id);
create index if not exists user_tokens_provider_idx on public.user_tokens(provider);

-- ============================================
-- THREADS TABLE
-- Stores email thread metadata
-- ============================================
create table if not exists public.threads (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  gmail_thread_id text not null unique,
  subject text not null,
  snippet text,
  participants text[] default '{}',
  labels text[] default '{}',
  last_message_at timestamptz not null,
  unread boolean default true,
  starred boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Indexes for performance
create index if not exists threads_user_id_idx on public.threads(user_id);
create index if not exists threads_gmail_thread_id_idx on public.threads(gmail_thread_id);
create index if not exists threads_last_message_at_idx on public.threads(last_message_at desc);
create index if not exists threads_unread_idx on public.threads(unread) where unread = true;

-- ============================================
-- EMAILS TABLE
-- Stores individual email messages within threads
-- ============================================
create table if not exists public.emails (
  id uuid default uuid_generate_v4() primary key,
  thread_id uuid not null references public.threads(id) on delete cascade,
  gmail_message_id text not null unique,
  from_email text not null,
  from_name text,
  to_emails text[] default '{}',
  subject text,
  body_text text,
  body_html text,
  timestamp timestamptz not null,
  created_at timestamptz default now()
);

-- Indexes for performance
create index if not exists emails_thread_id_idx on public.emails(thread_id);
create index if not exists emails_gmail_message_id_idx on public.emails(gmail_message_id);
create index if not exists emails_timestamp_idx on public.emails(timestamp);

-- ============================================
-- SUMMARIES TABLE
-- Stores AI-generated summaries (Scribe & Council)
-- ============================================
create table if not exists public.summaries (
  id uuid default uuid_generate_v4() primary key,
  thread_id uuid not null references public.threads(id) on delete cascade,
  type text not null check (type in ('scribe', 'council')),
  content text not null,
  word_count integer not null default 0,
  agent_metadata jsonb,
  created_at timestamptz default now()
);

-- Indexes for performance
create index if not exists summaries_thread_id_idx on public.summaries(thread_id);
create index if not exists summaries_type_idx on public.summaries(type);
create index if not exists summaries_created_at_idx on public.summaries(created_at desc);

-- ============================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- Ensures users can only access their own data
-- ============================================

-- Enable RLS on all tables
alter table public.user_tokens enable row level security;
alter table public.threads enable row level security;
alter table public.emails enable row level security;
alter table public.summaries enable row level security;

-- User Tokens Policies
create policy "Users can view their own tokens"
  on public.user_tokens for select
  using (auth.uid() = user_id);

create policy "Users can insert their own tokens"
  on public.user_tokens for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own tokens"
  on public.user_tokens for update
  using (auth.uid() = user_id);

create policy "Users can delete their own tokens"
  on public.user_tokens for delete
  using (auth.uid() = user_id);

-- Threads Policies
create policy "Users can view their own threads"
  on public.threads for select
  using (auth.uid() = user_id);

create policy "Users can insert their own threads"
  on public.threads for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own threads"
  on public.threads for update
  using (auth.uid() = user_id);

create policy "Users can delete their own threads"
  on public.threads for delete
  using (auth.uid() = user_id);

-- Emails Policies (via thread ownership)
create policy "Users can view emails in their threads"
  on public.emails for select
  using (
    exists (
      select 1 from public.threads
      where threads.id = emails.thread_id
      and threads.user_id = auth.uid()
    )
  );

create policy "Users can insert emails in their threads"
  on public.emails for insert
  with check (
    exists (
      select 1 from public.threads
      where threads.id = emails.thread_id
      and threads.user_id = auth.uid()
    )
  );

create policy "Users can update emails in their threads"
  on public.emails for update
  using (
    exists (
      select 1 from public.threads
      where threads.id = emails.thread_id
      and threads.user_id = auth.uid()
    )
  );

create policy "Users can delete emails in their threads"
  on public.emails for delete
  using (
    exists (
      select 1 from public.threads
      where threads.id = emails.thread_id
      and threads.user_id = auth.uid()
    )
  );

-- Summaries Policies (via thread ownership)
create policy "Users can view summaries of their threads"
  on public.summaries for select
  using (
    exists (
      select 1 from public.threads
      where threads.id = summaries.thread_id
      and threads.user_id = auth.uid()
    )
  );

create policy "Users can insert summaries for their threads"
  on public.summaries for insert
  with check (
    exists (
      select 1 from public.threads
      where threads.id = summaries.thread_id
      and threads.user_id = auth.uid()
    )
  );

create policy "Users can update summaries of their threads"
  on public.summaries for update
  using (
    exists (
      select 1 from public.threads
      where threads.id = summaries.thread_id
      and threads.user_id = auth.uid()
    )
  );

create policy "Users can delete summaries of their threads"
  on public.summaries for delete
  using (
    exists (
      select 1 from public.threads
      where threads.id = summaries.thread_id
      and threads.user_id = auth.uid()
    )
  );

-- ============================================
-- SERVICE ROLE POLICIES
-- Allow backend service to bypass RLS
-- ============================================

-- Grant service role full access (your backend uses service key)
-- No additional policies needed as service role bypasses RLS

-- ============================================
-- TRIGGERS & FUNCTIONS
-- ============================================

-- Function to update updated_at timestamp
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- Trigger for user_tokens
drop trigger if exists set_updated_at on public.user_tokens;
create trigger set_updated_at
  before update on public.user_tokens
  for each row
  execute function public.handle_updated_at();

-- Trigger for threads
drop trigger if exists set_updated_at on public.threads;
create trigger set_updated_at
  before update on public.threads
  for each row
  execute function public.handle_updated_at();

-- ============================================
-- GRANTS
-- Ensure proper permissions
-- ============================================

grant usage on schema public to anon, authenticated;
grant all on all tables in schema public to anon, authenticated;
grant all on all sequences in schema public to anon, authenticated;

-- ============================================
-- VERIFICATION QUERIES
-- Run these to verify the schema is set up correctly
-- ============================================

-- Check tables exist
-- select table_name from information_schema.tables where table_schema = 'public';

-- Check RLS is enabled
-- select tablename, rowsecurity from pg_tables where schemaname = 'public';

-- Check policies exist
-- select tablename, policyname from pg_policies where schemaname = 'public';
