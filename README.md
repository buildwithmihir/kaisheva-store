# KaiSHEVA Store

Luxury skincare storefront: Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Motion · Razorpay · Supabase (PostgreSQL) · Zod.

Node.js **20.9+** (built and tested on Node 22).

## Quick start
```bash
npm install
cp .env.example .env.local     # then fill in values
npm run dev                    # http://localhost:3000
```
Browsing, the cart and all pages work **without any credentials**. Checkout, contact and newsletter need Supabase; payment needs Razorpay. Missing configuration produces a clear error. The store never falls back to fake payments.

Commands: `npm run dev` · `npm run build` · `npm start` · `npm run lint` · `npm run typecheck` · `npm test`

## Editing products
Everything lives in `lib/products.ts` (`cardHeight` tunes how large each pack appears in the grid). Original untrimmed photos are kept in `assets-original/`; the files in `public/products/` only have their empty transparent margins trimmed. The server prices every order from `pricePaise` (integer paise) in this file; the browser cannot set prices.

Things to confirm before launch (found while matching your photos to your list):
- **Face wash has no size** because none was supplied. Its pack reads "Net Wt: 50gm". Set `size: "50 g"` once confirmed.
- **Sunscreen is listed as 50 g** per your brief, but its pack reads **50ml**. Confirm and correct.
- **The cream photo's label reads "Moisturizing Cream"** (shea butter, aloe vera, vitamin E), not "Moon Glow". Either replace `public/products/moon-glow-cream.png` with a Moon Glow jar photo, or confirm this pack is the one you want to sell as Moon Glow. The group photo (`collection.png`) does show a Moon Glow box.
- **Eye roll pack reads "Revitalizing Undereye Gel"**; the store uses your name "Under Eye Roll On".
- No ingredients, claims, reviews or ratings are shown. Add verified details to `details` in the catalog.

## Supabase setup (the migration is NOT applied until you run it)
Writing a migration file does not create tables. Nothing in this project has touched your Supabase project; I have no access to it. Apply the schema once:

**Option A: Supabase CLI (reproducible, recommended)**
```bash
npm run db:login                 # opens the browser to log in
npm run db:link                  # choose your project (needs the database password)
npm run db:push                  # applies supabase/migrations/20261220000000_init_store.sql
```
**Option B: SQL editor.** Supabase dashboard → SQL Editor → paste the contents of `supabase/migrations/20261220000000_init_store.sql` → Run.

Then Project Settings → API: put the URL in `SUPABASE_URL` and the **service_role** key in `SUPABASE_SERVICE_ROLE_KEY` (server-only).

Verify in Table Editor that `orders`, `order_items`, `payment_events`, `contact_messages`, `newsletter_subscribers` exist and show "RLS enabled".

What the schema does: orders store the reference, a **hash** of the secret order-link token, validated amounts in paise, the customer's delivery details, Razorpay order/payment ids, status, and timestamps; `order_items` keep product snapshots (name, unit price, quantity). Constraints enforce `total = subtotal + shipping`, `line = unit x qty`, unique order refs / Razorpay ids / webhook event ids. RLS is on for every table with **no policies**, and public roles have no privileges, so the browser-facing API cannot read or write anything; only the server's service-role key can. Products are not in the database: the typed catalogue in `lib/products.ts` is sufficient for four products.

## Razorpay (test mode first)
1. Razorpay Dashboard → switch to **Test Mode** → Settings → API Keys → generate keys.
2. Set `RAZORPAY_MODE=test`, `RAZORPAY_KEY_ID=rzp_test_…`, `RAZORPAY_KEY_SECRET=…`.
3. Keep **auto-capture enabled** so payments become `captured`.
4. Pay with Razorpay's documented test cards/UPI.

The server refuses to create orders if `RAZORPAY_MODE` and the key prefix disagree, so a test key can't be presented as live. Test orders are labelled "TEST MODE" on the success page and in the email.

### Webhook
- Dashboard → Settings → Webhooks → Add. URL: `https://YOUR-DOMAIN/api/webhooks/razorpay`. Choose your own secret and put it in `RAZORPAY_WEBHOOK_SECRET`.
- Events: `payment.authorized`, `payment.captured`, `payment.failed`, `order.paid`, `refund.processed`.
- **Local testing**: run `npm run dev`, expose it with a tunnel (`ngrok http 3000` or Cloudflare Tunnel), and use the tunnel URL for a test-mode webhook.

