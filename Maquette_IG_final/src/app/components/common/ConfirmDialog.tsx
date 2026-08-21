import { createPortal } from "react-dom";
import { AlertTriangle } from "lucide-react";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Confirmer",
  cancelLabel = "Annuler",
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  if (!open) return null;

  // Rendu via portail sur document.body : un dialogue "fixed" reste piégé dans le
  // contexte d'empilement de son ancêtre positionné le plus proche (ex. les wrappers
  // z-index des dashboards), ce qui peut le faire passer sous un autre bloc de la page
  // et rendre ses boutons non cliquables. Le portail l'en affranchit complètement.
  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      style={{ background: "rgba(15, 23, 42, 0.55)", backdropFilter: "blur(6px)" }}
      onClick={(e) => { if (e.target === e.currentTarget) onCancel(); }}
    >
      <div
        className="w-full rounded-2xl overflow-hidden"
        style={{
          maxWidth: 400,
          background: "white",
          boxShadow: "0 24px 60px rgba(0,0,0,0.3)",
          animation: "confirmDialogIn 160ms ease-out",
        }}
      >
        <div className="flex flex-col items-center text-center px-6 pt-7 pb-2">
          <div
            className="flex items-center justify-center rounded-full mb-4"
            style={{ width: 52, height: 52, background: "#FEF2F2" }}
          >
            <AlertTriangle size={24} style={{ color: "#EF4444" }} />
          </div>
          <h3 style={{ color: "#2c3e50", fontSize: "1.0625rem", fontWeight: 700 }}>{title}</h3>
          <p style={{ color: "#64748b", fontSize: "0.875rem", marginTop: 8, lineHeight: 1.5 }}>{message}</p>
        </div>
        <div className="flex items-center gap-2 px-6 pt-5 pb-6">
          <button
            onClick={onCancel}
            className="flex-1 rounded-xl py-2.5"
            style={{ background: "#f8fafc", border: "1.5px solid #e2e8f0", color: "#475569", fontSize: "0.875rem", fontWeight: 600, cursor: "pointer" }}
          >
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 rounded-xl py-2.5"
            style={{ background: "#EF4444", border: "none", color: "white", fontSize: "0.875rem", fontWeight: 600, cursor: "pointer", boxShadow: "0 4px 14px rgba(239,68,68,0.3)" }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
      <style>{`
        @keyframes confirmDialogIn {
          from { opacity: 0; transform: translateY(8px) scale(0.98); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
      `}</style>
    </div>,
    document.body
  );
}
