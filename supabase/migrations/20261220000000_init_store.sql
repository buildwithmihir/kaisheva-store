-- KaiSHEVA store schema. Run in Supabase SQL editor or via `supabase db push`.
-- All access is through the server using the service-role key. RLS is enabled with NO policies,
-- so the anon/authenticated roles (i.e. anyone with the public API) can read or write nothing.

create extension if not exists pgcrypto;

create type order_status as enum ('pending','authorized','paid','failed','refunded');

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_ref text not null unique,
  access_token_hash text not null,                 -- sha256 of the secret in the customer's order link
  status order_status not null default 'pending',
  currency text not null default 'INR' check (currency = 'INR'),
  subtotal_paise integer not null check (subtotal_paise > 0),
  shipping_paise integer not null default 0 check (shipping_paise >= 0),
  total_paise integer not null check (total_paise > 0),
  payment_mode text not null check (payment_mode in ('test','live')),
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  address_line1 text not null,
  address_line2 text,
  city text not null,
  state text not null,
  pincode text not null,
  country text not null default 'India',
  razorpay_order_id text unique,
  razorpay_payment_id text unique,
  payment_verified_at timestamptz,
  paid_at timestamptz,
  email_sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint total_matches check (total_paise = subtotal_paise + shipping_paise)
);
create index orders_status_idx on public.orders (status);
create index orders_created_idx on public.orders (created_at desc);
create index orders_email_idx on public.orders (customer_email);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_slug text not null,
  product_name text not null,
  unit_paise integer not null check (unit_paise > 0),
  quantity integer not null check (quantity between 1 and 20),
  line_paise integer not null check (line_paise = unit_paise * quantity),
  unique (order_id, product_slug)
);
create index order_items_order_idx on public.order_items (order_id);

-- Every webhook delivery is recorded once; the unique event id makes redelivery a no-op.
create table public.payment_events (
  id uuid primary key default gen_random_uuid(),
  razorpay_event_id text not null unique,
  event_type text not null,
  razorpay_order_id text,
  razorpay_payment_id text,
  received_at timestamptz not null default now()
);

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  message text not null,
  created_at timestamptz not null default now()
);

create table public.newsletter_subscribers (
  email text primary key,
  created_at timestamptz not null default now()
);

create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
create trigger orders_touch before update on public.orders
  for each row execute function public.touch_updated_at();

alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payment_events enable row level security;
alter table public.contact_messages enable row level security;
alter table public.newsletter_subscribers enable row level security;
revoke all on all tables in schema public from anon, authenticated;
grant select, insert, update, delete on all tables in schema public to service_role;

-- Atomic, idempotent "mark paid". Returns the order row ONLY on the first transition to paid,
-- so the caller can safely send exactly one confirmation email.
create or replace function public.mark_order_paid(
  p_razorpay_order_id text, p_payment_id text, p_amount_paise integer, p_currency text, p_verified boolean
) returns setof public.orders language plpgsql security definer set search_path = public as $$
begin
  return query
  update public.orders
     set status = 'paid',
         razorpay_payment_id = p_payment_id,
         paid_at = now(),
         payment_verified_at = case when p_verified then now() else payment_verified_at end
   where razorpay_order_id = p_razorpay_order_id
     and status in ('pending','authorized','failed')
     and total_paise = p_amount_paise
     and currency = p_currency
  returning *;
end $$;
revoke all on function public.mark_order_paid(text,text,integer,text,boolean) from public, anon, authenticated;
-- Explicit grant: only the server (service-role key) may call it. Do not rely on platform defaults.
grant execute on function public.mark_order_paid(text,text,integer,text,boolean) to service_role;
