import type { Metadata } from "next";
import Image from "next/image";
import PageHeader from "@/components/PageHeader";
import { Parchment } from "@/components/Layers";
export const metadata: Metadata = { title: "Our Story" };
export default function About() {
  return (
    <>
      <PageHeader label="Our Story" title="Where Ayurveda meets science" />
      <Parchment>
        <div className="mx-auto grid max-w-[1400px] items-center gap-12 px-5 md:grid-cols-2 md:gap-24 md:px-10">
          <div className="relative aspect-[16/10]">
            <Image
              src="/products/collection.png"
              alt="The KaiSHEVA collection"
              fill
              sizes="(max-width:768px) 100vw, 50vw"
              className="object-contain pack-shadow"
            />
          </div>
          <div className="max-w-md space-y-5 leading-relaxed text-[#4a3f2c]">
            <p>
              KaiSHEVA is skincare shaped by the tradition of Ayurveda and the
              care of modern science. Every pack carries the same invitation:{" "}
              <em>Manifest Your Beauty.</em>
            </p>
            <p>
              {/* MERCHANT: replace with the real brand story (founders, sourcing, formulation approach). */}
              Our full brand story is being written. Please check back soon.
            </p>
          </div>
        </div>
      </Parchment>
    </>
  );
}
