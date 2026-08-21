import { useState } from "react";
import {
  Building2,
  MapPin,
  User,
  Calendar,
  Download,
  CheckSquare,
  Plus,
  Trash2,
  ArrowRight,
  ArrowLeft,
  Send,
  CheckCircle2,
  Pencil,
  X,
} from "lucide-react";
import { WizardProgress } from "../common/WizardProgress";
import { Button } from "../common/Button";
import type { NavigateFn } from "../../App";
import { useApp } from "../../context/AppContext";
import { IG_SIGNATURE_URL } from "../../assets/igSignature";

interface MissionNotifyProps {
  navigate: NavigateFn;
}

type RequestedDocument = {
  id: number;
  label: string;
};

// Seuls les documents réellement sollicités par l'IG figurent ici par défaut.
// Tout document supplémentaire doit être ajouté explicitement via "Ajouter un document".
// Décocher (ou supprimer) un document le retire entièrement de la demande envoyée à la
// structure — il n'existe pas d'état "optionnel" intermédiaire qui resterait dans le courrier.
const INITIAL_REQUESTED_DOCS: RequestedDocument[] = [
  { id: 1, label: "Organigramme de la structure" },
  { id: 2, label: "Budget annuel exercice 2025" },
  { id: 3, label: "États financiers exercices 2023–2025" },
  { id: 4, label: "Registre du personnel" },
];

const FR_MONTHS: Record<string, number> = {
  jan: 0, fév: 1, mar: 2, avr: 3, mai: 4, jun: 5,
  jui: 5, juil: 6, aoû: 7, sep: 8, oct: 9, nov: 10, déc: 11,
  janvier: 0, février: 1, mars: 2, avril: 3, juin: 5,
  juillet: 6, août: 7, septembre: 8, octobre: 9, novembre: 10, décembre: 11,
};

function parseFrenchDate(frDate: string): Date | null {
  // Handles formats: "02 mai 2026", "2 juin 2026", "10 mars 2026"
  const parts = frDate.trim().toLowerCase().split(/\s+/);
  if (parts.length < 3) return null;
  const day = parseInt(parts[0], 10);
  const monthKey = parts[1].replace(/\.$/, "");
  const year = parseInt(parts[2], 10);
  const month = FR_MONTHS[monthKey] ?? FR_MONTHS[monthKey.substring(0, 3)];
  if (isNaN(day) || month === undefined || isNaN(year)) return null;
  return new Date(year, month, day);
}

function addCalendarDays(startDate: string, days: number): string {
  const base = parseFrenchDate(startDate) ?? new Date(startDate);
  const date = new Date(base);
  date.setDate(date.getDate() + days);
  return date.toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" });
}

