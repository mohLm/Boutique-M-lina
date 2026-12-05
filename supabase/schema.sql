-- Boutique Mélina — Supabase schema
-- Run this file in the Supabase SQL Editor (blueprint §8 + §9).
-- After running: create the admin user in Supabase Auth and disable public sign-ups.

-- ============================================================
-- Part 1: Tables
-- ============================================================

create table public.products (
  id           uuid primary key default gen_random_uuid(),
  name         text not null check (char_length(name) between 2 and 150),
  price        integer not null check (price >= 0),            -- DA, numeric
  old_price    integer check (old_price >= 0),
  description  text not null default '',
  category     text not null,                                   -- slug from CATEGORIES
  in_stock     boolean not null default true,
  featured     boolean not null default false,
  badge        text check (badge in ('new','promo','bestseller')),
  tiktok_url   text,
  variants     jsonb not null default '[]'::jsonb,              -- Variant[] (see TS types)
  created_at   timestamptz not null default now(),
  updated_at   timestamptz
);
create index products_category_idx on public.products (category);
create index products_created_idx  on public.products (created_at desc);

create table public.orders (
  id              uuid primary key default gen_random_uuid(),
  product_id      uuid,                                         -- no foreign key: order history survives product deletion
  product_name    text not null,
  unit_price      integer not null check (unit_price >= 0),
  customer_name   text not null check (char_length(customer_name) between 2 and 100),
  phone           text not null check (phone ~ '^0[567][0-9]{8}$'),
  wilaya          text not null default '' check (char_length(wilaya) <= 60),   -- free text typed by the customer
  commune         text not null default '' check (char_length(commune) <= 80),
  delivery_method text not null check (delivery_method in ('pickup','home','desk')),
  quantity        integer not null check (quantity between 1 and 20),
  selected_color  text not null,
  selected_size   text not null default 'Taille unique',
  total_price     integer not null check (total_price >= 0),
  note            text check (char_length(note) <= 500),
  status          text not null default 'new' check (status in ('new','processing','completed','cancelled')),
  created_at      timestamptz not null default now()
);
create index orders_created_idx on public.orders (created_at desc);

-- ============================================================
-- Part 2: Row Level Security + storage policies
-- ============================================================

alter table public.products enable row level security;
alter table public.orders   enable row level security;

-- Products: public read, authenticated (admin) write
create policy "products are public"
  on public.products for select using (true);
create policy "admin writes products"
  on public.products for all to authenticated using (true) with check (true);

-- Orders: anyone can create (always as 'new'), only the admin can read/update/delete
create policy "anyone can create orders"
  on public.orders for insert to anon, authenticated
  with check (status = 'new');
create policy "admin reads orders"
  on public.orders for select to authenticated using (true);
create policy "admin updates orders"
  on public.orders for update to authenticated using (true) with check (true);
create policy "admin deletes orders"
  on public.orders for delete to authenticated using (true);

-- Image bucket: public files (served by URL), only the admin can upload / replace / delete
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880,
        array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

create policy "admin uploads product images"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'product-images');
create policy "admin updates product images"
  on storage.objects for update to authenticated
  using (bucket_id = 'product-images');
create policy "admin deletes product images"
  on storage.objects for delete to authenticated
  using (bucket_id = 'product-images');
