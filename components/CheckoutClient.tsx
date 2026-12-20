"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart";
import { getProduct } from "@/lib/products";
import { formatINR } from "@/lib/money";
import { INDIAN_STATES } from "@/lib/validation";
import { Parchment, WallStrip } from "@/components/Layers";
import { openCheckout, type CheckoutSession } from "@/lib/razorpay-client";

type Errors = Record<string, string>;

function F({
  name,
  label,
  type = "text",
  auto,
  mode,
  optional,
  span,
  errors,
}: {
  name: string;
  label: string;
  type?: string;
  auto?: string;
  mode?: "numeric" | "tel" | "email";
  optional?: boolean;
  span?: boolean;
  errors: Errors;
}) {
  return (
    <div className={span ? "sm:col-span-2" : ""}>
      <label htmlFor={name} className="label mb-2 block text-[#5a4a2a]">
        {label}
        {optional && " (optional)"}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        autoComplete={auto}
        inputMode={mode}
        className="field"
        aria-invalid={!!errors[name]}
        aria-describedby={errors[name] ? `${name}-e` : undefined}
        required={!optional}
      />
      {errors[name] && (
        <p
          id={`${name}-e`}
          role="alert"
          className="mt-1 text-xs text-[#9b3b2e]"
        >
          {errors[name]}
        </p>
      )}
    </div>
  );
}

