import { describe, expect, it, vi } from "vitest";
import crypto from "node:crypto";
import { verifyPaymentSignature, verifyWebhookSignature, hmacSha256Hex } from "@/lib/server/security";
import { processWebhook } from "@/lib/server/webhook";

describe("Razorpay checkout signature", () => {
  const secret = "test_secret";
  const sig = crypto.createHmac("sha256", secret).update("order_1|pay_1").digest("hex");
  it("accepts a valid signature", () => expect(verifyPaymentSignature({ orderId: "order_1", paymentId: "pay_1", signature: sig, keySecret: secret })).toBe(true));
  it("rejects tampered ids, wrong secret and garbage", () => {
    expect(verifyPaymentSignature({ orderId: "order_2", paymentId: "pay_1", signature: sig, keySecret: secret })).toBe(false);
    expect(verifyPaymentSignature({ orderId: "order_1", paymentId: "pay_1", signature: sig, keySecret: "other" })).toBe(false);
    expect(verifyPaymentSignature({ orderId: "order_1", paymentId: "pay_1", signature: "abc", keySecret: secret })).toBe(false);
  });
});

describe("Webhook signature (raw body)", () => {
  const body = JSON.stringify({ event: "payment.captured", payload: {} });
  const sig = hmacSha256Hex("whsec", body);
  it("accepts exact raw body", () => expect(verifyWebhookSignature(body, sig, "whsec")).toBe(true));
  it("rejects modified body (even whitespace), missing header, wrong secret", () => {
    expect(verifyWebhookSignature(body + " ", sig, "whsec")).toBe(false);
    expect(verifyWebhookSignature(body, null, "whsec")).toBe(false);
    expect(verifyWebhookSignature(body, sig, "nope")).toBe(false);
  });
});

describe("processWebhook idempotency & state rules", () => {
  const mk = () => {
    const seen = new Set<string>();
    return {
      recordEvent: vi.fn(async (e: { eventId: string }) => (seen.has(e.eventId) ? false : (seen.add(e.eventId), true))),
      markPaid: vi.fn(async () => ({ transitioned: true })),
      markFailed: vi.fn(async () => {}),
      markAuthorized: vi.fn(async () => {}),
      markRefunded: vi.fn(async () => {}),
      stampVerified: vi.fn(async () => {}),
      forgetEvent: vi.fn(async (id: string) => { seen.delete(id); }),
    };
  };
  const evt = (event: string) => ({ event, payload: { payment: { entity: { id: "pay_1", order_id: "order_1", amount: 149900, currency: "INR" } } } });

  it("marks paid once even if the same event is delivered twice", async () => {
    const d = mk();
    await processWebhook(evt("payment.captured"), "evt_1", d);
    const second = await processWebhook(evt("payment.captured"), "evt_1", d);
    expect(second).toEqual({ duplicate: true });
    expect(d.markPaid).toHaveBeenCalledTimes(1);
    expect(d.markPaid).toHaveBeenCalledWith({ razorpayOrderId: "order_1", paymentId: "pay_1", amountPaise: 149900, currency: "INR", verified: true });
  });
  it("payment.failed never calls markPaid", async () => {
    const d = mk();
    await processWebhook(evt("payment.failed"), "evt_2", d);
    expect(d.markPaid).not.toHaveBeenCalled();
    expect(d.markFailed).toHaveBeenCalledWith("order_1");
  });
  it("ignores unknown events", async () => {
    const d = mk();
    expect(await processWebhook(evt("something.else"), "evt_3", d)).toEqual({ ignored: true });
    expect(d.markPaid).not.toHaveBeenCalled();
  });
  it("a transient failure releases the event id so Razorpay's retry is processed, not dropped as a duplicate", async () => {
    const d = mk();
    d.markPaid.mockRejectedValueOnce(new Error("db down"));
    await expect(processWebhook(evt("payment.captured"), "evt_9", d)).rejects.toThrow("db down");
    expect(d.forgetEvent).toHaveBeenCalledWith("evt_9");
    const retry = await processWebhook(evt("payment.captured"), "evt_9", d);
    expect(retry).toEqual({ handled: "payment.captured" });
    expect(d.markPaid).toHaveBeenCalledTimes(2);
  });
});
