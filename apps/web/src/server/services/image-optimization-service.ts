import sharp from "sharp";
import {
  OPTIMIZED_IMAGE_MAX_DIMENSION,
  OPTIMIZED_IMAGE_QUALITY,
  THUMBNAIL_MAX_WIDTH,
  THUMBNAIL_QUALITY,
} from "@garantitakip/types";

export type ImageQualityWarning = "too_dark" | "too_blurry" | "edges_not_detected";

export interface OptimizedImageAsset {
  buffer: Buffer;
  contentType: "image/webp";
  width: number;
  height: number;
}

export interface ImageOptimizationResult {
  optimized: OptimizedImageAsset;
  thumbnail: OptimizedImageAsset;
  originalWidth: number;
  originalHeight: number;
  qualityWarnings: ImageQualityWarning[];
}

const DARKNESS_MEAN_THRESHOLD = 55; // 0-255 aralığında; altı "çok karanlık" sayılır
const BLUR_STDDEV_THRESHOLD = 12; // düşük standart sapma = düşük kontrast/olası bulanıklık

/**
 * Fiş/fatura fotoğrafını OCR okunabilirliğini bozmadan optimize eder:
 * uzun kenarı 2200px'e sabitler (küçültmez), WebP'e çevirir ve bir
 * thumbnail üretir. Ayrıca temel kalite uyarıları (karanlık/bulanık) üretir.
 * Perspektif düzeltme ve kenar tespiti bu sürümde uygulanmamıştır (bkz.
 * detectDocumentEdges) — ileride bir CV kütüphanesiyle genişletilebilir.
 */
export async function optimizeDocumentImage(inputBuffer: Buffer): Promise<ImageOptimizationResult> {
  const rotated = sharp(inputBuffer).rotate(); // EXIF yönlendirmesini uygular
  const metadata = await rotated.metadata();
  const originalWidth = metadata.width ?? 0;
  const originalHeight = metadata.height ?? 0;

  const longestSide = Math.max(originalWidth, originalHeight);
  const shouldDownscale = longestSide > OPTIMIZED_IMAGE_MAX_DIMENSION;

  const optimizedPipeline = shouldDownscale
    ? rotated.clone().resize({
        width: originalWidth >= originalHeight ? OPTIMIZED_IMAGE_MAX_DIMENSION : undefined,
        height: originalHeight > originalWidth ? OPTIMIZED_IMAGE_MAX_DIMENSION : undefined,
        fit: "inside",
        withoutEnlargement: true,
      })
    : rotated.clone();

  const optimizedBuffer = await optimizedPipeline.webp({ quality: OPTIMIZED_IMAGE_QUALITY }).toBuffer();
  const optimizedMeta = await sharp(optimizedBuffer).metadata();

  const thumbnailBuffer = await rotated
    .clone()
    .resize({ width: THUMBNAIL_MAX_WIDTH, withoutEnlargement: true })
    .webp({ quality: THUMBNAIL_QUALITY })
    .toBuffer();
  const thumbnailMeta = await sharp(thumbnailBuffer).metadata();

  const qualityWarnings = await detectQualityWarnings(rotated);

  return {
    optimized: {
      buffer: optimizedBuffer,
      contentType: "image/webp",
      width: optimizedMeta.width ?? 0,
      height: optimizedMeta.height ?? 0,
    },
    thumbnail: {
      buffer: thumbnailBuffer,
      contentType: "image/webp",
      width: thumbnailMeta.width ?? 0,
      height: thumbnailMeta.height ?? 0,
    },
    originalWidth,
    originalHeight,
    qualityWarnings,
  };
}

async function detectQualityWarnings(pipeline: sharp.Sharp): Promise<ImageQualityWarning[]> {
  const warnings: ImageQualityWarning[] = [];
  const stats = await pipeline.clone().greyscale().stats();
  const channel = stats.channels[0];

  if (channel) {
    if (channel.mean < DARKNESS_MEAN_THRESHOLD) {
      warnings.push("too_dark");
    }
    if (channel.stdev < BLUR_STDDEV_THRESHOLD) {
      warnings.push("too_blurry");
    }
  }

  return warnings;
}

/**
 * HEIC/HEIF görsellerini sharp'ın işleyebileceği bir formata çevirir.
 * Not: sharp'ın önceden derlenmiş (prebuilt) sürümleri lisans kısıtlaması
 * nedeniyle HEIC kod çözücüsü içermeyebilir; üretimde `heic-convert` gibi
 * bir kütüphane veya libvips'in HEIF destekli derlemesi gerekebilir.
 */
export async function ensureNonHeicBuffer(buffer: Buffer, mimeType: string): Promise<Buffer> {
  if (mimeType !== "image/heic" && mimeType !== "image/heif") {
    return buffer;
  }
  try {
    return await sharp(buffer).toFormat("jpeg").toBuffer();
  } catch (error) {
    throw new Error(
      "HEIC dosyası işlenemedi. Sunucuda HEIF destekli libvips veya heic-convert kurulu olmalı.",
    );
  }
}
