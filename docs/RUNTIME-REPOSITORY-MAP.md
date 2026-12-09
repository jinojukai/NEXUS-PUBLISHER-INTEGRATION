# NEXUS runtime repository map

This map prevents duplicate implementations. Policy/contract repositories remain authoritative for standards; the Generation repositories own the deployed runtime source.

| Domain | Policy / integration contract | Runtime implementation |
|---|---|---|
| API gateway | `API_SYSTEM` | `API_GENERATION` |
| Service token policy | `TOKEN_SYSTEM` | `TOKEN_GENERATION` |
| Generation/storage contract | `GENERATION_SYSTEM_STORAGE` | `BACKEND_GENERATION_SYSTEM` |

## Current deployed functions
- `nexus-api-gateway`: version 4, Supabase JWT is validated by downstream generation service.
- `nexus-service-tokens`: version 3, admin-gated issue/revoke and hash-based verification.
- `nexus-generation-jobs`: version 3, authenticated job create/status API.

## Database
- `nexus_generation_jobs`: owner-scoped task queue.
- `nexus_service_tokens`: hashed scoped service credentials.
- `nexus_audit_events` and `nexus_api_request_log`: server-side audit and request records.
- `nexus-generation-private`: private object bucket.
- Worker RPC functions are service_role-only; browser roles cannot call them.

## Not yet production complete
The queue and APIs are deployed, but no generation provider or worker has been selected/deployed. The system can accept and track queued jobs; it cannot yet produce actual generated output. Payment/bank execution remains behind an authorized provider integration and human approval.