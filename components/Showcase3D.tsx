"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useAnimationFrame,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "motion/react";

type Item = {
  slug: string;
  name: string;
  src: string;
  w: number;
  h: number;
  height: number;
};

// height = size in container-width units (cqw), so it scales on every screen.
const items: Item[] = [
  {
    slug: "triphal-powder-face-wash",
    name: "Triphala Powder Face Wash",
    src: "/products/triphala-face-wash.png",
    w: 331,
    h: 1038,
    height: 56,
  },
  {
    slug: "sunscreen",
    name: "Broad Spectrum Sunscreen SPF 50",
    src: "/products/sunscreen.png",
    w: 295,
    h: 1077,
    height: 66,
  },
  {
    slug: "moon-glow-cream",
    name: "Moon Glow Cream",
    src: "/products/moon-glow-cream.png",
    w: 706,
    h: 619,
    height: 38,
  },
  {
    slug: "under-eye-roll-on",
    name: "Under Eye Roll On",
    src: "/products/under-eye-roll-on.png",
    w: 280,
    h: 1099,
    height: 62,
  },
];

const STEP = 360 / items.length;
const AUTO_SPEED = 16; // degrees per second (one full turn ≈ 22s)
const RAD = Math.PI / 180;

const dust = [
  { l: "10%", b: "20%", s: 5, dur: 9, del: 0, dx: 14 },
  { l: "26%", b: "10%", s: 3, dur: 11, del: 2, dx: -10 },
  { l: "40%", b: "24%", s: 4, dur: 8, del: 4, dx: 8 },
  { l: "56%", b: "12%", s: 6, dur: 12, del: 1, dx: -14 },
  { l: "70%", b: "22%", s: 3, dur: 10, del: 5, dx: 12 },
  { l: "84%", b: "9%", s: 5, dur: 9, del: 3, dx: -8 },
];

