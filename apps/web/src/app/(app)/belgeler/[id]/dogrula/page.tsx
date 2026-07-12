import { notFound } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSignedViewUrl } from "@/server/services/storage-service";
import { DocumentVerificationForm } from "@/components/documents/document-verification-form";
import type { OcrLineItem } from "@garantitakip/types";

export default async function BelgeDogrulaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createSupabaseServerClient();

  const { data: document } = await supabase.from("documents").select("*").eq("id", id).single();
  if (!document) {
    notFound();
  }

  const { data: extractions } = await supabase
    .from("ocr_extractions")
    .select("*")
    .eq("document_id", id)
    .order("created_at", { ascending: true });

  const { data: categories } = await supabase.from("categories").select("id, name").order("name");

  const { data: profile } = await supabase.auth.getUser();
  const { data: profileRow } = await supabase
    .from("profiles")
    .select("default_warranty_months, default_currency")
    .eq("id", profile.user?.id ?? "")
    .single();

  const imageUrl = document.optimized_storage_path
    ? await createSignedViewUrl(supabase, document.optimized_storage_path)
    : document.mime_type !== "application/pdf"
      ? await createSignedViewUrl(supabase, document.storage_path)
      : null;

  return (
    <DocumentVerificationForm
      document={document}
      extractions={extractions ?? []}
      lineItems={(document.line_items as unknown as OcrLineItem[]) ?? []}
      categories={categories ?? []}
      imageUrl={imageUrl}
      defaultWarrantyMonths={profileRow?.default_warranty_months ?? 24}
      defaultCurrency={profileRow?.default_currency ?? "TRY"}
    />
  );
}
