import { useState, useEffect } from "react";
import {
  Search,
  Filter,
  Download,
  Plus,
  Eye,
  Edit2,
  Trash2,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
} from "lucide-react";
import type { NavigateFn, Screen } from "../../App";
import { useApp, type Mission } from "../../context/AppContext";
import { missionService } from "../../services/missionService";
import { ConfirmDialog } from "../common/ConfirmDialog";
import { Toast, type ToastState } from "../common/Toast";

interface MissionsListProps {
  navigate: NavigateFn;
}

const STATUS_CONFIG = {
  Créée: { bg: "#fcfcfc", color: "#666", dot: "#999" },
  "En préparation": { bg: "#fff5f0", color: "#e67e22", dot: "#e67e22" },
  "Sur le terrain": { bg: "#fff5f0", color: "#d35400", dot: "#e67e22" },
  "Rapport en attente": { bg: "#fff5f0", color: "#d35400", dot: "#F97316" },
  Validée: { bg: "#f0fdf4", color: "#27ae60", dot: "#27ae60" },
  Archivée: { bg: "#f0fdf4", color: "#27ae60", dot: "#27ae60" },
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
      <div className="rounded-full overflow-hidden" style={{ width: 80, height: 6, background: "#f5f5f5" }}>
        <div
          className="h-full rounded-full"
          style={{
            width: `${value}%`,
            background: value >= 80 ? "#27ae60" : value >= 50 ? "#e67e22" : "#e67e22",
          }}
        />
      </div>
      <span style={{ fontSize: "0.75rem", color: "#888" }}>{value}%</span>
    </div>
  );
}

// Fait correspondre l'avancement réel de la mission à l'étape du wizard où la reprendre —
// "Voir"/"Modifier" doivent rouvrir la mission là où elle en est, pas recommencer le wizard.
const getMissionScreen = (m: Mission): Screen => {
  if (m.status === "Créée") return "mission-create";
  if (m.status === "En préparation") return "mission-plan";
  return "mission-notify";
};

