import Link from "next/link";
import { Wordmark } from "./Header";
import NewsletterForm from "./NewsletterForm";

export default function Footer() {
  const col =
    "flex flex-col gap-3 text-sm text-ivory/70 [&_a:hover]:text-ivory [&_a]:transition-colors";
  return (
    <footer className="stone stone-deep relative isolate -mt-3 text-ivory">
      <div aria-hidden className="absolute inset-0 -z-10 bg-black/35" />
      <div className="mx-auto grid max-w-[1400px] gap-14 px-5 pb-16 pt-24 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:px-10">
        <div>
          <Wordmark />
          <p className="mt-6 max-w-xs font-serif text-2xl italic text-ivory/80">
            Manifest Your Beauty
          </p>
          <p className="label mt-3 text-champagne">
            Where Ayurveda meets science
          </p>
        </div>
        <nav aria-label="Shop" className={col}>
          <p className="label mb-2 text-champagne">Shop</p>
          <Link href="/shop">All products</Link>
          <Link href="/products/moon-glow-cream">Moon Glow Cream</Link>
          <Link href="/products/sunscreen">Sunscreen</Link>
          <Link href="/products/triphal-powder-face-wash">
            Triphal Face Wash
          </Link>
          <Link href="/products/under-eye-roll-on">Under Eye Roll On</Link>
        </nav>
        <nav aria-label="Company" className={col}>
          <p className="label mb-2 text-champagne">KaiSHEVA</p>
          <Link href="/about">Our Story</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/shipping-returns">Shipping &amp; Returns</Link>
          <Link href="/privacy-policy">Privacy Policy</Link>
          <Link href="/terms">Terms</Link>
        </nav>
        <div>
          <p className="label mb-4 text-champagne">Stay in the ritual</p>
          <NewsletterForm dark />
        </div>
      </div>
      <div className="border-t border-ivory/10 px-5 py-6 text-center text-xs text-ivory/50">
        © {new Date().getFullYear()} KaiSHEVA. All rights reserved.
      </div>
    </footer>
  );
}
