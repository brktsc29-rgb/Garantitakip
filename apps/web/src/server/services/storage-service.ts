import { buildDocumentStoragePath, type DocumentAssetKind } from "@garantitakip/domain";
import { STORAGE_BUCKET_WARRANTY_DOCUMENTS, SIGNED_URL_EXPIRY_SECONDS } from "@garantitakip/types";
import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Storage yollarını ve imzalı URL'leri yöneten servis. Kullanıcının kendi
 * Supabase client'ı (cookie veya bearer token ile kimliklendirilmiş)
 * kullanılır; storage RLS politikaları bu client üzerinden otomatik uygulanır.
 * Service role burada gerekmez.
 */
export function buildStoragePath(params: {
  userId: string;
  documentId: string;
  kind: DocumentAssetKind;
}) {
  return buildDocumentStoragePath(params);
}

export async function createSignedUploadUrl(supabase: SupabaseClient, path: string) {
  const { data, error } = await supabase.storage
    .from(STORAGE_BUCKET_WARRANTY_DOCUMENTS)
    .createSignedUploadUrl(path);

  if (error || !data) {
    throw new Error(`İmzalı yükleme URL'i oluşturulamadı: ${error?.message}`);
  }

  return data;
}

/** Belge görüntüleme için ~10 dakika geçerli imzalı URL üretir (bkz. spec §8). */
export async function createSignedViewUrl(supabase: SupabaseClient, path: string) {
  const { data, error } = await supabase.storage
    .from(STORAGE_BUCKET_WARRANTY_DOCUMENTS)
    .createSignedUrl(path, SIGNED_URL_EXPIRY_SECONDS);

  if (error || !data) {
    return null;
  }

  return data.signedUrl;
}

/**
 * Birden fazla thumbnail için TEK istekte imzalı URL üretir (liste
 * ekranlarında N ayrı signed-URL isteği yerine). path -> signedUrl haritası döner.
 */
export async function createSignedViewUrls(supabase: SupabaseClient, paths: string[]) {
  const result = new Map<string, string>();
  if (paths.length === 0) return result;

  const { data, error } = await supabase.storage
    .from(STORAGE_BUCKET_WARRANTY_DOCUMENTS)
    .createSignedUrls(paths, SIGNED_URL_EXPIRY_SECONDS);

  if (error || !data) return result;

  for (const entry of data) {
    if (entry.signedUrl && entry.path) {
      result.set(entry.path, entry.signedUrl);
    }
  }
  return result;
}

export async function uploadOptimizedAsset(
  supabase: SupabaseClient,
  path: string,
  buffer: Buffer,
  contentType: string,
) {
  const { error } = await supabase.storage
    .from(STORAGE_BUCKET_WARRANTY_DOCUMENTS)
    .upload(path, buffer, { contentType, upsert: true });

  if (error) {
    throw new Error(`Dosya yüklenemedi: ${error.message}`);
  }
}

export async function downloadStorageAsset(supabase: SupabaseClient, path: string) {
  const { data, error } = await supabase.storage
    .from(STORAGE_BUCKET_WARRANTY_DOCUMENTS)
    .download(path);

  if (error || !data) {
    throw new Error(`Dosya indirilemedi: ${error?.message}`);
  }

  return Buffer.from(await data.arrayBuffer());
}
