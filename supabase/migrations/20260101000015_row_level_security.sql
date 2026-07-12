-- Bu migration, kullanıcı verisi içeren tüm tablolarda RLS'i etkinleştirir.
-- Kural: kullanıcı yalnızca kendi verisini görebilir/değiştirebilir; admin
-- yalnızca tanımlı, kontrollü politikalarla (salt-okunur istatistik amaçlı)
-- erişebilir. Service role (server-side) RLS'i bypass eder ve bu politikalara
-- tabi değildir; frontend service role key'ine asla erişemez.

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  );
$$;

-- ---------------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;

create policy "profiles_select_own" on public.profiles
  for select using (id = auth.uid());

create policy "profiles_update_own" on public.profiles
  for update using (id = auth.uid());

create policy "profiles_admin_select_all" on public.profiles
  for select using (public.is_admin());

-- ---------------------------------------------------------------------------
-- categories (herkes okuyabilir, kimse değiştiremez - yalnızca migration/admin)
-- ---------------------------------------------------------------------------
alter table public.categories enable row level security;

create policy "categories_select_all_authenticated" on public.categories
  for select using (auth.role() = 'authenticated');

-- ---------------------------------------------------------------------------
-- documents
-- ---------------------------------------------------------------------------
alter table public.documents enable row level security;

create policy "documents_select_own" on public.documents
  for select using (user_id = auth.uid());

create policy "documents_insert_own" on public.documents
  for insert with check (user_id = auth.uid());

create policy "documents_update_own" on public.documents
  for update using (user_id = auth.uid());

create policy "documents_delete_own" on public.documents
  for delete using (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- document_pages (erişim, bağlı belgenin sahipliği üzerinden doğrulanır)
-- ---------------------------------------------------------------------------
alter table public.document_pages enable row level security;

create policy "document_pages_select_via_document" on public.document_pages
  for select using (
    exists (
      select 1 from public.documents d
      where d.id = document_pages.document_id and d.user_id = auth.uid()
    )
  );

-- ---------------------------------------------------------------------------
-- products
-- ---------------------------------------------------------------------------
alter table public.products enable row level security;

create policy "products_select_own" on public.products
  for select using (user_id = auth.uid());

create policy "products_insert_own" on public.products
  for insert with check (user_id = auth.uid());

create policy "products_update_own" on public.products
  for update using (user_id = auth.uid());

create policy "products_delete_own" on public.products
  for delete using (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- product_documents (ara tablo - bağlı ürünün sahipliği üzerinden doğrulanır)
-- ---------------------------------------------------------------------------
alter table public.product_documents enable row level security;

create policy "product_documents_select_via_product" on public.product_documents
  for select using (
    exists (
      select 1 from public.products p
      where p.id = product_documents.product_id and p.user_id = auth.uid()
    )
  );

create policy "product_documents_insert_via_product" on public.product_documents
  for insert with check (
    exists (
      select 1 from public.products p
      where p.id = product_documents.product_id and p.user_id = auth.uid()
    )
    and exists (
      select 1 from public.documents doc
      where doc.id = product_documents.document_id and doc.user_id = auth.uid()
    )
  );

create policy "product_documents_delete_via_product" on public.product_documents
  for delete using (
    exists (
      select 1 from public.products p
      where p.id = product_documents.product_id and p.user_id = auth.uid()
    )
  );

-- ---------------------------------------------------------------------------
-- ocr_extractions (erişim, bağlı belgenin sahipliği üzerinden doğrulanır)
-- ---------------------------------------------------------------------------
alter table public.ocr_extractions enable row level security;

create policy "ocr_extractions_select_via_document" on public.ocr_extractions
  for select using (
    exists (
      select 1 from public.documents d
      where d.id = ocr_extractions.document_id and d.user_id = auth.uid()
    )
  );

-- ---------------------------------------------------------------------------
-- reminders
-- ---------------------------------------------------------------------------
alter table public.reminders enable row level security;

create policy "reminders_select_own" on public.reminders
  for select using (user_id = auth.uid());

create policy "reminders_update_own" on public.reminders
  for update using (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- notification_preferences
-- ---------------------------------------------------------------------------
alter table public.notification_preferences enable row level security;

create policy "notification_preferences_select_own" on public.notification_preferences
  for select using (user_id = auth.uid());

create policy "notification_preferences_update_own" on public.notification_preferences
  for update using (user_id = auth.uid());

create policy "notification_preferences_insert_own" on public.notification_preferences
  for insert with check (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- device_tokens
-- ---------------------------------------------------------------------------
alter table public.device_tokens enable row level security;

create policy "device_tokens_select_own" on public.device_tokens
  for select using (user_id = auth.uid());

create policy "device_tokens_insert_own" on public.device_tokens
  for insert with check (user_id = auth.uid());

create policy "device_tokens_update_own" on public.device_tokens
  for update using (user_id = auth.uid());

create policy "device_tokens_delete_own" on public.device_tokens
  for delete using (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- service_records
-- ---------------------------------------------------------------------------
alter table public.service_records enable row level security;

create policy "service_records_select_own" on public.service_records
  for select using (user_id = auth.uid());

create policy "service_records_insert_own" on public.service_records
  for insert with check (user_id = auth.uid());

create policy "service_records_update_own" on public.service_records
  for update using (user_id = auth.uid());

create policy "service_records_delete_own" on public.service_records
  for delete using (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- audit_logs (kullanıcı kendi loglarını görebilir; admin tümünü görebilir;
-- yazma yalnızca service role ile yapılır, bu yüzden insert politikası yoktur)
-- ---------------------------------------------------------------------------
alter table public.audit_logs enable row level security;

create policy "audit_logs_select_own" on public.audit_logs
  for select using (user_id = auth.uid());

create policy "audit_logs_admin_select_all" on public.audit_logs
  for select using (public.is_admin());
