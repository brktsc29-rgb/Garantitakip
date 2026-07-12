import type { DocumentType, WarrantyType } from "@garantitakip/types";

export const DOCUMENT_TYPE_LABELS: Record<DocumentType, string> = {
  receipt: "Fiş",
  invoice: "Fatura",
  e_invoice_pdf: "E-Fatura (PDF)",
  warranty_certificate: "Garanti Belgesi",
  sales_contract: "Satış Sözleşmesi",
  other: "Diğer",
};

export const WARRANTY_TYPE_LABELS: Record<WarrantyType, string> = {
  standard: "Standart Garanti",
  extended: "Uzatılmış Garanti",
  manufacturer: "Üretici Garantisi",
  seller: "Satıcı Garantisi",
  unknown: "Bilinmiyor",
  lifetime: "Süresiz Garanti",
};

export const OCR_FIELD_LABELS: Record<string, string> = {
  document_type: "Belge Türü",
  merchant_name: "Mağaza",
  tax_number: "Vergi Numarası",
  invoice_number: "Fatura/Fiş No",
  document_date: "Belge Tarihi",
  purchase_date: "Satın Alma Tarihi",
  total_amount: "Toplam Tutar",
  currency: "Para Birimi",
  product_name: "Ürün Adı",
  brand: "Marka",
  model: "Model",
  sku: "Stok Kodu",
  serial_number: "Seri Numarası",
  imei: "IMEI",
  quantity: "Adet",
  unit_price: "Birim Fiyat",
  warranty_duration_months: "Garanti Süresi",
  warranty_start_date: "Garanti Başlangıcı",
  warranty_end_date: "Garanti Bitişi",
};

export const OCR_STATUS_LABELS: Record<string, string> = {
  uploaded: "Yüklendi",
  queued: "Sırada",
  processing: "İşleniyor",
  needs_review: "Doğrulama Bekliyor",
  confirmed: "Onaylandı",
  failed: "Başarısız",
  retrying: "Tekrar Deneniyor",
  manual_entry_required: "Elle Giriş Gerekli",
};