export default function Showcase3D({
  sx,
  sy,
}: {
  sx: MotionValue<number>;
  sy: MotionValue<number>;
}) {
  const reduce = !!useReducedMotion();
  const angle = useMotionValue(reduce ? 0 : -220); // starts mid-spin for the intro
  const [front, setFront] = useState(0);

  const vel = useRef(AUTO_SPEED);
  const target = useRef(AUTO_SPEED); // speed we ease back to (0 while hovered)
  const dragging = useRef(false);
  const busy = useRef(true); // true during intro / dot-click animation
  const last = useRef({ x: 0, t: 0 });
  const ctrl = useRef<{ stop: () => void } | null>(null);

  // Intro: the whole set spins in and settles.
  useEffect(() => {
    if (reduce) {
      busy.current = false;
      return;
    }
    ctrl.current = animate(angle, 0, {
      duration: 2.4,
      ease: [0.16, 1, 0.3, 1],
      onComplete: () => {
        busy.current = false;
      },
    });
    return () => ctrl.current?.stop();
  }, [angle, reduce]);

  // Endless slow rotation + inertia after a drag.
  useAnimationFrame((_, delta) => {
    if (reduce || busy.current || dragging.current) return;
    const dt = Math.min(delta, 50) / 1000;
    angle.set(angle.get() + vel.current * dt);
    vel.current += (target.current - vel.current) * Math.min(1, dt * 1.6);
  });

  // Which pack is in front (only re-renders when it changes)
  useMotionValueEvent(angle, "change", (v) => {
    const idx =
      ((Math.round(-v / STEP) % items.length) + items.length) % items.length;
    setFront((p) => (p === idx ? p : idx));
  });

  const goTo = (i: number) => {
    const cur = angle.get();
    const t = -i * STEP + 360 * Math.round((cur + i * STEP) / 360);
    ctrl.current?.stop();
    busy.current = true;
    vel.current = 0;
    ctrl.current = animate(angle, t, {
      type: "spring",
      stiffness: 70,
      damping: 18,
      onComplete: () => {
        busy.current = false;
      },
    });
  };
  const step = (d: number) =>
    goTo((((front + d) % items.length) + items.length) % items.length);

  // Drag / swipe to spin
  const down = (e: React.PointerEvent) => {
    dragging.current = true;
    ctrl.current?.stop();
    busy.current = false;
    last.current = { x: e.clientX, t: performance.now() };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const move = (e: React.PointerEvent) => {
    if (!dragging.current) return;
    const now = performance.now();
    const dx = e.clientX - last.current.x;
    const dt = Math.max(1, now - last.current.t);
    angle.set(angle.get() + dx * 0.35);
    vel.current = ((dx * 0.35) / dt) * 1000;
    last.current = { x: e.clientX, t: now };
  };
  const up = () => {
    dragging.current = false;
  };

  // Gentle 3D tilt of the whole stage from the mouse (parent already tracks it)
  const rotY = useTransform(sx, (v) => v * 14);
  const rotX = useTransform(sy, (v) => v * -8);

  return (
    <div className="relative mx-auto w-full max-w-[680px]">
      <motion.div
        className="relative h-[84cqw] w-full select-none"
        style={{
          rotateY: rotY,
          rotateX: rotX,
          transformPerspective: 1400,
          touchAction: "pan-y",
          cursor: "grab",
        }}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") target.current = 3;
        }}
        onPointerLeave={() => {
          target.current = AUTO_SPEED;
          dragging.current = false;
        }}
      >
        {/* golden glow + rotating light halo */}
        <motion.div
          aria-hidden
          className="absolute inset-x-[4%] top-[6%] bottom-[10%] -z-10 rounded-full bg-[radial-gradient(closest-side,rgba(255,232,170,.8),transparent)] blur-2xl"
          animate={
            reduce
              ? undefined
              : { opacity: [0.55, 1, 0.55], scale: [0.95, 1.05, 0.95] }
          }
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        />
        <div
          aria-hidden
          className="halo-ring absolute left-1/2 top-[22%] h-[64cqw] w-[64cqw] -translate-x-1/2 rounded-full"
        />

        {/* podium / floor */}
        <div
          aria-hidden
          className="absolute bottom-[3cqw] left-1/2 h-[17cqw] w-[78%] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgba(58,42,16,.34),transparent)] blur-[8px]"
        />
        <div
          aria-hidden
          className="absolute bottom-[5.5cqw] left-1/2 h-[11cqw] w-[70%] -translate-x-1/2 rounded-[50%] border border-[#b79c52]/50 bg-[radial-gradient(closest-side,rgba(255,244,214,.55),rgba(255,244,214,0))]"
        />
        <div
          aria-hidden
          className="absolute bottom-[3.5cqw] left-1/2 h-[15cqw] w-[88%] -translate-x-1/2 rounded-[50%] border border-[#b79c52]/25"
        />

        {!reduce &&
          dust.map((d, i) => (
            <span
              key={i}
              aria-hidden
              className="dust"
              style={{
                left: d.l,
                bottom: d.b,
                width: d.s,
                height: d.s,
                ["--dur" as string]: `${d.dur}s`,
                ["--del" as string]: `${d.del}s`,
                ["--dx" as string]: `${d.dx}px`,
              }}
            />
          ))}

        {items.map((it, i) => (
          <OrbitItem
            key={it.slug}
            it={it}
            i={i}
            angle={angle}
            priority={i < 3}
          />
        ))}
      </motion.div>

      {/* label + controls */}
      <div className="relative z-10 -mt-1 flex items-center justify-center gap-4">
        <button
          aria-label="Previous product"
          onClick={() => step(-1)}
          className="grid h-9 w-9 place-items-center rounded-full border border-[#2a2a1c]/30 text-[#2a2a1c] transition hover:bg-[#2a2a1c] hover:text-[#f3ecdc]"
        >
          ‹
        </button>
        <Link
          href={`/products/${items[front].slug}`}
          className="label min-w-[11rem] text-center text-[#2a2a1c] link-u"
        >
          {items[front].name}
        </Link>
        <button
          aria-label="Next product"
          onClick={() => step(1)}
          className="grid h-9 w-9 place-items-center rounded-full border border-[#2a2a1c]/30 text-[#2a2a1c] transition hover:bg-[#2a2a1c] hover:text-[#f3ecdc]"
        >
          ›
        </button>
      </div>
      <div className="mt-3 flex justify-center gap-2">
        {items.map((it, i) => (
          <button
            key={it.slug}
            aria-label={`Show ${it.name}`}
            onClick={() => goTo(i)}
            className={`h-1.5 rounded-full transition-all ${i === front ? "w-6 bg-[#2a2a1c]" : "w-1.5 bg-[#2a2a1c]/30"}`}
          />
        ))}
      </div>
    </div>
  );
}

