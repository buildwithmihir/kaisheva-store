"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useCart } from "@/lib/cart";
import { getProduct } from "@/lib/products";
import { formatINR } from "@/lib/money";
import Quantity from "./Quantity";

export default function CartDrawer() {
  const { lines, drawerOpen, setDrawerOpen, subtotalPaise, setQty, remove, ready } = useCart();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!drawerOpen) return;
    const prev = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDrawerOpen(false);
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; prev?.focus?.(); };
  }, [drawerOpen, setDrawerOpen]);

  return (
    <AnimatePresence>
      {drawerOpen && (
        <>
          <motion.div className="fixed inset-0 z-50 bg-night/50 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDrawerOpen(false)} />
          <motion.aside role="dialog" aria-modal="true" aria-label="Shopping cart" className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col bg-ivory shadow-2xl" initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>
            <div className="flex items-center justify-between border-b border-sand px-6 py-5">
              <h2 className="display text-3xl">Your Cart</h2>
              <button ref={closeRef} type="button" className="label h-11 px-2" onClick={() => setDrawerOpen(false)}>Close</button>
            </div>
            <div className="flex-1 overflow-y-auto px-6">
              {!ready ? (
                <div className="skeleton mt-6 h-28" />
              ) : lines.length === 0 ? (
                <div className="grid h-full place-items-center text-center">
                  <div>
                    <p className="display text-3xl">Your cart is empty</p>
                    <p className="mt-3 text-sm text-mute">Begin your ritual with something from the collection.</p>
                    <Link href="/shop" onClick={() => setDrawerOpen(false)} className="btn btn-dark mt-8">Explore the Collection</Link>
                  </div>
                </div>
              ) : (
                <ul className="divide-y divide-sand">
                  <AnimatePresence initial={false}>
                    {lines.map((l) => {
                      const p = getProduct(l.slug)!;
                      return (
                        <motion.li key={l.slug} layout exit={{ opacity: 0, height: 0 }} className="flex gap-4 py-5">
                          <div className="relative h-28 w-24 shrink-0 bg-cream"><Image src={p.image} alt="" fill sizes="96px" className="object-contain p-2" /></div>
                          <div className="flex flex-1 flex-col justify-between">
                            <div className="flex justify-between gap-3">
                              <div>
                                <p className="font-serif text-xl leading-tight">{p.shortName}</p>
                                {p.size && <p className="mt-1 text-xs text-mute">{p.size}</p>}
                              </div>
                              <p className="tabular-nums">{formatINR(p.pricePaise * l.quantity)}</p>
                            </div>
                            <div className="flex items-center justify-between">
                              <Quantity value={l.quantity} max={p.maxPerOrder} onChange={(n) => setQty(l.slug, n)} label={p.shortName} />
                              <button type="button" className="text-xs underline underline-offset-4 text-mute hover:text-ink" onClick={() => remove(l.slug)}>Remove</button>
                            </div>
                          </div>
                        </motion.li>
                      );
                    })}
                  </AnimatePresence>
                </ul>
              )}
            </div>
            {lines.length > 0 && (
              <div className="border-t border-sand px-6 py-5">
                <div className="flex justify-between text-sm"><span>Subtotal</span><span className="tabular-nums">{formatINR(subtotalPaise)}</span></div>
                <p className="mt-1 text-xs text-mute">Shipping and final total are confirmed at checkout.</p>
                <Link href="/checkout" onClick={() => setDrawerOpen(false)} className="btn btn-dark mt-4 w-full">Checkout</Link>
                <Link href="/cart" onClick={() => setDrawerOpen(false)} className="mt-3 block text-center text-xs underline underline-offset-4 text-mute">View full cart</Link>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
