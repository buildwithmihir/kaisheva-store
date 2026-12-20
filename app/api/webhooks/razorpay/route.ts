import { NextResponse } from "next/server";
import { webhookSecret } from "@/lib/server/config";
import { verifyWebhookSignature } from "@/lib/server/security";
import { markAuthorized, markFailed, markPaid, markRefunded, recordEvent, stampVerified, forgetEvent } from "@/lib/server/orders";
import { processWebhook } from "@/lib/server/webhook";

export const runtime = "nodejs";

export async function POST(req: Request) {
  // Raw body is required: the signature is computed over the exact bytes Razorpay sent.
  const raw = await req.text();
  let secret: string;
  try {
    secret = webhookSecret();
  } catch {
    console.error("[webhook] RAZORPAY_WEBHOOK_SECRET is not configured");
    return NextResponse.json({ error: "Webhook not configured" }, { status: 503 });
  }
  if (!verifyWebhookSignature(raw, req.headers.get("x-razorpay-signature"), secret)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }
  const eventId = req.headers.get("x-razorpay-event-id");
  if (!eventId) return NextResponse.json({ error: "Missing event id" }, { status: 400 });

  try {
    const result = await processWebhook(JSON.parse(raw), eventId, { markAuthorized, markFailed, markPaid, markRefunded, recordEvent, stampVerified, forgetEvent });
    return NextResponse.json({ ok: true, ...result });
  } catch (e) {
    console.error("[webhook] processing error", e instanceof Error ? e.message : "unknown");
    // Non-2xx makes Razorpay retry later, which is what we want for transient failures.
    return NextResponse.json({ error: "Processing failed" }, { status: 500 });
  }
}
