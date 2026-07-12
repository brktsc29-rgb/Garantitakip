import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient as createClient } from "@garantitakip/supabase";

const PROTECTED_PREFIXES = [
  "/panel",
  "/urunler",
  "/belgeler",
  "/arama",
  "/bildirimler",
  "/ayarlar",
  "/admin",
];

const AUTH_PAGES = ["/giris", "/kayit", "/sifremi-unuttum", "/sifre-sifirla"];

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createClient({
    getAll: () => request.cookies.getAll(),
    setAll: (cookiesToSet) => {
      response = NextResponse.next({ request });
      for (const { name, value, options } of cookiesToSet) {
        response.cookies.set(name, value, options);
      }
    },
  });

  // Oturumu yeniler (access token süresi dolmuşsa refresh token ile yeniler).
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;
  const isProtected = PROTECTED_PREFIXES.some((prefix) => pathname.startsWith(prefix));
  const isAuthPage = AUTH_PAGES.some((prefix) => pathname.startsWith(prefix));

  if (isProtected && !user) {
    const redirectUrl = new URL("/giris", request.url);
    redirectUrl.searchParams.set("yonlendirme", pathname);
    return NextResponse.redirect(redirectUrl);
  }

  if (isAuthPage && user) {
    return NextResponse.redirect(new URL("/panel", request.url));
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|sw.js|icons).*)"],
};
