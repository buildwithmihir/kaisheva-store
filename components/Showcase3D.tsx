"use client";
import { useRef } from "react";
import {
  animate,
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  type MotionValue,
} from "motion/react";

/**
 * REAL 3D SCENE (pure CSS 3D, no extra library).
 *  - Every pack is wrapped around a true CYLINDER: the product photo is cut into thin
 *    vertical strips, each placed on the curved surface, so bottles look round and full.
 *  - Light comes from the upper-left, so strips fade darker toward the right edge (real roundness).
 *  - Packs stand on a floor in two depth layers; the camera gently swings so layers move in parallax.
 *  - Drag / swipe to orbit manually; mouse movement adds a little tilt.
 *
 * x / z are in cqw (container-width units). z > 0 = closer to the camera.
 * height = pack height in cqw. Radius = half the pack's width (so it is as thick as it is wide, like a real bottle).
 */
type Item = {
  src: string;
  alt: string;
  w: number;
  h: number;
  height: number;
  x: number;
  z: number;
  bob: number;
  delay: number;
  girth?: number;
};

const items: Item[] = [
  // back layer
  {
    src: "/products/sunscreen.png",
    alt: "KaiSHEVA Broad Spectrum Sunscreen SPF 50",
    w: 295,
    h: 1077,
    height: 60,
    x: -15,
    z: -14,
    bob: 6.2,
    delay: 0.3,
  },
  {
    src: "/products/under-eye-roll-on.png",
    alt: "KaiSHEVA Under Eye Roll On",
    w: 280,
    h: 1099,
    height: 54,
    x: 33,
    z: -8,
    bob: 7.0,
    delay: 0.45,
  },
  // front layer
  {
    src: "/products/triphala-face-wash.png",
    alt: "KaiSHEVA Triphala Powder Face Wash",
    w: 331,
    h: 1038,
    height: 48,
    x: -39,
    z: 4,
    bob: 5.4,
    delay: 0.6,
  },
  {
    src: "/products/moon-glow-cream.png",
    alt: "KaiSHEVA Moon Glow Cream jar",
    w: 706,
    h: 619,
    height: 28,
    x: 6,
    z: 14,
    bob: 5.8,
    delay: 0.75,
  },
];

// ---- cylinder strip table (same for every pack) ----
const STEP = 6; // degrees per strip (smaller = smoother, heavier)
const MAX = 108; // strips go a bit past 90° so edges stay closed while the camera swings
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
    frac = Math.max(frac, 0.012); // avoid absurd background sizes at the extreme edge
    const posX = Math.min(100, Math.max(0, (xa / (1 - frac)) * 100));
    // light from upper-left: bright on the left/centre, falling off toward the right and the back
    const front = Math.abs(a) <= 90;
    const shade = front
      ? Math.min(1.06, Math.max(0.42, 0.5 + 0.58 * Math.cos((a + 26) * D)))
      : 0.38;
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

const dust = [
  { l: "10%", b: "30%", s: 5, dur: 9, del: 0, dx: 14 },
  { l: "26%", b: "22%", s: 3, dur: 11, del: 2, dx: -10 },
  { l: "46%", b: "34%", s: 4, dur: 8, del: 4, dx: 8 },
  { l: "62%", b: "24%", s: 6, dur: 12, del: 1, dx: -14 },
  { l: "78%", b: "32%", s: 3, dur: 10, del: 5, dx: 12 },
  { l: "88%", b: "20%", s: 5, dur: 9, del: 3, dx: -8 },
];

