import React, { createContext, useContext, useState, useEffect } from "react";
import { apiClient, getToken, type ApiUser } from "../services/apiClient";
import { missionApi } from "../services/missionApi";
import { orgApi } from "../services/orgApi";
import { passationApi } from "../services/passationApi";
import { inspecteurApi } from "../services/inspecteurApi";
import { notificationApi } from "../services/notificationApi";

// Types definition
export type MissionStatus = "Créée" | "En préparation" | "Sur le terrain" | "Rapport en attente" | "Validée" | "Archivée";

export interface Mission {
  ref: string;
  structure: string;
  intitule?: string | null;
  type: string;
  origine?: string | null;
  caractere?: string | null;
  priorite?: string | null;
  objectifs?: string | null;
  team: string;
  inspectorIds?: number[];
  chefId?: number | null;
  chefNom?: string | null;
  status: MissionStatus;
  debut: string;
  fin?: string | null;
  progress: number;
  structureAddress?: string;
  structureResponsable?: string;
  structureVisitDate?: string;
}

export interface MissionDispatch {
  missionRef: string;
  structure: string;
  recipient: string;
  sentAt: string;
  signatureName: string | null;
  signatureDataUrl: string | null;
  letterContent?: {
    missionType: string;
    missionVisitDate: string;
    instructionRef: string;
    nbInspectors: number;
    delayDays: number;
    deadlineDate: string;
    requestedDocs: { label: string }[];
  };
}

export interface DocumentSubmission {
  id: string;
  missionRef: string;
  structure: string;
  sentAt: string;
  files: { label: string; fileName: string; dataUrl: string | null }[];
  forwarded: boolean;
  forwardedAt: string | null;
}

export interface FieldPhoto {
  id: string;
  missionRef: string;
  fileName: string;
  dataUrl: string;
  caption: string;
  createdAt: string;
}

export interface FieldNote {
  id: string;
  missionRef: string;
  text: string;
  createdAt: string;
}

export type ReportStatus = "brouillon" | "soumis" | "corrections_demandees" | "envoye_structure";

export interface MissionReport {
  missionRef: string;
  structure: string;
  content: string;
  fileName: string | null;
  fileDataUrl: string | null;
  status: ReportStatus;
  updatedAt: string;
  submittedAt: string | null;
  correctionNote: string | null;
  signatureDataUrl: string | null;
  signedAt: string | null;
  sentToStructureAt: string | null;
}

export interface StructureAvis {
  missionRef: string;
  structure: string;
  fileName: string;
  fileDataUrl: string | null;
  uploadedAt: string;
  sentAt: string | null;
  archived: boolean;
  archivedAt: string | null;
}

export interface PrefetNotification {
  missionRef: string;
  structure: string;
  prefetNom: string | null;
  notifiedAt: string | null;
  intitule: string | null;
  type: string | null;
  origine: string | null;
  caractere: string | null;
  priorite: string | null;
  objectifs: string | null;
  dateDebut: string | null;
  dateFin: string | null;
  visitDate: string | null;
  visitAddress: string | null;
  team: string | null;
  avisFileName: string | null;
  avisFileDataUrl: string | null;
  avisSentAt: string | null;
}

export type OrgDemandStatus = "Reçue" | "Attribuée" | "Planifiée" | "En cours" | "Traitée";

export interface OrgDemand {
  ref: string;
  org: string;
  date: string;
  objet: string;
  status: OrgDemandStatus;
  inspectors: string;
  autoAck: boolean;
  requestFileName?: string | null;
  requestFileDataUrl?: string | null;
  service?: string | null;
  attributionComment?: string | null;
  attributedAt?: string | null;
  mode?: "ig" | "designe" | null;
  designatedInspectorIds?: number[];
}

export interface OrgPlanning {
  demandRef: string;
  date: string;
  heure: string;
  room: string;
  orderOfDay: string;
}

export interface OrgMeetingRecord {
  demandRef: string;
  engagements: { id: number; label: string; responsable: string; echeance: string; statut: string }[];
  presentIG: boolean;
  presentInspectors: string[];
  presentSyndicat: string[];
  notes: string;
  closedAt: string | null;
}

export interface OrgMeetingPhoto {
  id: string;
  demandRef: string;
  fileName: string;
  dataUrl: string;
  caption: string;
  createdAt: string;
}

export type OrgReportStatus = "brouillon" | "soumis_ig" | "signe_transmis";

export interface OrgReport {
  demandRef: string;
  content: string;
  fileName: string | null;
  fileDataUrl: string | null;
  status: OrgReportStatus;
  updatedAt: string;
  submittedAt: string | null;
  signatureDataUrl: string | null;
  signedAt: string | null;
  transmittedAt: string | null;
}

export interface AppNotification {
  id: string;
  role: "ig" | "inspector" | "structure" | "syndicat" | "dircab" | "prefet";
  userId?: number | null;
  message: string;
  createdAt: string;
  read: boolean;
  demandRef?: string;
  passationRef?: string;
  missionRef?: string;
}

export type PassationStatus = "En cours" | "Traitée" | "Programmée" | "Réalisée" | "Archivée";

export interface Passation {
  ref: string;
  sortant: string;
  entrant: string;
  date: string;
  status: PassationStatus;
  alerte: boolean;
  motif?: string | null;
  objet?: string | null;
  saisineFileName?: string | null;
  saisineFileDataUrl?: string | null;
  sortantFonction?: string | null;
  entrantFonction?: string | null;
  dateSouhaitee?: string | null;
  observationsIG?: string | null;
  traiteeAt?: string | null;
  inspectorIds?: number[];
}

export interface PassationPreparationDoc {
  id: string;
  fileName: string;
  dataUrl: string | null;
}

export interface PassationPreparationRecord {
  passationRef: string;
  files: PassationPreparationDoc[];
  completedAt: string | null;
}

export interface PassationProgrammationRecord {
  passationRef: string;
  date: string;
  heure: string;
  lieu: string;
  noteSentAt: string | null;
}

export type PassationPresenceStatus = "present" | "absent" | "represente";

export interface PassationParticipant {
  id: number;
  role: string;
  nom: string;
  status: PassationPresenceStatus;
}

export interface PassationRealisationStep {
  id: number;
  label: string;
  done: boolean;
}

