import { useState } from "react";
import { Search, Filter, FileText, X, Download, Eye, Lock, FileCheck, CheckCircle2, ClipboardList } from "lucide-react";
import { useApp } from "../../context/AppContext";

type ArchiveTab = "rapports" | "comptes-rendus" | "pv-passation";

type AccessLevel = "IG" | "Inspecteurs" | "Structure";
const ACCESS_CFG: Record<AccessLevel, { bg: string; color: string }> = {
  "IG":          { bg: "#fff5f0", color: "#e67e22" },
  "Inspecteurs": { bg: "#f0fdf4", color: "#27ae60" },
  "Structure":   { bg: "#fff5f0", color: "#d35400" },
};

interface ArchiveItem {
  id: string;
  ref: string;
  titre: string;
  sub: string;
  date: string;
  taille: string;
  fileName: string | null;
  dataUrl: string | null;
  acces: AccessLevel[];
}

function formatSize(dataUrl: string | null): string {
  if (!dataUrl) return "—";
  const base64 = dataUrl.split(",")[1] ?? "";
  const bytes = (base64.length * 3) / 4;
  if (bytes < 1024) return `${Math.round(bytes)} o`;
  const ko = bytes / 1024;
  if (ko < 1024) return `${ko.toFixed(1)} Ko`;
  return `${(ko / 1024).toFixed(1)} Mo`;
}