export default function CheckoutClient() {
  const { lines, ready, subtotalPaise, clear } = useCart();
  const router = useRouter();
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [banner, setBanner] = useState("");
  const lock = useRef(false); // prevents accidental double submission

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setBanner("");
    setErrors({});
    const f = new FormData(e.currentTarget);
    const g = (k: string) => String(f.get(k) ?? "");
    const customer = {
      fullName: g("fullName"),
      email: g("email"),
      phone: g("phone"),
      addressLine1: g("addressLine1"),
      addressLine2: g("addressLine2"),
      city: g("city"),
      state: g("state"),
      pincode: g("pincode"),
      country: "India",
    };
    const release = () => {
      lock.current = false;
      setBusy(false);
    };
    try {
      const res = await fetch("/api/checkout/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // Only slugs + quantities are sent. Prices are computed on the server.
        body: JSON.stringify({
          items: lines.map((l) => ({ slug: l.slug, quantity: l.quantity })),
          customer,
        }),
      });
      const j = await res.json();
      if (!res.ok) {
        if (j.fields)
          setErrors(
            Object.fromEntries(
              Object.entries(j.fields as Errors).map(([k, v]) => [
                k.replace(/^customer\./, ""),
                v,
              ]),
            ),
          );
        setBanner(j.error ?? "Could not start payment.");
        return release();
      }
      const s = j as CheckoutSession;
      const q = `ref=${encodeURIComponent(s.orderRef)}&t=${encodeURIComponent(s.token)}`;
      await openCheckout(s, {
        onVerifying: () => setVerifying(true),
        onPaid: () => {
          clear();
          router.push(`/order/success?${q}`);
        },
        onFailed: () => router.push(`/order/failed?${q}&reason=failed`),
        onDismiss: () => router.push(`/order/failed?${q}&reason=cancelled`),
        onError: (m) => {
          setBanner(m);
          release();
        },
      });
      // Razorpay's modal is now open; re-enable the form only if the customer returns without paying.
      setTimeout(release, 1500);
    } catch {
      setBanner("Network error. Please check your connection and try again.");
      release();
    }
  }
  if (verifying)
    return (
      <>
        <WallStrip />
        <Parchment>
          <div
            role="status"
            aria-live="polite"
            className="mx-auto max-w-xl px-5 text-center"
          >
            <p className="label text-[#6b5a2e]">Payment received</p>
            <h1 className="display mt-4 text-4xl md:text-5xl">
              Please wait, preparing your receipt…
            </h1>
            <p className="mt-4 text-[#5a4a2a]">
              This takes a few seconds. Please don&apos;t close or refresh this
              page.
            </p>
          </div>
        </Parchment>
      </>
    );
  if (!ready)
    return (
      <>
        <WallStrip />
        <Parchment>
          <div className="mx-auto max-w-3xl px-5">
            <div className="skeleton h-64" />
          </div>
        </Parchment>
      </>
    );
  if (lines.length === 0)
    return (
      <>
        <WallStrip />
        <Parchment>
          <div className="mx-auto max-w-xl px-5 text-center">
            <h1 className="display text-5xl">Nothing to check out</h1>
            <p className="mt-4 text-[#5a4a2a]">Your cart is empty.</p>
            <Link href="/shop" className="btn btn-dark mt-8">
              Explore the Collection
            </Link>
          </div>
        </Parchment>
      </>
    );

  return (
    <>
      <WallStrip />
      <Parchment>
        <div className="mx-auto grid max-w-[1400px] gap-14 px-5 md:px-10 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <ol
              className="label mb-8 flex gap-6 text-[#5a4a2a]"
              aria-label="Checkout progress"
            >
              <li>Cart</li>
              <li className="text-ink" aria-current="step">
                Details
              </li>
              <li>Payment</li>
            </ol>
            <h1 className="display text-5xl md:text-6xl">Checkout</h1>
            <details className="mt-6 border border-[#a1823f]/30 bg-[#efe5cf] lg:hidden">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between px-4 text-sm [&::-webkit-details-marker]:hidden">
                <span>
                  Order summary ({lines.reduce((n, l) => n + l.quantity, 0)}{" "}
                  {lines.reduce((n, l) => n + l.quantity, 0) === 1
                    ? "item"
                    : "items"}
                  )
                </span>
                <strong className="tabular-nums">
                  {formatINR(subtotalPaise)}
                </strong>
              </summary>
              <ul className="divide-y divide-[#a1823f]/30 border-t border-[#a1823f]/30 px-4">
                {lines.map((l) => {
                  const p = getProduct(l.slug)!;
                  return (
                    <li
                      key={l.slug}
                      className="flex items-center justify-between py-3 text-sm"
                    >
                      <span>
                        {p.shortName} × {l.quantity}
                      </span>
                      <span className="tabular-nums">
                        {formatINR(p.pricePaise * l.quantity)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </details>
            <form
              onSubmit={onSubmit}
              noValidate
              className="mt-10"
              aria-busy={busy}
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <F
                  errors={errors}
                  name="fullName"
                  label="Full name"
                  auto="name"
                  span
                />
                <F
                  errors={errors}
                  name="email"
                  label="Email"
                  type="email"
                  auto="email"
                  mode="email"
                />
                <F
                  errors={errors}
                  name="phone"
                  label="Mobile number"
                  type="tel"
                  auto="tel-national"
                  mode="tel"
                />
                <F
                  errors={errors}
                  name="addressLine1"
                  label="Address"
                  auto="address-line1"
                  span
                />
                <F
                  errors={errors}
                  name="addressLine2"
                  label="Apartment, landmark"
                  auto="address-line2"
                  optional
                  span
                />
                <F
                  errors={errors}
                  name="city"
                  label="City"
                  auto="address-level2"
                />
                <div>
                  <label
                    htmlFor="state"
                    className="label mb-2 block text-[#5a4a2a]"
                  >
                    State
                  </label>
                  <select
                    id="state"
                    name="state"
                    className="field"
                    autoComplete="address-level1"
                    required
                    aria-invalid={!!errors.state}
                    defaultValue=""
                  >
                    <option value="" disabled>
                      Select state
                    </option>
                    {INDIAN_STATES.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                  {errors.state && (
                    <p role="alert" className="mt-1 text-xs text-[#9b3b2e]">
                      {errors.state}
                    </p>
                  )}
                </div>
                <F
                  errors={errors}
                  name="pincode"
                  label="PIN code"
                  auto="postal-code"
                  mode="numeric"
                />
                <div>
                  <label
                    htmlFor="country"
                    className="label mb-2 block text-[#5a4a2a]"
                  >
                    Country
                  </label>
                  <input
                    id="country"
                    className="field"
                    value="India"
                    readOnly
                  />
                </div>
              </div>
              {banner && (
                <p
                  role="alert"
                  className="mt-6 border border-[#9b3b2e]/40 bg-[#9b3b2e]/5 p-4 text-sm text-[#7a2c21]"
                >
                  {banner}
                </p>
              )}
              <button
                type="submit"
                disabled={busy}
                className="btn btn-dark mt-8 w-full sm:w-auto sm:min-w-72"
              >
                {busy
                  ? "Preparing secure payment…"
                  : `Pay ${formatINR(subtotalPaise)}`}
              </button>
              <p className="mt-4 max-w-md text-xs text-[#5a4a2a]">
                You&apos;ll pay on Razorpay&apos;s secure window. We never see
                or store your card, UPI PIN or CVV.
              </p>
            </form>
          </div>
          <aside
            className="hidden h-fit bg-[#efe5cf] p-8 lg:sticky lg:top-28 lg:block"
            aria-label="Order summary"
          >
            <h2 className="display text-3xl">Order summary</h2>
            <ul className="mt-6 divide-y divide-[#a1823f]/30">
              {lines.map((l) => {
                const p = getProduct(l.slug)!;
                return (
                  <li key={l.slug} className="flex items-center gap-4 py-4">
                    <div className="relative h-20 w-16 shrink-0 bg-ivory">
                      <Image
                        src={p.image}
                        alt=""
                        fill
                        sizes="64px"
                        className="object-contain p-1"
                      />
                    </div>
                    <div className="flex-1 text-sm">
                      <p className="font-serif text-lg leading-tight">
                        {p.shortName}
                      </p>
                      <p className="text-[#5a4a2a]">Qty {l.quantity}</p>
                    </div>
                    <p className="text-sm tabular-nums">
                      {formatINR(p.pricePaise * l.quantity)}
                    </p>
                  </li>
                );
              })}
            </ul>
            <div className="mt-4 flex justify-between border-t border-[#a1823f]/30 pt-4">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatINR(subtotalPaise)}</span>
            </div>
            <div className="mt-2 flex justify-between text-sm text-[#5a4a2a]">
              <span>Shipping</span>
              <span>Free</span>
            </div>
            <div className="mt-4 flex justify-between border-t border-[#a1823f]/30 pt-4 text-lg">
              <span>Total</span>
              <strong className="tabular-nums">
                {formatINR(subtotalPaise)}
              </strong>
            </div>
            <p className="mt-3 text-xs text-[#5a4a2a]">
              The final amount is recalculated and confirmed by our server
              before payment.
            </p>
          </aside>
        </div>
      </Parchment>
    </>
  );
}
