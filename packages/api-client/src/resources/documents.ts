import type {
  DocumentRecord,
  DocumentStatusResponse,
  UploadSessionRequest,
  UploadSessionResponse,
} from "@garantitakip/types";
import type { ApiClient } from "../http";

export function createDocumentsResource(client: ApiClient) {
  return {
    createUploadSession: (input: UploadSessionRequest) =>
      client.post<UploadSessionResponse>("/api/documents/upload-session", input),
    process: (documentId: string) =>
      client.post<{ ocrStatus: string }>(`/api/documents/${documentId}/process`),
    get: (documentId: string) => client.get<DocumentRecord>(`/api/documents/${documentId}`),
    getStatus: (documentId: string) =>
      client.get<DocumentStatusResponse>(`/api/documents/${documentId}/status`),
    confirm: (documentId: string, body: Record<string, unknown>) =>
      client.post<DocumentRecord>(`/api/documents/${documentId}/confirm`, body),
  };
}
