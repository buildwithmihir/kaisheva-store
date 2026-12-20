"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart";
import { formatINR } from "@/lib/money";
import type { Product } from "@/lib/products";
import Quantity from "./Quantity";
import AddToCart from "./AddToCart";

export default function ProductPurchase({ product: p }: { product: Product }) {
  const [qty, setQty] = useState(1);
  const { add } = useCart();
  const router = useRouter();
  return (
    <>
      <div className="mt-8 flex flex-wrap items-center gap-4">
        <Quantity value={qty} onChange={setQty} max={p.maxPerOrder} label={p.shortName} />
        <p className="text-sm text-mute tabular-nums">Total {formatINR(p.pricePaise * qty)}</p>
      </div>
      <div className="mt-6 grid gap-3 lg:grid-cols-2">
        <AddToCart slug={p.slug} quantity={qty} />
        <button type="button" className="btn btn-ghost" onClick={() => { add(p.slug, qty, false); router.push("/checkout"); }}>Buy Now</button>
      </div>
      {/* Sticky mobile bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 border-t border-sand bg-ivory/95 p-3 backdrop-blur md:hidden">
        <div className="pl-2"><p className="font-serif text-lg leading-none">{p.shortName}</p><p className="mt-1 text-sm tabular-nums">{formatINR(p.pricePaise)}</p></div>
        <AddToCart slug={p.slug} quantity={qty} className="btn btn-dark !px-6" />
      </div>
    </>
  );
}
