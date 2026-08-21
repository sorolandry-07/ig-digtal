import { useRef, useState } from "react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { Bell, LogOut, Shield } from "lucide-react";
import type { NavigateFn } from "../../App";
import { useApp } from "../../context/AppContext";
import { useLogoutConfirm } from "../../hooks/useLogoutConfirm";
import { ConfirmDialog } from "./ConfirmDialog";

interface StandaloneHeaderProps {
  navigate: NavigateFn;
  subtitle: string;
  actions?: ReactNode;
}

export function StandaloneHeader({ navigate, subtitle, actions }: StandaloneHeaderProps) {
  const { confirmOpen, requestLogout, cancelLogout, confirmLogout } = useLogoutConfirm(navigate);
  const { user, notifications, markNotificationRead } = useApp();
  const [notifOpen, setNotifOpen] = useState(false);
  const [dropdownPos, setDropdownPos] = useState<{ top: number; right: number } | null>(null);
  const bellRef = useRef<HTMLButtonElement>(null);

  // Une notification "large" (userId absent) vise tout le rôle ; une notification ciblée
  // (ex. avis du préfet envoyé aux inspecteurs de la mission) ne doit s'afficher que pour
  // l'utilisateur précis visé.
  const myNotifications = notifications.filter(
    (n) => n.role === user?.role && (n.userId == null || n.userId === user?.id)
  );
  const unreadCount = myNotifications.filter((n) => !n.read).length;

  const handleNotificationClick = (id: string) => {
    markNotificationRead(id);
  };

  // Le panneau est rendu via portail (voir ConfirmDialog/Toast) : imbriqué dans le fil normal
  // du DOM, il restait piégé dans le contexte d'empilement du header et se faisait recouvrir
  // par <main> — d'où le rendu "fondu" avec le contenu de la page en dessous. On calcule donc
  // sa position en coordonnées écran à partir du bouton cloche plutôt que de compter sur un
  // positionnement absolu local.
  const toggleNotif = () => {
    if (!notifOpen && bellRef.current) {
      const rect = bellRef.current.getBoundingClientRect();
      setDropdownPos({ top: rect.bottom + 8, right: window.innerWidth - rect.right });
    }
    setNotifOpen((o) => !o);
  };

  return (
    <>
      <header
        className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        style={{ background: "white", borderBottom: "1px solid #eef1f4", boxShadow: "0 1px 3px rgba(15,23,42,0.04)" }}
      >
        <div className="flex items-center gap-3">
          <div
            className="flex items-center justify-center rounded-xl flex-shrink-0"
            style={{ width: 42, height: 42, background: "linear-gradient(135deg, #e67e22 0%, #d35400 100%)", boxShadow: "0 4px 12px rgba(230, 126, 34,0.28)" }}
          >
            <Shield size={20} color="white" />
          </div>
          <div>
            <div style={{ color: "#2c3e50", fontSize: "1.125rem", fontWeight: 700, lineHeight: 1.2, letterSpacing: "-0.01em" }}>
              IG Digital
            </div>
            <div style={{ color: "#64748b", fontSize: "0.8125rem", fontWeight: 500 }}>{subtitle}</div>
          </div>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          {actions}

          <button
            ref={bellRef}
            type="button"
            title="Notifications"
            onClick={toggleNotif}
            className="relative flex items-center justify-center rounded-lg hover:bg-slate-100 transition-colors"
            style={{ width: 38, height: 38, border: "none", background: "transparent", cursor: "pointer" }}
          >
            <Bell size={18} style={{ color: "#64748b" }} />
            {unreadCount > 0 && (
              <span className="absolute rounded-full" style={{ top: 6, right: 6, width: 8, height: 8, background: "#e74c3c", border: "2px solid white" }} />
            )}
          </button>

          <button
            onClick={requestLogout}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors hover:bg-red-50"
            style={{ color: "#ef4444", border: "none", background: "transparent", cursor: "pointer" }}
          >
            <LogOut size={16} />
            Déconnexion
          </button>
        </div>
      </header>

      {notifOpen && dropdownPos && createPortal(
        <>
          <button
            type="button"
            aria-label="Fermer les notifications"
            title="Fermer les notifications"
            className="fixed inset-0"
            style={{ zIndex: 90, background: "transparent", border: "none", cursor: "default" }}
            onClick={() => setNotifOpen(false)}
          />
          <div
            className="fixed rounded-xl overflow-hidden"
            style={{
              top: dropdownPos.top,
              right: dropdownPos.right,
              zIndex: 100,
              width: 320,
              maxHeight: 420,
              background: "white",
              border: "1px solid #eef0f2",
              boxShadow: "0 16px 40px rgba(0,0,0,0.16)",
            }}
          >
            <div className="flex items-center px-4 py-3" style={{ borderBottom: "1px solid #f5f5f5" }}>
              <span style={{ color: "#2c3e50", fontSize: "0.875rem", fontWeight: 600 }}>Notifications</span>
            </div>
            <div className="overflow-y-auto" style={{ maxHeight: 360 }}>
              {myNotifications.length === 0 ? (
                <p className="px-4 py-6 text-center" style={{ color: "#999", fontSize: "0.8125rem" }}>
                  Aucune notification.
                </p>
              ) : (
                myNotifications.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => handleNotificationClick(n.id)}
                    className="flex w-full items-start gap-2 px-4 py-3 text-left transition-colors hover:brightness-95"
                    style={{ background: n.read ? "white" : "#fff5f0", border: "none", borderBottom: "1px solid #fcfcfc", cursor: "pointer" }}
                  >
                    <span className="rounded-full flex-shrink-0" style={{ width: 7, height: 7, marginTop: 5, background: n.read ? "#e2e8f0" : "#e67e22" }} />
                    <span className="flex-1">
                      <span style={{ display: "block", color: "#2c3e50", fontSize: "0.8125rem", fontWeight: n.read ? 400 : 600 }}>{n.message}</span>
                      <span style={{ display: "block", color: "#999", fontSize: "0.6875rem", marginTop: 2 }}>
                        {new Date(n.createdAt).toLocaleDateString("fr-FR", { day: "2-digit", month: "short" })} à{" "}
                        {new Date(n.createdAt).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </>,
        document.body
      )}

      <ConfirmDialog
        open={confirmOpen}
        title="Se déconnecter ?"
        message="Vous êtes sur le point de quitter votre session. Toute action non enregistrée sera perdue."
        confirmLabel="Se déconnecter"
        cancelLabel="Rester connecté"
        onConfirm={confirmLogout}
        onCancel={cancelLogout}
      />
    </>
  );
}
