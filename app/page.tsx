import Image from "next/image";
import Link from "next/link";
import Hero from "@/components/Hero";
import TrustStrip from "@/components/TrustStrip";
import Reveal from "@/components/Reveal";
import ProductCard from "@/components/ProductCard";
import Ritual from "@/components/Ritual";
import Scene from "@/components/Scene";
import Faq from "@/components/Faq";
import { getProducts } from "@/lib/products";

export default function Home() {
  const products = getProducts();
  return (
    <>
      <Hero />
      <TrustStrip />

      <section id="collection" className="mx-auto max-w-[1400px] scroll-mt-16 px-5 py-8 md:px-10 md:py-12">
        <div className="mb-6 flex items-end justify-between gap-6 md:mb-8">
          <div>
            <p className="label text-gold">The Collection</p>
            <h2 className="display mt-2 text-4xl md:text-5xl">Shop KaiSHEVA</h2>
          </div>
          <Link href="/shop" className="label link-u hidden sm:block">View all products</Link>
        </div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 lg:grid-cols-4 lg:gap-x-6">
          {products.map((p, i) => (
            <Reveal key={p.slug} delay={(i % 4) * 0.06} y={18} className="h-full"><ProductCard product={p} /></Reveal>
          ))}
        </div>
      </section>

      <Ritual />

      <section className="mx-auto grid max-w-[1400px] items-center gap-8 px-5 py-14 md:grid-cols-2 md:gap-16 md:px-10 md:py-20">
        <Reveal>
          <Scene accent="#c9b27a" className="aspect-[16/10]">
            <div className="absolute inset-x-[5%] bottom-[9%] top-[8%]"><Image src="/products/collection.png" alt="The complete KaiSHEVA collection" fill sizes="(max-width:768px) 100vw, 50vw" className="object-contain object-bottom pack-shadow" loading="lazy" /></div>
          </Scene>
        </Reveal>
        <Reveal delay={0.08}>
          <p className="label text-gold">Our Philosophy</p>
          <h2 className="display mt-3 text-4xl md:text-5xl">Where Ayurveda meets science.</h2>
          <p className="mt-5 max-w-md text-mute">That is the promise printed on every pack: tradition with intention, simplicity with care.</p>
          <Link href="/about" className="btn btn-ghost mt-7">Read our story</Link>
        </Reveal>
      </section>

      <section className="mx-auto grid max-w-[1400px] gap-8 px-5 pb-20 md:grid-cols-[1fr_1.6fr] md:gap-16 md:px-10">
        <h2 className="display text-4xl md:text-5xl">Questions</h2>
        <Faq />
      </section>
    </>
  );
}
