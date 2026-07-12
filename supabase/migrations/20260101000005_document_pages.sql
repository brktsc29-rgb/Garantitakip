create table public.document_pages (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.documents (id) on delete cascade,
  page_number int not null check (page_number >= 1),
  storage_path text not null,
  width int,
  height int,
  created_at timestamptz not null default timezone('utc', now()),

  unique (document_id, page_number)
);

comment on table public.document_pages is 'Çok sayfalı PDF belgelerin her sayfası ayrı görsel olarak saklanır ve belge kaydıyla ilişkilendirilir.';
