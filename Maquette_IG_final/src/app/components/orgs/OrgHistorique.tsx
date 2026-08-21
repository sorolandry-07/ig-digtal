import { useState } from "react";
import { Users, FileText, CheckCircle2, Clock, XCircle, ArrowRight, ArrowLeft, Download, Paperclip } from "lucide-react";
import { WizardProgress, ORG_STEPS } from "../common/WizardProgress";
import type { NavigateFn } from "../../App";
import { useApp } from "../../context/AppContext";

interface OrgHistoriqueProps { navigate: NavigateFn; }

function statusConfig(statut: string) {
  const s = statut.toLowerCase();
  if (s.includes("tenu") && !s.includes("non")) return { label: "Tenu", bg: "#f0fdf4", color: "#27ae60", border: "#c7f0d8", icon: CheckCircle2 };
  if (s.includes("cours")) return { label: "En cours", bg: "#fff5f0", color: "#d35400", border: "#FDE68A", icon: Clock };
  return { label: statut || "À faire", bg: "#FEF2F2", color: "#B91C1C", border: "#FECACA", icon: XCircle };
}

export function OrgHistorique({ navigate }: OrgHistoriqueProps) {
  const { currentDemand, demands, orgReports, orgMeetingRecords } = useApp();
  const [yearFilter, setYearFilter] = useState("Toutes");

  const org = currentDemand?.org ?? null;

  const pastMeetings = org
    ? demands
        .filter(d => d.org === org && d.ref !== currentDemand?.ref)
        .map(d => {
          const record = orgMeetingRecords.find(m => m.demandRef === d.ref);
          const report = orgReports.find(r => r.demandRef === d.ref);
          if (!record && !report) return null;
          return {
            ref: d.ref,
            date: d.date,
            objet: d.objet,
            inspectors: d.inspectors,
            resume: record?.notes || report?.content?.slice(0, 240) || "",
            engagements: record?.engagements ?? [],
            hasReport: report?.status === "signe_transmis",
          };
        })
        .filter((m): m is NonNullable<typeof m> => m !== null)
    : [];

  const filteredMeetings = pastMeetings.filter(m => yearFilter === "Toutes" || m.date.includes(yearFilter));
  const pendingEngagements = pastMeetings.flatMap(m => m.engagements.filter(e => !e.statut.toLowerCase().includes("tenu") || e.statut.toLowerCase().includes("non")));

  const sameOrgDemandRefs = new Set(demands.filter(d => org && d.org === org).map(d => d.ref));
  const pastReports = orgReports.filter(r => sameOrgDemandRefs.has(r.demandRef) && r.status === "signe_transmis" && r.fileDataUrl);

  return (
    <div className="flex flex-col">
      <WizardProgress currentStep={3} steps={ORG_STEPS} />

      <div className="flex gap-5">
        {/* Main content */}
        <div className="flex-1 flex flex-col gap-4">
          {/* Header */}
          <div className="rounded-xl p-4 flex items-center justify-between" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
            <div>
              <h3 style={{ color: "#2c3e50", fontWeight: 600 }}>{org ?? "Syndicat"} — Historique des rencontres</h3>
              <p style={{ color: "#888", fontSize: "0.8125rem", marginTop: 2 }}>
                <strong style={{ color: "#e67e22" }}>{pastMeetings.length}</strong> rencontre(s) enregistrée(s)
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span style={{ color: "#888", fontSize: "0.8125rem" }}>Filtrer :</span>
              {["Toutes", "2026", "2025"].map(y => (
                <button key={y} onClick={() => setYearFilter(y)}
                  className="rounded-lg px-3 py-1.5"
                  style={{ background: yearFilter === y ? "#e67e22" : "#f5f5f5", color: yearFilter === y ? "white" : "#666", border: "none", fontSize: "0.8125rem", fontWeight: yearFilter === y ? 600 : 400, cursor: "pointer" }}>
                  {y}
                </button>
              ))}
            </div>
          </div>

          {/* Documents disponibles */}
          <div className="rounded-xl p-4" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
            <h3 style={{ color: "#2c3e50", fontWeight: 600, marginBottom: 10 }}>Documents disponibles sur le syndicat</h3>
            <div className="flex flex-col gap-2">
              {currentDemand?.requestFileName && (
                <div className="flex items-center gap-3 rounded-lg px-3 py-2.5" style={{ background: "#fff5f0", border: "1px solid #ffe4cc" }}>
                  <Paperclip size={14} style={{ color: "#e67e22", flexShrink: 0 }} />
                  <div className="flex-1 min-w-0">
                    <div style={{ color: "#2c3e50", fontSize: "0.8125rem", fontWeight: 500 }}>{currentDemand.requestFileName}</div>
                    <div style={{ color: "#999", fontSize: "0.6875rem" }}>Demande initiale — {currentDemand.ref}</div>
                  </div>
                  {currentDemand.requestFileDataUrl && (
                    <a href={currentDemand.requestFileDataUrl} download={currentDemand.requestFileName}
                      className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5" style={{ background: "white", color: "#e67e22", border: "1px solid #ffe4cc", fontSize: "0.75rem", fontWeight: 600, textDecoration: "none" }}>
                      <Download size={12} /> Télécharger
                    </a>
                  )}
                </div>
              )}
              {pastReports.map(r => (
                <div key={r.demandRef} className="flex items-center gap-3 rounded-lg px-3 py-2.5" style={{ background: "#f0fdf4", border: "1px solid #c7f0d8" }}>
                  <FileText size={14} style={{ color: "#27ae60", flexShrink: 0 }} />
                  <div className="flex-1 min-w-0">
                    <div style={{ color: "#2c3e50", fontSize: "0.8125rem", fontWeight: 500 }}>{r.fileName || `Compte rendu ${r.demandRef}`}</div>
                    <div style={{ color: "#999", fontSize: "0.6875rem" }}>Compte rendu — {r.demandRef}</div>
                  </div>
                  {r.fileDataUrl && (
                    <a href={r.fileDataUrl} download={r.fileName || `${r.demandRef}.pdf`}
                      className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5" style={{ background: "white", color: "#27ae60", border: "1px solid #c7f0d8", fontSize: "0.75rem", fontWeight: 600, textDecoration: "none" }}>
                      <Download size={12} /> Télécharger
                    </a>
                  )}
                </div>
              ))}
              {!currentDemand?.requestFileName && pastReports.length === 0 && (
                <p style={{ color: "#999", fontSize: "0.8125rem" }}>Aucun document disponible pour ce syndicat.</p>
              )}
            </div>
          </div>

          {/* Timeline */}
          {filteredMeetings.length === 0 ? (
            <div className="rounded-xl p-6 text-center" style={{ background: "white", border: "1px solid #f5f5f5" }}>
              <p style={{ color: "#999", fontSize: "0.875rem" }}>Aucun historique de rencontre disponible pour ce syndicat.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-0">
              {filteredMeetings.map((meeting, i, arr) => (
                <div key={meeting.ref} className="flex gap-4">
                  {/* Timeline connector */}
                  <div className="flex flex-col items-center" style={{ width: 24, flexShrink: 0 }}>
                    <div className="rounded-full flex-shrink-0" style={{ width: 12, height: 12, background: "#e67e22", border: "2px solid #ffe4cc", marginTop: 20 }} />
                    {i < arr.length - 1 && <div style={{ width: 2, flex: 1, background: "#f5f5f5", marginTop: 4, marginBottom: 0, minHeight: 20 }} />}
                  </div>

                  {/* Card */}
                  <div className="flex-1 rounded-xl p-4 mb-3" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="flex items-center gap-3 mb-1">
                          <span style={{ color: "#e67e22", fontSize: "0.8125rem", fontWeight: 600 }}>{meeting.date}</span>
                          <span className="flex items-center gap-1.5" style={{ color: "#888", fontSize: "0.8125rem" }}>
                            <Users size={13} style={{ color: "#999" }} />{meeting.inspectors}
                          </span>
                        </div>
                        <div style={{ color: "#2c3e50", fontSize: "0.9375rem", fontWeight: 600 }}>{meeting.objet}</div>
                      </div>
                      {meeting.hasReport && (
                        <button className="flex items-center gap-1.5 rounded-lg px-3 py-1.5" style={{ background: "#fff5f0", color: "#e67e22", border: "1.5px solid #ffe4cc", fontSize: "0.75rem", fontWeight: 500, cursor: "pointer" }}>
                          <FileText size={12} /> Voir compte rendu
                        </button>
                      )}
                    </div>

                    {meeting.resume && <p style={{ color: "#666", fontSize: "0.875rem", lineHeight: 1.6, marginBottom: 12 }}>{meeting.resume}</p>}

                    {/* Engagements */}
                    {meeting.engagements.length > 0 && (
                      <div className="flex flex-col gap-2">
                        {meeting.engagements.map((eng, j) => {
                          const cfg = statusConfig(eng.statut);
                          const Icon = cfg.icon;
                          return (
                            <div key={j} className="flex items-center justify-between rounded-lg px-3 py-2"
                              style={{ background: cfg.bg, border: `1px solid ${cfg.border}` }}>
                              <div className="flex items-center gap-2">
                                <Icon size={13} style={{ color: cfg.color, flexShrink: 0 }} />
                                <span style={{ color: "#555", fontSize: "0.8125rem" }}>{eng.label}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span style={{ color: "#999", fontSize: "0.75rem" }}>Éch. {eng.echeance}</span>
                                <span className="rounded-full px-2 py-0.5" style={{ background: "white", color: cfg.color, fontSize: "0.6875rem", fontWeight: 600 }}>{cfg.label}</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: pending engagements */}
        <div style={{ width: 260, flexShrink: 0 }}>
          <div className="rounded-xl p-4" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
            <div className="flex items-center justify-between mb-3">
              <h4 style={{ color: "#2c3e50", fontWeight: 600 }}>Engagements non tenus</h4>
              <span className="rounded-full flex items-center justify-center" style={{ width: 22, height: 22, background: "#ffe6e6", color: "#EF4444", fontSize: "0.75rem", fontWeight: 700 }}>
                {pendingEngagements.length}
              </span>
            </div>
            {pendingEngagements.length === 0 ? (
              <p style={{ color: "#999", fontSize: "0.8125rem" }}>Aucun engagement en attente.</p>
            ) : (
              <div className="flex flex-col gap-2">
                {pendingEngagements.map((eng, i) => {
                  const cfg = statusConfig(eng.statut);
                  return (
                    <div key={i} className="rounded-lg p-2.5" style={{ background: cfg.bg, border: `1px solid ${cfg.border}` }}>
                      <div style={{ color: "#555", fontSize: "0.8125rem", fontWeight: 500, marginBottom: 4 }}>{eng.label}</div>
                      <div className="flex items-center justify-between">
                        <span style={{ color: "#999", fontSize: "0.75rem" }}>{eng.echeance}</span>
                        <span className="rounded-full px-2 py-0.5" style={{ background: "white", color: cfg.color, fontSize: "0.6875rem", fontWeight: 600 }}>{cfg.label}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Action bar */}
      <div className="flex items-center justify-between rounded-xl px-5 py-3.5 mt-5 sticky bottom-0"
        style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 -4px 16px rgba(0,0,0,0.06)" }}>
        <button onClick={() => navigate("org-designation")} className="flex items-center gap-2 rounded-lg px-4 py-2"
          style={{ background: "none", border: "1.5px solid #f5f5f5", color: "#888", fontSize: "0.8125rem", cursor: "pointer" }}>
          <ArrowLeft size={15} /> Retour
        </button>
        <button onClick={() => navigate("org-planification")} className="flex items-center gap-2 rounded-lg px-5 py-2"
          style={{ background: "#e67e22", border: "none", color: "white", fontSize: "0.875rem", fontWeight: 600, cursor: "pointer", boxShadow: "0 4px 12px rgba(26,86,219,0.25)" }}>
          Passer à la planification <ArrowRight size={15} />
        </button>
      </div>
    </div>
  );
}
