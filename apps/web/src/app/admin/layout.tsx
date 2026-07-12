import { redirect } from "next/navigation";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/** Admin paneli, normal kullanıcı arayüzünden tamamen ayrıdır (spec §3). */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/giris");
  }

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (profile?.role !== "admin") {
    redirect("/panel");
  }

  return (
    <div className="min-h-dvh bg-secondary/30">
      <header className="flex h-16 items-center justify-between border-b border-border bg-card px-6">
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-6 w-6 text-danger" aria-hidden="true" />
          <span className="text-lg font-semibold">Admin Paneli</span>
        </div>
        <Link href="/panel" className="text-sm text-primary hover:underline">
          Kullanıcı arayüzüne dön
        </Link>
      </header>
      <main className="container max-w-5xl py-8">{children}</main>
    </div>
  );
}
