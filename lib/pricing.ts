import { getProduct } from "./products";

export type PricedLine = {
  slug: string;
  name: string;
  unitPaise: number;
  quantity: number;
  linePaise: number;
};

export class PricingError extends Error {}

/**
 * Prices a cart using ONLY the trusted server catalog. Any price sent by the browser is ignored
 * (the input type has no price field). All maths is integer paise.
 */
export function priceCart(items: { slug: string; quantity: number }[]) {
  if (!items.length) throw new PricingError("Your cart is empty.");
  const merged = new Map<string, number>();
  for (const i of items) merged.set(i.slug, (merged.get(i.slug) ?? 0) + i.quantity);

  const lines: PricedLine[] = [];
  for (const [slug, quantity] of merged) {
    const p = getProduct(slug);
    if (!p) throw new PricingError("One of the products in your cart no longer exists.");
    if (!p.inStock) throw new PricingError(`${p.shortName} is currently unavailable.`);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > p.maxPerOrder)
      throw new PricingError(`Invalid quantity for ${p.shortName}.`);
    lines.push({
      slug,
      name: p.name,
      unitPaise: p.pricePaise,
      quantity,
      linePaise: p.pricePaise * quantity,
    });
  }
  // Shipping is configured here; free by default until the merchant decides otherwise.
  const subtotalPaise = lines.reduce((s, l) => s + l.linePaise, 0);
  const shippingPaise = 0;
  return { lines, subtotalPaise, shippingPaise, totalPaise: subtotalPaise + shippingPaise };
}
