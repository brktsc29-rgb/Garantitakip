create table public.service_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  service_name text not null,
  service_date date not null,
  description text,
  cost numeric(12, 2) check (cost is null or cost >= 0),
  currency text check (currency is null or char_length(currency) = 3),
  status text not null default 'completed' check (status in ('scheduled', 'in_progress', 'completed', 'cancelled')),
  document_id uuid references public.documents (id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

comment on table public.service_records is 'Ürünün servis geçmişi (tamir, bakım vb.).';

create trigger set_service_records_updated_at
  before update on public.service_records
  for each row execute function public.set_updated_at();
