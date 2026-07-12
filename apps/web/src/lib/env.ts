/**
 * Ortam değişkenlerine merkezi, tip güvenli erişim. Değerler çağrıldığı anda
 * okunur (build zamanında değil) — böylece .env dosyası olmadan `next build`
 * çalışabilir, ancak eksik bir değişkenle gerçek bir istek yapıldığında
 * anlaşılır bir hata fırlatılır.
 */
function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Ortam değişkeni eksik: ${name}. .env.example dosyasına bakınız.`);
  }
  return value;
}

export const env = {
  get supabaseUrl() {
    return requireEnv("NEXT_PUBLIC_SUPABASE_URL");
  },
  get supabaseAnonKey() {
    return requireEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY");
  },
  get supabaseServiceRoleKey() {
    return requireEnv("SUPABASE_SERVICE_ROLE_KEY");
  },
  get ocrProvider() {
    return process.env.OCR_PROVIDER ?? "mock";
  },
  get ocrApiKey() {
    return process.env.OCR_API_KEY ?? "";
  },
  get emailProviderApiKey() {
    return process.env.EMAIL_PROVIDER_API_KEY ?? "";
  },
  get appUrl() {
    return process.env.APP_URL ?? "http://localhost:3000";
  },
};
