import "server-only";
import { emailConfig, supportEmail } from "./config";
import { formatINR } from "../money";
import type { OrderRow } from "./orders";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

type Item = { product_name: string; quantity: number; unit_paise: number; line_paise: number };

export function renderConfirmationHtml(order: OrderRow, items: Item[]) {
  const rows = items
    .map(
      (i) => `<tr><td style="padding:10px 0;border-bottom:1px solid #e8dfd0">${esc(i.product_name)} × ${i.quantity}</td>
<td style="padding:10px 0;border-bottom:1px solid #e8dfd0;text-align:right">${formatINR(i.line_paise)}</td></tr>`,
    )
    .join("");
  return `<!doctype html><html><body style="margin:0;background:#f6f1e7;font-family:Georgia,serif;color:#2b2a22">
<table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 12px">
<table width="560" cellpadding="0" cellspacing="0" style="background:#fffdf8;padding:40px;max-width:560px">
<tr><td style="text-align:center;letter-spacing:6px;font-size:22px">KaiSHEVA</td></tr>
<tr><td style="text-align:center;font-size:11px;letter-spacing:3px;color:#8a7a52;padding-top:6px">WHERE AYURVEDA MEETS SCIENCE</td></tr>
<tr><td style="padding:32px 0 8px;font-size:24px">Thank you, ${esc(order.customer_name.split(" ")[0])}.</td></tr>
<tr><td style="font-size:15px;line-height:1.6">Your payment has been confirmed. Order reference <strong>${esc(order.order_ref)}</strong>.</td></tr>
<tr><td style="padding-top:20px"><table width="100%" style="font-size:15px">${rows}
<tr><td style="padding-top:14px"><strong>Total paid</strong></td><td style="padding-top:14px;text-align:right"><strong>${formatINR(order.total_paise)}</strong></td></tr></table></td></tr>
<tr><td style="padding-top:12px;font-size:13px;color:#6f6a58">Payment status: Paid${order.payment_mode === "test" ? " (TEST MODE — no real money was taken)" : ""}</td></tr>
<tr><td style="padding-top:28px;font-size:13px;color:#6f6a58">Questions? Write to ${esc(supportEmail())}.</td></tr>
</table></td></tr></table></body></html>`;
}

/** Returns true only when the provider accepted the message. Never pretends to send. */
export async function sendOrderConfirmation(order: OrderRow, items: Item[]): Promise<boolean> {
  const cfg = emailConfig();
  if (!cfg) {
    console.info("[email] not configured; confirmation not sent for", order.order_ref);
    return false;
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${cfg.apiKey}`, "Content-Type": "application/json", "Idempotency-Key": `order-${order.order_ref}` },
      body: JSON.stringify({
        from: cfg.from,
        to: [order.customer_email],
        subject: `KaiSHEVA order ${order.order_ref} confirmed`,
        html: renderConfirmationHtml(order, items),
      }),
    });
    if (!res.ok) console.error("[email] provider rejected message", res.status);
    return res.ok;
  } catch {
    console.error("[email] send failed for", order.order_ref);
    return false;
  }
}
