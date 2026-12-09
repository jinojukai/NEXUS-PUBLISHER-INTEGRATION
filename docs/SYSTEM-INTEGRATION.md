# NEXUS Multi-Repository Integration

## Repositories
- `NEXUS-PUBLISHER-INTEGRATION`: publisher-facing application and existing reward ledger.
- `NEXUS-ADS-SYSTEM`: ad campaigns, provider callbacks, conversion verification, and reward-event intake.
- `NEXUS-PAYMENT-SYSTEM`: payout request workflow and licensed-provider integration boundary.

## Shared backend
Supabase project: `axuzfjlrourdbccjdtge` (existing project).
Existing tables: `ad_reward_events`, `wallet_login_user`, `wallet_transactions`.
The privileged approval RPC remains server-only.

## Trust boundaries
1. Browser clients authenticate with Supabase Auth and may read only their own permitted data under RLS.
2. Ad callbacks enter the Ads service only; provider signatures and replay protection are verified server-side.
3. Verified events are recorded as pending. They do not credit wallets automatically.
4. An authorized server-side moderation workflow invokes the existing private reward approval RPC.
5. Payment service tracks payout requests and provider outcomes. It must not expose privileged credentials or claim the internal wallet is a bank account.

## Environment boundary
Each backend receives its own server-side secrets. Never commit secrets, service-role keys, provider callback secrets, or personal payment data. Frontends receive only public configuration and user-scoped access.

## Not yet live
No ad provider or payment provider is selected. No callback verifier, payout processor, or deployed Edge Function is included by this scaffold. Live money movement is disabled until provider, legal eligibility, and required oversight are established.
