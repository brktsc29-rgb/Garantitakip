import { notFound } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getProductDetail } from "@/server/services/product-service";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { WarrantyStatusBadge } from "@/components/products/warranty-status-badge";
import { ProductDetailActions } from "@/components/products/product-detail-actions";
import { DocumentLightbox } from "@/components/documents/document-lightbox";
import { formatLocalDate } from "@/lib/date-format";
import { WARRANTY_TYPE_LABELS } from "@/lib/labels";

export default async function UrunDetayPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createSupabaseServerClient();
  const product = await getProductDetail(supabase, id);

  if (!product) {
    notFound();
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">{product.productName}</h1>
          <p className="text-muted-foreground">{[product.brand, product.model].filter(Boolean).join(" · ")}</p>
          <div className="mt-2 flex items-center gap-3">
            <WarrantyStatusBadge status={product.computedStatus} />
            {product.remainingDays != null && (
              <span className="text-sm text-muted-foreground">{product.remainingDays} gün kaldı</span>
            )}
          </div>
        </div>
        <ProductDetailActions productId={product.id} notificationsEnabled={product.notificationsEnabled} />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Ürün Bilgileri</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-y-3 text-sm">
            <InfoRow label="Mağaza" value={product.merchantName} />
            <InfoRow label="Fatura/Fiş No" value={product.invoiceNumber} />
            <InfoRow label="Satın Alma Tarihi" value={product.purchaseDate ? formatLocalDate(product.purchaseDate) : null} />
            <InfoRow label="Fiyat" value={product.purchasePrice != null ? `${product.purchasePrice} ${product.currency ?? ""}` : null} />
            <InfoRow label="Seri Numarası" value={product.serialNumber} />
            <InfoRow label="IMEI" value={product.imei} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Garanti</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-y-3 text-sm">
            <InfoRow label="Garanti Türü" value={WARRANTY_TYPE_LABELS[product.warrantyType]} />
            <InfoRow label="Başlangıç" value={product.warrantyStartDate ? formatLocalDate(product.warrantyStartDate) : null} />
            <InfoRow label="Bitiş" value={product.warrantyEndDate ? formatLocalDate(product.warrantyEndDate) : "Süresiz / Bilinmiyor"} />
            <InfoRow label="Süre" value={product.warrantyMonths ? `${product.warrantyMonths} ay` : null} />
          </CardContent>
        </Card>
      </div>

      {product.notes && (
        <Card>
          <CardHeader>
            <CardTitle>Notlar</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">{product.notes}</CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Bağlı Belgeler</CardTitle>
        </CardHeader>
        <CardContent>
          {product.documents.length > 0 ? (
            <DocumentLightbox documents={product.documents} />
          ) : (
            <p className="text-sm text-muted-foreground">Bu ürüne bağlı belge yok.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string | null }) {
  return (
    <>
      <span className="text-muted-foreground">{label}</span>
      <span className="text-right font-medium">{value ?? "—"}</span>
    </>
  );
}