export interface PassationRealisationRecord {
  passationRef: string;
  participants: PassationParticipant[];
  steps: PassationRealisationStep[];
  notes: string;
  closedAt: string | null;
}

export interface PassationAttachment {
  id: string;
  passationRef: string;
  fileName: string;
  dataUrl: string;
  caption: string;
  isPhoto: boolean;
  createdAt: string;
}

export type PassationPVStatus = "brouillon" | "soumis_ig" | "signe_ig" | "transmis";

export interface PassationPVRecord {
  passationRef: string;
  content: string;
  fileName: string | null;
  fileDataUrl: string | null;
  status: PassationPVStatus;
  submittedAt: string | null;
  finalFileName: string | null;
  finalFileDataUrl: string | null;
  igSignatureDataUrl: string | null;
  signedByIGAt: string | null;
  transmittedAt: string | null;
}

export type InspectorStatus = "Disponible" | "En mission" | "En congé";

export interface Inspector {
  id: number;
  initials: string;
  nom: string;
  grade: string;
  specialite: string;
  status: InspectorStatus;
  missions: number;
  region: string;
}

export type StructureStatus = "Jamais inspectée" | "Inspection en cours" | "Inspectée" | "À planifier";

export interface Structure {
  id: number;
  nom: string;
  type: string;
  responsable: string;
  region: string;
  derniereInsp: string;
  prochaineInsp: string;
  status: StructureStatus;
  alerte: boolean;
}

interface AppContextType {
  missions: Mission[];
  addMission: (input: {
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
  }) => Promise<Mission>;
  updateMission: (ref: string, updates: Partial<Mission>) => Promise<void>;
  deleteMission: (ref: string) => Promise<void>;
  currentMissionRef: string | null;
  setCurrentMissionRef: (ref: string | null) => void;
  currentMission: Mission | null;
  dispatches: MissionDispatch[];
  recordDispatch: (dispatch: MissionDispatch) => Promise<void>;

  submissions: DocumentSubmission[];
  addSubmission: (submission: Omit<DocumentSubmission, "id" | "forwarded" | "forwardedAt">) => Promise<void>;
  forwardSubmission: (id: string) => Promise<void>;

  fieldPhotos: FieldPhoto[];
  addFieldPhoto: (photo: Omit<FieldPhoto, "id" | "createdAt">) => Promise<void>;
  fieldNotes: FieldNote[];
  addFieldNote: (missionRef: string, text: string) => Promise<void>;

  reports: MissionReport[];
  saveReportDraft: (missionRef: string, structure: string, updates: { content: string; fileName: string | null; fileDataUrl: string | null }) => Promise<void>;
  submitReport: (missionRef: string) => Promise<void>;
  requestReportCorrection: (missionRef: string, note: string) => Promise<void>;
  signAndSendReport: (missionRef: string, signatureDataUrl: string) => Promise<void>;

  avisList: StructureAvis[];
  saveAvisDraft: (missionRef: string, structure: string, fileName: string, fileDataUrl: string | null) => Promise<void>;
  sendAvis: (missionRef: string) => Promise<void>;
  archiveAvis: (missionRef: string) => Promise<void>;

  prefetNotifications: PrefetNotification[];
  refreshPrefetNotifications: () => Promise<void>;
  notifyPrefet: (missionRef: string) => Promise<void>;
  savePrefetAvis: (missionRef: string, fileName: string, fileDataUrl: string) => Promise<void>;
  sendPrefetAvis: (missionRef: string) => Promise<void>;

  demands: OrgDemand[];
  addDemand: (input: { org: string; objet: string; date: string; requestFileName?: string | null; requestFileDataUrl?: string | null }) => Promise<OrgDemand>;
  updateDemand: (ref: string, updates: Partial<OrgDemand>) => void;
  deleteDemand: (ref: string) => Promise<void>;
  currentDemandRef: string | null;
  setCurrentDemandRef: (ref: string | null) => void;
  currentDemand: OrgDemand | null;
  attributeDemand: (ref: string, updates: { service: string; comment: string }) => Promise<void>;
  setDemandMode: (ref: string, mode: "ig" | "designe", inspectorIds: number[]) => Promise<void>;

  orgPlannings: OrgPlanning[];
  savePlanning: (demandRef: string, updates: Partial<Omit<OrgPlanning, "demandRef">>) => Promise<void>;

  orgMeetingRecords: OrgMeetingRecord[];
  saveMeetingRecord: (demandRef: string, updates: Partial<Omit<OrgMeetingRecord, "demandRef">>) => Promise<void>;
  orgMeetingPhotos: OrgMeetingPhoto[];
  addOrgMeetingPhoto: (photo: Omit<OrgMeetingPhoto, "id" | "createdAt">) => Promise<void>;
  closeMeeting: (demandRef: string) => Promise<void>;

  orgReports: OrgReport[];
  saveOrgReportDraft: (demandRef: string, updates: { content: string; fileName: string | null; fileDataUrl: string | null }) => Promise<void>;
  submitOrgReportToIG: (demandRef: string) => Promise<void>;
  signOrgReport: (demandRef: string, signatureDataUrl: string) => Promise<void>;
  transmitOrgReport: (demandRef: string) => Promise<void>;

  notifications: AppNotification[];
  addNotification: (n: Omit<AppNotification, "id" | "createdAt" | "read">) => Promise<void>;
  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: (role: string) => Promise<void>;

  passations: Passation[];
  addPassation: (input: { sortant: string; entrant: string; saisineFileName?: string | null; saisineFileDataUrl?: string | null }) => Promise<Passation>;
  deletePassation: (ref: string) => Promise<void>;
  currentPassationRef: string | null;
  setCurrentPassationRef: (ref: string | null) => void;
  currentPassation: Passation | null;
  traiterPassation: (ref: string, updates: { sortantFonction: string; entrantFonction: string; motif: string; dateSouhaitee: string; observationsIG: string }) => Promise<void>;

  passationPreparations: PassationPreparationRecord[];
  submitPassationPreparation: (passationRef: string, files: PassationPreparationDoc[]) => Promise<void>;

  passationProgrammations: PassationProgrammationRecord[];
  saveProgrammation: (passationRef: string, updates: { date: string; heure: string; lieu: string; inspectorIds: number[] }) => Promise<void>;
  sendProgrammationNote: (passationRef: string) => Promise<void>;

