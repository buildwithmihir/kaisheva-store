/** Only statements that are true of this store as built: no certifications, awards or product claims. */
const items = [
  { t: "Where Ayurveda meets science", d: "The promise on every KaiSHEVA pack" },
  { t: "Secure checkout", d: "Payments handled by Razorpay" },
  { t: "No account needed", d: "Guest checkout, in a few steps" },
  { t: "Delivering across India", d: "To your doorstep" },
];

export default function TrustStrip() {
  return (
    <section aria-label="Why shop with KaiSHEVA" className="border-y border-sand bg-ivory">
      <ul className="mx-auto grid max-w-[1400px] grid-cols-2 gap-px px-5 md:grid-cols-4 md:px-10">
        {items.map((i) => (
          <li key={i.t} className="px-2 py-3 text-center md:px-6 md:py-4 md:[&:not(:first-child)]:border-l md:border-sand">
            <p className="label !text-[10px] !tracking-[.2em] text-ink sm:!text-[11px]">{i.t}</p>
            <p className="mt-1 hidden text-xs text-mute md:block">{i.d}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
