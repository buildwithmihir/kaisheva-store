"use client";

type RzpOptions = Record<string, unknown>;
declare global {
  interface Window {
    Razorpay?: new (o: RzpOptions) => { open: () => void; on: (e: string, cb: (r: unknown) => void) => void };
  }
}

export type CheckoutSession = {
  orderRef: string;
  token: string;
  razorpayOrderId: string;
  amountPaise: number;
  keyId: string;
  mode: "test" | "live";
  prefill: { name?: string; email?: string; contact?: string };
};

export function loadRazorpay(): Promise<boolean> {
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.async = true;
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

/** Opens Razorpay's official hosted Checkout. Card/UPI details never touch our site. */
export async function openCheckout(
  s: CheckoutSession,
  cb: { onVerifying?: () => void; onPaid: (status: string) => void; onFailed: () => void; onDismiss: () => void; onError: (m: string) => void },
) {
  if (!(await loadRazorpay()) || !window.Razorpay) return cb.onError("Could not load the secure payment window. Check your connection and try again.");
  let finished = false;
  const rzp = new window.Razorpay({
    key: s.keyId,
    amount: s.amountPaise,
    currency: "INR",
    name: "KaiSHEVA",
    description: `Order ${s.orderRef}`,
    order_id: s.razorpayOrderId,
    prefill: s.prefill,
    theme: { color: "#3d4630" },
    modal: { ondismiss: () => { if (!finished) cb.onDismiss(); } },
    handler: async (r: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
            finished = true;
            cb.onVerifying?.();
            try {
              const res = await fetch("/api/checkout/verify", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  orderRef: s.orderRef,
                  token: s.token,
                  ...r,
                }),
              });
              const j = await res.json();
              if (res.ok && (j.status === "paid" || j.status === "processing"))
                cb.onPaid(j.status);
              else cb.onFailed();
            } catch {
              cb.onFailed();
            }
    },
  });
  // A failed attempt keeps Razorpay's modal open so the customer can try another method;
  // we only leave when they dismiss it (-> failed page with a safe retry).
  rzp.open();
}
