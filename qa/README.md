# QA scripts

`e2e.py` — browser journey test (Python Playwright + Chromium): cart, drawer, persistence, Buy Now, checkout validation,
double-submit protection, success/cancel/failed pages, mobile menu, and horizontal-overflow / broken-image checks on every route
at 375, 390, 768, 1024 and 1440 px. Razorpay's window and the order APIs are **stubbed** (no real payment is made).

```bash
pip install playwright && playwright install chromium
npm run build && npx next start -p 3111 &
python3 qa/e2e.py
```

`../supabase/tests/behaviour.sql` — payment-function, constraint and access-control checks. Run it against a scratch Postgres/Supabase
database after applying the migration (it creates test rows, so never run it against production).
