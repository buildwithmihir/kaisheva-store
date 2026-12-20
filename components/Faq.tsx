const faqs = [
  {
    q: "Do I need an account to order?",
    a: "No. Checkout needs only your delivery details and email — we send your order confirmation by email once payment is confirmed.",
  },
  {
    q: "How do I pay?",
    a: "Payment is handled on Razorpay's secure checkout. We never see or store your card, UPI PIN or CVV. Available payment methods depend on our Razorpay configuration.",
  },
  {
    q: "When will my order arrive?",
    a: "Delivery timelines are set by the merchant and are listed on our Shipping & Returns page.",
  },
  {
    q: "What is your return policy?",
    a: "Please see our Shipping & Returns page for the current policy.",
  },
];

export default function Faq() {
  return (
    <div className="divide-y divide-[#a1823f]/30 border-y border-[#a1823f]/30">
      {faqs.map((f) => (
        <details key={f.q} className="group py-5">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-serif text-xl md:text-2xl [&::-webkit-details-marker]:hidden">
            {f.q}
            <span
              aria-hidden
              className="text-2xl transition-transform duration-500 group-open:rotate-45"
            >
              +
            </span>
          </summary>
          <p className="mt-4 max-w-2xl text-mute">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
