import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import ContactForm from "@/components/ContactForm";
import { Parchment } from "@/components/Layers";
export const metadata: Metadata = { title: "Contact" };
export default function Contact() {
  const email = process.env.NEXT_PUBLIC_SUPPORT_EMAIL ?? "support@example.com";
  return (
    <>
      <PageHeader label="Contact" title="We'd love to hear from you" />
      <Parchment>
        <div className="mx-auto grid max-w-[1400px] gap-16 px-5 md:grid-cols-2 md:px-10">
          <div className="space-y-4 text-[#4a3f2c]">
            <p>
              Email:{" "}
              <a className="underline" href={`mailto:${email}`}>
                {email}
              </a>
            </p>
            <p>
              {/* MERCHANT: add phone / address here. */}Phone and address: to
              be added by the merchant.
            </p>
          </div>
          <div className="max-w-lg">
            <ContactForm />
          </div>
        </div>
      </Parchment>
    </>
  );
}