export function MissionNotify({ navigate }: MissionNotifyProps) {
  const { currentMission, recordDispatch, updateMission } = useApp();
  const [requestedDocs, setRequestedDocs] = useState<RequestedDocument[]>(INITIAL_REQUESTED_DOCS);
  const signatureDataUrl = IG_SIGNATURE_URL;
  const [showAddDocument, setShowAddDocument] = useState(false);
  const [newDocumentLabel, setNewDocumentLabel] = useState("");
  const [delayDays, setDelayDays] = useState(10);
  const [delayInputValue, setDelayInputValue] = useState("10");
  const [showEditLetter, setShowEditLetter] = useState(false);
  const [additionalContent, setAdditionalContent] = useState("");
  const [sentAt, setSentAt] = useState<Date | null>(null);
  const sent = sentAt !== null;

  const addDocument = () => {
    const label = newDocumentLabel.trim();
    if (!label) return;

    setRequestedDocs((prev) => [
      {
        id: Date.now(),
        label,
      },
      ...prev,
    ]);
    setNewDocumentLabel("");
    setShowAddDocument(false);
  };

  const removeDocument = (id: number) => {
    setRequestedDocs((prev) => prev.filter((doc) => doc.id !== id));
  };

  const todayLabel = new Date().toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" });
  // Le délai de fourniture court à partir de la date d'envoi du courrier (aujourd'hui),
  // pas de la date de début de la mission — sinon la date limite pourrait tomber après
  // le début effectif de la mission.
  const deadlineDate = addCalendarDays(todayLabel, delayDays);
  const missionStructure = currentMission?.structure || "Structure à préciser";
  const missionRef = currentMission?.ref || "MSN-2026-000";
  const missionAddress = currentMission?.structureAddress || "Adresse à compléter";
  const missionResponsable = currentMission?.structureResponsable || "À désigner";
  const missionVisitDate = currentMission?.structureVisitDate
    ? new Date(currentMission.structureVisitDate).toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" })
    : "À définir";
  const nbInspectors = currentMission?.team
    ? currentMission.team.split("/").map((s) => s.trim()).filter(Boolean).length || 1
    : 1;


  const handleSendLetter = () => {
    if (!signatureDataUrl || !currentMission) return;
    const now = new Date();
    recordDispatch({
      missionRef: currentMission.ref,
      structure: currentMission.structure,
      recipient: "Inspection Générale",
      sentAt: now.toISOString(),
      signatureName: "Signature manuscrite — Inspecteur Général",
      signatureDataUrl,
      letterContent: {
        missionType: currentMission.type || "inspection",
        missionVisitDate: missionVisitDate,
        instructionRef: "NC-2026-001",
        nbInspectors,
        delayDays,
        deadlineDate,
        requestedDocs: requestedDocs.map((d) => ({ label: d.label })),
      },
    });
    // Le courrier est notifié à la structure : la mission passe active sur le terrain.
    updateMission(currentMission.ref, { status: "Sur le terrain", progress: Math.max(currentMission.progress, 50) });
    setSentAt(now);
  };

  return (
    <div className="flex flex-col">
      <WizardProgress currentStep={3} />

      <div className="flex gap-5">
        {/* Main content */}
        <div className="flex-1 flex flex-col gap-4">
          {/* Target structure card */}
          <div
            className="rounded-xl p-5"
            style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}
          >
            <h3 style={{ color: "#2c3e50", fontWeight: 600, marginBottom: 14 }}>Structure ciblée</h3>
            <div className="grid grid-cols-2 gap-4">
              {[
                { icon: Building2, label: "Structure", value: missionStructure },
                { icon: MapPin, label: "Adresse", value: missionAddress },
                { icon: User, label: "Responsable", value: missionResponsable },
                { icon: Calendar, label: "Date de visite prévue", value: missionVisitDate },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="flex items-start gap-3">
                    <div
                      className="flex items-center justify-center rounded-lg flex-shrink-0"
                      style={{ width: 32, height: 32, background: "#fff5f0" }}
                    >
                      <Icon size={15} style={{ color: "#e67e22" }} />
                    </div>
                    <div>
                      <div style={{ color: "#888", fontSize: "0.75rem", fontWeight: 500 }}>{item.label}</div>
                      <div style={{ color: "#2c3e50", fontSize: item.label === "Structure" ? "1rem" : "0.875rem", fontWeight: item.label === "Structure" ? 700 : 500 }}>
                        {item.value}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Official letter preview */}
          <div
            className="rounded-xl overflow-hidden"
            style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}
          >
            <div
              className="flex items-center justify-between px-5 py-3.5"
              style={{ borderBottom: "1px solid #f5f5f5" }}
            >
              <h3 style={{ color: "#2c3e50", fontWeight: 600 }}>Courrier de notification officiel</h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowEditLetter((prev) => !prev)}
                  className="flex items-center gap-2 rounded-lg px-3 py-1.5"
                  style={{
                    background: showEditLetter ? "#fff5f0" : "#fcfcfc",
                    border: showEditLetter ? "1.5px solid #ffe4cc" : "1.5px solid #f5f5f5",
                    color: showEditLetter ? "#e67e22" : "#666",
                    fontSize: "0.8125rem",
                    cursor: "pointer",
                  }}
                >
                  <Pencil size={14} />
                  Modifier le courrier
                </button>
                <button
                  className="flex items-center gap-2 rounded-lg px-3 py-1.5"
                  style={{ background: "#fcfcfc", border: "1.5px solid #f5f5f5", color: "#666", fontSize: "0.8125rem", cursor: "pointer" }}
                >
                  <Download size={14} />
                  Télécharger PDF
                </button>
              </div>
            </div>

            {showEditLetter && (
              <div className="p-5 flex flex-col gap-4" style={{ background: "#fcfcfc", borderBottom: "1px solid #f5f5f5" }}>
                <div className="flex items-center justify-between">
                  <h4 style={{ color: "#2c3e50", fontWeight: 600, fontSize: "0.875rem" }}>Modifier le courrier</h4>
                  <button
                    onClick={() => setShowEditLetter(false)}
                    style={{ background: "none", border: "none", cursor: "pointer", display: "flex", color: "#888" }}
                  >
                    <X size={16} />
                  </button>
                </div>
                <div>
                  <label style={{ display: "block", color: "#555", fontSize: "0.8125rem", fontWeight: 500, marginBottom: 6 }}>
                    Délai de fourniture des documents (jours)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={90}
                    value={delayInputValue}
                    onChange={(e) => {
                      setDelayInputValue(e.target.value);
                      const v = parseInt(e.target.value, 10);
                      if (!isNaN(v) && v > 0) setDelayDays(v);
                    }}
                    className="rounded-lg outline-none"
                    style={{ width: 100, padding: "8px 10px", border: "1.5px solid #f5f5f5", fontSize: "0.875rem", color: "#2c3e50", background: "white" }}
                  />
                  <span style={{ color: "#94a3b8", fontSize: "0.75rem", marginLeft: 10 }}>
                    Date limite calculée : <strong style={{ color: "#e67e22" }}>{deadlineDate}</strong>
                  </span>
                </div>
                <div>
                  <label style={{ display: "block", color: "#555", fontSize: "0.8125rem", fontWeight: 500, marginBottom: 6 }}>
                    Éléments complémentaires à ajouter au courrier
                  </label>
                  <textarea
                    value={additionalContent}
                    onChange={(e) => setAdditionalContent(e.target.value)}
                    placeholder="Ajoutez ici un paragraphe, une précision ou une instruction supplémentaire…"
                    rows={3}
                    className="w-full rounded-lg outline-none resize-none"
                    style={{ padding: "10px 12px", border: "1.5px solid #f5f5f5", fontSize: "0.875rem", color: "#2c3e50", background: "white", lineHeight: 1.6 }}
                  />
                </div>
              </div>
            )}

            {/* Letter content */}
            <div className="p-6">
              <div
                className="rounded-xl p-6 font-mono"
                style={{
                  background: "#FAFAFA",
                  border: "1px solid #f5f5f5",
                  fontSize: "0.8125rem",
                  lineHeight: 1.7,
                  color: "#1A202C",
                }}
              >
                {/* Letterhead */}
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <div style={{ fontWeight: 700, fontSize: "0.875rem", color: "#2c3e50", fontFamily: "inherit" }}>
                      INSPECTION GÉNÉRALE
                    </div>
                    <div style={{ fontSize: "0.75rem", color: "#888" }}>République de Côte d'Ivoire</div>
                    <div style={{ fontSize: "0.75rem", color: "#888" }}>
                      01 BP 1234 — Abidjan 01
                    </div>
                  </div>
                  <div className="text-right">
                      <div style={{ fontSize: "0.75rem", color: "#888" }}>Réf. : {missionRef} / NC-2026-001</div>
                    <div style={{ fontSize: "0.75rem", color: "#888" }}>Abidjan, le {todayLabel}</div>
                  </div>
                </div>

                <div
                  className="mb-4"
                  style={{ height: 1, background: "#e67e22", opacity: 0.2 }}
                />

                <p style={{ marginBottom: 12 }}>
                  <strong style={{ fontSize: "1.05rem" }}>{missionStructure},</strong>
                </p>
                <p style={{ marginBottom: 12 }}>
                  J'ai l'honneur de vous informer qu'une mission d'<strong>inspection</strong> sera
                  conduite au sein de votre structure à compter du <strong>{missionVisitDate}</strong>, en
                  application de la note d'instruction n° <strong>NC-2026-001</strong> du Directeur de Cabinet.
                </p>
                <p style={{ marginBottom: 12 }}>
                  Vous voudrez bien prendre toutes dispositions utiles pour accueillir la délégation de
                  l'Inspection Générale, composée de <strong>{nbInspectors} inspecteur{nbInspectors > 1 ? "s" : ""}</strong>, et mettre à sa disposition
                  les documents listés en annexe au plus tard le <strong>{deadlineDate}</strong> (délai de{" "}
                  {delayDays} jour{delayDays > 1 ? "s" : ""}).
                </p>
                {additionalContent.trim() && (
                  <p style={{ marginBottom: 12 }}>{additionalContent.trim()}</p>
                )}
                <p style={{ marginBottom: 16 }}>
                  Je vous invite à accuser réception du présent courrier et à confirmer votre disponibilité.
                </p>

                <div className="text-right">
                  <div style={{ fontWeight: 600 }}>L'Inspecteur Général</div>
                  {signatureDataUrl ? (
                    <img
                      src={signatureDataUrl}
                      alt="Signature de l'Inspecteur Général"
                      style={{ height: 46, marginLeft: "auto", marginTop: 6, display: "block" }}
                    />
                  ) : (
                    <div style={{ fontSize: "0.75rem", color: "#888", marginTop: 4 }}>
                      [Signature numérique — IG]
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Send status */}
            <div className="px-5 pb-4 flex flex-col gap-3">
              {sent && sentAt ? (
                <div
                  className="flex items-center gap-3 rounded-xl px-4 py-3"
                  style={{ background: "#f0fdf4", border: "1.5px solid #bbf7d0" }}
                >
                  <CheckCircle2 size={18} style={{ color: "#27ae60", flexShrink: 0 }} />
                  <div>
                    <div style={{ color: "#15803d", fontWeight: 700, fontSize: "0.875rem" }}>
                      Courrier transmis à la structure
                    </div>
                    <div style={{ color: "#166534", fontSize: "0.75rem", marginTop: 2 }}>
                      Envoyé le{" "}
                      {sentAt.toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" })}{" "}
                      à {sentAt.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
                      {" · "}{missionStructure}
                    </div>
                  </div>
                </div>
              ) : (
                <Button onClick={handleSendLetter} disabled={!signatureDataUrl} icon={<Send size={15} />}>
                  Envoyer le courrier
                </Button>
              )}
            </div>
          </div>

          {/* Documents requested */}
          <div
            className="rounded-xl p-5"
            style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 style={{ color: "#2c3e50", fontWeight: 600 }}>Documents demandés à la structure</h3>
              <button
                onClick={() => setShowAddDocument((prev) => !prev)}
                className="flex items-center gap-1.5 rounded-lg px-3 py-1.5"
                style={{ background: "#fcfcfc", border: "1.5px solid #f5f5f5", color: "#666", fontSize: "0.8125rem", cursor: "pointer" }}
              >
                <Plus size={13} />
                Ajouter un document
              </button>
            </div>

            {showAddDocument && (
              <div className="mb-4 rounded-xl p-4" style={{ background: "#fcfcfc", border: "1.5px solid #f5f5f5" }}>
                <label style={{ display: "block", color: "#555", fontSize: "0.75rem", fontWeight: 500, marginBottom: 6 }}>
                  Nouveau document
                </label>
                <div className="flex gap-2">
                  <input
                    value={newDocumentLabel}
                    onChange={(e) => setNewDocumentLabel(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        addDocument();
                      }
                    }}
                    placeholder="Saisir le nom du document"
                    className="flex-1 rounded-lg outline-none"
                    style={{ padding: "8px 10px", border: "1.5px solid #f5f5f5", fontSize: "0.875rem", color: "#2c3e50", background: "white" }}
                    onFocus={(e) => (e.target.style.borderColor = "#e67e22")}
                    onBlur={(e) => (e.target.style.borderColor = "#f5f5f5")}
                  />
                  <button
                    type="button"
                    onClick={addDocument}
                    className="rounded-lg px-4 py-2"
                    style={{ background: "#e67e22", color: "white", border: "none", fontSize: "0.8125rem", fontWeight: 600, cursor: "pointer" }}
                  >
                    Ajouter
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddDocument(false);
                      setNewDocumentLabel("");
                    }}
                    className="rounded-lg px-4 py-2"
                    style={{ background: "#f5f5f5", color: "#666", border: "none", fontSize: "0.8125rem", cursor: "pointer" }}
                  >
                    Annuler
                  </button>
                </div>
              </div>
            )}

            <div className="flex flex-col gap-2 mb-5">
              {requestedDocs.map((doc) => (
                <label
                  key={doc.id}
                  className="flex items-center gap-3 rounded-lg px-3 py-2.5 cursor-pointer"
                  style={{ border: "1.5px solid #ffe4cc", background: "#F0F7FF" }}
                >
                  <button
                    type="button"
                    onClick={() => removeDocument(doc.id)}
                    title="Décocher pour retirer ce document de la demande"
                    style={{ background: "none", border: "none", padding: 0, cursor: "pointer", display: "flex" }}
                  >
                    <CheckSquare size={17} style={{ color: "#e67e22" }} />
                  </button>
                  <span style={{ color: "#2c3e50", fontSize: "0.8125rem", fontWeight: 500 }}>
                    {doc.label}
                  </span>
                  <span
                    className="ml-auto rounded-full px-2 py-0.5"
                    style={{ background: "#ffe6e6", color: "#B91C1C", fontSize: "0.6875rem", fontWeight: 500 }}
                  >
                    Obligatoire
                  </span>
                  <button
                    type="button"
                    onClick={() => removeDocument(doc.id)}
                    className="ml-1 rounded-full p-1"
                    style={{ background: "transparent", border: "none", color: "#b91c1c", cursor: "pointer" }}
                    aria-label={`Supprimer ${doc.label}`}
                  >
                    <Trash2 size={14} />
                  </button>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Right summary */}
        <div style={{ width: 240, flexShrink: 0 }}>
          <div
            className="rounded-xl p-4 sticky top-0"
            style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}
          >
            <h4 style={{ color: "#2c3e50", fontWeight: 600, marginBottom: 12 }}>Récapitulatif</h4>
            <div className="flex flex-col gap-3">
              <div>
                <div style={{ color: "#999", fontSize: "0.6875rem", fontWeight: 500, textTransform: "uppercase" }}>Mission</div>
                <div style={{ color: "#2c3e50", fontSize: "0.8125rem", fontWeight: 500 }}>{missionRef}</div>
              </div>
              <div>
                <div style={{ color: "#999", fontSize: "0.6875rem", fontWeight: 500, textTransform: "uppercase" }}>Structure</div>
                <div style={{ color: "#2c3e50", fontSize: "0.8125rem", fontWeight: 500 }}>{missionStructure}</div>
              </div>
              <div>
                <div style={{ color: "#999", fontSize: "0.6875rem", fontWeight: 500, textTransform: "uppercase" }}>Documents</div>
                <div style={{ color: "#2c3e50", fontSize: "0.8125rem", fontWeight: 500 }}>
                  {requestedDocs.length} document{requestedDocs.length > 1 ? "s" : ""} obligatoire{requestedDocs.length > 1 ? "s" : ""}
                </div>
              </div>
              <div>
                <div style={{ color: "#999", fontSize: "0.6875rem", fontWeight: 500, textTransform: "uppercase" }}>Statut courrier</div>
                <span
                  className="inline-block rounded-full px-2.5 py-1 mt-1"
                  style={{
                    background: sent ? "#f0fdf4" : "#fff5f0",
                    color: sent ? "#27ae60" : "#d35400",
                    fontSize: "0.75rem",
                    fontWeight: 500,
                  }}
                >
                  {sent ? "Envoyé" : "En attente d'envoi"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Action bar */}
      <div
        className="flex items-center justify-between rounded-xl px-5 py-3.5 mt-5 sticky bottom-0"
        style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 -4px 16px rgba(0,0,0,0.06)" }}
      >
        <Button variant="ghost" onClick={() => navigate("mission-plan")} icon={<ArrowLeft size={15} />}>
          Retour
        </Button>
        <div className="flex items-center gap-3">
          {!sent && (
            <span style={{ color: "#d97706", fontSize: "0.8125rem" }}>
              Envoyez d'abord le courrier officiel ci-dessus.
            </span>
          )}
          <Button
            variant="success"
            onClick={() => sent && navigate("missions-list")}
            disabled={!sent}
            title={sent ? undefined : "Le courrier doit être envoyé à la structure avant de clôturer le lancement"}
            iconTrailing={<CheckCircle2 size={15} />}
          >
            Clôturer le lancement
          </Button>
        </div>
      </div>
    </div>
  );
}


