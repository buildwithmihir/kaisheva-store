import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/products";
import { formatINR } from "@/lib/money";
import AddToCart from "./AddToCart";
import Tilt from "./Tilt";
import Scene from "./Scene";

/** Fixed proportions for every card: same image box, same text block height, buttons pinned to the bottom. */
export default function ProductCard({
  product: p,
  priority = false,
}: {
  product: Product;
  priority?: boolean;
}) {
  return (
    <article className="group flex h-full flex-col">
      <Link
        href={`/products/${p.slug}`}
        aria-label={`View ${p.name}`}
        className="block"
      >
        <Tilt>
          <Scene
            accent={p.accent}
            className="aspect-[4/5] border border-[#a1823f]/40"
          >
            <div
              className="absolute inset-x-[8%] bottom-[10%] transition-transform duration-700 [transition-timing-function:var(--ease-lux)] group-hover:-translate-y-1.5"
              style={{ height: `${p.cardHeight}%` }}
            >
              <Image
                src={p.image}
                alt={`${p.name}${p.size ? `, ${p.size}` : ""}`}
                fill
                sizes="(max-width: 1024px) 45vw, 24vw"
                className="object-contain object-bottom pack-shadow"
                priority={priority}
              />
            </div>
          </Scene>
        </Tilt>
      </Link>
      <div className="mt-4 flex flex-1 flex-col">
        <p className="label !text-[10px] text-mute sm:!text-[11px]">
          {p.type}
          {p.size ? ` · ${p.size}` : ""}
        </p>
        <h3 className="mt-1.5 min-h-[2.3em] font-serif xl:min-h-[1.2em] text-xl leading-[1.15] sm:text-2xl">
          <Link href={`/products/${p.slug}`} className="hover:text-olive">
            {p.shortName}
          </Link>
        </h3>
        <p className="mt-2 text-base font-medium tabular-nums sm:text-lg">
          {formatINR(p.pricePaise)}
        </p>
        <div className="mt-auto pt-4">
          <AddToCart
            slug={p.slug}
            className="btn btn-dark w-full !px-3 !text-[11px] !tracking-[.16em] sm:!text-xs"
          />
          <Link
            href={`/products/${p.slug}`}
            className="mt-2 flex min-h-11 items-center justify-center text-xs text-mute underline-offset-4 hover:text-ink hover:underline"
          >
            View details
          </Link>
        </div>
      </div>
    </article>
  );
}
