import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { isNexusEventEnvelope, makeApiFailure, makeApiSuccess } from "./contracts.ts";

Deno.test("accepts an event from each registered service", () => {
  const services = [
    "publisher", "link", "ads", "wallet", "currency", "payment",
    "bank", "api", "token", "codex", "storage", "nexus-ai",
  ];
  for (const producer of services) {
    assertEquals(isNexusEventEnvelope({
      event_id: "evt_123",
      event_type: "ads.reward.candidate.v1",
      event_version: 1,
      occurred_at: "2026-12-09T00:00:00.000Z",
      producer,
      actor_id: null,
      correlation_id: "req_123",
      data: {},
    }), true);
  }
});

Deno.test("rejects unknown producer and missing correlation ID", () => {
  const base = {
    event_id: "evt_123",
    event_type: "ads.reward.candidate.v1",
    event_version: 1,
    occurred_at: "2026-12-09T00:00:00.000Z",
    producer: "unknown",
    actor_id: null,
    correlation_id: "req_123",
    data: {},
  };
  assertEquals(isNexusEventEnvelope(base), false);
  assertEquals(isNexusEventEnvelope({ ...base, producer: "ads", correlation_id: "" }), false);
});

Deno.test("uses a consistent API response envelope", () => {
  assertEquals(makeApiSuccess({ ready: true }, "req1"), {
    ok: true, data: { ready: true }, request_id: "req1",
  });
  assertEquals(makeApiFailure("BAD_INPUT", "Invalid input", "req2"), {
    ok: false,
    error: { code: "BAD_INPUT", message: "Invalid input" },
    request_id: "req2",
  });
});
