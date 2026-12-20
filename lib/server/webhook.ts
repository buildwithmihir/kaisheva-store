import "server-only";

type Deps = {
  recordEvent: (e: { eventId: string; type: string; orderId?: string; paymentId?: string }) => Promise<boolean>;
  markPaid: (a: { razorpayOrderId: string; paymentId: string; amountPaise: number; currency: string; verified: boolean }) => Promise<{ transitioned: boolean }>;
  markFailed: (orderId: string) => Promise<void>;
  markAuthorized: (orderId: string, paymentId: string) => Promise<void>;
  markRefunded: (orderId: string) => Promise<void>;
  stampVerified: (orderId: string) => Promise<void>;
  /** Removes an event record so a failed attempt can be retried by Razorpay. */
  forgetEvent: (eventId: string) => Promise<void>;
};

type Payload = {
  event?: string;
  payload?: { payment?: { entity?: { id?: string; order_id?: string; amount?: number; currency?: string } } };
};

/** Pure-ish event handler, separated from the route so it can be unit-tested with fakes. */
export async function processWebhook(body: Payload, eventId: string, d: Deps) {
  const type = body.event ?? "unknown";
  const pay = body.payload?.payment?.entity;
  const orderId = pay?.order_id;
  const paymentId = pay?.id;

  const isNew = await d.recordEvent({ eventId, type, orderId, paymentId });
  if (!isNew) return { duplicate: true };
  try {
    return await handle(type, orderId, paymentId, pay, d);
  } catch (e) {
    // Processing failed after we claimed the event id: release it, otherwise Razorpay's retry
    // would be discarded as a "duplicate" and the payment would never be applied.
    await d.forgetEvent(eventId).catch(() => {});
    throw e;
  }
}

async function handle(type: string, orderId: string | undefined, paymentId: string | undefined, pay: { amount?: number; currency?: string } | undefined, d: Deps) {
  if (!orderId || !paymentId) return { ignored: true };

  switch (type) {
    case "payment.captured":
    case "order.paid":
      // The webhook is authoritative; it is signature-verified against the raw body in the route.
      await d.markPaid({ razorpayOrderId: orderId, paymentId, amountPaise: Number(pay?.amount), currency: String(pay?.currency), verified: true });
      await d.stampVerified(orderId);
      break;
    case "payment.authorized":
      await d.markAuthorized(orderId, paymentId);
      break;
    case "payment.failed":
      await d.markFailed(orderId); // never downgrades an already-paid order
      break;
    case "refund.processed":
    case "refund.created":
      if (type === "refund.processed") await d.markRefunded(orderId);
      break;
    default:
      return { ignored: true };
  }
  return { handled: type };
}
