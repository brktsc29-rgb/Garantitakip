import { UploadDropzone } from "@/components/documents/upload-dropzone";

export default function YeniUrunPage() {
  return (
    <div className="mx-auto flex max-w-xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold">Ürün Ekle</h1>
        <p className="mt-1 text-muted-foreground">
          Fiş, fatura veya garanti belgenizi yükleyin; bilgileri sizin için otomatik olarak okuyalım.
        </p>
      </div>
      <UploadDropzone />
    </div>
  );
}
