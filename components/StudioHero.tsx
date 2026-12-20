"use client";
import Link from "next/link";
import { motion, useTransform, type MotionValue } from "motion/react";

/**
 * Photoreal hero: one studio-lit product photograph (public/hero/studio-*.webp)
 * with a light layered parallax, a slow light sweep and drifting dust.
 * Replaces the spinning 3D carousel (Showcase3D.tsx is kept; swap back in Hero.tsx if wanted).
 * Regenerate the image with scripts/hero-scene.py or drop in a real/AI photo of the same name.
 */
const spots = [
  {
    slug: "triphal-powder-face-wash",
    name: "Triphala Face Wash",
    x: 12.5,
    w: 15,
  },
  { slug: "sunscreen", name: "Sunscreen SPF 50", x: 28.5, w: 17 },
  { slug: "under-eye-roll-on", name: "Under Eye Roll On", x: 50, w: 12 },
  { slug: "moon-glow-cream", name: "Moon Glow Cream", x: 72, w: 20 },
];

export default function StudioHero({
  sx,
  sy,
}: {
  sx: MotionValue<number>;
  sy: MotionValue<number>;
}) {
  const bx = useTransform(sx, (v) => v * -14);
  const by = useTransform(sy, (v) => v * -8);
  const fx = useTransform(sx, (v) => v * 10);
  const fy = useTransform(sy, (v) => v * 6);

  return (
    <div className="relative mx-auto w-full max-w-[720px]">
      <motion.div
        initial={{ opacity: 0, scale: 1.04 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
        className="relative aspect-[1000/780] w-full overflow-hidden rounded-[22px] shadow-[0_40px_80px_-30px_rgba(60,40,10,.55),0_0_0_1px_rgba(255,255,255,.35)_inset]"
      >
        <motion.div className="absolute -inset-[3%]" style={{ x: bx, y: by }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/hero/studio-1x.webp"
            srcSet="/hero/studio-1x.webp 1000w, /hero/studio-2x.webp 2000w"
            sizes="(min-width: 768px) 720px, 100vw"
            alt="KaiSHEVA collection: Triphala face wash, sunscreen, under-eye roll-on and Moon Glow cream"
            className="h-full w-full object-cover"
            fetchPriority="high"
            draggable={false}
          />
        </motion.div>

        {/* slow light sweep across the packs */}
        <div
          aria-hidden
          className="studio-sweep pointer-events-none absolute inset-0"
        />

        {/* drifting dust, nearer layer moves a bit more than the photo */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{ x: fx, y: fy }}
        >
          {Array.from({ length: 14 }).map((_, i) => (
            <span
              key={i}
              className="dust"
              style={
                {
                  left: `${(i * 37) % 100}%`,
                  top: `${40 + ((i * 53) % 55)}%`,
                  width: 3 + (i % 3) * 2,
                  height: 3 + (i % 3) * 2,
                  ["--dur" as string]: `${8 + (i % 5) * 2}s`,
                  ["--del" as string]: `${-i * 1.3}s`,
                  ["--dx" as string]: `${(i % 2 ? 1 : -1) * (8 + i)}px`,
                } as React.CSSProperties
              }
            />
          ))}
        </motion.div>

        {/* soft vignette to seat the photo in the page */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_40%,transparent_60%,rgba(60,38,10,.28)_100%)]"
        />

        {/* tap targets over each pack */}
        {spots.map((s) => (
          <Link
            key={s.slug}
            href={`/products/${s.slug}`}
            aria-label={s.name}
            className="group absolute bottom-[14%] top-[14%] flex items-start justify-center"
            style={{ left: `${s.x - s.w / 2}%`, width: `${s.w}%` }}
          >
            <span className="mt-1 translate-y-1 rounded-full bg-[#2a2a1c]/85 px-3 py-1 text-[10px] uppercase tracking-[.18em] text-[#f3ecdc] opacity-0 backdrop-blur transition group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:opacity-100">
              {s.name}
            </span>
          </Link>
        ))}
      </motion.div>

      <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-center sm:flex sm:flex-wrap sm:justify-center sm:gap-x-6">
        {spots.map((s) => (
          <Link
            key={s.slug}
            href={`/products/${s.slug}`}
            className="label link-u !text-[11px] text-[#2a2a1c] sm:!text-xs"
          >
            {s.name}
          </Link>
        ))}
      </div>
    </div>
  );
}
