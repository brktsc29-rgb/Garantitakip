"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { UploadCloud, Camera, Loader2 } from "lucide-react";
import { DOCUMENT_TYPES, type DocumentType } from "@garantitakip/types";
import { validateUploadedFile } from "@garantitakip/domain";
import type { UploadSessionResponse, DocumentStatusResponse, ApiResponse } from "@garantitakip/types";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { DOCUMENT_TYPE_LABELS } from "@/lib/labels";
import { computeFileSha256 } from "@/lib/file-hash";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

type UploadStage = "idle" | "uploading" | "processing" | "error";

const POLL_INTERVAL_MS = 2000;
const MAX_POLL_ATTEMPTS = 30;

async function callApi<T>(path: string, options: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...options,
    headers: { "Content-Type": "application/json", ...options.headers },
  });
  const json = (await response.json()) as ApiResponse<T>;
  if (json.error) {
    throw new Error(json.error.message);
  }
  return json.data;
}

export function UploadDropzone() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [documentType, setDocumentType] = useState<DocumentType>("receipt");
  const [stage, setStage] = useState<UploadStage>("idle");
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleFile(file: File) {
    setErrorMessage(null);

    const validation = validateUploadedFile({ mimeType: file.type, fileSize: file.size });
    if (!validation.valid) {
      setErrorMessage(
        validation.errorCode === "FILE_TOO_LARGE"
          ? "Dosya boyutu 15 MB sınırını aşıyor."
          : "Bu dosya türü desteklenmiyor. JPEG, PNG, WebP, HEIC veya PDF yükleyin.",
      );
      setStage("error");
      return;
    }

    try {
      setStage("uploading");
      setStatusMessage("Belge yükleniyor...");

      const fileHash = await computeFileSha256(file);
      const session = await callApi<UploadSessionResponse>("/api/documents/upload-session", {
        method: "POST",
        body: JSON.stringify({
          originalFilename: file.name,
          mimeType: file.type,
          fileSize: file.size,
          fileHash,
          documentType,
        }),
      });

      if (!session.isDuplicate) {
        const supabase = createSupabaseBrowserClient();
        const { error: uploadError } = await supabase.storage
          .from(session.storageBucket)
          .uploadToSignedUrl(session.storagePath, session.uploadToken, file);

        if (uploadError) {
          throw new Error("Dosya yüklenirken bir hata oluştu.");
        }
      }

      setStage("processing");
      setStatusMessage("Belge işleniyor, bu birkaç saniye sürebilir...");

      await callApi(`/api/documents/${session.documentId}/process`, { method: "POST" });
      await pollUntilReady(session.documentId);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Beklenmeyen bir hata oluştu.");
      setStage("error");
    }
  }

  async function pollUntilReady(documentId: string) {
    for (let attempt = 0; attempt < MAX_POLL_ATTEMPTS; attempt += 1) {
      const status = await callApi<DocumentStatusResponse>(`/api/documents/${documentId}/status`, { method: "GET" });

      if (status.ocrStatus === "needs_review" || status.ocrStatus === "manual_entry_required") {
        router.push(`/belgeler/${documentId}/dogrula`);
        return;
      }
      if (status.ocrStatus === "failed") {
        setErrorMessage("Belge okunamadı. Lütfen tekrar deneyin veya bilgileri elle girin.");
        setStage("error");
        return;
      }

      await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
    }

    setErrorMessage("Belge işleme beklenenden uzun sürdü. Lütfen daha sonra tekrar deneyin.");
    setStage("error");
  }

  const isBusy = stage === "uploading" || stage === "processing";

  return (
    <Card>
      <CardContent className="flex flex-col gap-5 p-6">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="documentType">Belge Türü</Label>
          <Select
            id="documentType"
            value={documentType}
            onChange={(e) => setDocumentType(e.target.value as DocumentType)}
            disabled={isBusy}
          >
            {DOCUMENT_TYPES.map((type) => (
              <option key={type} value={type}>
                {DOCUMENT_TYPE_LABELS[type]}
              </option>
            ))}
          </Select>
        </div>

        {isBusy ? (
          <div className="flex flex-col items-center gap-3 rounded-md border border-dashed border-border py-12 text-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" aria-hidden="true" />
            <p className="font-medium">{statusMessage}</p>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="h-32 flex-col gap-2"
              onClick={() => fileInputRef.current?.click()}
            >
              <UploadCloud className="h-8 w-8" aria-hidden="true" />
              Galeriden veya Dosyadan Seç
            </Button>
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="h-32 flex-col gap-2"
              onClick={() => document.getElementById("camera-capture-input")?.click()}
            >
              <Camera className="h-8 w-8" aria-hidden="true" />
              Fotoğraf Çek
            </Button>
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/heic,image/heif,application/pdf"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void handleFile(file);
            e.target.value = "";
          }}
        />
        <input
          id="camera-capture-input"
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void handleFile(file);
            e.target.value = "";
          }}
        />

        {errorMessage && (
          <div role="alert" className="rounded-md bg-danger/10 p-3 text-sm text-danger">
            {errorMessage}
            <Button type="button" variant="link" className="ml-2 h-auto p-0 text-danger" onClick={() => setStage("idle")}>
              Tekrar Dene
            </Button>
          </div>
        )}

        <p className="text-xs text-muted-foreground">
          Desteklenen formatlar: JPEG, PNG, WebP, HEIC, PDF. Maksimum dosya boyutu 15 MB.
        </p>
      </CardContent>
    </Card>
  );
}
