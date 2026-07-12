import { cookies } from "next/headers";
import { createSupabaseServerClient as createClient } from "@garantitakip/supabase";

/** Server Component / Route Handler içinde çağrılan, cookie tabanlı Supabase client. */
export async function createSupabaseServerClient() {
  const cookieStore = await cookies();
  return createClient({
    getAll: () => cookieStore.getAll(),
    setAll: (cookiesToSet) => {
      try {
        for (const { name, value, options } of cookiesToSet) {
          cookieStore.set(name, value, options);
        }
      } catch {
        // Server Component içinden çağrıldığında cookie set edilemez;
        // middleware oturumu zaten yeniliyor olduğundan güvenle yok sayılabilir.
      }
    },
  });
}
