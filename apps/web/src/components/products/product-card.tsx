import Link from "next/link";
import Image from "next/image";
import { ImageOff } from "lucide-react";
import type { ProductStatus } from "@garantitakip/types";
import { Card } from "@/components/ui/card";
import { WarrantyStatusBadge } from "./warranty-status-badge";
import { formatLocalDate } from "@/lib/date-format";

export interface ProductCardData {
  id: string;
  productName: string;
  brand: string | null;
  model: string | null;
  purchaseDate: string | null;
  warrantyEndDate: string | null;
  remainingDays: number | null;
  status: string;
  thumbnailUrl: string | null;
}

export function ProductCard({ product }: { product: ProductCardData }) {
  return (
    <Link href={`/urunler/${product.id}`} className="block">
      <Card className="flex gap-4 p-4 transition-shadow hover:shadow-md">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-md bg-secondary">
          {product.thumbnailUrl ? (
            <Image src={product.thumbnailUrl} alt="" width={80} height={80} className="h-full w-full object-cover" unoptimized />
          ) : (
            <ImageOff className="h-6 w-6 text-muted-foreground" aria-hidden="true" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">{product.productName}</p>
          <p className="truncate text-sm text-muted-foreground">
            {[product.brand, product.model].filter(Boolean).join(" · ") || "Marka/model belirtilmemiş"}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <WarrantyStatusBadge status={product.status as ProductStatus} />
            {product.remainingDays != null && (
              <span className="text-xs text-muted-foreground">{product.remainingDays} gün kaldı</span>
            )}
          </div>
          {product.purchaseDate && (
            <p className="mt-1 text-xs text-muted-foreground">Satın alma: {formatLocalDate(product.purchaseDate)}</p>
          )}
        </div>
      </Card>
    </Link>
  );
}