export default function Showcase3D({
  sx,
  sy,
}: {
  sx: MotionValue<number>;
  sy: MotionValue<number>;
}) {
  const reduce = !!useReducedMotion();
  const yaw = useMotionValue(0);
  const pitch = useMotionValue(7);
  const user = useMotionValue(0); // manual orbit offset (springs back after release)
  const dragging = useRef(false);
  const lastX = useRef(0);
  const clock = useRef(0);

  useAnimationFrame((_, delta) => {
    clock.current += Math.min(delta, 50);
    const auto = reduce ? 0 : Math.sin(clock.current / 2800) * 12; // slow camera sweep ±12°
    yaw.set(auto + user.get() + sx.get() * 8);
    pitch.set(7 + sy.get() * -5);
  });

  const down = (e: React.PointerEvent) => {
    dragging.current = true;
    lastX.current = e.clientX;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const move = (e: React.PointerEvent) => {
    if (!dragging.current) return;
    const dx = e.clientX - lastX.current;
    lastX.current = e.clientX;
    user.set(Math.max(-60, Math.min(60, user.get() + dx * 0.35)));
  };
  const up = () => {
    if (!dragging.current) return;
    dragging.current = false;
    animate(user, 0, { type: "spring", stiffness: 25, damping: 9 });
  };

  return (
    <div className="relative mx-auto w-full max-w-[680px]">
      <div
        className="relative h-[76cqw] w-full select-none"
        style={{ perspective: "1600px", touchAction: "pan-y", cursor: "grab" }}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        {/* soft glow behind the scene (flat) */}
        <motion.div
          aria-hidden
          className="absolute inset-x-[2%] top-[4%] bottom-[14%] rounded-full bg-[radial-gradient(closest-side,rgba(255,232,170,.8),transparent)] blur-2xl"
          animate={
            reduce
              ? undefined
              : { opacity: [0.55, 1, 0.55], scale: [0.95, 1.05, 0.95] }
          }
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* the 3D scene: camera orbits around the base of the products */}
        <motion.div
          className="absolute inset-0"
          style={{
            transformStyle: "preserve-3d",
            transformOrigin: "50% 78%",
            rotateY: yaw,
            rotateX: pitch,
          }}
        >
          {/* floor disc + ring, lying flat */}
          <div
            aria-hidden
            className="absolute left-1/2 top-[78%] h-[96cqw] w-[96cqw] -ml-[48cqw] -mt-[48cqw] rounded-full"
            style={{
              transform: "rotateX(90deg)",
              background:
                "radial-gradient(closest-side, rgba(255,246,222,.85), rgba(235,215,170,.45) 62%, rgba(235,215,170,0) 100%)",
              boxShadow: "inset 0 0 0 1px rgba(183,156,82,.35)",
            }}
          />
          <div
            aria-hidden
            className="absolute left-1/2 top-[78%] h-[70cqw] w-[70cqw] -ml-[35cqw] -mt-[35cqw] rounded-full border border-[#b79c52]/45"
            style={{ transform: "rotateX(90deg) translateZ(.1cqw)" }}
          />

          {items.map((it, i) => (
            <Pack key={it.src} it={it} reduce={reduce} idx={i} />
          ))}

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
                  transform: `translateZ(${(i % 3) * 8 - 6}cqw)`,
                }}
              />
            ))}
        </motion.div>
      </div>
      <p className="label -mt-2 text-center text-[10px] text-[#6b5a2e]/80">
        Drag to rotate
      </p>
    </div>
  );
}

function Pack({ it, reduce, idx }: { it: Item; reduce: boolean; idx: number }) {
  const widthCqw = (it.height * it.w) / it.h;
  const r = (widthCqw / 2) * (it.girth ?? 1); // cylinder radius
  const stripW = (r * STEP * D * 1.1).toFixed(3); // slight overlap hides seams
  return (
    <div
      className="absolute bottom-[22%] left-1/2 flex w-0 justify-center"
      style={{
        transformStyle: "preserve-3d",
        transform: `translate3d(${it.x}cqw, 0, ${it.z}cqw)`,
      }}
    >
      <div
        className="relative shrink-0"
        style={{
          height: `${it.height}cqw`,
          width: `${widthCqw}cqw`,
          transformStyle: "preserve-3d",
        }}
      >
        {/* contact shadow lying flat on the floor */}
        <div
          aria-hidden
          className="absolute left-1/2 rounded-[50%] bg-[#3a2a10]/55 blur-[7px]"
          style={{
            width: "170%",
            height: `${Math.max(it.height * 0.3, 9)}cqw`,
            bottom: `-${Math.max(it.height * 0.15, 4.5)}cqw`,
            marginLeft: "-85%",
            transform: "rotateX(90deg)",
          }}
        />

        {/* entrance rise + endless gentle float */}
        <motion.div
          className="absolute inset-0"
          style={{ transformStyle: "preserve-3d" }}
          initial={{ y: 70, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{
            duration: 1,
            delay: it.delay,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          <motion.div
            className="absolute inset-0"
            style={{ transformStyle: "preserve-3d" }}
            animate={reduce ? undefined : { y: [0, -9, 0] }}
            transition={{
              duration: it.bob,
              delay: it.delay + 1,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            {/* the cylinder: thin strips of the photo laid around a curved surface */}
            {strips.map((s) => (
              <div
                key={s.a}
                aria-hidden={idx >= 0 ? true : undefined}
                className="pointer-events-none absolute top-0 h-full"
                style={{
                  left: "50%",
                  width: `${stripW}cqw`,
                  marginLeft: `-${(Number(stripW) / 2).toFixed(3)}cqw`,
                  backgroundImage: `url(${it.src})`,
                  backgroundRepeat: "no-repeat",
                  backgroundSize: s.bgSize,
                  backgroundPosition: `${s.bgPosX}% 0`,
                  transform: `rotateY(${s.a}deg) translateZ(${r}cqw)${s.flip ? " scaleX(-1)" : ""}`,
                  filter: `brightness(${s.shade.toFixed(3)})`,
                }}
              />
            ))}
          </motion.div>
        </motion.div>
      </div>
      <span className="sr-only">{it.alt}</span>
    </div>
  );
}
