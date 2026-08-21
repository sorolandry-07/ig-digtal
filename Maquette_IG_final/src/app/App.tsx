import { useState } from "react";
import { AppProvider, useApp } from "./context/AppContext";
import { LoginPage } from "./components/auth/LoginPage";
import { Layout } from "./components/common/Layout";
import { InspectorOrgShell } from "./components/common/InspectorOrgShell";
import { Dashboard } from "./components/dashboard/Dashboard";
import { DashboardInspector } from "./components/dashboard/DashboardInspector";
import { DashboardStructure } from "./components/dashboard/DashboardStructure";
import { DashboardSyndicat } from "./components/dashboard/DashboardSyndicat";
import { DashboardDirCab } from "./components/dashboard/DashboardDirCab";
import { DashboardPrefet } from "./components/dashboard/DashboardPrefet";
import { MissionsList } from "./components/missions/MissionsList";
import { MissionCreate } from "./components/missions/MissionCreate";
import { MissionPlan } from "./components/missions/MissionPlan";
import { MissionNotify } from "./components/missions/MissionNotify";
// Organisations Syndicales
import { OrgsList } from "./components/orgs/OrgsList";
import { OrgReception } from "./components/orgs/OrgReception";
import { OrgDesignation } from "./components/orgs/OrgDesignation";
import { OrgHistorique } from "./components/orgs/OrgHistorique";
import { OrgPlanification } from "./components/orgs/OrgPlanification";
import { OrgRencontre } from "./components/orgs/OrgRencontre";
import { OrgCompteRendu } from "./components/orgs/OrgCompteRendu";
// Passations de Service
import { PassationsList } from "./components/passations/PassationsList";
import { PassationSaisine } from "./components/passations/PassationSaisine";
import { PassationPreparation } from "./components/passations/PassationPreparation";
import { PassationProgrammation } from "./components/passations/PassationProgrammation";
import { PassationRealisation } from "./components/passations/PassationRealisation";
import { PassationPV } from "./components/passations/PassationPV";
// Inspecteurs
import { InspectorsList } from "./components/inspectors/InspectorsList";
import { InspectorProfile } from "./components/inspectors/InspectorProfile";
// Structures
import { StructuresList } from "./components/structures/StructuresList";
import { StructureFiche } from "./components/structures/StructureFiche";
// Archives & Paramètres
import { Archives } from "./components/common/Archives";
import { Settings } from "./components/common/Settings";

export type Screen =
  | "login"
  | "dashboard"
  | "dashboard-inspector"
  | "dashboard-structure"
  | "dashboard-syndicat"
  | "dashboard-dircab"
  | "dashboard-prefet"
  // Missions
  | "missions-list"
  | "mission-create"
  | "mission-plan"
  | "mission-notify"
  // Organisations Syndicales
  | "orgs-syndicales"
  | "org-reception"
  | "org-designation"
  | "org-historique"
  | "org-planification"
  | "org-rencontre"
  | "org-compte-rendu"
  // Passations de Service
  | "passations"
  | "passation-saisine"
  | "passation-preparation"
  | "passation-programmation"
  | "passation-realisation"
  | "passation-pv"
  // Inspecteurs
  | "inspectors"
  | "inspector-profile"
  // Structures
  | "structures"
  | "structure-fiche"
  // Archives & Settings
  | "archives"
  | "settings";

export type NavigateFn = (screen: Screen) => void;

const INSPECTOR_STANDALONE_SCREENS: Screen[] = [
  "org-planification", "org-rencontre", "org-compte-rendu",
  "passation-realisation", "passation-pv",
];

function AppContent() {
  const { user } = useApp();
  const [screen, setScreen] = useState<Screen>("login");
  const navigate: NavigateFn = (s) => setScreen(s);

  if (screen === "login") {
    return <LoginPage navigate={navigate} />;
  }

  if (screen === "dashboard-structure") {
    return <DashboardStructure navigate={navigate} />;
  }

  if (screen === "dashboard-syndicat") {
    return <DashboardSyndicat navigate={navigate} />;
  }

  if (screen === "dashboard-dircab") {
    return <DashboardDirCab navigate={navigate} />;
  }

  if (screen === "dashboard-prefet") {
    return <DashboardPrefet navigate={navigate} />;
  }

  if (screen === "dashboard-inspector") {
    return <DashboardInspector navigate={navigate} />;
  }

  const renderContent = () => {
    switch (screen) {
      case "dashboard": return <Dashboard navigate={navigate} />;
      // Missions
      case "missions-list": return <MissionsList navigate={navigate} />;
      case "mission-create": return <MissionCreate navigate={navigate} />;
      case "mission-plan": return <MissionPlan navigate={navigate} />;
      case "mission-notify": return <MissionNotify navigate={navigate} />;
      // Organisations Syndicales
      case "orgs-syndicales": return <OrgsList navigate={navigate} />;
      case "org-reception": return <OrgReception navigate={navigate} />;
      case "org-designation": return <OrgDesignation navigate={navigate} />;
      case "org-historique": return <OrgHistorique navigate={navigate} />;
      case "org-planification": return <OrgPlanification navigate={navigate} />;
      case "org-rencontre": return <OrgRencontre navigate={navigate} />;
      case "org-compte-rendu": return <OrgCompteRendu navigate={navigate} />;
      // Passations de Service
      case "passations": return <PassationsList navigate={navigate} />;
      case "passation-saisine": return <PassationSaisine navigate={navigate} />;
      case "passation-preparation": return <PassationPreparation navigate={navigate} />;
      case "passation-programmation": return <PassationProgrammation navigate={navigate} />;
      case "passation-realisation": return <PassationRealisation navigate={navigate} />;
      case "passation-pv": return <PassationPV navigate={navigate} />;
      // Inspecteurs
      case "inspectors": return <InspectorsList navigate={navigate} />;
      case "inspector-profile": return <InspectorProfile navigate={navigate} />;
      // Structures
      case "structures": return <StructuresList navigate={navigate} />;
      case "structure-fiche": return <StructureFiche navigate={navigate} />;
      // Archives & Settings
      case "archives": return <Archives />;
      case "settings": return <Settings />;
      default: return null;
    }
  };

  if (user?.role === "inspector" && INSPECTOR_STANDALONE_SCREENS.includes(screen)) {
    return <InspectorOrgShell navigate={navigate}>{renderContent()}</InspectorOrgShell>;
  }

  return (
    <Layout screen={screen} navigate={navigate}>
      {renderContent()}
    </Layout>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
