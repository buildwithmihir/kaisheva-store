import { NextResponse } from "next/server";
import { accessSchema } from "@/lib/validation";
import { getOrderItems, getOrderWithAccess } from "@/lib/server/orders";
import { buildInvoicePdf, type InvoiceOrder } from "@/lib/server/invoice";
import { clientIp, rateLimit } from "@/lib/server/security";
import { errorResponse, tooMany } from "@/lib/server/http";

export const runtime = "nodejs";

/** PDF download of a paid order. Needs the same secret order token as the status page. */
export async function GET(req: Request) {
  try {
    if (!rateLimit(`invoice:${clientIp(req)}`, 30, 60_000)) return tooMany();
    const url = new URL(req.url);
    const { orderRef, token } = accessSchema.parse({ orderRef: url.searchParams.get("ref"), token: url.searchParams.get("t") });
    const order = await getOrderWithAccess(orderRef, token);
    if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
    if (order.status !== "paid" && order.status !== "refunded") {
      return NextResponse.json({ error: "Receipt is available once payment is confirmed." }, { status: 409 });
    }
    const items = await getOrderItems(order.id);
    const pdf = await buildInvoicePdf(order as unknown as InvoiceOrder, items);
    return new Response(Buffer.from(pdf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="KaiSHEVA-${order.order_ref}.pdf"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (e) {
    return errorResponse(e);
  }
}
