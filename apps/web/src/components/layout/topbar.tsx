"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, LogOut } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { Button } from "@/components/ui/button";

export function Topbar() {
  const router = useRouter();

  async function handleSignOut() {
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    router.replace("/giris");
    router.refresh();
  }

  return (
    <header className="flex h-16 items-center justify-between border-b border-border bg-card px-4 md:px-6">
      <span className="text-base font-semibold md:hidden">Garanti Takip</span>
      <div className="ml-auto flex items-center gap-2">
        <Link href="/bildirimler" aria-label="Bildirimler">
          <Button variant="ghost" size="icon">
            <Bell className="h-5 w-5" aria-hidden="true" />
          </Button>
        </Link>
        <Button variant="ghost" size="icon" onClick={handleSignOut} aria-label="Çıkış yap">
          <LogOut className="h-5 w-5" aria-hidden="true" />
        </Button>
      </div>
    </header>
  );
}
