import { useState } from "react";
import {
  ClipboardList,
  FileCheck,
  Building2,
  Archive,
  CheckCircle2,
  Eye,
  Zap,
  Clock,
  UserCircle,
  Mail,
  FileText,
  Send,
  X,
  Pen,
  RotateCcw,
  AlertCircle,
  Download,
  Landmark,
} from "lucide-react";
import type { NavigateFn } from "../../App";
import { useApp } from "../../context/AppContext";
import { IG_SIGNATURE_URL } from "../../assets/igSignature";

interface DashboardProps {
  navigate: NavigateFn;
}

const STATUS_CONFIG = {
  "En préparation": { bg: "#fff5f0", color: "#e67e22", dot: "#e67e22" },
  "Sur le terrain": { bg: "#fff5f0", color: "#d35400", dot: "#e67e22" },
  "Rapport en attente": { bg: "#fff5f0", color: "#d35400", dot: "#F97316" },
  Validée: { bg: "#f0fdf4", color: "#27ae60", dot: "#27ae60" },
  Archivée: { bg: "#f0fdf4", color: "#27ae60", dot: "#27ae60" },
  Créée: { bg: "#fcfcfc", color: "#666", dot: "#999" },
};

type StatusKey = keyof typeof STATUS_CONFIG;

function StatusBadge({ status }: { status: StatusKey }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG["Créée"];
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1"
      style={{ background: cfg.bg, fontSize: "0.75rem", fontWeight: 500, color: cfg.color }}
    >
      <span className="rounded-full" style={{ width: 6, height: 6, background: cfg.dot, display: "inline-block" }} />
      {status}
    </span>
  );
}

function ProgressBar({ value }: { value: number }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 rounded-full overflow-hidden" style={{ height: 6, background: "#f5f5f5" }}>
        <div
          className="h-full rounded-full"
          style={{
            width: `${value}%`,
            background: value >= 80 ? "#27ae60" : value >= 50 ? "#e67e22" : "#e67e22",
          }}
        />
      </div>
      <span style={{ fontSize: "0.75rem", color: "#888", minWidth: 30 }}>{value}%</span>
    </div>
  );
}

const ACTIVITY = [
  {
    icon: FileCheck,
    color: "#27ae60",
    bg: "#f0fdf4",
    text: "Rapport MSN-2026-003 validé et signé",
    time: "Aujourd'hui, 09:42",
  },
  {
    icon: Zap,
    color: "#e67e22",
    bg: "#fff5f0",
    text: "Mission active déclenchée — structure ciblée",
    time: "Hier, 16:15",
  },
  {
    icon: ClipboardList,
    color: "#e67e22",
    bg: "#fff5f0",
    text: "Note NC-2026-001 reçue — Dir. Cabinet",
    time: "Hier, 11:30",
  },
  {
    icon: CheckCircle2,
    color: "#27ae60",
    bg: "#f0fdf4",
    text: "Dossier MSN-2026-002 archivé",
    time: "13 mai, 14:22",
  },
  {
    icon: UserCircle,
    color: "#27ae60",
    bg: "#f0fdf4",
    text: "Insp. Coulibaly affecté à MSN-2026-005",
    time: "12 mai, 10:08",
  },
];

