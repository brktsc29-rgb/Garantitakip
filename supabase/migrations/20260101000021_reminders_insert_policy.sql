-- Migration 0015'te reminders için yalnızca select/update politikaları
-- eklenmişti; ürün oluşturulurken hatırlatmaların kullanıcının kendi
-- client'ıyla insert edilebilmesi için eksik olan insert politikası burada
-- tamamlanıyor. Yalnızca kendi user_id'siyle VE kendi ürününe bağlı
-- hatırlatma ekleyebilir.
create policy "reminders_insert_own" on public.reminders
  for insert with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.products p
      where p.id = reminders.product_id and p.user_id = auth.uid()
    )
  );
