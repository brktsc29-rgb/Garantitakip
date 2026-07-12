-- Dashboard ve admin istatistikleri için tek sorguluk (N+1'siz) veritabanı
-- fonksiyonları. get_dashboard_summary SECURITY INVOKER'dır; RLS normal
-- şekilde uygulanır ve yalnızca auth.uid()'in kendi verisini döner.
create or replace function public.get_dashboard_summary()
returns jsonb
language plpgsql
stable
as $$
declare
  v_user_id uuid := auth.uid();
  v_today date := (timezone('utc', now()))::date;
  result jsonb;
begin
  select jsonb_build_object(
    'totalProducts', (
      select count(*) from public.products
      where user_id = v_user_id and deleted_at is null
    ),
    'activeWarranties', (
      select count(*) from public.products
      where user_id = v_user_id and deleted_at is null
        and status not in ('returned', 'sold', 'in_service', 'lost', 'archived')
        and (
          status = 'lifetime'
          or (warranty_end_date is not null and warranty_end_date - v_today > 30)
        )
    ),
    'expiringWithin30Days', (
      select count(*) from public.products
      where user_id = v_user_id and deleted_at is null
        and status not in ('returned', 'sold', 'in_service', 'lost', 'archived', 'lifetime')
        and warranty_end_date is not null
        and warranty_end_date - v_today between 0 and 30
    ),
    'expiredWarranties', (
      select count(*) from public.products
      where user_id = v_user_id and deleted_at is null
        and status not in ('returned', 'sold', 'in_service', 'lost', 'archived', 'lifetime')
        and warranty_end_date is not null
        and warranty_end_date < v_today
    ),
    'pendingReviewDocuments', (
      select count(*) from public.documents
      where user_id = v_user_id and ocr_status in ('needs_review', 'manual_entry_required')
    ),
    'recentProducts', (
      select coalesce(jsonb_agg(row_to_json(rp)), '[]'::jsonb) from (
        select p.id, p.product_name, p.brand, p.model, p.category_id, p.purchase_date,
               p.warranty_end_date, p.status,
               (
                 select d.thumbnail_storage_path from public.product_documents pd
                 join public.documents d on d.id = pd.document_id
                 where pd.product_id = p.id
                 order by pd.created_at asc
                 limit 1
               ) as thumbnail_storage_path
        from public.products p
        where p.user_id = v_user_id and p.deleted_at is null
        order by p.created_at desc
        limit 5
      ) rp
    ),
    'expiringSoonProducts', (
      select coalesce(jsonb_agg(row_to_json(ep)), '[]'::jsonb) from (
        select p.id, p.product_name, p.brand, p.model, p.category_id, p.purchase_date,
               p.warranty_end_date, p.status,
               (
                 select d.thumbnail_storage_path from public.product_documents pd
                 join public.documents d on d.id = pd.document_id
                 where pd.product_id = p.id
                 order by pd.created_at asc
                 limit 1
               ) as thumbnail_storage_path
        from public.products p
        where p.user_id = v_user_id and p.deleted_at is null
          and p.status not in ('returned', 'sold', 'in_service', 'lost', 'archived', 'lifetime')
          and p.warranty_end_date is not null
          and p.warranty_end_date >= v_today
        order by p.warranty_end_date asc
        limit 5
      ) ep
    )
  ) into result;

  return result;
end;
$$;

comment on function public.get_dashboard_summary() is 'Ana sayfa özet kartları için tek sorguda hesaplanan istatistikler. computed status mantığı domain katmanıyla senkron tutulmalıdır.';

-- Admin paneli istatistikleri. Yalnızca role=admin olan kullanıcılar
-- çağırabilir; RLS'i security definer ile bypass eder (tüm kullanıcıların
-- toplam sayılarını görmesi gerekir, tek tek belge içeriğine erişmez).
create or replace function public.get_admin_stats()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  result jsonb;
begin
  if not public.is_admin() then
    raise exception 'Bu işlem için yetkiniz yok.' using errcode = '42501';
  end if;

  select jsonb_build_object(
    'totalUsers', (select count(*) from public.profiles),
    'totalProducts', (select count(*) from public.products where deleted_at is null),
    'totalDocuments', (select count(*) from public.documents),
    'ocrSuccessCount', (select count(*) from public.documents where ocr_status = 'confirmed'),
    'ocrFailureCount', (select count(*) from public.documents where ocr_status in ('failed', 'manual_entry_required')),
    'storageUsageBytes', (select coalesce(sum(file_size), 0) from public.documents),
    'newSignupsToday', (
      select count(*) from public.profiles where created_at::date = (timezone('utc', now()))::date
    ),
    'newSignupsThisMonth', (
      select count(*) from public.profiles
      where date_trunc('month', created_at) = date_trunc('month', timezone('utc', now()))
    ),
    'notificationSuccessRate', (
      select case when count(*) = 0 then 1
        else round(count(*) filter (where status = 'sent')::numeric / count(*), 4)
      end
      from public.reminders where status in ('sent', 'failed')
    ),
    'recentErrorCount', (
      select count(*) from public.documents
      where ocr_status = 'failed' and updated_at > timezone('utc', now()) - interval '7 days'
    )
  ) into result;

  return result;
end;
$$;

comment on function public.get_admin_stats() is 'Admin paneli istatistikleri. Çağıran kullanıcı role=admin değilse hata fırlatır.';
