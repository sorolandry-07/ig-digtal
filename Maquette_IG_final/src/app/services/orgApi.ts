import { apiRequest } from "./apiClient";
import type {
  OrgDemand,
  OrgPlanning,
  OrgMeetingRecord,
  OrgMeetingPhoto,
  OrgReport,
} from "../context/AppContext";

async function one<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await apiRequest<{ data: T }>(path, options);
  return res.data;
}

async function many<T>(path: string): Promise<T[]> {
  const res = await apiRequest<{ data: T[] }>(path);
  return res.data;
}

export const orgApi = {
  listDemands: () => many<OrgDemand>("/demandes"),
  createDemand: (input: { org: string; objet: string; date: string; requestFileName?: string | null; requestFileDataUrl?: string | null }) =>
    one<OrgDemand>("/demandes", { method: "POST", body: JSON.stringify(input) }),
  attributeDemand: (ref: string, body: { service: string; comment: string }) =>
    one<OrgDemand>(`/demandes/${ref}/attribuer`, { method: "POST", body: JSON.stringify(body) }),
  setDemandMode: (ref: string, mode: "ig" | "designe", inspectorIds: number[]) =>
    one<OrgDemand>(`/demandes/${ref}/mode`, { method: "POST", body: JSON.stringify({ mode, inspectorIds }) }),
  deleteDemand: (ref: string) => apiRequest<void>(`/demandes/${ref}`, { method: "DELETE" }),

  listPlannings: () => many<OrgPlanning>("/org-planifications"),
  savePlanning: (ref: string, updates: Partial<Omit<OrgPlanning, "demandRef">>) =>
    one<OrgPlanning>(`/demandes/${ref}/planification`, { method: "PUT", body: JSON.stringify(updates) }),

  listMeetingRecords: () => many<OrgMeetingRecord>("/org-rencontres"),
  saveMeetingRecord: (ref: string, updates: Partial<Omit<OrgMeetingRecord, "demandRef">>) =>
    one<OrgMeetingRecord>(`/demandes/${ref}/rencontre`, { method: "PUT", body: JSON.stringify(updates) }),
  closeMeeting: (ref: string) => one<OrgMeetingRecord>(`/demandes/${ref}/rencontre/cloturer`, { method: "POST" }),

  listMeetingPhotos: () => many<OrgMeetingPhoto>("/org-rencontre-photos"),
  addMeetingPhoto: (ref: string, body: { fileName: string; dataUrl: string; caption?: string }) =>
    one<OrgMeetingPhoto>(`/demandes/${ref}/rencontre/photos`, { method: "POST", body: JSON.stringify(body) }),

  listReports: () => many<OrgReport>("/org-comptes-rendus"),
  saveReportDraft: (ref: string, updates: { content: string; fileName: string | null; fileDataUrl: string | null }) =>
    one<OrgReport>(`/demandes/${ref}/compte-rendu`, { method: "PUT", body: JSON.stringify(updates) }),
  submitReportToIG: (ref: string) => one<OrgReport>(`/demandes/${ref}/compte-rendu/soumettre`, { method: "POST" }),
  signReport: (ref: string, signatureDataUrl: string) =>
    one<OrgReport>(`/demandes/${ref}/compte-rendu/signer`, { method: "POST", body: JSON.stringify({ signatureDataUrl }) }),
  transmitReport: (ref: string) => one<OrgReport>(`/demandes/${ref}/compte-rendu/transmettre`, { method: "POST" }),
};
