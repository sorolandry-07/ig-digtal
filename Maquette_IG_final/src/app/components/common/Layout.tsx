import {
  LayoutDashboard,
  ClipboardList,
  Users,
  ArrowLeftRight,
  UserCheck,
  Building2,
  Archive,
  Settings,
  Bell,
  Plus,
  ChevronRight,
  Shield,
  Menu,
  LogOut,
  CheckCheck,
} from "lucide-react";
import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Screen, NavigateFn } from "../../App";
import { useApp } from "../../context/AppContext";
import { useLogoutConfirm } from "../../hooks/useLogoutConfirm";
import { ConfirmDialog } from "./ConfirmDialog";

interface LayoutProps {
  screen: Screen;
  navigate: NavigateFn;
  children: React.ReactNode;
}

const MISSION_SCREENS: Screen[] = [
  "missions-list","mission-create","mission-plan","mission-notify",
];
const ORG_SCREENS: Screen[] = [
  "orgs-syndicales","org-reception","org-designation","org-historique",
  "org-planification","org-rencontre","org-compte-rendu",
];
const PASSATION_SCREENS: Screen[] = [
  "passations","passation-saisine","passation-preparation",
  "passation-programmation","passation-realisation","passation-pv",
];
const INSPECTOR_SCREENS: Screen[] = ["inspectors","inspector-profile"];
const STRUCTURE_SCREENS: Screen[] = ["structures","structure-fiche"];

const NAV_ITEMS = [
  { icon: LayoutDashboard, label: "Tableau de bord", screen: "dashboard" as Screen, group: ["dashboard", "dashboard-inspector", "dashboard-structure"] as Screen[] },
  { icon: ClipboardList, label: "Missions", screen: "missions-list" as Screen, group: MISSION_SCREENS },
  { icon: Users, label: "Organisations Syndicales", screen: "orgs-syndicales" as Screen, group: ORG_SCREENS },
  { icon: ArrowLeftRight, label: "Passations de Service", screen: "passations" as Screen, group: PASSATION_SCREENS },
  { icon: UserCheck, label: "Inspecteurs", screen: "inspectors" as Screen, group: INSPECTOR_SCREENS },
  { icon: Building2, label: "Structures", screen: "structures" as Screen, group: STRUCTURE_SCREENS },
  { icon: Archive, label: "Archives", screen: "archives" as Screen, group: ["archives"] as Screen[] },
  { icon: Settings, label: "Paramètres", screen: "settings" as Screen, group: ["settings"] as Screen[] },
];

const TOPBAR_BTN: Partial<Record<Screen, { label: string; target: Screen }>> = {
  dashboard: { label: "Nouvelle mission", target: "mission-create" },
  "missions-list": { label: "Nouvelle mission +", target: "mission-create" },
  "orgs-syndicales": { label: "Nouvelle demande +", target: "org-reception" },
  "org-reception": { label: "Nouvelle demande +", target: "org-reception" },
  "org-designation": { label: "Nouvelle demande +", target: "org-reception" },
  "org-historique": { label: "Nouvelle demande +", target: "org-reception" },
  "org-planification": { label: "Nouvelle demande +", target: "org-reception" },
  "org-rencontre": { label: "Nouvelle demande +", target: "org-reception" },
  "org-compte-rendu": { label: "Nouvelle demande +", target: "org-reception" },
  passations: { label: "Passation en cours", target: "passation-saisine" },
  "passation-saisine": { label: "Passation en cours", target: "passation-saisine" },
  "passation-preparation": { label: "Passation en cours", target: "passation-saisine" },
  "passation-programmation": { label: "Passation en cours", target: "passation-saisine" },
  "passation-realisation": { label: "Passation en cours", target: "passation-saisine" },
  "passation-pv": { label: "Passation en cours", target: "passation-saisine" },
  inspectors: { label: "Ajouter un inspecteur +", target: "inspectors" },
  "inspector-profile": { label: "Ajouter un inspecteur +", target: "inspectors" },
  structures: { label: "Ajouter une structure +", target: "structures" },
  "structure-fiche": { label: "Ajouter une structure +", target: "structures" },
};

