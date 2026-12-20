"use client";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/lib/cart";
import { getProduct } from "@/lib/products";
import { formatINR } from "@/lib/money";
import Quantity from "@/components/Quantity";
import PageHeader from "@/components/PageHeader";
import { Parchment } from "@/components/Layers";
import { OrnateFrame } from "@/components/ThemeBits";

export default function CartPage() {
  const { lines, ready, subtotalPaise, setQty, remove } = useCart();
  return (
    <>
      <PageHeader label="Your selection" title="Cart" />
      <Parchment>
        <div className="mx-auto max-w-[1400px] px-5 md:px-10">
          {!ready ? (
            <div className="skeleton h-40 max-w-3xl" />
          ) : lines.length === 0 ? (
            <div className="max-w-md py-10">
              <p className="display text-4xl">Your cart is empty</p>
              <p className="mt-3 text-[#5a4a2a]">
                Begin your ritual with something from the collection.
              </p>
              <Link href="/shop" className="btn btn-dark mt-8">
                Explore the Collection
              </Link>
            </div>
          ) : (
            <div className="grid gap-14 lg:grid-cols-[1.6fr_1fr]">
              <ul className="divide-y divide-[#a1823f]/30 border-y border-[#a1823f]/30">
                {lines.map((l) => {
                  const p = getProduct(l.slug)!;
                  return (
                    <li key={l.slug} className="flex gap-5 py-6">
                      <Link
                        href={`/products/${p.slug}`}
                        className="relative h-36 w-28 shrink-0 bg-[#efe5cf]"
                      >
                        <Image
                          src={p.image}
                          alt={p.name}
                          fill
                          sizes="112px"
                          className="object-contain p-2"
                        />
                      </Link>
                      <div className="flex flex-1 flex-col justify-between">
                        <div className="flex justify-between gap-4">
                          <div>
                            <p className="font-serif text-2xl">{p.shortName}</p>
                            <p className="text-sm text-[#5a4a2a]">
                              {formatINR(p.pricePaise)}
                              {p.size ? ` · ${p.size}` : ""}
                            </p>
                          </div>
                          <p className="tabular-nums">
                            {formatINR(p.pricePaise * l.quantity)}
                          </p>
                        </div>
                        <div className="flex items-center justify-between">
                          <Quantity
                            value={l.quantity}
                            max={p.maxPerOrder}
                            onChange={(n) => setQty(l.slug, n)}
                            label={p.shortName}
                          />
                          <button
                            className="text-xs underline underline-offset-4 text-[#5a4a2a]"
                            onClick={() => remove(l.slug)}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
              <aside className="h-fit">
                <OrnateFrame>
                  <h2 className="display text-3xl">Summary</h2>
                  <div className="mt-6 flex justify-between">
                    <span>Subtotal</span>
                    <span className="tabular-nums">
                      {formatINR(subtotalPaise)}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-[#5a4a2a]">
                    Shipping is confirmed at checkout.
                  </p>
                  <Link href="/checkout" className="btn btn-dark mt-6 w-full">
                    Proceed to Checkout
                  </Link>
                </OrnateFrame>
              </aside>
            </div>
          )}
        </div>
      </Parchment>
    </>
  );
}
