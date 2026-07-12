"use client";

import { useEffect, useState } from "react";
import { Search as SearchIcon, Loader2 } from "lucide-react";
import type { ApiResponse, CursorPage, ProductWithComputed } from "@garantitakip/types";
import { PRODUCT_STATUSES } from "@garantitakip/types";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { ProductCard } from "@/components/products/product-card";
import { useDebouncedValue } from "@/lib/use-debounced-value";
import { WARRANTY_STATUS_PRESENTATION } from "@garantitakip/ui";

export function SearchPageClient() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("newest");
  const [results, setResults] = useState<ProductWithComputed[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const debouncedQuery = useDebouncedValue(query, 350);

  useEffect(() => {
    let cancelled = false;

    async function run() {
      setLoading(true);
      const params = new URLSearchParams({ q: debouncedQuery, sort });
      if (status) params.set("status", status);

      const response = await fetch(`/api/search?${params.toString()}`);
      const json = (await response.json()) as ApiResponse<CursorPage<ProductWithComputed>>;

      if (!cancelled) {
        setResults(json.data?.items ?? []);
        setLoading(false);
        setSearched(true);
      }
    }

    void run();
    return () => {
      cancelled = true;
    };
  }, [debouncedQuery, status, sort]);

  return (
    <div className="flex flex-col gap-4">
      <div className="relative">
        <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ürün adı, marka, mağaza, seri numarası..."
          className="pl-10"
          aria-label="Ürün ara"
        />
      </div>

      <div className="flex flex-wrap gap-3">
        <Select value={status} onChange={(e) => setStatus(e.target.value)} className="w-auto" aria-label="Garanti durumu">
          <option value="">Tüm Durumlar</option>
          {PRODUCT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {WARRANTY_STATUS_PRESENTATION[s].label}
            </option>
          ))}
        </Select>
        <Select value={sort} onChange={(e) => setSort(e.target.value)} className="w-auto" aria-label="Sıralama">
          <option value="newest">En yeni eklenen</option>
          <option value="warranty_ending_soon">Garantisi en yakın bitecek</option>
          <option value="name_asc">Ürün adına göre</option>
          <option value="price_desc">Fiyata göre</option>
        </Select>
      </div>

      {loading && (
        <div className="flex justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-primary" aria-hidden="true" />
        </div>
      )}

      {!loading && searched && results.length === 0 && (
        <Card className="p-8 text-center text-muted-foreground">Arama kriterlerinize uyan ürün bulunamadı.</Card>
      )}

      {!loading && results.length > 0 && (
        <div className="grid gap-3 md:grid-cols-2">
          {results.map((product) => (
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
    </div>
  );
}
