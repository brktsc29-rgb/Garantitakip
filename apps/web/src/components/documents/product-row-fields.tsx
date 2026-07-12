"use client";

import type { UseFormRegister, FieldErrors } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import type { VerificationFormValues } from "./document-verification-form";

interface ProductRowFieldsProps {
  index: number;
  register: UseFormRegister<VerificationFormValues>;
  errors: FieldErrors<VerificationFormValues>;
  categories: { id: string; name: string }[];
  onRemove: () => void;
  canRemove: boolean;
}

/** Doğrulama ekranındaki tek bir ürün satırının form alanları (çoklu ürün desteği, spec §10). */
export function ProductRowFields({ index, register, errors, categories, onRemove, canRemove }: ProductRowFieldsProps) {
  const rowErrors = errors.products?.[index];

  return (
    <div className="rounded-lg border border-border p-4">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-sm font-semibold text-muted-foreground">Ürün {index + 1}</span>
        {canRemove && (
          <Button type="button" variant="ghost" size="sm" onClick={onRemove} aria-label="Bu ürünü kaldır">
            <Trash2 className="h-4 w-4 text-danger" aria-hidden="true" />
          </Button>
        )}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Ürün Adı" htmlFor={`products.${index}.productName`} error={rowErrors?.productName?.message} required>
          <Input id={`products.${index}.productName`} {...register(`products.${index}.productName`)} />
        </Field>
        <Field label="Marka" htmlFor={`products.${index}.brand`}>
          <Input id={`products.${index}.brand`} {...register(`products.${index}.brand`)} />
        </Field>
        <Field label="Model" htmlFor={`products.${index}.model`}>
          <Input id={`products.${index}.model`} {...register(`products.${index}.model`)} />
        </Field>
        <Field label="Kategori" htmlFor={`products.${index}.categoryId`}>
          <Select id={`products.${index}.categoryId`} {...register(`products.${index}.categoryId`)}>
            <option value="">Seçilmedi</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Seri Numarası" htmlFor={`products.${index}.serialNumber`}>
          <Input id={`products.${index}.serialNumber`} {...register(`products.${index}.serialNumber`)} />
        </Field>
        <Field label="IMEI" htmlFor={`products.${index}.imei`} error={rowErrors?.imei?.message}>
          <Input id={`products.${index}.imei`} {...register(`products.${index}.imei`)} />
        </Field>
        <Field label="Fiyat" htmlFor={`products.${index}.purchasePrice`}>
          <Input id={`products.${index}.purchasePrice`} type="number" step="0.01" {...register(`products.${index}.purchasePrice`)} />
        </Field>
        <Field label="Satın Alma Tarihi" htmlFor={`products.${index}.purchaseDate`}>
          <Input id={`products.${index}.purchaseDate`} type="date" {...register(`products.${index}.purchaseDate`)} />
        </Field>

        <div className="sm:col-span-2 rounded-md bg-secondary/60 p-3">
          <p className="mb-2 text-sm font-medium">Garanti</p>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Süre (ay)" htmlFor={`products.${index}.warrantyMonths`}>
              <Input id={`products.${index}.warrantyMonths`} type="number" {...register(`products.${index}.warrantyMonths`)} />
            </Field>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" {...register(`products.${index}.warrantyUnknown`)} />
              Garanti süresi bilinmiyor
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" {...register(`products.${index}.warrantyLifetime`)} />
              Süresiz garanti
            </label>
          </div>
          <label className="mt-3 flex items-center gap-2 text-sm">
            <input type="checkbox" {...register(`products.${index}.isSecondHand`)} />
            İkinci el ürün (özel başlangıç tarihi kullan)
          </label>
        </div>

        <Field label="Not" htmlFor={`products.${index}.notes`} className="sm:col-span-2">
          <Input id={`products.${index}.notes`} {...register(`products.${index}.notes`)} />
        </Field>
      </div>
    </div>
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
