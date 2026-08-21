import { useEffect } from "react";
import { createPortal } from "react-dom";
import { CheckCircle2, XCircle } from "lucide-react";

export interface ToastState {
  message: string;
  variant?: "success" | "error";
}

interface ToastProps extends ToastState {
  onClose: () => void;
  duration?: number;
}

/** Bandeau de confirmation temporaire, rendu via portail pour échapper à tout contexte
 * d'empilement local (même raison que ConfirmDialog). */
export function Toast({ message, variant = "success", onClose, duration = 3200 }: ToastProps) {
  useEffect(() => {
    const t = setTimeout(onClose, duration);
    return () => clearTimeout(t);
  }, [onClose, duration]);

  const isSuccess = variant === "success";

  return createPortal(
    <div
      className="fixed flex items-center gap-3 rounded-xl px-4 py-3"
      style={{
        top: 20,
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 200,
        background: "white",
        border: `1.5px solid ${isSuccess ? "#c7f0d8" : "#fecaca"}`,
        boxShadow: "0 12px 32px rgba(15,23,42,0.16)",
        animation: "toastIn 180ms ease-out",
        maxWidth: "90vw",
      }}
    >
      {isSuccess ? (
        <CheckCircle2 size={18} style={{ color: "#27ae60", flexShrink: 0 }} />
      ) : (
        <XCircle size={18} style={{ color: "#dc2626", flexShrink: 0 }} />
      )}
      <span style={{ color: "#2c3e50", fontSize: "0.875rem", fontWeight: 500 }}>{message}</span>
      <style>{`
        @keyframes toastIn {
          from { opacity: 0; transform: translate(-50%, -8px); }
          to { opacity: 1; transform: translate(-50%, 0); }
        }
      `}</style>
    </div>,
    document.body
  );
}
