"use client";
import Image from "next/image";
import Link from "next/link";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";

type Item = { src: string; alt: string; w: number; h: number; height: string; depth: number; delay: number };

// Heights are in container-width units (cqw) so the composition scales identically on every screen.
// Aspect ratios come from the trimmed originals; packs are never stretched or cropped.
const items: Item[] = [
  { src: "/products/triphala-face-wash.png", alt: "KaiSHEVA Triphala Powder Face Wash", w: 331, h: 1038, height: "46cqw", depth: 10, delay: 0.35 },
  { src: "/products/sunscreen.png", alt: "KaiSHEVA Broad Spectrum Sunscreen SPF 50", w: 295, h: 1077, height: "56cqw", depth: 18, delay: 0.45 },
  { src: "/products/moon-glow-cream.png", alt: "KaiSHEVA Moon Glow Cream jar", w: 706, h: 619, height: "26cqw", depth: 28, delay: 0.55 },
  { src: "/products/under-eye-roll-on.png", alt: "KaiSHEVA Under Eye Roll On", w: 280, h: 1099, height: "51cqw", depth: 14, delay: 0.65 },
];

export default function Hero() {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 16 });
  const sy = useSpring(my, { stiffness: 60, damping: 16 });
  const glowX = useTransform(sx, (v) => `${68 + v * 10}%`);

  return (
    <section
      className="relative isolate overflow-hidden bg-[#eee4d0]"
      onPointerMove={(e) => {
        if (e.pointerType === "touch") return;
        mx.set(e.clientX / window.innerWidth - 0.5);
        my.set(e.clientY / window.innerHeight - 0.5);
      }}
    >
      <motion.div aria-hidden className="absolute inset-0 -z-10" style={{ background: "radial-gradient(65% 90% at var(--gx) 20%, rgba(255,247,226,1), transparent 70%), linear-gradient(180deg,#f3ecdc 0%,#e8dcc2 100%)", ["--gx" as string]: glowX }} />
      <div aria-hidden className="grain absolute inset-0 -z-10" />

      <div className="mx-auto grid max-w-[1400px] items-center gap-6 px-5 pb-8 pt-24 md:grid-cols-[1fr_1.05fr] md:gap-8 md:px-10 md:pb-8 md:pt-24">
        <div className="relative z-10">
          <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.05 }} className="label text-[#6b5a2e]">Where Ayurveda meets science</motion.p>
          <h1 className="display mt-4 text-[clamp(2.7rem,5.4vw,4.9rem)] text-[#2a2a1c]">
            {["Your Skin,", "Elevated."].map((line, i) => (
              <span key={line} className="block overflow-hidden pb-[.1em]">
                <motion.span className={`block ${i ? "italic text-olive" : ""}`} initial={{ y: "105%" }} animate={{ y: 0 }} transition={{ duration: 1, delay: 0.1 + i * 0.12, ease: [0.22, 1, 0.36, 1] }}>{line}</motion.span>
              </span>
            ))}
          </h1>
          <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.45 }} className="mt-3 max-w-md text-base leading-relaxed text-[#4d4a37] md:text-lg">
            Thoughtfully crafted skincare for the rituals that make you glow.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.6 }} className="mt-6 flex flex-wrap gap-2.5 sm:gap-3">
            <Link href="/#collection" className="btn btn-dark !px-5 sm:!px-7">Shop the Collection</Link>
            <Link href="/about" className="btn btn-ghost border-[#2a2a1c]/50 !px-5 sm:!px-7">Our Story</Link>
          </motion.div>
        </div>

        <div className="relative z-0 [container-type:inline-size]">
          <div className="relative mx-auto flex h-[58cqw] w-full max-w-[640px] items-end justify-center gap-[3cqw] pb-[4cqw]">
            <div aria-hidden className="absolute bottom-[2.5cqw] left-1/2 h-[5cqw] w-[92%] -translate-x-1/2 rounded-[50%] bg-[#3a2a10]/30 blur-[14px]" />
            {items.map((it, idx) => (
              <ParallaxItem key={it.src} it={it} sx={sx} sy={sy} priority={idx < 2} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function ParallaxItem({ it, sx, sy, priority }: { it: Item; sx: ReturnType<typeof useSpring>; sy: ReturnType<typeof useSpring>; priority: boolean }) {
  const x = useTransform(sx, (v) => v * -it.depth);
  const y = useTransform(sy, (v) => v * -it.depth * 0.4);
  return (
    <motion.div style={{ x, y, height: it.height, aspectRatio: `${it.w} / ${it.h}` }} className="relative shrink-0">
      <motion.div className="relative h-full w-full" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: it.delay, ease: [0.22, 1, 0.36, 1] }}>
        <Image src={it.src} alt={it.alt} fill priority={priority} sizes="(max-width: 768px) 25vw, 14vw" className="object-contain pack-shadow" />
      </motion.div>
    </motion.div>
  );
}
