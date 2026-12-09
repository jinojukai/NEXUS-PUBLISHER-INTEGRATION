# NEXUS Multi-Repository Integration

## Repositories
- `NEXUS-PUBLISHER-INTEGRATION`: publisher-facing application, NEXUS AI admin chat, and existing reward ledger integration.
- `MY_NEXUS_LINK`: download gateway and independent NEXUS LINK BOT foundation.
- `NEXUS-ADS-SYSTEM`: advertiser/campaign operations, independent NEXUS ADVERTISER BOT foundation, provider callbacks, and conversion verification.
- `NEXUS-PAYMENT-SYSTEM`: payout-request workflow and licensed-provider integration boundary.

## Two independent bots
### NEXUS LINK BOT
Owns link creation, safe destination validation, link lifecycle, and privacy-minimized click analytics. It must not manage advertisers, campaigns, billing, or wallet balances.

### NEXUS ADVERTISER BOT
Owns advertiser support, campaign drafts, campaign reporting, and review-queue assistance. It must not administer link destinations or directly approve its own generated campaigns.

The bots have separate codebases, service identities, credentials, APIs, and audit logs. Any cross-service exchange must use a narrow authenticated API contract. Neither bot receives Supabase service-role credentials in a browser or chat client.

## Shared backend
Supabase project: `axuzfjlrourdbccjdtge` (existing project).
Existing tables: `ad_reward_events`, `wallet_login_user`, `wallet_transactions`.
The privileged approval RPC remains server-only.

## Trust boundaries
1. Browser clients authenticate with Supabase Auth and may read only their own permitted data under RLS.
2. Link creation and resolution must be performed by a trusted server; public clients cannot supply arbitrary redirect destinations at resolve time.
3. Ad callbacks enter the Ads service only; provider signatures and replay protection are verified server-side.
4. Verified ad events remain pending. They do not credit wallets automatically.
5. Only an authorized server-side moderation workflow may invoke the existing private reward approval RPC.
6. Payment service tracks payout requests and provider outcomes. It must not expose privileged credentials or represent the internal wallet as a bank account.

## Environment boundary
Each backend receives its own server-side secrets and least-privilege database/API permissions. Never commit secrets, service-role keys, provider callback secrets, or personal payment data. Frontends receive only public configuration and user-scoped access.

## Not yet live
Both bot repositories currently contain architecture and domain-policy foundations only. No bot runtime, public bot interface, API deployment, ad provider, payment provider, callback verifier, or payout processor has been deployed. Live money movement is disabled until provider, legal eligibility, and required oversight are established.
