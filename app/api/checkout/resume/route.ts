import { NextResponse } from "next/server";
import { accessSchema } from "@/lib/validation";
import { paymentConfig } from "@/lib/server/config";
import { getOrderWithAccess } from "@/lib/server/orders";
import { clientIp, rateLimit } from "@/lib/server/security";
import { errorResponse, readJson, tooMany } from "@/lib/server/http";
import { db } from "@/lib/server/db";

export const runtime = "nodejs";

/**
 * Safe retry: re-opens checkout against the SAME Razorpay order. A Razorpay order can only be paid
 * once, so a retry can never charge the customer twice for the same order.
 */
export async function POST(req: Request) {
  try {
    if (!rateLimit(`resume:${clientIp(req)}`, 15, 60_000)) return tooMany();
    const { orderRef, token } = accessSchema.parse(await readJson(req));
    const { keyId, mode } = paymentConfig();
    const order = await getOrderWithAccess(orderRef, token);
    if (!order || !order.razorpay_order_id) return NextResponse.json({ error: "Order not found." }, { status: 404 });
    if (order.status === "paid") return NextResponse.json({ alreadyPaid: true });
    if (order.status === "refunded") return NextResponse.json({ error: "This order can no longer be paid." }, { status: 409 });
    if (order.payment_mode !== mode) return NextResponse.json({ error: "This order was created in a different payment mode." }, { status: 409 });
    if (order.status === "failed") await db().from("orders").update({ status: "pending" }).eq("id", order.id).eq("status", "failed");
    const { data: cust } = await db().from("orders").select("customer_name, customer_email, customer_phone").eq("id", order.id).single();
    return NextResponse.json({
      orderRef,
      token,
      razorpayOrderId: order.razorpay_order_id,
      amountPaise: order.total_paise,
      keyId,
      mode,
      prefill: { name: cust?.customer_name, email: cust?.customer_email, contact: cust?.customer_phone },
    });
  } catch (e) {
    return errorResponse(e);
  }
}
