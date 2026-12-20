"use client";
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

/**
 * 3D ORBIT (pure CSS 3D, no extra library).
 *  - The 4 packs stand on a real circle (a turntable ring) that rotates in 3D: the front one is big, the back ones smaller.
 *  - Every pack is wrapped around a true CYLINDER (photo cut into thin strips on a curved surface), so bottles look round and full.
 *  - Each pack counter-rotates, so its label always faces the viewer while it travels around the ring.
 *  - Auto-rotates, drag/swipe to spin (with inertia), arrows + dots to jump to a product.
 *
 * Realism: packs stand on the surface (no floating), soft two-layer contact shadows, a faded floor reflection,
 * a glossy highlight + edge falloff masked to each pack's silhouette, and distance haze on the packs at the back.
 *
 * height = pack height in cqw (container-width units). Radius of the ring = RING (cqw).
 */
type Item = {
  slug: string;
  name: string;
  src: string;
  w: number;
  h: number;
  height: number;
  bob: number;
  girth?: number;
};

const items: Item[] = [
  {
    slug: "triphal-powder-face-wash",
    name: "Triphala Powder Face Wash",
    src: "/products/triphala-face-wash.png",
    w: 331,
    h: 1038,
    height: 44,
    bob: 5.4,
  },
  {
    slug: "sunscreen",
    name: "Broad Spectrum Sunscreen SPF 50",
    src: "/products/sunscreen.png",
    w: 295,
    h: 1077,
    height: 52,
    bob: 6.2,
  },
  {
    slug: "moon-glow-cream",
    name: "Moon Glow Cream",
    src: "/products/moon-glow-cream.png",
    w: 706,
    h: 619,
    height: 31,
    bob: 5.8,
  },
  {
    slug: "under-eye-roll-on",
    name: "Under Eye Roll On",
    src: "/products/under-eye-roll-on.png",
    w: 280,
    h: 1099,
    height: 48,
    bob: 7.0,
  },
];

const RING = 35; // ring radius in cqw (bigger = products further apart)
const PITCH = 12; // camera looks slightly down at the ring (degrees)
const PACK_STEP = 360 / items.length;
const AUTO_SPEED = 14; // degrees per second

