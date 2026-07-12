create table public.product_documents (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  document_id uuid not null references public.documents (id) on delete cascade,
  relationship_type text not null default 'purchase_proof' check (
    relationship_type in ('purchase_proof', 'warranty_certificate', 'extended_warranty', 'service_record', 'other')
  ),
  created_at timestamptz not null default timezone('utc', now()),

  unique (product_id, document_id, relationship_type)
);

comment on table public.product_documents is 'Ürün-belge ilişki tablosu. Bir belge birden fazla ürünle (çoklu ürünlü fatura), bir ürün birden fazla belgeyle (ek garanti vb.) ilişkilendirilebilir.';
