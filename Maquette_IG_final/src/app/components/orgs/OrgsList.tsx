import { useState, useEffect } from "react";
import { Search, Filter, Eye, CheckCircle2, ChevronLeft, ChevronRight, ChevronDown, FileSignature, Trash2 } from "lucide-react";
import type { NavigateFn, Screen } from "../../App";
import { useApp, type OrgDemand } from "../../context/AppContext";
import { orgService } from "../../services/orgService";
import { ConfirmDialog } from "../common/ConfirmDialog";
import { Toast, type ToastState } from "../common/Toast";

interface OrgsListProps { navigate: NavigateFn; }

const STATUS_CFG = {
  Reçue:       { bg: "#fcfcfc", color: "#666", dot: "#999" },
  Attribuée:   { bg: "#fff5f0", color: "#e67e22", dot: "#93C5FD" },
  Planifiée:   { bg: "#fff5f0", color: "#e67e22", dot: "#e67e22" },
  "En cours":  { bg: "#fff5f0", color: "#d35400", dot: "#F97316" },
  Traitée:     { bg: "#f0fdf4", color: "#27ae60", dot: "#27ae60" },
};
type StatusKey = keyof typeof STATUS_CFG;

function StatusBadge({ status }: { status: StatusKey }) {
  const cfg = STATUS_CFG[status] || STATUS_CFG["Reçue"];
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1" style={{ background: cfg.bg, fontSize: "0.75rem", fontWeight: 500, color: cfg.color }}>
      <span className="rounded-full" style={{ width: 6, height: 6, background: cfg.dot, display: "inline-block" }} />
      {status}
    </span>
  );
}

