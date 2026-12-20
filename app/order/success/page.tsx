import type { Metadata } from "next";
import OrderStatus from "@/components/OrderStatus";
export const metadata: Metadata = { title: "Order success", robots: { index: false, follow: false }, referrer: "no-referrer" };
export default async function Page({ searchParams }: { searchParams: Promise<{ ref?: string; t?: string; reason?: string }> }) {
  const s = await searchParams;
  return <OrderStatus variant="success" orderRef={s.ref} token={s.t} reason={s.reason} />;
}
