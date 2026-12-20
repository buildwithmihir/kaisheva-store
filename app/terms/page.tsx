import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
export const metadata: Metadata = { title: "Terms & Conditions" };
export default function Page() {
  return (
    <>
      <PageHeader label="Legal" title="Terms & Conditions" />
      <div className="mx-auto max-w-2xl space-y-5 px-5 pb-32 leading-relaxed text-mute md:px-10 md:mx-[max(2.5rem,calc((100vw-1400px)/2+2.5rem))]">
        <p className="border border-champagne/50 bg-champagne/10 p-4 text-sm text-ink">TEMPLATE — this text is a starting point only and has not been reviewed by a lawyer. The merchant must review and complete it before launch.</p>
        <p>By placing an order you agree to provide accurate information and to pay the price displayed at checkout. Prices are in Indian rupees. Orders are confirmed only after payment is verified.</p><p>[MERCHANT: add legal entity name, governing law and jurisdiction, product-use disclaimers, and liability terms.]</p>
      </div>
    </>
  );
}
