import { useState } from "react";
import { User, Users, X, ArrowRight, ArrowLeft, Lock } from "lucide-react";
import { WizardProgress, ORG_STEPS } from "../common/WizardProgress";
import type { NavigateFn } from "../../App";
import { useApp } from "../../context/AppContext";

interface OrgDesignationProps { navigate: NavigateFn; }

type Mode = "seul" | "designe";

const MIN_INSPECTORS = 2;

export function OrgDesignation({ navigate }: OrgDesignationProps) {
  const { currentDemand, inspectors, setDemandMode, user } = useApp();
  const [mode, setMode] = useState<Mode>("designe");
  const [selected, setSelected] = useState<number[]>([]);

  const demand = currentDemand;
  const isIG = (user?.role ?? "ig") === "ig";

  if (!demand) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl p-10" style={{ background: "white", border: "1px solid #f5f5f5" }}>
        <p style={{ color: "#999", fontSize: "0.875rem" }}>Aucune demande syndicale sélectionnée.</p>
      </div>
    );
  }

  if (!isIG) {
    return (
      <div className="flex flex-col">
        <WizardProgress currentStep={2} steps={ORG_STEPS} />
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl p-10" style={{ background: "white", border: "1px solid #f5f5f5" }}>
          <Lock size={28} style={{ color: "#999" }} />
          <p style={{ color: "#666", fontSize: "0.9375rem", fontWeight: 600 }}>Étape réservée à l'Inspecteur Général</p>
          <p style={{ color: "#999", fontSize: "0.8125rem", textAlign: "center", maxWidth: 380 }}>
            Seul l'IG désigne le mode de conduite de la mission et les inspecteurs concernés.
          </p>
        </div>
      </div>
    );
  }

  const toggle = (id: number) => {
    setSelected(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const canContinue = mode === "seul" || selected.length >= MIN_INSPECTORS;

  const handleContinue = () => {
    if (!canContinue) return;
    setDemandMode(demand.ref, mode === "seul" ? "ig" : "designe", mode === "seul" ? [] : selected);
    navigate("org-historique");
  };

  return (
    <div className="flex flex-col">
      <WizardProgress currentStep={2} steps={ORG_STEPS} />

      <div className="flex gap-5">
        <div className="flex-1 flex flex-col gap-4">
          {/* Info banner */}
          <div className="flex items-center gap-3 rounded-xl px-4 py-3" style={{ background: "#F0F7FF", border: "1.5px solid #C7D8FF" }}>
            <div className="rounded-full flex-shrink-0" style={{ width: 8, height: 8, background: "#e67e22" }} />
            <span style={{ color: "#e67e22", fontSize: "0.875rem" }}>
              L'IG peut conduire la rencontre seul ou désigner au moins {MIN_INSPECTORS} inspecteurs pour l'accompagner.
            </span>
          </div>

          {/* Mode selection */}
          <div className="rounded-xl p-5" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
            <h3 style={{ color: "#2c3e50", fontWeight: 600, marginBottom: 14 }}>Mode de conduite de la rencontre</h3>
            <div className="grid grid-cols-2 gap-3 mb-5">
              {([
                { key: "seul" as Mode, icon: User, label: "L'IG conduit seul la rencontre", desc: "Aucun inspecteur désigné" },
                { key: "designe" as Mode, icon: Users, label: "Désigner des inspecteurs", desc: `Au moins ${MIN_INSPECTORS} inspecteurs` },
              ]).map(opt => {
                const Icon = opt.icon;
                const active = mode === opt.key;
                return (
                  <button key={opt.key} onClick={() => setMode(opt.key)} className="flex flex-col items-center gap-3 rounded-xl p-5 transition-all"
                    style={{ border: "2px solid", borderColor: active ? "#e67e22" : "#f5f5f5", background: active ? "#F0F7FF" : "#FAFBFC", cursor: "pointer" }}>
                    <div className="flex items-center justify-center rounded-full" style={{ width: 48, height: 48, background: active ? "#e67e22" : "#f5f5f5" }}>
                      <Icon size={22} style={{ color: active ? "white" : "#999" }} />
                    </div>
                    <div>
                      <div style={{ color: active ? "#2c3e50" : "#666", fontSize: "0.9375rem", fontWeight: active ? 600 : 500 }}>{opt.label}</div>
                      <div style={{ color: "#999", fontSize: "0.8125rem", marginTop: 2 }}>{opt.desc}</div>
                    </div>
                  </button>
                );
              })}
            </div>

            {mode === "designe" && (
              <>
                {/* Selected tags */}
                <div className="flex flex-wrap gap-2 mb-2 min-h-9">
                  {selected.length === 0 ? (
                    <span style={{ color: "#999", fontSize: "0.8125rem" }}>Aucun inspecteur sélectionné</span>
                  ) : selected.map(id => {
                    const insp = inspectors.find(i => i.id === id);
                    if (!insp) return null;
                    return (
                      <span key={id} className="inline-flex items-center gap-2 rounded-full px-3 py-1"
                        style={{ background: "#fff5f0", border: "1.5px solid #ffe4cc", color: "#e67e22", fontSize: "0.8125rem", fontWeight: 500 }}>
                        <span className="flex items-center justify-center rounded-full text-white" style={{ width: 20, height: 20, background: "#e67e22", fontSize: "0.625rem", fontWeight: 700 }}>
                          {insp.initials}
                        </span>
                        {insp.nom}
                        <button onClick={() => toggle(id)} style={{ background: "none", border: "none", cursor: "pointer", padding: 0, display: "flex" }}>
                          <X size={13} style={{ color: "#e67e22" }} />
                        </button>
                      </span>
                    );
                  })}
                </div>

                {!canContinue && (
                  <p className="mb-4" style={{ color: "#B91C1C", fontSize: "0.8125rem", fontWeight: 500 }}>
                    Sélectionnez au moins {MIN_INSPECTORS} inspecteurs pour continuer ({selected.length}/{MIN_INSPECTORS}).
                  </p>
                )}

                {/* Inspector grid */}
                <div className="grid grid-cols-3 gap-3">
                  {inspectors.map(insp => {
                    const isSel = selected.includes(insp.id);
                    const available = insp.status === "Disponible";
                    return (
                      <div key={insp.id} onClick={() => { if (available || isSel) toggle(insp.id); }}
                        className="flex items-center gap-3 rounded-xl p-3 cursor-pointer transition-all"
                        style={{ border: "1.5px solid", borderColor: isSel ? "#e67e22" : "#f5f5f5", background: isSel ? "#fff5f0" : "#FAFBFC", opacity: !available && !isSel ? 0.55 : 1 }}>
                        <div className="flex items-center justify-center rounded-full flex-shrink-0"
                          style={{ width: 36, height: 36, background: available ? "#e67e22" : "#999", color: "white", fontSize: "0.75rem", fontWeight: 700 }}>
                          {insp.initials}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div style={{ color: "#2c3e50", fontSize: "0.8125rem", fontWeight: 500 }}>{insp.nom}</div>
                          <div style={{ color: "#888", fontSize: "0.75rem" }}>{insp.specialite}</div>
                        </div>
                        <span className="rounded-full px-2 py-0.5 flex-shrink-0"
                          style={{ background: available ? "#f0fdf4" : "#FEF2F2", color: available ? "#27ae60" : "#B91C1C", fontSize: "0.6875rem", fontWeight: 500 }}>
                          {insp.status}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Right summary */}
        <div style={{ width: 250, flexShrink: 0 }}>
          <div className="rounded-xl p-4" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
            <h4 style={{ color: "#2c3e50", fontWeight: 600, marginBottom: 12 }}>Récapitulatif</h4>
            <div className="flex flex-col gap-3">
              {[
                { label: "Référence", value: demand.ref },
                { label: "Syndicat", value: demand.org },
                { label: "Objet", value: demand.objet },
                { label: "Mode", value: mode === "seul" ? "IG seul" : `${selected.length} inspecteur(s) désigné(s)` },
              ].map(item => (
                <div key={item.label}>
                  <div style={{ color: "#999", fontSize: "0.6875rem", fontWeight: 500, textTransform: "uppercase" }}>{item.label}</div>
                  <div style={{ color: "#2c3e50", fontSize: "0.8125rem", fontWeight: 500 }}>{item.value}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Action bar */}
      <div className="flex items-center justify-between rounded-xl px-5 py-3.5 mt-5 sticky bottom-0"
        style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 -4px 16px rgba(0,0,0,0.06)" }}>
        <button onClick={() => navigate("org-reception")} className="flex items-center gap-2 rounded-lg px-4 py-2"
          style={{ background: "none", border: "1.5px solid #f5f5f5", color: "#888", fontSize: "0.875rem", cursor: "pointer" }}>
          <ArrowLeft size={15} /> Retour
        </button>
        <button onClick={handleContinue} disabled={!canContinue} className="flex items-center gap-2 rounded-lg px-5 py-2"
          style={{ background: canContinue ? "#e67e22" : "#e2e8f0", border: "none", color: canContinue ? "white" : "#94a3b8", fontSize: "0.875rem", fontWeight: 600, cursor: canContinue ? "pointer" : "not-allowed", boxShadow: canContinue ? "0 4px 12px rgba(26,86,219,0.25)" : "none" }}>
          Consulter l'historique <ArrowRight size={15} />
        </button>
      </div>
    </div>
  );
}
