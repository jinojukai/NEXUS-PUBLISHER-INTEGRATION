-- NEXUS Ads Earn + Wallet integration.
-- Browser roles can read only their own wallet/history. All balance writes are server-side.

create table if not exists public.wallet_login_user (
  user_id uuid primary key references auth.users(id) on delete cascade,
  balance numeric(18,2) not null default 0 check (balance >= 0),
  currency text not null default 'VND' check (currency ~ '^[A-Z]{3}$'),
  updated_at timestamptz not null default now()
);

create table if not exists public.wallet_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  transaction_type text not null check (transaction_type in ('ad_reward', 'adjustment', 'payout')),
  amount numeric(18,2) not null check (amount <> 0),
  currency text not null default 'VND' check (currency ~ '^[A-Z]{3}$'),
  ad_reward_event_id uuid unique,
  description text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists wallet_transactions_user_created_idx on public.wallet_transactions (user_id, created_at desc);

create table if not exists public.ad_reward_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  provider text not null,
  provider_event_id text,
  amount numeric(18,2) not null check (amount > 0),
  currency text not null default 'VND' check (currency ~ '^[A-Z]{3}$'),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'paid')),
  review_note text,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  constraint ad_reward_events_provider_event_unique unique (provider, provider_event_id)
);
create index if not exists ad_reward_events_user_created_idx on public.ad_reward_events (user_id, created_at desc);
create index if not exists ad_reward_events_status_created_idx on public.ad_reward_events (status, created_at desc);

alter table public.wallet_login_user enable row level security;
alter table public.wallet_transactions enable row level security;
alter table public.ad_reward_events enable row level security;
grant select on public.wallet_login_user, public.wallet_transactions, public.ad_reward_events to authenticated;

drop policy if exists "Users read own wallet" on public.wallet_login_user;
create policy "Users read own wallet" on public.wallet_login_user for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Users read own wallet transactions" on public.wallet_transactions;
create policy "Users read own wallet transactions" on public.wallet_transactions for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Users read own ad reward events" on public.ad_reward_events;
create policy "Users read own ad reward events" on public.ad_reward_events for select to authenticated using ((select auth.uid()) = user_id);

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to service_role;

create or replace function private.approve_ad_reward(p_event_id uuid, p_review_note text default null)
returns jsonb language plpgsql security definer set search_path = ''
as $function$
declare v_event public.ad_reward_events%rowtype;
begin
  update public.ad_reward_events
     set status = 'approved', review_note = p_review_note, reviewed_at = now()
   where id = p_event_id and status = 'pending'
   returning * into v_event;
  if not found then raise exception 'Reward event not found or is not pending'; end if;

  insert into public.wallet_login_user (user_id, balance, currency, updated_at)
  values (v_event.user_id, v_event.amount, v_event.currency, now())
  on conflict (user_id) do update
    set balance = public.wallet_login_user.balance + excluded.balance, updated_at = now();

  insert into public.wallet_transactions
    (user_id, transaction_type, amount, currency, ad_reward_event_id, description)
  values
    (v_event.user_id, 'ad_reward', v_event.amount, v_event.currency, v_event.id, 'Approved advertising reward');

  return jsonb_build_object('event_id', v_event.id, 'user_id', v_event.user_id,
    'amount', v_event.amount, 'currency', v_event.currency, 'status', 'approved');
end;
$function$;

revoke all on function private.approve_ad_reward(uuid, text) from public, anon, authenticated;
grant execute on function private.approve_ad_reward(uuid, text) to service_role;
