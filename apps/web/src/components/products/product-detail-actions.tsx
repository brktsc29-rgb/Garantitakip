"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Pencil, Trash2, BellOff, Bell } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ProductDetailActions({
  productId,
  notificationsEnabled,
}: {
  productId: string;
  notificationsEnabled: boolean;
}) {
  const router = useRouter();
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notifEnabled, setNotifEnabled] = useState(notificationsEnabled);

  async function handleDelete() {
    setBusy(true);
    const response = await fetch(`/api/products/${productId}`, { method: "DELETE" });
    setBusy(false);
    if (response.ok) {
      router.push("/urunler");
      router.refresh();
    }
  }

  async function toggleNotifications() {
    setBusy(true);
    const next = !notifEnabled;
    const response = await fetch(`/api/products/${productId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notificationsEnabled: next }),
    });
    setBusy(false);
    if (response.ok) setNotifEnabled(next);
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Link href={`/urunler/${productId}/duzenle`}>
        <Button variant="outline">
          <Pencil className="h-4 w-4" aria-hidden="true" />
          Düzenle
        </Button>
      </Link>
      <Button variant="outline" onClick={toggleNotifications} disabled={busy}>
        {notifEnabled ? <Bell className="h-4 w-4" aria-hidden="true" /> : <BellOff className="h-4 w-4" aria-hidden="true" />}
        {notifEnabled ? "Bildirimler Açık" : "Bildirimler Kapalı"}
      </Button>
      {confirmingDelete ? (
        <div className="flex items-center gap-2">
          <span className="text-sm text-danger">Emin misiniz?</span>
          <Button variant="danger" size="sm" onClick={handleDelete} disabled={busy}>
            Evet, Sil
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setConfirmingDelete(false)}>
            Vazgeç
          </Button>
        </div>
      ) : (
        <Button variant="outline" onClick={() => setConfirmingDelete(true)}>
          <Trash2 className="h-4 w-4 text-danger" aria-hidden="true" />
          Sil
        </Button>
      )}
    </div>
  );
}
