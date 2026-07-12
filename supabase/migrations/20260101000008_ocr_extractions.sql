create table public.ocr_extractions (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.documents (id) on delete cascade,
  field_name text not null,
  raw_value text,
  normalized_value text,
  confidence numeric(3, 2) check (confidence is null or (confidence >= 0 and confidence <= 1)),
  source_page int,
  source_coordinates jsonb,
  created_at timestamptz not null default timezone('utc', now())
);

comment on table public.ocr_extractions is 'OCR sağlayıcısının belge başına çıkardığı her alan için ham/normalize değer ve güven skoru.';
comment on column public.ocr_extractions.confidence is '0.00 - 1.00 arası güven skoru. Eşik altındaki alanlar doğrulama ekranında uyarıyla gösterilir.';

create index ocr_extractions_document_id_idx on public.ocr_extractions (document_id);
