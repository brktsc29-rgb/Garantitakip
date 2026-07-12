import Link from "next/link";

const SETTINGS_NAV = [
  { href: "/ayarlar/hesap", label: "Hesap" },
  { href: "/ayarlar/bildirimler", label: "Bildirimler" },
  { href: "/ayarlar/veriler", label: "Verilerim" },
] as const;

export default function AyarlarLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">Ayarlar</h1>
      <div className="flex gap-2 border-b border-border">
        {SETTINGS_NAV.map((item) => (
          <Link key={item.href} href={item.href} className="px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground">
            {item.label}
          </Link>
        ))}
      </div>
      {children}
    </div>
  );
}
