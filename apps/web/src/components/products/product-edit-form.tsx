"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { updateProductSchema, type UpdateProductInput } from "@garantitakip/validation";
import { MANUAL_PRODUCT_STATUSES, WARRANTY_TYPES } from "@garantitakip/types";
import type { ProductDetailResponse } from "@garantitakip/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { WARRANTY_TYPE_LABELS } from "@/lib/labels";
import { WARRANTY_STATUS_PRESENTATION } from "@garantitakip/ui";

export function ProductEditForm({ product, categories }: { product: ProductDetailResponse; categories: { id: string; name: string }[] }) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<UpdateProductInput>({
    resolver: zodResolver(updateProductSchema),
    defaultValues: {
      productName: product.productName,
      brand: product.brand ?? "",
      model: product.model ?? "",
      categoryId: product.categoryId ?? undefined,
      description: product.description ?? "",
      serialNumber: product.serialNumber ?? "",
      imei: product.imei ?? "",
      merchantName: product.merchantName ?? "",
      invoiceNumber: product.invoiceNumber ?? "",
      purchasePrice: product.purchasePrice ?? undefined,
      currency: (product.currency as UpdateProductInput["currency"]) ?? undefined,
      purchaseDate: product.purchaseDate ?? undefined,
      warrantyStartDate: product.warrantyStartDate ?? undefined,
      warrantyEndDate: product.warrantyEndDate ?? undefined,
      warrantyMonths: product.warrantyMonths ?? undefined,
      warrantyType: product.warrantyType,
      status: product.status,
      notes: product.notes ?? "",
      notificationsEnabled: product.notificationsEnabled,
    },
  });

  async function onSubmit(values: UpdateProductInput) {
    setServerError(null);
    setSubmitting(true);
    const response = await fetch(`/api/products/${product.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    setSubmitting(false);

    const json = await response.json();
    if (json.error) {
      setServerError(json.error.message);
      return;
    }

    router.push(`/urunler/${product.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6" noValidate>
      <Card>
        <CardContent className="grid gap-4 p-6 sm:grid-cols-2">
          <Field label="Ürün Adı" htmlFor="productName" error={errors.productName?.message} required>
            <Input id="productName" {...register("productName")} />
          </Field>
          <Field label="Marka" htmlFor="brand">
            <Input id="brand" {...register("brand")} />
          </Field>
          <Field label="Model" htmlFor="model">
            <Input id="model" {...register("model")} />
          </Field>
          <Field label="Kategori" htmlFor="categoryId">
            <Select id="categoryId" {...register("categoryId")}>
              <option value="">Seçilmedi</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Mağaza" htmlFor="merchantName">
            <Input id="merchantName" {...register("merchantName")} />
          </Field>
          <Field label="Fatura/Fiş No" htmlFor="invoiceNumber">
            <Input id="invoiceNumber" {...register("invoiceNumber")} />
          </Field>
          <Field label="Seri Numarası" htmlFor="serialNumber">
            <Input id="serialNumber" {...register("serialNumber")} />
          </Field>
          <Field label="IMEI" htmlFor="imei" error={errors.imei?.message}>
            <Input id="imei" {...register("imei")} />
          </Field>
          <Field label="Fiyat" htmlFor="purchasePrice">
            <Input id="purchasePrice" type="number" step="0.01" {...register("purchasePrice", { valueAsNumber: true })} />
          </Field>
          <Field label="Satın Alma Tarihi" htmlFor="purchaseDate">
            <Input id="purchaseDate" type="date" {...register("purchaseDate")} />
          </Field>
          <Field label="Garanti Başlangıcı" htmlFor="warrantyStartDate">
            <Input id="warrantyStartDate" type="date" {...register("warrantyStartDate")} />
          </Field>
          <Field label="Garanti Bitişi" htmlFor="warrantyEndDate">
            <Input id="warrantyEndDate" type="date" {...register("warrantyEndDate")} />
          </Field>
          <Field label="Garanti Süresi (ay)" htmlFor="warrantyMonths">
            <Input id="warrantyMonths" type="number" {...register("warrantyMonths", { valueAsNumber: true })} />
          </Field>
          <Field label="Garanti Türü" htmlFor="warrantyType">
            <Select id="warrantyType" {...register("warrantyType")}>
              {WARRANTY_TYPES.map((type) => (
                <option key={type} value={type}>
                  {WARRANTY_TYPE_LABELS[type]}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Ürün Durumu" htmlFor="status">
            <Select id="status" {...register("status")}>
              {MANUAL_PRODUCT_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {WARRANTY_STATUS_PRESENTATION[status].label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Notlar" htmlFor="notes" className="sm:col-span-2">
            <Textarea id="notes" {...register("notes")} />
          </Field>
          <label className="flex items-center gap-2 text-sm sm:col-span-2">
            <input type="checkbox" {...register("notificationsEnabled")} />
            Garanti bitiş bildirimlerini al
          </label>
        </CardContent>
      </Card>

      {serverError && (
        <p role="alert" className="text-sm text-danger">
          {serverError}
        </p>
      )}

      <div className="flex gap-3">
        <Button type="submit" disabled={submitting}>
          {submitting ? "Kaydediliyor..." : "Kaydet"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Vazgeç
        </Button>
      </div>
    </form>
  );
}

function Field({
  label,
  htmlFor,
  error,
  required,
  className,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  required?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`flex flex-col gap-1.5 ${className ?? ""}`}>
      <Label htmlFor={htmlFor}>
        {label}
        {required && <span className="text-danger"> *</span>}
      </Label>
      {children}
      {error && <p className="text-sm text-danger">{error}</p>}
    </div>
  );
}
