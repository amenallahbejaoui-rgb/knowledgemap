import axios from "axios";
import type {
  DocumentAnalysisResponse,
  DocumentItem,
} from "../types";

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api",
  timeout: 15_000,
  headers: {
    Accept: "application/json",
  },
});

export async function fetchDocuments(): Promise<DocumentItem[]> {
  const response = await apiClient.get<DocumentItem[]>("/documents");
  return response.data;
}

export async function uploadDocument(file: File): Promise<DocumentItem> {
  const form = new FormData();
  form.append("file", file);
  const response = await apiClient.post<DocumentItem>("/documents", form);
  return response.data;
}

export async function fetchDocumentAnalysis(
  documentId: string
): Promise<DocumentAnalysisResponse> {
  const response = await apiClient.get<DocumentAnalysisResponse>(
    `/documents/${encodeURIComponent(documentId)}/analysis`
  );
  return response.data;
}

export async function removeDocument(documentId: string): Promise<void> {
  await apiClient.delete(`/documents/${encodeURIComponent(documentId)}`);
}

export function getApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError<{ detail?: unknown }>(error)) {
    const detail = error.response?.data?.detail;
    if (typeof detail === "string") return detail;
    if (error.code === "ERR_NETWORK") {
      return "Could not reach the KnowledgeMap API. Start the FastAPI server and try again.";
    }
    return error.message;
  }

  return error instanceof Error
    ? error.message
    : "An unexpected error occurred.";
}
