import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import { Parchment } from "@/components/Layers";
export const metadata: Metadata = { title: "Privacy Policy" };
export default function Page() {
  return (
    <>
      <PageHeader label="Legal" title="Privacy Policy" />
      <Parchment>
        <div className="mx-auto max-w-2xl space-y-5 px-5 leading-relaxed text-[#4a3f2c] md:px-10">
          <p className="border border-champagne/50 bg-champagne/10 p-4 text-sm text-ink">
            TEMPLATE — this text is a starting point only and has not been
            reviewed by a lawyer. The merchant must review and complete it
            before launch.
          </p>
          <p>
            We collect the details you give us at checkout (name, email, phone,
            delivery address) to fulfil your order and send your confirmation.
            Card, UPI and other payment credentials are handled by Razorpay and
            are never stored by us.
          </p>
          <p>
            Order data is stored with our database provider (Supabase). We do
            not sell personal data. To request access or deletion, contact us
            using the details on the Contact page.
          </p>
          <p>
            [MERCHANT: add legal entity name, retention periods, grievance
            officer details, and cookie/analytics disclosures.]
          </p>
        </div>
      </Parchment>
    </>
  );
}
