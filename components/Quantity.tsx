"use client";
import { motion, AnimatePresence } from "motion/react";

export default function Quantity({ value, onChange, max = 10, label }: { value: number; onChange: (n: number) => void; max?: number; label: string }) {
  const btn = "grid h-11 w-11 place-items-center text-lg transition-colors hover:bg-cream disabled:opacity-30";
  return (
    <div role="group" aria-label={`Quantity for ${label}`} className="inline-flex items-center border border-sand bg-white/40">
      <button type="button" className={btn} aria-label="Decrease quantity" disabled={value <= 1} onClick={() => onChange(value - 1)}>−</button>
      <span className="relative grid h-11 w-10 place-items-center overflow-hidden text-sm tabular-nums" aria-live="polite">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span key={value} initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -12, opacity: 0 }} transition={{ duration: 0.2 }}>{value}</motion.span>
        </AnimatePresence>
      </span>
      <button type="button" className={btn} aria-label="Increase quantity" disabled={value >= max} onClick={() => onChange(value + 1)}>+</button>
    </div>
  );
}
