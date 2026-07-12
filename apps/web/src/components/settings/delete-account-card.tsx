"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const CONFIRMATION_TEXT = "HESABIMI SİL";

export function DeleteAccountCard() {
  const router = useRouter();
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleDelete() {
    setError(null);
    setBusy(true);
    const response = await fetch("/api/account", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ confirmationText: confirmation }),
    });
    const json = await response.json();
    setBusy(false);

    if (json.error) {
      setError(json.error.message);
      return;
    }

    router.push("/giris");
  }

  return (
    <Card className="border-danger/40">
      <CardHeader>
        <CardTitle className="text-danger">Hesabı Sil</CardTitle>
        <CardDescription>
          Bu işlem geri alınamaz. Tüm ürünleriniz, belgeleriniz ve hatırlatmalarınız kalıcı olarak silinir.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3 sm:max-w-sm">
        <Label htmlFor="confirmation">Onaylamak için &quot;{CONFIRMATION_TEXT}&quot; yazın</Label>
        <Input id="confirmation" value={confirmation} onChange={(e) => setConfirmation(e.target.value)} />
        {error && <p className="text-sm text-danger">{error}</p>}
        <Button variant="danger" disabled={confirmation !== CONFIRMATION_TEXT || busy} onClick={handleDelete}>
          Hesabımı Kalıcı Olarak Sil
        </Button>
      </CardContent>
    </Card>
  );
}
