"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { notificationPreferencesSchema, type NotificationPreferencesInput } from "@garantitakip/validation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const REMINDER_DAY_OPTIONS = [30, 14, 7, 3, 1, 0];

export function NotificationSettingsForm({ initial }: { initial: NotificationPreferencesInput }) {
  const [message, setMessage] = useState<string | null>(null);

  const { register, handleSubmit, watch, setValue } = useForm<NotificationPreferencesInput>({
    resolver: zodResolver(notificationPreferencesSchema),
    defaultValues: initial,
  });

  const reminderDays = watch("reminderDays");

  function toggleDay(day: number) {
    const next = reminderDays.includes(day) ? reminderDays.filter((d) => d !== day) : [...reminderDays, day];
    setValue("reminderDays", next.sort((a, b) => b - a));
  }

  async function onSubmit(values: NotificationPreferencesInput) {
    setMessage(null);
    const response = await fetch("/api/notification-preferences", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    const json = await response.json();
    setMessage(json.error ? json.error.message : "Bildirim tercihleriniz kaydedildi.");
  }

  return (
    <Card>
      <CardContent className="p-6">
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium">Bildirim Kanalları</p>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" {...register("emailEnabled")} />
              E-posta ile bildir
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" {...register("webPushEnabled")} />
              Web push bildirimi (tarayıcı)
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" {...register("mobilePushEnabled")} />
              Mobil push bildirimi (mobil uygulama yayınlandığında)
            </label>
          </div>

          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium">Garanti bitiminden kaç gün önce hatırlatılsın?</p>
            <div className="flex flex-wrap gap-2">
              {REMINDER_DAY_OPTIONS.map((day) => (
                <button
                  type="button"
                  key={day}
                  onClick={() => toggleDay(day)}
                  className={`rounded-full border px-3 py-1.5 text-sm ${
                    reminderDays.includes(day) ? "border-primary bg-primary text-primary-foreground" : "border-border"
                  }`}
                >
                  {day === 0 ? "Bitiş günü" : `${day} gün önce`}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="quietHoursStart">Sessiz Saat Başlangıcı</Label>
              <Input id="quietHoursStart" type="time" {...register("quietHoursStart")} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="quietHoursEnd">Sessiz Saat Bitişi</Label>
              <Input id="quietHoursEnd" type="time" {...register("quietHoursEnd")} />
            </div>
          </div>

          {message && <p className="text-sm text-muted-foreground">{message}</p>}
          <Button type="submit" className="self-start">
            Kaydet
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
