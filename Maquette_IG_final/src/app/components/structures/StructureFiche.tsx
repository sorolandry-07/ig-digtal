import { useState } from "react";
import { ArrowLeft, MapPin, Building2, AlertTriangle, FileText, Download, Calendar } from "lucide-react";
import type { NavigateFn } from "../../App";
import { useApp } from "../../context/AppContext";

interface StructureFicheProps { navigate: NavigateFn; }
type Tab = "informations" | "historique" | "documents";

export function StructureFiche({ navigate }: StructureFicheProps) {
  const { structures, currentStructureId, missions, avisList } = useApp();
  const [activeTab, setActiveTab] = useState<Tab>("informations");

  const structure = structures.find((s) => s.id === currentStructureId) ?? null;

  const TABS: { key: Tab; label: string }[] = [
    { key: "informations", label: "Informations" },
    { key: "historique", label: "Historique missions" },
    { key: "documents", label: "Documents" },
  ];

  if (!structure) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl p-10" style={{ background: "white", border: "1px solid #f5f5f5" }}>
        <p style={{ color: "#999", fontSize: "0.875rem", marginBottom: 12 }}>Aucune structure sélectionnée.</p>
        <button onClick={() => navigate("structures")} className="flex items-center gap-2 rounded-lg px-4 py-2"
          style={{ background: "#e67e22", color: "white", border: "none", fontSize: "0.875rem", fontWeight: 600, cursor: "pointer" }}>
          <ArrowLeft size={14} /> Retour à la liste
        </button>
      </div>
    );
  }

  const structureMissions = missions.filter((m) => m.structure === structure.nom);
  const structureDocs = avisList.filter((a) => a.structure === structure.nom);

  return (
    <div className="flex flex-col">
      {/* Header */}
      <div className="rounded-xl p-6 mb-4" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
        <button onClick={() => navigate("structures")} className="flex items-center gap-2 mb-4"
          style={{ background: "none", border: "none", color: "#e67e22", fontSize: "0.8125rem", cursor: "pointer", padding: 0 }}>
          <ArrowLeft size={14} /> Retour à la liste
        </button>
        <div className="flex items-center gap-5">
          <div className="flex items-center justify-center rounded-xl" style={{ width: 60, height: 60, background: "#e67e22" }}>
            <Building2 size={26} color="white" />
          </div>
          <div className="flex-1">
            <div style={{ color: "#2c3e50", fontSize: "1.25rem", fontWeight: 700 }}>{structure.nom}</div>
            <div style={{ color: "#888", fontSize: "0.875rem", marginTop: 2 }}>{structure.type}</div>
            <div className="flex items-center gap-3 mt-2">
              <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1" style={{ background: "#fff5f0", color: "#d35400", fontSize: "0.75rem", fontWeight: 500, border: "1px solid #FDE68A" }}>
                <span className="rounded-full" style={{ width: 6, height: 6, background: "#e67e22", display: "inline-block" }} /> {structure.status}
              </span>
              {structure.alerte && (
                <div className="flex items-center gap-1.5">
                  <AlertTriangle size={13} style={{ color: "#e67e22" }} />
                  <span style={{ color: "#d35400", fontSize: "0.8125rem" }}>Inspection en retard sur le calendrier prévisionnel</span>
                </div>
              )}
            </div>
          </div>
          <div className="rounded-xl px-5 py-3 text-center" style={{ background: "#fcfcfc", border: "1px solid #f5f5f5" }}>
            <div style={{ color: "#2c3e50", fontSize: "1.125rem", fontWeight: 700 }}>{structureMissions.length}</div>
            <div style={{ color: "#888", fontSize: "0.75rem" }}>Mission{structureMissions.length > 1 ? "s" : ""}</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 rounded-xl p-1 mb-4" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)", width: "fit-content" }}>
        {TABS.map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)} className="rounded-lg px-4 py-2"
            style={{ background: activeTab === tab.key ? "#e67e22" : "transparent", color: activeTab === tab.key ? "white" : "#888",
              fontSize: "0.875rem", fontWeight: activeTab === tab.key ? 600 : 400, border: "none", cursor: "pointer" }}>
            {tab.label}
          </button>
        ))}
      </div>

      {/* INFORMATIONS TAB */}
      {activeTab === "informations" && (
        <div className="rounded-xl p-5" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
          <h3 style={{ color: "#2c3e50", fontWeight: 600, marginBottom: 16 }}>Informations générales</h3>
          <div className="grid grid-cols-2 gap-4">
            {[
              { label: "Dénomination officielle", value: structure.nom },
              { label: "Type de structure", value: structure.type },
              { label: "Responsable actuel", value: structure.responsable || "—" },
              { label: "Région", value: structure.region || "—" },
              { label: "Dernière inspection", value: structure.derniereInsp },
              { label: "Prochaine inspection prévue", value: structure.prochaineInsp },
            ].map(item => (
              <div key={item.label}>
                <div style={{ color: "#999", fontSize: "0.6875rem", fontWeight: 500, textTransform: "uppercase", marginBottom: 3 }}>{item.label}</div>
                <div style={{ color: "#2c3e50", fontSize: "0.875rem", fontWeight: 500 }}>{item.value}</div>
              </div>
            ))}
          </div>
          {structure.region && (
            <div className="flex items-center gap-3 mt-5 pt-5" style={{ borderTop: "1px solid #f5f5f5" }}>
              <MapPin size={15} style={{ color: "#e67e22" }} />
              <span style={{ color: "#555", fontSize: "0.875rem" }}>{structure.region}</span>
            </div>
          )}
        </div>
      )}

      {/* HISTORIQUE TAB */}
      {activeTab === "historique" && (
        <div className="flex flex-col gap-4">
          {structureMissions.length === 0 ? (
            <div className="flex items-center justify-center rounded-xl p-10" style={{ background: "white", border: "1px solid #f5f5f5" }}>
              <p style={{ color: "#999", fontSize: "0.875rem" }}>Aucune mission enregistrée pour cette structure.</p>
            </div>
          ) : (
            structureMissions.map((m, i) => (
              <div key={m.ref} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className="flex items-center justify-center rounded-full" style={{ width: 36, height: 36, background: "#e67e22", flexShrink: 0 }}>
                    <span style={{ color: "white", fontSize: "0.75rem", fontWeight: 700 }}>{structureMissions.length - i}</span>
                  </div>
                  {i < structureMissions.length - 1 && <div style={{ width: 2, flex: 1, background: "#f5f5f5", minHeight: 24, marginTop: 4 }} />}
                </div>
                <div className="flex-1 rounded-xl p-5 mb-4" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div style={{ color: "#e67e22", fontSize: "0.8125rem", fontWeight: 600 }}>{m.ref}</div>
                      <div style={{ color: "#2c3e50", fontSize: "0.9375rem", fontWeight: 700 }}>{m.type}</div>
                    </div>
                    <span className="rounded-full px-2.5 py-1" style={{ background: "#f0fdf4", color: "#27ae60", fontSize: "0.75rem", fontWeight: 500 }}>{m.status}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { label: "Début", value: m.debut || "—" },
                      { label: "Équipe", value: m.team || "—" },
                      { label: "Avancement", value: `${m.progress}%` },
                    ].map(item => (
                      <div key={item.label}>
                        <div style={{ color: "#999", fontSize: "0.6875rem", fontWeight: 500, textTransform: "uppercase" }}>{item.label}</div>
                        <div style={{ color: "#555", fontSize: "0.8125rem", fontWeight: 500 }}>{item.value}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* DOCUMENTS TAB */}
      {activeTab === "documents" && (
        <div className="rounded-xl overflow-hidden" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
          <div className="px-5 py-4" style={{ borderBottom: "1px solid #f5f5f5" }}>
            <h3 style={{ color: "#2c3e50", fontWeight: 600 }}>Avis de structure — {structureDocs.length} fichier{structureDocs.length > 1 ? "s" : ""}</h3>
          </div>
          {structureDocs.length === 0 ? (
            <div className="flex items-center justify-center py-10">
              <p style={{ color: "#999", fontSize: "0.875rem" }}>Aucun document archivé pour cette structure.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full" style={{ borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "#fcfcfc" }}>
                    {["Document", "Mission", "Téléversé le", ""].map(h => (
                      <th key={h} className="text-left px-4 py-3" style={{ fontSize: "0.6875rem", fontWeight: 600, color: "#888", textTransform: "uppercase" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {structureDocs.map(d => (
                    <tr key={d.missionRef} style={{ borderTop: "1px solid #f5f5f5" }}
                      onMouseEnter={e => (e.currentTarget.style.background = "#fcfcfc")} onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <FileText size={15} style={{ color: "#e67e22", flexShrink: 0 }} />
                          <span style={{ color: "#2c3e50", fontSize: "0.875rem", fontWeight: 500 }}>{d.fileName}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5"><span style={{ color: "#888", fontSize: "0.8125rem" }}>{d.missionRef}</span></td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-1.5">
                          <Calendar size={12} style={{ color: "#999" }} />
                          <span style={{ color: "#888", fontSize: "0.8125rem" }}>{new Date(d.uploadedAt).toLocaleDateString("fr-FR")}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        {d.fileDataUrl && (
                          <a href={d.fileDataUrl} download={d.fileName} className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 w-fit"
                            style={{ background: "#fcfcfc", border: "1px solid #f5f5f5", color: "#666", fontSize: "0.75rem", textDecoration: "none" }}>
                            <Download size={12} /> Télécharger
                          </a>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
