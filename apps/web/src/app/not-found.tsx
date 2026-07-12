import Link from "next/link";
import { FileQuestion } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center">
      <FileQuestion className="h-12 w-12 text-muted-foreground" aria-hidden="true" />
      <h1 className="text-xl font-semibold">Aradığınız sayfa bulunamadı</h1>
      <p className="text-muted-foreground">Bu bağlantı geçersiz olabilir veya kayıt silinmiş olabilir.</p>
      <Link href="/panel">
        <Button>Ana Sayfaya Dön</Button>
      </Link>
    </div>
  );
}
