-- At-home test kit orders (3 Dec 2026). One row per kit bought on noovit.com, linked to the normal order. Holds what the
-- lab partner (Choose Health) needs to register the customer and dropship the kit, and the partner's references for
-- tracking. Date of birth is cleared once the partner has the order (`dob` null after submission). Lab results are
-- never stored here or anywhere on the site.
create table if not exists kit_orders (
  id uuid primary key default gen_random_uuid(),
  checkout_session_id text unique,
  order_id uuid references orders(id) on delete set null,
  kit_slug text not null check (char_length(kit_slug) <= 60),
  partner text not null default 'choose-health',
  partner_product text not null,
  email text,
  dob date,
  sex text check (sex in ('female', 'male')),
  state text check (char_length(state) = 2),
  status text not null default 'pending_payment'
    check (status in ('pending_payment', 'paid', 'needs_review', 'submitted', 'shipped', 'delivered', 'returned', 'failed', 'cancelled')),
  partner_customer_id text,
  partner_order_id text,
  barcode text,
  error text,
  submitted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists kit_orders_order_idx on kit_orders (order_id);
create index if not exists kit_orders_partner_order_idx on kit_orders (partner_order_id);
alter table kit_orders enable row level security;
