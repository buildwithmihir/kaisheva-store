import { NextResponse } from "next/server";
import { verifySchema } from "@/lib/validation";
import { paymentConfig } from "@/lib/server/config";
import { razorpay } from "@/lib/server/razorpay";
import { getOrderWithAccess, markAuthorized, markPaid, stampVerified } from "@/lib/server/orders";
import { clientIp, rateLimit, verifyPaymentSignature } from "@/lib/server/security";
import { errorResponse, readJson, tooMany } from "@/lib/server/http";

export const runtime = "nodejs";

/**
 * Called by the browser after Razorpay Checkout returns. The browser's claim is NOT trusted:
 *  1. verify the HMAC signature with the server-only key secret, then
 *  2. fetch the payment from Razorpay's API and confirm order id, amount, currency and status.
 * Only then is the order marked paid (idempotently — the webhook may do the same).
 */
export async function POST(req: Request) {
  try {
    if (!rateLimit(`verify:${clientIp(req)}`, 20, 60_000)) return tooMany();
    const b = verifySchema.parse(await readJson(req));
    const { keySecret } = paymentConfig();
    const order = await getOrderWithAccess(b.orderRef, b.token);
    if (!order || order.razorpay_order_id !== b.razorpay_order_id)
      return NextResponse.json({ error: "Order not found." }, { status: 404 });

    const ok = verifyPaymentSignature({
      orderId: b.razorpay_order_id,
      paymentId: b.razorpay_payment_id,
      signature: b.razorpay_signature,
      keySecret,
    });
    if (!ok) return NextResponse.json({ error: "Payment could not be verified." }, { status: 400 });

    const payment = await razorpay().payments.fetch(b.razorpay_payment_id);
    if (payment.order_id !== order.razorpay_order_id || Number(payment.amount) !== order.total_paise || payment.currency !== "INR")
      return NextResponse.json({ error: "Payment details do not match this order." }, { status: 400 });

    if (payment.status === "captured") {
      await markPaid({
        razorpayOrderId: order.razorpay_order_id!,
        paymentId: payment.id,
        amountPaise: order.total_paise,
        currency: "INR",
        verified: true,
      });
      await stampVerified(order.razorpay_order_id!);
      return NextResponse.json({ status: "paid" });
    }
    if (payment.status === "authorized") {
      await markAuthorized(order.razorpay_order_id!, payment.id);
      return NextResponse.json({ status: "processing" }); // webhook will confirm capture
    }
    return NextResponse.json({ status: "failed" });
  } catch (e) {
    return errorResponse(e);
  }
}
