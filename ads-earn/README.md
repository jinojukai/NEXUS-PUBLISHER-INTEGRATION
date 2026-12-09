# NEXUS Ads Earn (initial scaffold)

This folder documents the ad-reward workflow for NEXUS.

## Intended flow

1. A signed-in user completes an eligible publisher/link flow.
2. A trusted provider callback is verified on the server.
3. The server records a unique event in `public.ad_reward_events` as `pending`.
4. A moderator reviews the event and approves or rejects it.
5. Only after approval should a server-side wallet adapter credit the user's wallet exactly once.

## Current implementation status

- The database migration creates a private reward-review ledger.
- Users can read only their own reward history.
- Browser clients cannot insert, edit, approve, or delete reward events.
- No automatic wallet credit is enabled yet.

## Required before wallet integration

The repository does not currently define the `Wallet_login_user` schema, so this scaffold deliberately does not guess its columns or balance semantics. Confirm whether it is a table, view, or auth/profile identifier, and provide its column names (never provide passwords, API keys, or private tokens).

Also identify the ad/link provider and its official server-to-server callback/signature format. A browser redirect or a client-side "completed" message is not proof of a valid conversion.

## Security requirements

- Verify provider callbacks server-side using the provider's documented signature/authentication.
- Enforce idempotency using the provider event ID; never credit the same event twice.
- Keep service-role keys and provider secrets in server-side secrets only.
- Record an immutable ledger entry for each credit/debit and maintain an audit trail.
- Do not treat visits, clicks, or link redirects as payable conversions unless the provider's terms explicitly define them as such.
- Use a licensed payment provider for any cash-out or transfer functionality.
