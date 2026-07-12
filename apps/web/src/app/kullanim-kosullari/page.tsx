export default function KullanimKosullariPage() {
  return (
    <div className="container max-w-3xl py-12">
      <h1 className="text-3xl font-bold">Kullanım Koşulları</h1>
      <div className="prose prose-neutral mt-6 max-w-none text-foreground">
        <h2 className="mt-6 text-xl font-semibold">Hizmetin Kapsamı</h2>
        <p className="mt-2 text-muted-foreground">
          Garanti Takip, satın aldığınız ürünlerin garanti sürelerini takip etmenize yardımcı olan bir araçtır. OCR
          ile çıkarılan bilgiler otomatik öneridir; nihai doğruluğundan kullanıcı sorumludur.
        </p>
        <h2 className="mt-6 text-xl font-semibold">Kullanıcı Sorumlulukları</h2>
        <p className="mt-2 text-muted-foreground">
          Hesabınızın güvenliğinden, yüklediğiniz belgelerin doğruluğundan ve üçüncü kişilere ait belge
          yüklememekten siz sorumlusunuz.
        </p>
        <h2 className="mt-6 text-xl font-semibold">Sorumluluk Reddi</h2>
        <p className="mt-2 text-muted-foreground">
          Garanti bildirimleri bilgilendirme amaçlıdır; resmi garanti belgesi veya yasal garanti hakkı yerine
          geçmez.
        </p>
      </div>
    </div>
  );
}
