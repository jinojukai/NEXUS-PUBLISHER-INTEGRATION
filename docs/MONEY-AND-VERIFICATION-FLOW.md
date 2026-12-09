# NEXUS Money Management and Verification Contract

## Purpose
Define a safe, auditable lifecycle for internal reward accounting, USD/VND estimates, withdrawal requests, and future provider reconciliation. This contract does not enable cash custody, currency dealing, or bank transfers.

## Sources of truth
- User identity: verified Supabase Auth session.
- Ad conversion evidence: signed provider callback verified by NEXUS-ADS-SYSTEM.
- Reward accounting: internal wallet ledger; client-side events are never authoritative.
- Currency estimate: immutable quote from NEXUS-CURRENCY-CONVERSION-SYSTEM.
- Withdrawal state: NEXUS-PAYMENT-SYSTEM.
- External settlement evidence: signed provider callback verified by PAYMENT_BANK adapter.

## State flow
1. Provider event received -> signature, timestamp, replay, event schema, campaign/placement and uniqueness checks.
2. Verified event -> pending reward candidate.
3. Authorized human review -> internal ledger approval operation.
4. User requests withdrawal -> server checks ownership, available internal balance, minimum/maximum policy, and duplicate request key.
5. Currency quote -> server calculates a time-limited USD/VND estimate; the original ledger denomination remains unchanged.
6. Human review -> request approved/rejected with actor, timestamp, and reason.
7. If a licensed provider is later integrated -> provider operation must be performed by that provider; NEXUS records only the provider reference and verified outcome.
8. Reconciliation -> compare request, provider reference, callback, and accounting state; unresolved mismatches remain pending for review.

## Required invariants
- No credit from redirects, clicks, browser timers, client payloads, or unverified callbacks.
- No duplicate credit or duplicate payout request; use unique event references and idempotency keys.
- No direct client INSERT/UPDATE/DELETE on ledger, approval, or payout-state records.
- No balance change from a currency display preference or conversion quote.
- Never mark a withdrawal paid without verified provider evidence.
- Keep an append-only audit trail for approval, rejection, cancellation, and provider status changes.
- Never accept client-submitted rates, fees, roles, approval flags, or final settlement values.
- Do not store bank passwords, OTPs, card security codes, or online-banking credentials.
- Never log service tokens, provider secrets, or sensitive financial data.

## Supabase controls
The existing reward ledger tables are in the active Supabase project and have RLS enabled. Authenticated users are restricted to their own permitted reads; client roles cannot write ledger rows. The privileged reward approval RPC remains server-only. Do not broaden grants or add a new privileged function without a reviewed threat model, explicit execute grants, and negative permission tests.

Any future schema change must have:
- an owning service and data contract;
- RLS and least-privilege grants;
- ownership checks and idempotency constraints;
- audit coverage;
- tests for anonymous, ordinary authenticated, cross-user, and service-role access;
- Supabase security advisor review.

## Future API contracts (proposal only)
- POST /v1/reward-events: authenticated service-to-service candidate intake.
- POST /v1/reward-events/{id}/review: reviewer-only approval/rejection.
- GET /v1/wallet/me: user-scoped internal ledger view.
- POST /v1/conversion-quotes: authenticated quote request; no client-provided rate.
- POST /v1/withdrawals: user-scoped request with idempotency key.
- POST /v1/provider-webhooks/{provider}: raw-body signature verification and replay protection.

These are design contracts, not deployed routes.

## Disabled until approval
No real-money transfer, FX execution, bank account validation, cash redemption, or payout provider is active. A future integration requires an appropriately authorized provider, current legal/compliance review, and suitable adult/guardian oversight where applicable.
