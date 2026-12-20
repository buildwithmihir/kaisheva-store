"use client";
import Image from "next/image";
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
 *  - Packs stand on a floor in 2 depth layers (back row / front row).
 *  - Each pack is extruded: stacked dark slices behind the front photo give it real thickness.
 *  - The camera slowly swings around the scene, so layers shift in true parallax.
 *  - Drag / swipe to orbit manually; mouse movement adds a little tilt.
 *
 * x / z are in cqw (container-width units). z > 0 = closer to the camera.
 * height = pack height in cqw, depth = thickness of the extrusion in cqw.
 */
type Item = {
  src: string;
  alt: string;
  w: number;
  h: number;
  height: number;
  depth: number;
  x: number;
  z: number;
  bob: number;
  delay: number;
};

const items: Item[] = [
  // back layer
  {
    src: "/products/sunscreen.png",
    alt: "KaiSHEVA Broad Spectrum Sunscreen SPF 50",
    w: 295,
    h: 1077,
    height: 64,
    depth: 4.2,
    x: -13,
    z: -16,
    bob: 6.2,
    delay: 0.3,
  },
  {
    src: "/products/under-eye-roll-on.png",
    alt: "KaiSHEVA Under Eye Roll On",
    w: 280,
    h: 1099,
    height: 58,
    depth: 3.4,
    x: 27,
    z: -12,
    bob: 7.0,
    delay: 0.45,
  },
  // front layer
  {
    src: "/products/triphala-face-wash.png",
    alt: "KaiSHEVA Triphala Powder Face Wash",
    w: 331,
    h: 1038,
    height: 50,
    depth: 4.2,
    x: -36,
    z: 6,
    bob: 5.4,
    delay: 0.6,
  },
  {
    src: "/products/moon-glow-cream.png",
    alt: "KaiSHEVA Moon Glow Cream jar",
    w: 706,
    h: 619,
    height: 31,
    depth: 6.5,
    x: 4,
    z: 18,
    bob: 5.8,
    delay: 0.75,
  },
];

const SLICES = 6;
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
  const pitch = useMotionValue(10);
  const user = useMotionValue(0); // manual orbit offset (springs back after release)
  const dragging = useRef(false);
  const lastX = useRef(0);
  const clock = useRef(0);

  useAnimationFrame((_, delta) => {
    clock.current += Math.min(delta, 50);
    const auto = reduce ? 0 : Math.sin(clock.current / 2600) * 19; // slow camera sweep ±19°
    yaw.set(auto + user.get() + sx.get() * 14);
    pitch.set(10 + sy.get() * -8);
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
    user.set(Math.max(-55, Math.min(55, user.get() + dx * 0.35)));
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
        style={{ perspective: "1100px", touchAction: "pan-y", cursor: "grab" }}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        {/* soft glow behind the scene (flat, not part of the 3D) */}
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
          {/* floor disc + rings, lying flat */}
          <div
            aria-hidden
            className="absolute left-1/2 top-[78%] h-[92cqw] w-[92cqw] -ml-[46cqw] -mt-[46cqw] rounded-full"
            style={{
              transform: "rotateX(90deg)",
              background:
                "radial-gradient(closest-side, rgba(255,246,222,.85), rgba(235,215,170,.45) 62%, rgba(235,215,170,0) 100%)",
              boxShadow: "inset 0 0 0 1px rgba(183,156,82,.35)",
            }}
          />
          <div
            aria-hidden
            className="absolute left-1/2 top-[78%] h-[66cqw] w-[66cqw] -ml-[33cqw] -mt-[33cqw] rounded-full border border-[#b79c52]/45"
            style={{ transform: "rotateX(90deg) translateZ(.1cqw)" }}
          />

          {items.map((it, i) => (
            <Pack key={it.src} it={it} i={i} reduce={reduce} />
          ))}

          {/* golden dust floating in the scene */}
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

function Pack({ it, i, reduce }: { it: Item; i: number; reduce: boolean }) {
  const step = it.depth / SLICES;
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
          aspectRatio: `${it.w} / ${it.h}`,
          transformStyle: "preserve-3d",
        }}
      >
        {/* contact shadow lying flat on the floor */}
        <div
          aria-hidden
          className="absolute left-1/2 rounded-[50%] bg-[#3a2a10]/55 blur-[7px]"
          style={{
            width: "150%",
            height: `${Math.max(it.height * 0.28, 8)}cqw`,
            bottom: `-${Math.max(it.height * 0.14, 4)}cqw`,
            marginLeft: "-75%",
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
            {/* extrusion: dark slices behind the face give the pack real thickness */}
            {Array.from({ length: SLICES }, (_, k) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={k}
                src={it.src}
                alt=""
                aria-hidden
                draggable={false}
                loading="eager"
                className="pointer-events-none absolute inset-0 h-full w-full object-contain"
                style={{
                  transform: `translateZ(${-(k + 1) * step}cqw)`,
                  filter: `brightness(${0.78 - k * 0.07}) saturate(.85)`,
                }}
              />
            ))}
            {/* front face */}
            <div
              className="absolute inset-0"
              style={{ transform: "translateZ(0.05cqw)" }}
            >
              <Image
                src={it.src}
                alt={it.alt}
                fill
                priority={i < 3}
                draggable={false}
                sizes="(max-width: 768px) 30vw, 18vw"
                className="pointer-events-none object-contain pack-shadow"
              />
              <div
                aria-hidden
                className="sheen pointer-events-none absolute inset-0"
                style={{
                  maskImage: `url(${it.src})`,
                  WebkitMaskImage: `url(${it.src})`,
                  animationDelay: `${i * 1.3}s`,
                }}
              />
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
