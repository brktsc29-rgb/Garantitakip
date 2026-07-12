"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { updateProfileSchema, resetPasswordSchema, type UpdateProfileInput, type ResetPasswordInput } from "@garantitakip/validation";
import { SUPPORTED_CURRENCIES } from "@garantitakip/types";
import type { Profile } from "@garantitakip/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

const TIMEZONES = ["Europe/Istanbul", "Europe/London", "Europe/Berlin", "America/New_York", "UTC"];

export function AccountSettingsForm({ profile }: { profile: Profile }) {
  const router = useRouter();
  const [profileMessage, setProfileMessage] = useState<string | null>(null);
  const [passwordMessage, setPasswordMessage] = useState<string | null>(null);

  const profileForm = useForm<UpdateProfileInput>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      fullName: profile.fullName ?? "",
      timezone: profile.timezone,
      locale: profile.locale,
      defaultCurrency: profile.defaultCurrency as UpdateProfileInput["defaultCurrency"],
      defaultWarrantyMonths: profile.defaultWarrantyMonths,
    },
  });

  const passwordForm = useForm<ResetPasswordInput>({ resolver: zodResolver(resetPasswordSchema) });

  async function onProfileSubmit(values: UpdateProfileInput) {
    setProfileMessage(null);
    const response = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    const json = await response.json();
    setProfileMessage(json.error ? json.error.message : "Ayarlar kaydedildi.");
    router.refresh();
  }

  async function onPasswordSubmit(values: ResetPasswordInput) {
    setPasswordMessage(null);
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.auth.updateUser({ password: values.password });
    setPasswordMessage(error ? "Şifre güncellenemedi." : "Şifreniz güncellendi.");
    passwordForm.reset();
  }

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Profil</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="fullName">Ad Soyad</Label>
              <Input id="fullName" {...profileForm.register("fullName")} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="timezone">Saat Dilimi</Label>
                <Select id="timezone" {...profileForm.register("timezone")}>
                  {TIMEZONES.map((tz) => (
                    <option key={tz} value={tz}>
                      {tz}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="defaultCurrency">Varsayılan Para Birimi</Label>
                <Select id="defaultCurrency" {...profileForm.register("defaultCurrency")}>
                  {SUPPORTED_CURRENCIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="defaultWarrantyMonths">Varsayılan Garanti Süresi (ay)</Label>
                <Input id="defaultWarrantyMonths" type="number" {...profileForm.register("defaultWarrantyMonths", { valueAsNumber: true })} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="locale">Dil</Label>
                <Select id="locale" disabled defaultValue="tr-TR">
                  <option value="tr-TR">Türkçe</option>
                </Select>
                <p className="text-xs text-muted-foreground">İngilizce desteği yakında eklenecek.</p>
              </div>
            </div>
            {profileMessage && <p className="text-sm text-muted-foreground">{profileMessage}</p>}
            <Button type="submit" className="self-start">
              Kaydet
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Şifre Değiştir</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)} className="flex flex-col gap-4 sm:max-w-sm">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="password">Yeni Şifre</Label>
              <Input id="password" type="password" {...passwordForm.register("password")} />
              {passwordForm.formState.errors.password && (
                <p className="text-sm text-danger">{passwordForm.formState.errors.password.message}</p>
              )}
            </div>
            {passwordMessage && <p className="text-sm text-muted-foreground">{passwordMessage}</p>}
            <Button type="submit" className="self-start">
              Şifreyi Güncelle
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