  passationRealisations: PassationRealisationRecord[];
  saveRealisation: (passationRef: string, updates: Partial<Omit<PassationRealisationRecord, "passationRef">>) => Promise<void>;
  closeRealisation: (passationRef: string) => Promise<void>;

  passationAttachments: PassationAttachment[];
  addPassationAttachment: (a: Omit<PassationAttachment, "id" | "createdAt">) => Promise<void>;

  passationPVs: PassationPVRecord[];
  savePassationPVDraft: (passationRef: string, updates: { content: string; fileName: string | null; fileDataUrl: string | null }) => Promise<void>;
  submitPassationPVToIG: (passationRef: string) => Promise<void>;
  signPassationPV: (passationRef: string, finalFileName: string, finalFileDataUrl: string | null, signatureDataUrl: string) => Promise<void>;
  transmitPassationPVToDircab: (passationRef: string) => Promise<void>;

  inspectors: Inspector[];
  
  structures: Structure[];
  currentStructureId: number | null;
  setCurrentStructureId: (id: number | null) => void;

  user: { id: number; name: string; role: string } | null;
  authLoading: boolean;
  login: (apiUser: ApiUser) => void;
  logout: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Initial mock data
// Passation de service n'est pas encore branché à l'API (module encore en mock côté
// frontend) : quelques dossiers de démonstration couvrant chaque statut, pour que les
// écrans ne soient jamais vides pendant les démonstrations/tests.
const PDF_PLACEHOLDER = "data:application/pdf;base64,JVBERi0=";
const SIG_PLACEHOLDER = "data:image/png;base64,iVBORw0KGgo=";

const INITIAL_PASSATIONS: Passation[] = [
  {
    ref: "PC-2026-101", sortant: "M. Kader Diabaté", entrant: "Mme Aïcha Koné", date: "14 août 2026",
    status: "En cours", alerte: false, saisineFileName: "saisine_diabate_kone.pdf", saisineFileDataUrl: PDF_PLACEHOLDER,
  },
  {
    ref: "PC-2026-098", sortant: "M. Bakary Sanogo", entrant: "M. Yves N'Guessan", date: "05 août 2026",
    status: "Traitée", alerte: false, motif: "Retraite", sortantFonction: "Directeur Régional",
    entrantFonction: "Directeur Régional désigné", dateSouhaitee: "2026-08-25",
    observationsIG: "Passation à organiser avant la fin du mois d'août.",
    traiteeAt: "2026-08-07T09:30:00.000Z", saisineFileName: "saisine_sanogo_nguessan.pdf", saisineFileDataUrl: PDF_PLACEHOLDER,
  },
  {
    ref: "PC-2026-094", sortant: "Mme Fatou Sylla", entrant: "M. Ismaël Ouédraogo", date: "22 juillet 2026",
    status: "Programmée", alerte: false, motif: "Mutation", sortantFonction: "Chef de Service",
    entrantFonction: "Chef de Service désigné", dateSouhaitee: "2026-08-18",
    observationsIG: "RAS.", traiteeAt: "2026-07-24T11:00:00.000Z",
    saisineFileName: "saisine_sylla_ouedraogo.pdf", saisineFileDataUrl: PDF_PLACEHOLDER, inspectorIds: [1, 3],
  },
  {
    ref: "PC-2026-087", sortant: "M. Étienne Kouassi", entrant: "Mme Ramata Cissé", date: "10 juillet 2026",
    status: "Réalisée", alerte: false, motif: "Fin de mandat", sortantFonction: "Directeur Régional",
    entrantFonction: "Directeur Régional désigné", dateSouhaitee: "2026-07-28",
    observationsIG: "RAS.", traiteeAt: "2026-07-11T08:45:00.000Z",
    saisineFileName: "saisine_kouassi_cisse.pdf", saisineFileDataUrl: PDF_PLACEHOLDER, inspectorIds: [2, 5],
  },
  {
    ref: "PC-2026-080", sortant: "M. Gérard Yao", entrant: "Mme Salimata Traoré", date: "18 juin 2026",
    status: "Archivée", alerte: false, motif: "Mutation", sortantFonction: "Directeur Régional",
    entrantFonction: "Directeur Régional désigné", dateSouhaitee: "2026-07-02",
    observationsIG: "Dossier clos.", traiteeAt: "2026-06-19T10:15:00.000Z",
    saisineFileName: "saisine_yao_traore.pdf", saisineFileDataUrl: PDF_PLACEHOLDER, inspectorIds: [3, 6],
  },
];

const INITIAL_PASSATION_PREPARATIONS: PassationPreparationRecord[] = [
  { passationRef: "PC-2026-094", completedAt: "2026-07-25T09:00:00.000Z", files: [
    { id: "PPD-1", fileName: "inventaire_biens.pdf", dataUrl: PDF_PLACEHOLDER },
    { id: "PPD-2", fileName: "etat_caisse.pdf", dataUrl: PDF_PLACEHOLDER },
  ] },
  { passationRef: "PC-2026-087", completedAt: "2026-07-12T09:00:00.000Z", files: [
    { id: "PPD-3", fileName: "inventaire_biens.pdf", dataUrl: PDF_PLACEHOLDER },
  ] },
  { passationRef: "PC-2026-080", completedAt: "2026-06-20T09:00:00.000Z", files: [
    { id: "PPD-4", fileName: "inventaire_biens.pdf", dataUrl: PDF_PLACEHOLDER },
    { id: "PPD-5", fileName: "etat_caisse.pdf", dataUrl: PDF_PLACEHOLDER },
  ] },
];

const INITIAL_PASSATION_PROGRAMMATIONS: PassationProgrammationRecord[] = [
  { passationRef: "PC-2026-094", date: "2026-08-18", heure: "09:00", lieu: "Bureau du Directeur Régional", noteSentAt: "2026-07-26T10:00:00.000Z" },
  { passationRef: "PC-2026-087", date: "2026-07-28", heure: "10:00", lieu: "Siège de la structure", noteSentAt: "2026-07-13T10:00:00.000Z" },
  { passationRef: "PC-2026-080", date: "2026-07-02", heure: "09:30", lieu: "Bureau du Directeur Régional", noteSentAt: "2026-06-21T10:00:00.000Z" },
];

const INITIAL_PASSATION_REALISATIONS: PassationRealisationRecord[] = [
  {
    passationRef: "PC-2026-087",
    participants: [
      { id: 1, role: "Responsable Sortant", nom: "M. Étienne Kouassi", status: "present" },
      { id: 2, role: "Responsable Entrant", nom: "Mme Ramata Cissé", status: "present" },
      { id: 3, role: "Inspecteur IG", nom: "Insp. D. Aminata", status: "present" },
    ],
    steps: [
      { id: 1, label: "Ouverture de la séance et vérification de la présence des parties", done: true },
      { id: 2, label: "Présentation des documents et inventaires par le Responsable Sortant", done: true },
      { id: 3, label: "Vérification et validation des documents par l'Inspecteur IG", done: true },
      { id: 4, label: "Remise officielle des clés, codes d'accès et équipements", done: true },
      { id: 5, label: "Signature du procès-verbal de passation par les parties", done: false },
    ],
    notes: "Passation réalisée sans incident. Inventaire conforme aux déclarations initiales.",
    closedAt: "2026-07-28T13:00:00.000Z",
  },
  {
    passationRef: "PC-2026-080",
    participants: [
      { id: 1, role: "Responsable Sortant", nom: "M. Gérard Yao", status: "present" },
      { id: 2, role: "Responsable Entrant", nom: "Mme Salimata Traoré", status: "present" },
      { id: 3, role: "Inspecteur IG", nom: "Insp. M. Traoré", status: "present" },
    ],
    steps: [
      { id: 1, label: "Ouverture de la séance et vérification de la présence des parties", done: true },
      { id: 2, label: "Présentation des documents et inventaires par le Responsable Sortant", done: true },
      { id: 3, label: "Vérification et validation des documents par l'Inspecteur IG", done: true },
      { id: 4, label: "Remise officielle des clés, codes d'accès et équipements", done: true },
      { id: 5, label: "Signature du procès-verbal de passation par les parties", done: true },
    ],
    notes: "Passation clôturée. PV signé par les deux parties séance tenante.",
    closedAt: "2026-07-02T12:30:00.000Z",
  },
];

const INITIAL_PASSATION_ATTACHMENTS: PassationAttachment[] = [
  { id: "PATT-1", passationRef: "PC-2026-087", fileName: "bureau.jpg", dataUrl: SIG_PLACEHOLDER, caption: "État du bureau à la remise", isPhoto: true, createdAt: "2026-07-28T11:30:00.000Z" },
  { id: "PATT-2", passationRef: "PC-2026-080", fileName: "cles_remises.jpg", dataUrl: SIG_PLACEHOLDER, caption: "Remise des clés", isPhoto: true, createdAt: "2026-07-02T11:00:00.000Z" },
];

const INITIAL_PASSATION_PVS: PassationPVRecord[] = [
  {
    passationRef: "PC-2026-087",
    content: "Procès-verbal de passation de service entre M. Étienne Kouassi (sortant) et Mme Ramata Cissé (entrante), établi le 28 juillet 2026. L'inventaire des biens et documents a été vérifié et jugé conforme.",
    fileName: null, fileDataUrl: null, status: "soumis_ig", submittedAt: "2026-07-28T14:00:00.000Z",
    finalFileName: null, finalFileDataUrl: null, igSignatureDataUrl: null, signedByIGAt: null, transmittedAt: null,
  },
  {
    passationRef: "PC-2026-080",
    content: "Procès-verbal de passation de service entre M. Gérard Yao (sortant) et Mme Salimata Traoré (entrante), établi le 02 juillet 2026.",
    fileName: "pv_yao_traore_brouillon.pdf", fileDataUrl: PDF_PLACEHOLDER, status: "transmis", submittedAt: "2026-07-02T13:00:00.000Z",
    finalFileName: "pv_yao_traore_signe.pdf", finalFileDataUrl: PDF_PLACEHOLDER, igSignatureDataUrl: SIG_PLACEHOLDER,
    signedByIGAt: "2026-07-03T09:00:00.000Z", transmittedAt: "2026-07-03T09:30:00.000Z",
  },
];

const INITIAL_INSPECTORS: Inspector[] = [
  { id: 1, initials: "KB", nom: "Insp. K. Bassirou", grade: "Inspecteur Principal", specialite: "Finances publiques", status: "Disponible", missions: 14, region: "Abidjan" },
  { id: 2, initials: "DA", nom: "Insp. D. Aminata", grade: "Inspecteure", specialite: "Ressources humaines", status: "En mission", missions: 9, region: "Bouaké" },
  { id: 3, initials: "MT", nom: "Insp. M. Traoré", grade: "Inspecteur Principal", specialite: "Marchés publics", status: "Disponible", missions: 17, region: "Korhogo" },
  { id: 4, initials: "SC", nom: "Insp. S. Coulibaly", grade: "Inspecteur", specialite: "Éducation", status: "En congé", missions: 6, region: "Yamoussoukro" },
  { id: 5, initials: "FO", nom: "Insp. F. Ouattara", grade: "Inspecteur Principal", specialite: "Santé publique", status: "En mission", missions: 11, region: "Abidjan" },
  { id: 6, initials: "AB", nom: "Insp. A. Bamba", grade: "Inspecteure", specialite: "Finances publiques", status: "Disponible", missions: 8, region: "San-Pédro" },
];


// Numéro de version des données de démonstration. À chaque changement des données
// INITIAL_* (ex: suppression du courrier de démo), on l'incrémente pour que les navigateurs
// ayant déjà un ancien état en localStorage soient automatiquement réinitialisés,
// sans que l'utilisateur ait à vider manuellement le stockage.
const SEED_VERSION = "2026-08-15-02";
if (typeof window !== "undefined") {
  try {
    const storedVersion = localStorage.getItem("ig_digital_seed_version");
    if (storedVersion !== SEED_VERSION) {
      Object.keys(localStorage)
        .filter((k) => k.startsWith("ig_digital_"))
        .forEach((k) => localStorage.removeItem(k));
      localStorage.setItem("ig_digital_seed_version", SEED_VERSION);
    }
  } catch {
    // localStorage indisponible (ex: navigation privée) — on ignore.
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  // Initialize states with localStorage helper
  const getStored = <T,>(key: string, initial: T): T => {
    try {
      const stored = localStorage.getItem(`ig_digital_${key}`);
      return stored ? JSON.parse(stored) : initial;
    } catch {
      return initial;
    }
  };

  // Missions et ses collections liées viennent maintenant de l'API (backend Laravel),
  // plus de localStorage/mock pour ce module : on démarre vide et on charge après connexion.
  const [missions, setMissions] = useState<Mission[]>([]);
  // demands et ses collections liées viennent de l'API (backend Laravel), comme missions.
  const [demands, setDemands] = useState<OrgDemand[]>([]);
  // passations et ses collections liées viennent de l'API (backend Laravel), comme missions/demands.
  const [passations, setPassations] = useState<Passation[]>([]);
  const [currentPassationRef, setCurrentPassationRef] = useState<string | null>(() => getStored("currentPassationRef", null));
  const [passationPreparations, setPassationPreparations] = useState<PassationPreparationRecord[]>([]);
  const [passationProgrammations, setPassationProgrammations] = useState<PassationProgrammationRecord[]>([]);
  const [passationRealisations, setPassationRealisations] = useState<PassationRealisationRecord[]>([]);
  const [passationAttachments, setPassationAttachments] = useState<PassationAttachment[]>([]);
  const [passationPVs, setPassationPVs] = useState<PassationPVRecord[]>([]);
  // inspectors vient de l'API (backend Laravel), comme structures/missions.
  const [inspectors, setInspectors] = useState<Inspector[]>([]);
  const [structures, setStructures] = useState<Structure[]>([]);
  const [currentStructureId, setCurrentStructureId] = useState<number | null>(null);
  const [currentMissionRef, setCurrentMissionRef] = useState<string | null>(() => getStored("currentMissionRef", null));
  const [dispatches, setDispatches] = useState<MissionDispatch[]>([]);
  const [submissions, setSubmissions] = useState<DocumentSubmission[]>([]);
  const [fieldPhotos, setFieldPhotos] = useState<FieldPhoto[]>([]);
  const [fieldNotes, setFieldNotes] = useState<FieldNote[]>([]);
  const [reports, setReports] = useState<MissionReport[]>([]);
  const [avisList, setAvisList] = useState<StructureAvis[]>([]);
  const [prefetNotifications, setPrefetNotifications] = useState<PrefetNotification[]>([]);
  const [user, setUser] = useState<{ id: number; name: string; role: string } | null>(() => getStored("user", null));
  const [authLoading, setAuthLoading] = useState(true);
  const [currentDemandRef, setCurrentDemandRef] = useState<string | null>(() => getStored("currentDemandRef", null));
  const [orgPlannings, setOrgPlannings] = useState<OrgPlanning[]>([]);
  const [orgMeetingRecords, setOrgMeetingRecords] = useState<OrgMeetingRecord[]>([]);
  const [orgMeetingPhotos, setOrgMeetingPhotos] = useState<OrgMeetingPhoto[]>([]);
  const [orgReports, setOrgReports] = useState<OrgReport[]>([]);
  // notifications vient de l'API (backend Laravel), comme missions/demands.
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  // Write changes to localStorage
  useEffect(() => {
    if (currentPassationRef) localStorage.setItem("ig_digital_currentPassationRef", JSON.stringify(currentPassationRef));
    else localStorage.removeItem("ig_digital_currentPassationRef");
  }, [currentPassationRef]);
  useEffect(() => {
    if (currentMissionRef) localStorage.setItem("ig_digital_currentMissionRef", JSON.stringify(currentMissionRef));
    else localStorage.removeItem("ig_digital_currentMissionRef");
  }, [currentMissionRef]);
  useEffect(() => {
    if (user) localStorage.setItem("ig_digital_user", JSON.stringify(user));
    else localStorage.removeItem("ig_digital_user");
  }, [user]);
  useEffect(() => {
    if (currentDemandRef) localStorage.setItem("ig_digital_currentDemandRef", JSON.stringify(currentDemandRef));
    else localStorage.removeItem("ig_digital_currentDemandRef");
  }, [currentDemandRef]);

  // Operations — Missions (API réelle, backend Laravel)
  const currentMission = currentMissionRef ? missions.find((m) => m.ref === currentMissionRef) ?? null : missions[0] ?? null;

  const refreshMissions = () => missionApi.listMissions().then(setMissions).catch(() => {});

  const addMission = async (input: {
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
  }) => {
    const created = await missionApi.createMission(input);
    setMissions((prev) => [created, ...prev]);
    return created;
  };

  const updateMission = async (ref: string, updates: Partial<Mission>) => {
    const updated = await missionApi.updateMission(ref, updates);
    setMissions((prev) => prev.map((m) => (m.ref === ref ? updated : m)));
  };

  const deleteMission = async (ref: string) => {
    await missionApi.deleteMission(ref);
    setMissions((prev) => prev.filter((m) => m.ref !== ref));
  };

  const recordDispatch = async (dispatch: MissionDispatch) => {
    const created = await missionApi.recordDispatch(dispatch.missionRef, {
      recipient: dispatch.recipient,
      signatureDataUrl: dispatch.signatureDataUrl,
      letterContent: dispatch.letterContent,
    });
    setDispatches((prev) => [created, ...prev]);
  };

  const addSubmission = async (submission: Omit<DocumentSubmission, "id" | "forwarded" | "forwardedAt">) => {
    const created = await missionApi.addSubmission(submission.missionRef, submission.files);
    setSubmissions((prev) => [created, ...prev]);
  };

  const forwardSubmission = async (id: string) => {
    const updated = await missionApi.forwardSubmission(id);
    setSubmissions((prev) => prev.map((s) => (s.id === id ? updated : s)));
  };

  const addFieldPhoto = async (photo: Omit<FieldPhoto, "id" | "createdAt">) => {
    const created = await missionApi.addFieldPhoto(photo.missionRef, photo);
    setFieldPhotos((prev) => [created, ...prev]);
  };

  const addFieldNote = async (missionRef: string, text: string) => {
    const created = await missionApi.addFieldNote(missionRef, text);
    setFieldNotes((prev) => [created, ...prev]);
  };

  const saveReportDraft = async (
    missionRef: string,
    _structure: string,
    updates: { content: string; fileName: string | null; fileDataUrl: string | null }
  ) => {
    const updated = await missionApi.saveReportDraft(missionRef, updates);
    setReports((prev) => {
      const exists = prev.some((r) => r.missionRef === missionRef);
      return exists ? prev.map((r) => (r.missionRef === missionRef ? updated : r)) : [updated, ...prev];
    });
  };

  const submitReport = async (missionRef: string) => {
    const updated = await missionApi.submitReport(missionRef);
    setReports((prev) => prev.map((r) => (r.missionRef === missionRef ? updated : r)));
    await refreshMissions();
  };

  const requestReportCorrection = async (missionRef: string, note: string) => {
    const updated = await missionApi.requestReportCorrection(missionRef, note);
    setReports((prev) => prev.map((r) => (r.missionRef === missionRef ? updated : r)));
  };

  const signAndSendReport = async (missionRef: string, signatureDataUrl: string) => {
    const updated = await missionApi.signAndSendReport(missionRef, signatureDataUrl);
    setReports((prev) => prev.map((r) => (r.missionRef === missionRef ? updated : r)));
    await refreshMissions();
  };

  const saveAvisDraft = async (missionRef: string, _structure: string, fileName: string, fileDataUrl: string | null) => {
    if (!fileDataUrl) return;
    const updated = await missionApi.saveAvisDraft(missionRef, fileName, fileDataUrl);
    setAvisList((prev) => {
      const exists = prev.some((a) => a.missionRef === missionRef);
      return exists ? prev.map((a) => (a.missionRef === missionRef ? updated : a)) : [updated, ...prev];
    });
  };

  const sendAvis = async (missionRef: string) => {
    const updated = await missionApi.sendAvis(missionRef);
    setAvisList((prev) => prev.map((a) => (a.missionRef === missionRef ? updated : a)));
  };

  const archiveAvis = async (missionRef: string) => {
    const updated = await missionApi.archiveAvis(missionRef);
    setAvisList((prev) => prev.map((a) => (a.missionRef === missionRef ? updated : a)));
    await refreshMissions();
  };

  // Le préfet est purement informatif : ces opérations ne touchent jamais missions/refreshMissions.
  // Recharge à la demande (ex: à l'ouverture du dashboard préfet) — le chargement initial dans
  // le useEffect lié à `user` ne se refait pas tout seul quand une mission est notifiée pendant
  // que l'écran reste ouvert.
  const refreshPrefetNotifications = async () => {
    const list = await missionApi.listPrefetNotifications();
    setPrefetNotifications(list);
  };

  const notifyPrefet = async (missionRef: string) => {
    const updated = await missionApi.notifyPrefet(missionRef);
    setPrefetNotifications((prev) => {
      const exists = prev.some((n) => n.missionRef === missionRef);
      return exists ? prev.map((n) => (n.missionRef === missionRef ? updated : n)) : [updated, ...prev];
    });
  };

  const savePrefetAvis = async (missionRef: string, fileName: string, fileDataUrl: string) => {
    const updated = await missionApi.savePrefetAvis(missionRef, fileName, fileDataUrl);
    setPrefetNotifications((prev) => prev.map((n) => (n.missionRef === missionRef ? updated : n)));
  };

  const sendPrefetAvis = async (missionRef: string) => {
    const updated = await missionApi.sendPrefetAvis(missionRef);
    setPrefetNotifications((prev) => prev.map((n) => (n.missionRef === missionRef ? updated : n)));
  };

  const addDemand = async (input: { org: string; objet: string; date: string; requestFileName?: string | null; requestFileDataUrl?: string | null }) => {
    const created = await orgApi.createDemand(input);
    setDemands((prev) => [created, ...prev]);
    return created;
  };
  const updateDemand = (ref: string, updates: Partial<OrgDemand>) => {
    setDemands((prev) => prev.map((d) => (d.ref === ref ? { ...d, ...updates } : d)));
  };
  const deleteDemand = async (ref: string) => {
    await orgApi.deleteDemand(ref);
    setDemands((prev) => prev.filter((d) => d.ref !== ref));
  };
  const currentDemand = currentDemandRef
    ? demands.find((d) => d.ref === currentDemandRef) ?? null
    : demands.find((d) => d.status === "Reçue") ?? demands[0] ?? null;

  const attributeDemand = async (ref: string, updates: { service: string; comment: string }) => {
    const updated = await orgApi.attributeDemand(ref, updates);
    setDemands((prev) => prev.map((d) => (d.ref === ref ? updated : d)));
  };

  const setDemandMode = async (ref: string, mode: "ig" | "designe", inspectorIds: number[]) => {
    const updated = await orgApi.setDemandMode(ref, mode, inspectorIds);
    setDemands((prev) => prev.map((d) => (d.ref === ref ? updated : d)));
  };

  const savePlanning = async (demandRef: string, updates: Partial<Omit<OrgPlanning, "demandRef">>) => {
    const updated = await orgApi.savePlanning(demandRef, updates);
    setOrgPlannings((prev) => {
      const exists = prev.some((p) => p.demandRef === demandRef);
      return exists ? prev.map((p) => (p.demandRef === demandRef ? updated : p)) : [updated, ...prev];
    });
    setDemands((prev) => prev.map((d) => (d.ref === demandRef && d.status === "Attribuée" ? { ...d, status: "Planifiée" } : d)));
  };

  const saveMeetingRecord = async (demandRef: string, updates: Partial<Omit<OrgMeetingRecord, "demandRef">>) => {
    const updated = await orgApi.saveMeetingRecord(demandRef, updates);
    setOrgMeetingRecords((prev) => {
      const exists = prev.some((m) => m.demandRef === demandRef);
      return exists ? prev.map((m) => (m.demandRef === demandRef ? updated : m)) : [updated, ...prev];
    });
  };

  const addOrgMeetingPhoto = async (photo: Omit<OrgMeetingPhoto, "id" | "createdAt">) => {
    const created = await orgApi.addMeetingPhoto(photo.demandRef, photo);
    setOrgMeetingPhotos((prev) => [created, ...prev]);
  };

  const closeMeeting = async (demandRef: string) => {
    const updated = await orgApi.closeMeeting(demandRef);
    setOrgMeetingRecords((prev) => prev.map((m) => (m.demandRef === demandRef ? updated : m)));
    setDemands((prev) => prev.map((d) => (d.ref === demandRef ? { ...d, status: "En cours" } : d)));
  };

  const saveOrgReportDraft = async (
    demandRef: string,
    updates: { content: string; fileName: string | null; fileDataUrl: string | null }
  ) => {
    const updated = await orgApi.saveReportDraft(demandRef, updates);
    setOrgReports((prev) => {
      const exists = prev.some((r) => r.demandRef === demandRef);
      return exists ? prev.map((r) => (r.demandRef === demandRef ? updated : r)) : [updated, ...prev];
    });
  };

  const submitOrgReportToIG = async (demandRef: string) => {
    const updated = await orgApi.submitReportToIG(demandRef);
    setOrgReports((prev) => prev.map((r) => (r.demandRef === demandRef ? updated : r)));
    const demand = demands.find((d) => d.ref === demandRef);
    addNotification({
      role: "ig",
      message: `Compte rendu à signer — ${demand?.org ?? demandRef} (${demandRef})`,
      demandRef,
    });
  };

  const signOrgReport = async (demandRef: string, signatureDataUrl: string) => {
    const updated = await orgApi.signReport(demandRef, signatureDataUrl);
    setOrgReports((prev) => prev.map((r) => (r.demandRef === demandRef ? updated : r)));
  };

  const transmitOrgReport = async (demandRef: string) => {
    const updated = await orgApi.transmitReport(demandRef);
    setOrgReports((prev) => prev.map((r) => (r.demandRef === demandRef ? updated : r)));
    setDemands((prev) => prev.map((d) => (d.ref === demandRef ? { ...d, status: "Traitée" } : d)));
  };

  const addNotification = async (n: Omit<AppNotification, "id" | "createdAt" | "read">) => {
    const created = await notificationApi.createNotification(n);
    setNotifications((prev) => [created, ...prev]);
  };

  const markNotificationRead = async (id: string) => {
    const updated = await notificationApi.markRead(id);
    setNotifications((prev) => prev.map((n) => (n.id === id ? updated : n)));
  };

  const markAllNotificationsRead = async (role: string) => {
    await notificationApi.markAllRead(role);
    setNotifications((prev) => prev.map((n) => (n.role === role ? { ...n, read: true } : n)));
  };

  const addPassation = async (input: { sortant: string; entrant: string; saisineFileName?: string | null; saisineFileDataUrl?: string | null }) => {
    const created = await passationApi.createPassation(input);
    setPassations((prev) => [created, ...prev]);
    return created;
  };
  const currentPassation = currentPassationRef
    ? passations.find((p) => p.ref === currentPassationRef) ?? null
    : passations.find((p) => p.status === "En cours") ?? passations[0] ?? null;

  const traiterPassation = async (
    ref: string,
    updates: { sortantFonction: string; entrantFonction: string; motif: string; dateSouhaitee: string; observationsIG: string }
  ) => {
    const updated = await passationApi.traiterPassation(ref, updates);
    setPassations((prev) => prev.map((p) => (p.ref === ref ? updated : p)));
  };

  const deletePassation = async (ref: string) => {
    await passationApi.deletePassation(ref);
    setPassations((prev) => prev.filter((p) => p.ref !== ref));
  };

  const submitPassationPreparation = async (passationRef: string, files: PassationPreparationDoc[]) => {
    const updated = await passationApi.savePreparation(passationRef, files);
    setPassationPreparations((prev) => {
      const exists = prev.some((r) => r.passationRef === passationRef);
      return exists ? prev.map((r) => (r.passationRef === passationRef ? updated : r)) : [updated, ...prev];
    });
  };

  const saveProgrammation = async (passationRef: string, updates: { date: string; heure: string; lieu: string; inspectorIds: number[] }) => {
    const updated = await passationApi.saveProgrammation(passationRef, updates);
    setPassationProgrammations((prev) => {
      const exists = prev.some((r) => r.passationRef === passationRef);
      return exists ? prev.map((r) => (r.passationRef === passationRef ? updated : r)) : [updated, ...prev];
    });
    setPassations((prev) => prev.map((p) => (p.ref === passationRef ? { ...p, inspectorIds: updates.inspectorIds } : p)));
  };

  const sendProgrammationNote = async (passationRef: string) => {
    const updated = await passationApi.sendProgrammationNote(passationRef);
    setPassationProgrammations((prev) => prev.map((r) => (r.passationRef === passationRef ? updated : r)));
    setPassations((prev) => prev.map((p) => (p.ref === passationRef ? { ...p, status: "Programmée" } : p)));
    const passation = passations.find((p) => p.ref === passationRef);
    addNotification({
      role: "inspector",
      message: `Passation de service programmée — ${passation?.sortant ?? ""} → ${passation?.entrant ?? ""} (${passationRef})`,
      passationRef,
    });
  };

  const saveRealisation = async (passationRef: string, updates: Partial<Omit<PassationRealisationRecord, "passationRef">>) => {
    const updated = await passationApi.saveRealisation(passationRef, updates);
    setPassationRealisations((prev) => {
      const exists = prev.some((r) => r.passationRef === passationRef);
      return exists ? prev.map((r) => (r.passationRef === passationRef ? updated : r)) : [updated, ...prev];
    });
  };

  const closeRealisation = async (passationRef: string) => {
    const updated = await passationApi.closeRealisation(passationRef);
    setPassationRealisations((prev) => {
      const exists = prev.some((r) => r.passationRef === passationRef);
      return exists ? prev.map((r) => (r.passationRef === passationRef ? updated : r)) : [updated, ...prev];
    });
    setPassations((prev) => prev.map((p) => (p.ref === passationRef ? { ...p, status: "Réalisée" } : p)));
  };

  const addPassationAttachment = async (a: Omit<PassationAttachment, "id" | "createdAt">) => {
    const created = await passationApi.addAttachment(a.passationRef, {
      fileName: a.fileName,
      dataUrl: a.dataUrl,
      caption: a.caption,
      isPhoto: a.isPhoto,
    });
    setPassationAttachments((prev) => [created, ...prev]);
  };

  const savePassationPVDraft = async (passationRef: string, updates: { content: string; fileName: string | null; fileDataUrl: string | null }) => {
    const updated = await passationApi.savePVDraft(passationRef, updates);
    setPassationPVs((prev) => {
      const exists = prev.some((r) => r.passationRef === passationRef);
      return exists ? prev.map((r) => (r.passationRef === passationRef ? updated : r)) : [updated, ...prev];
    });
  };

  const submitPassationPVToIG = async (passationRef: string) => {
    const updated = await passationApi.submitPVToIG(passationRef);
    setPassationPVs((prev) => {
      const exists = prev.some((r) => r.passationRef === passationRef);
      return exists ? prev.map((r) => (r.passationRef === passationRef ? updated : r)) : [updated, ...prev];
    });
    const passation = passations.find((p) => p.ref === passationRef);
    addNotification({
      role: "ig",
      message: `Procès-verbal à signer — ${passation?.sortant ?? ""} → ${passation?.entrant ?? ""} (${passationRef})`,
      passationRef,
    });
  };

  const signPassationPV = async (passationRef: string, finalFileName: string, finalFileDataUrl: string | null, signatureDataUrl: string) => {
    const updated = await passationApi.signPV(passationRef, finalFileName, finalFileDataUrl, signatureDataUrl);
    setPassationPVs((prev) => prev.map((r) => (r.passationRef === passationRef ? updated : r)));
  };

  const transmitPassationPVToDircab = async (passationRef: string) => {
    const updated = await passationApi.transmitPVToDircab(passationRef);
    setPassationPVs((prev) => prev.map((r) => (r.passationRef === passationRef ? updated : r)));
    setPassations((prev) => prev.map((p) => (p.ref === passationRef ? { ...p, status: "Archivée" } : p)));
    const passation = passations.find((p) => p.ref === passationRef);
    addNotification({
      role: "dircab",
      message: `Procès-verbal de passation transmis — ${passation?.sortant ?? ""} → ${passation?.entrant ?? ""} (${passationRef})`,
      passationRef,
    });
  };


  const login = (apiUser: ApiUser) => setUser({ id: apiUser.id, name: apiUser.nom, role: apiUser.role });
  const logout = () => {
    apiClient.logout().catch(() => {});
    setUser(null);
  };

  // Restaure la session au chargement si un token existe encore (persiste la
  // connexion entre deux rechargements de page, sans jamais faire confiance
  // à l'utilisateur mis en cache sans le revalider auprès de l'API).
  useEffect(() => {
    const token = getToken();
    if (!token) {
      setAuthLoading(false);
      return;
    }
    apiClient
      .me()
      .then((apiUser) => setUser({ id: apiUser.id, name: apiUser.nom, role: apiUser.role }))
      .catch(() => setUser(null))
      .finally(() => setAuthLoading(false));
  }, []);

  // Charge les missions (et toutes ses collections liées) depuis l'API dès qu'un
  // utilisateur est authentifié — plus de données mock une fois connecté.
  useEffect(() => {
    if (!user) return;
    missionApi.listStructures().then(setStructures).catch(() => {});
    missionApi.listMissions().then(setMissions).catch(() => {});
    missionApi.listDispatches().then(setDispatches).catch(() => {});
    missionApi.listSubmissions().then(setSubmissions).catch(() => {});
    missionApi.listPhotos().then(setFieldPhotos).catch(() => {});
    missionApi.listNotes().then(setFieldNotes).catch(() => {});
    missionApi.listReports().then(setReports).catch(() => {});
    missionApi.listAvis().then(setAvisList).catch(() => {});
    missionApi.listPrefetNotifications().then(setPrefetNotifications).catch(() => {});

    orgApi.listDemands().then(setDemands).catch(() => {});
    orgApi.listPlannings().then(setOrgPlannings).catch(() => {});
    orgApi.listMeetingRecords().then(setOrgMeetingRecords).catch(() => {});
    orgApi.listMeetingPhotos().then(setOrgMeetingPhotos).catch(() => {});
    orgApi.listReports().then(setOrgReports).catch(() => {});

    passationApi.listPassations().then(setPassations).catch(() => {});
    passationApi.listPreparations().then(setPassationPreparations).catch(() => {});
    passationApi.listProgrammations().then(setPassationProgrammations).catch(() => {});
    passationApi.listRealisations().then(setPassationRealisations).catch(() => {});
    passationApi.listAttachments().then(setPassationAttachments).catch(() => {});
    passationApi.listPVs().then(setPassationPVs).catch(() => {});

    inspecteurApi.listInspectors().then(setInspectors).catch(() => {});
    notificationApi.listNotifications().then(setNotifications).catch(() => {});
  }, [user]);

  return (
    <AppContext.Provider
      value={{
        missions,
        addMission,
        updateMission,
        deleteMission,
        currentMissionRef,
        setCurrentMissionRef,
        currentMission,
        dispatches,
        recordDispatch,
        submissions,
        addSubmission,
        forwardSubmission,
        fieldPhotos,
        addFieldPhoto,
        fieldNotes,
        addFieldNote,
        reports,
        saveReportDraft,
        submitReport,
        requestReportCorrection,
        signAndSendReport,
        avisList,
        saveAvisDraft,
        sendAvis,
        archiveAvis,
        prefetNotifications,
        refreshPrefetNotifications,
        notifyPrefet,
        savePrefetAvis,
        sendPrefetAvis,
        demands,
        addDemand,
        updateDemand,
        deleteDemand,
        currentDemandRef,
        setCurrentDemandRef,
        currentDemand,
        attributeDemand,
        setDemandMode,
        orgPlannings,
        savePlanning,
        orgMeetingRecords,
        saveMeetingRecord,
        orgMeetingPhotos,
        addOrgMeetingPhoto,
        closeMeeting,
        orgReports,
        saveOrgReportDraft,
        submitOrgReportToIG,
        signOrgReport,
        transmitOrgReport,
        notifications,
        addNotification,
        markNotificationRead,
        markAllNotificationsRead,
        passations,
        addPassation,
        deletePassation,
        currentPassationRef,
        setCurrentPassationRef,
        currentPassation,
        traiterPassation,
        passationPreparations,
        submitPassationPreparation,
        passationProgrammations,
        saveProgrammation,
        sendProgrammationNote,
        passationRealisations,
        saveRealisation,
        closeRealisation,
        passationAttachments,
        addPassationAttachment,
        passationPVs,
        savePassationPVDraft,
        submitPassationPVToIG,
        signPassationPV,
        transmitPassationPVToDircab,
        inspectors,
        structures,
        currentStructureId,
        setCurrentStructureId,
        user,
        authLoading,
        login,
        logout,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
}
