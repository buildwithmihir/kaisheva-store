import type { Metadata } from "next";
import CheckoutClient from "@/components/CheckoutClient";
export const metadata: Metadata = { title: "Checkout", robots: { index: false } };
export default function Checkout() {
  return <CheckoutClient />;
}
