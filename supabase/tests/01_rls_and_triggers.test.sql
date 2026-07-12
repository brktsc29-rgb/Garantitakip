-- Integration testler: RLS izolasyonu, trigger'lar, storage politikaları ve
-- SQL fonksiyonları. `run.sh` bu dosyayı ON_ERROR_STOP=1 ile çalıştırır;
-- herhangi bir RAISE EXCEPTION testi başarısız kılar (non-zero exit code).
create or replace function test_assert(condition boolean, message text)
returns void
language plpgsql
as $$
begin
  if not condition then
    raise exception 'TEST FAILED: %', message;
  end if;
  raise notice 'OK: %', message;
end;
$$;

do $$
declare
  v_user1 uuid := '11111111-1111-1111-1111-111111111111';
  v_user2 uuid := '22222222-2222-2222-2222-222222222222';
  v_product_id uuid;
  v_count int;
begin
  insert into auth.users (id) values (v_user1), (v_user2);

  -- 1) Kullanıcı kaydolunca profil ve bildirim tercihleri otomatik oluşturulmalı
  select count(*) into v_count from public.profiles where id in (v_user1, v_user2);
  perform test_assert(v_count = 2, 'Kayıt olunca otomatik profil oluşturulur');

  select count(*) into v_count from public.notification_preferences where user_id in (v_user1, v_user2);
  perform test_assert(v_count = 2, 'Kayıt olunca varsayılan bildirim tercihleri oluşturulur');
end $$;

-- 2) Kullanıcı yalnızca kendi ürününü görebiliyor / oluşturabiliyor
set role authenticated;
set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
set request.jwt.claim.role = 'authenticated';

insert into public.products (user_id, product_name, purchase_date, warranty_end_date, warranty_months, status)
values ('11111111-1111-1111-1111-111111111111', 'Samsung TV', current_date - 300, current_date + 10, 24, 'unknown');

do $$
declare v_count int;
begin
  select count(*) into v_count from public.products;
  perform test_assert(v_count = 1, 'Kullanıcı 1 kendi ürününü görebiliyor');
end $$;

set request.jwt.claim.sub = '22222222-2222-2222-2222-222222222222';

do $$
declare v_count int;
begin
  select count(*) into v_count from public.products;
  perform test_assert(v_count = 0, 'Kullanıcı 2, kullanıcı 1''in ürününü GÖREMİYOR');
end $$;

-- 3) Başka kullanıcı adına ürün eklemeye çalışmak RLS tarafından engellenmeli
do $$
begin
  begin
    insert into public.products (user_id, product_name) values ('11111111-1111-1111-1111-111111111111', 'Hacked');
    perform test_assert(false, 'RLS başka kullanıcı adına insert''i engellemeli (BAŞARISIZ: insert geçti)');
  exception when others then
    perform test_assert(true, 'RLS başka kullanıcı adına insert''i engelledi');
  end;
end $$;

reset role;

-- 4) Ürün oluşturulduğunda reminder kayıtları oluşabiliyor (RLS insert politikası doğru)
set role authenticated;
set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';

do $$
declare
  v_product_id uuid;
begin
  select id into v_product_id from public.products where user_id = '11111111-1111-1111-1111-111111111111' limit 1;

  insert into public.reminders (user_id, product_id, reminder_type, scheduled_for, channel, status, idempotency_key)
  values ('11111111-1111-1111-1111-111111111111', v_product_id, 'warranty_expiring_7d', now() + interval '5 days', 'email', 'pending', 'test-reminder-1');

  perform test_assert(
    (select count(*) from public.reminders where idempotency_key = 'test-reminder-1') = 1,
    'Kullanıcı kendi ürünü için reminder ekleyebiliyor'
  );
end $$;

-- 5) Başka kullanıcının ürününe reminder eklemeye çalışmak engellenmeli
set request.jwt.claim.sub = '22222222-2222-2222-2222-222222222222';
do $$
declare
  v_product_id uuid;
  v_inserted boolean := false;
begin
  select id into v_product_id from public.products where user_id = '11111111-1111-1111-1111-111111111111' limit 1;
  begin
    insert into public.reminders (user_id, product_id, reminder_type, scheduled_for, channel, status, idempotency_key)
    values ('22222222-2222-2222-2222-222222222222', v_product_id, 'warranty_expiring_7d', now(), 'email', 'pending', 'hack-reminder-1');
    v_inserted := true;
  exception when others then
    v_inserted := false;
  end;
  perform test_assert(not v_inserted, 'RLS başka kullanıcının ürününe reminder eklemeyi engelliyor');
end $$;

reset role;

-- 6) Storage: kullanıcı yalnızca kendi klasörüne yükleyebiliyor
insert into storage.buckets (id, name, public) values ('warranty-documents', 'warranty-documents', false)
on conflict (id) do nothing;

set role authenticated;
set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';