function getTopbarTitle(screen: Screen): string {
  const map: Partial<Record<Screen, string>> = {
    dashboard: "Tableau de bord de l'Inspecteur Général",
    "dashboard-inspector": "Espace Inspecteur",
    "dashboard-structure": "Espace Structure contrôlée",
    "missions-list": "Missions",
    "orgs-syndicales": "Organisations Syndicales — Demandes d'audience",
    passations: "Passations de Service",
    inspectors: "Inspecteurs",
    structures: "Structures contrôlées",
    archives: "Archives",
    settings: "Paramètres",
  };
  if (ORG_SCREENS.includes(screen)) return "Organisations Syndicales";
  if (PASSATION_SCREENS.includes(screen)) return "Passations de Service";
  if (INSPECTOR_SCREENS.includes(screen)) return "Inspecteurs";
  if (STRUCTURE_SCREENS.includes(screen)) return "Structures contrôlées";
  if (MISSION_SCREENS.includes(screen)) return "Missions";
  return map[screen] || "";
}

function getSubtitle(screen: Screen): string {
  const map: Partial<Record<Screen, string>> = {
    "mission-create": "Nouvelle mission",
    "mission-plan": "Planification",
    "mission-notify": "Notification",
    "org-reception": "Réception de la demande",
    "org-designation": "Désignation des inspecteurs",
    "org-historique": "Historique des rencontres",
    "org-planification": "Planification de la rencontre",
    "org-rencontre": "Conduite de la rencontre",
    "org-compte-rendu": "Compte rendu",
    "passation-saisine": "Saisine du Cabinet",
    "passation-preparation": "Préparation du dossier",
    "passation-programmation": "Programmation",
    "passation-realisation": "Réalisation",
    "passation-pv": "Procès-verbal et transmission",
    "inspector-profile": "Profil inspecteur",
    "structure-fiche": "Fiche structure",
  };
  return map[screen] || "";
}