// ---- cylinder strip table (same for every pack) ----
const STEP = 5; // degrees per strip (smaller = smoother, heavier)
const MAX = 92; // strips go a bit past 90° so edges stay closed
const D = Math.PI / 180;
const strips = (() => {
  const out: {
    a: number;
    bgSize: string;
    bgPosX: number;
    shade: number;
    flip: boolean;
  }[] = [];
  for (let a = -MAX; a <= MAX; a += STEP) {
    const lo = a - STEP / 2,
      hi = a + STEP / 2;
    const us = [Math.sin(lo * D), Math.sin(hi * D)];
    if (lo < 90 && hi > 90) us.push(1);
    if (lo < -90 && hi > -90) us.push(-1);
    const xa = (Math.min(...us) + 1) / 2;
    let frac = (Math.max(...us) + 1) / 2 - xa;
    frac = Math.max(frac, 0.012);
    const posX = Math.min(100, Math.max(0, (xa / (1 - frac)) * 100));
    // light from upper-left: bright on the left/centre, falling off toward the right and the back
    const front = Math.abs(a) <= 90;
    const shade = front
      ? Math.min(
          1.12,
          Math.max(
            0.5,
            0.52 +
              0.5 * Math.cos((a + 28) * D) +
              0.2 * Math.exp(-(((a + 34) / 9) ** 2)),
          ),
        )
      : 0.5;
    out.push({
      a,
      bgSize: `${100 / frac}% 100%`,
      bgPosX: posX,
      shade,
      flip: Math.abs(a) > 90,
    });
  }
  return out;
})();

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
  const target = useRef(AUTO_SPEED); // speed we ease back to (slower while hovered)
  const dragging = useRef(false);
  const busy = useRef(true); // true during intro / button animation
  const last = useRef({ x: 0, t: 0 });
  const ctrl = useRef<{ stop: () => void } | null>(null);

  // Intro: the ring spins in and settles.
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

  // Which pack is in front (re-renders only when it changes)
  useMotionValueEvent(angle, "change", (v) => {
    const idx =
      ((Math.round(-v / PACK_STEP) % items.length) + items.length) %
      items.length;
    setFront((p) => (p === idx ? p : idx));
  });

  const goTo = (i: number) => {
    const cur = angle.get();
    const t = -i * PACK_STEP + 360 * Math.round((cur + i * PACK_STEP) / 360);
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

  // Small tilt from the mouse (parent already tracks it)
  const rotY = useTransform(sx, (v) => v * 10);
  const rotX = useTransform(sy, (v) => PITCH + v * -5);

  return (
    <div className="relative mx-auto w-full max-w-[680px]">
      <div
        className="relative h-[78cqw] w-full select-none"
        style={{ perspective: "800px", touchAction: "pan-y", cursor: "grab" }}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") target.current = 4;
        }}
        onPointerLeave={() => {
          target.current = AUTO_SPEED;
          dragging.current = false;
        }}
      >
        {/* studio backdrop: lit wall + honed stone floor, edges faded into the hero */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/studio-plate.webp"
          alt=""
          aria-hidden
          draggable={false}
          className="pointer-events-none absolute -inset-x-[12%] -top-[8%] h-[112%] w-[124%] max-w-none object-cover"
          style={{
            WebkitMaskImage:
              "radial-gradient(closest-side, #000 52%, transparent 98%)",
            maskImage:
              "radial-gradient(closest-side, #000 52%, transparent 98%)",
          }}
        />

        {/* soft window light behind the scene (static, like a real studio) */}
        <div
          aria-hidden
          className="absolute inset-x-[4%] top-[6%] bottom-[16%] rounded-full bg-[radial-gradient(closest-side,rgba(255,240,205,.7),transparent)] opacity-35 blur-2xl"
        />

        {/* camera tilt */}
        <motion.div
          className="absolute inset-0"
          style={{
            transformStyle: "preserve-3d",
            transformOrigin: "50% 78%",
            rotateX: rotX,
            rotateY: rotY,
          }}
        >
          {/* turntable: soft light pool + polished disc + two fine rim rings on the floor */}
          <div
            aria-hidden
            className="absolute left-1/2 top-[78%] -ml-[56cqw] -mt-[56cqw] h-[112cqw] w-[112cqw] rounded-full"
            style={{
              transform: "rotateX(90deg)",
              background:
                "radial-gradient(closest-side, rgba(255,246,222,.34), rgba(228,208,164,.14) 55%, rgba(228,208,164,0) 100%)",
            }}
          />
          <div
            aria-hidden
            className="absolute left-1/2 top-[78%] rounded-full"
            style={{
              width: `${(RING + 16) * 2}cqw`,
              height: `${(RING + 16) * 2}cqw`,
              marginLeft: `-${RING + 16}cqw`,
              marginTop: `-${RING + 16}cqw`,
              transform: "rotateX(90deg)",
              background:
                "radial-gradient(closest-side, rgba(255,250,236,.55), rgba(240,222,184,.34) 70%, rgba(190,160,100,.3) 100%)",
              boxShadow:
                "inset 0 0 0 1.5px rgba(255,255,255,.55), inset 0 0 3cqw rgba(120,90,40,.28), 0 0 4cqw rgba(90,60,20,.22)",
            }}
          />
          <div
            aria-hidden
            className="absolute left-1/2 top-[78%] rounded-full"
            style={{
              width: `${(RING + 5) * 2}cqw`,
              height: `${(RING + 5) * 2}cqw`,
              marginLeft: `-${RING + 5}cqw`,
              marginTop: `-${RING + 5}cqw`,
              transform: "rotateX(90deg)",
              boxShadow:
                "inset 0 0 0 1px rgba(150,115,55,.45), 0 0 0 1px rgba(255,255,255,.35)",
            }}
          />

          {/* the rotating ring that carries the packs */}
          <motion.div
            className="absolute inset-0"
            style={{ transformStyle: "preserve-3d", rotateY: angle }}
          >
            {items.map((it, i) => (
              <Pack key={it.slug} it={it} i={i} angle={angle} reduce={reduce} />
            ))}
          </motion.div>
        </motion.div>
      </div>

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

function Pack({
  it,
  i,
  angle,
  reduce,
}: {
  it: Item;
  i: number;
  angle: MotionValue<number>;
  reduce: boolean;
}) {
  const widthCqw = (it.height * it.w) / it.h;
  const r = (widthCqw / 2) * (it.girth ?? 1); // cylinder radius of the pack itself
  const stripW = (r * STEP * D * 1.1).toFixed(3); // slight overlap hides seams
  // cancel the ring's rotation so the label always faces the viewer
  // keeps ~20% of the ring turn, so side packs show real roundness
  const face = useTransform(angle, (v) => -(v + i * PACK_STEP));
  // 1 = pack in front, -1 = pack at the back
  const facing = useTransform(angle, (v) => Math.cos((v + i * PACK_STEP) * D));
  // depth of field + haze: back packs are smaller, softer and slightly washed out
  const dof = useTransform(facing, (c) => {
    const k = (1 - c) / 2; // 0 = in front, 1 = at the back
    return `blur(${(Math.pow(k, 1.5) * 0.55).toFixed(3)}cqw) brightness(${(1 - k * 0.3).toFixed(3)}) saturate(${(1 - k * 0.3).toFixed(3)})`;
  });
  return (
    // place this pack on the ring
    <div
      className="absolute bottom-[22%] left-1/2 flex w-0 justify-center"
      style={{
        transformStyle: "preserve-3d",
        transform: `rotateY(${i * PACK_STEP}deg) translateZ(${RING}cqw)`,
      }}
    >
      <motion.div
        className="relative shrink-0"
        style={{
          height: `${it.height}cqw`,
          width: `${widthCqw}cqw`,
          transformStyle: "preserve-3d",
          rotateY: face,
        }}
      >
        {/* contact shadows lying flat on the floor: broad soft one + tight dark one right under the pack */}
        <div
          aria-hidden
          className="absolute left-1/2 rounded-[50%] bg-[#4a3414]/30 blur-[14px]"
          style={{
            width: "210%",
            height: `${Math.max(it.height * 0.2, 8)}cqw`,
            bottom: `-${Math.max(it.height * 0.1, 4)}cqw`,
            marginLeft: "-105%",
            transform: "rotateX(90deg)",
          }}
        />
        <div
          aria-hidden
          className="absolute left-1/2 rounded-[50%] bg-[#3a260c]/35 blur-[10px]"
          style={{
            width: "150%",
            height: `${Math.max(it.height * 0.1, 5)}cqw`,
            bottom: `-${Math.max(it.height * 0.05, 2.5)}cqw`,
            marginLeft: "-28%",
            transform: "rotateX(90deg)",
          }}
        />
        <div
          aria-hidden
          className="absolute left-1/2 rounded-[50%] bg-[#1c1206]/80 blur-[3px]"
          style={{
            width: "118%",
            height: "3.2cqw",
            bottom: "-1.6cqw",
            marginLeft: "-59%",
            transform: "rotateX(90deg)",
          }}
        />

        {/* faded reflection on the polished floor */}
        <div
          aria-hidden
          className="pointer-events-none absolute left-0 top-full h-full w-full"
          style={{
            backgroundImage: `url(${it.src})`,
            backgroundSize: "100% 100%",
            backgroundRepeat: "no-repeat",
            transform: "scaleY(-1)",
            opacity: 0.55,
            filter: "blur(1.4px) brightness(.9)",
            WebkitMaskImage:
              "linear-gradient(to top, rgba(0,0,0,.55), transparent 48%)",
            maskImage:
              "linear-gradient(to top, rgba(0,0,0,.55), transparent 48%)",
          }}
        />

        <motion.div
          className="absolute inset-0"
          style={{ transformStyle: "flat", filter: dof }}
        >
          {/* the cylinder: thin strips of the photo laid around a curved surface */}
          {strips.map((s) => (
            <div
              key={s.a}
              aria-hidden
              className="pointer-events-none absolute top-0 h-full"
              style={{
                left: "50%",
                width: `${stripW}cqw`,
                marginLeft: `-${(Number(stripW) / 2).toFixed(3)}cqw`,
                backgroundImage: `url(${it.src})`,
                backgroundRepeat: "no-repeat",
                backgroundSize: s.bgSize,
                backgroundPosition: `${s.bgPosX}% 0`,
                backfaceVisibility: "hidden",
                transform: `rotateY(${s.a}deg) translateZ(${r}cqw)${s.flip ? " scaleX(-1)" : ""}`,
              }}
            />
          ))}

          {/* one smooth light/shade pass over the whole cylinder (no per-strip seams), clipped to the silhouette */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              WebkitMaskImage: `url(${it.src})`,
              maskImage: `url(${it.src})`,
              WebkitMaskSize: "100% 100%",
              maskSize: "100% 100%",
              WebkitMaskRepeat: "no-repeat",
              maskRepeat: "no-repeat",
              background:
                "linear-gradient(180deg, rgba(255,255,255,.14) 0%, rgba(255,255,255,0) 26%, rgba(255,255,255,0) 70%, rgba(40,24,8,.26) 100%), linear-gradient(90deg, rgba(30,18,6,.5) 0%, rgba(30,18,6,.12) 9%, rgba(255,255,255,0) 19%, rgba(255,255,255,.5) 29%, rgba(255,255,255,0) 39%, rgba(255,255,255,0) 64%, rgba(255,255,255,.14) 74%, rgba(30,18,6,.14) 86%, rgba(30,18,6,.55) 100%)",
            }}
          />
        </motion.div>
      </motion.div>
      <span className="sr-only">{it.name}</span>
    </div>
  );
}