export function Dashboard({ navigate }: DashboardProps) {
  const {
    missions,
    submissions,
    forwardSubmission,
    reports,
    signAndSendReport,
    requestReportCorrection,
    avisList,
    archiveAvis,
    demands,
    orgReports,
    setCurrentDemandRef,
    prefetNotifications,
  } = useApp();
  const [previewSubmissionId, setPreviewSubmissionId] = useState<string | null>(null);
  const previewSubmission = submissions.find((s) => s.id === previewSubmissionId) || null;
  const pendingSubmissions = submissions.filter((s) => !s.forwarded);
  const missionsToShow = missions.filter((m) => !["Validée", "Archivée"].includes(m.status)).slice(0, 5);
  const reportsToValidate = reports.filter((r) => r.status === "soumis");
  const pendingAvis = avisList.filter((a) => a.sentAt && !a.archived);
  const orgReportsToSign = orgReports.filter((r) => r.status === "soumis_ig");
  const prefetAvisRecus = prefetNotifications.filter((n) => n.avisSentAt);
  const handleOpenOrgReport = (demandRef: string) => {
    setCurrentDemandRef(demandRef);
    navigate("org-compte-rendu");
  };

  const [validatingRef, setValidatingRef] = useState<string | null>(null);
  const validatingReport = reports.find((r) => r.missionRef === validatingRef) || null;
  const [correctionNote, setCorrectionNote] = useState("");
  const [showCorrectionForm, setShowCorrectionForm] = useState(false);
  const signatureDataUrl = IG_SIGNATURE_URL;

  const openValidation = (missionRef: string) => {
    setValidatingRef(missionRef);
    setCorrectionNote("");
    setShowCorrectionForm(false);
  };
  const closeValidation = () => setValidatingRef(null);

  const handleValidateAndSign = () => {
    if (!validatingRef || !signatureDataUrl) return;
    signAndSendReport(validatingRef, signatureDataUrl);
    closeValidation();
  };
  const handleRequestCorrection = () => {
    if (!validatingRef || !correctionNote.trim()) return;
    requestReportCorrection(validatingRef, correctionNote.trim());
    closeValidation();
  };
  const activityItems = ACTIVITY.map((item, index) => {
    if (index === 1 && missionsToShow[0]) {
      return {
        ...item,
        text: `Mission ${missionsToShow[0].ref} déclenchée — ${missionsToShow[0].structure}`,
      };
    }
    return item;
  });

  const missionsEnCours = missions.filter(m => !["Validée", "Archivée"].includes(m.status)).length;
  // Compte les rapports réellement soumis et en attente de validation (source de vérité :
  // l'état des rapports), plutôt que le statut de la mission qui ne fait que le refléter.
  const rapportsAValider = reportsToValidate.length;
  // Structures ayant une mission active en ce moment (et non le nombre total de structures
  // du répertoire, qui ne varie pas avec l'avancement des missions).
  const structuresPlanifiees = new Set(
    missions.filter(m => !["Validée", "Archivée"].includes(m.status)).map(m => m.structure)
  ).size;
  const rapportsArchives = missions.filter(m => m.status === "Archivée").length;

  return (
    <div className="flex flex-col gap-5">
      {/* Header with title and action button */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-2">
        <h1 style={{ fontSize: "1.875rem", fontWeight: 700, color: "#2c3e50" }}>Tableau de bord</h1>
        <button
          onClick={() => navigate("mission-create")}
          className="flex items-center justify-center gap-2 rounded-lg px-4 py-2 sm:px-5 transition hover:brightness-95 active:brightness-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300 focus-visible:ring-offset-2"
          style={{
            background: "#e67e22",
            border: "none",
            color: "white",
            fontSize: "0.875rem",
            fontWeight: 600,
            cursor: "pointer",
            boxShadow: "0 4px 12px rgba(26,86,219,0.25)",
          }}
        >
          <ClipboardList size={16} />
          + Nouvelle mission
        </button>
      </div>

      {/* Documents reçus des structures */}
      {submissions.length > 0 && (
        <div
          className="rounded-xl overflow-hidden"
          style={{ background: "white", boxShadow: "0 1px 4px rgba(0,0,0,0.07)", border: "1px solid #f5f5f5" }}
        >
          <div
            className="flex items-center justify-between px-5 py-4"
            style={{ borderBottom: "1px solid #f5f5f5" }}
          >
            <div className="flex items-center gap-2">
              <Mail size={16} style={{ color: "#e67e22" }} />
              <h3 style={{ color: "#2c3e50", fontWeight: 600 }}>Documents reçus des structures</h3>
            </div>
            {pendingSubmissions.length > 0 && (
              <span
                className="flex items-center justify-center rounded-full"
                style={{ width: 22, height: 22, background: "#ffe6e6", color: "#EF4444", fontSize: "0.75rem", fontWeight: 700 }}
              >
                {pendingSubmissions.length}
              </span>
            )}
          </div>
          <div className="px-5 py-1">
            {submissions.slice(0, 5).map((s, i) => {
              const mission = missions.find((m) => m.ref === s.missionRef);
              const sentAtDate = new Date(s.sentAt).toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" });
              const sentAtTime = new Date(s.sentAt).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
              return (
                <div
                  key={s.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3.5"
                  style={{ borderBottom: i < Math.min(submissions.length, 5) - 1 ? "1px solid #fcfcfc" : "none" }}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className="flex items-center justify-center rounded-lg flex-shrink-0"
                      style={{ width: 34, height: 34, background: "#fff5f0" }}
                    >
                      <FileText size={16} style={{ color: "#e67e22" }} />
                    </div>
                    <div>
                      <div style={{ color: "#2c3e50", fontSize: "0.8125rem", fontWeight: 600 }}>{s.structure}</div>
                      <div style={{ color: "#999", fontSize: "0.75rem" }}>
                        {s.missionRef} · {s.files.length} document{s.files.length > 1 ? "s" : ""} · Reçu le {sentAtDate} à {sentAtTime}
                      </div>
                      {s.forwarded && s.forwardedAt && (
                        <div className="flex items-center gap-1 mt-1" style={{ color: "#27ae60", fontSize: "0.75rem", fontWeight: 500 }}>
                          <CheckCircle2 size={12} />
                          Transmis {mission ? `à ${mission.team}` : ""} le{" "}
                          {new Date(s.forwardedAt).toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" })}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      onClick={() => setPreviewSubmissionId(s.id)}
                      className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition hover:brightness-95 active:brightness-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300"
                      style={{ background: "#fcfcfc", color: "#666", fontSize: "0.75rem", fontWeight: 500, border: "1px solid #f0f0f0", cursor: "pointer" }}
                    >
                      <Eye size={12} />
                      Voir
                    </button>
                    {!s.forwarded && (
                      <button
                        onClick={() => forwardSubmission(s.id)}
                        className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition hover:brightness-95 active:brightness-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300"
                        style={{ background: "#fff5f0", color: "#e67e22", fontSize: "0.75rem", fontWeight: 600, border: "1px solid #ffe4cc", cursor: "pointer" }}
                      >
                        <Send size={12} />
                        Transmettre aux inspecteurs
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* KPI cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Missions en cours",
            value: String(missionsEnCours),
            icon: ClipboardList,
            iconBg: "#fff5f0",
            iconColor: "#e67e22",
            trend: `${missionsEnCours} active(s)`,
            trendColor: "#e67e22",
          },
          {
            label: "Rapports à valider",
            value: String(rapportsAValider),
            icon: FileCheck,
            iconBg: "#fff5f0",
            iconColor: "#d35400",
            trend: rapportsAValider > 0 ? "Urgent" : "Aucun",
            trendColor: rapportsAValider > 0 ? "#EF4444" : "#27ae60",
          },
          {
            label: "Structures planifiées",
            value: String(structuresPlanifiees),
            icon: Building2,
            iconBg: "#f0fdf4",
            iconColor: "#27ae60",
            trend: "T2 2026",
            trendColor: "#27ae60",
          },
          {
            label: "Rapports archivés",
            value: String(rapportsArchives),
            icon: Archive,
            iconBg: "#f0fdf4",
            iconColor: "#27ae60",
            trend: "Total cumulé",
            trendColor: "#888",
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-xl p-5"
              style={{ background: "white", boxShadow: "0 1px 4px rgba(0,0,0,0.07)", border: "1px solid #f5f5f5" }}
            >
              <div className="flex items-start justify-between mb-4">
                <div
                  className="flex items-center justify-center rounded-lg"
                  style={{ width: 40, height: 40, background: kpi.iconBg }}
                >
                  <Icon size={20} style={{ color: kpi.iconColor }} />
                </div>
              </div>
              <div style={{ fontSize: "1.75rem", fontWeight: 700, color: "#2c3e50", lineHeight: 1 }}>
                {kpi.value}
              </div>
              <div style={{ fontSize: "0.8125rem", color: "#888", marginTop: 4 }}>{kpi.label}</div>
              <span
                className="inline-block rounded-full px-2 py-0.5"
                style={{
                  fontSize: "0.6875rem",
                  color: kpi.trendColor,
                  background: `${kpi.trendColor}14`,
                  marginTop: 8,
                  fontWeight: 600,
                }}
              >
                {kpi.trend}
              </span>
            </div>
          );
        })}
      </div>

      {/* Table + side cards */}
      <div className="flex flex-col gap-5 xl:flex-row">
        {/* Missions table */}
        <div
          className="flex-1 rounded-xl overflow-hidden"
          style={{ background: "white", boxShadow: "0 1px 4px rgba(0,0,0,0.07)", border: "1px solid #f5f5f5" }}
        >
          <div
            className="flex items-center justify-between px-5 py-4"
            style={{ borderBottom: "1px solid #f5f5f5" }}
          >
            <h3 style={{ color: "#2c3e50", fontWeight: 600 }}>Missions en cours</h3>
            <button
              onClick={() => navigate("missions-list")}
              className="rounded-md transition hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300"
              style={{ color: "#e67e22", fontSize: "0.8125rem", fontWeight: 500, background: "none", border: "none", cursor: "pointer", padding: "2px 4px" }}
            >
              Voir tout →
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px]" style={{ borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "#fcfcfc" }}>
                  {["Structure", "Équipe", "Statut", "Avancement", "Échéance"].map((h) => (
                    <th
                      key={h}
                      className="text-left px-5 py-3"
                      style={{ fontSize: "0.75rem", fontWeight: 600, color: "#888", textTransform: "uppercase", letterSpacing: "0.04em" }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {missionsToShow.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-5 py-8 text-center" style={{ color: "#94a3b8", fontSize: "0.8125rem" }}>
                      Aucune mission en cours pour le moment.
                    </td>
                  </tr>
                )}
                {missionsToShow.map((m, i) => (
                  <tr
                    key={m.ref}
                    style={{ borderTop: i > 0 ? "1px solid #f5f5f5" : "none" }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = "#fcfcfc")}
                    onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                  >
                    <td className="px-5 py-3.5">
                      <div style={{ color: "#2c3e50", fontSize: "0.8125rem", fontWeight: 500 }}>{m.structure}</div>
                      <div style={{ color: "#999", fontSize: "0.75rem" }}>{m.ref}</div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span style={{ color: "#666", fontSize: "0.8125rem" }}>{m.team}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={m.status} />
                    </td>
                    <td className="px-5 py-3.5" style={{ minWidth: 140 }}>
                      <ProgressBar value={m.progress} />
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1.5">
                        <Clock size={13} style={{ color: "#999" }} />
                        <span style={{ color: "#666", fontSize: "0.8125rem" }}>{m.fin || "—"}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right column */}
        <div className="flex flex-col gap-4 w-full xl:w-[320px] xl:flex-shrink-0">
          {/* Reports to validate */}
          <div
            className="rounded-xl overflow-hidden"
            style={{ background: "white", boxShadow: "0 1px 4px rgba(0,0,0,0.07)", border: "1px solid #f5f5f5" }}
          >
            <div
              className="flex items-center justify-between px-4 py-3.5"
              style={{ borderBottom: "1px solid #f5f5f5" }}
            >
              <h3 style={{ color: "#2c3e50", fontSize: "0.9375rem", fontWeight: 600 }}>Rapports à valider</h3>
              <span
                className="flex items-center justify-center rounded-full"
                style={{ width: 22, height: 22, background: "#ffe6e6", color: "#EF4444", fontSize: "0.75rem", fontWeight: 700 }}
              >
                {reportsToValidate.length}
              </span>
            </div>
            <div className="px-4 py-1">
              {reportsToValidate.length === 0 && (
                <p style={{ color: "#94a3b8", fontSize: "0.8125rem", padding: "12px 0" }}>Aucun rapport en attente.</p>
              )}
              {reportsToValidate.map((r, i) => (
                <div
                  key={r.missionRef}
                  className="flex items-center justify-between py-3"
                  style={{ borderBottom: i < reportsToValidate.length - 1 ? "1px solid #fcfcfc" : "none" }}
                >
                  <div>
                    <div style={{ color: "#2c3e50", fontSize: "0.8125rem", fontWeight: 500 }}>{r.structure}</div>
                    <div style={{ color: "#999", fontSize: "0.75rem" }}>{r.missionRef}</div>
                  </div>
                  <button
                    onClick={() => openValidation(r.missionRef)}
                    className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition hover:brightness-95 active:brightness-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-300"
                    style={{ background: "#f0fdf4", color: "#27ae60", fontSize: "0.75rem", fontWeight: 500, border: "1px solid #c7f0d8", cursor: "pointer" }}
                  >
                    <Eye size={12} />
                    Valider
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Comptes rendus syndicaux à signer */}
          {orgReportsToSign.length > 0 && (
            <div
              className="rounded-xl overflow-hidden"
              style={{ background: "white", boxShadow: "0 1px 4px rgba(0,0,0,0.07)", border: "1px solid #f5f5f5" }}
            >
              <div className="flex items-center justify-between px-4 py-3.5" style={{ borderBottom: "1px solid #f5f5f5" }}>
                <h3 style={{ color: "#2c3e50", fontSize: "0.9375rem", fontWeight: 600 }}>Comptes rendus syndicaux à signer</h3>
                <span
                  className="flex items-center justify-center rounded-full"
                  style={{ width: 22, height: 22, background: "#ffe6e6", color: "#EF4444", fontSize: "0.75rem", fontWeight: 700 }}
                >
                  {orgReportsToSign.length}
                </span>
              </div>
              <div className="px-4 py-1">
                {orgReportsToSign.map((r, i) => {
                  const demand = demands.find((d) => d.ref === r.demandRef);
                  return (
                    <div
                      key={r.demandRef}
                      className="flex items-center justify-between py-3"
                      style={{ borderBottom: i < orgReportsToSign.length - 1 ? "1px solid #fcfcfc" : "none" }}
                    >
                      <div>
                        <div style={{ color: "#2c3e50", fontSize: "0.8125rem", fontWeight: 500 }}>{demand?.org ?? r.demandRef}</div>
                        <div style={{ color: "#999", fontSize: "0.75rem" }}>{r.demandRef}</div>
                      </div>
                      <button
                        onClick={() => handleOpenOrgReport(r.demandRef)}
                        className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition hover:brightness-95 active:brightness-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-300"
                        style={{ background: "#f0fdf4", color: "#27ae60", fontSize: "0.75rem", fontWeight: 500, border: "1px solid #c7f0d8", cursor: "pointer" }}
                      >
                        <Eye size={12} />
                        Signer
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Avis reçus des structures */}
          {pendingAvis.length > 0 && (
            <div
              className="rounded-xl overflow-hidden"
              style={{ background: "white", boxShadow: "0 1px 4px rgba(0,0,0,0.07)", border: "1px solid #f5f5f5" }}
            >
              <div className="flex items-center justify-between px-4 py-3.5" style={{ borderBottom: "1px solid #f5f5f5" }}>
                <h3 style={{ color: "#2c3e50", fontSize: "0.9375rem", fontWeight: 600 }}>Avis des structures</h3>
                <span
                  className="flex items-center justify-center rounded-full"
                  style={{ width: 22, height: 22, background: "#fff5f0", color: "#e67e22", fontSize: "0.75rem", fontWeight: 700 }}
                >
                  {pendingAvis.length}
                </span>
              </div>
              <div className="px-4 py-1">
                {pendingAvis.map((a, i) => (
                  <div
                    key={a.missionRef}
                    className="flex items-center justify-between py-3"
                    style={{ borderBottom: i < pendingAvis.length - 1 ? "1px solid #fcfcfc" : "none" }}
                  >
                    <div>
                      <div style={{ color: "#2c3e50", fontSize: "0.8125rem", fontWeight: 500 }}>{a.structure}</div>
                      <div style={{ color: "#999", fontSize: "0.75rem" }}>{a.missionRef} · {a.fileName}</div>
                    </div>
                    <button
                      onClick={() => archiveAvis(a.missionRef)}
                      className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition hover:brightness-95 active:brightness-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-300"
                      style={{ background: "#f0fdf4", color: "#27ae60", fontSize: "0.75rem", fontWeight: 500, border: "1px solid #c7f0d8", cursor: "pointer" }}
                    >
                      <Archive size={12} />
                      Archiver
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Avis du préfet reçus */}
          {prefetAvisRecus.length > 0 && (
            <div
              className="rounded-xl overflow-hidden"
              style={{ background: "white", boxShadow: "0 1px 4px rgba(0,0,0,0.07)", border: "1px solid #f5f5f5" }}
            >
              <div className="flex items-center justify-between px-4 py-3.5" style={{ borderBottom: "1px solid #f5f5f5" }}>
                <h3 style={{ color: "#2c3e50", fontSize: "0.9375rem", fontWeight: 600 }}>Avis des préfets</h3>
                <span
                  className="flex items-center justify-center rounded-full"
                  style={{ width: 22, height: 22, background: "#fff5f0", color: "#e67e22", fontSize: "0.75rem", fontWeight: 700 }}
                >
                  {prefetAvisRecus.length}
                </span>
              </div>
              <div className="px-4 py-1">
                {prefetAvisRecus.map((n, i) => (
                  <div
                    key={n.missionRef}
                    className="flex items-center justify-between gap-2 py-3"
                    style={{ borderBottom: i < prefetAvisRecus.length - 1 ? "1px solid #fcfcfc" : "none" }}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="flex items-center justify-center rounded-lg flex-shrink-0" style={{ width: 28, height: 28, background: "#F0F4FF" }}>
                        <Landmark size={13} style={{ color: "#3b5bdb" }} />
                      </div>
                      <div className="min-w-0">
                        <div style={{ color: "#2c3e50", fontSize: "0.8125rem", fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {n.structure || n.missionRef}
                        </div>
                        <div style={{ color: "#999", fontSize: "0.75rem" }}>{n.missionRef} · {n.avisFileName}</div>
                      </div>
                    </div>
                    {n.avisFileDataUrl && (
                      <a
                        href={n.avisFileDataUrl}
                        download={n.avisFileName || "avis"}
                        className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 flex-shrink-0"
                        style={{ background: "#f8fafc", color: "#475569", fontSize: "0.75rem", fontWeight: 500, border: "1px solid #eef0f2", textDecoration: "none" }}
                      >
                        <Download size={12} />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recent activity */}
          <div
            className="rounded-xl overflow-hidden"
            style={{ background: "white", boxShadow: "0 1px 4px rgba(0,0,0,0.07)", border: "1px solid #f5f5f5" }}
          >
            <div
              className="px-4 py-3.5"
              style={{ borderBottom: "1px solid #f5f5f5" }}
            >
              <h3 style={{ color: "#2c3e50", fontSize: "0.9375rem", fontWeight: 600 }}>Activité récente</h3>
            </div>
            <div className="px-4 py-2">
              {activityItems.map((a, i) => {
                const Icon = a.icon;
                return (
                  <div key={i} className="flex items-start gap-3 py-2.5" style={{ borderBottom: i < activityItems.length - 1 ? "1px solid #fcfcfc" : "none" }}>
                    <div
                      className="flex items-center justify-center rounded-lg flex-shrink-0 mt-0.5"
                      style={{ width: 28, height: 28, background: a.bg }}
                    >
                      <Icon size={13} style={{ color: a.color }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div style={{ color: "#2c3e50", fontSize: "0.8125rem", lineHeight: 1.4 }}>{a.text}</div>
                      <div style={{ color: "#999", fontSize: "0.75rem", marginTop: 2 }}>{a.time}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Preview modal for a structure's submitted documents */}
      {previewSubmission && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)" }}
          onClick={(e) => { if (e.target === e.currentTarget) setPreviewSubmissionId(null); }}
        >
          <div
            className="relative w-full rounded-2xl overflow-hidden flex flex-col"
            style={{ maxWidth: 520, maxHeight: "85vh", background: "white", boxShadow: "0 24px 64px rgba(0,0,0,0.25)" }}
          >
            <div
              className="flex items-center justify-between px-6 py-4 flex-shrink-0"
              style={{ background: "#e67e22", color: "white" }}
            >
              <div className="flex items-center gap-3">
                <Mail size={18} />
                <div>
                  <div style={{ fontWeight: 700, fontSize: "0.9375rem" }}>{previewSubmission.structure}</div>
                  <div style={{ fontSize: "0.75rem", opacity: 0.85 }}>Réf. {previewSubmission.missionRef}</div>
                </div>
              </div>
              <button
                onClick={() => setPreviewSubmissionId(null)}
                aria-label="Fermer"
                title="Fermer"
                className="transition hover:bg-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                style={{ background: "rgba(255,255,255,0.2)", border: "none", borderRadius: 8, padding: 6, cursor: "pointer", color: "white", display: "flex" }}
              >
                <X size={18} />
              </button>
            </div>
            <div className="overflow-y-auto flex-1 p-6">
              <div className="flex flex-col gap-2">
                {previewSubmission.files.map((f, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 px-4 py-2.5 rounded-xl"
                    style={{ background: "#fafafa", border: "1px solid #f0f0f0" }}
                  >
                    <FileText size={16} style={{ color: "#e67e22" }} />
                    <div>
                      <div style={{ color: "#2c3e50", fontSize: "0.8125rem", fontWeight: 500 }}>{f.label}</div>
                      <div style={{ color: "#999", fontSize: "0.75rem" }}>{f.fileName}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div
              className="flex items-center justify-between px-6 py-4 flex-shrink-0"
              style={{ borderTop: "1px solid #f0f0f0", background: "#fafafa" }}
            >
              {previewSubmission.forwarded ? (
                <span className="flex items-center gap-1.5" style={{ color: "#27ae60", fontSize: "0.8125rem", fontWeight: 600 }}>
                  <CheckCircle2 size={14} />
                  Déjà transmis aux inspecteurs
                </span>
              ) : (
                <button
                  onClick={() => { forwardSubmission(previewSubmission.id); setPreviewSubmissionId(null); }}
                  className="flex items-center gap-2 rounded-lg px-4 py-2 transition hover:brightness-95 active:brightness-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300"
                  style={{ background: "#e67e22", color: "white", border: "none", fontWeight: 600, fontSize: "0.8125rem", cursor: "pointer" }}
                >
                  <Send size={14} />
                  Transmettre aux inspecteurs
                </button>
              )}
              <button
                onClick={() => setPreviewSubmissionId(null)}
                className="rounded-xl px-5 py-2 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300"
                style={{ background: "white", color: "#666", border: "1px solid #e2e8f0", fontWeight: 600, fontSize: "0.875rem", cursor: "pointer" }}
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Validation / signature modal for a submitted mission report */}
      {validatingReport && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)" }}
          onClick={(e) => { if (e.target === e.currentTarget) closeValidation(); }}
        >
          <div
            className="relative w-full rounded-2xl overflow-hidden flex flex-col"
            style={{ maxWidth: 560, maxHeight: "90vh", background: "white", boxShadow: "0 24px 64px rgba(0,0,0,0.25)" }}
          >
            <div className="flex items-center justify-between px-6 py-4 flex-shrink-0" style={{ background: "#e67e22", color: "white" }}>
              <div className="flex items-center gap-3">
                <FileCheck size={18} />
                <div>
                  <div style={{ fontWeight: 700, fontSize: "0.9375rem" }}>{validatingReport.structure}</div>
                  <div style={{ fontSize: "0.75rem", opacity: 0.85 }}>Réf. {validatingReport.missionRef}</div>
                </div>
              </div>
              <button
                onClick={closeValidation}
                aria-label="Fermer"
                title="Fermer"
                className="transition hover:bg-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                style={{ background: "rgba(255,255,255,0.2)", border: "none", borderRadius: 8, padding: 6, cursor: "pointer", color: "white", display: "flex" }}
              >
                <X size={18} />
              </button>
            </div>

            <div className="overflow-y-auto flex-1 p-6 flex flex-col gap-4">
              {/* Report content preview */}
              <div>
                <div style={{ color: "#999", fontSize: "0.6875rem", fontWeight: 600, textTransform: "uppercase", marginBottom: 6 }}>
                  Rapport soumis
                </div>
                {validatingReport.content && (
                  <div
                    className="rounded-xl p-4 mb-2"
                    style={{ background: "#fafafa", border: "1px solid #f0f0f0", fontSize: "0.8125rem", color: "#475569", lineHeight: 1.6, maxHeight: 180, overflowY: "auto", whiteSpace: "pre-wrap" }}
                  >
                    {validatingReport.content}
                  </div>
                )}
                {validatingReport.fileName && (
                  <div className="flex items-center gap-3 rounded-xl p-3" style={{ background: "#fafafa", border: "1px solid #f0f0f0" }}>
                    <FileText size={16} style={{ color: "#e67e22" }} />
                    <span style={{ color: "#2c3e50", fontSize: "0.8125rem", fontWeight: 500, flex: 1 }}>{validatingReport.fileName}</span>
                    {validatingReport.fileDataUrl && (
                      <a
                        href={validatingReport.fileDataUrl}
                        download={validatingReport.fileName}
                        className="flex items-center gap-1.5 rounded-lg px-3 py-1.5"
                        style={{ background: "white", color: "#e67e22", border: "1px solid #ffe4cc", fontSize: "0.75rem", fontWeight: 600, textDecoration: "none" }}
                      >
                        <Download size={13} />
                        Télécharger
                      </a>
                    )}
                  </div>
                )}
              </div>

              {!showCorrectionForm ? (
                <>
                  {/* Signature IG */}
                  <div>
                    <div style={{ color: "#999", fontSize: "0.6875rem", fontWeight: 600, textTransform: "uppercase", marginBottom: 6 }}>
                      Signature numérique de l'Inspecteur Général
                    </div>
                    <div
                      className="flex items-center justify-center rounded-xl"
                      style={{ border: "1.5px solid #f0f0f0", borderRadius: 10, background: "#fcfcfc", width: "100%", maxWidth: 460, height: 120 }}
                    >
                      <img src={signatureDataUrl} alt="Signature de l'Inspecteur Général" style={{ maxHeight: 104, maxWidth: 444, objectFit: "contain" }} />
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={handleValidateAndSign}
                      disabled={!signatureDataUrl}
                      className={`flex-1 flex items-center justify-center gap-2 rounded-xl py-3 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300 ${signatureDataUrl ? "hover:brightness-95 active:brightness-90" : ""}`}
                      style={{
                        background: signatureDataUrl ? "#e67e22" : "#e2e8f0",
                        color: signatureDataUrl ? "white" : "#94a3b8",
                        border: "none",
                        fontSize: "0.9375rem",
                        fontWeight: 600,
                        cursor: signatureDataUrl ? "pointer" : "not-allowed",
                      }}
                    >
                      <Pen size={16} />
                      Valider, signer et envoyer à la structure
                    </button>
                    <button
                      onClick={() => setShowCorrectionForm(true)}
                      className="flex items-center gap-2 rounded-xl px-4 py-3 transition hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
                      style={{ background: "white", color: "#d35400", border: "1.5px solid #FCA5A5", fontSize: "0.875rem", fontWeight: 500, cursor: "pointer" }}
                    >
                      <RotateCcw size={15} />
                      Retourner pour correction
                    </button>
                  </div>
                </>
              ) : (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-2" style={{ color: "#b91c1c", fontSize: "0.8125rem", fontWeight: 600 }}>
                    <AlertCircle size={15} />
                    Motif de la correction demandée
                  </div>
                  <textarea
                    value={correctionNote}
                    onChange={(e) => setCorrectionNote(e.target.value)}
                    placeholder="Expliquez ce qui doit être corrigé avant nouvelle soumission…"
                    rows={4}
                    className="w-full rounded-lg resize-none focus:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
                    style={{ padding: "10px 12px", border: "1.5px solid #fecaca", fontSize: "0.875rem", color: "#2c3e50", background: "#fef2f2" }}
                  />
                  <div className="flex items-center gap-3">
                    <button
                      onClick={handleRequestCorrection}
                      disabled={!correctionNote.trim()}
                      className={`flex items-center gap-2 rounded-xl px-4 py-2.5 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300 ${correctionNote.trim() ? "hover:brightness-95 active:brightness-90" : ""}`}
                      style={{
                        background: correctionNote.trim() ? "#b91c1c" : "#e2e8f0",
                        color: correctionNote.trim() ? "white" : "#94a3b8",
                        border: "none",
                        fontSize: "0.875rem",
                        fontWeight: 600,
                        cursor: correctionNote.trim() ? "pointer" : "not-allowed",
                      }}
                    >
                      Envoyer la demande de correction
                    </button>
                    <button
                      onClick={() => setShowCorrectionForm(false)}
                      className="rounded-xl px-4 py-2.5 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300"
                      style={{ background: "white", color: "#666", border: "1px solid #e2e8f0", fontSize: "0.875rem", cursor: "pointer" }}
                    >
                      Annuler
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


