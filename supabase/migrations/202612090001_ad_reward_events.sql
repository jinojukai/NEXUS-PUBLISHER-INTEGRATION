-- NEXUS Ads Earn: append-only reward review ledger.
-- This migration intentionally does NOT credit Wallet_login_user yet:
-- the wallet table/schema and the ad provider's signed callback contract
-- must be confirmed before any balance-changing code is enabled.

create table if not exists public.ad_reward_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  provider text not null,
  provider_event_id text,
  amount numeric(18, 2) not null check (amount > 0),
  currency text not null default 'VND' check (currency ~ '^[A-Z]{3}$'),
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected', 'paid')),
  review_note text,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  constraint ad_reward_events_provider_event_unique
    unique (provider, provider_event_id)
);

create index if not exists ad_reward_events_user_created_idx
  on public.ad_reward_events (user_id, created_at desc);

create index if not exists ad_reward_events_status_created_idx
  on public.ad_reward_events (status, created_at desc);

alter table public.ad_reward_events enable row level security;

-- Users can read only their own reward history.
drop policy if exists "Users read own ad reward events" on public.ad_reward_events;
create policy "Users read own ad reward events"
  on public.ad_reward_events
  for select
  to authenticated
  using (auth.uid() = user_id);

-- No client INSERT/UPDATE/DELETE policies are created.
-- Trusted server-side code using the service role must validate provider
-- callbacks and perform moderation. Never expose the service-role key.
