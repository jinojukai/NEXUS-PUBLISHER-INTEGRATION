/**
 * Versioned contracts shared by NEXUS backend services.
 * Keep this file dependency-free so each service can adopt it independently.
 * Runtime authentication, authorization, validation, and signature checks
 * must still happen at each service boundary.
 */

export type NexusService =
  | "publisher"
  | "link"
  | "ads"
  | "payment"
  | "nexus-ai";

export type NexusEventEnvelope<TData> = {
  event_id: string;
  event_type: string;
  event_version: number;
  occurred_at: string;
  producer: NexusService;
  actor_id: string | null;
  correlation_id: string;
  data: TData;
};

export type NexusApiSuccess<TData> = {
  ok: true;
  data: TData;
  request_id: string;
};

export type NexusApiFailure = {
  ok: false;
  error: {
    code: string;
    message: string;
  };
  request_id: string;
};

export type NexusApiResponse<TData> =
  | NexusApiSuccess<TData>
  | NexusApiFailure;

export type NexusAuditAction =
  | "resource.created"
  | "resource.updated"
  | "resource.disabled"
  | "permission.changed"
  | "campaign.reviewed"
  | "reward.approved"
  | "payout.reviewed";

export type NexusAuditRecord = {
  audit_id: string;
  occurred_at: string;
  actor_id: string;
  actor_service: NexusService;
  action: NexusAuditAction;
  resource_type: string;
  resource_id: string;
  reason: string;
  correlation_id: string;
};

/**
 * Basic shape validation only. Callers must additionally validate UUIDs,
 * timestamps, authorization, and domain-specific data with a schema library
 * or equivalent server-side validator.
 */
export function isNexusEventEnvelope(value: unknown): value is NexusEventEnvelope<unknown> {
  if (typeof value !== "object" || value === null) return false;
  const event = value as Record<string, unknown>;
  return (
    typeof event.event_id === "string" &&
    event.event_id.length > 0 &&
    typeof event.event_type === "string" &&
    event.event_type.length > 0 &&
    Number.isInteger(event.event_version) &&
    typeof event.occurred_at === "string" &&
    typeof event.producer === "string" &&
    ["publisher", "link", "ads", "payment", "nexus-ai"].includes(event.producer) &&
    (typeof event.actor_id === "string" || event.actor_id === null) &&
    typeof event.correlation_id === "string" &&
    event.correlation_id.length > 0 &&
    "data" in event
  );
}

export function makeApiSuccess<TData>(
  data: TData,
  requestId: string,
): NexusApiSuccess<TData> {
  return { ok: true, data, request_id: requestId };
}

export function makeApiFailure(
  code: string,
  message: string,
  requestId: string,
): NexusApiFailure {
  return {
    ok: false,
    error: { code, message },
    request_id: requestId,
  };
}
