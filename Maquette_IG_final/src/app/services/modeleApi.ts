import { apiRequest } from "./apiClient";

export interface ModeleDocument {
  id: string;
  nom: string;
  categorie: string;
  fileName: string | null;
  dataUrl: string | null;
  mimeType: string | null;
  creeParNom: string | null;
  updatedAt: string;
}

async function one<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await apiRequest<{ data: T }>(path, options);
  return res.data;
}

async function many<T>(path: string): Promise<T[]> {
  const res = await apiRequest<{ data: T[] }>(path);
  return res.data;
}

export const modeleApi = {
  listModeles: () => many<ModeleDocument>("/modeles-documents"),
  createModele: (input: { nom: string; categorie: string; fileName: string; fileDataUrl: string }) =>
    one<ModeleDocument>("/modeles-documents", { method: "POST", body: JSON.stringify(input) }),
  updateModele: (id: string, updates: { nom?: string; categorie?: string; fileName?: string | null; fileDataUrl?: string | null }) =>
    one<ModeleDocument>(`/modeles-documents/${id}`, { method: "PATCH", body: JSON.stringify(updates) }),
  deleteModele: (id: string) => apiRequest<void>(`/modeles-documents/${id}`, { method: "DELETE" }),
};
