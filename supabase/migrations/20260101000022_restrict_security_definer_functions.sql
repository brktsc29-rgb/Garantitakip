-- GÜVENLİK DÜZELTMESİ: claim_due_reminders() ve trigger_process_reminders()
-- SECURITY DEFINER olarak tanımlandığından RLS'i bypass eder. PostgreSQL
-- varsayılan olarak fonksiyonlara PUBLIC'e EXECUTE izni verir; bu, herhangi
-- bir authenticated kullanıcının claim_due_reminders() çağırarak BAŞKA
-- kullanıcıların bekleyen hatırlatmalarını (ürün kimliği, planlanan tarih
-- dahil) görebilmesine ve attempt_count'larını artırabilmesine izin verirdi.
-- Bu fonksiyonlar yalnızca service role (cron/Edge Function) tarafından
-- çağrılmalıdır.
revoke execute on function public.claim_due_reminders(int) from public, anon, authenticated;
grant execute on function public.claim_due_reminders(int) to service_role;

revoke execute on function public.trigger_process_reminders() from public, anon, authenticated;
grant execute on function public.trigger_process_reminders() to service_role;
