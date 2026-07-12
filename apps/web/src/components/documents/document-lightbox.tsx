"use client";

import { useState } from "react";
import Image from "next/image";
import { X, ZoomIn, ZoomOut, ChevronLeft, ChevronRight, Download } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface LightboxDocument {
  id: string;
  viewUrl: string | null;
  thumbnailUrl: string | null;
  originalFilename: string;
}

/** Belge önizlemelerine tıklanınca açılan tam ekran, yakınlaştırılabilir, sayfalar arası geçişli görüntüleyici. */
export function DocumentLightbox({ documents }: { documents: LightboxDocument[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [zoomed, setZoomed] = useState(false);

  const active = openIndex != null ? documents[openIndex] : null;

  return (
    <>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {documents.map((doc, index) => (
          <button
            key={doc.id}
            type="button"
            onClick={() => {
              setOpenIndex(index);
              setZoomed(false);
            }}
            className="aspect-square overflow-hidden rounded-md border border-border bg-secondary"
          >
            {doc.thumbnailUrl ? (
              <Image src={doc.thumbnailUrl} alt={doc.originalFilename} width={150} height={150} className="h-full w-full object-cover" unoptimized />
            ) : (
              <span className="flex h-full items-center justify-center text-xs text-muted-foreground">PDF</span>
            )}
          </button>
        ))}
      </div>

      {active && (
        <div className="fixed inset-0 z-50 flex flex-col bg-black/90" role="dialog" aria-modal="true" aria-label="Belge görüntüleyici">
          <div className="flex items-center justify-between p-4">
            <span className="text-sm text-white">
              {(openIndex ?? 0) + 1} / {documents.length}
            </span>
            <div className="flex gap-2">
              <Button variant="ghost" size="icon" onClick={() => setZoomed((z) => !z)} aria-label={zoomed ? "Uzaklaştır" : "Yakınlaştır"}>
                {zoomed ? <ZoomOut className="h-5 w-5 text-white" /> : <ZoomIn className="h-5 w-5 text-white" />}
              </Button>
              {active.viewUrl && (
                <a href={active.viewUrl} download target="_blank" rel="noreferrer">
                  <Button variant="ghost" size="icon" aria-label="İndir">
                    <Download className="h-5 w-5 text-white" />
                  </Button>
                </a>
              )}
              <Button variant="ghost" size="icon" onClick={() => setOpenIndex(null)} aria-label="Kapat">
                <X className="h-5 w-5 text-white" />
              </Button>
            </div>
          </div>

          <div className="relative flex flex-1 items-center justify-center overflow-auto p-4">
            {documents.length > 1 && openIndex! > 0 && (
              <button
                type="button"
                onClick={() => setOpenIndex((i) => (i != null ? i - 1 : i))}
                className="absolute left-2 rounded-full bg-black/50 p-2"
                aria-label="Önceki sayfa"
              >
                <ChevronLeft className="h-6 w-6 text-white" />
              </button>
            )}
            {active.viewUrl ? (
              <Image
                src={active.viewUrl}
                alt={active.originalFilename}
                width={1200}
                height={1600}
                unoptimized
                className={`max-h-full max-w-full object-contain transition-transform ${zoomed ? "scale-150" : "scale-100"}`}
              />
            ) : (
              <p className="text-white">Bu belge türü için önizleme yok.</p>
            )}
            {documents.length > 1 && openIndex! < documents.length - 1 && (
              <button
                type="button"
                onClick={() => setOpenIndex((i) => (i != null ? i + 1 : i))}
                className="absolute right-2 rounded-full bg-black/50 p-2"
                aria-label="Sonraki sayfa"
              >
                <ChevronRight className="h-6 w-6 text-white" />
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}
