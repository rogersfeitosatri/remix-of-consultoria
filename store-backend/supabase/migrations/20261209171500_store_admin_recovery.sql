-- Aplicar somente no projeto Supabase Loja RF.
create table public.store_admin_recoveries (
  id bigint generated always as identity primary key,
  admin_id uuid not null,
  buyer_id uuid not null,
  order_id uuid not null,
  requested_at timestamptz not null default now(),
  bucket bigint not null default floor(extract(epoch from clock_timestamp()) / 300)::bigint,
  unique (buyer_id, bucket)
);
alter table public.store_admin_recoveries enable row level security;
revoke all on public.store_admin_recoveries from public, anon, authenticated;
grant insert on public.store_admin_recoveries to service_role;
grant usage on sequence public.store_admin_recoveries_id_seq to service_role;
