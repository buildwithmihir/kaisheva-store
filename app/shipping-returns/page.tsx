import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
export const metadata: Metadata = { title: "Shipping & Returns" };
export default function Page() {
  return (
    <>
      <PageHeader label="Legal" title="Shipping & Returns" />
      <div className="mx-auto max-w-2xl space-y-5 px-5 pb-32 leading-relaxed text-mute md:px-10 md:mx-[max(2.5rem,calc((100vw-1400px)/2+2.5rem))]">
        <p className="border border-champagne/50 bg-champagne/10 p-4 text-sm text-ink">TEMPLATE — this text is a starting point only and has not been reviewed by a lawyer. The merchant must review and complete it before launch.</p>
        <p>Shipping charges: [MERCHANT: configure — currently free].</p><p>Dispatch and delivery timelines: [MERCHANT: add].</p><p>Returns, exchanges and refunds: [MERCHANT: add policy, eligibility window, and how refunds are issued via Razorpay].</p>
      </div>
    </>
  );
}
