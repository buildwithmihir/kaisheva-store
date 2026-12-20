"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useCart } from "@/lib/cart";

export default function AddToCart({ slug, quantity = 1, className = "btn btn-dark", label = "Add to Cart" }: { slug: string; quantity?: number; className?: string; label?: string }) {
  const { add } = useCart();
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        add(slug, quantity);
        setDone(true);
        setTimeout(() => setDone(false), 1600);
      }}
    >
      <span className="relative inline-flex h-5 items-center overflow-hidden whitespace-nowrap" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={done ? "d" : "i"} initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0 }} transition={{ duration: 0.25 }}>
            {done ? "Added ✓" : label}
          </motion.span>
        </AnimatePresence>
      </span>
    </button>
  );
}