function OrbitItem({
  it,
  i,
  angle,
  priority,
}: {
  it: Item;
  i: number;
  angle: MotionValue<number>;
  priority: boolean;
}) {
  const a = (v: number) => (v + i * STEP) * RAD;
  const x = useTransform(angle, (v) => `${Math.sin(a(v)) * 31}cqw`);
  const y = useTransform(angle, (v) => `${-(1 - Math.cos(a(v))) * 4.5}cqw`); // back packs sit higher
  const scale = useTransform(
    angle,
    (v) => 0.6 + 0.4 * ((Math.cos(a(v)) + 1) / 2),
  );
  const rotateY = useTransform(angle, (v) => Math.sin(a(v)) * -26); // turn toward the viewer, like on a turntable
  const zIndex = useTransform(angle, (v) =>
    Math.round((Math.cos(a(v)) + 1) * 50),
  );
  const filter = useTransform(angle, (v) => {
    const d = (1 - Math.cos(a(v))) / 2; // 0 front → 1 back
    return `blur(${(d * 2.2).toFixed(2)}px) brightness(${(1 - d * 0.16).toFixed(3)})`;
  });
  const shadowOpacity = useTransform(
    angle,
    (v) => 0.15 + 0.2 * ((Math.cos(a(v)) + 1) / 2),
  );

  return (
    <motion.div
      className="absolute bottom-[9cqw] left-1/2 flex w-0 justify-center"
      style={{
        x,
        y,
        scale,
        rotateY,
        zIndex,
        transformPerspective: 900,
        transformOrigin: "50% 100%",
      }}
    >
      <div
        style={{ height: `${it.height}cqw`, aspectRatio: `${it.w} / ${it.h}` }}
        className="relative shrink-0"
      >
        <motion.div className="relative h-full w-full" style={{ filter }}>
          {/* contact shadow that follows the pack */}
          <motion.div
            aria-hidden
            className="absolute -bottom-[1.6cqw] left-1/2 h-[3.4cqw] w-[130%] -translate-x-1/2 rounded-[50%] bg-[#3a2a10] blur-[7px]"
            style={{ opacity: shadowOpacity }}
          />
          {/* gentle bob, each pack on its own rhythm */}
          <motion.div
            className="relative h-full w-full"
            animate={{ y: [0, -8, 0] }}
            transition={{
              duration: 5 + i * 0.7,
              delay: i * 0.4,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <Image
              src={it.src}
              alt={it.name}
              fill
              priority={priority}
              draggable={false}
              sizes="(max-width: 768px) 30vw, 18vw"
              className="pointer-events-none object-contain pack-shadow"
            />
            {/* light sweep clipped to the pack's own silhouette */}
            <div
              aria-hidden
              className="sheen pointer-events-none absolute inset-0"
              style={{
                maskImage: `url(${it.src})`,
                WebkitMaskImage: `url(${it.src})`,
                animationDelay: `${i * 1.1}s`,
              }}
            />
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  );
}
