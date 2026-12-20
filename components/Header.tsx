"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useCart } from "@/lib/cart";

const links = [
  { href: "/shop", label: "Shop" },
  { href: "/about", label: "Our Story" },
  { href: "/contact", label: "Contact" },
];

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex flex-col items-center leading-none ${className}`}
    >
      <span className="font-serif text-xs italic tracking-wide">Kai</span>
      <span className="font-serif text-2xl tracking-[.32em] pl-[.32em]">
        SHEVA
      </span>
    </span>
  );
}

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { count, setDrawerOpen } = useCart();

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- close the mobile menu on route change
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ${scrolled || open ? "bg-[#d3c4aa]/90 backdrop-blur-md shadow-[0_1px_0_rgba(0,0,0,.06)]" : "bg-transparent"}`}
    >
      <div
        className={`mx-auto flex max-w-[1400px] items-center justify-between px-5 transition-all duration-500 md:px-10 ${scrolled ? "h-16" : "h-20"}`}
      >
        <nav aria-label="Primary" className="hidden flex-1 gap-9 lg:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="label link-u"
              aria-current={pathname === l.href ? "page" : undefined}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex flex-1 lg:hidden">
          <button
            type="button"
            className="grid h-11 w-11 place-items-center"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            <span className="relative block h-3 w-6">
              <span
                className={`absolute left-0 h-px w-6 bg-ink transition-all duration-300 ${open ? "top-1.5 rotate-45" : "top-0"}`}
              />
              <span
                className={`absolute left-0 h-px w-6 bg-ink transition-all duration-300 ${open ? "top-1.5 -rotate-45" : "top-3"}`}
              />
            </span>
          </button>
        </div>
        <Link href="/" aria-label="KaiSHEVA home">
          <Wordmark />
        </Link>
        <div className="flex flex-1 items-center justify-end gap-3">
          <Link
            href="/shop"
            className="btn btn-dark hidden !min-h-10 !px-5 md:inline-flex"
          >
            Shop
          </Link>
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="label relative flex h-11 items-center gap-2 px-1"
            aria-label={`Open cart, ${count} item${count === 1 ? "" : "s"}`}
          >
            <svg
              aria-hidden
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              className="sm:hidden"
            >
              <path d="M5 8h14l-1 12H6L5 8Z" />
              <path d="M9 8V6a3 3 0 0 1 6 0v2" />
            </svg>
            <span className="hidden sm:inline">Cart</span>
            <motion.span
              key={count}
              initial={{ scale: 1.5 }}
              animate={{ scale: 1 }}
              className="grid h-6 min-w-6 place-items-center rounded-full bg-olive px-1.5 text-[11px] text-ivory tabular-nums"
            >
              {count}
            </motion.span>
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav
            aria-label="Mobile"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "calc(100dvh - 4rem)", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="parchment overflow-hidden lg:hidden"
          >
            <ul className="flex flex-col gap-2 px-6 pt-10">
              {[{ href: "/", label: "Home" }, ...links].map((l, i) => (
                <motion.li
                  key={l.href}
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.1 + i * 0.07 }}
                >
                  <Link href={l.href} className="display block py-3 text-5xl">
                    {l.label}
                  </Link>
                </motion.li>
              ))}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
