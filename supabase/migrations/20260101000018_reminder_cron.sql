-- Hatırlatma gönderim görevini periyodik olarak tetikleyen pg_cron işi.
-- Gerçek gönderim mantığı supabase/functions/process-reminders Edge
-- Function'ında bulunur (bkz. README "Zamanlanmış görev kurulumu").
-- Bu fonksiyon, Edge Function URL'ini ve service role anahtarını Postgres
-- ayarlarından okur; bunlar `supabase secrets set` veya proje panelinden
-- Database > Settings altında aşağıdaki gibi tanımlanmalıdır:
--   alter database postgres set app.settings.edge_function_base_url = 'https://<project-ref>.functions.supabase.co';
--   alter database postgres set app.settings.service_role_key = '<service-role-key>';
-- Bu değerler tanımlı değilse fonksiyon sessizce çıkar (hata fırlatmaz),
-- böylece migration'ın kendisi proje kurulumunu bloklamaz.
create extension if not exists "pg_net";

create or replace function public.trigger_process_reminders()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_base_url text;
  v_service_key text;
begin
  begin
    v_base_url := current_setting('app.settings.edge_function_base_url');
    v_service_key := current_setting('app.settings.service_role_key');
  exception when others then
    -- Ayarlar henüz tanımlanmadıysa görevi sessizce atla.
    return;
  end;

  if v_base_url is null or v_service_key is null then
    return;
  end if;

  perform net.http_post(
    url := v_base_url || '/process-reminders',
    headers := jsonb_build_object(
      'Authorization', 'Bearer ' || v_service_key,
      'Content-Type', 'application/json'
    ),
    body := '{}'::jsonb
  );
end;
$$;

comment on function public.trigger_process_reminders() is 'Her çalıştığında process-reminders Edge Function''unu tetikler. Gerçek gönderim, idempotency ve tekrar deneme mantığı Edge Function içindedir.';

select cron.schedule(
  'process-reminders-every-15-min',
  '*/15 * * * *',
  $$ select public.trigger_process_reminders(); $$
);
