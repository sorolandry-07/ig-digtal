import { useEffect, useState } from "react";
import { Calendar, Clock, MapPin, ArrowRight, ArrowLeft, Save, Lock } from "lucide-react";
import { WizardProgress, ORG_STEPS } from "../common/WizardProgress";
import { Button } from "../common/Button";
import type { NavigateFn } from "../../App";
import { useApp } from "../../context/AppContext";

interface OrgPlanificationProps { navigate: NavigateFn; }

export function OrgPlanification({ navigate }: OrgPlanificationProps) {
  const { currentDemand, orgPlannings, savePlanning, user } = useApp();
  const demand = currentDemand;
  const planning = demand ? orgPlannings.find(p => p.demandRef === demand.ref) : undefined;

  const [date, setDate] = useState(planning?.date ?? "");
  const [heure, setHeure] = useState(planning?.heure ?? "10:00");
  const [room, setRoom] = useState(planning?.room ?? "");
  const [orderOfDay, setOrderOfDay] = useState(planning?.orderOfDay ?? "");

  useEffect(() => {
    if (!demand) return;
    const p = orgPlannings.find(pl => pl.demandRef === demand.ref);
    setDate(p?.date ?? "");
    setHeure(p?.heure ?? "10:00");
    setRoom(p?.room ?? "");
    setOrderOfDay(p?.orderOfDay ?? "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demand?.ref]);

  if (!demand) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl p-10" style={{ background: "white", border: "1px solid #f5f5f5" }}>
        <p style={{ color: "#999", fontSize: "0.875rem" }}>Aucune demande syndicale sélectionnée.</p>
      </div>
    );
  }

  const actor: "ig" | "inspector" = demand.mode === "designe" ? "inspector" : "ig";
  const role = user?.role ?? "ig";
  const canEdit = role === actor;

  if (!canEdit) {
    return (
      <div className="flex flex-col">
        <WizardProgress currentStep={4} steps={ORG_STEPS} />
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl p-10" style={{ background: "white", border: "1px solid #f5f5f5" }}>
          <Lock size={28} style={{ color: "#999" }} />
          <p style={{ color: "#666", fontSize: "0.9375rem", fontWeight: 600 }}>
            Étape conduite par {actor === "ig" ? "l'Inspecteur Général" : "les inspecteurs désignés"}
          </p>
        </div>
      </div>
    );
  }

  const persist = () => savePlanning(demand.ref, { date, heure, room, orderOfDay });
  const handleSave = () => persist();
  const canContinue = !!date && !!heure && !!room;
  const handleContinue = () => {
    if (!canContinue) return;
    persist();
    navigate("org-rencontre");
  };

  return (
    <div className="flex flex-col">
      <WizardProgress currentStep={4} steps={ORG_STEPS} />

      <div className="flex gap-5">
        <div className="flex-1 flex flex-col gap-4">
          {/* Form */}
          <div className="rounded-xl p-5" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
            <h3 style={{ color: "#2c3e50", fontWeight: 600, marginBottom: 16 }}>Planification de la rencontre</h3>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label style={{ display: "block", color: "#555", fontSize: "0.8125rem", fontWeight: 500, marginBottom: 5 }}>Date de la rencontre</label>
                <div className="relative">
                  <Calendar size={15} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#999" }} />
                  <input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full rounded-lg outline-none"
                    style={{ paddingLeft: 32, paddingRight: 12, paddingTop: 9, paddingBottom: 9, border: "1.5px solid #f5f5f5", fontSize: "0.875rem", color: "#2c3e50", background: "#fcfcfc" }} />
                </div>
              </div>
              <div>
                <label style={{ display: "block", color: "#555", fontSize: "0.8125rem", fontWeight: 500, marginBottom: 5 }}>Heure</label>
                <div className="relative">
                  <Clock size={15} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#999" }} />
                  <input type="time" value={heure} onChange={e => setHeure(e.target.value)} className="w-full rounded-lg outline-none"
                    style={{ paddingLeft: 32, paddingRight: 12, paddingTop: 9, paddingBottom: 9, border: "1.5px solid #f5f5f5", fontSize: "0.875rem", color: "#2c3e50", background: "#fcfcfc" }} />
                </div>
              </div>
            </div>
            {/* Room */}
            <div className="mb-4">
              <label style={{ display: "block", color: "#555", fontSize: "0.8125rem", fontWeight: 500, marginBottom: 8 }}>Salle de réunion</label>
              <div className="relative">
                <MapPin size={15} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#999" }} />
                <input value={room} onChange={e => setRoom(e.target.value)} placeholder="Ex : Salle de réunion A, Bureau de l'IG…" className="w-full rounded-lg outline-none"
                  style={{ paddingLeft: 32, paddingRight: 12, paddingTop: 9, paddingBottom: 9, border: "1.5px solid #f5f5f5", fontSize: "0.875rem", color: "#2c3e50", background: "#fcfcfc" }} />
              </div>
            </div>
            {/* Order of day */}
            <div>
              <label style={{ display: "block", color: "#555", fontSize: "0.8125rem", fontWeight: 500, marginBottom: 5 }}>Ordre du jour</label>
              <textarea value={orderOfDay} onChange={e => setOrderOfDay(e.target.value)} rows={4} className="w-full rounded-lg outline-none resize-none"
                style={{ padding: "9px 12px", border: "1.5px solid #f5f5f5", fontSize: "0.875rem", color: "#2c3e50", background: "#fcfcfc", lineHeight: 1.6 }} />
            </div>
          </div>
        </div>

        {/* Right: Recap */}
        <div style={{ width: 260, flexShrink: 0 }}>
          <div className="rounded-xl p-4" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
            <h4 style={{ color: "#2c3e50", fontWeight: 600, marginBottom: 12 }}>Récapitulatif</h4>
            <div className="flex flex-col gap-3">
              {[
                { label: "Référence", value: demand.ref },
                { label: "Syndicat", value: demand.org },
                { label: "Conduite par", value: actor === "ig" ? "IG" : demand.inspectors },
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
        <Button variant="ghost" onClick={() => navigate("org-historique")} icon={<ArrowLeft size={15} />}>
          Retour
        </Button>
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={handleSave} icon={<Save size={15} />}>
            Enregistrer
          </Button>
          <Button onClick={handleContinue} disabled={!canContinue} iconTrailing={<ArrowRight size={15} />}>
            Passer à la rencontre
          </Button>
        </div>
      </div>
    </div>
  );
}
