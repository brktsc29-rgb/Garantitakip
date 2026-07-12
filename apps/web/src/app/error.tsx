"use client";

import { useEffect } from "react";
import { AlertOctagon } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Genel hata sınırı. Teknik hata mesajı kullanıcıya gösterilmez (spec §28);
 * yalnızca sunucu konsoluna loglanır. Sentry gibi bir izleme servisi burada
 * kolayca eklenebilir (bkz. README "Hata izleme").
 */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // eslint-disable-next-line no-console
    console.error("[app] beklenmeyen hata:", error);
  }, [error]);

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center">
      <AlertOctagon className="h-12 w-12 text-danger" aria-hidden="true" />
      <h1 className="text-xl font-semibold">Bir şeyler ters gitti</h1>
      <p className="text-muted-foreground">Beklenmeyen bir hata oluştu. Lütfen tekrar deneyin.</p>
      <Button onClick={reset}>Tekrar Dene</Button>
    </div>
  );
}
