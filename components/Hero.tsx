"use client";
import Link from "next/link";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import StudioHero from "./StudioHero";

export default function Hero() {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 16 });
  const sy = useSpring(my, { stiffness: 60, damping: 16 });
  const glowX = useTransform(sx, (v) => `${68 + v * 10}%`);

  return (
    <section
      className="wall relative isolate overflow-hidden"
      onPointerMove={(e) => {
        if (e.pointerType === "touch") return;
        mx.set(e.clientX / window.innerWidth - 0.5);
        my.set(e.clientY / window.innerHeight - 0.5);
      }}
    >
      <motion.div
        aria-hidden
        className="absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(65% 90% at var(--gx) 20%, rgba(255,247,226,.7), transparent 70%)",
          ["--gx" as string]: glowX,
        }}
      />
      <div aria-hidden className="grain absolute inset-0 -z-10" />

      <div className="mx-auto grid max-w-[1400px] items-center gap-6 px-5 pb-28 pt-24 md:grid-cols-[1fr_1.05fr] md:gap-8 md:px-10 md:pb-28 md:pt-24">
        <div className="relative z-10">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.05 }}
            className="label text-[#6b5a2e]"
          >
            Where Ayurveda meets science
          </motion.p>
          <h1 className="display mt-4 text-[clamp(2.7rem,5.4vw,4.9rem)] text-[#2a2a1c]">
            {["Your Skin,", "Elevated."].map((line, i) => (
              <span key={line} className="block overflow-hidden pb-[.1em]">
                <motion.span
                  className={`block ${i ? "italic text-olive" : ""}`}
                  initial={{ y: "105%" }}
                  animate={{ y: 0 }}
                  transition={{
                    duration: 1,
                    delay: 0.1 + i * 0.12,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  {line}
                </motion.span>
              </span>
            ))}
          </h1>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.45 }}
            className="mt-3 max-w-md text-base leading-relaxed text-[#4d4a37] md:text-lg"
          >
            Thoughtfully crafted skincare for the rituals that make you glow.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="mt-6 flex flex-wrap gap-2.5 sm:gap-3"
          >
            <Link href="/#collection" className="btn btn-dark !px-5 sm:!px-7">
              Shop the Collection
            </Link>
            <Link
              href="/about"
              className="btn btn-ghost border-[#2a2a1c]/50 !px-5 sm:!px-7"
            >
              Our Story
            </Link>
          </motion.div>
        </div>

        <div className="relative z-0 [container-type:inline-size]">
          <StudioHero sx={sx} sy={sy} />
        </div>
      </div>
    </section>
  );
}