export function MissionsList({ navigate }: MissionsListProps) {
  const { missions, setCurrentMissionRef, deleteMission } = useApp();
  const [localMissions, setLocalMissions] = useState<typeof missions>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const perPage = 7;
  const [deleteTarget, setDeleteTarget] = useState<Mission | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  useEffect(() => {
    missionService.getAll(missions).then((data) => {
      setLocalMissions(data);
    });
  }, [missions]);

  const openMission = (m: Mission) => {
    setCurrentMissionRef(m.ref);
    navigate(getMissionScreen(m));
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const ref = deleteTarget.ref;
    setDeleting(true);
    try {
      await deleteMission(ref);
      setDeleteTarget(null);
      setToast({ message: `Mission ${ref} supprimée avec succès.` });
    } catch {
      setToast({ message: "Échec de la suppression — veuillez réessayer.", variant: "error" });
    } finally {
      setDeleting(false);
    }
  };

  const filtered = localMissions.filter((m) => {
    const matchSearch =
      !search ||
      m.structure.toLowerCase().includes(search.toLowerCase()) ||
      m.ref.toLowerCase().includes(search.toLowerCase());
    const matchStatus = !statusFilter || m.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const pageCount = Math.ceil(filtered.length / perPage);
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);

  return (
    <div className="relative flex flex-col gap-4">
      {/* Filter bar */}
      <div
        className="flex items-center gap-3 rounded-xl px-4 py-3"
        style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}
      >
        <div className="relative flex-1">
          <Search size={15} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#999" }} />
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Rechercher une mission ou une structure…"
            className="w-full rounded-lg outline-none"
            style={{
              paddingLeft: 32,
              paddingRight: 12,
              paddingTop: 8,
              paddingBottom: 8,
              border: "1.5px solid #f5f5f5",
              fontSize: "0.8125rem",
              color: "#2c3e50",
              background: "#fcfcfc",
            }}
            onFocus={(e) => (e.target.style.borderColor = "#e67e22")}
            onBlur={(e) => (e.target.style.borderColor = "#f5f5f5")}
          />
        </div>

        <div className="flex items-center gap-2" style={{ position: "relative" }}>
          <Filter size={14} style={{ color: "#999" }} />
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            className="rounded-lg outline-none"
            style={{
              padding: "8px 30px 8px 12px",
              border: "1.5px solid #f5f5f5",
              fontSize: "0.8125rem",
              color: "#666",
              background: "#fcfcfc",
              cursor: "pointer",
              appearance: "none",
            }}
          >
            <option value="">Tous les statuts</option>
            {Object.keys(STATUS_CONFIG).map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <ChevronDown size={14} style={{ position: "absolute", right: 2, color: "#999", pointerEvents: "none" }} />
        </div>

        <div style={{ position: "relative" }}>
          <select
            className="rounded-lg outline-none"
            style={{
              padding: "8px 30px 8px 12px",
              border: "1.5px solid #f5f5f5",
              fontSize: "0.8125rem",
              color: "#666",
              background: "#fcfcfc",
              cursor: "pointer",
              appearance: "none",
              width: "100%",
            }}
          >
            <option>Tous les types</option>
            <option>Inspection</option>
            <option>Contrôle</option>
            <option>Audit</option>
          </select>
          <ChevronDown size={14} style={{ position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)", color: "#999", pointerEvents: "none" }} />
        </div>

        <select
          className="rounded-lg outline-none"
          style={{
            padding: "8px 30px 8px 12px",
            border: "1.5px solid #f5f5f5",
            fontSize: "0.8125rem",
            color: "#666",
            background: "#fcfcfc",
            cursor: "pointer",
            appearance: "none",
          }}
        >
          <option>Toutes les périodes</option>
          <option>T1 2026</option>
          <option>T2 2026</option>
          <option>T3 2026</option>
        </select>

        <button
          className="flex items-center gap-2 rounded-lg px-3 py-2 transition-colors ml-auto"
          style={{ background: "#f5f5f5", border: "1.5px solid #f5f5f5", color: "#666", fontSize: "0.8125rem", cursor: "pointer" }}
        >
          <Download size={14} />
          Exporter
        </button>
      </div>

      {/* Table */}
      <div
        className="rounded-xl overflow-hidden"
        style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}
      >
        <div className="overflow-x-auto">
          <table className="w-full" style={{ borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#fcfcfc", borderBottom: "1px solid #f5f5f5" }}>
                {["Référence", "Structure contrôlée", "Type", "Équipe", "Statut", "Date début", "Avancement", "Actions"].map((h) => (
                  <th
                    key={h}
                    className="text-left px-4 py-3"
                    style={{ fontSize: "0.6875rem", fontWeight: 600, color: "#888", textTransform: "uppercase", letterSpacing: "0.05em", whiteSpace: "nowrap" }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginated.map((m, i) => (
                <tr
                  key={m.ref}
                  style={{ borderTop: "1px solid #f5f5f5" }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = "#fcfcfc")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                >
                  <td className="px-4 py-3.5">
                    <span style={{ color: "#e67e22", fontSize: "0.8125rem", fontWeight: 600 }}>{m.ref}</span>
                  </td>
                  <td className="px-4 py-3.5">
                    <span style={{ color: "#2c3e50", fontSize: "0.8125rem", fontWeight: 500 }}>{m.structure}</span>
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className="inline-block rounded-md px-2 py-0.5"
                      style={{ background: "#fff5f0", color: "#e67e22", fontSize: "0.75rem", fontWeight: 500 }}
                    >
                      {m.type}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <span style={{ color: "#666", fontSize: "0.8125rem" }}>{m.team}</span>
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={m.status} />
                  </td>
                  <td className="px-4 py-3.5">
                    <span style={{ color: "#888", fontSize: "0.8125rem" }}>{m.debut}</span>
                  </td>
                  <td className="px-4 py-3.5" style={{ minWidth: 120 }}>
                    <ProgressBar value={m.progress} />
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => openMission(m)}
                        className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5"
                        style={{ background: "#fff5f0", color: "#e67e22", fontSize: "0.75rem", fontWeight: 500, border: "none", cursor: "pointer" }}
                      >
                        <Eye size={12} />
                        Voir
                      </button>
                      <button
                        onClick={() => openMission(m)}
                        className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5"
                        style={{ background: "#f5f5f5", color: "#666", fontSize: "0.75rem", fontWeight: 500, border: "none", cursor: "pointer" }}
                      >
                        <Edit2 size={12} />
                        Modifier
                      </button>
                      <button
                        onClick={() => setDeleteTarget(m)}
                        className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5"
                        style={{ background: "#fef2f2", color: "#dc2626", fontSize: "0.75rem", fontWeight: 500, border: "none", cursor: "pointer" }}
                      >
                        <Trash2 size={12} />
                        Supprimer
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div
          className="flex items-center justify-between px-4 py-3"
          style={{ borderTop: "1px solid #f5f5f5" }}
        >
          <span style={{ color: "#888", fontSize: "0.8125rem" }}>
            {filtered.length} mission{filtered.length > 1 ? "s" : ""} · Page {page} sur {pageCount || 1}
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page === 1}
              className="flex items-center justify-center rounded-lg"
              style={{
                width: 32, height: 32,
                background: page === 1 ? "#fcfcfc" : "white",
                border: "1.5px solid #f5f5f5",
                color: page === 1 ? "#ccc" : "#666",
                cursor: page === 1 ? "not-allowed" : "pointer",
              }}
            >
              <ChevronLeft size={14} />
            </button>
            {Array.from({ length: pageCount || 1 }).map((_, i) => (
              <button
                key={i}
                onClick={() => setPage(i + 1)}
                className="flex items-center justify-center rounded-lg"
                style={{
                  width: 32, height: 32,
                  background: page === i + 1 ? "#e67e22" : "white",
                  border: "1.5px solid",
                  borderColor: page === i + 1 ? "#e67e22" : "#f5f5f5",
                  color: page === i + 1 ? "white" : "#666",
                  fontSize: "0.8125rem",
                  fontWeight: page === i + 1 ? 600 : 400,
                  cursor: "pointer",
                }}
              >
                {i + 1}
              </button>
            ))}
            <button
              onClick={() => setPage(Math.min(pageCount, page + 1))}
              disabled={page === pageCount || pageCount === 0}
              className="flex items-center justify-center rounded-lg"
              style={{
                width: 32, height: 32,
                background: "white",
                border: "1.5px solid #f5f5f5",
                color: page === pageCount ? "#ccc" : "#666",
                cursor: page === pageCount ? "not-allowed" : "pointer",
              }}
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Floating action button */}
      <button
        onClick={() => navigate("mission-create")}
        className="fixed flex items-center gap-2 rounded-xl shadow-lg"
        style={{
          bottom: 28,
          right: 28,
          padding: "12px 20px",
          background: "#e67e22",
          color: "white",
          fontSize: "0.875rem",
          fontWeight: 600,
          border: "none",
          cursor: "pointer",
          boxShadow: "0 8px 24px rgba(26,86,219,0.35)",
          zIndex: 50,
        }}
      >
        <Plus size={18} />
        Nouvelle mission +
      </button>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Supprimer cette mission ?"
        message={deleteTarget ? `La mission ${deleteTarget.ref} (${deleteTarget.structure}) et toutes ses données associées (courriers, documents, rapport…) seront définitivement supprimées. Cette action est irréversible.` : ""}
        confirmLabel={deleting ? "Suppression…" : "Supprimer"}
        cancelLabel="Annuler"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
    </div>
  );
}


