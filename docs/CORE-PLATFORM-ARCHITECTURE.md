# NEXUS Core Platform — Backend Architecture

## Goal
Build the shared NEXUS backend foundation behind the existing applications. This is a backend architecture and service-contract document, not a web dashboard design. No bot web UI and no gateway redesign are included.

## Platform layers

1. **Identity and access**
   - Supabase Auth is the identity provider.
   - Authorization is based on server-controlled roles and resource ownership, never user-editable profile metadata.
   - Every API derives the actor ID from a verified access token.
   - Service identities are separate for Publisher, Link, Ads, and Payment services.

2. **Core API boundary**
   - Each service owns its own endpoints and data.
   - APIs validate input, authenticate callers, authorize each resource, apply rate limits, and return stable error envelopes.
   - Browser clients use publishable configuration only. Service-role keys and provider secrets remain server-side.

3. **Domain services**
   - Publisher: user-facing publisher workflows and permitted account data.
   - Link: link lifecycle, safe destination validation, and minimal click analytics.
   - Ads: advertiser organizations, campaigns, review workflow, and verified provider events.
   - Payment: payout-request status and licensed-provider adapter boundary.
   - NEXUS AI: assistant orchestration through server-side tools with explicit permission checks.

4. **Data and event layer**
   - Each service owns its domain tables and migrations.
   - Cross-service communication uses narrow authenticated APIs or versioned events, not direct writes into another service's tables.
   - Events are append-only records with unique IDs and idempotent consumers.
   - The existing reward ledger remains a separate accounting boundary; no browser or bot may write balances directly.

5. **Operations and governance**
   - Structured server logs without secrets or unnecessary personal data.
   - Audit events for privileged actions, approvals, permission changes, and state transitions.
   - Per-service rate limits, request IDs, health checks, and error monitoring.
   - Secrets are rotated and scoped per service/environment.

## Service separation

| Service | Owns | Must not own |
|---|---|---|
| Publisher | Publisher-facing account workflows | Ad-provider secrets or payout execution |
| Link | Link records, destination validation, link analytics | Campaign approval, wallet balances |
| Ads | Advertisers, campaigns, review, provider event verification | Link destination administration, payout execution |
| Ads | Advertisers, campaigns, callback verification, reward candidates | Wallet approval or payout execution |
| Wallet | Internal reward ledger bridge and idempotent event intake | Cash custody or direct browser writes |
| Currency | USD/VND quote calculation and freshness metadata | Balance mutation or FX execution |
| Payment | Withdrawal requests and provider outcomes | Ad campaign management or direct browser balance writes |
| Bank | Authorized provider adapter boundary | Bank credential collection or unlicensed transfers |
| API/Token | Authenticated contracts and scoped service identities | Business-domain approval or shared master credentials |
| Codex | Authorized bounded automation | Self-approval or financial execution |
| Storage | Generation metadata and private output access | Wallet or payment authority |
| NEXUS AI | Authorized orchestration and explanations | Bypassing service permissions or self-approving actions |

## Standard API response envelope

Success:
```json
{ "ok": true, "data": {}, "request_id": "uuid" }
```

Error:
```json
{ "ok": false, "error": { "code": "VALIDATION_ERROR", "message": "Input is invalid" }, "request_id": "uuid" }
```

Do not return stack traces, SQL errors, secrets, internal tokens, or provider payloads to clients.

## Standard event envelope

Every internal event should include:
- `event_id`: globally unique identifier.
- `event_type`: namespaced, versioned event name.
- `event_version`: integer schema version.
- `occurred_at`: server-generated UTC timestamp.
- `producer`: owning service identifier.
- `actor_id`: nullable authenticated user/service identity.
- `correlation_id`: request/workflow trace identifier.
- `data`: validated domain payload with only necessary fields.

Consumers must be idempotent. Do not trust event data solely because it came from a browser or queue; authenticate the producer and validate the payload.

## Security baseline
- Deny by default; grant least privilege.
- Enable RLS on exposed Supabase tables and write ownership-specific policies.
- Never use user-editable metadata for authorization.
- Never expose service-role keys, OpenAI keys, payment credentials, or provider callback secrets.
- Validate webhook signatures over the exact raw request body and enforce replay protection.
- Never treat a browser redirect, client event, or countdown as proof of payment, ad conversion, or human activity.
- Avoid collecting sensitive traits or building behavioral profiles of minors.
- Require human approval for high-impact campaign, financial, and permission actions.

## Delivery plan
### Foundation
- Keep the current HTML interfaces unchanged.
- Establish API and event conventions.
- Define per-service ownership and environment-secret boundaries.
- Add tests for pure domain policies and input validation.

### Backend implementation
- Implement one service at a time behind server-side endpoints.
- Add migrations only after the owning service's data model and access rules are reviewed.
- Verify RLS, grants, RPC permissions, and negative authorization cases.
- Add idempotency and audit records before enabling external callbacks.

### Production readiness
- Configure monitoring, backups, rate limits, abuse handling, and secret rotation.
- Run integration and security tests.
- Enable external providers only after official integration requirements and eligibility are confirmed.

## Explicit exclusions
This document does not create a bot web interface, redesign the download gateway, deploy any service, enable real advertising, or enable money movement. Those remain out of scope unless separately requested.
