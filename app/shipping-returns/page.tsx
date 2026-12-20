import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import { Parchment } from "@/components/Layers";
export const metadata: Metadata = { title: "Shipping & Returns" };
export default function Page() {
  return (
    <>
      <PageHeader label="Legal" title="Shipping & Returns" />
      <Parchment>
        <div className="mx-auto max-w-2xl space-y-5 px-5 leading-relaxed text-[#4a3f2c] md:px-10">
          <p className="border border-champagne/50 bg-champagne/10 p-4 text-sm text-ink">
            TEMPLATE — this text is a starting point only and has not been
            reviewed by a lawyer. The merchant must review and complete it
            before launch.
          </p>
          <p>Shipping charges: [MERCHANT: configure — currently free].</p>
          <p>Dispatch and delivery timelines: [MERCHANT: add].</p>
          <p>
            Returns, exchanges and refunds: [MERCHANT: add policy, eligibility
            window, and how refunds are issued via Razorpay].
          </p>
        </div>
      </Parchment>
    </>
  );
}