export function OrgsList({ navigate }: OrgsListProps) {
  const { demands, setCurrentDemandRef, orgPlannings, orgMeetingRecords, orgReports, deleteDemand } = useApp();
  const [localDemands, setLocalDemands] = useState<typeof demands>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const perPage = 6;
  const [deleteTarget, setDeleteTarget] = useState<OrgDemand | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const ref = deleteTarget.ref;
    setDeleting(true);
    try {
      await deleteDemand(ref);
      setDeleteTarget(null);
      setToast({ message: `Demande ${ref} supprimée avec succès.` });
    } catch {
      setToast({ message: "Échec de la suppression — veuillez réessayer.", variant: "error" });
    } finally {
      setDeleting(false);
    }
  };

  const getDemandScreen = (d: OrgDemand): Screen => {
    if (d.status === "Reçue") return "org-reception";
    if (!d.mode) return "org-designation";
    const planning = orgPlannings.find(p => p.demandRef === d.ref);
    if (!planning?.date) return "org-planification";
    const record = orgMeetingRecords.find(m => m.demandRef === d.ref);
    if (!record?.closedAt) return "org-rencontre";
    return "org-compte-rendu";
  };

  const openDemand = (d: OrgDemand) => {
    setCurrentDemandRef(d.ref);
    navigate(getDemandScreen(d));
  };

  useEffect(() => {
    orgService.getAll(demands).then((data) => {
      setLocalDemands(data);
    });
  }, [demands]);

  const filtered = localDemands.filter(d =>
    (!search || d.org.toLowerCase().includes(search.toLowerCase()) || d.ref.toLowerCase().includes(search.toLowerCase())) &&
    (!statusFilter || d.status === statusFilter)
  );
  const pageCount = Math.max(1, Math.ceil(filtered.length / perPage));
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);

  return (
    <div className="flex flex-col gap-4">
      {/* Filter bar */}
      <div className="flex items-center gap-3 rounded-xl px-4 py-3" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
        <div className="relative flex-1">
          <Search size={15} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#999" }} />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Rechercher un syndicat ou une référence…" className="w-full rounded-lg outline-none"
            style={{ paddingLeft: 32, paddingRight: 12, paddingTop: 8, paddingBottom: 8, border: "1.5px solid #f5f5f5", fontSize: "0.8125rem", color: "#2c3e50", background: "#fcfcfc" }}
            onFocus={e => (e.target.style.borderColor = "#e67e22")} onBlur={e => (e.target.style.borderColor = "#f5f5f5")} />
        </div>
        <div className="flex items-center gap-2">
          <Filter size={14} style={{ color: "#999" }} />
          <div style={{ position: "relative" }}>
            <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }} className="rounded-lg outline-none"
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
      </div>

      {/* Table */}
      <div className="rounded-xl overflow-hidden" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
        <div className="overflow-x-auto">
          <table className="w-full" style={{ borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#fcfcfc", borderBottom: "1px solid #f5f5f5" }}>
                {["Référence", "Organisation syndicale", "Date demande", "Objet", "Statut", "Inspecteurs désignés", "Actions"].map(h => (
                  <th key={h} className="text-left px-4 py-3" style={{ fontSize: "0.6875rem", fontWeight: 600, color: "#888", textTransform: "uppercase", letterSpacing: "0.04em", whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginated.map((d, i) => (
                <tr key={d.ref} style={{ borderTop: "1px solid #f5f5f5", background: d.autoAck ? "#FFFDF0" : "transparent" }}
                  onMouseEnter={e => { if (!d.autoAck) e.currentTarget.style.background = "#fcfcfc"; }}
                  onMouseLeave={e => { e.currentTarget.style.background = d.autoAck ? "#FFFDF0" : "transparent"; }}>
                  <td className="px-4 py-3.5"><span style={{ color: "#e67e22", fontSize: "0.8125rem", fontWeight: 600 }}>{d.ref}</span></td>
                  <td className="px-4 py-3.5"><span style={{ color: "#2c3e50", fontSize: "0.875rem", fontWeight: 500 }}>{d.org}</span></td>
                  <td className="px-4 py-3.5"><span style={{ color: "#888", fontSize: "0.8125rem" }}>{d.date}</span></td>
                  <td className="px-4 py-3.5" style={{ maxWidth: 260 }}>
                    <span style={{ color: "#555", fontSize: "0.8125rem", display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{d.objet}</span>
                    {d.autoAck && (
                      <span className="inline-flex items-center gap-1 mt-1" style={{ fontSize: "0.6875rem", color: "#27ae60" }}>
                        <CheckCircle2 size={11} style={{ color: "#27ae60" }} />
                        Accusé de réception envoyé automatiquement le 14/05/2026 à 09:12
                      </span>
                    )}
                    {orgReports.find(r => r.demandRef === d.ref)?.status === "soumis_ig" && (
                      <span className="inline-flex items-center gap-1 mt-1 rounded-full px-2 py-0.5" style={{ fontSize: "0.6875rem", color: "#d35400", background: "#fff5f0" }}>
                        <FileSignature size={11} style={{ color: "#d35400" }} />
                        Compte rendu à signer
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3.5"><StatusBadge status={d.status} /></td>
                  <td className="px-4 py-3.5"><span style={{ color: "#666", fontSize: "0.8125rem" }}>{d.inspectors}</span></td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-1.5">
                      <button onClick={() => openDemand(d)} className="flex items-center gap-1 rounded-lg px-2.5 py-1.5"
                        style={{ background: "#fff5f0", color: "#e67e22", border: "none", fontSize: "0.75rem", fontWeight: 500, cursor: "pointer" }}>
                        <Eye size={12} /> Voir
                      </button>
                      <button onClick={() => openDemand(d)} className="flex items-center gap-1 rounded-lg px-2.5 py-1.5"
                        style={{ background: d.status === "Reçue" ? "#e67e22" : "#f5f5f5", color: d.status === "Reçue" ? "white" : "#666", border: "none", fontSize: "0.75rem", fontWeight: 500, cursor: "pointer" }}>
                        Traiter
                      </button>
                      <button onClick={() => setDeleteTarget(d)} className="flex items-center gap-1 rounded-lg px-2.5 py-1.5"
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
        {/* Pagination */}
        <div className="flex items-center justify-between px-4 py-3" style={{ borderTop: "1px solid #f5f5f5" }}>
          <span style={{ color: "#888", fontSize: "0.8125rem" }}>{filtered.length} demande{filtered.length > 1 ? "s" : ""} · Page {page} sur {pageCount}</span>
          <div className="flex items-center gap-1">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
              className="flex items-center justify-center rounded-lg" style={{ width: 32, height: 32, background: "white", border: "1.5px solid #f5f5f5", color: page === 1 ? "#ccc" : "#666", cursor: page === 1 ? "not-allowed" : "pointer" }}>
              <ChevronLeft size={14} />
            </button>
            {Array.from({ length: pageCount }).map((_, i) => (
              <button key={i} onClick={() => setPage(i + 1)} className="flex items-center justify-center rounded-lg"
                style={{ width: 32, height: 32, background: page === i + 1 ? "#e67e22" : "white", border: "1.5px solid", borderColor: page === i + 1 ? "#e67e22" : "#f5f5f5", color: page === i + 1 ? "white" : "#666", fontSize: "0.8125rem", fontWeight: page === i + 1 ? 600 : 400, cursor: "pointer" }}>
                {i + 1}
              </button>
            ))}
            <button onClick={() => setPage(p => Math.min(pageCount, p + 1))} disabled={page === pageCount}
              className="flex items-center justify-center rounded-lg" style={{ width: 32, height: 32, background: "white", border: "1.5px solid #f5f5f5", color: page === pageCount ? "#ccc" : "#666", cursor: page === pageCount ? "not-allowed" : "pointer" }}>
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Supprimer cette demande ?"
        message={deleteTarget ? `La demande ${deleteTarget.ref} (${deleteTarget.org}) et toutes ses données associées (planification, rencontre, compte rendu…) seront définitivement supprimées. Cette action est irréversible.` : ""}
        confirmLabel={deleting ? "Suppression…" : "Supprimer"}
        cancelLabel="Annuler"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
    </div>
  );
}


