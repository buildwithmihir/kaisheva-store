import "server-only";
import crypto from "node:crypto";

export function hmacSha256Hex(secret: string, payload: string | Buffer): string {
  return crypto.createHmac("sha256", secret).update(payload).digest("hex");
}

/** Timing-safe comparison of two hex/utf8 strings of possibly different length. */
export function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ab.length !== bb.length) return false;
  return crypto.timingSafeEqual(ab, bb);
}

/** Razorpay Checkout signature: HMAC_SHA256(order_id + "|" + payment_id, key_secret) */
export function verifyPaymentSignature(args: {
  orderId: string;
  paymentId: string;
  signature: string;
  keySecret: string;
}): boolean {
  const expected = hmacSha256Hex(args.keySecret, `${args.orderId}|${args.paymentId}`);
  return safeEqual(expected, args.signature);
}

/** Webhook signature: HMAC_SHA256(raw_body, webhook_secret). The body MUST be the exact raw bytes. */
export function verifyWebhookSignature(rawBody: string, signature: string | null, secret: string): boolean {
  if (!signature) return false;
  return safeEqual(hmacSha256Hex(secret, rawBody), signature);
}

export const newOrderRef = () => "KS-" + crypto.randomBytes(6).toString("hex").toUpperCase();
export const newAccessToken = () => crypto.randomBytes(24).toString("base64url");
export const hashToken = (t: string) => crypto.createHash("sha256").update(t).digest("hex");

/** Naive per-instance rate limiter. Good enough to blunt abuse; use Upstash/Vercel KV for strict limits. */
const buckets = new Map<string, { n: number; reset: number }>();
export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || b.reset < now) {
    buckets.set(key, { n: 1, reset: now + windowMs });
    return true;
  }
  b.n += 1;
  return b.n <= limit;
}

export function clientIp(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}