export function Archives() {
  const { avisList, reports, missions, orgReports, demands, passationPVs, passations } = useApp();
  const archivedAvis = avisList.filter((a) => a.archived);

  const RAPPORTS: ArchiveItem[] = reports
    .filter((r) => r.status === "envoye_structure")
    .map((r) => {
      const mission = missions.find((m) => m.ref === r.missionRef);
      return {
        id: r.missionRef,
        ref: r.missionRef,
        titre: `${mission?.type ?? "Mission"} — ${r.structure}`,
        sub: mission?.type ?? "—",
        date: r.sentToStructureAt ? new Date(r.sentToStructureAt).toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" }) : "—",
        taille: formatSize(r.fileDataUrl),
        fileName: r.fileName ?? `Rapport_${r.missionRef}.pdf`,
        dataUrl: r.fileDataUrl,
        acces: ["IG", "Inspecteurs", "Structure"] as AccessLevel[],
      };
    });

  const COMPTES_RENDUS: ArchiveItem[] = orgReports
    .filter((r) => r.status === "signe_transmis")
    .map((r) => {
      const demand = demands.find((d) => d.ref === r.demandRef);
      return {
        id: r.demandRef,
        ref: r.demandRef,
        titre: `Réunion ${demand?.org ?? "syndicat"} — ${demand?.objet ?? "Dialogue social"}`,
        sub: demand?.org ?? "—",
        date: r.transmittedAt ? new Date(r.transmittedAt).toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" }) : "—",
        taille: formatSize(r.fileDataUrl),
        fileName: r.fileName ?? `CompteRendu_${r.demandRef}.pdf`,
        dataUrl: r.fileDataUrl,
        acces: ["IG"] as AccessLevel[],
      };
    });

  const PV_PASSATION: ArchiveItem[] = passationPVs
    .filter((r) => r.status === "transmis")
    .map((r) => {
      const passation = passations.find((p) => p.ref === r.passationRef);
      return {
        id: r.passationRef,
        ref: r.passationRef,
        titre: passation?.structure ?? "Structure",
        sub: passation ? `${passation.sortant} → ${passation.entrant}` : "—",
        date: r.transmittedAt ? new Date(r.transmittedAt).toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" }) : "—",
        taille: formatSize(r.finalFileDataUrl ?? r.fileDataUrl),
        fileName: r.finalFileName ?? r.fileName ?? `PV_${r.passationRef}.pdf`,
        dataUrl: r.finalFileDataUrl ?? r.fileDataUrl,
        acces: ["IG", "Inspecteurs"] as AccessLevel[],
      };
    });

  const [activeTab, setActiveTab] = useState<ArchiveTab>("rapports");
  const [search, setSearch] = useState("");
  const [selectedItem, setSelectedItem] = useState<string | null>(null);

  const TABS: { key: ArchiveTab; label: string; count: number }[] = [
    { key: "rapports", label: "Rapports de mission", count: RAPPORTS.length },
    { key: "comptes-rendus", label: "Comptes rendus syndicaux", count: COMPTES_RENDUS.length },
    { key: "pv-passation", label: "PV passation de service", count: PV_PASSATION.length },
  ];

  const currentItems = activeTab === "rapports" ? RAPPORTS : activeTab === "comptes-rendus" ? COMPTES_RENDUS : PV_PASSATION;
  const filteredItems = currentItems.filter(item =>
    !search || item.ref.toLowerCase().includes(search.toLowerCase()) || item.titre.toLowerCase().includes(search.toLowerCase())
  );
  const selected = selectedItem !== null ? filteredItems.find(i => i.id === selectedItem) : null;

  return (
    <div className="flex flex-col gap-4">
      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Rapports de mission", value: RAPPORTS.length, color: "#e67e22", icon: FileCheck },
          { label: "Comptes rendus syndicaux", value: COMPTES_RENDUS.length, color: "#27ae60", icon: ClipboardList },
          { label: "PV de passation", value: PV_PASSATION.length, color: "#e74c3c", icon: CheckCircle2 },
        ].map(s => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="rounded-xl p-4" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
              <div className="flex items-end gap-2 mb-2">
                <div style={{ color: s.color, fontSize: "1.5rem", fontWeight: 700 }}>{s.value}</div>
                <Icon size={20} style={{ color: s.color, marginBottom: 2 }} />
              </div>
              <div style={{ color: "#888", fontSize: "0.8125rem" }}>{s.label}</div>
            </div>
          );
        })}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 rounded-xl p-1" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)", width: "fit-content" }}>
        {TABS.map(tab => (
          <button key={tab.key} onClick={() => { setActiveTab(tab.key); setSelectedItem(null); }} className="flex items-center gap-2 rounded-lg px-4 py-2"
            style={{ background: activeTab === tab.key ? "#e67e22" : "transparent", color: activeTab === tab.key ? "white" : "#888",
              fontSize: "0.875rem", fontWeight: activeTab === tab.key ? 600 : 400, border: "none", cursor: "pointer" }}>
            {tab.label}
            <span className="rounded-full px-1.5 py-0.5" style={{ background: activeTab === tab.key ? "rgba(255,255,255,0.2)" : "#f5f5f5", color: activeTab === tab.key ? "white" : "#666", fontSize: "0.6875rem", fontWeight: 600 }}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Search + table + panel */}
      <div className="flex gap-4">
        <div className="flex-1 flex flex-col gap-3">
          {/* Search */}
          <div className="flex items-center gap-3 rounded-xl px-4 py-3" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
            <div className="relative flex-1">
              <Search size={15} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#999" }} />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher dans les archives…" className="w-full rounded-lg outline-none"
                style={{ paddingLeft: 32, paddingRight: 12, paddingTop: 8, paddingBottom: 8, border: "1.5px solid #f5f5f5", fontSize: "0.8125rem", color: "#2c3e50", background: "#fcfcfc" }}
                onFocus={e => (e.target.style.borderColor = "#e67e22")} onBlur={e => (e.target.style.borderColor = "#f5f5f5")} />
            </div>
            <div className="flex items-center gap-2">
              <Filter size={14} style={{ color: "#999" }} />
              <select className="rounded-lg outline-none" style={{ padding: "8px 10px", border: "1.5px solid #f5f5f5", fontSize: "0.8125rem", color: "#666", background: "#fcfcfc", cursor: "pointer" }}>
                <option>Toutes les années</option>
                <option>2026</option>
                <option>2025</option>
                <option>2024</option>
              </select>
            </div>
          </div>

          {/* Table */}
          <div className="rounded-xl overflow-hidden" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
            <div className="overflow-x-auto">
              <table className="w-full" style={{ borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "#fcfcfc", borderBottom: "1px solid #f5f5f5" }}>
                    {["Référence", "Titre", activeTab === "rapports" ? "Type" : activeTab === "comptes-rendus" ? "Syndicat" : "Structure", "Date", "Accès", "Actions"].map(h => (
                      <th key={h} className="text-left px-4 py-3" style={{ fontSize: "0.6875rem", fontWeight: 600, color: "#888", textTransform: "uppercase", whiteSpace: "nowrap" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredItems.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center" style={{ color: "#94a3b8", fontSize: "0.8125rem" }}>
                        Aucun document archivé pour le moment.
                      </td>
                    </tr>
                  )}
                  {filteredItems.map(item => {
                    const isSelected = selectedItem === item.id;
                    return (
                      <tr key={item.id} onClick={() => setSelectedItem(isSelected ? null : item.id)}
                        style={{ borderTop: "1px solid #f5f5f5", background: isSelected ? "#fff5f0" : "transparent", cursor: "pointer" }}
                        onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = "#fcfcfc"; }}
                        onMouseLeave={e => { if (!isSelected) e.currentTarget.style.background = "transparent"; }}>
                        <td className="px-4 py-3.5"><span style={{ color: "#e67e22", fontSize: "0.8125rem", fontWeight: 600 }}>{item.ref}</span></td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2">
                            <FileText size={13} style={{ color: "#999", flexShrink: 0 }} />
                            <span style={{ color: "#2c3e50", fontSize: "0.875rem", fontWeight: 500 }}>{item.titre}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3.5"><span style={{ color: "#666", fontSize: "0.8125rem" }}>{item.sub}</span></td>
                        <td className="px-4 py-3.5"><span style={{ color: "#888", fontSize: "0.8125rem" }}>{item.date}</span></td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-1">
                            {item.acces.map(a => (
                              <span key={a} className="rounded-full px-2 py-0.5" style={{ background: ACCESS_CFG[a].bg, color: ACCESS_CFG[a].color, fontSize: "0.6875rem", fontWeight: 500 }}>{a}</span>
                            ))}
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-1.5" onClick={e => e.stopPropagation()}>
                            <button onClick={() => item.dataUrl && window.open(item.dataUrl, "_blank")} disabled={!item.dataUrl} className="flex items-center gap-1 rounded-lg px-2.5 py-1.5"
                              style={{ background: "#fff5f0", color: "#e67e22", border: "none", fontSize: "0.75rem", fontWeight: 500, cursor: item.dataUrl ? "pointer" : "not-allowed" }}>
                              <Eye size={12} /> Voir
                            </button>
                            {item.dataUrl ? (
                              <a href={item.dataUrl} download={item.fileName ?? item.ref} className="flex items-center gap-1 rounded-lg px-2.5 py-1.5"
                                style={{ background: "#f5f5f5", color: "#666", border: "none", fontSize: "0.75rem", fontWeight: 500, textDecoration: "none" }}>
                                <Download size={12} />
                              </a>
                            ) : (
                              <button disabled className="flex items-center gap-1 rounded-lg px-2.5 py-1.5" style={{ background: "#f5f5f5", color: "#ccc", border: "none", fontSize: "0.75rem", cursor: "not-allowed" }}>
                                <Download size={12} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="px-4 py-3" style={{ borderTop: "1px solid #f5f5f5" }}>
              <span style={{ color: "#888", fontSize: "0.8125rem" }}>{filteredItems.length} document{filteredItems.length > 1 ? "s" : ""}</span>
            </div>
          </div>
        </div>

        {/* Side preview panel */}
        {selected && (
          <div style={{ width: 300, flexShrink: 0 }}>
            <div className="rounded-xl overflow-hidden" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
              <div className="flex items-center justify-between px-4 py-3" style={{ background: "#fcfcfc", borderBottom: "1px solid #f5f5f5" }}>
                <h4 style={{ color: "#2c3e50", fontWeight: 600, fontSize: "0.875rem" }}>Aperçu du document</h4>
                <button onClick={() => setSelectedItem(null)} style={{ background: "none", border: "none", cursor: "pointer", color: "#999" }}>
                  <X size={16} />
                </button>
              </div>
              <div className="p-4">
                <div className="flex items-center justify-center rounded-xl mb-4" style={{ height: 120, background: "#F0F7FF", border: "1.5px dashed #ffe4cc" }}>
                  <div className="text-center">
                    <FileText size={32} style={{ color: "#e67e22", margin: "0 auto 8px" }} />
                    <span style={{ color: "#e67e22", fontSize: "0.75rem", fontWeight: 500 }}>{selected.fileName ?? "Document"}</span>
                  </div>
                </div>
                <div className="flex flex-col gap-2.5">
                  <div>
                    <div style={{ color: "#999", fontSize: "0.625rem", fontWeight: 500, textTransform: "uppercase" }}>Référence</div>
                    <div style={{ color: "#2c3e50", fontSize: "0.8125rem", fontWeight: 600 }}>{selected.ref}</div>
                  </div>
                  <div>
                    <div style={{ color: "#999", fontSize: "0.625rem", fontWeight: 500, textTransform: "uppercase" }}>Date d'archivage</div>
                    <div style={{ color: "#2c3e50", fontSize: "0.8125rem", fontWeight: 500 }}>{selected.date}</div>
                  </div>
                  <div>
                    <div style={{ color: "#999", fontSize: "0.625rem", fontWeight: 500, textTransform: "uppercase" }}>Taille</div>
                    <div style={{ color: "#2c3e50", fontSize: "0.8125rem", fontWeight: 500 }}>{selected.taille}</div>
                  </div>
                  <div>
                    <div style={{ color: "#999", fontSize: "0.625rem", fontWeight: 500, textTransform: "uppercase", marginBottom: 6 }}>Niveaux d'accès</div>
                    <div className="flex flex-col gap-1.5">
                      {selected.acces.map(a => (
                        <div key={a} className="flex items-center gap-2 rounded-lg px-3 py-2" style={{ background: ACCESS_CFG[a].bg }}>
                          <Lock size={12} style={{ color: ACCESS_CFG[a].color }} />
                          <span style={{ color: ACCESS_CFG[a].color, fontSize: "0.8125rem", fontWeight: 500 }}>{a}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="flex gap-2 mt-4">
                  <button onClick={() => selected.dataUrl && window.open(selected.dataUrl, "_blank")} disabled={!selected.dataUrl}
                    className="flex-1 flex items-center justify-center gap-1.5 rounded-lg py-2"
                    style={{ background: "#e67e22", color: "white", border: "none", fontSize: "0.8125rem", fontWeight: 600, cursor: selected.dataUrl ? "pointer" : "not-allowed" }}>
                    <Eye size={14} /> Consulter
                  </button>
                  {selected.dataUrl ? (
                    <a href={selected.dataUrl} download={selected.fileName ?? selected.ref}
                      className="flex items-center justify-center rounded-lg py-2 px-3"
                      style={{ background: "#fcfcfc", border: "1.5px solid #f5f5f5", color: "#666", fontSize: "0.8125rem", textDecoration: "none" }}>
                      <Download size={14} />
                    </a>
                  ) : (
                    <button disabled className="flex items-center justify-center rounded-lg py-2 px-3"
                      style={{ background: "#fcfcfc", border: "1.5px solid #f5f5f5", color: "#ccc", fontSize: "0.8125rem", cursor: "not-allowed" }}>
                      <Download size={14} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Avis des structures archivés — accessibles à l'IG et à la structure concernée */}
      {archivedAvis.length > 0 && (
        <div className="rounded-xl overflow-hidden" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
          <div className="px-5 py-4" style={{ borderBottom: "1px solid #f5f5f5" }}>
            <h3 style={{ color: "#2c3e50", fontWeight: 600 }}>Avis des structures archivés</h3>
          </div>
          <div className="px-5 py-2">
            {archivedAvis.map((a, i) => (
              <div
                key={a.missionRef}
                className="flex items-center justify-between py-3"
                style={{ borderBottom: i < archivedAvis.length - 1 ? "1px solid #f5f5f5" : "none" }}
              >
                <div className="flex items-center gap-3">
                  <FileText size={16} style={{ color: "#e67e22" }} />
                  <div>
                    <div style={{ color: "#2c3e50", fontSize: "0.875rem", fontWeight: 500 }}>{a.structure}</div>
                    <div style={{ color: "#888", fontSize: "0.75rem" }}>
                      {a.missionRef} · {a.fileName} · Archivé le{" "}
                      {a.archivedAt && new Date(a.archivedAt).toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" })}
                    </div>
                  </div>
                </div>
                {a.fileDataUrl && (
                  <a
                    href={a.fileDataUrl}
                    download={a.fileName}
                    className="flex items-center gap-1.5 rounded-lg px-3 py-1.5"
                    style={{ background: "#fff5f0", color: "#e67e22", fontSize: "0.75rem", fontWeight: 600, textDecoration: "none" }}
                  >
                    <Download size={13} />
                    Télécharger
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
