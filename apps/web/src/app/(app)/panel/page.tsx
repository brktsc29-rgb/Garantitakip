import Link from "next/link";
import { PlusCircle, Package, ShieldCheck, AlertTriangle, XCircle, FileClock } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getDashboardSummary } from "@/server/services/dashboard-service";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ProductCard } from "@/components/products/product-card";

export default async function PanelPage() {
  const supabase = await createSupabaseServerClient();
  const summary = await getDashboardSummary(supabase);

  const isEmpty = summary.totalProducts === 0;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Ana Sayfa</h1>
        <Link href="/urunler/yeni">
          <Button>
            <PlusCircle className="h-5 w-5" aria-hidden="true" />
            Ürün Ekle
          </Button>
        </Link>
      </div>

      {isEmpty ? (
        <Card className="flex flex-col items-center gap-4 p-12 text-center">
          <Package className="h-12 w-12 text-muted-foreground" aria-hidden="true" />
          <div>
            <p className="text-lg font-semibold">Henüz ürün eklemediniz</p>
            <p className="mt-1 text-sm text-muted-foreground">
              İlk fiş, fatura veya garanti belgenizi yükleyerek garanti takibine başlayın.
            </p>
          </div>
          <Link href="/urunler/yeni">
            <Button size="lg">
              <PlusCircle className="h-5 w-5" aria-hidden="true" />
              İlk Ürününüzü Ekleyin
            </Button>
          </Link>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
            <SummaryTile icon={Package} label="Toplam Ürün" value={summary.totalProducts} />
            <SummaryTile icon={ShieldCheck} label="Aktif Garanti" value={summary.activeWarranties} tone="success" />
            <SummaryTile icon={AlertTriangle} label="30 Gün İçinde Bitecek" value={summary.expiringWithin30Days} tone="warning" />
            <SummaryTile icon={XCircle} label="Süresi Dolmuş" value={summary.expiredWarranties} tone="danger" />
            <SummaryTile icon={FileClock} label="Doğrulama Bekleyen" value={summary.pendingReviewDocuments} tone="info" />
          </div>

          {summary.expiringSoonProducts.length > 0 && (
            <section>
              <h2 className="mb-3 text-lg font-semibold">Yakında Bitecek Garantiler</h2>
              <div className="grid gap-3 md:grid-cols-2">
                {summary.expiringSoonProducts.map((product) => (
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
                      status: product.status,
                      thumbnailUrl: product.thumbnailUrl,
                    }}
                  />
                ))}
              </div>
            </section>
          )}

          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Son Eklenen Ürünler</h2>
              <Link href="/urunler" className="text-sm text-primary hover:underline">
                Tümünü gör
              </Link>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {summary.recentProducts.map((product) => (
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
                    status: product.status,
                    thumbnailUrl: product.thumbnailUrl,
                  }}
                />
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}

function SummaryTile({
  icon: Icon,
  label,
  value,
  tone = "default",
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
  tone?: "default" | "success" | "warning" | "danger" | "info";
}) {
  const toneClass = {
    default: "text-foreground",
    success: "text-success",
    warning: "text-warning",
    danger: "text-danger",
    info: "text-primary",
  }[tone];

  return (
    <Card>
      <CardContent className="flex flex-col gap-1 p-4">
        <Icon className={`h-5 w-5 ${toneClass}`} />
        <span className="text-2xl font-bold">{value}</span>
        <span className="text-xs text-muted-foreground">{label}</span>
      </CardContent>
    </Card>
  );
}
