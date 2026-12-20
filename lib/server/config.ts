import "server-only";

/**
 * Server-only configuration. Throws a clear error when something required is missing —
 * the store NEVER silently falls back to fake payments.
 */
function required(name: string): string {
  const v = process.env[name];
  if (!v || !v.trim()) {
    throw new ConfigError(`Missing environment variable ${name}. See .env.example and README.md.`);
  }
  return v.trim();
}

export class ConfigError extends Error {}

export type PaymentMode = "test" | "live";

export function paymentConfig() {
  const mode = (process.env.RAZORPAY_MODE ?? "test").trim();
  if (mode !== "test" && mode !== "live") {
    throw new ConfigError('RAZORPAY_MODE must be exactly "test" or "live".');
  }
  const keyId = required("RAZORPAY_KEY_ID");
  const keySecret = required("RAZORPAY_KEY_SECRET");
  const expectedPrefix = mode === "live" ? "rzp_live_" : "rzp_test_";
  if (!keyId.startsWith(expectedPrefix)) {
    throw new ConfigError(
      `RAZORPAY_MODE is "${mode}" but RAZORPAY_KEY_ID does not start with ${expectedPrefix}. Refusing to take payments with mismatched keys.`,
    );
  }
  return { mode: mode as PaymentMode, keyId, keySecret };
}

export const webhookSecret = () => required("RAZORPAY_WEBHOOK_SECRET");

export function supabaseConfig() {
  return {
    url: required("SUPABASE_URL"),
    serviceRoleKey: required("SUPABASE_SERVICE_ROLE_KEY"),
  };
}

export const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
export const supportEmail = () => process.env.NEXT_PUBLIC_SUPPORT_EMAIL ?? "support@example.com";

export function emailConfig() {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.EMAIL_FROM?.trim();
  if (!apiKey || !from) return null;
  return { apiKey, from };
}
