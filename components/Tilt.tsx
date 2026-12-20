"use client";
import { useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";

/** Pointer-driven 3D tilt (mouse/pen only). Touch devices get the static, still-premium state. */
export default function Tilt({ children, max = 8, className }: { children: React.ReactNode; max?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0.5);
  const y = useMotionValue(0.5);
  const sx = useSpring(x, { stiffness: 140, damping: 18 });
  const sy = useSpring(y, { stiffness: 140, damping: 18 });
  const rotateY = useTransform(sx, [0, 1], [-max, max]);
  const rotateX = useTransform(sy, [0, 1], [max, -max]);
  const glare = useTransform(sx, [0, 1], ["30%", "70%"]);

  return (
    <div style={{ perspective: 1000 }} className={className}>
      <motion.div
        ref={ref}
        className="tilt relative h-full w-full"
        style={{ rotateX, rotateY }}
        onPointerMove={(e) => {
          if (e.pointerType === "touch" || !ref.current) return;
          const r = ref.current.getBoundingClientRect();
          x.set((e.clientX - r.left) / r.width);
          y.set((e.clientY - r.top) / r.height);
        }}
        onPointerLeave={() => { x.set(0.5); y.set(0.5); }}
        whileHover={{ scale: 1.02 }}
        transition={{ duration: 0.6 }}
      >
        {children}
        <motion.span
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 [div:hover>&]:opacity-100"
          style={{ background: "radial-gradient(circle at var(--gx) 30%, rgba(255,255,255,.35), transparent 55%)", ["--gx" as string]: glare }}
        />
      </motion.div>
    </div>
  );
}
