# NEXUS Multi-Repository Integration

## Platform map
| Repository | Responsibility | Financial authority |
|---|---|---|
| NEXUS-PUBLISHER-INTEGRATION | User-facing publisher entry point and central integration contracts | No direct balance writes |
| MY_NEXUS_LINK | Existing download gateway and independent Link Bot foundation | None |
| NEXUS-ADS-SYSTEM | Advertisers, campaigns, ad-provider event verification | May submit verified reward candidates; cannot pay |
| GATEWAY_EARN_ADS_WALLET | Trusted reward-event intake and internal reward-ledger bridge | No cash custody or payout |
| NEXUS-PAYMENT-SYSTEM | Internal payout request lifecycle and reconciliation | No live transfer until authorized provider |
| PAYMENT_BANK | Provider integration boundary for future bank payout | No bank login/OTP collection; no direct transfer implementation |
| NEXUS-CURRENCY-CONVERSION-SYSTEM | USD/VND quote calculation and rate metadata | Informational quotes only |
| API_SYSTEM | Versioned API gateway/contracts, authentication and authorization conventions | No privileged money mutation |
| TOKEN_SYSTEM | Service identity, credential lifecycle and revocation conventions | No client-exposed secrets |
| CODEX_BOT | Independent authorized automation worker | No self-approval or financial authority |
| GENERATION_SYSTEM_STORAGE | Generation jobs and protected output storage | No wallet or payment authority |

## Independent bots
### NEXUS LINK BOT
Owns link creation, safe destination validation, link lifecycle, and privacy-minimized click analytics. It must not manage advertisers, campaigns, billing, or wallet balances.

### NEXUS ADVERTISER BOT
Owns advertiser support, campaign drafts, reporting, and review-queue assistance. It must not administer link destinations or approve its own generated campaigns.

### CODEX_BOT
Runs only explicitly authorized server-side tasks with least-privilege service identity, audit records, bounded execution, and human confirmation for high-impact actions. It is not a browser-based control panel.

The bots have separate codebases, service identities, credentials, APIs, and audit logs. No bot receives a shared Supabase service-role key.

## Money and verification flow
1. **Ad event intake:** NEXUS-ADS-SYSTEM accepts provider callbacks only through a server endpoint. Verify the provider's official signature over the raw request body, timestamp/replay window, event identity, and campaign/placement association.
2. **Candidate reward:** verified events are normalized and sent server-to-server to GATEWAY_EARN_ADS_WALLET. Browser redirects, query parameters, countdowns, clicks, or client claims are never proof of a payable event.
3. **Review:** candidates remain pending until the authorized review workflow approves them. Duplicate provider event IDs and duplicate reward references must be rejected idempotently.
4. **Internal ledger:** the existing Supabase reward ledger records internal reward units/amounts. Only a trusted server-side approval path may post a credit. Client roles cannot insert or update ledger entries.
5. **Currency quote:** NEXUS-CURRENCY-CONVERSION-SYSTEM produces a time-bounded informational USD/VND quote with source, observed time, expiry, and explicit rounding. A quote never changes the underlying ledger balance.
6. **Withdrawal request:** NEXUS-PAYMENT-SYSTEM creates a request and records status. PAYMENT_BANK is only an adapter boundary for a future authorized provider. No transfer is initiated by a browser action or a bot.
7. **Reconciliation:** signed provider status callbacks, provider transaction references, idempotency keys, and append-only audit events reconcile the request. A browser success page is not proof of settlement.

## Currency and ledger rules
- Keep the ledger's source currency and amount as the accounting source of truth.
- USD uses cents; VND uses whole đồng. Use integer minor units or exact decimal strings, never floating-point arithmetic for money.
- Show the original amount, quote direction, rate source, observation time, expiry, fees (if applicable), rounding rule, and estimated target amount.
- Do not silently re-denominate or mutate historical ledger entries when display currency changes.
- Expired quotes must be rejected and refreshed.
- Never let a user, bot, or frontend choose the authoritative rate, fee, approval state, or settled amount.
- A displayed USD/VND equivalent is not a bank balance, cash redemption promise, or completed FX transaction.

## Existing Supabase boundary
Supabase project: `axuzfjlrourdbccjdtge`.
Existing tables include `ad_reward_events`, `wallet_login_user`, and `wallet_transactions`. RLS is enabled; authenticated users may read only their own permitted records. Client roles cannot directly write ledger records. The privileged approval RPC is server-only and must remain so.

Do not add public write grants to ledger tables. Do not expose service-role credentials. Any new database objects require a reviewed migration, least-privilege grants, RLS, negative authorization tests, and advisor checks.

## Trust and access boundaries
1. Browser clients authenticate with Supabase Auth and may read only their own permitted data under RLS.
2. Every API derives actor identity from a verified session or service credential; never trust a user ID supplied in request JSON.
3. Service-to-service calls use distinct credentials scoped to one service and one environment.
4. Provider callbacks are verified server-side and replay-protected before being accepted.
5. Verified ad events remain pending until authorized review.
6. Only the server-side ledger approval path can post an internal reward credit.
7. Payment status changes require verified provider evidence or an authorized reviewer action, with immutable audit history.
8. Currency conversion quotes never post wallet transactions.
9. High-impact campaign, permission, and financial actions require human approval.

## Environment and data protection
Keep provider secrets, service credentials, signing keys, and database secrets server-side. Never collect bank passwords, card security codes, OTPs, or online-banking login credentials. Minimize personal data, redact secrets from logs, rotate credentials, and define retention periods.

## Not yet live
No live ad provider, bank provider, FX provider, payout processor, cross-repository production API, or bot runtime is connected by this document. This is the integration contract and safety boundary, not a claim that money movement is operational. Existing HTML pages remain unchanged.
