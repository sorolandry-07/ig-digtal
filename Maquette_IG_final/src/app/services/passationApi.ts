import { apiRequest } from "./apiClient";
import type {
  Passation,
  PassationPreparationRecord,
  PassationPreparationDoc,
  PassationProgrammationRecord,
  PassationRealisationRecord,
  PassationAttachment,
  PassationPVRecord,
} from "../context/AppContext";

async function one<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await apiRequest<{ data: T }>(path, options);
  return res.data;
}

async function many<T>(path: string): Promise<T[]> {
  const res = await apiRequest<{ data: T[] }>(path);
  return res.data;
}

export const passationApi = {
  listPassations: () => many<Passation>("/passations"),
  createPassation: (input: { sortant: string; entrant: string; saisineFileName?: string | null; saisineFileDataUrl?: string | null }) =>
    one<Passation>("/passations", { method: "POST", body: JSON.stringify(input) }),
  traiterPassation: (
    ref: string,
    updates: { sortantFonction: string; entrantFonction: string; motif: string; dateSouhaitee: string; observationsIG: string }
  ) => one<Passation>(`/passations/${ref}/traiter`, { method: "POST", body: JSON.stringify(updates) }),
  deletePassation: (ref: string) => apiRequest<void>(`/passations/${ref}`, { method: "DELETE" }),

  listPreparations: () => many<PassationPreparationRecord>("/passation-preparations"),
  savePreparation: (ref: string, files: PassationPreparationDoc[]) =>
    one<PassationPreparationRecord>(`/passations/${ref}/preparation`, { method: "PUT", body: JSON.stringify({ files }) }),

  listProgrammations: () => many<PassationProgrammationRecord>("/passation-programmations"),
  saveProgrammation: (ref: string, updates: { date: string; heure: string; lieu: string; inspectorIds: number[] }) =>
    one<PassationProgrammationRecord>(`/passations/${ref}/programmation`, { method: "PUT", body: JSON.stringify(updates) }),
  sendProgrammationNote: (ref: string) =>
    one<PassationProgrammationRecord>(`/passations/${ref}/programmation/notifier`, { method: "POST" }),

  listRealisations: () => many<PassationRealisationRecord>("/passation-realisations"),
  saveRealisation: (ref: string, updates: Partial<Omit<PassationRealisationRecord, "passationRef">>) =>
    one<PassationRealisationRecord>(`/passations/${ref}/realisation`, { method: "PUT", body: JSON.stringify(updates) }),
  closeRealisation: (ref: string) =>
    one<PassationRealisationRecord>(`/passations/${ref}/realisation/cloturer`, { method: "POST" }),

  listAttachments: () => many<PassationAttachment>("/passation-attachments"),
  addAttachment: (ref: string, input: { fileName: string; dataUrl: string; caption?: string; isPhoto?: boolean }) =>
    one<PassationAttachment>(`/passations/${ref}/attachments`, { method: "POST", body: JSON.stringify(input) }),

  listPVs: () => many<PassationPVRecord>("/passation-pv"),
  savePVDraft: (ref: string, updates: { content: string; fileName: string | null; fileDataUrl: string | null }) =>
    one<PassationPVRecord>(`/passations/${ref}/pv`, { method: "PUT", body: JSON.stringify(updates) }),
  submitPVToIG: (ref: string) => one<PassationPVRecord>(`/passations/${ref}/pv/soumettre`, { method: "POST" }),
  signPV: (ref: string, finalFileName: string, finalFileDataUrl: string | null, signatureDataUrl: string) =>
    one<PassationPVRecord>(`/passations/${ref}/pv/signer`, {
      method: "POST",
      body: JSON.stringify({ finalFileName, finalFileDataUrl, signatureDataUrl }),
    }),
  transmitPVToDircab: (ref: string) => one<PassationPVRecord>(`/passations/${ref}/pv/transmettre`, { method: "POST" }),
};
