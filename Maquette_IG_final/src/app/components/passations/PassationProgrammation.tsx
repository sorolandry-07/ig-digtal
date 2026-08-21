import { useState } from "react";
import { Calendar, Clock, MapPin, Send, CheckCircle2, ArrowRight, ArrowLeft, Lock } from "lucide-react";
import { WizardProgress, PASSATION_STEPS } from "../common/WizardProgress";
import { Button } from "../common/Button";
import type { NavigateFn } from "../../App";
import { useApp } from "../../context/AppContext";

interface PassationProgrammationProps { navigate: NavigateFn; }

export function PassationProgrammation({ navigate }: PassationProgrammationProps) {
  const { currentPassation, passationProgrammations, saveProgrammation, sendProgrammationNote, inspectors, user } = useApp();
  const passation = currentPassation;
  const isIG = (user?.role ?? "ig") === "ig";
  const programmation = passation ? passationProgrammations.find(r => r.passationRef === passation.ref) : undefined;

  const [date, setDate] = useState(programmation?.date ?? "");
  const [heure, setHeure] = useState(programmation?.heure ?? "09:00");
  const [lieu, setLieu] = useState(programmation?.lieu ?? "");
  const [selectedInspectors, setSelectedInspectors] = useState<number[]>(passation?.inspectorIds ?? []);

  if (!passation) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl p-10" style={{ background: "white", border: "1px solid #f5f5f5" }}>
        <p style={{ color: "#999", fontSize: "0.875rem" }}>Aucune passation sélectionnée.</p>
      </div>
    );
  }

  if (!isIG) {
    return (
      <div className="flex flex-col">
        <WizardProgress currentStep={2} steps={PASSATION_STEPS} />
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl p-10" style={{ background: "white", border: "1px solid #f5f5f5" }}>
          <Lock size={28} style={{ color: "#999" }} />
          <p style={{ color: "#666", fontSize: "0.9375rem", fontWeight: 600 }}>Étape réservée à l'Inspecteur Général</p>
        </div>
      </div>
    );
  }

  const noteSent = !!programmation?.noteSentAt;
  const canConfirm = !!date && !!heure && !!lieu.trim() && selectedInspectors.length > 0;

  const toggleInspector = (id: number) => {
    setSelectedInspectors(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const persist = () => saveProgrammation(passation.ref, { date, heure, lieu, inspectorIds: selectedInspectors });

  const handleSendNote = () => {
    if (!canConfirm) return;
    persist();
    sendProgrammationNote(passation.ref);
  };

  const dateLabel = date ? new Date(date).toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" }) : "—";
  const selectedNames = selectedInspectors.map(id => inspectors.find(i => i.id === id)?.nom).filter(Boolean).join(", ");

  return (
    <div className="flex flex-col">
      <WizardProgress currentStep={2} steps={PASSATION_STEPS} />

      <div className="flex gap-5">
        <div className="flex-1 flex flex-col gap-4">
          {/* Formulaire planification */}
          <div className="rounded-xl p-5" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
            <h3 style={{ color: "#2c3e50", fontWeight: 600, marginBottom: 16 }}>Planification de la passation</h3>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label style={{ display: "block", color: "#555", fontSize: "0.8125rem", fontWeight: 500, marginBottom: 5 }}>
                  Date de la passation <span style={{ color: "#EF4444" }}>*</span>
                </label>
                <div className="relative">
                  <Calendar size={15} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#999" }} />
                  <input type="date" value={date} disabled={noteSent} onChange={e => setDate(e.target.value)} className="w-full rounded-lg outline-none"
                    style={{ paddingLeft: 32, paddingRight: 12, paddingTop: 9, paddingBottom: 9, border: "1.5px solid #f5f5f5", fontSize: "0.875rem", color: "#2c3e50", background: "#fcfcfc" }} />
                </div>
              </div>
              <div>
                <label style={{ display: "block", color: "#555", fontSize: "0.8125rem", fontWeight: 500, marginBottom: 5 }}>Heure</label>
                <div className="relative">
                  <Clock size={15} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#999" }} />
                  <input type="time" value={heure} disabled={noteSent} onChange={e => setHeure(e.target.value)} className="w-full rounded-lg outline-none"
                    style={{ paddingLeft: 32, paddingRight: 12, paddingTop: 9, paddingBottom: 9, border: "1.5px solid #f5f5f5", fontSize: "0.875rem", color: "#2c3e50", background: "#fcfcfc" }} />
                </div>
              </div>
            </div>

            <div className="mb-4">
              <label style={{ display: "block", color: "#555", fontSize: "0.8125rem", fontWeight: 500, marginBottom: 8 }}>
                Lieu de la passation <span style={{ color: "#EF4444" }}>*</span>
              </label>
              <div className="relative">
                <MapPin size={15} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#999" }} />
                <input value={lieu} disabled={noteSent} onChange={e => setLieu(e.target.value)} placeholder="Ex : Bureau du Directeur, Siège de la structure…" className="w-full rounded-lg outline-none"
                  style={{ paddingLeft: 32, paddingRight: 12, paddingTop: 9, paddingBottom: 9, border: "1.5px solid #f5f5f5", fontSize: "0.875rem", color: "#2c3e50", background: "#fcfcfc" }} />
              </div>
            </div>

            <div>
              <label style={{ display: "block", color: "#555", fontSize: "0.8125rem", fontWeight: 500, marginBottom: 8 }}>
                Inspecteur(s) assigné(s) <span style={{ color: "#EF4444" }}>*</span>
              </label>
              <div className="grid grid-cols-3 gap-3">
                {inspectors.map(insp => {
                  const isSel = selectedInspectors.includes(insp.id);
                  const available = insp.status === "Disponible";
                  return (
                    <div key={insp.id} onClick={() => { if (!noteSent && (available || isSel)) toggleInspector(insp.id); }}
                      className="flex items-center gap-3 rounded-xl p-3 cursor-pointer transition-all"
                      style={{ border: "1.5px solid", borderColor: isSel ? "#e67e22" : "#f5f5f5", background: isSel ? "#fff5f0" : "#FAFBFC", opacity: !available && !isSel ? 0.55 : 1 }}>
                      <div className="flex items-center justify-center rounded-full flex-shrink-0"
                        style={{ width: 32, height: 32, background: available ? "#e67e22" : "#999", color: "white", fontSize: "0.6875rem", fontWeight: 700 }}>
                        {insp.initials}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div style={{ color: "#2c3e50", fontSize: "0.8125rem", fontWeight: 500 }}>{insp.nom}</div>
                        <div style={{ color: "#888", fontSize: "0.75rem" }}>{insp.specialite}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Note aux parties */}
          <div className="rounded-xl overflow-hidden" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
            <div className="flex items-center justify-between px-5 py-3.5" style={{ borderBottom: "1px solid #f5f5f5" }}>
              <h3 style={{ color: "#2c3e50", fontWeight: 600 }}>Note aux responsables entrant et sortant</h3>
              {noteSent ? (
                <div className="flex items-center gap-2 rounded-lg px-3 py-1.5" style={{ background: "#f0fdf4", border: "1px solid #c7f0d8" }}>
                  <CheckCircle2 size={14} style={{ color: "#27ae60" }} />
                  <span style={{ color: "#27ae60", fontSize: "0.8125rem", fontWeight: 500 }}>Note envoyée</span>
                </div>
              ) : (
                <Button onClick={handleSendNote} disabled={!canConfirm} icon={<Send size={14} />}>
                  Envoyer la note
                </Button>
              )}
            </div>
            <div className="p-5">
              <div className="rounded-xl p-5" style={{ background: "#FAFAFA", border: "1px solid #f5f5f5", fontSize: "0.8125rem", lineHeight: 1.7, color: "#1A202C", fontFamily: "Georgia, serif" }}>
                <p style={{ marginBottom: 10 }}>
                  Madame, Monsieur <strong>{passation.sortant}</strong> (sortant) et <strong>{passation.entrant}</strong> (entrant),
                </p>
                <p>
                  Vous êtes informés qu'une passation de service se tiendra le <strong>{dateLabel}</strong> à <strong>{heure || "—"}</strong>,
                  à <strong>{lieu || "—"}</strong>, en présence de {selectedNames || "l'inspecteur désigné"}.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: récap */}
        <div style={{ width: 240, flexShrink: 0 }}>
          <div className="rounded-xl p-4 sticky top-0" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
            <h4 style={{ color: "#2c3e50", fontWeight: 600, marginBottom: 10 }}>Récapitulatif</h4>
            {[
              { label: "Réf.", value: passation.ref },
              { label: "Date", value: dateLabel },
              { label: "Heure", value: heure },
              { label: "Lieu", value: lieu || "—" },
              { label: "Inspecteur(s)", value: selectedNames || "—" },
            ].map(item => (
              <div key={item.label} className="mb-2">
                <div style={{ color: "#999", fontSize: "0.625rem", fontWeight: 500, textTransform: "uppercase" }}>{item.label}</div>
                <div style={{ color: "#2c3e50", fontSize: "0.8125rem", fontWeight: 500 }}>{item.value}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Action bar */}
      <div className="flex items-center justify-between rounded-xl px-5 py-3.5 mt-5 sticky bottom-0"
        style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 -4px 16px rgba(0,0,0,0.06)" }}>
        <Button variant="ghost" onClick={() => navigate("passation-preparation")} icon={<ArrowLeft size={15} />}>
          Retour
        </Button>
        <Button onClick={() => noteSent && navigate("passations")} disabled={!noteSent} iconTrailing={<ArrowRight size={15} />}>
          Programmation confirmée
        </Button>
      </div>
    </div>
  );
}
