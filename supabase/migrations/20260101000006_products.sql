create table public.products (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  product_name text not null check (char_length(product_name) > 0),
  brand text,
  model text,
  category_id uuid references public.categories (id) on delete set null,
  description text,
  serial_number text,
  imei text check (imei is null or imei ~ '^\d{15}$'),
  merchant_name text,
  invoice_number text,
  purchase_price numeric(12, 2) check (purchase_price is null or purchase_price >= 0),
  currency text check (currency is null or char_length(currency) = 3),
  purchase_date date,
  warranty_start_date date,
  warranty_end_date date,
  warranty_months int check (warranty_months is null or warranty_months > 0),
  warranty_type text not null default 'standard' check (
    warranty_type in ('standard', 'extended', 'manufacturer', 'seller', 'unknown', 'lifetime')
  ),
  -- Yalnızca kullanıcının elle atadığı kalıcı durumlar burada saklanır.
  -- active/expiring_soon/expired zamana bağlı olarak hesaplanır, saklanmaz.
  status text not null default 'unknown' check (
    status in ('unknown', 'lifetime', 'returned', 'sold', 'in_service', 'lost', 'archived')
  ),
  notes text,
  notifications_enabled boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  deleted_at timestamptz,

  constraint warranty_end_after_start check (
    warranty_start_date is null or warranty_end_date is null or warranty_end_date >= warranty_start_date
  )
);

comment on table public.products is 'Kullanıcının garanti takibindeki ürünleri. Soft delete: deleted_at dolu olan kayıtlar arşivlenmiş sayılır.';

create trigger set_products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();
