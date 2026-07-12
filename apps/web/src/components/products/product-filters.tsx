"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { PRODUCT_STATUSES } from "@garantitakip/types";
import { Select } from "@/components/ui/select";
import { WARRANTY_STATUS_PRESENTATION } from "@garantitakip/ui";

const SORT_OPTIONS = [
  { value: "newest", label: "En yeni eklenen" },
  { value: "oldest", label: "En eski eklenen" },
  { value: "warranty_ending_soon", label: "Garantisi en yakın bitecek" },
  { value: "name_asc", label: "Ürün adına göre" },
  { value: "purchase_date_desc", label: "Satın alma tarihine göre" },
  { value: "price_desc", label: "Fiyata göre (yüksek-düşük)" },
  { value: "price_asc", label: "Fiyata göre (düşük-yüksek)" },
] as const;

export function ProductFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function updateParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    params.delete("cursor");
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <div className="flex flex-wrap gap-3">
      <Select
        aria-label="Garanti durumuna göre filtrele"
        value={searchParams.get("status") ?? ""}
        onChange={(e) => updateParam("status", e.target.value)}
        className="w-auto"
      >
        <option value="">Tüm Durumlar</option>
        {PRODUCT_STATUSES.map((status) => (
          <option key={status} value={status}>
            {WARRANTY_STATUS_PRESENTATION[status].label}
          </option>
        ))}
      </Select>
      <Select
        aria-label="Sıralama"
        value={searchParams.get("sort") ?? "newest"}
        onChange={(e) => updateParam("sort", e.target.value)}
        className="w-auto"
      >
        {SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </Select>
    </div>
  );
}
