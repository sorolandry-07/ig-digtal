import { useState } from "react";
import { Search, Filter, Eye, AlertTriangle, ChevronLeft, ChevronRight, ChevronDown, Trash2 } from "lucide-react";
import type { NavigateFn, Screen } from "../../App";
import { useApp, type Passation } from "../../context/AppContext";
import { ConfirmDialog } from "../common/ConfirmDialog";
import { Toast, type ToastState } from "../common/Toast";

interface PassationsListProps { navigate: NavigateFn; }

const STATUS_CFG = {
  "En cours":   { bg: "#fcfcfc", color: "#666", dot: "#999" },
  "Traitée":    { bg: "#fff5f0", color: "#e67e22", dot: "#93C5FD" },
  "Programmée": { bg: "#fff5f0", color: "#e67e22", dot: "#e67e22" },
  "Réalisée":   { bg: "#fff5f0", color: "#d35400", dot: "#F97316" },
  "Archivée":   { bg: "#f0fdf4", color: "#27ae60", dot: "#27ae60" },
};
type StatusKey = keyof typeof STATUS_CFG;

function StatusBadge({ status }: { status: StatusKey }) {
  const cfg = STATUS_CFG[status] || STATUS_CFG["En cours"];
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1" style={{ background: cfg.bg, fontSize: "0.75rem", fontWeight: 500, color: cfg.color }}>
      <span className="rounded-full" style={{ width: 6, height: 6, background: cfg.dot, display: "inline-block" }} />
      {status}
    </span>
  );
}