export function Layout({ screen, navigate, children }: LayoutProps) {
  const {
    user,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    setCurrentDemandRef,
    orgReports,
    setCurrentPassationRef,
    currentPassation,
    passations,
    passationPreparations,
    passationProgrammations,
    passationRealisations,
  } = useApp();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [dropdownPos, setDropdownPos] = useState<{ top: number; right: number } | null>(null);
  const bellRef = useRef<HTMLButtonElement>(null);
  const topbarBtn = TOPBAR_BTN[screen] || { label: "Nouvelle mission", target: "mission-create" as Screen };
  const subtitle = getSubtitle(screen);
  const { confirmOpen, requestLogout, cancelLogout, confirmLogout } = useLogoutConfirm(navigate);

  const role = user?.role || "ig";
  const myNotifications = notifications.filter((n) => n.role === role);
  const unreadCount = myNotifications.filter((n) => !n.read).length;

  const handleNavigate = (target: Screen) => {
    navigate(target);
    setMobileNavOpen(false);
  };

  // Portail (voir StandaloneHeader) : évite tout risque de troncature/chevauchement si un
  // ancêtre venait à définir un contexte d'empilement ou un overflow qui piégerait le panneau.
  const toggleNotif = () => {
    if (!notifOpen && bellRef.current) {
      const rect = bellRef.current.getBoundingClientRect();
      setDropdownPos({ top: rect.bottom + 8, right: window.innerWidth - rect.right });
    }
    setNotifOpen((o) => !o);
  };

  const handleNotificationClick = (notifId: string, demandRef?: string, passationRef?: string) => {
    markNotificationRead(notifId);
    setNotifOpen(false);
    if (demandRef) {
      setCurrentDemandRef(demandRef);
      const report = orgReports.find((r) => r.demandRef === demandRef);
      if (report?.status === "soumis_ig") {
        handleNavigate("org-compte-rendu");
      } else {
        handleNavigate("org-reception");
      }
      return;
    }
    if (passationRef) {
      setCurrentPassationRef(passationRef);
      const passation = passations.find((p) => p.ref === passationRef);
      if (!passation || passation.status === "En cours") {
        handleNavigate("passation-saisine");
        return;
      }
      const preparation = passationPreparations.find((r) => r.passationRef === passationRef);
      if (!preparation?.completedAt) {
        handleNavigate("passation-preparation");
        return;
      }
      const programmation = passationProgrammations.find((r) => r.passationRef === passationRef);
      if (!programmation?.noteSentAt) {
        handleNavigate("passation-programmation");
        return;
      }
      const realisation = passationRealisations.find((r) => r.passationRef === passationRef);
      if (!realisation?.closedAt) {
        handleNavigate("passation-realisation");
        return;
      }
      handleNavigate("passation-pv");
    }
  };

  const getCurrentPassationScreen = (): Screen => {
    if (!currentPassation || currentPassation.status === "En cours") return "passation-saisine";
    const preparation = passationPreparations.find((r) => r.passationRef === currentPassation.ref);
    if (!preparation?.completedAt) return "passation-preparation";
    const programmation = passationProgrammations.find((r) => r.passationRef === currentPassation.ref);
    if (!programmation?.noteSentAt) return "passation-programmation";
    const realisation = passationRealisations.find((r) => r.passationRef === currentPassation.ref);
    if (!realisation?.closedAt) return "passation-realisation";
    return "passation-pv";
  };

  const handleTopbarAction = () => {
    if (PASSATION_SCREENS.includes(screen) || screen === "passations") {
      handleNavigate(getCurrentPassationScreen());
      return;
    }
    handleNavigate(topbarBtn.target);
  };

  return (
    <div className="flex h-screen w-full overflow-hidden" style={{ background: "#fafafa" }}>
      {mobileNavOpen && (
        <button
          type="button"
          aria-label="Fermer le menu"
          className="fixed inset-0 z-30 bg-black/40 md:hidden"
          onClick={() => setMobileNavOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex h-full w-[82vw] max-w-[300px] flex-col flex-shrink-0 transform border-r border-white/10 bg-slate-800 transition-transform duration-200 md:static md:z-auto md:w-[240px] md:max-w-none md:translate-x-0 ${mobileNavOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}`}
        style={{ background: "#2c3e50" }}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 py-5" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <div
            className="flex items-center justify-center rounded-xl flex-shrink-0"
            style={{ width: 38, height: 38, background: "linear-gradient(135deg, #e67e22 0%, #d35400 100%)", boxShadow: "0 4px 12px rgba(230, 126, 34,0.3)" }}
          >
            <Shield size={18} color="white" />
          </div>
          <div>
            <div style={{ color: "white", fontSize: "0.9375rem", fontWeight: 700, lineHeight: 1.2, letterSpacing: "-0.01em" }}>IG Digital</div>
            <div style={{ color: "#94a3b8", fontSize: "0.6875rem", fontWeight: 400, lineHeight: 1.4 }}>Inspection Générale</div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-3 px-2.5">
          {NAV_ITEMS.map((item) => {
            const active = item.group.includes(screen);
            const targetScreen = active && item.group.includes(screen) ? screen : item.screen;
            const Icon = item.icon;
            return (
              <button
                key={item.screen}
                onClick={() => handleNavigate(targetScreen)}
                className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl mb-1 text-left"
                style={{
                  background: active ? "rgba(39,174,96,0.16)" : "transparent",
                  color: active ? "#fff" : "#99a3af",
                  transition: "background 150ms ease, color 150ms ease",
                }}
                onMouseEnter={(e) => { if (!active) { (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.06)"; (e.currentTarget as HTMLElement).style.color = "#e2e8f0"; } }}
                onMouseLeave={(e) => { if (!active) { (e.currentTarget as HTMLElement).style.background = "transparent"; (e.currentTarget as HTMLElement).style.color = "#99a3af"; } }}
              >
                <span
                  className="flex items-center justify-center rounded-lg flex-shrink-0"
                  style={{ width: 26, height: 26, background: active ? "rgba(39,174,96,0.22)" : "transparent", transition: "background 150ms ease" }}
                >
                  <Icon size={15} style={{ color: active ? "#27ae60" : "inherit", flexShrink: 0 }} />
                </span>
                <span style={{ fontSize: "0.8125rem", fontWeight: active ? 600 : 400 }}>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* User footer */}
        <div className="px-4 py-4" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
          <div className="flex items-center gap-3">
            <div
              className="flex items-center justify-center rounded-full flex-shrink-0"
              style={{ width: 34, height: 34, background: "linear-gradient(135deg, #e67e22 0%, #d35400 100%)", color: "white", fontSize: "0.75rem", fontWeight: 700, boxShadow: "0 2px 8px rgba(230, 126, 34,0.35)" }}
            >
              IG
            </div>
            <div className="flex-1 min-w-0">
              <div style={{ color: "#fff", fontSize: "0.8125rem", fontWeight: 600 }}>Inspecteur Général</div>
            </div>
            <button
              type="button"
              onClick={requestLogout}
              aria-label="Se déconnecter"
              title="Se déconnecter"
              className="flex items-center justify-center rounded-lg flex-shrink-0"
              style={{ width: 32, height: 32, background: "transparent", border: "none", color: "#94a3b8", cursor: "pointer", transition: "background 150ms ease, color 150ms ease" }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "rgba(239,68,68,0.12)"; (e.currentTarget as HTMLElement).style.color = "#f87171"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "transparent"; (e.currentTarget as HTMLElement).style.color = "#94a3b8"; }}
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* Topbar */}
        <header
          className="flex flex-col gap-3 px-4 py-4 md:h-[60px] md:flex-row md:items-center md:justify-between md:px-6 md:py-0"
          style={{ background: "white", borderBottom: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}
        >
          <div className="flex items-center justify-between gap-3 md:justify-start">
            <button
              type="button"
              className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-2 text-slate-700 md:hidden"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Ouvrir le menu"
            >
              <Menu size={18} />
            </button>

            <div className="flex items-center gap-2">
              <span style={{ color: subtitle ? "#999" : "#2c3e50", fontSize: "0.8125rem", fontWeight: subtitle ? 400 : 500 }}>
                {getTopbarTitle(screen)}
              </span>
              {subtitle && (
                <>
                  <ChevronRight size={14} style={{ color: "#bbb" }} className="hidden sm:block" />
                  <span className="hidden sm:inline" style={{ color: "#2c3e50", fontSize: "0.8125rem", fontWeight: 500 }}>{subtitle}</span>
                </>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 sm:gap-3">
            <button
              ref={bellRef}
              type="button"
              title="Notifications"
              onClick={toggleNotif}
              className="relative flex items-center justify-center rounded-lg hover:bg-slate-100 transition-colors"
              style={{ width: 36, height: 36 }}
            >
              <Bell size={18} style={{ color: "#999" }} />
              {unreadCount > 0 && (
                <span className="absolute rounded-full" style={{ top: 6, right: 6, width: 8, height: 8, background: "#e74c3c", border: "2px solid white" }} />
              )}
            </button>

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
                    border: "1px solid #f5f5f5",
                    boxShadow: "0 16px 40px rgba(0,0,0,0.16)",
                    animation: "notifDropdownIn 140ms ease-out",
                  }}
                >
                  <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: "1px solid #f5f5f5" }}>
                    <span style={{ color: "#2c3e50", fontSize: "0.875rem", fontWeight: 600 }}>Notifications</span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={() => markAllNotificationsRead(role)}
                        className="flex items-center gap-1"
                        style={{ background: "none", border: "none", color: "#e67e22", fontSize: "0.75rem", fontWeight: 500, cursor: "pointer" }}
                      >
                        <CheckCheck size={12} /> Tout marquer lu
                      </button>
                    )}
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
                          onClick={() => handleNotificationClick(n.id, n.demandRef, n.passationRef)}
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

            <button
              onClick={handleTopbarAction}
              className="flex items-center gap-2 rounded-xl px-4 py-2"
              style={{
                background: "linear-gradient(135deg, #e67e22 0%, #d35400 100%)",
                color: "white",
                fontSize: "0.8125rem",
                fontWeight: 600,
                border: "none",
                cursor: "pointer",
                boxShadow: "0 3px 10px rgba(230, 126, 34,0.28)",
                transition: "filter 150ms ease, box-shadow 150ms ease",
              }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.filter = "brightness(0.95)"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.filter = "none"; }}
            >
              <Plus size={15} />
              <span className="hidden sm:inline">{topbarBtn.label}</span>
              <span className="sm:hidden">+</span>
            </button>

            <div
              className="flex items-center justify-center rounded-full cursor-pointer"
              style={{ width: 34, height: 34, background: "linear-gradient(135deg, #e67e22 0%, #d35400 100%)", color: "white", fontSize: "0.75rem", fontWeight: 700, boxShadow: "0 2px 8px rgba(230, 126, 34,0.3)" }}
            >
              IG
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">{children}</main>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Se déconnecter ?"
        message="Vous êtes sur le point de quitter votre session. Toute action non enregistrée sera perdue."
        confirmLabel="Se déconnecter"
        cancelLabel="Rester connecté"
        onConfirm={confirmLogout}
        onCancel={cancelLogout}
      />

      <style>{`
        @keyframes notifDropdownIn {
          from { opacity: 0; transform: translateY(-6px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}


