create table public.documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  document_type text not null check (
    document_type in ('receipt', 'invoice', 'e_invoice_pdf', 'warranty_certificate', 'sales_contract', 'other')
  ),
  storage_bucket text not null default 'warranty-documents',
  storage_path text not null,
  optimized_storage_path text,
  thumbnail_storage_path text,
  original_filename text not null,
  mime_type text not null,
  file_size int not null check (file_size > 0 and file_size <= 15728640),
  file_hash text not null,
  width int,
  height int,
  page_count int not null default 1 check (page_count >= 1),
  merchant_name text,
  invoice_number text,
  document_date date,
  purchase_date date,
  total_amount numeric(12, 2),
  currency text check (currency is null or char_length(currency) = 3),
  raw_ocr_text text,
  ocr_provider text,
  ocr_status text not null default 'uploaded' check (
    ocr_status in (
      'uploaded', 'queued', 'processing', 'needs_review', 'confirmed',
      'failed', 'retrying', 'manual_entry_required'
    )
  ),
  ocr_attempt_count int not null default 0 check (ocr_attempt_count >= 0),
  ocr_error text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),

  -- Aynı kullanıcı aynı dosyayı (hash) yanlışlıkla iki kez yükleyemez.
  unique (user_id, file_hash)
);

comment on table public.documents is 'Yüklenen fiş/fatura/garanti belgeleri. storage_path her zaman UUID tabanlıdır, kullanıcı girdisine dayanmaz.';
comment on column public.documents.file_hash is 'SHA-256 hash. Idempotent yükleme kontrolü için user_id ile birlikte unique.';

create trigger set_documents_updated_at
  before update on public.documents
  for each row execute function public.set_updated_at();
