"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { formatINR } from "@/lib/money";
import { Parchment, WallStrip } from "./Layers";
import { openCheckout, type CheckoutSession } from "@/lib/razorpay-client";

type Order = {
  orderRef: string;
  status: "pending" | "authorized" | "paid" | "failed" | "refunded";
  totalPaise: number;
  mode: "test" | "live";
  items: { name: string; quantity: number; linePaise: number }[];
};

function OrderStatusInner({
  orderRef,
  token,
  variant,
  reason,
}: {
  orderRef?: string;
  token?: string;
  variant: "success" | "failed";
  reason?: string;
}) {
  const [order, setOrder] = useState<Order | null>(null);
  const [state, setState] = useState<"loading" | "ok" | "notfound">("loading");
  const [tries, setTries] = useState(0);
  const [retryErr, setRetryErr] = useState("");
  const [retrying, setRetrying] = useState(false);
  const router = useRouter();

  const load = useCallback(async () => {
    if (!orderRef || !token) return setState("notfound");
    try {
      const r = await fetch("/api/orders/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderRef, token }),
      });
      if (!r.ok) return setState("notfound");
      setOrder(await r.json());
      setState("ok");
    } catch {
      /* keep trying */
    }
  }, [orderRef, token]);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- initial data fetch on mount
  useEffect(() => {
    load();
  }, [load]);
  // While payment is still being confirmed by the server/webhook, poll for a short while.
  useEffect(() => {
    if (
      !order ||
      (order.status !== "pending" && order.status !== "authorized") ||
      variant !== "success" ||
      tries >= 10
    )
      return;
    const t = setTimeout(() => {
      setTries((n) => n + 1);
      load();
    }, 3000);
    return () => clearTimeout(t);
  }, [order, tries, variant, load]);

  async function retry() {
    if (retrying || !orderRef || !token) return;
    setRetrying(true);
    setRetryErr("");
    try {
      const r = await fetch("/api/checkout/resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderRef, token }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      if (j.alreadyPaid)
        return router.push(`/order/success?ref=${orderRef}&t=${token}`);
      await openCheckout(j as CheckoutSession, {
        onPaid: () => router.push(`/order/success?ref=${orderRef}&t=${token}`),
        onFailed: () => {
          setRetryErr(
            "That payment didn't go through. You have not been charged twice — please try again.",
          );
          setRetrying(false);
        },
        onDismiss: () => setRetrying(false),
        onError: (m) => {
          setRetryErr(m);
          setRetrying(false);
        },
      });
    } catch (e) {
      setRetryErr(
        e instanceof Error ? e.message : "Could not restart payment.",
      );
      setRetrying(false);
    }
  }

  const wrap = "mx-auto max-w-2xl px-5 text-center";
  if (state === "loading")
    return (
      <div className={wrap}>
        <p className="label text-[#6b5a2e]" role="status">
          Please wait, preparing your receipt…
        </p>
        <div className="skeleton mx-auto mt-6 h-48 max-w-md" />
      </div>
    );
  if (state === "notfound" || !order)
    return (
      <div className={wrap}>
        <h1 className="display text-5xl">Order not found</h1>
        <p className="mt-4 text-[#5a4a2a]">
          This link is invalid or incomplete. Please use the exact link shown
          after your payment, or contact support.
        </p>
        <Link href="/shop" className="btn btn-dark mt-8">
          Back to shop
        </Link>
      </div>
    );

  const paid = order.status === "paid";
  const confirming =
    order.status === "pending" || order.status === "authorized";

  // Failed page must never claim success; if the order turns out paid, say so honestly.
  if (variant === "failed" && !paid)
    return (
      <div className={wrap}>
        <p className="label text-[#9b3b2e]">
          {reason === "cancelled"
            ? "Payment cancelled"
            : "Payment not completed"}
        </p>
        <h1 className="display mt-4 text-5xl md:text-6xl">
          {reason === "cancelled"
            ? "No payment was taken"
            : "We couldn't complete your payment"}
        </h1>
        <p className="mt-5 text-[#5a4a2a]">
          Order {order.orderRef} is unpaid. You can safely try again — a single
          order can only ever be paid once.
        </p>
        {retryErr && (
          <p role="alert" className="mt-4 text-sm text-[#9b3b2e]">
            {retryErr}
          </p>
        )}
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button className="btn btn-dark" onClick={retry} disabled={retrying}>
            {retrying ? "Opening…" : "Retry Payment"}
          </button>
          <Link href="/cart" className="btn btn-ghost">
            Back to cart
          </Link>
        </div>
      </div>
    );

  if (variant === "failed" && paid)
    return <OrderBody order={order} orderRef={orderRef} token={token} />;
  if (confirming)
    return (
      <div className={wrap}>
        <p className="label text-[#6b5a2e]">Confirming payment</p>
        <h1 className="display mt-4 text-5xl">One moment…</h1>
        <p className="mt-4 text-[#5a4a2a]" role="status">
          We&apos;re waiting for payment confirmation from Razorpay. Don&apos;t
          pay again — this page will update automatically.
          {tries >= 10 &&
            " This is taking longer than usual; if you were charged, refresh this page in a few minutes or contact support with your order reference."}
        </p>
      </div>
    );
  if (order.status === "failed")
    return (
      <div className={wrap}>
        <h1 className="display text-5xl">Payment unsuccessful</h1>
        <p className="mt-4 text-[#5a4a2a]">
          Order {order.orderRef} was not paid.
        </p>
        <Link
          href={`/order/failed?ref=${orderRef}&t=${token}`}
          className="btn btn-dark mt-8"
        >
          Try again
        </Link>
      </div>
    );
  return <OrderBody order={order} orderRef={orderRef} token={token} />;
}

