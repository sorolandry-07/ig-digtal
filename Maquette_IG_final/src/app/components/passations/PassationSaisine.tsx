import { useEffect, useState } from "react";
import { ChevronRight, FileText, ArrowRight, Users, Calendar, Lock, CheckCircle2, Download } from "lucide-react";
import { WizardProgress, PASSATION_STEPS } from "../common/WizardProgress";
import type { NavigateFn } from "../../App";
import { useApp } from "../../context/AppContext";

interface PassationSaisineProps { navigate: NavigateFn; }

const MOTIFS = ["Mutation", "Fin de mandat", "Retraite", "Autre"];

export function PassationSaisine({ navigate }: PassationSaisineProps) {
  const { currentPassation, currentPassationRef, setCurrentPassationRef, passations, traiterPassation, user } = useApp();
  const passation = currentPassation;
  const isIG = (user?.role ?? "ig") === "ig";

  // Épingle la référence dès que l'IG ouvre une saisine, pour que la suite du parcours
  // (préparation, programmation, réalisation, PV) reste sur cette passation précise
  // même si son statut change entre-temps (sinon la résolution par repli peut cibler
  // une autre passation "En cours" et faire échouer la navigation).
  useEffect(() => {
    if (passation && passation.ref !== currentPassationRef) setCurrentPassationRef(passation.ref);
  }, [passation?.ref, currentPassationRef, setCurrentPassationRef]);

  const [sortantFonction, setSortantFonction] = useState(passation?.sortantFonction ?? "");
  const [entrantFonction, setEntrantFonction] = useState(passation?.entrantFonction ?? "");
  const [motif, setMotif] = useState(passation?.motif ?? "Mutation");
  const [dateSouhaitee, setDateSouhaitee] = useState(passation?.dateSouhaitee ?? "");
  const [obs, setObs] = useState(passation?.observationsIG ?? "");

  if (!passation) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl p-10" style={{ background: "white", border: "1px solid #f5f5f5" }}>
        <p style={{ color: "#999", fontSize: "0.875rem" }}>Aucune saisine de passation pour le moment.</p>
      </div>
    );
  }

  if (!isIG) {
    return (
      <div className="flex flex-col">
        <WizardProgress currentStep={0} steps={PASSATION_STEPS} />
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl p-10" style={{ background: "white", border: "1px solid #f5f5f5" }}>
          <Lock size={28} style={{ color: "#999" }} />
          <p style={{ color: "#666", fontSize: "0.9375rem", fontWeight: 600 }}>Étape réservée à l'Inspecteur Général</p>
          <p style={{ color: "#999", fontSize: "0.8125rem", textAlign: "center", maxWidth: 380 }}>
            Le traitement de la saisine du Cabinet est conduit exclusivement par l'IG.
          </p>
        </div>
      </div>
    );
  }

  const isTraitee = passation.status !== "En cours";

  const handleTraiter = () => {
    traiterPassation(passation.ref, { sortantFonction, entrantFonction, motif: motif ?? "Mutation", dateSouhaitee, observationsIG: obs });
  };

  return (
    <div className="flex flex-col">
      <div className="flex items-center gap-2 mb-4">
        <button onClick={() => navigate("passations")} style={{ background: "none", border: "none", color: "#e67e22", fontSize: "0.8125rem", cursor: "pointer", padding: 0 }}>Passations de Service</button>
        <ChevronRight size={14} style={{ color: "#999" }} />
        <span style={{ color: "#888", fontSize: "0.8125rem" }}>{passation.ref}</span>
        <ChevronRight size={14} style={{ color: "#999" }} />
        <span style={{ color: "#2c3e50", fontSize: "0.8125rem", fontWeight: 500 }}>Saisine</span>
      </div>

      <WizardProgress currentStep={0} steps={PASSATION_STEPS} />

      {/* Saisine banner */}
      <div className="flex items-center gap-4 rounded-xl px-5 py-4 mb-4" style={{ background: "#F0F7FF", border: "1.5px solid #ffe4cc" }}>
        <div className="flex items-center justify-center rounded-xl flex-shrink-0" style={{ width: 40, height: 40, background: "#e67e22" }}>
          <FileText size={18} color="white" />
        </div>
        <div className="flex-1">
          <div style={{ color: "#e67e22", fontWeight: 600 }}>Saisine du Cabinet</div>
          <div style={{ color: "#555", fontSize: "0.875rem" }}>Réf. <strong>{passation.ref}</strong> · Reçue le <strong>{passation.date}</strong></div>
        </div>
        {passation.saisineFileName && passation.saisineFileDataUrl && (
          <a href={passation.saisineFileDataUrl} download={passation.saisineFileName}
            className="flex items-center gap-1.5 rounded-lg px-3 py-1.5" style={{ background: "white", color: "#e67e22", border: "1px solid #ffe4cc", fontSize: "0.75rem", fontWeight: 600, textDecoration: "none" }}>
            <Download size={13} /> {passation.saisineFileName}
          </a>
        )}
      </div>

      <div className="flex gap-5">
        <div className="flex-1 flex flex-col gap-4">
          <div className="rounded-xl p-5" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
            <h3 style={{ color: "#2c3e50", fontWeight: 600, marginBottom: 16 }}>Informations de la passation</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label style={{ display: "block", color: "#555", fontSize: "0.8125rem", fontWeight: 500, marginBottom: 5 }}>Responsable Sortant</label>
                <div className="flex flex-col gap-2">
                  <input defaultValue={passation.sortant} disabled className="w-full rounded-lg outline-none" style={{ padding: "8px 12px", border: "1.5px solid #f5f5f5", fontSize: "0.875rem", color: "#888", background: "#f5f5f5" }} />
                  <input value={sortantFonction} disabled={isTraitee} onChange={e => setSortantFonction(e.target.value)} placeholder="Fonction (ex : Directeur Régional)" className="w-full rounded-lg outline-none"
                    style={{ padding: "8px 12px", border: "1.5px solid #f5f5f5", fontSize: "0.875rem", color: "#2c3e50", background: "#fcfcfc" }}
                    onFocus={e => (e.target.style.borderColor = "#e67e22")} onBlur={e => (e.target.style.borderColor = "#f5f5f5")} />
                </div>
              </div>
              <div>
                <label style={{ display: "block", color: "#555", fontSize: "0.8125rem", fontWeight: 500, marginBottom: 5 }}>Responsable Entrant</label>
                <div className="flex flex-col gap-2">
                  <input defaultValue={passation.entrant} disabled className="w-full rounded-lg outline-none" style={{ padding: "8px 12px", border: "1.5px solid #f5f5f5", fontSize: "0.875rem", color: "#888", background: "#f5f5f5" }} />
                  <input value={entrantFonction} disabled={isTraitee} onChange={e => setEntrantFonction(e.target.value)} placeholder="Fonction (ex : Directeur Régional désigné)" className="w-full rounded-lg outline-none"
                    style={{ padding: "8px 12px", border: "1.5px solid #f5f5f5", fontSize: "0.875rem", color: "#2c3e50", background: "#fcfcfc" }}
                    onFocus={e => (e.target.style.borderColor = "#e67e22")} onBlur={e => (e.target.style.borderColor = "#f5f5f5")} />
                </div>
              </div>

              <div>
                <label style={{ display: "block", color: "#555", fontSize: "0.8125rem", fontWeight: 500, marginBottom: 5 }}>Motif de la passation</label>
                <div className="flex gap-2 flex-wrap">
                  {MOTIFS.map(m => (
                    <button key={m} disabled={isTraitee} onClick={() => setMotif(m)} className="rounded-lg px-3 py-2"
                      style={{ border: "1.5px solid", borderColor: motif === m ? "#e67e22" : "#f5f5f5", background: motif === m ? "#fff5f0" : "#FAFBFC", color: motif === m ? "#e67e22" : "#888", fontSize: "0.8125rem", fontWeight: motif === m ? 600 : 400, cursor: isTraitee ? "default" : "pointer" }}>
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label style={{ display: "block", color: "#555", fontSize: "0.8125rem", fontWeight: 500, marginBottom: 5 }}>Date souhaitée</label>
                <div className="relative">
                  <Calendar size={15} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#999" }} />
                  <input type="date" value={dateSouhaitee ?? ""} disabled={isTraitee} onChange={e => setDateSouhaitee(e.target.value)} className="w-full rounded-lg outline-none"
                    style={{ paddingLeft: 32, paddingRight: 12, paddingTop: 9, paddingBottom: 9, border: "1.5px solid #f5f5f5", fontSize: "0.875rem", color: "#2c3e50", background: "#fcfcfc" }}
                    onFocus={e => (e.target.style.borderColor = "#e67e22")} onBlur={e => (e.target.style.borderColor = "#f5f5f5")} />
                </div>
              </div>

              <div className="col-span-2">
                <label style={{ display: "block", color: "#555", fontSize: "0.8125rem", fontWeight: 500, marginBottom: 5 }}>Observations</label>
                <textarea value={obs} disabled={isTraitee} onChange={e => setObs(e.target.value)} placeholder="Contexte particulier, instructions spécifiques du Cabinet…" rows={3}
                  className="w-full rounded-lg outline-none resize-none"
                  style={{ padding: "9px 12px", border: "1.5px solid #f5f5f5", fontSize: "0.875rem", background: "#fcfcfc" }}
                  onFocus={e => (e.target.style.borderColor = "#e67e22")} onBlur={e => (e.target.style.borderColor = "#f5f5f5")} />
              </div>
            </div>

            {isTraitee ? (
              <div className="flex items-center gap-2 rounded-lg px-4 py-2.5 mt-4" style={{ background: "#f0fdf4", border: "1px solid #c7f0d8" }}>
                <CheckCircle2 size={15} style={{ color: "#27ae60" }} />
                <span style={{ color: "#27ae60", fontSize: "0.875rem", fontWeight: 500 }}>Saisine traitée</span>
              </div>
            ) : (
              <button onClick={handleTraiter} className="flex items-center gap-2 rounded-lg px-4 py-2 mt-4"
                style={{ background: "#e67e22", color: "white", border: "none", fontSize: "0.875rem", fontWeight: 600, cursor: "pointer" }}>
                <CheckCircle2 size={15} /> Marquer la saisine comme traitée
              </button>
            )}
          </div>
        </div>

        {/* Right: résumé */}
        <div style={{ width: 260, flexShrink: 0 }}>
          <div className="rounded-xl p-4" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
            <h4 style={{ color: "#2c3e50", fontWeight: 600, marginBottom: 14 }}>Résumé de la passation</h4>
            <div className="flex flex-col gap-2.5">
              {[
                { label: "Référence", value: passation.ref },
                { label: "Sortant", value: passation.sortant },
                { label: "Entrant", value: passation.entrant },
                { label: "Passations traitées", value: String(passations.filter(p => p.status !== "En cours").length) },
              ].map(item => (
                <div key={item.label} className="flex items-start gap-2">
                  <Users size={13} style={{ color: "#999", marginTop: 2, flexShrink: 0 }} />
                  <div>
                    <div style={{ color: "#999", fontSize: "0.6875rem", fontWeight: 500, textTransform: "uppercase" }}>{item.label}</div>
                    <div style={{ color: "#2c3e50", fontSize: "0.8125rem", fontWeight: 500 }}>{item.value}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Action bar */}
      <div className="flex items-center justify-between rounded-xl px-5 py-3.5 mt-5 sticky bottom-0"
        style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 -4px 16px rgba(0,0,0,0.06)" }}>
        <button onClick={() => navigate("passations")} className="flex items-center gap-2 rounded-lg px-4 py-2"
          style={{ background: "none", border: "1.5px solid #f5f5f5", color: "#888", fontSize: "0.875rem", cursor: "pointer" }}>
          Retour
        </button>
        <button onClick={() => isTraitee && navigate("passation-preparation")} disabled={!isTraitee} className="flex items-center gap-2 rounded-lg px-5 py-2"
          style={{ background: isTraitee ? "#e67e22" : "#e2e8f0", border: "none", color: isTraitee ? "white" : "#94a3b8", fontSize: "0.875rem", fontWeight: 600, cursor: isTraitee ? "pointer" : "not-allowed", boxShadow: isTraitee ? "0 4px 12px rgba(26,86,219,0.25)" : "none" }}>
          Voir la préparation du dossier <ArrowRight size={15} />
        </button>
      </div>
    </div>
  );
}
