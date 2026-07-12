import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

export interface CookieMethods {
  getAll(): { name: string; value: string }[];
  setAll(
    cookiesToSet: { name: string; value: string; options: Record<string, unknown> }[],
  ): void;
}

/**
 * Next.js sunucu bileşenleri/route handler'ları için cookie tabanlı Supabase
 * client'ı. Web'e özel oturum yönetimi bu fonksiyonda izole edilir; API
 * katmanının geri kalanı bu yöntemden bağımsız çalışır (bkz. createSupabaseBearerClient).
 */
export function createSupabaseServerClient(cookies: CookieMethods) {
  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL as string,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string,
    {
      cookies: {
        getAll: () => cookies.getAll(),
        setAll: (cookiesToSet: { name: string; value: string; options: Record<string, unknown> }[]) =>
          cookies.setAll(cookiesToSet),
      },
    },
  );
}

/**
 * Mobil (React Native/Expo) veya diğer istemciler `Authorization: Bearer
 * <access_token>` başlığıyla çağrı yaptığında kullanılan client. RLS,
 * kullanıcının JWT'sinden aynı şekilde uygulanır; cookie mantığına bağımlı
 * değildir.
 */
export function createSupabaseBearerClient(accessToken: string) {
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL as string,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string,
    {
      global: {
        headers: { Authorization: `Bearer ${accessToken}` },
      },
      auth: { autoRefreshToken: false, persistSession: false },
    },
  );
}
