create table public.device_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  device_id text not null,
  platform text not null check (platform in ('ios', 'android', 'web')),
  push_provider text not null check (push_provider in ('expo', 'fcm', 'apns', 'web_push')),
  push_token text not null,
  app_version text,
  is_active boolean not null default true,
  last_seen_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),

  unique (user_id, device_id)
);

comment on table public.device_tokens is 'Web push ve gelecekteki mobil push (Expo/FCM/APNs) tokenlarını platformdan bağımsız saklar. Bir kullanıcı birden fazla cihaza sahip olabilir.';

create trigger set_device_tokens_updated_at
  before update on public.device_tokens
  for each row execute function public.set_updated_at();
