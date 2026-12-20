import "server-only";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { supportEmail } from "./config";

export type InvoiceOrder = {
  order_ref: string;
  status: string;
  payment_mode: "test" | "live";
  total_paise: number;
  subtotal_paise: number;
  shipping_paise: number;
  customer_name: string;
  customer_email: string;
  customer_phone?: string | null;
  address_line1?: string | null;
  address_line2?: string | null;
  city?: string | null;
  state?: string | null;
  pincode?: string | null;
  country?: string | null;
  razorpay_payment_id: string | null;
  paid_at?: string | null;
  created_at: string;
};
export type InvoiceItem = { product_name: string; quantity: number; unit_paise: number; line_paise: number };

/** Standard PDF fonts only support Latin-1, so strip anything else instead of crashing. */
const safe = (s: string | null | undefined) => (s ?? "").replace(/[^\x20-\x7E\u00A0-\u00FF]/g, "?");

/** The ₹ glyph is not in the standard fonts, so the PDF uses "Rs." */
const inr = (paise: number) => {
  const r = paise / 100;
  return "Rs. " + new Intl.NumberFormat("en-IN", { minimumFractionDigits: Number.isInteger(r) ? 0 : 2, maximumFractionDigits: 2 }).format(r);
};

export async function buildInvoicePdf(order: InvoiceOrder, items: InvoiceItem[]): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.setTitle(`KaiSHEVA order ${order.order_ref}`);
  pdf.setProducer("KaiSHEVA");
  const page = pdf.addPage([595.28, 841.89]); // A4
  const serif = await pdf.embedFont(StandardFonts.TimesRoman);
  const bold = await pdf.embedFont(StandardFonts.TimesRomanBold);
  const sans = await pdf.embedFont(StandardFonts.Helvetica);
  const ink = rgb(0.17, 0.16, 0.13);
  const mute = rgb(0.44, 0.42, 0.35);
  const gold = rgb(0.54, 0.48, 0.32);
  const line = rgb(0.9, 0.87, 0.81);
  const L = 56;
  const R = 595.28 - 56;
  let y = 790;

  const center = (t: string, size: number, font = serif, color = ink) => {
    const w = font.widthOfTextAtSize(t, size);
    page.drawText(t, { x: (595.28 - w) / 2, y, size, font, color });
  };
  const right = (t: string, yy: number, size: number, font = serif, color = ink) => {
    page.drawText(t, { x: R - font.widthOfTextAtSize(t, size), y: yy, size, font, color });
  };

  center("K a i S H E V A", 24);
  y -= 20;
  center("WHERE AYURVEDA MEETS SCIENCE", 8, sans, gold);
  y -= 36;
  page.drawText("ORDER RECEIPT", { x: L, y, size: 11, font: sans, color: gold });
  y -= 24;
  page.drawText("Payment confirmed", { x: L, y, size: 22, font: serif, color: ink });
  y -= 30;

  const paidOn = new Date(order.paid_at ?? order.created_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" });
  const meta: [string, string][] = [
    ["Order reference", order.order_ref],
    ["Date", paidOn + " IST"],
    ["Payment status", order.status.charAt(0).toUpperCase() + order.status.slice(1)],
  ];
  if (order.razorpay_payment_id) meta.push(["Payment ID", order.razorpay_payment_id]);
  for (const [k, v] of meta) {
    page.drawText(k, { x: L, y, size: 10, font: sans, color: mute });
    page.drawText(safe(v), { x: L + 110, y, size: 10, font: sans, color: ink });
    y -= 16;
  }

  if (order.payment_mode === "test") {
    y -= 6;
    page.drawRectangle({ x: L, y: y - 8, width: R - L, height: 24, color: rgb(0.97, 0.94, 0.85) });
    page.drawText("TEST MODE - no real money was taken. This is not a tax invoice.", { x: L + 10, y: y, size: 10, font: sans, color: ink });
    y -= 30;
  } else y -= 10;

  // Billing / shipping block
  page.drawText("DELIVER TO", { x: L, y, size: 9, font: sans, color: gold });
  y -= 15;
  const addr = [
    order.customer_name,
    order.address_line1,
    order.address_line2,
    [order.city, order.state, order.pincode].filter(Boolean).join(", "),
    order.country,
    order.customer_phone ? "Phone: " + order.customer_phone : "",
    order.customer_email,
  ].filter((s) => s && String(s).trim());
  for (const a of addr) {
    page.drawText(safe(String(a)), { x: L, y, size: 11, font: serif, color: ink });
    y -= 15;
  }

  y -= 18;
  page.drawLine({ start: { x: L, y: y + 12 }, end: { x: R, y: y + 12 }, thickness: 0.8, color: ink });
  page.drawText("ITEM", { x: L, y, size: 9, font: sans, color: gold });
  page.drawText("QTY", { x: 340, y, size: 9, font: sans, color: gold });
  page.drawText("PRICE", { x: 398, y, size: 9, font: sans, color: gold });
  right("AMOUNT", y, 9, sans, gold);
  y -= 8;
  page.drawLine({ start: { x: L, y }, end: { x: R, y }, thickness: 0.5, color: line });
  y -= 20;

  for (const i of items) {
    let name = safe(i.product_name);
    while (serif.widthOfTextAtSize(name, 12) > 270 && name.length > 4) name = name.slice(0, -2);
    page.drawText(name, { x: L, y, size: 12, font: serif, color: ink });
    page.drawText(String(i.quantity), { x: 344, y, size: 12, font: serif, color: ink });
    page.drawText(inr(i.unit_paise), { x: 398, y, size: 11, font: serif, color: ink });
    right(inr(i.line_paise), y, 12);
    y -= 12;
    page.drawLine({ start: { x: L, y }, end: { x: R, y }, thickness: 0.4, color: line });
    y -= 16;
  }

  y -= 4;
  const row = (label: string, val: string, strong = false) => {
    const f = strong ? bold : serif;
    page.drawText(label, { x: 340, y, size: strong ? 13 : 11, font: f, color: ink });
    right(val, y, strong ? 13 : 11, f);
    y -= strong ? 22 : 18;
  };
  row("Subtotal", inr(order.subtotal_paise));
  row("Shipping", order.shipping_paise === 0 ? "Free" : inr(order.shipping_paise));
  page.drawLine({ start: { x: 340, y: y + 12 }, end: { x: R, y: y + 12 }, thickness: 0.8, color: ink });
  row(order.status === "refunded" ? "Total (refunded)" : "Total paid", inr(order.total_paise), true);

  page.drawText(`Questions? Write to ${safe(supportEmail())}`, { x: L, y: 60, size: 9, font: sans, color: mute });
  page.drawText("Thank you for choosing KaiSHEVA.", { x: L, y: 46, size: 9, font: sans, color: mute });

  return pdf.save();
}
