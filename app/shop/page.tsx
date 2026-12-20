import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import ProductCard from "@/components/ProductCard";
import { Parchment } from "@/components/Layers";
import { getProducts } from "@/lib/products";

export const metadata: Metadata = {
  title: "Shop the Collection",
  description: "Shop KaiSHEVA skincare.",
};

export default function Shop() {
  return (
    <>
      <PageHeader label="The Collection" title="Shop">
        Four essentials for a considered daily ritual.
      </PageHeader>
      <Parchment>
        <div className="mx-auto grid max-w-[1400px] grid-cols-2 gap-x-3 gap-y-10 px-5 sm:gap-x-5 md:grid-cols-4 md:px-10 lg:gap-x-6">
          {getProducts().map((p, i) => (
            <ProductCard key={p.slug} product={p} priority={i < 2} />
          ))}
        </div>
      </Parchment>
    </>
  );
}
