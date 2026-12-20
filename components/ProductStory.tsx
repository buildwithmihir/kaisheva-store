import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/products";
import { formatINR } from "@/lib/money";
import { promises, whyChoose, whyChooseNote } from "@/lib/brand";
import ProductPurchase from "./ProductPurchase";
import Tilt from "./Tilt";
import Scene from "./Scene";
import { BadgeIcon, Ornament, OrnateFrame } from "./ThemeBits";

/** Themed product page: wall banner, parchment story card, stone "Why choose" and "Our promise". */
export default function ProductStory({ product: p }: { product: Product }) {
  const sizeLine = [p.size, `MRP ${formatINR(p.pricePaise)}`]
    .filter(Boolean)
    .join(" | ");
  return (
    <>
      {/* 1. Banner */}
      <section className="wall relative isolate overflow-hidden pt-16 md:pt-20">
        <div aria-hidden className="grain absolute inset-0 -z-10" />
        <div className="grid w-full items-center md:min-h-[520px] md:grid-cols-[1.05fr_1fr]">
          <div className="relative h-[300px] md:h-full md:min-h-[520px]">
            {p.bannerImage ? (
              <Image
                src={p.bannerImage}
                alt={`${p.name}, styled with herbs and a brass tray`}
                fill
                priority
                sizes="(max-width:768px) 100vw, 55vw"
                className="object-cover object-[30%_50%] [mask-image:linear-gradient(to_bottom,#000_78%,transparent)] md:[mask-image:linear-gradient(to_right,#000_70%,transparent)]"
              />
            ) : (
              <Tilt max={5} className="h-full">
                <div className="absolute inset-x-[12%] bottom-[8%] top-[6%]">
                  <Image
                    src={p.image}
                    alt={p.name}
                    fill
                    priority
                    sizes="(max-width:768px) 80vw, 40vw"
                    className="object-contain object-bottom pack-shadow"
                  />
                </div>
              </Tilt>
            )}
          </div>
          <div className="px-6 pb-28 pt-2 text-center md:pl-6 md:pr-[max(2.5rem,calc((100vw-1400px)/2+2.5rem))] md:pb-32 md:pt-0 md:text-left">
            <p className="label text-[#6b5a2e]">
              {p.type}
              {p.size ? ` · ${p.size}` : ""}
            </p>
            <h1 className="display mt-3 text-[clamp(2.3rem,4.6vw,4rem)] text-[#2e2517]">
              {p.name}
            </h1>
            <Ornament className="mt-4 md:!mx-0" />
            <p className="mx-auto mt-5 max-w-md text-lg leading-relaxed text-[#4a3f2c] md:mx-0">
              {p.description}
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3 md:justify-start">
              <a href="#buy" className="btn btn-dark">
                Shop Now
              </a>
              <Link
                href="/about"
                className="btn btn-ghost border-[#8a6f3f] text-[#4a3a1c]"
              >
                Explore Our Story
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Parchment story + purchase card */}
      <section className="parchment torn-both relative isolate z-10 -mb-3 -mt-3 pb-24 pt-16 md:pb-28 md:pt-20">
        <div className="mx-auto max-w-[1200px] px-5 md:px-10">
          <h2 className="display text-center text-3xl text-[#3a2f1d] md:text-5xl">
            Rooted in Nature. Backed by Care.
          </h2>
          <Ornament className="mt-4" />
          <div className="mt-10 grid items-center gap-8 md:mt-14 md:grid-cols-[1fr_1.15fr] md:gap-14">
            <figure>
              {p.lifestyleImage ? (
                <div className="relative aspect-[6/5] overflow-hidden border border-[#a1823f]/40 shadow-[0_18px_40px_-18px_rgba(60,42,20,.55)]">
                  <Image
                    src={p.lifestyleImage}
                    alt={`${p.name} held in hands beside a brass lamp`}
                    fill
                    sizes="(max-width:768px) 90vw, 40vw"
                    className="object-cover"
                  />
                </div>
              ) : (
                <Tilt max={5}>
                  <Scene
                    accent={p.accent}
                    className="aspect-[6/5] border border-[#a1823f]/40"
                  >
                    <div className="absolute inset-x-[10%] bottom-[9%] top-[8%]">
                      <Image
                        src={p.image}
                        alt={p.name}
                        fill
                        sizes="(max-width:768px) 80vw, 40vw"
                        className="object-contain object-bottom pack-shadow"
                      />
                    </div>
                  </Scene>
                </Tilt>
              )}
              <figcaption className="mx-auto mt-5 max-w-xs text-center font-serif text-lg leading-snug text-[#4a3f2c]">
                Every pack is crafted with intention, to nourish, repair and
                protect.
              </figcaption>
            </figure>

            <div id="buy" className="scroll-mt-24">
              <OrnateFrame>
                <div className="text-center font-serif text-[#3a2f1d]">
                  <h3 className="text-3xl leading-tight md:text-4xl">
                    {p.shortName}
                  </h3>
                  <p className="mt-2 text-lg tabular-nums text-[#5a4a2a]">
                    {sizeLine}
                  </p>
                  {p.tagline && (
                    <p className="mx-auto mt-5 max-w-sm text-lg">{p.tagline}</p>
                  )}
                  {p.benefits && (
                    <ul className="mx-auto mt-4 inline-block space-y-1.5 text-left text-lg">
                      {p.benefits.map((b) => (
                        <li key={b} className="flex items-center gap-3">
                          <span
                            aria-hidden
                            className="h-2 w-2 shrink-0 rounded-full bg-[#3a2f1d]"
                          />
                          {b}
                        </li>
                      ))}
                    </ul>
                  )}
                  {p.usage && (
                    <p className="mt-5 text-lg">
                      <strong className="font-semibold">Best used:</strong>{" "}
                      {p.usage}
                    </p>
                  )}
                  {p.suitability?.map((s) => (
                    <p key={s} className="text-lg">
                      {s}
                    </p>
                  ))}
                  {!p.tagline && (
                    <p className="mx-auto mt-4 max-w-sm text-lg leading-relaxed">
                      {p.description}
                    </p>
                  )}
                </div>
                <div className="mt-6 flex flex-col items-center [&_.btn]:w-full sm:[&>div]:justify-center">
                  <ProductPurchase product={p} />
                </div>
                {p.details.length > 0 && (
                  <div className="mt-6 divide-y divide-[#a1823f]/30 border-y border-[#a1823f]/30 text-sm">
                    {p.details.map((d) => (
                      <details key={d.title} className="py-3">
                        <summary className="cursor-pointer list-none label">
                          {d.title}
                        </summary>
                        <p className="mt-2 text-[#5a4a2a]">{d.body}</p>
                      </details>
                    ))}
                  </div>
                )}
                <p className="mt-5 text-center text-xs text-[#6b5a2e]">
                  Delivery timelines and charges are on our{" "}
                  <Link className="underline" href="/shipping-returns">
                    Shipping &amp; Returns
                  </Link>{" "}
                  page.
                </p>
              </OrnateFrame>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Why choose */}
      <section className="stone relative isolate -mt-3 pb-24 pt-20 text-[#f0e4c8] md:pb-28 md:pt-24">
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-gradient-to-b from-black/10 to-black/40"
        />
        <div className="mx-auto max-w-[1200px] px-5 text-center md:px-10">
          <h2 className="display text-3xl text-[#f3e7c9] md:text-5xl">
            Why Choose SHEVA
          </h2>
          <Ornament className="mt-4 !text-[#c9b27a]" />
          <ul className="mx-auto mt-10 grid max-w-4xl grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-5">
            {whyChoose.map((w) => (
              <li key={w.title} className="flex flex-col items-center gap-3">
                <BadgeIcon name={w.icon} />
                <span className="max-w-[11rem] font-serif text-lg leading-snug">
                  {w.title}
                </span>
              </li>
            ))}
          </ul>
          <p className="mx-auto mt-10 max-w-xl font-serif text-lg text-[#e3d4ae]">
            {whyChooseNote}
          </p>
        </div>
      </section>

      {/* 4. Our promise */}
      <section className="stone stone-deep relative isolate pb-20 pt-16 text-[#f0e4c8] md:pb-24 md:pt-20">
        <div aria-hidden className="absolute inset-0 -z-10 bg-black/35" />
        <div className="mx-auto max-w-[1000px] px-5 text-center md:px-10">
          <h2 className="display text-3xl text-[#f3e7c9] md:text-4xl">
            Our Promise
          </h2>
          <Ornament className="mt-4 !text-[#c9b27a]" />
          <ul className="mx-auto mt-10 grid max-w-3xl gap-8 text-left sm:grid-cols-2">
            {promises.map((m) => (
              <li key={m.title} className="flex items-center gap-4">
                <BadgeIcon name={m.icon} size="sm" />
                <div className="font-serif">
                  <p className="text-xl">{m.title}</p>
                  {m.body && (
                    <p className="text-base text-[#d8c99f]">{m.body}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
