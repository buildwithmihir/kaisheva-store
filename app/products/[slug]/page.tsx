import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProduct, getProducts } from "@/lib/products";
import ProductStory from "@/components/ProductStory";
import ProductCard from "@/components/ProductCard";
import { Parchment } from "@/components/Layers";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getProducts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getProduct((await params).slug);
  if (!p) return {};
  return {
    title: p.name,
    description: p.description,
    openGraph: { images: [p.image] },
  };
}

export default async function ProductPage({ params }: Props) {
  const p = getProduct((await params).slug);
  if (!p) notFound();
  const related = getProducts()
    .filter((x) => x.slug !== p.slug)
    .slice(0, 3);
  const ld = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    image: p.image,
    description: p.description,
    brand: { "@type": "Brand", name: "KaiSHEVA" },
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: (p.pricePaise / 100).toFixed(2),
      availability: p.inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
    },
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(ld).replace(/</g, "\\u003c"),
        }}
      />
      <ProductStory product={p} />
      <Parchment className="!pb-36 md:!pb-28">
        <div className="mx-auto max-w-[1400px] px-5 md:px-10">
          <h2 className="display mb-8 text-center text-3xl md:text-4xl">
            Complete the ritual
          </h2>
          <div className="grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 lg:grid-cols-3">
            {related.map((r) => (
              <ProductCard key={r.slug} product={r} />
            ))}
          </div>
        </div>
      </Parchment>
    </>
  );
}
