import { describe, it, expect } from "vitest";
import { buildInvoicePdf } from "@/lib/server/invoice";

const order = {
  order_ref: "KS-ABCDEF123456", status: "paid", payment_mode: "test" as const,
  total_paise: 279800, subtotal_paise: 279800, shipping_paise: 0,
  customer_name: "Mihir शर्मा", customer_email: "a@b.com", customer_phone: "9876543210",
  address_line1: "12 Test Road", address_line2: null, city: "Delhi", state: "Delhi", pincode: "110001", country: "India",
  razorpay_payment_id: "pay_test123", paid_at: "2026-12-20T14:00:00Z", created_at: "2026-12-20T13:59:00Z",
};
const items = [
  { product_name: "Moon Glow Night Cream", quantity: 1, unit_paise: 149900, line_paise: 149900 },
  { product_name: "Sunscreen SPF 50", quantity: 1, unit_paise: 129900, line_paise: 129900 },
];

describe("invoice pdf", () => {
  it("builds a valid PDF even with non-Latin characters in the name", async () => {
    const bytes = await buildInvoicePdf(order, items);
    expect(Buffer.from(bytes.slice(0, 5)).toString()).toBe("%PDF-");
    expect(bytes.length).toBeGreaterThan(1500);
    if (process.env.WRITE_SAMPLE) (await import("node:fs")).writeFileSync(process.env.WRITE_SAMPLE, bytes);
  });
});
