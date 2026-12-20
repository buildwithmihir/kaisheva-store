"use client";
import Image from "next/image";
import Link from "next/link";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";

type Item = { src: string; alt: string; w: number; h: number; height: string; depth: number; delay: number; float: number; sway: number };

// Golden dust specks drifting upward (fixed values, so server and browser render the same).
const dust = [
  { l: "8%", b: "18%", s: 5, dur: 9, del: 0, dx: 14 }, { l: "22%", b: "10%", s: 3, dur: 11, del: 2, dx: -10 }, { l: "36%", b: "22%", s: 4, dur: 8, del: 4, dx: 8 },
  { l: "52%", b: "12%", s: 6, dur: 12, del: 1, dx: -14 }, { l: "66%", b: "20%", s: 3, dur: 10, del: 5, dx: 12 }, { l: "78%", b: "8%", s: 5, dur: 9, del: 3, dx: -8 },
  { l: "90%", b: "16%", s: 4, dur: 11, del: 6, dx: 10 }, { l: "44%", b: "6%", s: 3, dur: 13, del: 7, dx: -6 },
];

// Heights are in container-width units (cqw) so the composition scales identically on every screen.
// Aspect ratios come from the trimmed originals; packs are never stretched or cropped.
const items: Item[] = [
  { src: "/products/triphala-face-wash.png", alt: "KaiSHEVA Triphala Powder Face Wash", w: 331, h: 1038, height: "46cqw", depth: 10, delay: 0.35, float: 5.2, sway: 1.2 },
  { src: "/products/sunscreen.png", alt: "KaiSHEVA Broad Spectrum Sunscreen SPF 50", w: 295, h: 1077, height: "56cqw", depth: 18, delay: 0.45, float: 6.4, sway: -1 },
  { src: "/products/moon-glow-cream.png", alt: "KaiSHEVA Moon Glow Cream jar", w: 706, h: 619, height: "26cqw", depth: 28, delay: 0.55, float: 5.8, sway: 0.8 },
  { src: "/products/under-eye-roll-on.png", alt: "KaiSHEVA Under Eye Roll On", w: 280, h: 1099, height: "51cqw", depth: 14, delay: 0.65, float: 6.9, sway: -1.2 },
];

export default function Hero() {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 16 });
  const sy = useSpring(my, { stiffness: 60, damping: 16 });
  const glowX = useTransform(sx, (v) => `${68 + v * 10}%`);
  const reduce = !!useReducedMotion();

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
            <motion.div aria-hidden className="absolute inset-x-[6%] top-[4%] bottom-[8%] -z-10 rounded-full bg-[radial-gradient(closest-side,rgba(255,232,170,.75),transparent)] blur-2xl" animate={reduce ? undefined : { opacity: [0.55, 1, 0.55], scale: [0.96, 1.04, 0.96] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }} />
            <div aria-hidden className="absolute bottom-[2.5cqw] left-1/2 h-[5cqw] w-[92%] -translate-x-1/2 rounded-[50%] bg-[#3a2a10]/30 blur-[14px]" />
            {!reduce && dust.map((d, i) => (
              <span key={i} aria-hidden className="dust" style={{ left: d.l, bottom: d.b, width: d.s, height: d.s, ["--dur" as string]: `${d.dur}s`, ["--del" as string]: `${d.del}s`, ["--dx" as string]: `${d.dx}px` }} />
            ))}
            {items.map((it, idx) => (
              <ParallaxItem key={it.src} it={it} sx={sx} sy={sy} priority={idx < 2} reduce={reduce} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function ParallaxItem({ it, sx, sy, priority, reduce }: { it: Item; sx: ReturnType<typeof useSpring>; sy: ReturnType<typeof useSpring>; priority: boolean; reduce: boolean }) {
  const x = useTransform(sx, (v) => v * -it.depth);
  const y = useTransform(sy, (v) => v * -it.depth * 0.4);
  return (
    <motion.div style={{ x, y, height: it.height, aspectRatio: `${it.w} / ${it.h}` }} className="relative shrink-0">
      <motion.div className="relative h-full w-full" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: it.delay, ease: [0.22, 1, 0.36, 1] }}>
        {/* Endless gentle float + sway, starting after the entrance finishes */}
        <motion.div className="relative h-full w-full" animate={reduce ? undefined : { y: [0, -14, 0], rotate: [0, it.sway, 0] }} transition={{ duration: it.float, delay: it.delay + 1, repeat: Infinity, ease: "easeInOut" }}>
          <Image src={it.src} alt={it.alt} fill priority={priority} sizes="(max-width: 768px) 25vw, 14vw" className="object-contain pack-shadow" />
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
