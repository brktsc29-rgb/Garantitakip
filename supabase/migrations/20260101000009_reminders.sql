create table public.reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  reminder_type text not null,
  scheduled_for timestamptz not null,
  channel text not null check (channel in ('in_app', 'email', 'web_push', 'mobile_push')),
  status text not null default 'pending' check (status in ('pending', 'sent', 'failed', 'cancelled', 'skipped')),
  sent_at timestamptz,
  attempt_count int not null default 0 check (attempt_count >= 0),
  error_message text,
  idempotency_key text not null unique,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

comment on table public.reminders is 'Garanti bitişine göre planlanmış hatırlatmalar. idempotency_key = {product_id}:{reminder_type}:{scheduled_date}:{channel} formatındadır ve tekrar gönderimi engeller.';

create trigger set_reminders_updated_at
  before update on public.reminders
  for each row execute function public.set_updated_at();
