import { ArrowLeft } from "lucide-react";
import type { NavigateFn } from "../../App";
import { StandaloneHeader } from "./StandaloneHeader";

interface InspectorOrgShellProps {
  navigate: NavigateFn;
  children: React.ReactNode;
}

export function InspectorOrgShell({ navigate, children }: InspectorOrgShellProps) {
  return (
    <div className="min-h-screen flex flex-col" style={{ background: "#f8fafc" }}>
      <StandaloneHeader
        navigate={navigate}
        subtitle="Espace Inspecteur — Mission assignée"
        actions={
          <button
            onClick={() => navigate("dashboard-inspector")}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors hover:bg-slate-100"
            style={{ color: "#475569", border: "none", background: "transparent", cursor: "pointer" }}
          >
            <ArrowLeft size={16} />
            Mes missions
          </button>
        }
      />

      <main className="flex-1 p-6" style={{ maxWidth: 1100, margin: "0 auto", width: "100%" }}>
        {children}
      </main>
    </div>
  );
}
