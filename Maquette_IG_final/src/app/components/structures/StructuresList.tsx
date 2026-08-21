import { useState, useEffect } from "react";
import { Search, Filter, Eye, Calendar, AlertTriangle, Building2, CheckCircle2, Clock } from "lucide-react";
import type { NavigateFn } from "../../App";
import { useApp } from "../../context/AppContext";
import { structureService } from "../../services/structureService";

interface StructuresListProps { navigate: NavigateFn; }

type StructStatus = "Jamais inspectée" | "Inspection en cours" | "Inspectée" | "À planifier";
const STATUS_CFG: Record<StructStatus, { bg: string; color: string; dot: string; border: string }> = {
  "Jamais inspectée":   { bg: "#FEF2F2", color: "#B91C1C", dot: "#EF4444",  border: "#FECACA" },
  "Inspection en cours":{ bg: "#fff5f0", color: "#e67e22", dot: "#e67e22",  border: "#ffe4cc" },
  "Inspectée":          { bg: "#f0fdf4", color: "#27ae60", dot: "#27ae60",  border: "#c7f0d8" },
  "À planifier":        { bg: "#fff5f0", color: "#d35400", dot: "#e67e22",  border: "#FDE68A" },
};

const TYPE_CFG: Record<string, { bg: string; color: string }> = {
  "Direction régionale": { bg: "#fff5f0", color: "#e67e22" },
  "Préfecture":          { bg: "#F0F9FF", color: "#0369A1" },
  "Mairie":              { bg: "#f0fdf4", color: "#27ae60" },
  "Centre hospitalier":  { bg: "#FDF4FF", color: "#7C3AED" },
  "Lycée technique":     { bg: "#fff5f0", color: "#d35400" },
  "Direction générale":  { bg: "#fcfcfc", color: "#666" },
};

function StatusBadge({ status }: { status: StructStatus }) {
  const cfg = STATUS_CFG[status];
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1" style={{ background: cfg.bg, fontSize: "0.75rem", fontWeight: 500, color: cfg.color, border: `1px solid ${cfg.border}` }}>
      <span className="rounded-full" style={{ width: 6, height: 6, background: cfg.dot, display: "inline-block" }} />
      {status}
    </span>
  );
}

