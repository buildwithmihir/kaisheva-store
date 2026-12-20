import { NextResponse } from "next/server";
import { createOrderSchema } from "@/lib/validation";
import { priceCart } from "@/lib/pricing";
import { paymentConfig } from "@/lib/server/config";
import { razorpay } from "@/lib/server/razorpay";
import { attachRazorpayOrder, createPendingOrder } from "@/lib/server/orders";
import { clientIp, rateLimit } from "@/lib/server/security";
import { errorResponse, readJson, tooMany } from "@/lib/server/http";
import { db } from "@/lib/server/db";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    if (!rateLimit(`create:${clientIp(req)}`, 10, 60_000)) return tooMany();
    const body = createOrderSchema.parse(await readJson(req));
    const { mode, keyId } = paymentConfig(); // fails loudly if misconfigured
    // Price comes ONLY from the server catalog. Browser-sent prices don't exist in the schema.
    const priced = priceCart(body.items);
    const order = await createPendingOrder({ customer: body.customer, priced, mode });
    try {
      const rzp = await razorpay().orders.create({
        amount: priced.totalPaise, // integer paise
        currency: "INR",
        receipt: order.orderRef,
        notes: { order_ref: order.orderRef },
      });
      await attachRazorpayOrder(order.orderId, rzp.id);
      return NextResponse.json({
        orderRef: order.orderRef,
        token: order.token,
        razorpayOrderId: rzp.id,
        amountPaise: priced.totalPaise,
        keyId, // public key id only
        mode,
        prefill: { name: body.customer.fullName, email: body.customer.email, contact: body.customer.phone },
      });
    } catch (e) {
      await db().from("orders").delete().eq("id", order.orderId); // don't leave orphan pending orders
      throw e;
    }
  } catch (e) {
    return errorResponse(e);
  }
}
