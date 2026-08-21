import { apiRequest } from "./apiClient";
import type {
  Mission,
  MissionDispatch,
  DocumentSubmission,
  FieldPhoto,
  FieldNote,
  MissionReport,
  StructureAvis,
  Structure,
  PrefetNotification,
} from "../context/AppContext";

async function one<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await apiRequest<{ data: T }>(path, options);
  return res.data;
}

async function many<T>(path: string): Promise<T[]> {
  const res = await apiRequest<{ data: T[] }>(path);
  return res.data;
}

export const missionApi = {
  listStructures: () => many<Structure>("/structures"),

  listMissions: () => many<Mission>("/missions"),
  createMission: (input: {
    structure?: string;
    intitule?: string;
    type: string;
    origine?: string;
    caractere?: string;
    priorite?: string;
    objectifs?: string;
    team?: string;
    status?: string;
    debut?: string;
    fin?: string;
  }) => one<Mission>("/missions", { method: "POST", body: JSON.stringify(input) }),
  updateMission: (ref: string, updates: Record<string, unknown>) =>
    one<Mission>(`/missions/${ref}`, { method: "PATCH", body: JSON.stringify(updates) }),
  deleteMission: (ref: string) => apiRequest<void>(`/missions/${ref}`, { method: "DELETE" }),

  listDispatches: () => many<MissionDispatch>("/mission-dispatches"),
  recordDispatch: (ref: string, body: { recipient?: string; signatureDataUrl?: string | null; letterContent?: unknown }) =>
    one<MissionDispatch>(`/missions/${ref}/courrier`, { method: "POST", body: JSON.stringify(body) }),

  listSubmissions: () => many<DocumentSubmission>("/mission-soumissions"),
  addSubmission: (ref: string, files: { label?: string; fileName: string; dataUrl: string | null }[]) =>
    one<DocumentSubmission>(`/missions/${ref}/soumissions`, { method: "POST", body: JSON.stringify({ files }) }),
  forwardSubmission: (id: string) => one<DocumentSubmission>(`/mission-soumissions/${id}/transmettre`, { method: "POST" }),

  listPhotos: () => many<FieldPhoto>("/mission-photos"),
  addFieldPhoto: (ref: string, body: { fileName: string; dataUrl: string; caption?: string }) =>
    one<FieldPhoto>(`/missions/${ref}/photos`, { method: "POST", body: JSON.stringify(body) }),

  listNotes: () => many<FieldNote>("/mission-notes"),
  addFieldNote: (ref: string, text: string) =>
    one<FieldNote>(`/missions/${ref}/notes`, { method: "POST", body: JSON.stringify({ text }) }),

  listReports: () => many<MissionReport>("/mission-rapports"),
  saveReportDraft: (ref: string, updates: { content?: string; fileName?: string | null; fileDataUrl?: string | null }) =>
    one<MissionReport>(`/missions/${ref}/rapport`, { method: "PUT", body: JSON.stringify(updates) }),
  submitReport: (ref: string) => one<MissionReport>(`/missions/${ref}/rapport/soumettre`, { method: "POST" }),
  requestReportCorrection: (ref: string, note: string) =>
    one<MissionReport>(`/missions/${ref}/rapport/corrections`, { method: "POST", body: JSON.stringify({ note }) }),
  signAndSendReport: (ref: string, signatureDataUrl: string) =>
    one<MissionReport>(`/missions/${ref}/rapport/signer`, { method: "POST", body: JSON.stringify({ signatureDataUrl }) }),

  listAvis: () => many<StructureAvis>("/structure-avis"),
  saveAvisDraft: (ref: string, fileName: string, fileDataUrl: string) =>
    one<StructureAvis>(`/missions/${ref}/avis`, { method: "PUT", body: JSON.stringify({ fileName, fileDataUrl }) }),
  sendAvis: (ref: string) => one<StructureAvis>(`/missions/${ref}/avis/envoyer`, { method: "POST" }),
  archiveAvis: (ref: string) => one<StructureAvis>(`/missions/${ref}/avis/archiver`, { method: "POST" }),

  listPrefetNotifications: () => many<PrefetNotification>("/prefet-notifications"),
  notifyPrefet: (ref: string) => one<PrefetNotification>(`/missions/${ref}/notifier-prefet`, { method: "POST" }),
  savePrefetAvis: (ref: string, fileName: string, fileDataUrl: string) =>
    one<PrefetNotification>(`/missions/${ref}/prefet-avis`, { method: "POST", body: JSON.stringify({ fileName, fileDataUrl }) }),
  sendPrefetAvis: (ref: string) => one<PrefetNotification>(`/missions/${ref}/prefet-avis/envoyer`, { method: "POST" }),
};
