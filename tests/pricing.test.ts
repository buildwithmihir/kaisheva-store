import { describe, expect, it } from "vitest";
import { priceCart, PricingError } from "@/lib/pricing";
import { formatINR } from "@/lib/money";
import { createOrderSchema, customerSchema } from "@/lib/validation";

describe("priceCart (server-side pricing)", () => {
  it("computes integer paise from the trusted catalog", () => {
    const r = priceCart([{ slug: "moon-glow-cream", quantity: 2 }, { slug: "sunscreen", quantity: 1 }]);
    expect(r.subtotalPaise).toBe(149900 * 2 + 129900);
    expect(r.totalPaise).toBe(429700);
    expect(Number.isInteger(r.totalPaise)).toBe(true);
  });
  it("merges duplicate lines", () => {
    expect(priceCart([{ slug: "sunscreen", quantity: 1 }, { slug: "sunscreen", quantity: 2 }]).lines[0].quantity).toBe(3);
  });
  it("ignores any browser-supplied price (schema strips it)", () => {
    const parsed = createOrderSchema.parse({
      items: [{ slug: "sunscreen", quantity: 1, price: 1, pricePaise: 100 }],
      customer: { fullName: "Asha Rao", email: "a@b.co", phone: "9876543210", addressLine1: "12 MG Road", city: "Pune", state: "Maharashtra", pincode: "411001", country: "India" },
    });
    expect(JSON.stringify(parsed.items)).not.toContain("price");
    expect(priceCart(parsed.items).totalPaise).toBe(129900);
  });
  it("rejects unknown products, empty carts and bad quantities", () => {
    expect(() => priceCart([{ slug: "nope", quantity: 1 }])).toThrow(PricingError);
    expect(() => priceCart([])).toThrow(PricingError);
    expect(() => priceCart([{ slug: "sunscreen", quantity: 0 }])).toThrow(PricingError);
    expect(() => priceCart([{ slug: "sunscreen", quantity: 11 }])).toThrow(PricingError);
    expect(() => priceCart([{ slug: "sunscreen", quantity: 1.5 }])).toThrow(PricingError);
  });
  it("formats rupees", () => {
    expect(formatINR(149900)).toBe("₹1,499");
  });
});

describe("customer validation", () => {
  const ok = { fullName: "Asha Rao", email: "A@B.co", phone: "+91 98765-43210", addressLine1: "12 MG Road", city: "Pune", state: "Maharashtra", pincode: "411001", country: "India" };
  it("normalises phone and email", () => {
    const c = customerSchema.parse(ok);
    expect(c.phone).toBe("9876543210");
    expect(c.email).toBe("a@b.co");
  });
  it("rejects bad PIN / phone / country", () => {
    expect(customerSchema.safeParse({ ...ok, pincode: "01234" }).success).toBe(false);
    expect(customerSchema.safeParse({ ...ok, phone: "12345" }).success).toBe(false);
    expect(customerSchema.safeParse({ ...ok, country: "US" }).success).toBe(false);
  });
});
