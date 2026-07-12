-- Vadesi gelen hatırlatmaları eşzamanlı cron çalışmalarında çakışmadan
-- "kilitlemek" (claim) için kullanılan fonksiyon. SKIP LOCKED sayesinde aynı
-- hatırlatma iki kez işlenmez. Yalnızca service role çağırabilir (security definer).
create or replace function public.claim_due_reminders(p_limit int default 100)
returns setof public.reminders
language plpgsql
security definer
set search_path = public
as $$
begin
  return query
    update public.reminders r
    set attempt_count = r.attempt_count + 1
    where r.id in (
      select id from public.reminders
      where status = 'pending' and scheduled_for <= timezone('utc', now())
      order by scheduled_for
      limit p_limit
      for update skip locked
    )
    returning r.*;
end;
$$;

comment on function public.claim_due_reminders(int) is 'Vadesi gelen bekleyen hatırlatmaları atomik olarak işaretler; Edge Function bu satırları işleyip status=sent/failed olarak günceller.';
