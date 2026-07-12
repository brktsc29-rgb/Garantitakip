create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  avatar_path text,
  role text not null default 'user' check (role in ('user', 'admin')),
  timezone text not null default 'Europe/Istanbul',
  locale text not null default 'tr-TR',
  default_currency text not null default 'TRY' check (char_length(default_currency) = 3),
  default_warranty_months int not null default 24 check (default_warranty_months > 0),
  plan text not null default 'free' check (plan in ('free', 'paid')),
  monthly_ocr_quota int not null default 20 check (monthly_ocr_quota >= 0),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

comment on table public.profiles is 'auth.users tablosunu genişleten kullanıcı profili. Kayıt olduğunda otomatik oluşturulur.';
comment on column public.profiles.plan is 'Ödeme sistemi ileride eklenecek; kota mantığı bu alana göre çalışır.';

create trigger set_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Kullanıcı kaydolduğunda otomatik profil oluşturma
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
