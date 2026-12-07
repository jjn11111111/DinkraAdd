-- Postgres schema for ADINKRAROTA_AUTH_STACK=postgres
-- Better Auth tables + profiles/readings (no Supabase auth.users FK)
-- Apply after ENTITLEMENT-CONTRACT.md review.

create table if not exists "user" (
  id text primary key,
  name text not null,
  email text not null unique,
  email_verified boolean not null default false,
  image text,
  created_at timestamptz not null,
  updated_at timestamptz not null
);

create table if not exists "session" (
  id text primary key,
  expires_at timestamptz not null,
  token text not null unique,
  created_at timestamptz not null,
  updated_at timestamptz not null,
  ip_address text,
  user_agent text,
  user_id text not null references "user"(id) on delete cascade
);

create table if not exists "account" (
  id text primary key,
  account_id text not null,
  provider_id text not null,
  user_id text not null references "user"(id) on delete cascade,
  access_token text,
  refresh_token text,
  id_token text,
  access_token_expires_at timestamptz,
  refresh_token_expires_at timestamptz,
  scope text,
  password text,
  created_at timestamptz not null,
  updated_at timestamptz not null
);

create table if not exists "verification" (
  id text primary key,
  identifier text not null,
  value text not null,
  expires_at timestamptz not null,
  created_at timestamptz,
  updated_at timestamptz
);

create table if not exists public.profiles (
  id text primary key references "user"(id) on delete cascade,
  email text not null,
  account_type text not null default 'guest' check (account_type in ('guest', 'member')),
  birth_name text,
  birth_date date,
  birth_time time,
  birth_place text,
  birth_country text,
  gender text,
  membership_purchased_at timestamptz,
  stripe_customer_id text,
  stripe_payment_id text,
  readings_this_year integer default 0,
  last_reading_date date,
  year_started integer,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  privacy_consent_at timestamptz,
  data_retention_consent boolean default false
);

create table if not exists public.readings (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references public.profiles(id) on delete cascade,
  spread_type text not null,
  spread_name text not null,
  cards jsonb not null,
  ai_interpretation text,
  question text,
  user_notes text,
  astrological_context jsonb,
  created_at timestamptz default now(),
  is_favorited boolean default false
);

create index if not exists profiles_stripe_customer_id_idx on public.profiles (stripe_customer_id);
create index if not exists profiles_stripe_payment_id_idx on public.profiles (stripe_payment_id);
create index if not exists readings_user_id_created_at_idx on public.readings (user_id, created_at desc);