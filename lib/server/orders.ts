import "server-only";
import { db } from "./db";
import { newAccessToken, newOrderRef, hashToken, safeEqual } from "./security";
import type { CustomerInput } from "../validation";
import type { priceCart } from "../pricing";
import { sendOrderConfirmation } from "./email";

export type OrderRow = {
  id: string;
  order_ref: string;
  access_token_hash: string;
  status: "pending" | "authorized" | "paid" | "failed" | "refunded";
  total_paise: number;
  subtotal_paise: number;
  shipping_paise: number;
  currency: string;
  payment_mode: "test" | "live";
  customer_name: string;
  customer_email: string;
  razorpay_order_id: string | null;
  razorpay_payment_id: string | null;
  email_sent_at: string | null;
  created_at: string;
};

export async function createPendingOrder(args: {
  customer: CustomerInput;
  priced: ReturnType<typeof priceCart>;
  mode: "test" | "live";
}) {
  const orderRef = newOrderRef();
  const token = newAccessToken();
  const { customer, priced, mode } = args;
  const { data, error } = await db()
    .from("orders")
    .insert({
      order_ref: orderRef,
      access_token_hash: hashToken(token),
      subtotal_paise: priced.subtotalPaise,
      shipping_paise: priced.shippingPaise,
      total_paise: priced.totalPaise,
      payment_mode: mode,
      customer_name: customer.fullName,
      customer_email: customer.email,
      customer_phone: customer.phone,
      address_line1: customer.addressLine1,
      address_line2: customer.addressLine2 || null,
      city: customer.city,
      state: customer.state,
      pincode: customer.pincode,
      country: customer.country,
    })
    .select("id")
    .single();
  if (error || !data) throw new Error("Could not create order");

  const { error: itemsErr } = await db().from("order_items").insert(
    priced.lines.map((l) => ({
      order_id: data.id,
      product_slug: l.slug,
      product_name: l.name,
      unit_paise: l.unitPaise,
      quantity: l.quantity,
      line_paise: l.linePaise,
    })),
  );
  if (itemsErr) {
    await db().from("orders").delete().eq("id", data.id);
    throw new Error("Could not create order items");
  }
  return { orderId: data.id as string, orderRef, token };
}

export async function attachRazorpayOrder(orderId: string, razorpayOrderId: string) {
  const { error } = await db().from("orders").update({ razorpay_order_id: razorpayOrderId }).eq("id", orderId);
  if (error) throw new Error("Could not link payment order");
}

/** Loads an order only if the caller presents the correct secret token. */
export async function getOrderWithAccess(orderRef: string, token: string) {
  const { data } = await db().from("orders").select("*").eq("order_ref", orderRef).maybeSingle();
  if (!data) return null;
  if (!safeEqual(hashToken(token), (data as OrderRow).access_token_hash)) return null;
  return data as OrderRow;
}

export async function getOrderItems(orderId: string) {
  const { data } = await db()
    .from("order_items")
    .select("product_name, quantity, unit_paise, line_paise")
    .eq("order_id", orderId)
    .order("product_name");
  return (data ?? []) as { product_name: string; quantity: number; unit_paise: number; line_paise: number }[];
}

/**
 * Idempotent transition to PAID. Safe to call from both the browser-verify route and the webhook,
 * concurrently and repeatedly: the SQL function only matches unpaid rows, so exactly one caller
 * "wins" and only that caller sends the confirmation email.
 */
export async function markPaid(args: {
  razorpayOrderId: string;
  paymentId: string;
  amountPaise: number;
  currency: string;
  verified: boolean;
}): Promise<{ transitioned: boolean }> {
  const { data, error } = await db().rpc("mark_order_paid", {
    p_razorpay_order_id: args.razorpayOrderId,
    p_payment_id: args.paymentId,
    p_amount_paise: args.amountPaise,
    p_currency: args.currency,
    p_verified: args.verified,
  });
  if (error) throw new Error("markPaid failed");
  const rows = (data ?? []) as OrderRow[];
  if (rows.length) {
    await sendConfirmationOnce(rows[0].id);
    return { transitioned: true };
  }
  return { transitioned: false };
}

/** Records the payment id + verified timestamp on an already-paid order (webhook arrived first). */
export async function stampVerified(razorpayOrderId: string) {
  await db()
    .from("orders")
    .update({ payment_verified_at: new Date().toISOString() })
    .eq("razorpay_order_id", razorpayOrderId)
    .is("payment_verified_at", null);
}

/** Only moves an order out of pending/authorized. A paid order is never downgraded by a failure event. */
export async function markFailed(razorpayOrderId: string) {
  await db().from("orders").update({ status: "failed" }).eq("razorpay_order_id", razorpayOrderId).in("status", ["pending", "authorized"]);
}
export async function markAuthorized(razorpayOrderId: string, paymentId: string) {
  await db()
    .from("orders")
    .update({ status: "authorized", razorpay_payment_id: paymentId })
    .eq("razorpay_order_id", razorpayOrderId)
    .in("status", ["pending", "failed"]);
}
export async function markRefunded(razorpayOrderId: string) {
  await db().from("orders").update({ status: "refunded" }).eq("razorpay_order_id", razorpayOrderId).eq("status", "paid");
}

async function sendConfirmationOnce(orderId: string) {
  // Claim the email slot atomically; only one caller gets a row back.
  const { data: claimed } = await db()
    .from("orders")
    .update({ email_sent_at: new Date().toISOString() })
    .eq("id", orderId)
    .eq("status", "paid")
    .is("email_sent_at", null)
    .select("*")
    .maybeSingle();
  if (!claimed) return;
  const items = await getOrderItems(orderId);
  const sent = await sendOrderConfirmation(claimed as OrderRow, items);
  if (!sent) {
    // Not configured or provider error: release the claim so a later retry/manual resend is possible.
    await db().from("orders").update({ email_sent_at: null }).eq("id", orderId);
  }
}

/** Records a webhook delivery. Returns false when this event id was already processed. */
export async function recordEvent(e: { eventId: string; type: string; orderId?: string; paymentId?: string }) {
  const { error } = await db().from("payment_events").insert({
    razorpay_event_id: e.eventId,
    event_type: e.type,
    razorpay_order_id: e.orderId ?? null,
    razorpay_payment_id: e.paymentId ?? null,
  });
  if (!error) return true;
  if (error.code === "23505") return false; // unique violation => duplicate delivery
  throw new Error("Could not record event");
}

export async function forgetEvent(eventId: string) {
  await db().from("payment_events").delete().eq("razorpay_event_id", eventId);
}
