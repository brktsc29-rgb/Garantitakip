import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldCheck, FileText, BellRing, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function LandingPage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect("/panel");
  }

  return (
    <div className="min-h-dvh bg-secondary/40">
      <header className="container flex h-16 max-w-5xl items-center justify-between">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-6 w-6 text-primary" aria-hidden="true" />
          <span className="text-lg font-semibold">Garanti Takip</span>
        </div>
        <div className="flex gap-2">
          <Link href="/giris">
            <Button variant="ghost">Giriş Yap</Button>
          </Link>
          <Link href="/kayit">
            <Button>Kayıt Ol</Button>
          </Link>
        </div>
      </header>

      <main className="container max-w-5xl py-16">
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="text-4xl font-bold tracking-tight">Fişleriniz, faturalarınız ve garantileriniz tek bir yerde</h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Belgelerinizi yükleyin, yapay zekâ ve OCR ile otomatik doldurulan bilgileri onaylayın, garanti bitmeden
            hatırlatma alın.
          </p>
          <div className="mt-8 flex justify-center gap-3">
            <Link href="/kayit">
              <Button size="lg">Hemen Başla</Button>
            </Link>
            <Link href="/giris">
              <Button size="lg" variant="outline">
                Giriş Yap
              </Button>
            </Link>
          </div>
        </div>

        <div className="mt-16 grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader>
              <FileText className="h-8 w-8 text-primary" aria-hidden="true" />
              <CardTitle className="mt-2">Kolay Belge Yükleme</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Fotoğraf çekin veya PDF yükleyin; bilgiler otomatik okunur.
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <BellRing className="h-8 w-8 text-primary" aria-hidden="true" />
              <CardTitle className="mt-2">Zamanında Hatırlatma</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Garanti süreniz dolmadan e-posta ve uygulama içi bildirim alın.
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <Search className="h-8 w-8 text-primary" aria-hidden="true" />
              <CardTitle className="mt-2">Hızlı Arama</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Ürün adı, marka, mağaza veya seri numarasıyla anında bulun.
            </CardContent>
          </Card>
        </div>

        <p className="mt-16 text-center text-xs text-muted-foreground">
          <Link href="/gizlilik-politikasi" className="hover:underline">
            Gizlilik Politikası
          </Link>
          {" · "}
          <Link href="/kullanim-kosullari" className="hover:underline">
            Kullanım Koşulları
          </Link>
        </p>
      </main>
    </div>
  );
}
