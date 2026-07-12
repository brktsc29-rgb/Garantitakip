import type { ProductStatus } from "@garantitakip/types";

/**
 * Garanti durumunun web ve mobilde ortak sunum bilgisi. Durum yalnızca
 * renkle anlatılmaz: her durumun bir Türkçe etiketi ve ikon adı vardır
 * (bkz. spec §31 - erişilebilirlik). İkon adları lucide-react / Expo
 * vector-icons ile uyumlu, platformdan bağımsız isimlerdir.
 */
export interface WarrantyStatusPresentation {
  label: string;
  iconName: "check-circle" | "alert-triangle" | "x-circle" | "help-circle" | "infinity" | "archive";
  colorToken: "success" | "warning" | "danger" | "neutral" | "info";
}

export const WARRANTY_STATUS_PRESENTATION: Record<ProductStatus, WarrantyStatusPresentation> = {
  active: { label: "Garanti Aktif", iconName: "check-circle", colorToken: "success" },
  expiring_soon: { label: "Yakında Bitiyor", iconName: "alert-triangle", colorToken: "warning" },
  expired: { label: "Süresi Doldu", iconName: "x-circle", colorToken: "danger" },
  unknown: { label: "Bilinmiyor", iconName: "help-circle", colorToken: "neutral" },
  lifetime: { label: "Süresiz Garanti", iconName: "infinity", colorToken: "info" },
  returned: { label: "İade Edildi", iconName: "archive", colorToken: "neutral" },
  sold: { label: "Satıldı", iconName: "archive", colorToken: "neutral" },
  in_service: { label: "Serviste", iconName: "alert-triangle", colorToken: "info" },
  lost: { label: "Kayıp", iconName: "x-circle", colorToken: "neutral" },
  archived: { label: "Arşivlendi", iconName: "archive", colorToken: "neutral" },
};
