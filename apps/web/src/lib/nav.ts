import { Home, Package, PlusCircle, Search, Bell, Settings } from "lucide-react";

export const PRIMARY_NAV_ITEMS = [
  { href: "/panel", label: "Ana Sayfa", icon: Home },
  { href: "/urunler", label: "Ürünlerim", icon: Package },
  { href: "/urunler/yeni", label: "Ürün Ekle", icon: PlusCircle },
  { href: "/arama", label: "Ara", icon: Search },
  { href: "/ayarlar", label: "Ayarlar", icon: Settings },
] as const;

export const SECONDARY_NAV_ITEMS = [{ href: "/bildirimler", label: "Bildirimler", icon: Bell }] as const;
