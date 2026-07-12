-- Bir fiş/faturada birden fazla ürün satırı tespit edildiğinde (spec §10),
-- OCR'ın bulduğu ham satırları kullanıcı doğrulama ekranı tekrar
-- yüklenebilsin diye kalıcı olarak saklarız.
alter table public.documents
  add column line_items jsonb not null default '[]'::jsonb;

comment on column public.documents.line_items is 'OCR tarafından tespit edilen ürün satırları (OcrLineItem[]). Kullanıcı doğrulama ekranında düzenleyip onaylar.';
