import { useState } from "react";
import { Search, LayoutGrid, List, Eye, UserPlus, Filter, Users, CheckCircle2, Briefcase } from "lucide-react";
import type { NavigateFn } from "../../App";
import { useApp } from "../../context/AppContext";

interface InspectorsListProps { navigate: NavigateFn; }

type InspStatus = "Disponible" | "En mission" | "En congé";
const STATUS_CFG: Record<InspStatus, { bg: string; color: string; dot: string }> = {
  "Disponible":  { bg: "#f0fdf4", color: "#27ae60", dot: "#27ae60" },
  "En mission":  { bg: "#fff5f0", color: "#e67e22", dot: "#e67e22" },
  "En congé":    { bg: "#f5f5f5", color: "#666", dot: "#999" },
};

function StatusBadge({ status }: { status: InspStatus }) {
  const cfg = STATUS_CFG[status];
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1" style={{ background: cfg.bg, fontSize: "0.75rem", fontWeight: 500, color: cfg.color }}>
      <span className="rounded-full" style={{ width: 6, height: 6, background: cfg.dot, display: "inline-block" }} />
      {status}
    </span>
  );
}

const AVATAR_COLORS = ["#e67e22", "#27ae60", "#9333EA", "#d35400", "#0369A1", "#27ae60"];

export function InspectorsList({ navigate }: InspectorsListProps) {
  const { inspectors } = useApp();
  const [view, setView] = useState<"grid" | "list">("grid");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const filtered = inspectors.filter(i =>
    (!search || i.nom.toLowerCase().includes(search.toLowerCase()) || i.specialite.toLowerCase().includes(search.toLowerCase())) &&
    (!statusFilter || i.status === statusFilter)
  );

  return (
    <div className="flex flex-col gap-4">
      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Total inspecteurs", value: inspectors.length, color: "#2c3e50", icon: Users },
          { label: "Disponibles", value: inspectors.filter(i => i.status === "Disponible").length, color: "#27ae60", icon: CheckCircle2 },
          { label: "En mission", value: inspectors.filter(i => i.status === "En mission").length, color: "#e67e22", icon: Briefcase },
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

      {/* Toolbar */}
      <div className="flex items-center gap-3 rounded-xl px-4 py-3" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
        <div className="relative flex-1">
          <Search size={15} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#999" }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher un inspecteur ou une spécialité…" className="w-full rounded-lg outline-none"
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
        </div>
        <div className="flex items-center gap-1 rounded-lg p-1" style={{ border: "1.5px solid #f5f5f5", background: "#fcfcfc" }}>
          <button onClick={() => setView("grid")} className="flex items-center justify-center rounded p-1.5"
            style={{ background: view === "grid" ? "#e67e22" : "transparent", color: view === "grid" ? "white" : "#888", border: "none", cursor: "pointer" }}>
            <LayoutGrid size={15} />
          </button>
          <button onClick={() => setView("list")} className="flex items-center justify-center rounded p-1.5"
            style={{ background: view === "list" ? "#e67e22" : "transparent", color: view === "list" ? "white" : "#888", border: "none", cursor: "pointer" }}>
            <List size={15} />
          </button>
        </div>
      </div>

      {/* Grid view */}
      {view === "grid" && (
        <div className="grid grid-cols-3 gap-4">
          {filtered.map((insp, idx) => (
            <div key={insp.id} className="rounded-xl p-5" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center justify-center rounded-full" style={{ width: 48, height: 48, background: AVATAR_COLORS[idx % AVATAR_COLORS.length] }}>
                  <span style={{ color: "white", fontSize: "1rem", fontWeight: 700 }}>{insp.initials}</span>
                </div>
                <StatusBadge status={insp.status} />
              </div>
              <div style={{ color: "#2c3e50", fontWeight: 700, marginBottom: 2 }}>{insp.nom}</div>
              <div style={{ color: "#888", fontSize: "0.8125rem", marginBottom: 1 }}>{insp.grade}</div>
              <div style={{ color: "#999", fontSize: "0.75rem", marginBottom: 12 }}>{insp.specialite} · {insp.region}</div>
              <div className="flex items-center justify-between mb-3 rounded-lg px-3 py-2" style={{ background: "#fcfcfc" }}>
                <span style={{ color: "#888", fontSize: "0.75rem" }}>Missions réalisées</span>
                <span style={{ color: "#2c3e50", fontSize: "0.875rem", fontWeight: 700 }}>{insp.missions}</span>
              </div>
              <div className="flex gap-2">
                <button onClick={() => navigate("inspector-profile")} className="flex-1 flex items-center justify-center gap-1.5 rounded-lg py-2"
                  style={{ background: "#fff5f0", color: "#e67e22", border: "none", fontSize: "0.75rem", fontWeight: 500, cursor: "pointer" }}>
                  <Eye size={13} /> Voir profil
                </button>
                <button className="flex-1 flex items-center justify-center gap-1.5 rounded-lg py-2"
                  style={{ background: "#f5f5f5", color: "#666", border: "none", fontSize: "0.75rem", fontWeight: 500, cursor: "pointer" }}>
                  <UserPlus size={13} /> Affecter
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* List view */}
      {view === "list" && (
        <div className="rounded-xl overflow-hidden" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
          <div className="overflow-x-auto">
            <table className="w-full" style={{ borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "#fcfcfc", borderBottom: "1px solid #f5f5f5" }}>
                  {["Inspecteur", "Grade", "Spécialité", "Région", "Missions", "Statut", "Actions"].map(h => (
                    <th key={h} className="text-left px-4 py-3" style={{ fontSize: "0.6875rem", fontWeight: 600, color: "#888", textTransform: "uppercase" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((insp, idx) => (
                  <tr key={insp.id} style={{ borderTop: "1px solid #f5f5f5" }}
                    onMouseEnter={e => (e.currentTarget.style.background = "#fcfcfc")} onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="flex items-center justify-center rounded-full" style={{ width: 32, height: 32, background: AVATAR_COLORS[idx % AVATAR_COLORS.length] }}>
                          <span style={{ color: "white", fontSize: "0.6875rem", fontWeight: 700 }}>{insp.initials}</span>
                        </div>
                        <span style={{ color: "#2c3e50", fontSize: "0.875rem", fontWeight: 600 }}>{insp.nom}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5"><span style={{ color: "#666", fontSize: "0.8125rem" }}>{insp.grade}</span></td>
                    <td className="px-4 py-3.5"><span style={{ color: "#666", fontSize: "0.8125rem" }}>{insp.specialite}</span></td>
                    <td className="px-4 py-3.5"><span style={{ color: "#888", fontSize: "0.8125rem" }}>{insp.region}</span></td>
                    <td className="px-4 py-3.5"><span style={{ color: "#2c3e50", fontSize: "0.875rem", fontWeight: 600 }}>{insp.missions}</span></td>
                    <td className="px-4 py-3.5"><StatusBadge status={insp.status} /></td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1.5">
                        <button onClick={() => navigate("inspector-profile")} className="flex items-center gap-1 rounded-lg px-2.5 py-1.5"
                          style={{ background: "#fff5f0", color: "#e67e22", border: "none", fontSize: "0.75rem", fontWeight: 500, cursor: "pointer" }}>
                          <Eye size={12} /> Voir
                        </button>
                        <button className="flex items-center gap-1 rounded-lg px-2.5 py-1.5"
                          style={{ background: "#f5f5f5", color: "#666", border: "none", fontSize: "0.75rem", fontWeight: 500, cursor: "pointer" }}>
                          <UserPlus size={12} /> Affecter
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}


