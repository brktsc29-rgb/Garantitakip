create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  icon text,
  is_system boolean not null default false,
  created_at timestamptz not null default timezone('utc', now())
);

comment on table public.categories is 'Ürün kategorileri. is_system=true olanlar kullanıcı tarafından silinemez.';

insert into public.categories (name, slug, icon, is_system) values
  ('Elektronik', 'elektronik', 'smartphone', true),
  ('Beyaz Eşya', 'beyaz-esya', 'refrigerator', true),
  ('Küçük Ev Aletleri', 'kucuk-ev-aletleri', 'coffee', true),
  ('Bilgisayar', 'bilgisayar', 'laptop', true),
  ('Mobilya', 'mobilya', 'sofa', true),
  ('Giyim ve Ayakkabı', 'giyim-ayakkabi', 'shirt', true),
  ('Otomotiv', 'otomotiv', 'car', true),
  ('Saat ve Aksesuar', 'saat-aksesuar', 'watch', true),
  ('Spor ve Outdoor', 'spor-outdoor', 'dumbbell', true),
  ('Diğer', 'diger', 'package', true);
