import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import {
  UploadCloud,
  Send,
  FileText,
  CheckCircle2,
  Archive,
  Mail,
  X,
  Calendar,
  Users,
  Eye,
  Clock,
  Download,
  FileCheck,
} from "lucide-react";
import type { NavigateFn } from "../../App";
import { useApp } from "../../context/AppContext";
import { StandaloneHeader } from "../common/StandaloneHeader";
import { AmbientBackground } from "../common/AmbientBackground";
import { Button } from "../common/Button";

interface DashboardStructureProps {
  navigate: NavigateFn;
}

type StructureDocument = {
  id: number;
  label: string;
  uploaded: boolean;
  fileName: string | null;
  dataUrl: string | null;
};

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function DashboardStructure({ navigate }: DashboardStructureProps) {
  const { dispatches, currentMission, addSubmission, reports, avisList, saveAvisDraft, sendAvis } = useApp();
  const [documents, setDocuments] = useState<StructureDocument[]>([]);
  const [sent, setSent] = useState(false);
  const [showLetterModal, setShowLetterModal] = useState(false);
  const [pendingDocId, setPendingDocId] = useState<number | null>(null);
  const [showArchiveModal, setShowArchiveModal] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const avisInputRef = useRef<HTMLInputElement | null>(null);

  const latestDispatch = dispatches[0];
  const missionStructure = latestDispatch?.structure || currentMission?.structure || "Votre structure";
  const dispatchDate = latestDispatch
    ? new Date(latestDispatch.sentAt).toLocaleDateString("fr-FR", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      })
    : null;
  const dispatchTime = latestDispatch
    ? new Date(latestDispatch.sentAt).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })
    : null;

  const lc = latestDispatch?.letterContent;
  const missionRef = latestDispatch?.missionRef || currentMission?.ref || "";

  // Keep the document checklist in sync with what the IG actually requested in the letter
  useEffect(() => {
    setDocuments(
      (lc?.requestedDocs ?? []).map((doc, i) => ({
        id: i,
        label: doc.label,
        uploaded: false,
        fileName: null,
        dataUrl: null,
      }))
    );
    setSent(false);
  }, [latestDispatch?.sentAt]);

  const allRequiredUploaded = documents.length > 0 && documents.every((d) => d.uploaded);

  const triggerUpload = (id: number) => {
    setPendingDocId(id);
    fileInputRef.current?.click();
  };

  const handleFileSelected = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || pendingDocId === null) return;
    const dataUrl = await readFileAsDataUrl(file);
    setDocuments((docs) =>
      docs.map((d) => (d.id === pendingDocId ? { ...d, uploaded: true, fileName: file.name, dataUrl } : d))
    );
    setPendingDocId(null);
  };

  const handleSendToIG = () => {
    if (!allRequiredUploaded) return;
    addSubmission({
      missionRef,
      structure: missionStructure,
      sentAt: new Date().toISOString(),
      files: documents
        .filter((d) => d.uploaded)
        .map((d) => ({ label: d.label, fileName: d.fileName || d.label, dataUrl: d.dataUrl })),
    });
    setSent(true);
  };

  const report = reports.find((r) => r.missionRef === missionRef && r.status === "envoye_structure") || null;
  const avis = avisList.find((a) => a.missionRef === missionRef) || null;

  const handleAvisSelected = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !report) return;
    const dataUrl = await readFileAsDataUrl(file);
    saveAvisDraft(missionRef, missionStructure, file.name, dataUrl);
  };

  const handleSendAvis = () => {
    if (!avis) return;
    sendAvis(missionRef);
  };

  const archivedAvisForStructure = avisList.filter((a) => a.archived && a.structure === missionStructure);

  return (
    <div className="min-h-screen flex flex-col relative" style={{ background: "#faf9f7" }}>
      <AmbientBackground />
      <div className="relative" style={{ zIndex: 1 }}>
        <StandaloneHeader
          navigate={navigate}
          subtitle="Espace Structure Contrôlée"
          actions={
            <button
              onClick={() => setShowArchiveModal(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors hover:bg-slate-100"
              style={{ color: "#475569", border: "none", background: "transparent", cursor: "pointer" }}
            >
              <Archive size={16} />
              Consulter archive
            </button>
          }
        />
      </div>

      {/* Main Content */}
      <main className="flex-1 p-6 relative" style={{ maxWidth: 760, margin: "0 auto", width: "100%", zIndex: 1 }}>

        {/* ── Courrier reçu banner ── */}
        {latestDispatch && (
          <div
            className="rounded-2xl p-5 mb-6"
            style={{ background: "white", border: "1px solid #eef0f2", boxShadow: "0 1px 3px rgba(15,23,42,0.04)" }}
          >
            {/* Header row */}
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div
                  className="flex items-center justify-center rounded-xl flex-shrink-0"
                  style={{ width: 44, height: 44, background: "#fff5f0" }}
                >
                  <Mail size={20} style={{ color: "#e67e22" }} />
                </div>
                <div>
                  <div style={{ color: "#2c3e50", fontWeight: 700, fontSize: "1rem" }}>
                    Courrier officiel reçu de l'Inspection Générale
                  </div>
                  <div className="flex items-center gap-2 mt-1" style={{ color: "#64748b", fontSize: "0.8125rem" }}>
                    <span
                      className="rounded-full px-2 py-0.5"
                      style={{ background: "#f0fdf4", color: "#27ae60", fontSize: "0.75rem", fontWeight: 600 }}
                    >
                      ✓ Reçu
                    </span>
                    <span>Réf. {latestDispatch.missionRef}</span>
                    <span>·</span>
                    <Clock size={12} />
                    <span>{dispatchDate} à {dispatchTime}</span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setShowLetterModal(true)}
                className="flex items-center gap-2 rounded-xl px-4 py-2 flex-shrink-0"
                style={{
                  background: "#e67e22",
                  color: "white",
                  border: "none",
                  fontSize: "0.875rem",
                  fontWeight: 600,
                  cursor: "pointer",
                  boxShadow: "0 4px 12px rgba(230, 126, 34,0.3)",
                }}
              >
                <Eye size={15} />
                Lire le courrier
              </button>
            </div>

            {/* Letter preview snippet */}
            {lc && (
              <div
                className="mt-4 rounded-xl p-4"
                style={{ background: "#fafafa", border: "1px solid #f0f0f0", fontSize: "0.8125rem", color: "#475569", lineHeight: 1.6 }}
              >
                <p>
                  <strong style={{ color: "#2c3e50" }}>{missionStructure},</strong>
                </p>
                <p className="mt-1" style={{ display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                  J'ai l'honneur de vous informer qu'une mission d'<strong>{(lc.missionType || "inspection").toLowerCase()}</strong> sera
                  conduite au sein de votre structure à compter du <strong>{lc.missionVisitDate || "À définir"}</strong>, en application
                  de la note d'instruction n° <strong>{lc.instructionRef || "NC-2026-001"}</strong>…
                </p>
                <button
                  onClick={() => setShowLetterModal(true)}
                  style={{ color: "#e67e22", background: "none", border: "none", cursor: "pointer", fontSize: "0.8125rem", fontWeight: 600, marginTop: 4, padding: 0 }}
                >
                  Lire la suite →
                </button>
              </div>
            )}

            {/* Key facts — texte éditorial plutôt qu'une rangée de badges */}
            {lc && (
              <div
                className="flex items-center gap-2 mt-4 pt-4 flex-wrap"
                style={{ borderTop: "1px solid #f3f0ec", color: "#6b7280", fontSize: "0.8125rem" }}
              >
                <Calendar size={13} style={{ color: "#a8a29e" }} />
                <span>
                  Documents à transmettre avant le <strong style={{ color: "#2c3e50" }}>{lc.deadlineDate || "—"}</strong>
                </span>
                <span style={{ color: "#d4d4d4" }}>·</span>
                <Users size={13} style={{ color: "#a8a29e" }} />
                <span>
                  Délégation de {lc.nbInspectors ?? 2} inspecteur{(lc.nbInspectors ?? 2) > 1 ? "s" : ""}
                </span>
              </div>
            )}
          </div>
        )}

        {/* ── Document transmission card ── */}
        <div
          className="bg-white rounded-2xl p-8"
          style={{ border: "1px solid #eef0f2", boxShadow: "0 1px 3px rgba(15,23,42,0.04)" }}
        >
          <div className="mb-7">
            <h1 style={{ fontSize: "1.1875rem", fontWeight: 700, color: "#2c3e50", marginBottom: "6px" }}>
              Transmission de documents
            </h1>
            <p style={{ color: "#7c8591", fontSize: "0.875rem" }}>
              L'Inspection Générale a sollicité les documents suivants dans le cadre de la mission active pour{" "}
              <strong style={{ color: "#2c3e50" }}>{missionStructure}</strong>. Veuillez les transmettre.
            </p>
          </div>

          {sent ? (
            <div className="flex flex-col items-center justify-center py-10">
              <div
                className="w-20 h-20 rounded-full flex items-center justify-center mb-6"
                style={{ background: "#f0fdf4" }}
              >
                <CheckCircle2 size={40} color="#27ae60" />
              </div>
              <h2 style={{ fontSize: "1.25rem", fontWeight: 600, color: "#2c3e50", marginBottom: "8px" }}>
                Documents envoyés avec succès
              </h2>
              <p style={{ color: "#64748b", textAlign: "center", maxWidth: "400px" }}>
                Vos documents ont bien été transmis à l'Inspection Générale. Vous pouvez maintenant vous déconnecter en toute sécurité.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-6">
              <input ref={fileInputRef} type="file" className="hidden" onChange={handleFileSelected} />

              {/* Document List */}
              <div className="flex flex-col gap-3">
                {documents.length === 0 && (
                  <p style={{ color: "#94a3b8", fontSize: "0.875rem", textAlign: "center" }}>
                    Aucun document demandé pour le moment.
                  </p>
                )}
                {documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between px-4 py-3 rounded-xl"
                    style={{
                      border: doc.uploaded ? "1px solid #27ae60" : "1px solid #e2e8f0",
                      background: doc.uploaded ? "#f0fdf4" : "white",
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <FileText size={18} style={{ color: doc.uploaded ? "#27ae60" : "#94a3b8" }} />
                      <div>
                        <span className="text-sm font-medium" style={{ color: doc.uploaded ? "#27ae60" : "#334155" }}>
                          {doc.label}
                        </span>
                        {doc.uploaded && doc.fileName && (
                          <div style={{ color: "#15803d", fontSize: "0.75rem" }}>{doc.fileName}</div>
                        )}
                      </div>
                    </div>
                    {doc.uploaded ? (
                      <span className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: "#27ae60" }}>
                        <CheckCircle2 size={14} /> Chargé
                      </span>
                    ) : (
                      <button
                        onClick={() => triggerUpload(doc.id)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors"
                        style={{ background: "#f8fafc", color: "#475569", border: "1px solid #cbd5e1", cursor: "pointer" }}
                      >
                        <UploadCloud size={14} /> Joindre
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center gap-4 mt-2">
                <Button size="lg" fullWidth disabled={!allRequiredUploaded} onClick={handleSendToIG} icon={<Send size={20} />}>
                  Envoyer à l'inspecteur général
                </Button>
              </div>

              {!allRequiredUploaded && (
                <div className="flex items-center gap-2 justify-center">
                  <div className="rounded-full flex-shrink-0" style={{ width: 6, height: 6, background: "#c8791f" }} />
                  <span style={{ color: "#8a7660", fontSize: "0.8125rem" }}>
                    Joignez tous les documents obligatoires avant d'envoyer.
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* ── Rapport de mission reçu de l'Inspection Générale ── */}
        {report && (
          <div
            className="bg-white rounded-2xl p-8 mt-6"
            style={{ border: "1px solid #eef0f2", boxShadow: "0 1px 3px rgba(15,23,42,0.04)" }}
          >
            <div className="flex items-start gap-3 mb-6">
              <div
                className="flex items-center justify-center rounded-xl flex-shrink-0"
                style={{ width: 44, height: 44, background: "#f0fdf4" }}
              >
                <FileCheck size={20} style={{ color: "#27ae60" }} />
              </div>
              <div>
                <div style={{ color: "#2c3e50", fontWeight: 700, fontSize: "1rem" }}>
                  Rapport de mission reçu — signé par l'Inspecteur Général
                </div>
                <div style={{ color: "#64748b", fontSize: "0.8125rem" }}>
                  Reçu le{" "}
                  {report.sentToStructureAt &&
                    new Date(report.sentToStructureAt).toLocaleDateString("fr-FR", {
                      day: "2-digit",
                      month: "long",
                      year: "numeric",
                    })}
                </div>
              </div>
            </div>

            <div
              className="rounded-xl p-4 mb-6 flex items-center gap-3"
              style={{ background: "#fafafa", border: "1px solid #f0f0f0" }}
            >
              <FileText size={18} style={{ color: "#27ae60", flexShrink: 0 }} />
              <div className="flex-1 min-w-0">
                <div style={{ color: "#2c3e50", fontSize: "0.875rem", fontWeight: 500 }}>
                  {report.fileName || `Rapport_${missionRef}.pdf`}
                </div>
                <div style={{ color: "#94a3b8", fontSize: "0.75rem" }}>Document officiel signé</div>
              </div>
              {report.fileDataUrl && (
                <a
                  href={report.fileDataUrl}
                  download={report.fileName || `Rapport_${missionRef}`}
                  className="flex items-center gap-1.5 rounded-lg px-3 py-1.5"
                  style={{ background: "white", color: "#27ae60", border: "1px solid #c7f0d8", fontSize: "0.8125rem", fontWeight: 600, textDecoration: "none" }}
                >
                  <Download size={14} />
                  Télécharger
                </a>
              )}
            </div>

            <input ref={avisInputRef} type="file" className="hidden" onChange={handleAvisSelected} />

            {avis?.sentAt ? (
              <div className="flex items-center gap-3">
                <div
                  className="flex items-center justify-center rounded-full flex-shrink-0"
                  style={{ width: 26, height: 26, background: "#1f7a4d" }}
                >
                  <CheckCircle2 size={14} color="white" />
                </div>
                <span style={{ color: "#33443d", fontSize: "0.875rem" }}>
                  Votre avis (<strong>{avis.fileName}</strong>) a été transmis à l'Inspecteur Général le{" "}
                  {new Date(avis.sentAt).toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" })}.
                </span>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <div style={{ color: "#2c3e50", fontSize: "0.875rem", fontWeight: 600 }}>
                  Joindre votre avis sur le rapport
                </div>
                {avis ? (
                  <div
                    className="flex items-center gap-3 rounded-xl px-4 py-3"
                    style={{ border: "1px solid #27ae60", background: "#f0fdf4" }}
                  >
                    <FileText size={16} style={{ color: "#27ae60" }} />
                    <span style={{ color: "#27ae60", fontSize: "0.8125rem", fontWeight: 500, flex: 1 }}>{avis.fileName}</span>
                    <button
                      onClick={() => avisInputRef.current?.click()}
                      className="rounded-lg px-3 py-1.5"
                      style={{ background: "white", border: "1px solid #cbd5e1", color: "#475569", fontSize: "0.75rem", fontWeight: 600, cursor: "pointer" }}
                    >
                      Remplacer
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => avisInputRef.current?.click()}
                    className="flex items-center justify-center gap-2 rounded-xl px-4 py-3"
                    style={{ background: "#f8fafc", border: "1.5px dashed #cbd5e1", color: "#475569", fontSize: "0.875rem", fontWeight: 600, cursor: "pointer" }}
                  >
                    <UploadCloud size={16} />
                    Joindre mon avis
                  </button>
                )}
                <Button disabled={!avis} onClick={handleSendAvis} icon={<Send size={18} />}>
                  Envoyer mon avis à l'Inspecteur Général
                </Button>
              </div>
            )}
          </div>
        )}
      </main>

      {/* ── Letter Full Modal ── */}
      {showLetterModal && latestDispatch && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)" }}
          onClick={(e) => { if (e.target === e.currentTarget) setShowLetterModal(false); }}
        >
          <div
            className="relative w-full rounded-2xl overflow-hidden flex flex-col"
            style={{
              maxWidth: 680,
              maxHeight: "90vh",
              background: "white",
              boxShadow: "0 24px 64px rgba(0,0,0,0.25)",
            }}
          >
            {/* Modal header */}
            <div
              className="flex items-center justify-between px-6 py-4 flex-shrink-0"
              style={{ background: "#e67e22", color: "white" }}
            >
              <div className="flex items-center gap-3">
                <Mail size={18} />
                <div>
                  <div style={{ fontWeight: 700, fontSize: "0.9375rem" }}>Courrier officiel de notification</div>
                  <div style={{ fontSize: "0.75rem", opacity: 0.85 }}>
                    Réf. {latestDispatch.missionRef} · {dispatchDate}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setShowLetterModal(false)}
                style={{ background: "rgba(255,255,255,0.2)", border: "none", borderRadius: 8, padding: 6, cursor: "pointer", color: "white", display: "flex" }}
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal scrollable body */}
            <div className="overflow-y-auto flex-1 p-6">
              {/* Letterhead */}
              <div
                className="rounded-2xl p-6"
                style={{
                  background: "#FAFAFA",
                  border: "1px solid #f0f0f0",
                  fontFamily: "'Georgia', serif",
                  fontSize: "0.875rem",
                  lineHeight: 1.8,
                  color: "#1A202C",
                }}
              >
                {/* Top of letter */}
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <div style={{ fontWeight: 700, fontSize: "0.9375rem", color: "#2c3e50", fontFamily: "inherit" }}>
                      INSPECTION GÉNÉRALE
                    </div>
                    <div style={{ fontSize: "0.75rem", color: "#888" }}>République de Côte d'Ivoire</div>
                    <div style={{ fontSize: "0.75rem", color: "#888" }}>01 BP 1234 — Abidjan 01</div>
                  </div>
                  <div className="text-right">
                    <div style={{ fontSize: "0.75rem", color: "#888" }}>
                      Réf. : {latestDispatch.missionRef} / {lc?.instructionRef ?? "NC-2026-001"}
                    </div>
                    <div style={{ fontSize: "0.75rem", color: "#888" }}>
                      Abidjan, le {dispatchDate}
                    </div>
                  </div>
                </div>

                <div style={{ height: 1, background: "#e67e22", opacity: 0.25, marginBottom: 20 }} />

                {/* Salutation */}
                <p style={{ marginBottom: 14, fontWeight: 600, fontSize: "1rem" }}>
                  {missionStructure},
                </p>

                {/* Body */}
                <p style={{ marginBottom: 14, textAlign: "justify" }}>
                  J'ai l'honneur de vous informer qu'une mission d'
                  <strong>{lc?.missionType?.toLowerCase() ?? "inspection"}</strong> sera conduite au sein de votre
                  structure à compter du <strong>{lc?.missionVisitDate ?? "—"}</strong>, en application de la note
                  d'instruction n° <strong>{lc?.instructionRef ?? "NC-2026-001"}</strong> du Directeur de Cabinet.
                </p>
                <p style={{ marginBottom: 14, textAlign: "justify" }}>
                  Vous voudrez bien prendre toutes dispositions utiles pour accueillir la délégation de l'Inspection
                  Générale, composée de{" "}
                  <strong>{lc?.nbInspectors ?? 2} inspecteur{(lc?.nbInspectors ?? 2) > 1 ? "s" : ""}</strong>, et
                  mettre à sa disposition les documents listés en annexe dans un délai de{" "}
                  <strong>{lc?.delayDays ?? 10} jours ouvrés</strong>.
                </p>
                <p style={{ marginBottom: 20, textAlign: "justify" }}>
                  Je vous invite à accuser réception du présent courrier et à confirmer votre disponibilité.
                </p>

                {/* Signature */}
                <div className="text-right mb-8">
                  <div style={{ fontWeight: 600 }}>L'Inspecteur Général</div>
                  {latestDispatch.signatureDataUrl ? (
                    <img
                      src={latestDispatch.signatureDataUrl}
                      alt="Signature de l'Inspecteur Général"
                      style={{ height: 46, marginLeft: "auto", marginTop: 6, display: "block" }}
                    />
                  ) : (
                    <div style={{ fontSize: "0.75rem", color: "#888", marginTop: 4 }}>
                      [Signature numérique — IG]
                    </div>
                  )}
                </div>

                <div style={{ height: 1, background: "#e67e22", opacity: 0.15, marginBottom: 20 }} />

                {/* Annex — Documents */}
                {lc?.requestedDocs && lc.requestedDocs.length > 0 && (
                  <div>
                    <div style={{ fontWeight: 700, fontSize: "0.875rem", color: "#2c3e50", marginBottom: 10 }}>
                      ANNEXE — Liste des documents à transmettre
                    </div>
                    <div className="flex flex-col gap-2">
                      {lc.requestedDocs.map((doc, i) => (
                        <div
                          key={i}
                          className="flex items-center justify-between px-4 py-2.5 rounded-xl"
                          style={{
                            background: "white",
                            border: "1px solid #fed7aa",
                          }}
                        >
                          <div className="flex items-center gap-2">
                            <FileText size={14} style={{ color: "#e67e22" }} />
                            <span style={{ fontSize: "0.8125rem", color: "#334155" }}>{doc.label}</span>
                          </div>
                          <span
                            className="rounded-full px-2 py-0.5"
                            style={{ background: "#fff5f0", color: "#e67e22", fontSize: "0.6875rem", fontWeight: 700 }}
                          >
                            Obligatoire
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Deadline reminder */}
                    <div
                      className="flex items-center gap-3 mt-4 rounded-xl px-4 py-3"
                      style={{ background: "#FFF8E7", border: "1.5px solid #FDE68A" }}
                    >
                      <Calendar size={15} style={{ color: "#D97706", flexShrink: 0 }} />
                      <span style={{ color: "#92400E", fontSize: "0.8125rem" }}>
                        Délai de fourniture :{" "}
                        <strong>{lc.delayDays} jours ouvrés</strong>
                      </span>
                      <span
                        className="ml-auto rounded-full px-3 py-1"
                        style={{ background: "#D97706", color: "white", fontSize: "0.75rem", fontWeight: 600, whiteSpace: "nowrap" }}
                      >
                        Date limite : {lc.deadlineDate}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Modal footer */}
            <div
              className="flex items-center justify-between px-6 py-4 flex-shrink-0"
              style={{ borderTop: "1px solid #f0f0f0", background: "#fafafa" }}
            >
              <span style={{ color: "#94a3b8", fontSize: "0.8125rem" }}>
                Document officiel — Inspection Générale
              </span>
              <button
                onClick={() => setShowLetterModal(false)}
                className="rounded-xl px-5 py-2"
                style={{ background: "#e67e22", color: "white", border: "none", fontWeight: 600, fontSize: "0.875rem", cursor: "pointer" }}
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Archive Modal ── */}
      {showArchiveModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)" }}
          onClick={(e) => { if (e.target === e.currentTarget) setShowArchiveModal(false); }}
        >
          <div
            className="relative w-full rounded-2xl overflow-hidden flex flex-col"
            style={{ maxWidth: 520, maxHeight: "85vh", background: "white", boxShadow: "0 24px 64px rgba(0,0,0,0.25)" }}
          >
            <div className="flex items-center justify-between px-6 py-4 flex-shrink-0" style={{ background: "#e67e22", color: "white" }}>
              <div className="flex items-center gap-3">
                <Archive size={18} />
                <div style={{ fontWeight: 700, fontSize: "0.9375rem" }}>Archives de {missionStructure}</div>
              </div>
              <button
                onClick={() => setShowArchiveModal(false)}
                style={{ background: "rgba(255,255,255,0.2)", border: "none", borderRadius: 8, padding: 6, cursor: "pointer", color: "white", display: "flex" }}
              >
                <X size={18} />
              </button>
            </div>
            <div className="overflow-y-auto flex-1 p-6">
              {archivedAvisForStructure.length === 0 ? (
                <p style={{ color: "#94a3b8", fontSize: "0.875rem", textAlign: "center" }}>
                  Aucun document archivé pour le moment.
                </p>
              ) : (
                <div className="flex flex-col gap-2">
                  {archivedAvisForStructure.map((a) => (
                    <div
                      key={a.missionRef}
                      className="flex items-center gap-3 px-4 py-2.5 rounded-xl"
                      style={{ background: "#fafafa", border: "1px solid #f0f0f0" }}
                    >
                      <FileText size={16} style={{ color: "#e67e22" }} />
                      <div className="flex-1 min-w-0">
                        <div style={{ color: "#2c3e50", fontSize: "0.8125rem", fontWeight: 500 }}>{a.fileName}</div>
                        <div style={{ color: "#94a3b8", fontSize: "0.75rem" }}>
                          {a.missionRef} · Archivé le{" "}
                          {a.archivedAt && new Date(a.archivedAt).toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" })}
                        </div>
                      </div>
                      {a.fileDataUrl && (
                        <a
                          href={a.fileDataUrl}
                          download={a.fileName}
                          className="flex items-center gap-1.5 rounded-lg px-3 py-1.5"
                          style={{ background: "white", color: "#e67e22", border: "1px solid #ffe4cc", fontSize: "0.75rem", fontWeight: 600, textDecoration: "none" }}
                        >
                          <Download size={13} />
                          Télécharger
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