export function StructuresList({ navigate }: StructuresListProps) {
  const { structures, setCurrentStructureId } = useApp();
  const [localStructures, setLocalStructures] = useState<typeof structures>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");

  useEffect(() => {
    structureService.getAll(structures).then((data) => {
      setLocalStructures(data);
    });
  }, [structures]);

  const filtered = localStructures.filter(s =>
    (!search || s.nom.toLowerCase().includes(search.toLowerCase()) || s.responsable.toLowerCase().includes(search.toLowerCase())) &&
    (!statusFilter || s.status === statusFilter) &&
    (!typeFilter || s.type === typeFilter)
  );

  const alerteCount = localStructures.filter(s => s.alerte).length;

  return (
    <div className="flex flex-col gap-4">
      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Total structures", value: localStructures.length, color: "#2c3e50", icon: Building2 },
          { label: "Inspectées", value: localStructures.filter(s => s.status === "Inspectée").length, color: "#27ae60", icon: CheckCircle2 },
          { label: "En cours", value: localStructures.filter(s => s.status === "Inspection en cours").length, color: "#e67e22", icon: Clock },
          { label: "À planifier / Jamais", value: localStructures.filter(s => ["À planifier", "Jamais inspectée"].includes(s.status)).length, color: "#d35400", icon: Calendar },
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

      {/* Alert */}
      {alerteCount > 0 && (
        <div className="flex items-center gap-3 rounded-xl px-4 py-3" style={{ background: "#fff5f0", border: "1.5px solid #FDE68A" }}>
          <AlertTriangle size={16} style={{ color: "#e67e22" }} />
          <span style={{ color: "#92400E", fontSize: "0.875rem" }}>
            <strong>{alerteCount} structure(s)</strong> dont l'inspection est en retard sur le calendrier prévisionnel.
          </span>
        </div>
      )}

      {/* Filters */}
      <div className="flex items-center gap-3 rounded-xl px-4 py-3" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
        <div className="relative flex-1">
          <Search size={15} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#999" }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher une structure ou un responsable…" className="w-full rounded-lg outline-none"
            style={{ paddingLeft: 32, paddingRight: 12, paddingTop: 8, paddingBottom: 8, border: "1.5px solid #f5f5f5", fontSize: "0.8125rem", color: "#2c3e50", background: "#fcfcfc" }}
            onFocus={e => (e.target.style.borderColor = "#e67e22")} onBlur={e => (e.target.style.borderColor = "#f5f5f5")} />
        </div>
        <div className="flex items-center gap-2">
          <Filter size={14} style={{ color: "#999" }} />
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="rounded-lg outline-none"
            style={{ padding: "8px 10px", border: "1.5px solid #f5f5f5", fontSize: "0.8125rem", color: "#666", background: "#fcfcfc", cursor: "pointer" }}>
            <option value="">Tous les statuts</option>
            {Object.keys(STATUS_CFG).map(s => <option key={s}>{s}</option>)}
          </select>
          <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} className="rounded-lg outline-none"
            style={{ padding: "8px 10px", border: "1.5px solid #f5f5f5", fontSize: "0.8125rem", color: "#666", background: "#fcfcfc", cursor: "pointer" }}>
            <option value="">Tous les types</option>
            {Object.keys(TYPE_CFG).map(t => <option key={t}>{t}</option>)}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl overflow-hidden" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
        <div className="overflow-x-auto">
          <table className="w-full" style={{ borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#fcfcfc", borderBottom: "1px solid #f5f5f5" }}>
                {["Structure", "Type", "Responsable", "Région", "Dernière inspection", "Prochaine inspection", "Statut", "Actions"].map(h => (
                  <th key={h} className="text-left px-4 py-3" style={{ fontSize: "0.6875rem", fontWeight: 600, color: "#888", textTransform: "uppercase", whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(s => {
                const typeCfg = TYPE_CFG[s.type] || { bg: "#fcfcfc", color: "#666" };
                return (
                  <tr key={s.id} style={{ borderTop: "1px solid #f5f5f5" }}
                    onMouseEnter={e => (e.currentTarget.style.background = "#fcfcfc")} onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <span style={{ color: "#2c3e50", fontSize: "0.875rem", fontWeight: 600 }}>{s.nom}</span>
                        {s.alerte && <AlertTriangle size={13} style={{ color: "#e67e22" }} />}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="rounded-full px-2.5 py-1" style={{ background: typeCfg.bg, color: typeCfg.color, fontSize: "0.75rem", fontWeight: 500 }}>{s.type}</span>
                    </td>
                    <td className="px-4 py-3.5"><span style={{ color: "#666", fontSize: "0.8125rem" }}>{s.responsable}</span></td>
                    <td className="px-4 py-3.5"><span style={{ color: s.region ? "#888" : "#cbd5e1", fontSize: "0.8125rem" }}>{s.region || "—"}</span></td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1.5">
                        <Calendar size={12} style={{ color: "#999" }} />
                        <span style={{ color: s.derniereInsp === "—" ? "#999" : "#888", fontSize: "0.8125rem" }}>{s.derniereInsp}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span style={{ color: s.prochaineInsp === "—" ? "#999" : "#555", fontSize: "0.8125rem", fontWeight: s.alerte ? 600 : 400 }}>{s.prochaineInsp}</span>
                    </td>
                    <td className="px-4 py-3.5"><StatusBadge status={s.status} /></td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1.5">
                        <button onClick={() => { setCurrentStructureId(s.id); navigate("structure-fiche"); }} className="flex items-center gap-1 rounded-lg px-2.5 py-1.5"
                          style={{ background: "#fff5f0", color: "#e67e22", border: "none", fontSize: "0.75rem", fontWeight: 500, cursor: "pointer" }}>
                          <Eye size={12} /> Fiche
                        </button>
                        <button className="flex items-center gap-1 rounded-lg px-2.5 py-1.5"
                          style={{ background: "#f5f5f5", color: "#666", border: "none", fontSize: "0.75rem", fontWeight: 500, cursor: "pointer" }}>
                          Planifier
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between px-4 py-3" style={{ borderTop: "1px solid #f5f5f5" }}>
          <span style={{ color: "#888", fontSize: "0.8125rem" }}>{filtered.length} structure{filtered.length > 1 ? "s" : ""}</span>
        </div>
      </div>
    </div>
  );
}


