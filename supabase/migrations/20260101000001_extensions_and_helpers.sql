-- Gerekli PostgreSQL uzantıları
create extension if not exists "pgcrypto";      -- gen_random_uuid()
create extension if not exists "pg_trgm";       -- trigram arama (marka/model/mağaza/seri no)
create extension if not exists "unaccent";      -- Türkçe karakter duyarsız arama
create extension if not exists "pg_cron";       -- zamanlanmış hatırlatma görevleri

-- Tüm tablolarda ortak kullanılan updated_at otomatik güncelleme trigger fonksiyonu
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

comment on function public.set_updated_at() is 'updated_at kolonunu her UPDATE işleminde UTC şimdiki zamana ayarlar.';
