"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { requestPasswordResetSchema, type RequestPasswordResetInput } from "@garantitakip/validation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export default function SifremiUnuttumPage() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RequestPasswordResetInput>({ resolver: zodResolver(requestPasswordResetSchema) });

  async function onSubmit(values: RequestPasswordResetInput) {
    setLoading(true);
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.resetPasswordForEmail(values.email, {
      redirectTo: `${window.location.origin}/sifre-sifirla`,
    });
    setLoading(false);
    // Kullanıcı hesabı olup olmadığını anlayamasın diye her durumda aynı mesaj gösterilir.
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Bağlantı gönderildi</CardTitle>
          <CardDescription>
            E-posta adresiniz kayıtlıysa, şifrenizi sıfırlamanız için bir bağlantı gönderdik.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Link href="/giris">
            <Button variant="outline" className="w-full">
              Giriş sayfasına dön
            </Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Şifremi Unuttum</CardTitle>
        <CardDescription>E-posta adresinizi girin, size şifre sıfırlama bağlantısı gönderelim.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="email">E-posta</Label>
            <Input id="email" type="email" autoComplete="email" {...register("email")} aria-invalid={!!errors.email} />
            {errors.email && <p className="text-sm text-danger">{errors.email.message}</p>}
          </div>
          <Button type="submit" disabled={loading} className="mt-2">
            {loading ? "Gönderiliyor..." : "Bağlantı Gönder"}
          </Button>
        </form>
        <p className="mt-4 text-center text-sm">
          <Link href="/giris" className="text-primary hover:underline">
            Giriş sayfasına dön
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