export function PassationsList({ navigate }: PassationsListProps) {
  const { passations, passationPreparations, passationProgrammations, passationRealisations, passationPVs, setCurrentPassationRef, deletePassation } = useApp();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<Passation | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const ref = deleteTarget.ref;
    setDeleting(true);
    try {
      await deletePassation(ref);
      setDeleteTarget(null);
      setToast({ message: `Passation ${ref} supprimée avec succès.` });
    } catch {
      setToast({ message: "Échec de la suppression — veuillez réessayer.", variant: "error" });
    } finally {
      setDeleting(false);
    }
  };

  const getPassationScreen = (p: Passation): Screen => {
    if (p.status === "En cours") return "passation-saisine";
    const preparation = passationPreparations.find(r => r.passationRef === p.ref);
    if (!preparation?.completedAt) return "passation-preparation";
    const programmation = passationProgrammations.find(r => r.passationRef === p.ref);
    if (!programmation?.noteSentAt) return "passation-programmation";
    const realisation = passationRealisations.find(r => r.passationRef === p.ref);
    if (!realisation?.closedAt) return "passation-realisation";
    const pv = passationPVs.find(r => r.passationRef === p.ref);
    if (pv?.status !== "transmis") return "passation-pv";
    return "passation-pv";
  };

  const openPassation = (p: Passation) => {
    setCurrentPassationRef(p.ref);
    navigate(getPassationScreen(p));
  };

  const filtered = passations.filter(p =>
    (!search || p.sortant.toLowerCase().includes(search.toLowerCase()) || p.entrant.toLowerCase().includes(search.toLowerCase()) || p.ref.toLowerCase().includes(search.toLowerCase())) &&
    (!statusFilter || p.status === statusFilter)
  );

  const alerteItems = filtered.filter(p => p.alerte);

  return (
    <div className="flex flex-col gap-4">
      {/* Filters */}
      <div className="flex items-center gap-3 rounded-xl px-4 py-3" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
        <div className="relative flex-1">
          <Search size={15} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#999" }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher une passation ou une structure…" className="w-full rounded-lg outline-none"
            style={{ paddingLeft: 32, paddingRight: 12, paddingTop: 8, paddingBottom: 8, border: "1.5px solid #f5f5f5", fontSize: "0.8125rem", color: "#2c3e50", background: "#fcfcfc" }}
            onFocus={e => (e.target.style.borderColor = "#e67e22")} onBlur={e => (e.target.style.borderColor = "#f5f5f5")} />
        </div>
        <div className="flex items-center gap-2">
          <Filter size={14} style={{ color: "#999" }} />
          <div style={{ position: "relative" }}>
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="rounded-lg outline-none"
              style={{ padding: "8px 28px 8px 10px", paddingRight: "28px", border: "1.5px solid #f5f5f5", fontSize: "0.8125rem", color: "#666", background: "#fcfcfc", appearance: "none", cursor: "pointer" }}>
              <option value="">Tous les statuts</option>
              {Object.keys(STATUS_CFG).map(s => <option key={s}>{s}</option>)}
            </select>
            <ChevronDown size={14} style={{ position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)", color: "#999", pointerEvents: "none" }} />
          </div>
        </div>
        <div style={{ position: "relative" }}>
          <select className="rounded-lg outline-none" style={{ padding: "8px 28px 8px 10px", paddingRight: "28px", border: "1.5px solid #f5f5f5", fontSize: "0.8125rem", color: "#666", background: "#fcfcfc", appearance: "none", cursor: "pointer" }}>
            <option>Toutes les périodes</option><option>T1 2026</option><option>T2 2026</option>
          </select>
          <ChevronDown size={14} style={{ position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)", color: "#999", pointerEvents: "none" }} />
        </div>
        <div style={{ position: "relative" }}>
          <select className="rounded-lg outline-none" style={{ padding: "8px 28px 8px 10px", paddingRight: "28px", border: "1.5px solid #f5f5f5", fontSize: "0.8125rem", color: "#666", background: "#fcfcfc", appearance: "none", cursor: "pointer" }}>
            <option>Toutes les structures</option>
          </select>
          <ChevronDown size={14} style={{ position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)", color: "#999", pointerEvents: "none" }} />
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl overflow-hidden" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
        <div className="overflow-x-auto">
          <table className="w-full" style={{ borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#fcfcfc", borderBottom: "1px solid #f5f5f5" }}>
                {["Référence", "Resp. Sortant", "Resp. Entrant", "Date programmée", "Statut", "Actions"].map(h => (
                  <th key={h} className="text-left px-4 py-3" style={{ fontSize: "0.6875rem", fontWeight: 600, color: "#888", textTransform: "uppercase", letterSpacing: "0.04em", whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.ref} style={{ borderTop: "1px solid #f5f5f5" }}
                  onMouseEnter={e => (e.currentTarget.style.background = "#fcfcfc")} onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2">
                      <span style={{ color: "#e67e22", fontSize: "0.8125rem", fontWeight: 600 }}>{p.ref}</span>
                      {p.alerte && <AlertTriangle size={13} style={{ color: "#e67e22" }} />}
                    </div>
                  </td>
                  <td className="px-4 py-3.5"><span style={{ color: "#666", fontSize: "0.8125rem" }}>{p.sortant}</span></td>
                  <td className="px-4 py-3.5"><span style={{ color: "#666", fontSize: "0.8125rem" }}>{p.entrant}</span></td>
                  <td className="px-4 py-3.5"><span style={{ color: "#888", fontSize: "0.8125rem" }}>{p.date}</span></td>
                  <td className="px-4 py-3.5"><StatusBadge status={p.status} /></td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-1.5">
                      <button onClick={() => openPassation(p)} className="flex items-center gap-1 rounded-lg px-2.5 py-1.5"
                        style={{ background: "#fff5f0", color: "#e67e22", border: "none", fontSize: "0.75rem", fontWeight: 500, cursor: "pointer" }}>
                        <Eye size={12} /> Voir
                      </button>
                      <button onClick={() => openPassation(p)} className="flex items-center gap-1 rounded-lg px-2.5 py-1.5"
                        style={{ background: "#f5f5f5", color: "#666", border: "none", fontSize: "0.75rem", fontWeight: 500, cursor: "pointer" }}>
                        Traiter
                      </button>
                      <button onClick={() => setDeleteTarget(p)} className="flex items-center gap-1 rounded-lg px-2.5 py-1.5"
                        style={{ background: "#fef2f2", color: "#dc2626", border: "none", fontSize: "0.75rem", fontWeight: 500, cursor: "pointer" }}>
                        <Trash2 size={12} /> Supprimer
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between px-4 py-3" style={{ borderTop: "1px solid #f5f5f5" }}>
          <span style={{ color: "#888", fontSize: "0.8125rem" }}>{filtered.length} passation{filtered.length > 1 ? "s" : ""}</span>
          <div className="flex items-center gap-1">
            {[1, 2].map(p => (
              <button key={p} className="flex items-center justify-center rounded-lg" style={{ width: 32, height: 32, background: p === 1 ? "#e67e22" : "white", border: "1.5px solid", borderColor: p === 1 ? "#e67e22" : "#f5f5f5", color: p === 1 ? "white" : "#666", fontSize: "0.8125rem", cursor: "pointer" }}>{p}</button>
            ))}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Supprimer cette passation ?"
        message={deleteTarget ? `La passation ${deleteTarget.ref} (${deleteTarget.sortant} → ${deleteTarget.entrant}) et toutes ses données associées seront définitivement supprimées. Cette action est irréversible.` : ""}
        confirmLabel={deleting ? "Suppression…" : "Supprimer"}
        cancelLabel="Annuler"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
    </div>
  );
}


