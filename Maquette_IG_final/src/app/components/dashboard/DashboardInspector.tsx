import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import {
  FolderOpen,
  MapPin,
  FileEdit,
  FileCheck,
  Check,
  ClipboardList,
  FileText,
  Download,
  UploadCloud,
  Image as ImageIcon,
  StickyNote,
  Send,
  Users,
  ArrowRight,
  ArrowLeft,
  ArrowLeftRight,
  Landmark,
} from "lucide-react";
import type { NavigateFn, Screen } from "../../App";
import { useApp } from "../../context/AppContext";
import { StandaloneHeader } from "../common/StandaloneHeader";
import { StatusTimeline, type TimelineStep } from "../common/StatusTimeline";
import { AmbientBackground } from "../common/AmbientBackground";
import { Button } from "../common/Button";

interface DashboardInspectorProps {
  navigate: NavigateFn;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function DashboardInspector({ navigate }: DashboardInspectorProps) {
  const {
    currentMission,
    submissions,
    fieldPhotos,
    addFieldPhoto,
    fieldNotes,
    addFieldNote,
    reports,
    saveReportDraft,
    submitReport,
    avisList,
    demands,
    orgPlannings,
    orgMeetingRecords,
    setCurrentDemandRef,
    passations,
    passationRealisations,
    setCurrentPassationRef,
    prefetNotifications,
  } = useApp();
  const missionRef = currentMission?.ref || "";
  const missionStructure = currentMission?.structure || "Structure à préciser";
  const report = reports.find((r) => r.missionRef === missionRef) || null;

  // Détermine l'étape du wizard sur laquelle atterrir selon l'avancement réel du rapport.
  const stepForReport = (status: string | undefined) =>
    status === "soumis" || status === "envoye_structure" ? 4 : status === "corrections_demandees" ? 3 : 1;

  const [activeAction, setActiveAction] = useState<number>(() => stepForReport(report?.status));
  const [activeSection, setActiveSection] = useState<"syndicat" | "mission" | "passation">(() =>
    demands.some(d => d.mode === "designe" && d.designatedInspectorIds?.length && d.status !== "Traitée") ? "syndicat" : "mission"
  );
  const [noteText, setNoteText] = useState("");
  const [photoCaption, setPhotoCaption] = useState("");
  const [reportContent, setReportContent] = useState("");
  const [reportFile, setReportFile] = useState<{ fileName: string; dataUrl: string } | null>(null);
  const [savedFlash, setSavedFlash] = useState(false);
  // Une fois que l'inspecteur navigue lui-même dans le wizard, on arrête de le repositionner automatiquement.
  const userNavigatedRef = useRef(false);
  const goToStep = (id: number) => {
    userNavigatedRef.current = true;
    setActiveAction(id);
  };

  const missionSubmissions = submissions.filter((s) => s.forwarded && s.missionRef === missionRef);
  const missionPhotos = fieldPhotos.filter((p) => p.missionRef === missionRef);
  const missionNotes = fieldNotes.filter((n) => n.missionRef === missionRef);
  const avis = avisList.find((a) => a.missionRef === missionRef) || null;
  const prefetAvis = prefetNotifications.find((n) => n.missionRef === missionRef && n.avisSentAt) || null;

  // Seed the editor from the saved draft once per mission, without clobbering
  // in-progress edits every time the shared `reports` state updates elsewhere.
  useEffect(() => {
    setReportContent(report?.content ?? "");
    setReportFile(null);
    userNavigatedRef.current = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [missionRef]);

  // Atterrit sur l'étape correspondant à l'avancement réel du rapport dès que les données
  // sont chargées (asynchrone) — tant que l'inspecteur n'a pas commencé à naviguer lui-même.
  useEffect(() => {
    if (!userNavigatedRef.current) {
      setActiveAction(stepForReport(report?.status));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [missionRef, report?.status]);

  const actions = [
    {
      id: 1,
      title: "Préparer les outils de mission",
      description: "Consulter et télécharger les documents transmis par l'Inspecteur Général.",
      icon: FolderOpen,
      color: "#3b82f6",
      bg: "#eff6ff",
    },
    {
      id: 2,
      title: "Collecte terrain",
      description: "Uploader des photos et prendre des notes lors des visites.",
      icon: MapPin,
      color: "#e67e22",
      bg: "#fff5f0",
    },
    {
      id: 3,
      title: "Rédiger rapport de mission",
      description: "Rédiger ou téléverser le rapport à partir des photos et notes collectées.",
      icon: FileEdit,
      color: "#d946ef",
      bg: "#fdf4ff",
    },
    {
      id: 4,
      title: "Suivi de validation",
      description: "Suivre la validation et la signature du rapport par l'Inspecteur Général.",
      icon: FileCheck,
      color: "#27ae60",
      bg: "#f0fdf4",
    },
  ];

  const handlePhotoSelected = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !missionRef) return;
    const dataUrl = await readFileAsDataUrl(file);
    addFieldPhoto({ missionRef, fileName: file.name, dataUrl, caption: photoCaption });
    setPhotoCaption("");
  };

  const handleAddNote = () => {
    if (!noteText.trim() || !missionRef) return;
    addFieldNote(missionRef, noteText.trim());
    setNoteText("");
  };

  const handleReportFileSelected = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const dataUrl = await readFileAsDataUrl(file);
    setReportFile({ fileName: file.name, dataUrl });
  };

  const handleSaveDraft = () => {
    if (!missionRef) return;
    saveReportDraft(missionRef, missionStructure, {
      content: reportContent,
      fileName: reportFile?.fileName ?? report?.fileName ?? null,
      fileDataUrl: reportFile?.dataUrl ?? report?.fileDataUrl ?? null,
    });
    setSavedFlash(true);
    setTimeout(() => setSavedFlash(false), 2000);
  };

  const handleSubmitReport = () => {
    if (!missionRef) return;
    saveReportDraft(missionRef, missionStructure, {
      content: reportContent,
      fileName: reportFile?.fileName ?? report?.fileName ?? null,
      fileDataUrl: reportFile?.dataUrl ?? report?.fileDataUrl ?? null,
    });
    submitReport(missionRef);
  };

  const reportLocked = report?.status === "soumis" || report?.status === "envoye_structure";

  const assignedDemands = demands.filter(d => d.mode === "designe" && d.designatedInspectorIds?.length && d.status !== "Traitée");
  const getDemandStage = (demandRef: string): Screen => {
    const planning = orgPlannings.find(p => p.demandRef === demandRef);
    if (!planning?.date) return "org-planification";
    const record = orgMeetingRecords.find(m => m.demandRef === demandRef);
    if (!record?.closedAt) return "org-rencontre";
    return "org-compte-rendu";
  };
  const stageLabel: Partial<Record<Screen, string>> = {
    "org-planification": "Planifier la rencontre",
    "org-rencontre": "Conduire la rencontre",
    "org-compte-rendu": "Rédiger le compte rendu",
  };
  const handleOpenDemand = (demandRef: string) => {
    setCurrentDemandRef(demandRef);
    navigate(getDemandStage(demandRef));
  };

  const assignedPassations = passations.filter(p => p.status === "Programmée" || p.status === "Réalisée");
  const getPassationStage = (passationRef: string): Screen => {
    const realisation = passationRealisations.find(r => r.passationRef === passationRef);
    if (!realisation?.closedAt) return "passation-realisation";
    return "passation-pv";
  };
  const passationStageLabel: Partial<Record<Screen, string>> = {
    "passation-realisation": "Conduire la passation",
    "passation-pv": "Rédiger le procès-verbal",
  };
  const handleOpenPassation = (passationRef: string) => {
    setCurrentPassationRef(passationRef);
    navigate(getPassationStage(passationRef));
  };

  const submissionsDocCount = missionSubmissions.reduce((sum, s) => sum + s.files.length, 0);
  const fieldItemsCount = missionPhotos.length + missionNotes.length;
  const reportStatusLabel: Partial<Record<string, string>> = {
    brouillon: "Brouillon en cours",
    soumis: "Soumis, en attente",
    corrections_demandees: "À corriger",
    envoye_structure: "Envoyé à la structure",
  };
  const validationStageLabel = !report
    ? null
    : report.status === "envoye_structure"
    ? (avis?.sentAt ? "Terminé" : "Avis en attente")
    : report.status === "corrections_demandees"
    ? "Corrections demandées"
    : report.status === "soumis"
    ? "En attente de l'IG"
    : null;

  const actionMeta: Record<number, string | null> = {
    1: submissionsDocCount > 0 ? `${submissionsDocCount} document${submissionsDocCount > 1 ? "s" : ""} reçu${submissionsDocCount > 1 ? "s" : ""}` : null,
    2: fieldItemsCount > 0 ? `${missionPhotos.length} photo${missionPhotos.length > 1 ? "s" : ""} · ${missionNotes.length} note${missionNotes.length > 1 ? "s" : ""}` : null,
    3: report ? reportStatusLabel[report.status] ?? null : null,
    4: validationStageLabel,
  };

  return (
    <div className="min-h-screen flex flex-col relative" style={{ background: "#faf9f7" }}>
      <AmbientBackground />
      <div className="relative" style={{ zIndex: 1 }}>
        <StandaloneHeader navigate={navigate} subtitle="Espace Inspecteur" />
      </div>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center p-6 gap-5 relative" style={{ zIndex: 1 }}>
        {/* Section switcher */}
        <div className="w-full max-w-4xl flex items-center gap-1 rounded-xl p-1" style={{ background: "white", border: "1px solid #eef0f2", boxShadow: "0 1px 3px rgba(15,23,42,0.04)" }}>
          {([
            { key: "syndicat" as const, label: "Organisations Syndicales", icon: Users },
            { key: "mission" as const, label: "Mission de contrôle et d'inspection", icon: ClipboardList },
            { key: "passation" as const, label: "Passations de Service", icon: ArrowLeftRight },
          ]).map(tab => {
            const Icon = tab.icon;
            const active = activeSection === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveSection(tab.key)}
                className="flex-1 flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 transition-all"
                style={{ background: active ? "#e67e22" : "transparent", color: active ? "white" : "#64748b", fontSize: "0.875rem", fontWeight: active ? 600 : 500, border: "none", cursor: "pointer" }}
              >
                <Icon size={16} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {activeSection === "syndicat" && (
          <div className="w-full max-w-4xl bg-white rounded-2xl p-6 shadow-sm" style={{ border: "1px solid #e2e8f0" }}>
            <div className="flex items-center gap-2 mb-4">
              <Users size={18} style={{ color: "#e67e22" }} />
              <h2 style={{ fontSize: "1.0625rem", fontWeight: 700, color: "#2c3e50" }}>Missions syndicales assignées</h2>
            </div>
            {assignedDemands.length === 0 ? (
              <p style={{ color: "#94a3b8", fontSize: "0.875rem" }}>Aucune mission syndicale ne vous est assignée pour le moment.</p>
            ) : (
              <div className="flex flex-col gap-2">
                {assignedDemands.map(d => {
                  const stage = getDemandStage(d.ref);
                  return (
                    <button
                      key={d.ref}
                      onClick={() => handleOpenDemand(d.ref)}
                      className="flex items-center justify-between gap-3 rounded-xl px-4 py-3 text-left transition-colors hover:bg-slate-50"
                      style={{ border: "1px solid #e2e8f0", background: "white", cursor: "pointer" }}
                    >
                      <div>
                        <div style={{ color: "#2c3e50", fontSize: "0.875rem", fontWeight: 600 }}>{d.org} — {d.ref}</div>
                        <div style={{ color: "#64748b", fontSize: "0.8125rem" }}>{d.objet}</div>
                      </div>
                      <span className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 flex-shrink-0" style={{ background: "#fff5f0", color: "#e67e22", fontSize: "0.8125rem", fontWeight: 600 }}>
                        {stageLabel[stage]} <ArrowRight size={13} />
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeSection === "passation" && (
          <div className="w-full max-w-4xl bg-white rounded-2xl p-6 shadow-sm" style={{ border: "1px solid #e2e8f0" }}>
            <div className="flex items-center gap-2 mb-4">
              <ArrowLeftRight size={18} style={{ color: "#e67e22" }} />
              <h2 style={{ fontSize: "1.0625rem", fontWeight: 700, color: "#2c3e50" }}>Passations de service assignées</h2>
            </div>
            {assignedPassations.length === 0 ? (
              <p style={{ color: "#94a3b8", fontSize: "0.875rem" }}>Aucune passation de service ne vous est assignée pour le moment.</p>
            ) : (
              <div className="flex flex-col gap-2">
                {assignedPassations.map(p => {
                  const stage = getPassationStage(p.ref);
                  return (
                    <button
                      key={p.ref}
                      onClick={() => handleOpenPassation(p.ref)}
                      className="flex items-center justify-between gap-3 rounded-xl px-4 py-3 text-left transition-colors hover:bg-slate-50"
                      style={{ border: "1px solid #e2e8f0", background: "white", cursor: "pointer" }}
                    >
                      <div>
                        <div style={{ color: "#2c3e50", fontSize: "0.875rem", fontWeight: 600 }}>Passation {p.ref}</div>
                        <div style={{ color: "#64748b", fontSize: "0.8125rem" }}>Sortant {p.sortant} · Entrant {p.entrant}</div>
                      </div>
                      <span className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 flex-shrink-0" style={{ background: "#fff5f0", color: "#e67e22", fontSize: "0.8125rem", fontWeight: 600 }}>
                        {passationStageLabel[stage]} <ArrowRight size={13} />
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeSection === "mission" && (
        <div className="w-full max-w-4xl flex flex-col gap-5">
          {/* Compact page header — plus de bloc blanc centré, on est sur le fond ambiant */}
          <div className="flex items-center justify-between gap-4 flex-wrap px-1">
            <div className="flex items-center gap-3.5">
              <div
                className="flex items-center justify-center rounded-2xl flex-shrink-0"
                style={{ width: 50, height: 50, background: "linear-gradient(135deg, #e67e22 0%, #d35400 100%)", boxShadow: "0 6px 16px rgba(230, 126, 34,0.3)" }}
              >
                <ClipboardList size={24} color="white" />
              </div>
              <div>
                <div style={{ color: "#b3aca2", fontSize: "0.6875rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.07em" }}>
                  Cycle de la mission
                </div>
                <h1 style={{ fontSize: "1.375rem", fontWeight: 700, color: "#2c3e50", lineHeight: 1.2 }}>
                  {missionStructure}
                </h1>
              </div>
            </div>
            <span style={{ color: "#a8a29e", fontSize: "0.8125rem" }}>{missionRef || "Aucune mission active"}</span>
          </div>

          {/* Avis du préfet — information reçue pour cette mission, visible quel que soit l'onglet actif */}
          {prefetAvis && (
            <div
              className="flex items-center justify-between gap-3 flex-wrap rounded-xl px-4 py-3"
              style={{ background: "white", border: "1px solid #eef0f2", boxShadow: "0 1px 3px rgba(15,23,42,0.04)" }}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex items-center justify-center rounded-lg flex-shrink-0" style={{ width: 32, height: 32, background: "#F0F4FF" }}>
                  <Landmark size={15} style={{ color: "#3b5bdb" }} />
                </div>
                <div className="min-w-0">
                  <div style={{ color: "#2c3e50", fontSize: "0.8125rem", fontWeight: 600 }}>
                    Avis du préfet reçu — {prefetAvis.avisFileName}
                  </div>
                  <div style={{ color: "#94a3b8", fontSize: "0.75rem" }}>
                    Le {new Date(prefetAvis.avisSentAt as string).toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" })}
                  </div>
                </div>
              </div>
              {prefetAvis.avisFileDataUrl && (
                <a
                  href={prefetAvis.avisFileDataUrl}
                  download={prefetAvis.avisFileName || "avis-prefet"}
                  className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 flex-shrink-0"
                  style={{ background: "#f8fafc", border: "1px solid #cbd5e1", color: "#475569", fontSize: "0.75rem", fontWeight: 600, textDecoration: "none" }}
                >
                  <Download size={13} />
                  Télécharger
                </a>
              )}
            </div>
          )}

          {/* Frise d'étapes du wizard — une seule étape active à la fois, retour possible sur les étapes déjà visitées */}
          <div className="flex items-center w-full px-1">
            {actions.map((action, idx) => {
              const Icon = action.icon;
              const isDone = action.id < activeAction;
              const isCurrent = action.id === activeAction;
              const reachable = action.id <= activeAction;
              return (
                <div key={action.id} className="flex items-center" style={{ flex: idx < actions.length - 1 ? 1 : undefined }}>
                  <button
                    onClick={() => reachable && goToStep(action.id)}
                    className="flex items-center gap-2 rounded-full flex-shrink-0"
                    style={{
                      padding: "5px 12px 5px 5px",
                      background: isCurrent ? action.bg : "transparent",
                      border: "none",
                      cursor: reachable ? "pointer" : "default",
                    }}
                  >
                    <div
                      className="flex items-center justify-center rounded-full flex-shrink-0"
                      style={{ width: 30, height: 30, background: isDone ? "#1f7a4d" : isCurrent ? action.color : "#eef1f4" }}
                    >
                      {isDone ? <Check size={14} color="white" strokeWidth={3} /> : <Icon size={14} color={isCurrent ? "white" : "#a6adb5"} />}
                    </div>
                    <span
                      className="hidden sm:inline"
                      style={{
                        fontSize: "0.8125rem",
                        fontWeight: isCurrent ? 650 : 500,
                        color: isCurrent ? "#2c3e50" : isDone ? "#33443d" : "#a6adb5",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {action.title}
                    </span>
                  </button>
                  {idx < actions.length - 1 && (
                    <div style={{ height: 2, flex: 1, background: isDone ? "#1f7a4d" : "#e5e8eb", marginLeft: 2, marginRight: 2 }} />
                  )}
                </div>
              );
            })}
          </div>

          {/* ── Panel content : une seule étape à la fois ── */}
          <div className="rounded-2xl p-6" style={{ background: "white", border: "1px solid #eef0f2", boxShadow: "0 1px 3px rgba(15,23,42,0.04)" }}>
              {/* En-tête de l'étape active : icône, titre, description, méta */}
              {(() => {
                const current = actions.find((a) => a.id === activeAction)!;
                const CurrentIcon = current.icon;
                const meta = actionMeta[activeAction];
                return (
                  <div className="flex items-start gap-3.5 mb-6">
                    <div
                      className="flex items-center justify-center rounded-xl flex-shrink-0"
                      style={{ width: 46, height: 46, background: current.bg }}
                    >
                      <CurrentIcon size={22} style={{ color: current.color }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 style={{ fontSize: "1.0625rem", fontWeight: 650, color: "#2c3e50", marginBottom: "3px" }}>
                        {current.title}
                      </h3>
                      <p style={{ color: "#7c8591", fontSize: "0.8125rem", lineHeight: 1.5 }}>
                        {current.description}
                      </p>
                      {meta && (
                        <div className="flex items-center gap-1.5 mt-2">
                          <span className="rounded-full flex-shrink-0" style={{ width: 5, height: 5, background: current.color }} />
                          <span style={{ color: current.color, fontSize: "0.75rem", fontWeight: 600 }}>{meta}</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}

              {/* Panel 1: Préparer les outils de mission */}
              {activeAction === 1 && (
                <div className="flex flex-col gap-3">
                  {missionSubmissions.length === 0 && (
                    <p style={{ color: "#94a3b8", fontSize: "0.875rem" }}>
                      Aucun document n'a encore été transmis pour cette mission.
                    </p>
                  )}
                  {missionSubmissions.map((s) => (
                    <div key={s.id} className="rounded-xl p-4" style={{ background: "white", border: "1px solid #e2e8f0" }}>
                      <div style={{ color: "#2c3e50", fontSize: "0.8125rem", fontWeight: 600, marginBottom: 8 }}>
                        {s.structure} · {s.files.length} document{s.files.length > 1 ? "s" : ""}
                      </div>
                      <div className="flex flex-col gap-2">
                        {s.files.map((f, fi) => (
                          <div
                            key={fi}
                            className="flex items-center gap-3 px-4 py-2.5 rounded-xl"
                            style={{ background: "#fafafa", border: "1px solid #f0f0f0" }}
                          >
                            <FileText size={16} style={{ color: "#e67e22" }} />
                            <div className="flex-1 min-w-0">
                              <div style={{ color: "#2c3e50", fontSize: "0.8125rem", fontWeight: 500 }}>{f.label}</div>
                              <div style={{ color: "#999", fontSize: "0.75rem" }}>{f.fileName}</div>
                            </div>
                            {f.dataUrl ? (
                              <a
                                href={f.dataUrl}
                                download={f.fileName}
                                className="flex items-center gap-1.5 rounded-lg px-3 py-1.5"
                                style={{ background: "#fff5f0", color: "#e67e22", fontSize: "0.75rem", fontWeight: 600, textDecoration: "none" }}
                              >
                                <Download size={13} />
                                Télécharger
                              </a>
                            ) : (
                              <span style={{ color: "#cbd5e1", fontSize: "0.75rem" }}>Indisponible</span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}

                  <div className="flex justify-end mt-2">
                    <Button onClick={() => goToStep(2)} iconTrailing={<ArrowRight size={15} />}>
                      Continuer
                    </Button>
                  </div>
                </div>
              )}

              {/* Panel 2: Collecte terrain */}
              {activeAction === 2 && (
                <div className="flex flex-col gap-6">
                  <div>
                    <h3 style={{ color: "#2c3e50", fontWeight: 600, fontSize: "1rem", marginBottom: 10 }}>
                      Photos de terrain
                    </h3>
                    <div className="flex items-center gap-2 mb-3">
                      <input
                        value={photoCaption}
                        onChange={(e) => setPhotoCaption(e.target.value)}
                        placeholder="Légende de la photo (optionnel)"
                        className="flex-1 rounded-lg outline-none"
                        style={{ padding: "8px 10px", border: "1.5px solid #e2e8f0", fontSize: "0.8125rem", color: "#2c3e50", background: "white" }}
                      />
                      <label
                        className="flex items-center gap-2 rounded-lg px-4 py-2"
                        style={{ background: "#e67e22", color: "white", fontSize: "0.8125rem", fontWeight: 600, cursor: "pointer" }}
                      >
                        <UploadCloud size={15} />
                        Uploader une photo
                        <input type="file" accept="image/*" className="hidden" onChange={handlePhotoSelected} />
                      </label>
                    </div>
                    {missionPhotos.length === 0 ? (
                      <p style={{ color: "#94a3b8", fontSize: "0.8125rem" }}>Aucune photo enregistrée pour le moment.</p>
                    ) : (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {missionPhotos.map((p) => (
                          <div key={p.id} className="rounded-xl overflow-hidden" style={{ border: "1px solid #e2e8f0", background: "white" }}>
                            <img src={p.dataUrl} alt={p.caption || p.fileName} style={{ width: "100%", height: 110, objectFit: "cover" }} />
                            <div className="p-2">
                              <div style={{ color: "#2c3e50", fontSize: "0.75rem", fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                {p.caption || p.fileName}
                              </div>
                              <div style={{ color: "#999", fontSize: "0.6875rem" }}>
                                {new Date(p.createdAt).toLocaleDateString("fr-FR", { day: "2-digit", month: "short" })}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <h3 style={{ color: "#2c3e50", fontWeight: 600, fontSize: "1rem", marginBottom: 10 }}>
                      Notes de terrain
                    </h3>
                    <textarea
                      value={noteText}
                      onChange={(e) => setNoteText(e.target.value)}
                      placeholder="Notez vos observations, constats et remarques…"
                      rows={3}
                      className="w-full rounded-lg outline-none resize-none mb-2"
                      style={{ padding: "10px 12px", border: "1.5px solid #e2e8f0", fontSize: "0.875rem", color: "#2c3e50", background: "white", lineHeight: 1.6 }}
                    />
                    <Button
                      onClick={handleAddNote}
                      disabled={!noteText.trim()}
                      icon={<StickyNote size={14} />}
                      style={{ marginBottom: 12 }}
                    >
                      Ajouter la note
                    </Button>
                    <div className="flex flex-col gap-2">
                      {missionNotes.map((n) => (
                        <div key={n.id} className="rounded-lg px-3 py-2.5" style={{ background: "white", border: "1px solid #e2e8f0" }}>
                          <p style={{ color: "#334155", fontSize: "0.8125rem", lineHeight: 1.5 }}>{n.text}</p>
                          <div style={{ color: "#999", fontSize: "0.6875rem", marginTop: 4 }}>
                            {new Date(n.createdAt).toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" })} à{" "}
                            {new Date(n.createdAt).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <Button variant="ghost" onClick={() => goToStep(1)} icon={<ArrowLeft size={15} />}>
                      Retour
                    </Button>
                    <Button onClick={() => goToStep(3)} iconTrailing={<ArrowRight size={15} />}>
                      Continuer
                    </Button>
                  </div>
                </div>
              )}

              {/* Panel 3: Rédiger rapport de mission */}
              {activeAction === 3 && (
                <div className="flex flex-col gap-5">
                  {report?.status === "corrections_demandees" && (
                    <div className="flex items-start gap-3 pl-4" style={{ borderLeft: "3px solid #c4463a" }}>
                      <div>
                        <div style={{ color: "#4a2620", fontWeight: 650, fontSize: "0.8125rem" }}>
                          Corrections demandées par l'Inspecteur Général
                        </div>
                        <p style={{ color: "#6b524d", fontSize: "0.8125rem", marginTop: 4, lineHeight: 1.5 }}>{report.correctionNote}</p>
                      </div>
                    </div>
                  )}

                  {reportLocked ? (
                    <div className="flex flex-col gap-4">
                      <div className="flex items-center gap-2.5">
                        <div className="rounded-full flex-shrink-0" style={{ width: 7, height: 7, background: report?.status === "envoye_structure" ? "#1f7a4d" : "#c8791f" }} />
                        <span style={{ color: "#5a6169", fontSize: "0.8125rem" }}>
                          {report?.status === "envoye_structure"
                            ? "Rapport validé, signé et envoyé à la structure."
                            : "Rapport soumis — en attente de validation de l'Inspecteur Général."}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <Button variant="ghost" onClick={() => goToStep(2)} icon={<ArrowLeft size={15} />}>
                          Retour
                        </Button>
                        <Button onClick={() => goToStep(4)} iconTrailing={<ArrowRight size={15} />}>
                          Continuer vers le suivi
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div>
                        <h3 style={{ color: "#2c3e50", fontWeight: 600, fontSize: "1rem", marginBottom: 10 }}>
                          Éléments collectés sur le terrain
                        </h3>
                        <div className="flex items-center gap-4 mb-3" style={{ color: "#64748b", fontSize: "0.8125rem" }}>
                          <span className="flex items-center gap-1.5">
                            <ImageIcon size={14} /> {missionPhotos.length} photo{missionPhotos.length > 1 ? "s" : ""}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <StickyNote size={14} /> {missionNotes.length} note{missionNotes.length > 1 ? "s" : ""}
                          </span>
                        </div>
                        {missionNotes.length > 0 && (
                          <div className="flex flex-col gap-1.5 mb-2">
                            {missionNotes.map((n) => (
                              <div key={n.id} style={{ color: "#475569", fontSize: "0.8125rem", background: "white", border: "1px solid #e2e8f0", borderRadius: 8, padding: "6px 10px" }}>
                                {n.text}
                              </div>
                            ))}
                          </div>
                        )}
                        {missionPhotos.length > 0 && (
                          <div className="flex gap-2 flex-wrap">
                            {missionPhotos.map((p) => (
                              <img key={p.id} src={p.dataUrl} alt={p.caption || p.fileName} style={{ width: 56, height: 56, objectFit: "cover", borderRadius: 8, border: "1px solid #e2e8f0" }} />
                            ))}
                          </div>
                        )}
                      </div>

                      <div>
                        <h3 style={{ color: "#2c3e50", fontWeight: 600, fontSize: "1rem", marginBottom: 10 }}>
                          Rédiger le rapport
                        </h3>
                        <textarea
                          value={reportContent}
                          onChange={(e) => setReportContent(e.target.value)}
                          placeholder="Rédigez le rapport de mission (contexte, constats, recommandations)…"
                          rows={8}
                          className="w-full rounded-lg outline-none resize-none mb-3"
                          style={{ padding: "10px 12px", border: "1.5px solid #e2e8f0", fontSize: "0.875rem", color: "#2c3e50", background: "white", lineHeight: 1.6 }}
                        />
                        <div className="flex items-center gap-3 mb-2">
                          <span style={{ color: "#64748b", fontSize: "0.8125rem" }}>Ou téléverser un fichier :</span>
                          <label
                            className="flex items-center gap-2 rounded-lg px-3 py-1.5"
                            style={{ background: "white", border: "1.5px solid #cbd5e1", color: "#475569", fontSize: "0.8125rem", fontWeight: 600, cursor: "pointer" }}
                          >
                            <UploadCloud size={14} />
                            Choisir un fichier
                            <input type="file" className="hidden" onChange={handleReportFileSelected} />
                          </label>
                          {(reportFile?.fileName || report?.fileName) && (
                            <span style={{ color: "#27ae60", fontSize: "0.8125rem", fontWeight: 500 }}>
                              {reportFile?.fileName || report?.fileName}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <Button variant="ghost" onClick={() => goToStep(2)} icon={<ArrowLeft size={15} />}>
                          Retour
                        </Button>
                        <div className="flex items-center gap-3">
                          {savedFlash && (
                            <span style={{ color: "#27ae60", fontSize: "0.8125rem", fontWeight: 500 }}>Brouillon enregistré ✓</span>
                          )}
                          <Button variant="secondary" onClick={handleSaveDraft}>
                            Enregistrer le brouillon
                          </Button>
                          <Button
                            onClick={handleSubmitReport}
                            disabled={!reportContent.trim() && !report?.content?.trim() && !reportFile && !report?.fileName}
                            icon={<Send size={15} />}
                          >
                            Soumettre à l'Inspecteur Général
                          </Button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* Panel 4: Suivi de validation */}
              {activeAction === 4 && (
                <div className="flex flex-col gap-1">
                  {(() => {
                    const started = !!report;
                    const submitted = report?.status === "soumis" || report?.status === "corrections_demandees" || report?.status === "envoye_structure";
                    const blocked = report?.status === "corrections_demandees";
                    const validated = report?.status === "envoye_structure";

                    const steps: TimelineStep[] = [
                      {
                        key: "redaction",
                        label: "Rédaction du rapport",
                        state: started ? "done" : "current",
                      },
                      {
                        key: "soumission",
                        label: "Soumission à l'Inspecteur Général",
                        state: !started ? "upcoming" : submitted ? "done" : "current",
                        meta:
                          submitted && report?.submittedAt
                            ? `le ${new Date(report.submittedAt).toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" })}`
                            : undefined,
                      },
                      {
                        key: "validation",
                        label: blocked ? "Corrections demandées par l'IG" : "Validation par l'Inspecteur Général",
                        state: !submitted ? "upcoming" : blocked ? "blocked" : validated ? "done" : "current",
                        detail: blocked ? (
                          <div className="pl-0">
                            <p style={{ color: "#6b524d", fontSize: "0.8125rem", lineHeight: 1.5, marginBottom: 8 }}>{report?.correctionNote}</p>
                            <Button variant="danger" onClick={() => goToStep(3)}>
                              Corriger le rapport
                            </Button>
                          </div>
                        ) : undefined,
                      },
                      {
                        key: "envoi",
                        label: "Envoi à la structure et avis en retour",
                        state: !validated ? "upcoming" : avis?.sentAt ? "done" : "current",
                        meta: validated && report?.sentToStructureAt
                          ? `envoyé le ${new Date(report.sentToStructureAt).toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" })}`
                          : undefined,
                        detail: validated ? (
                          <span style={{ color: "#8a9099", fontSize: "0.8125rem" }}>
                            {avis?.sentAt ? "Avis de la structure reçu." : "En attente de l'avis en retour de la structure."}
                          </span>
                        ) : undefined,
                      },
                    ];

                    return <StatusTimeline steps={steps} />;
                  })()}

                  <div className="flex items-center justify-start mt-4">
                    <Button variant="ghost" onClick={() => goToStep(3)} icon={<ArrowLeft size={15} />}>
                      Retour au rapport
                    </Button>
                  </div>
                </div>
              )}
          </div>
        </div>
        )}
      </main>
    </div>
  );
}
