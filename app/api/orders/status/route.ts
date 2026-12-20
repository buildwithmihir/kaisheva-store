import { NextResponse } from "next/server";
import { accessSchema } from "@/lib/validation";
import { getOrderItems, getOrderWithAccess } from "@/lib/server/orders";
import { clientIp, rateLimit } from "@/lib/server/security";
import { errorResponse, readJson, tooMany } from "@/lib/server/http";

export const runtime = "nodejs";

/** Public order lookup. Requires the unguessable per-order token; returns no address/phone/email. */
export async function POST(req: Request) {
  try {
    if (!rateLimit(`status:${clientIp(req)}`, 60, 60_000)) return tooMany();
    const { orderRef, token } = accessSchema.parse(await readJson(req));
    const order = await getOrderWithAccess(orderRef, token);
    if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
    const items = await getOrderItems(order.id);
    return NextResponse.json({
      orderRef: order.order_ref,
      status: order.status,
      totalPaise: order.total_paise,
      mode: order.payment_mode,
      items: items.map((i) => ({ name: i.product_name, quantity: i.quantity, linePaise: i.line_paise })),
    });
  } catch (e) {
    return errorResponse(e);
  }
}
