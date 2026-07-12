# Garanti Takip

Kullanıcıların satın aldıkları ürünlerin fişlerini, faturalarını ve garanti
belgelerini dijital olarak saklamasını; belgelerdeki bilgilerin OCR ve yapay
zekâ desteğiyle otomatik okunmasını, kullanıcı tarafından doğrulanmasını,
garanti sürelerinin hesaplanmasını ve garanti bitmeden bildirim
gönderilmesini sağlayan bir uygulama.

İlk sürüm responsive bir web uygulamasıdır (PWA destekli). Backend, API,
kimlik doğrulama, veritabanı, dosya depolama ve bildirim mimarisi; ileride
geliştirilecek React Native/Expo tabanlı iOS ve Android uygulamalarının
**aynı** Supabase projesine doğrudan entegre olabileceği şekilde kurulmuştur.

## İçindekiler

- [Mimari](#mimari)
- [Teknolojiler](#teknolojiler)
- [Kurulum](#kurulum)
- [Ortam değişkenleri](#ortam-değişkenleri)
- [Supabase kurulumu](#supabase-kurulumu)
- [Migration çalıştırma](#migration-çalıştırma)
- [Storage bucket ve RLS](#storage-bucket-ve-rls)
- [OCR sağlayıcısı kurulumu](#ocr-sağlayıcısı-kurulumu)
- [Mock OCR modu](#mock-ocr-modu)
- [Bildirim sistemi](#bildirim-sistemi)
- [Zamanlanmış görev kurulumu](#zamanlanmış-görev-kurulumu)
- [Web deployment](#web-deployment)
- [Mobil uygulama entegrasyon planı](#mobil-uygulama-entegrasyon-planı)
- [Testlerin çalıştırılması](#testlerin-çalıştırılması)
- [Yedekleme stratejisi](#yedekleme-stratejisi)
- [Güvenlik notları](#güvenlik-notları)
- [Bilinen sınırlamalar](#bilinen-sınırlamalar)

## Mimari

Proje **API-first** ve **mobile-ready** ilkesiyle, bir monorepo olarak
geliştirilmiştir:

```
apps/
  web/            Next.js web uygulaması (App Router)
  mobile/         (gelecekte) React Native/Expo uygulaması
packages/
  types/          Ortak TypeScript tipleri, enum'lar, sabitler
  validation/     Zod şemaları (entity + API girdi doğrulama)
  domain/         Saf iş mantığı: garanti hesaplama, OCR normalizasyon,
                  bildirim/idempotency, dosya doğrulama (birim testli)
  supabase/       Supabase client fabrikaları (browser/server/bearer/admin)
                  ve elle yazılmış Database tipi
  api-client/     Web VE mobil tarafından ortak kullanılacak, fetch tabanlı
                  API istemcisi (Bearer token veya cookie destekli)
  ui/             Paylaşılan sunum katmanı (örn. garanti durumu etiketleri)
supabase/
  migrations/     Sıralı SQL migration dosyaları (şema, RLS, fonksiyonlar)
  tests/          Migration'ları gerçek bir PostgreSQL'e karşı doğrulayan
                  çalıştırılabilir SQL integration testleri
  functions/      Supabase Edge Functions (bildirim gönderimi)
```

Katman ayrımı:

```
Web UI  ──┐
Mobile UI ─┼──▶  packages/api-client  ──▶  apps/web/src/app/api/*  ──▶  packages/domain
          │                                       │
          └───────────────────────────────────────┴──▶ Supabase (Auth, Postgres, Storage)
```

- **Frontend hiçbir zaman service role key'e erişmez.** Yalnızca
  `NEXT_PUBLIC_SUPABASE_ANON_KEY` istemciye gider; tüm veri erişimi Row Level
  Security ile korunur.
- **İş mantığı UI bileşenlerinde yaşamaz.** Garanti hesaplama
  (`packages/domain/src/warranty.ts`), OCR alan normalizasyonu, hatırlatma
  zamanlama mantığı ve dosya doğrulama; hem API route handler'ları hem de
  (ileride) mobil uygulama tarafından çağrılabilecek şekilde saf
  fonksiyonlar olarak yazılmıştır.
- **API sözleşmesi tek kaynaktan yönetilir.** `packages/types/src/api.ts`
  standart yanıt zarfını (`{ data, error }`) ve hata kodlarını tanımlar;
  `packages/api-client` bunu tüketir. Next.js sayfaları performans için bazı
  uçları HTTP round-trip yapmadan doğrudan aynı servis fonksiyonlarını
  (`src/server/services/*`) çağırır — iş mantığı yine tek yerde kalır.

## Teknolojiler

**Web:** Next.js (App Router) · TypeScript (strict) · Tailwind CSS ·
React Hook Form + Zod · TanStack Query · PWA

**Backend/veri:** Supabase Auth · PostgreSQL (Row Level Security) ·
Supabase Storage · Supabase Edge Functions · pg_cron · pg_trgm/unaccent
(Türkçe arama)

**Belge işleme:** sharp (görsel optimizasyon) · değiştirilebilir `OcrProvider`
arayüzü (mock, Google Vision; Azure Document Intelligence/AWS Textract için
hazır yapı)

## Kurulum

Gereksinimler: Node.js 20+, pnpm 10+, bir Supabase projesi (veya Supabase
CLI ile yerel bir örnek).

```bash
pnpm install
cp .env.example apps/web/.env.local   # değerleri doldurun
pnpm dev                              # apps/web'i http://localhost:3000'de başlatır
```

## Ortam değişkenleri

`.env.example` dosyasına bakınız. Özet:

| Değişken                        | Açıklama                                                             |
| -------------------------------- | --------------------------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`        | Supabase proje URL'i (istemciye gönderilir)                          |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY`   | Supabase anon key (istemciye gönderilir, RLS ile güvenlidir)          |
| `SUPABASE_SERVICE_ROLE_KEY`       | **Yalnızca sunucu.** RLS'i bypass eder, asla client'a gönderilmez.    |
| `OCR_PROVIDER`                    | `mock` \| `google_vision` \| `azure_document_intelligence` \| `aws_textract` |
| `OCR_API_KEY`                     | Seçilen OCR sağlayıcısının API anahtarı                              |
| `EMAIL_PROVIDER_API_KEY`          | E-posta bildirim sağlayıcısının API anahtarı                         |
| `APP_URL`                         | Uygulamanın yayınlandığı tam URL (e-posta/deep link'ler için)         |

## Supabase kurulumu

1. [supabase.com](https://supabase.com) üzerinde bir proje oluşturun (veya
   yerelde [Supabase CLI](https://supabase.com/docs/guides/cli) ile
   `supabase start` çalıştırın).
2. Proje ayarlarından `URL`, `anon key` ve `service_role key` değerlerini
   alıp `apps/web/.env.local` dosyasına yazın.
3. Auth ayarlarında e-posta doğrulamasını açın/kapatın (bkz.
   `supabase/config.toml`), isteğe bağlı olarak Google OAuth sağlayıcısını
   etkinleştirin.

## Migration çalıştırma

Şema, `supabase/migrations/` altında sıralı SQL dosyalarıyla yönetilir.

**Supabase CLI ile (önerilen):**

```bash
supabase link --project-ref <project-ref>
supabase db push
```

**Doğrudan psql ile:**

```bash
for f in supabase/migrations/*.sql; do
  psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f "$f"
done
```

Migration'lar şunları içerir: tüm tablolar (bkz. spec §14), foreign
key/check constraint'ler, trigram/FTS arama indeksleri, tüm tablolarda RLS
politikaları, private storage bucket + storage RLS politikaları,
`get_dashboard_summary()`/`get_admin_stats()` veritabanı fonksiyonları ve
`pg_cron` tabanlı hatırlatma zamanlayıcısı.

Migration'ları gerçek bir PostgreSQL'e karşı otomatik doğrulamak için bkz.
[Testlerin çalıştırılması](#testlerin-çalıştırılması).

## Storage bucket ve RLS

`warranty-documents` adlı **private** bucket migration'larla otomatik
oluşturulur (bkz. `20260101000016_storage.sql`). Dosya yapısı:

```
{user_id}/{document_id}/original.webp
{user_id}/{document_id}/optimized.webp
{user_id}/{document_id}/thumbnail.webp
{user_id}/{document_id}/source.pdf
{user_id}/{document_id}/page-{n}.webp
```

Storage RLS politikaları, `(storage.foldername(name))[1] = auth.uid()`
kontrolüyle kullanıcının yalnızca kendi klasörüne erişebilmesini sağlar.
Görüntüleme her zaman ~10 dakika geçerli **signed URL** ile yapılır; public
URL hiçbir zaman veritabanında saklanmaz.

## OCR sağlayıcısı kurulumu

OCR sağlayıcıları `packages/types/src/ocr.ts` içindeki `OcrProvider`
arayüzünü implemente eder:

```ts
interface OcrProvider {
  readonly name: string;
  analyzeDocument(input: OcrInput): Promise<OcrResult>;
}
```

Sağlayıcılar `apps/web/src/server/services/ocr/` altında yaşar:

- `mock-provider.ts` — gerçek API anahtarı gerektirmez (bkz. aşağıda).
- `google-vision-provider.ts` — Google Cloud Vision `DOCUMENT_TEXT_DETECTION`
  ile çalışan, gerçek bir implementasyon (kural tabanlı alan çıkarımıyla).
- Azure Document Intelligence / AWS Textract için `factory.ts` içinde bir
  `case` eklemeniz yeterlidir; domain katmanı sağlayıcıdan habersizdir.

`OCR_PROVIDER` ortam değişkeniyle seçilir. Sağlayıcıya özel kod asla
frontend bileşenlerine veya `packages/domain`'e sızmaz.

## Mock OCR modu

`OCR_PROVIDER=mock` (varsayılan), gerçek bir OCR API anahtarı olmadan uçtan
uca geliştirmeyi mümkün kılar. `MockOcrProvider`, yüklenen belgenin
`documentId`'sinden türetilen deterministik bir tohumla önceden tanımlı
örnek fiş/fatura sonuçlarından birini döner (tek ürünlü, çok ürünlü ve
düşük-güvenli/bulanık senaryolar dahil). **Üretimde varsayılan olarak mock
kullanılmamalıdır** — `OCR_PROVIDER` değişkenini gerçek bir sağlayıcıya
ayarlayın.

## Bildirim sistemi

Kanallar: `in_app`, `email`, `web_push`, `mobile_push` (ilk sürümde
`in_app` ve `email` aktif çalışır; `web_push`/`mobile_push` altyapısı
`device_tokens` tablosuyla hazırdır).

Akış:

1. Ürün oluşturulduğunda/garanti tarihi değiştiğinde,
   `generateRemindersForProduct` (bkz. `src/server/services/reminder-service.ts`)
   kullanıcının `reminder_days` tercihine göre `reminders` tablosuna satırlar
   ekler. Her satırın `idempotency_key`'i
   `{product_id}:{reminder_type}:{scheduled_date}:{channel}` formatındadır ve
   `unique` constraint sayesinde aynı hatırlatma iki kez oluşturulamaz.
2. `supabase/functions/process-reminders` Edge Function'ı, vadesi gelen
   hatırlatmaları `claim_due_reminders()` SQL fonksiyonuyla (SKIP LOCKED,
   yalnızca service_role çağırabilir) atomik olarak claim eder, kullanıcının
   bildirim tercihlerini (kanal açık mı, sessiz saatler) kontrol eder, ilgili
   kanaldan gönderir ve `status`/`sent_at`/`error_message` alanlarını
   günceller.
3. `pg_cron`, bu Edge Function'ı periyodik tetikler (bkz. aşağıda).

## Zamanlanmış görev kurulumu

`pg_cron` + `pg_net` (Supabase'de hazır gelir) kullanılır. Proje URL'i ve
service role anahtarı **migration dosyasına yazılmaz**; Postgres
ayarlarından okunur:

```sql
alter database postgres set app.settings.edge_function_base_url =
  'https://<project-ref>.functions.supabase.co';
alter database postgres set app.settings.service_role_key = '<service-role-key>';
```

Bu ayarlar tanımlı değilse `trigger_process_reminders()` sessizce çıkar
(migration'ı veya kurulumu bloklamaz). Edge Function'ı deploy etmek için:

```bash
supabase functions deploy process-reminders
```

## Web deployment

Uygulama, sunucu tarafı özellikleri (API route'lar, `sharp` ile görsel
işleme) nedeniyle Node.js runtime destekleyen bir platforma (Vercel,
Railway, kendi Node sunucunuz vb.) deploy edilmelidir.

```bash
pnpm build
pnpm --filter @garantitakip/web start
```

Vercel'de: proje kökünü `apps/web` olarak ayarlayın, ortam değişkenlerini
tanımlayın. `sharp` yerel binary gerektirdiğinden Vercel'in resmi Next.js
build ortamı (otomatik) kullanılmalıdır.

## Mobil uygulama entegrasyon planı

İlk sürümde `apps/mobile` geliştirilmemiştir, ancak mimari buna hazırdır:

- **Aynı Supabase projesi, aynı kullanıcı hesapları, aynı veritabanı, aynı
  Storage.** Mobil uygulama yalnızca farklı bir istemcidir.
- **Kimlik doğrulama:** API route'ları hem cookie tabanlı web oturumunu hem
  de `Authorization: Bearer <access_token>` başlığını kabul eder (bkz.
  `src/lib/api/auth-context.ts` → `resolveApiAuthContext`). Mobil uygulama,
  Supabase'in kendi Auth SDK'sıyla (Expo için `@supabase/supabase-js` +
  `AsyncStorage`) oturum açıp aldığı access token'ı bu başlıkla gönderir.
- **API sözleşmesi:** `packages/api-client`, mobilde de doğrudan
  kullanılabilecek şekilde tasarlanmıştır:
  ```ts
  const client = createGarantiTakipApiClient({
    baseUrl: "https://garantitakip.app",
    getAuthToken: async () => (await supabase.auth.getSession()).data.session?.access_token ?? null,
  });
  ```
- **Dosya yükleme:** Aynı `upload-session` → `uploadToSignedUrl` akışı
  React Native'de de çalışır (Supabase Storage SDK platformdan bağımsızdır).
- **Bildirimler:** `device_tokens` tablosu `platform`/`push_provider`
  alanlarıyla `ios`/`android`/`expo` değerlerini destekler; Edge Function,
  reminders'ı Expo Push Notification servisine göndermek üzere
  genişletilebilir.
- **Deep link:** Web bağlantısı `/urunler/{product_id}`; mobil için
  `warrantyapp://products/{product_id}` şeması veri modeliyle uyumludur
  (aynı `product_id`).

## Testlerin çalıştırılması

**Birim testleri (domain iş mantığı + web yardımcı fonksiyonları):**

```bash
pnpm --filter @garantitakip/domain test   # garanti hesaplama, ay sonu tarihleri,
                                            # OCR normalizasyonu, idempotency vb.
pnpm --filter @garantitakip/web test      # pagination, OCR alan çıkarımı, mock provider
```

**Integration testleri (RLS, trigger, storage policy, SQL fonksiyonları)
— gerçek bir PostgreSQL'e karşı çalışır, Docker/Supabase CLI gerekmez:**

```bash
PSQL_CMD="psql" bash supabase/tests/run.sh
```

Bu script bir test veritabanı oluşturur, migration'ları uygular ve şunları
doğrular: kullanıcı yalnızca kendi ürününü görebiliyor, başka kullanıcının
ürününe/belgesine erişilemiyor, storage klasör izolasyonu çalışıyor,
`claim_due_reminders()`/`get_admin_stats()` yalnızca yetkili rol tarafından
çağrılabiliyor, ürün silindiğinde bekleyen hatırlatmalar iptal ediliyor.

**E2E testleri (Playwright)** — çalışan bir uygulama ve gerçek/yerel bir
Supabase projesi gerektirir:

```bash
pnpm --filter @garantitakip/web exec playwright install chromium
E2E_TEST_EMAIL=... E2E_TEST_PASSWORD=... pnpm --filter @garantitakip/web test:e2e
```

## Yedekleme stratejisi

| Bileşen              | Strateji                                                                                   |
| --------------------- | -------------------------------------------------------------------------------------------- |
| PostgreSQL            | Supabase'in günlük otomatik yedekleri (Point-in-Time Recovery destekli plan önerilir).       |
| Supabase Storage      | **Veritabanı yedeklerine otomatik dahil değildir.** Periyodik olarak harici bir hedefe (Amazon S3 veya Cloudflare R2) `rclone`/`aws s3 sync` benzeri bir araçla senkronize edilmesi önerilir. |
| Dosya bütünlüğü       | `documents.file_hash` (SHA-256) yedekten geri yükleme sonrası dosya bütünlüğünü doğrulamak için kullanılabilir. |
| Silinen belge kurtarma | Ürünler soft-delete (`deleted_at`) ile işaretlenir; kalıcı silme yalnızca hesap silme akışında gerçekleşir. Storage'da silinen dosyalar için sağlayıcının "bucket versioning" özelliği (R2/S3) önerilir. |

Bu strateji ilk geliştirme aşamasında tam otomatik kurulmamıştır; yukarıdaki
adımlar üretime geçmeden önce bir cron/CI görevi olarak uygulanmalıdır.

## Güvenlik notları

- Service role key yalnızca sunucu tarafı kodda (`SUPABASE_SERVICE_ROLE_KEY`,
  `NEXT_PUBLIC_` öneki yok) kullanılır; `createSupabaseAdminClient()`
  tarayıcıda çağrılırsa hata fırlatır.
- Tüm kullanıcı verisi içeren tablolarda RLS etkindir; migration'lar bunu
  açıkça tanımlar (bkz. `20260101000015_row_level_security.sql`).
- `SECURITY DEFINER` fonksiyonlar (`claim_due_reminders`,
  `trigger_process_reminders`) yalnızca `service_role`'e `EXECUTE` izni
  verir (bkz. `20260101000022_restrict_security_definer_functions.sql`) —
  aksi halde herhangi bir kullanıcı bu fonksiyonları çağırarak RLS'i bypass
  edip başka kullanıcıların verisine erişebilirdi. Bu, otomatik testlerle
  doğrulanmıştır.
- Admin, kullanıcıların belge görsellerini doğrudan görüntüleyemez; yalnızca
  toplu istatistiklere (`get_admin_stats()`) erişebilir. Her admin erişimi
  `audit_logs` tablosuna yazılır.
- Belge görüntüleme her zaman ~10 dakika geçerli signed URL ile yapılır;
  hiçbir zaman public/kalıcı URL kullanılmaz.
- Service worker `/api/*` isteklerini ve Storage'dan gelen belge
  görsellerini asla cache'lemez (bkz. `apps/web/public/sw.js`).
- Hassas OCR ham metni sunucu loglarına açık biçimde yazılmaz.

## Bilinen sınırlamalar

MVP kapsamında bilinçli olarak ertelenen/basitleştirilen noktalar:

- **PDF sayfa render/rasterizasyonu** uygulanmamıştır; PDF belgeler
  optimize edilmeden (thumbnail'sız) saklanır ve OCR, mock modda çalışır.
  Üretimde bir PDF→görsel render adımı (örn. `pdf-lib`/`pdfium`) eklenmesi
  önerilir.
- **Perspektif düzeltme ve kenar tespiti** uygulanmamıştır; yalnızca
  karanlık/bulanık görsel uyarıları (piksel istatistikleriyle) üretilir.
- **Web push / mobil push gönderimi** altyapısı (`device_tokens`, kanal
  alanları) hazırdır ancak gerçek bir push sağlayıcı (Web Push/APNs/FCM/
  Expo) entegrasyonu bu sürümde yapılmamıştır; yalnızca `in_app` ve `email`
  kanalları gerçekten gönderim yapar.
- **Servis kayıtları (`service_records`)** için veritabanı şeması ve RLS
  hazırdır ancak web arayüzünde henüz bir CRUD ekranı yoktur.
- Sentry gibi bir hata izleme servisi entegre edilmemiştir; `src/app/error.tsx`
  ve merkezi `console.error` çağrıları, böyle bir servisin kolayca
  eklenebileceği noktalardır.
