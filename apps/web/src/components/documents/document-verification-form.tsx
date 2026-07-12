"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Image from "next/image";
import { FileWarning, Plus } from "lucide-react";
import type { OcrLineItem } from "@garantitakip/types";
import { OCR_LOW_CONFIDENCE_THRESHOLD } from "@garantitakip/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ProductRowFields } from "./product-row-fields";

const productRowSchema = z.object({
  productName: z.string().min(1, "Ürün adı zorunludur."),
  brand: z.string().optional(),
  model: z.string().optional(),
  categoryId: z.string().optional(),
  serialNumber: z.string().optional(),
  imei: z
    .string()
    .optional()
    .refine((v) => !v || /^\d{15}$/.test(v), "IMEI 15 haneli olmalıdır."),
  purchasePrice: z.string().optional(),
  purchaseDate: z.string().optional(),
  warrantyMonths: z.string().optional(),
  warrantyUnknown: z.boolean().optional(),
  warrantyLifetime: z.boolean().optional(),
  isSecondHand: z.boolean().optional(),
  notes: z.string().optional(),
});

const verificationFormSchema = z.object({
  merchantName: z.string().optional(),
  invoiceNumber: z.string().optional(),
  documentDate: z.string().optional(),
  purchaseDate: z.string().optional(),
  totalAmount: z.string().optional(),
  currency: z.string().optional(),
  products: z.array(productRowSchema).min(1),
});

export type VerificationFormValues = z.infer<typeof verificationFormSchema>;

interface DocumentRow {
  id: string;
  merchant_name: string | null;
  invoice_number: string | null;
  document_date: string | null;
  purchase_date: string | null;
  total_amount: number | null;
  currency: string | null;
  mime_type: string;
  ocr_status: string;
}

interface ExtractionRow {
  field_name: string;
  confidence: number | null;
}

