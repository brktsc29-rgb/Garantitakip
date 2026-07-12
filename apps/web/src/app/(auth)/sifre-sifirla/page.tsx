"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { resetPasswordSchema, type ResetPasswordInput } from "@garantitakip/validation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

/** Kullanıcı, e-postadaki bağlantıdan bu sayfaya (aktif kurtarma oturumuyla) gelir. */
export default function SifreSifirlaPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordInput>({ resolver: zodResolver(resetPasswordSchema) });

  async function onSubmit(values: ResetPasswordInput) {
    setServerError(null);
    setLoading(true);
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.auth.updateUser({ password: values.password });
    setLoading(false);

    if (error) {
      setServerError("Şifre güncellenemedi. Bağlantının süresi dolmuş olabilir, tekrar deneyin.");
      return;
    }

    router.replace("/panel");
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Yeni Şifre Belirle</CardTitle>
        <CardDescription>Hesabınız için yeni bir şifre belirleyin.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="password">Yeni Şifre</Label>
            <Input id="password" type="password" autoComplete="new-password" {...register("password")} aria-invalid={!!errors.password} />
            {errors.password && <p className="text-sm text-danger">{errors.password.message}</p>}
          </div>
          {serverError && (
            <p role="alert" className="text-sm text-danger">
              {serverError}
            </p>
          )}
          <Button type="submit" disabled={loading} className="mt-2">
            {loading ? "Kaydediliyor..." : "Şifreyi Güncelle"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