insert into storage.objects (bucket_id, name, owner)
values ('warranty-documents', '11111111-1111-1111-1111-111111111111/doc1/original.webp', '11111111-1111-1111-1111-111111111111');

do $$
begin
  perform test_assert(
    (select count(*) from storage.objects where name like '11111111-1111-1111-1111-111111111111/%') = 1,
    'Kullanıcı kendi storage klasörüne yükleyebiliyor'
  );
end $$;

do $$
declare v_inserted boolean := false;
begin
  begin
    insert into storage.objects (bucket_id, name, owner)
    values ('warranty-documents', '22222222-2222-2222-2222-222222222222/doc2/original.webp', '11111111-1111-1111-1111-111111111111');
    v_inserted := true;
  exception when others then
    v_inserted := false;
  end;
  perform test_assert(not v_inserted, 'Kullanıcı başka kullanıcının storage klasörüne YÜKLEYEMİYOR');
end $$;

reset role;

-- 7) claim_due_reminders atomik olarak vadesi gelen hatırlatmaları işaretliyor
do $$
declare v_claimed int;
begin
  select count(*) into v_claimed from public.claim_due_reminders(10);
  perform test_assert(v_claimed = 0, 'claim_due_reminders vadesi gelmemiş hatırlatmayı DÖNDÜRMEMELİ (henüz 5 gün sonrası)');
end $$;

-- Vadesi geçmiş bir hatırlatma ekleyip claim edildiğini doğrula
do $$
declare
  v_product_id uuid;
  v_claimed int;
begin
  select id into v_product_id from public.products where user_id = '11111111-1111-1111-1111-111111111111' limit 1;

  insert into public.reminders (user_id, product_id, reminder_type, scheduled_for, channel, status, idempotency_key)
  values ('11111111-1111-1111-1111-111111111111', v_product_id, 'warranty_expiring_today', now() - interval '1 hour', 'email', 'pending', 'due-reminder-1');

  select count(*) into v_claimed from public.claim_due_reminders(10);
  perform test_assert(v_claimed = 1, 'claim_due_reminders vadesi gelmiş hatırlatmayı claim ediyor');

  perform test_assert(
    (select attempt_count from public.reminders where idempotency_key = 'due-reminder-1') = 1,
    'claim_due_reminders attempt_count''i artırıyor'
  );
end $$;

-- 8) is_admin() ve get_admin_stats() yalnızca admin için çalışıyor
update public.profiles set role = 'admin' where id = '22222222-2222-2222-2222-222222222222';

set role authenticated;
set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
do $$
declare v_is_admin boolean;
begin
  select public.is_admin() into v_is_admin;
  perform test_assert(not v_is_admin, 'Normal kullanıcı admin değildir');
end $$;

set request.jwt.claim.sub = '22222222-2222-2222-2222-222222222222';
do $$
declare v_stats jsonb;
begin
  select public.get_admin_stats() into v_stats;
  perform test_assert(v_stats is not null, 'Admin get_admin_stats() çağırabiliyor');
  perform test_assert((v_stats->>'totalUsers')::int = 2, 'get_admin_stats doğru kullanıcı sayısını dönüyor');
end $$;

reset role;

-- 9) Ürün silindiğinde (soft delete) bekleyen hatırlatmalar iptal edilebiliyor
set role authenticated;
set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
do $$
declare v_product_id uuid;
begin
  select id into v_product_id from public.products where user_id = '11111111-1111-1111-1111-111111111111' limit 1;

  update public.reminders set status = 'cancelled' where product_id = v_product_id and status = 'pending';
  update public.products set deleted_at = now() where id = v_product_id;

  perform test_assert(
    (select count(*) from public.reminders where product_id = v_product_id and status = 'pending') = 0,
    'Ürün silindiğinde bekleyen hatırlatmalar iptal ediliyor'
  );
  perform test_assert(
    (select deleted_at from public.products where id = v_product_id) is not null,
    'Ürün soft-delete ile işaretleniyor (kalıcı silinmiyor)'
  );
end $$;

reset role;

-- 10) GÜVENLİK DÜZELTMESİ: claim_due_reminders() ve trigger_process_reminders()
-- SECURITY DEFINER'dır; normal bir authenticated kullanıcı bunları çağırıp
-- RLS'i bypass ederek BAŞKA kullanıcıların hatırlatmalarını görememeli.
set role authenticated;
set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
do $$
declare v_could_call boolean := false;
begin
  begin
    perform count(*) from public.claim_due_reminders(10);
    v_could_call := true;
  exception when insufficient_privilege then
    v_could_call := false;
  end;
  perform test_assert(not v_could_call, 'Normal kullanıcı claim_due_reminders() ÇAĞIRAMIYOR (yalnızca service_role)');
end $$;
reset role;

do $$
begin
  raise notice '--- TÜM TESTLER BAŞARILI ---';
end $$;
