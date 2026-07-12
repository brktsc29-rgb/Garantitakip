create table public.notification_preferences (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  email_enabled boolean not null default true,
  web_push_enabled boolean not null default false,
  mobile_push_enabled boolean not null default false,
  reminder_days int[] not null default '{30,7,1,0}',
  timezone text not null default 'Europe/Istanbul',
  quiet_hours_start time,
  quiet_hours_end time,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

comment on table public.notification_preferences is 'Kullanıcı başına bildirim tercihleri. reminder_days varsayılan olarak [30, 7, 1, 0] gün önce bildirir.';

create trigger set_notification_preferences_updated_at
  before update on public.notification_preferences
  for each row execute function public.set_updated_at();

-- Kullanıcı kaydolduğunda varsayılan bildirim tercihlerini de oluştur.
create or replace function public.handle_new_user_notification_preferences()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.notification_preferences (user_id) values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created_notification_preferences
  after insert on auth.users
  for each row execute function public.handle_new_user_notification_preferences();
