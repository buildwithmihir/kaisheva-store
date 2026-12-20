"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getProduct } from "./products";
import type { CartLine } from "./money";

const KEY = "kaisheva-cart-v1";

type CartCtx = {
  lines: CartLine[];
  ready: boolean;
  count: number;
  subtotalPaise: number;
  drawerOpen: boolean;
  setDrawerOpen: (o: boolean) => void;
  add: (slug: string, qty?: number, openDrawer?: boolean) => void;
  setQty: (slug: string, qty: number) => void;
  remove: (slug: string) => void;
  clear: () => void;
};

const Ctx = createContext<CartCtx | null>(null);

function sanitize(raw: unknown): CartLine[] {
  if (!Array.isArray(raw)) return [];
  const out: CartLine[] = [];
  for (const r of raw) {
    const p = typeof r?.slug === "string" ? getProduct(r.slug) : undefined;
    const q = Number(r?.quantity);
    if (p && Number.isInteger(q) && q >= 1) out.push({ slug: p.slug, quantity: Math.min(q, p.maxPerOrder) });
  }
  return out;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate from localStorage after mount (avoids SSR mismatch)
      setLines(sanitize(JSON.parse(localStorage.getItem(KEY) ?? "[]")));
    } catch {}
    setReady(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key === KEY) {
        try { setLines(sanitize(JSON.parse(e.newValue ?? "[]"))); } catch {}
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch {}
  }, [lines, ready]);

  const add = useCallback((slug: string, qty = 1, openDrawer = true) => {
    const p = getProduct(slug);
    if (!p || !p.inStock) return;
    setLines((prev) => {
      const cur = prev.find((l) => l.slug === slug)?.quantity ?? 0;
      const next = Math.min(cur + Math.max(1, Math.floor(qty)), p.maxPerOrder);
      return cur ? prev.map((l) => (l.slug === slug ? { ...l, quantity: next } : l)) : [...prev, { slug, quantity: next }];
    });
    if (openDrawer) setDrawerOpen(true);
  }, []);

  const setQty = useCallback((slug: string, qty: number) => {
    const p = getProduct(slug);
    if (!p) return;
    setLines((prev) =>
      qty < 1 ? prev.filter((l) => l.slug !== slug) : prev.map((l) => (l.slug === slug ? { ...l, quantity: Math.min(Math.floor(qty), p.maxPerOrder) } : l)),
    );
  }, []);
  const remove = useCallback((slug: string) => setLines((p) => p.filter((l) => l.slug !== slug)), []);
  const clear = useCallback(() => setLines([]), []);

  const value = useMemo<CartCtx>(() => {
    const count = lines.reduce((s, l) => s + l.quantity, 0);
    const subtotalPaise = lines.reduce((s, l) => s + (getProduct(l.slug)?.pricePaise ?? 0) * l.quantity, 0);
    return { lines, ready, count, subtotalPaise, drawerOpen, setDrawerOpen, add, setQty, remove, clear };
  }, [lines, ready, drawerOpen, add, setQty, remove, clear]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart must be used inside CartProvider");
  return c;
}
