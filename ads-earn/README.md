# NEXUS Ads Earn + Wallet

This repository contains the initial secure database integration for advertising rewards.

## Flow

1. A signed-in user completes an eligible ad/link flow.
2. A trusted server verifies the ad provider's documented callback/signature.
3. The server creates a unique `public.ad_reward_events` row in `pending`.
4. An authorized moderation workflow approves or rejects the pending event.
5. The server calls the private, service-role-only `private.approve_ad_reward(event_id, note)` RPC.
6. The RPC atomically changes the event to approved, credits `public.wallet_login_user`, and writes one `public.wallet_transactions` ledger row.

## Supabase tables

- `wallet_login_user`: one balance row per Supabase Auth user; currency defaults to VND.
- `wallet_transactions`: wallet audit ledger; each ad reward event can be credited only once.
- `ad_reward_events`: provider conversion and moderation state.

Users can read only their own wallet, ledger, and reward history. Browser roles receive no write privileges. The wallet approval RPC is in the non-exposed `private` schema and executable only by `service_role`.

## Important remaining integration

The database and wallet ledger are provisioned, but actual ad reward intake is not live yet. Before accepting conversions, implement a server-side callback for the selected ad/link provider and verify its signature and event ID according to official provider documentation. A redirect, page visit, timer, or client-side completion message is not proof of a valid conversion.

Do not put service-role keys or provider secrets in GitHub or frontend code. Store them only in Supabase Function Secrets. Do not add automatic cash-out; use a properly licensed payment provider and appropriate adult/legal oversight for financial account setup.
