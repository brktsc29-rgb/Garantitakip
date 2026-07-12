export default function GizlilikPolitikasiPage() {
  return (
    <div className="container max-w-3xl py-12">
      <h1 className="text-3xl font-bold">Gizlilik Politikası</h1>
      <div className="prose prose-neutral mt-6 max-w-none text-foreground">
        <h2 className="mt-6 text-xl font-semibold">Topladığımız Veriler</h2>
        <p className="mt-2 text-muted-foreground">
          Garanti Takip; hesap bilgilerinizi (ad soyad, e-posta), yüklediğiniz fiş/fatura/garanti belgelerini ve bu
          belgelerden OCR ile çıkarılan ürün ve satın alma bilgilerini saklar.
        </p>
        <h2 className="mt-6 text-xl font-semibold">Belgelerin Kullanım Amacı</h2>
        <p className="mt-2 text-muted-foreground">
          Yüklediğiniz belgeler yalnızca OCR ile bilgi çıkarımı ve garanti takibi amacıyla işlenir; belgeleriniz
          reklam, profil oluşturma veya üçüncü taraflarla paylaşım amacıyla kullanılmaz.
        </p>
        <h2 className="mt-6 text-xl font-semibold">OCR Sağlayıcısı</h2>
        <p className="mt-2 text-muted-foreground">
          Belge görselleriniz, yapılandırılmış bilgi çıkarımı için seçtiğimiz OCR sağlayıcısına (bkz. ayarlar/README)
          güvenli bir şekilde iletilir. Sağlayıcı yalnızca metin/alan çıkarımı için kullanılır.
        </p>
        <h2 className="mt-6 text-xl font-semibold">Verilerinizin Saklanması</h2>
        <p className="mt-2 text-muted-foreground">
          Belgeleriniz özel (private) bir depolama alanında saklanır ve yalnızca kısa ömürlü, imzalı bağlantılarla
          görüntülenebilir. Hesabınızı sildiğinizde belgeleriniz ve ürün kayıtlarınız kalıcı olarak silinir.
        </p>
        <h2 className="mt-6 text-xl font-semibold">Haklarınız</h2>
        <p className="mt-2 text-muted-foreground">
          Ayarlar sayfasından verilerinizin JSON/CSV çıktısını alabilir veya hesabınızı tamamen silebilirsiniz.
        </p>
      </div>
    </div>
  );
}
