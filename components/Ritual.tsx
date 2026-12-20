import Link from "next/link";
import Reveal from "./Reveal";
import { Stone } from "./Layers";
import { getProduct } from "@/lib/products";

const steps = [
  {
    slug: "triphal-powder-face-wash",
    n: "01",
    title: "Cleanse",
    line: "Begin with a clean, calm canvas.",
  },
  {
    slug: "under-eye-roll-on",
    n: "02",
    title: "Awaken",
    line: "A gentle roll beneath the eyes.",
  },
  {
    slug: "sunscreen",
    n: "03",
    title: "Protect",
    line: "Your daytime step, packed as Broad Spectrum SPF 50.",
  },
  {
    slug: "moon-glow-cream",
    n: "04",
    title: "Restore",
    line: "Close the day with a quiet night-time ritual.",
  },
];

/** Compact, scannable routine: one row, no pinned or scroll-jacked sections. */
export default function Ritual() {
  return (
    <Stone id="ritual">
      <div className="mx-auto max-w-[1400px] px-5 md:px-10">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="label text-[#c9b27a]">The Ritual</p>
            <h2 className="display mt-3 text-4xl text-[#f3e7c9] md:text-5xl">
              Four steps. One considered routine.
            </h2>
          </div>
        </Reveal>
        <ol className="mt-10 grid grid-cols-2 gap-x-5 gap-y-8 lg:grid-cols-4 lg:gap-x-8">
          {steps.map((s, i) => {
            const p = getProduct(s.slug)!;
            return (
              <Reveal key={s.slug} delay={i * 0.06}>
                <li className="border-t border-[#c9b27a]/40 pt-4">
                  <span className="label !text-[10px] text-[#c9b27a]">
                    Step {s.n}
                  </span>
                  <h3 className="display mt-2 text-3xl text-[#f3e7c9] md:text-4xl">
                    {s.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#d8c99f]">
                    {s.line}
                  </p>
                  <Link
                    href={`/products/${p.slug}`}
                    className="mt-3 inline-flex min-h-11 items-center text-sm underline underline-offset-4 hover:text-white"
                  >
                    {p.shortName}
                  </Link>
                </li>
              </Reveal>
            );
          })}
        </ol>
      </div>
    </Stone>
  );
}
