-- Private Storage bucket. Dosyalar {user_id}/{document_id}/{original|optimized|thumbnail|source.pdf|page-N}
-- yapısında saklanır. Public URL yoktur; erişim yalnızca kısa ömürlü (10 dk)
-- signed URL ile sağlanır (bkz. apps/web server tarafı).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'warranty-documents',
  'warranty-documents',
  false,
  15728640, -- 15 MB
  array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'application/pdf']
)
on conflict (id) do nothing;

-- Kullanıcı yalnızca kendi klasörüne ({user_id}/...) yükleyebilir/okuyabilir/
-- güncelleyebilir/silebilir. Yol tahmini ile başka kullanıcının klasörüne
-- erişim, foldername[1] = auth.uid() kontrolüyle engellenir.
create policy "warranty_documents_insert_own_folder" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'warranty-documents'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "warranty_documents_select_own_folder" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'warranty-documents'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "warranty_documents_update_own_folder" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'warranty-documents'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "warranty_documents_delete_own_folder" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'warranty-documents'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
