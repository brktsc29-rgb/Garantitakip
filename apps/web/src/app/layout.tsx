import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Providers } from "@/components/providers";
import { PwaRegister } from "@/components/pwa-register";

export const metadata: Metadata = {
  title: "Garanti Takip",
  description: "Fişlerinizi, faturalarınızı ve garanti belgelerinizi dijital olarak saklayın; garanti süreleri dolmadan haberdar olun.",
  manifest: "/manifest.webmanifest",
  icons: [
    { rel: "icon", url: "/icons/icon.svg", type: "image/svg+xml" },
    { rel: "apple-touch-icon", url: "/icons/icon-192.png" },
  ],
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Garanti Takip",
  },
};

export const viewport: Viewport = {
  themeColor: "#0b3d91",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr" suppressHydrationWarning>
      <body className="min-h-dvh antialiased">
        <PwaRegister />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
