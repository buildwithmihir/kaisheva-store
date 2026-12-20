import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getProduct, getProducts } from "@/lib/products";
import { formatINR } from "@/lib/money";
import ProductPurchase from "@/components/ProductPurchase";
import ProductCard from "@/components/ProductCard";
import Tilt from "@/components/Tilt";
import Scene from "@/components/Scene";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getProducts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getProduct((await params).slug);
  if (!p) return {};
  return { title: p.name, description: p.description, openGraph: { images: [p.image] } };
}

export default async function ProductPage({ params }: Props) {
  const p = getProduct((await params).slug);
  if (!p) notFound();
  const related = getProducts().filter((x) => x.slug !== p.slug).slice(0, 3);
  const ld = {
    "@context": "https://schema.org", "@type": "Product", name: p.name, image: p.image, description: p.description, brand: { "@type": "Brand", name: "KaiSHEVA" },
    offers: { "@type": "Offer", priceCurrency: "INR", price: (p.pricePaise / 100).toFixed(2), availability: p.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock" },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <div className="mx-auto grid max-w-[1400px] gap-8 px-5 pb-16 pt-24 md:grid-cols-2 md:gap-16 md:px-10 md:pt-32">
        <Tilt max={5}>
          <Scene accent={p.accent} className="aspect-[4/5]">
            <div className="absolute inset-x-[10%] bottom-[9%]" style={{ height: `${Math.min(p.cardHeight + 6, 90)}%` }}>
              <Image src={p.image} alt={p.name} fill priority sizes="(max-width:768px) 90vw, 45vw" className="object-contain object-bottom pack-shadow" />
            </div>
          </Scene>
        </Tilt>
        <div className="md:pt-8">
          <p className="label text-gold">{p.type}{p.size ? ` · ${p.size}` : ""}</p>
          <h1 className="display mt-4 text-4xl md:text-5xl lg:text-6xl">{p.name}</h1>
          <p className="mt-6 text-3xl tabular-nums">{formatINR(p.pricePaise)}</p>
                    <p className="mt-8 max-w-md leading-relaxed text-mute">{p.description}</p>
          <ProductPurchase product={p} />
          <div className="mt-12 divide-y divide-sand border-y border-sand text-sm">
            {p.details.map((d) => (
              <details key={d.title} className="group py-4"><summary className="cursor-pointer list-none label">{d.title}</summary><p className="mt-3 text-mute">{d.body}</p></details>
            ))}
            <details className="group py-4" open>
              <summary className="cursor-pointer list-none label">Delivery</summary>
              <p className="mt-3 text-mute">Delivery timelines and charges are listed on our <a className="underline" href="/shipping-returns">Shipping &amp; Returns</a> page.</p>
            </details>
          </div>
        </div>
      </div>
      <section className="mx-auto max-w-[1400px] px-5 pb-24 md:px-10">
        <h2 className="display mb-8 text-3xl md:text-4xl">Complete the ritual</h2>
        <div className="grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 lg:grid-cols-3">{related.map((r) => <ProductCard key={r.slug} product={r} />)}</div>
      </section>
      <div className="h-20 md:hidden" />
    </>
  );
}