### How payment is confirmed
1. `POST /api/checkout/create-order` validates input, prices the cart on the server, stores a pending order, and creates the Razorpay order.
2. Razorpay's hosted Checkout opens. We never see card or UPI details.
3. The browser sends the IDs and signature to `/api/checkout/verify`. The server verifies the HMAC (timing-safe), then **fetches the payment from Razorpay** and checks order id, amount, currency and `captured` before marking the order paid.
4. The signed webhook is also authoritative. Both paths call one atomic SQL function (`mark_order_paid`) that only matches unpaid rows, so duplicates are harmless and only the first transition sends the email. Each webhook event id is stored with a unique constraint.
5. Failed or cancelled payments never mark an order paid. **Retry** re-opens the *same* Razorpay order, which can only be paid once, so the same order can't be charged twice.

## Email (optional)
Create a Resend account, verify a domain, then set `RESEND_API_KEY` and `EMAIL_FROM`. Without them the site works and no email is sent (nothing claims otherwise). To use another provider, change `lib/server/email.ts`.

## Deploy (Vercel)
Import the repo, add every variable from `.env.example` (set `NEXT_PUBLIC_SITE_URL` to your domain), deploy, then add the production webhook.

## Live-mode checklist
- [ ] Razorpay KYC approved; live keys generated
- [ ] `RAZORPAY_MODE=live` with `rzp_live_` key and a separate live webhook + secret
- [ ] Full test-mode run: pay, fail, cancel, retry, refund, duplicate webhook
- [ ] Supabase migration applied to production; service-role key only in server env
- [ ] Email domain verified and a real confirmation received
- [ ] Decide shipping: checkout currently shows shipping as Free (`shippingPaise = 0` in `lib/pricing.ts`)
- [ ] Policies (privacy, terms, shipping/returns) reviewed by a lawyer; real contact details added
- [ ] Product sizes confirmed; GST/tax treatment confirmed with an accountant
- [ ] Replace the in-memory rate limiter with a shared store (Upstash / Vercel KV) for strict limits

## Troubleshooting
- *"The store is not fully configured"* (production) or a named variable (dev): set the env var shown in the server log.
- *"RAZORPAY_MODE … does not start with rzp_test_"*: mode and key don't match.
- Order stuck on "Confirming payment": webhook missing, wrong secret, or auto-capture is off.
- Webhook returns 400: secret mismatch, or something altered the raw body.

## Testing summary (honest)
**Verified**
- `tsc --noEmit`, `eslint` and `next build` pass; `npm audit`: 0 vulnerabilities.
- 15 unit tests (`npm test`): server pricing in integer paise, browser prices ignored, quantity limits, phone/PIN validation, Razorpay signature accept/reject, webhook signature over the raw body, webhook idempotency, `payment.failed` never marks paid, and a failed webhook releases its event id so Razorpay's retry is processed.
- 24 browser checks (`qa/e2e.py`, real Chromium): all four cards equal size with exact names/prices, collection visible on the first screen at 1440x900, add to cart, drawer, quantity +/-, remove, empty state, persistence after refresh, Buy Now, checkout validation, double-click creates one order, success page, cancel page never says paid, mobile menu, and no horizontal overflow / broken images / console errors on every route at 375, 390, 768, 1024 and 1440 px.
- The migration was applied to a real PostgreSQL 16 and 16 behaviour checks pass (`supabase/tests/behaviour.sql`): wrong amount/currency cannot mark paid, a second call is a no-op (so no duplicate emails), constraints reject bad rows, and `anon`/`authenticated` roles are denied on every table and on `mark_order_paid`.

**NOT verified**
- Razorpay and Supabase themselves were never contacted: the browser tests stub Razorpay's window and the order APIs. No real or test-mode payment, webhook delivery, Supabase project, or email has been exercised. Do a full test-mode run yourself (below).
- Database tests ran on plain PostgreSQL 16, not on Supabase's platform, and the Supabase CLI commands were not executed.
- Real phones and other browsers (Safari/Firefox) were not tested; Chromium was.
- Payment security has **not** been audited.

## Design notes
Three.js and GSAP were deliberately left out. The packs are 2D photos, so CSS 3D tilt, layered parallax and scroll-linked Motion transforms give the depth without a heavy WebGL bundle.
