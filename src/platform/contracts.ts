/**
 * Versioned, dependency-free contracts shared by NEXUS backend services.
 * These types do not authenticate callers or verify provider evidence.
 * Every service must perform runtime schema validation and authorization.
 */

export type NexusService =
  | "publisher"
  | "link"
  | "ads"
  | "wallet"
  | "currency"
  | "payment"
  | "bank"
  | "api"
  | "token"
  | "codex"
  | "storage"
  | "nexus-ai";

export type NexusCurrency = "USD" | "VND";

export type NexusEventType =
  | "ads.reward.candidate.v1"
  | "wallet.reward.approved.v1"
  | "wallet.reward.rejected.v1"
  | "currency.quote.created.v1"
  | "payment.withdrawal.requested.v1"
  | "payment.withdrawal.reviewed.v1"
  | "payment.provider.status_verified.v1"
  | "security.credential.revoked.v1";

export type NexusEventEnvelope<TData> = {
  event_id: string;
  event_type: NexusEventType | string;
  event_version: number;
  occurred_at: string;
  producer: NexusService;
  actor_id: string | null;
  correlation_id: string;
  data: TData;
};

/** Monetary values are exact decimal strings, never JS floating-point values. */
export type NexusMoneyAmount = {
  amount: string;
  currency: NexusCurrency;
};

/** A quote is informational and must never directly mutate a wallet or payout. */
export type NexusCurrencyQuote = {
  quote_id: string;
  source: NexusMoneyAmount;
  target: NexusMoneyAmount;
  rate: string;
  rate_source: string;
  observed_at: string;
  expires_at: string;
  rounding: "HALF_UP";
};

export type NexusRewardCandidate = {
  provider_event_id: string;
  user_id: string;
  campaign_id: string;
  reward: NexusMoneyAmount;
  verification_reference: string;
};

export type NexusWithdrawalStatus =
  | "submitted"
  | "under_review"
  | "approved"
  | "rejected"
  | "processing"
  | "paid"
  | "failed"
  | "cancelled";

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
  | "reward.rejected"
  | "withdrawal.requested"
  | "withdrawal.reviewed"
  | "withdrawal.reconciled"
  | "currency.quote.created"
  | "provider.webhook.verified"
  | "credential.revoked";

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
 * timestamp freshness, signature/replay evidence, money precision,
 * authorization, and domain-specific payloads.
 */
export function isNexusEventEnvelope(value: unknown): value is NexusEventEnvelope<unknown> {
  if (typeof value !== "object" || value === null) return false;
  const event = value as Record<string, unknown>;
  const services: NexusService[] = [
    "publisher", "link", "ads", "wallet", "currency", "payment",
    "bank", "api", "token", "codex", "storage", "nexus-ai",
  ];
  return (
    typeof event.event_id === "string" &&
    event.event_id.length > 0 &&
    typeof event.event_type === "string" &&
    event.event_type.length > 0 &&
    Number.isInteger(event.event_version) &&
    typeof event.occurred_at === "string" &&
    typeof event.producer === "string" &&
    services.includes(event.producer as NexusService) &&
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
