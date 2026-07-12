import Link from "next/link";
import { FileText } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DOCUMENT_TYPE_LABELS, OCR_STATUS_LABELS } from "@/lib/labels";
import { formatLocalDateTime } from "@/lib/date-format";
import type { DocumentType } from "@garantitakip/types";

export default async function BelgelerPage() {
  const supabase = await createSupabaseServerClient();
  const { data: documents } = await supabase
    .from("documents")
    .select("id, document_type, ocr_status, original_filename, merchant_name, created_at")
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">Belgelerim</h1>

      {!documents || documents.length === 0 ? (
        <Card className="flex flex-col items-center gap-4 p-12 text-center">
          <FileText className="h-12 w-12 text-muted-foreground" aria-hidden="true" />
          <p className="text-lg font-semibold">Henüz belge yüklemediniz</p>
          <Link href="/urunler/yeni">
            <Button>Belge Yükle</Button>
          </Link>
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          {documents.map((doc) => (
            <Card key={doc.id}>
              <CardContent className="flex items-center justify-between gap-4 p-4">
                <div className="min-w-0">
                  <p className="truncate font-medium">{doc.merchant_name ?? doc.original_filename}</p>
                  <p className="text-sm text-muted-foreground">
                    {DOCUMENT_TYPE_LABELS[doc.document_type as DocumentType] ?? doc.document_type} ·{" "}
                    {formatLocalDateTime(doc.created_at)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="text-sm font-medium text-muted-foreground">
                    {OCR_STATUS_LABELS[doc.ocr_status] ?? doc.ocr_status}
                  </span>
                  {(doc.ocr_status === "needs_review" || doc.ocr_status === "manual_entry_required") && (
                    <Link href={`/belgeler/${doc.id}/dogrula`}>
                      <Button size="sm">Doğrula</Button>
                    </Link>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
