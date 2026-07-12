import Link from "next/link";
import { PlusCircle, Package } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { listProducts } from "@/server/services/product-service";
import { encodeCursor } from "@/lib/api/pagination";
import type { ProductSort } from "@/lib/api/sort";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ProductCard } from "@/components/products/product-card";
import { ProductFilters } from "@/components/products/product-filters";

const PAGE_SIZE = 20;

export default async function UrunlerPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const params = await searchParams;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const page = Math.max(1, Number(params.page ?? "1") || 1);

  const result = await listProducts(supabase, {
    userId: user!.id,
    cursor: page > 1 ? encodeCursor((page - 1) * PAGE_SIZE) : null,
    limit: PAGE_SIZE,
    status: params.status || null,
    categoryId: params.categoryId || null,
    sort: (params.sort as ProductSort) || "newest",
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Ürünlerim</h1>
        <Link href="/urunler/yeni">
          <Button>
            <PlusCircle className="h-5 w-5" aria-hidden="true" />
            Ürün Ekle
          </Button>
        </Link>
      </div>

      <ProductFilters />

      {result.items.length === 0 ? (
        <Card className="flex flex-col items-center gap-4 p-12 text-center">
          <Package className="h-12 w-12 text-muted-foreground" aria-hidden="true" />
          <p className="text-lg font-semibold">Bu filtrelerle eşleşen ürün bulunamadı</p>
          <Link href="/urunler/yeni">
            <Button>Ürün Ekle</Button>
          </Link>
        </Card>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {result.items.map((product) => (
            <ProductCard
              key={product.id}
              product={{
                id: product.id,
                productName: product.productName,
                brand: product.brand,
                model: product.model,
                purchaseDate: product.purchaseDate,
                warrantyEndDate: product.warrantyEndDate,
                remainingDays: product.remainingDays,
                status: product.computedStatus,
                thumbnailUrl: product.thumbnailUrl,
              }}
            />
          ))}
        </div>
      )}

      <div className="flex justify-center gap-3">
        {page > 1 && (
          <Link href={buildPageLink(params, page - 1)}>
            <Button variant="outline">Önceki Sayfa</Button>
          </Link>
        )}
        {result.hasMore && (
          <Link href={buildPageLink(params, page + 1)}>
            <Button variant="outline">Sonraki Sayfa</Button>
          </Link>
        )}
      </div>
    </div>
  );
}

function buildPageLink(params: Record<string, string | undefined>, page: number) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value && key !== "page") search.set(key, value);
  }
  search.set("page", String(page));
  return `/urunler?${search.toString()}`;
}