function OrderBody({
  order,
  orderRef,
  token,
}: {
  order: Order;
  orderRef?: string;
  token?: string;
}) {
  const refunded = order.status === "refunded";
  return (
    <div className="mx-auto max-w-2xl px-5">
      <p className="label text-[#6b5a2e]">
        {refunded ? "Refunded" : "Payment confirmed"}
      </p>
      <h1 className="display mt-4 text-5xl md:text-7xl">
        {refunded ? "This order was refunded" : "Thank you."}
      </h1>
      <p className="mt-5 text-[#5a4a2a]">
        Order reference <strong className="text-ink">{order.orderRef}</strong>.
        {!refunded &&
          " Download your receipt below and keep this page's link to view the order again."}
      </p>
      {order.mode === "test" && (
        <p className="mt-4 border border-champagne/50 bg-champagne/10 p-3 text-sm">
          TEST MODE — no real money was taken.
        </p>
      )}
      <ul className="mt-10 divide-y divide-[#a1823f]/30 border-y border-[#a1823f]/30">
        {order.items.map((i) => (
          <li key={i.name} className="flex justify-between py-4">
            <span>
              {i.name} × {i.quantity}
            </span>
            <span className="tabular-nums">{formatINR(i.linePaise)}</span>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex justify-between text-lg">
        <span>Total {refunded ? "(refunded)" : "paid"}</span>
        <strong className="tabular-nums">{formatINR(order.totalPaise)}</strong>
      </div>
      <p className="mt-2 text-sm text-[#5a4a2a]">
        Payment status: <span className="capitalize">{order.status}</span>
      </p>
      <div className="mt-10 flex flex-wrap gap-3">
        {orderRef && token && (
          <a
            href={`/api/orders/invoice?ref=${encodeURIComponent(orderRef)}&t=${encodeURIComponent(token)}`}
            download
            className="btn btn-dark"
          >
            Download PDF receipt
          </a>
        )}
        <Link href="/shop" className="btn btn-ghost">
          Continue shopping
        </Link>
      </div>
    </div>
  );
}

type Props = Parameters<typeof OrderStatusInner>[0];
export default function OrderStatus(props: Props) {
  return (
    <>
      <WallStrip />
      <Parchment>
        <OrderStatusInner {...props} />
      </Parchment>
    </>
  );
}
