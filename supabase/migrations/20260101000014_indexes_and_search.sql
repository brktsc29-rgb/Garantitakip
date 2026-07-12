-- unaccent() varsayılan olarak STABLE'dır ve fonksiyon tabanlı indekslerde
-- kullanılamaz; Türkçe karakter duyarsız arama için IMMUTABLE bir sarmalayıcı
-- tanımlıyoruz.
create or replace function public.immutable_unaccent(text)
returns text
language sql
immutable
parallel safe
as $$
  select public.unaccent('unaccent', $1);
$$;

create or replace function public.searchable_text(text)
returns text
language sql
immutable
parallel safe
as $$
  select lower(public.immutable_unaccent(coalesce($1, '')));
$$;

-- Ürün sorguları için temel indeksler
create index products_user_id_idx on public.products (user_id) where deleted_at is null;
create index products_user_id_warranty_end_date_idx on public.products (user_id, warranty_end_date) where deleted_at is null;
create index products_user_id_purchase_date_idx on public.products (user_id, purchase_date) where deleted_at is null;
create index products_user_id_status_idx on public.products (user_id, status) where deleted_at is null;
create index products_category_id_idx on public.products (category_id) where deleted_at is null;

-- Belge ve hatırlatma indeksleri
create index documents_user_id_idx on public.documents (user_id);
create index documents_user_id_ocr_status_idx on public.documents (user_id, ocr_status);
create index reminders_status_scheduled_for_idx on public.reminders (status, scheduled_for);
create index reminders_user_id_idx on public.reminders (user_id);
create index reminders_product_id_idx on public.reminders (product_id);
create index device_tokens_user_id_is_active_idx on public.device_tokens (user_id, is_active);
create index service_records_product_id_idx on public.service_records (product_id);
create index product_documents_product_id_idx on public.product_documents (product_id);
create index product_documents_document_id_idx on public.product_documents (document_id);

-- Ürün adı, marka, model, mağaza, seri no için trigram indeksleri (yazdıkça arama)
create index products_product_name_trgm_idx on public.products
  using gin (public.searchable_text(product_name) gin_trgm_ops);
create index products_brand_trgm_idx on public.products
  using gin (public.searchable_text(brand) gin_trgm_ops);
create index products_model_trgm_idx on public.products
  using gin (public.searchable_text(model) gin_trgm_ops);
create index products_merchant_name_trgm_idx on public.products
  using gin (public.searchable_text(merchant_name) gin_trgm_ops);
create index products_serial_number_trgm_idx on public.products
  using gin (public.searchable_text(serial_number) gin_trgm_ops);
create index products_invoice_number_trgm_idx on public.products
  using gin (public.searchable_text(invoice_number) gin_trgm_ops);
create index products_notes_trgm_idx on public.products
  using gin (public.searchable_text(notes) gin_trgm_ops);