export function DocumentVerificationForm({
  document,
  extractions,
  lineItems,
  categories,
  imageUrl,
  defaultWarrantyMonths,
  defaultCurrency,
}: {
  document: DocumentRow;
  extractions: ExtractionRow[];
  lineItems: OcrLineItem[];
  categories: { id: string; name: string }[];
  imageUrl: string | null;
  defaultWarrantyMonths: number;
  defaultCurrency: string;
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"belge" | "form">("form");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const confidenceByField = new Map(extractions.map((e) => [e.field_name, e.confidence]));
  const isLowConfidence = (field: string) => {
    const confidence = confidenceByField.get(field);
    return confidence == null || confidence < OCR_LOW_CONFIDENCE_THRESHOLD;
  };

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<VerificationFormValues>({
    resolver: zodResolver(verificationFormSchema),
    defaultValues: {
      merchantName: document.merchant_name ?? "",
      invoiceNumber: document.invoice_number ?? "",
      documentDate: document.document_date ?? "",
      purchaseDate: document.purchase_date ?? "",
      totalAmount: document.total_amount != null ? String(document.total_amount) : "",
      currency: document.currency ?? defaultCurrency,
      products:
        lineItems.length > 0
          ? lineItems.map((li) => ({
              productName: li.productName ?? "",
              brand: li.brand ?? "",
              model: li.model ?? "",
              serialNumber: li.serialNumber ?? "",
              imei: li.imei ?? "",
              purchasePrice: li.unitPrice != null ? String(li.unitPrice) : "",
              purchaseDate: document.purchase_date ?? "",
              warrantyMonths: String(defaultWarrantyMonths),
            }))
          : [{ productName: "", purchaseDate: document.purchase_date ?? "", warrantyMonths: String(defaultWarrantyMonths) }],
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "products" });

  async function onSubmit(values: VerificationFormValues) {
    setSubmitError(null);
    setSubmitting(true);
    try {
      const confirmResponse = await fetch(`/api/documents/${document.id}/confirm`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          merchantName: values.merchantName || null,
          invoiceNumber: values.invoiceNumber || null,
          documentDate: values.documentDate || null,
          purchaseDate: values.purchaseDate || null,
          totalAmount: values.totalAmount ? Number(values.totalAmount) : null,
          currency: values.currency || null,
        }),
      });
      const confirmJson = await confirmResponse.json();
      if (confirmJson.error) throw new Error(confirmJson.error.message);

      for (const product of values.products) {
        const response = await fetch("/api/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            productName: product.productName,
            brand: product.brand || null,
            model: product.model || null,
            categoryId: product.categoryId || null,
            serialNumber: product.serialNumber || null,
            imei: product.imei || null,
            merchantName: values.merchantName || null,
            invoiceNumber: values.invoiceNumber || null,
            purchasePrice: product.purchasePrice ? Number(product.purchasePrice) : null,
            currency: values.currency || defaultCurrency,
            purchaseDate: product.purchaseDate || null,
            warrantyMonths: product.warrantyUnknown || product.warrantyLifetime ? null : Number(product.warrantyMonths) || null,
            warrantyType: product.warrantyLifetime ? "lifetime" : "standard",
            status: product.warrantyUnknown ? "unknown" : product.warrantyLifetime ? "lifetime" : "unknown",
            notes: product.notes || null,
            notificationsEnabled: true,
            documentIds: [document.id],
          }),
        });
        const json = await response.json();
        if (json.error) throw new Error(json.error.message);
      }

      router.push("/urunler");
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Ürün kaydedilirken bir hata oluştu.");
    } finally {
      setSubmitting(false);
    }
  }

  const documentPane = (
    <Card className="h-fit">
      <CardHeader>
        <CardTitle>Belge Görseli</CardTitle>
      </CardHeader>
      <CardContent>
        {imageUrl ? (
          <Image src={imageUrl} alt="Yüklenen belge" width={800} height={1000} className="w-full rounded-md object-contain" unoptimized />
        ) : (
          <p className="text-sm text-muted-foreground">Bu belge için önizleme kullanılamıyor (PDF).</p>
        )}
      </CardContent>
    </Card>
  );

  const formPane = (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6" noValidate>
      <Card>
        <CardHeader>
          <CardTitle>Belge Bilgileri</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          <DocField label="Mağaza" htmlFor="merchantName" warn={isLowConfidence("merchant_name")}>
            <Input id="merchantName" {...register("merchantName")} />
          </DocField>
          <DocField label="Fatura/Fiş No" htmlFor="invoiceNumber" warn={isLowConfidence("invoice_number")}>
            <Input id="invoiceNumber" {...register("invoiceNumber")} />
          </DocField>
          <DocField label="Belge Tarihi" htmlFor="documentDate" warn={isLowConfidence("document_date")}>
            <Input id="documentDate" type="date" {...register("documentDate")} />
          </DocField>
          <DocField label="Satın Alma Tarihi" htmlFor="purchaseDate" warn={isLowConfidence("purchase_date")}>
            <Input id="purchaseDate" type="date" {...register("purchaseDate")} />
          </DocField>
          <DocField label="Toplam Tutar" htmlFor="totalAmount" warn={isLowConfidence("total_amount")}>
            <Input id="totalAmount" type="number" step="0.01" {...register("totalAmount")} />
          </DocField>
          <DocField label="Para Birimi" htmlFor="currency" warn={isLowConfidence("currency")}>
            <Input id="currency" {...register("currency")} />
          </DocField>
        </CardContent>
      </Card>

      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Tespit Edilen Ürünler</h2>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => append({ productName: "", warrantyMonths: String(defaultWarrantyMonths) })}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Ürün Ekle
          </Button>
        </div>
        {fields.map((field, index) => (
          <ProductRowFields
            key={field.id}
            index={index}
            register={register}
            errors={errors}
            categories={categories}
            onRemove={() => remove(index)}
            canRemove={fields.length > 1}
          />
        ))}
      </div>

      {submitError && (
        <p role="alert" className="text-sm text-danger">
          {submitError}
        </p>
      )}

      <Button type="submit" size="lg" disabled={submitting}>
        {submitting ? "Kaydediliyor..." : "Onayla ve Ürünleri Kaydet"}
      </Button>
    </form>
  );

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">Belgeyi Doğrula</h1>

      <div className="flex gap-2 border-b border-border md:hidden">
        <TabButton active={activeTab === "belge"} onClick={() => setActiveTab("belge")}>
          Belge
        </TabButton>
        <TabButton active={activeTab === "form"} onClick={() => setActiveTab("form")}>
          Form
        </TabButton>
      </div>

      <div className="md:hidden">{activeTab === "belge" ? documentPane : formPane}</div>

      <div className="hidden gap-6 md:grid md:grid-cols-2">
        {documentPane}
        {formPane}
      </div>
    </div>
  );
}

function DocField({
  label,
  htmlFor,
  warn,
  children,
}: {
  label: string;
  htmlFor: string;
  warn?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={htmlFor} className="flex items-center gap-1.5">
        {label}
        {warn && (
          <span className="inline-flex items-center gap-1 rounded-full bg-warning/10 px-2 py-0.5 text-xs text-warning">
            <FileWarning className="h-3 w-3" aria-hidden="true" />
            Düşük güven
          </span>
        )}
      </Label>
      {children}
    </div>
  );
}

function TabButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={`border-b-2 px-4 py-2 text-sm font-medium ${active ? "border-primary text-primary" : "border-transparent text-muted-foreground"}`}
    >
      {children}
    </button>
  );
}
