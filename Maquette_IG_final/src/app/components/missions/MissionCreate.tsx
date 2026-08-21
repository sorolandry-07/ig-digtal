import { useState } from "react";
import { ChevronRight, ChevronDown, Calendar, Target, BookOpen, ArrowRight, Save, X } from "lucide-react";
import { WizardProgress } from "../common/WizardProgress";
import { Button } from "../common/Button";
import { Toast, type ToastState } from "../common/Toast";
import type { NavigateFn } from "../../App";
import { useApp } from "../../context/AppContext";

interface MissionCreateProps {
  navigate: NavigateFn;
}

export function MissionCreate({ navigate }: MissionCreateProps) {
  const { addMission, setCurrentMissionRef } = useApp();
  const [form, setForm] = useState({
    intitule: "",
    type: "Inspection",
    origine: "Instruction Cabinet",
    caractere: "Programmé",
    priorite: "Normale",
    dateDebut: "2026-05-25",
    dateFin: "2026-06-20",
    objectifs: "",
  });
  const [intituleError, setIntituleError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const update = (k: keyof typeof form, v: string) =>
    setForm((prev) => ({ ...prev, [k]: v }));

  const handleCreateMission = async (status: "Créée" | "En préparation") => {
    if (!form.intitule.trim()) {
      setIntituleError(true);
      setToast({ message: "L'intitulé de la mission est requis.", variant: "error" });
      return;
    }
    setIntituleError(false);
    setSubmitting(true);
    try {
      const createdMission = await addMission({
        intitule: form.intitule.trim(),
        type: form.type,
        origine: form.origine,
        caractere: form.caractere,
        priorite: form.priorite,
        objectifs: form.objectifs.trim() || undefined,
        team: "Non désignée",
        status: status,
        debut: form.dateDebut || "2026-05-25",
        fin: form.dateFin || undefined,
      });

      if (status === "En préparation") {
        setCurrentMissionRef(createdMission.ref);
      }

      setToast({
        message: status === "En préparation"
          ? `Mission ${createdMission.ref} créée avec succès.`
          : `Mission ${createdMission.ref} enregistrée en brouillon.`,
      });
      // Laisse le temps au message de succès de s'afficher avant de changer d'écran.
      setTimeout(() => {
        navigate(status === "En préparation" ? "mission-plan" : "missions-list");
      }, 900);
    } catch {
      setToast({ message: "Échec de la création de la mission — veuillez réessayer.", variant: "error" });
      setSubmitting(false);
    }
  };

  const NEXT_STEPS = [
    { label: "Constitution de l'équipe d'inspection", done: false },
    { label: "Planification des structures", done: false },
    { label: "Notification de la structure contrôlée", done: false },
  ];

  return (
    <div className="flex flex-col">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 mb-4">
        <button
          onClick={() => navigate("missions-list")}
          style={{ background: "none", border: "none", color: "#e67e22", fontSize: "0.8125rem", cursor: "pointer", padding: 0 }}
        >
          Missions
        </button>
        <ChevronRight size={14} style={{ color: "#999" }} />
        <span style={{ color: "#2c3e50", fontSize: "0.8125rem", fontWeight: 500 }}>Nouvelle mission</span>
      </div>

      {/* Wizard progress */}
      <WizardProgress currentStep={0} />

      {/* Main content */}
      <div className="flex gap-5">
        {/* Form */}
        <div className="flex-1 flex flex-col gap-4">
          <div
            className="rounded-xl p-5"
            style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}
          >
            <h3 style={{ color: "#2c3e50", fontWeight: 600, marginBottom: 20 }}>Informations de la mission</h3>

            <div className="grid grid-cols-2 gap-x-5 gap-y-4">
              {/* Intitulé - full width */}
              <div className="col-span-2">
                <label style={{ display: "block", color: "#555", fontSize: "0.8125rem", fontWeight: 500, marginBottom: 5 }}>
                  Intitulé de la mission <span style={{ color: "#EF4444" }}>*</span>
                </label>
                <input
                  value={form.intitule}
                  onChange={(e) => { update("intitule", e.target.value); if (e.target.value.trim()) setIntituleError(false); }}
                  placeholder="Ex : Inspection de la gestion des ressources humaines — Direction Régionale de Korhogo"
                  className="w-full rounded-lg outline-none"
                  style={{
                    padding: "9px 12px",
                    border: `1.5px solid ${intituleError ? "#dc2626" : "#f5f5f5"}`,
                    fontSize: "0.875rem",
                    color: "#2c3e50",
                    background: "#fcfcfc",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = "#e67e22")}
                  onBlur={(e) => (e.target.style.borderColor = intituleError ? "#dc2626" : "#f5f5f5")}
                />
              </div>

              {/* Type */}
              <div>
                <label style={{ display: "block", color: "#555", fontSize: "0.8125rem", fontWeight: 500, marginBottom: 5 }}>
                  Type de mission <span style={{ color: "#EF4444" }}>*</span>
                </label>
                <div style={{ position: "relative" }}>
                  <select
                    value={form.type}
                    onChange={(e) => update("type", e.target.value)}
                    className="w-full rounded-lg outline-none"
                    style={{
                      padding: "9px 12px 9px 12px",
                      paddingRight: "32px",
                      border: "1.5px solid #f5f5f5",
                      fontSize: "0.875rem",
                      color: "#2c3e50",
                      background: "#fcfcfc",
                      cursor: "pointer",
                      appearance: "none",
                    }}
                    onFocus={(e) => (e.target.style.borderColor = "#e67e22")}
                    onBlur={(e) => (e.target.style.borderColor = "#f5f5f5")}
                  >
                    <option>Inspection</option>
                    <option>Contrôle</option>
                    <option>Audit</option>
                    <option>Enquête</option>
                  </select>
                  <ChevronDown size={14} style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", color: "#999", pointerEvents: "none" }} />
                </div>
              </div>

              {/* Origine */}
              <div>
                <label style={{ display: "block", color: "#555", fontSize: "0.8125rem", fontWeight: 500, marginBottom: 5 }}>
                  Origine de la mission <span style={{ color: "#EF4444" }}>*</span>
                </label>
                <div style={{ position: "relative" }}>
                  <select
                    value={form.origine}
                    onChange={(e) => update("origine", e.target.value)}
                    className="w-full rounded-lg outline-none"
                    style={{
                      padding: "9px 12px 9px 12px",
                      paddingRight: "32px",
                      border: "1.5px solid #f5f5f5",
                      fontSize: "0.875rem",
                      color: "#2c3e50",
                      background: "#fcfcfc",
                      cursor: "pointer",
                      appearance: "none",
                    }}
                    onFocus={(e) => (e.target.style.borderColor = "#e67e22")}
                    onBlur={(e) => (e.target.style.borderColor = "#f5f5f5")}
                  >
                    <option>Instruction Cabinet</option>
                    <option>Auto-saisine</option>
                    <option>Saisine tiers</option>
                  </select>
                  <ChevronDown size={14} style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", color: "#999", pointerEvents: "none" }} />
                </div>
              </div>

              {/* Caractère */}
              <div>
                <label style={{ display: "block", color: "#555", fontSize: "0.8125rem", fontWeight: 500, marginBottom: 5 }}>
                  Caractère de la mission
                </label>
                <div className="flex gap-2">
                  {["Programmé", "Inopiné"].map((c) => (
                    <button
                      key={c}
                      onClick={() => update("caractere", c)}
                      className="flex-1 rounded-lg py-2 transition-all"
                      style={{
                        border: "1.5px solid",
                        borderColor: form.caractere === c ? "#e67e22" : "#f5f5f5",
                        background: form.caractere === c ? "#fff5f0" : "#fcfcfc",
                        color: form.caractere === c ? "#e67e22" : "#888",
                        fontSize: "0.8125rem",
                        fontWeight: form.caractere === c ? 600 : 400,
                        cursor: "pointer",
                      }}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              {/* Priorité */}
              <div>
                <label style={{ display: "block", color: "#555", fontSize: "0.8125rem", fontWeight: 500, marginBottom: 5 }}>
                  Priorité de la mission
                </label>
                <div style={{ position: "relative" }}>
                  <select
                    value={form.priorite}
                    onChange={(e) => update("priorite", e.target.value)}
                    className="w-full rounded-lg outline-none"
                    style={{
                      padding: "9px 12px 9px 12px",
                      paddingRight: "32px",
                      border: "1.5px solid #f5f5f5",
                      fontSize: "0.875rem",
                      color: "#2c3e50",
                      background: "#fcfcfc",
                      cursor: "pointer",
                      appearance: "none",
                    }}
                    onFocus={(e) => (e.target.style.borderColor = "#e67e22")}
                    onBlur={(e) => (e.target.style.borderColor = "#f5f5f5")}
                  >
                    <option>Haute</option>
                    <option>Normale</option>
                    <option>Basse</option>
                  </select>
                  <ChevronDown size={14} style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", color: "#999", pointerEvents: "none" }} />
                </div>
              </div>

              {/* Dates */}
              <div>
                <label style={{ display: "block", color: "#555", fontSize: "0.8125rem", fontWeight: 500, marginBottom: 5 }}>
                  Date de début <span style={{ color: "#EF4444" }}>*</span>
                </label>
                <div className="relative">
                  <Calendar size={15} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#999" }} />
                  <input
                    type="date"
                    value={form.dateDebut}
                    onChange={(e) => update("dateDebut", e.target.value)}
                    className="w-full rounded-lg outline-none"
                    style={{
                      paddingLeft: 32,
                      paddingRight: 12,
                      paddingTop: 9,
                      paddingBottom: 9,
                      border: "1.5px solid #f5f5f5",
                      fontSize: "0.875rem",
                      color: "#2c3e50",
                      background: "#fcfcfc",
                    }}
                    onFocus={(e) => (e.target.style.borderColor = "#e67e22")}
                    onBlur={(e) => (e.target.style.borderColor = "#f5f5f5")}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: "block", color: "#555", fontSize: "0.8125rem", fontWeight: 500, marginBottom: 5 }}>
                  Date de fin prévue
                </label>
                <div className="relative">
                  <Calendar size={15} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#999" }} />
                  <input
                    type="date"
                    value={form.dateFin}
                    onChange={(e) => update("dateFin", e.target.value)}
                    className="w-full rounded-lg outline-none"
                    style={{
                      paddingLeft: 32,
                      paddingRight: 12,
                      paddingTop: 9,
                      paddingBottom: 9,
                      border: "1.5px solid #f5f5f5",
                      fontSize: "0.875rem",
                      color: "#2c3e50",
                      background: "#fcfcfc",
                    }}
                    onFocus={(e) => (e.target.style.borderColor = "#e67e22")}
                    onBlur={(e) => (e.target.style.borderColor = "#f5f5f5")}
                  />
                </div>
              </div>

              {/* Objectifs - full width */}
              <div className="col-span-2">
                <label style={{ display: "block", color: "#555", fontSize: "0.8125rem", fontWeight: 500, marginBottom: 5 }}>
                  Objectifs de la mission
                </label>
                <textarea
                  value={form.objectifs}
                  onChange={(e) => update("objectifs", e.target.value)}
                  placeholder="Décrire les objectifs, le périmètre et les résultats attendus de cette mission…"
                  rows={4}
                  className="w-full rounded-lg outline-none resize-none"
                  style={{
                    padding: "9px 12px",
                    border: "1.5px solid #f5f5f5",
                    fontSize: "0.875rem",
                    color: "#2c3e50",
                    background: "#fcfcfc",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = "#e67e22")}
                  onBlur={(e) => (e.target.style.borderColor = "#f5f5f5")}
                />
              </div>


            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="flex flex-col gap-4" style={{ width: 280, flexShrink: 0 }}>
          {/* Summary card */}
          <div
            className="rounded-xl p-4"
            style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}
          >
            <h4 style={{ color: "#2c3e50", fontWeight: 600, marginBottom: 14 }}>Récapitulatif</h4>
            <div className="flex flex-col gap-3">
              {[
                { label: "Type", value: form.type, icon: Target },
                { label: "Origine", value: form.origine, icon: BookOpen },
                { label: "Caractère", value: form.caractere, icon: Target },
                { label: "Priorité", value: form.priorite, icon: Target },
                { label: "Début prévu", value: form.dateDebut || "—", icon: Calendar },
                { label: "Fin prévue", value: form.dateFin || "—", icon: Calendar },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="flex items-start gap-2.5">
                    <Icon size={13} style={{ color: "#999", marginTop: 2, flexShrink: 0 }} />
                    <div>
                      <div style={{ color: "#999", fontSize: "0.6875rem", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.04em" }}>
                        {item.label}
                      </div>
                      <div style={{ color: "#2c3e50", fontSize: "0.8125rem", fontWeight: 500 }}>
                        {item.value || "—"}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Next steps */}
          <div
            className="rounded-xl p-4"
            style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}
          >
            <h4 style={{ color: "#2c3e50", fontWeight: 600, marginBottom: 14 }}>Prochaines étapes</h4>
            <div className="flex flex-col gap-0">
              {NEXT_STEPS.map((step, i) => (
                <div key={i} className="flex items-start gap-2.5 relative">
                  <div className="flex flex-col items-center" style={{ flexShrink: 0 }}>
                    <div
                      className="rounded-full flex-shrink-0"
                      style={{
                        width: 8,
                        height: 8,
                        background: step.done ? "#27ae60" : "#f5f5f5",
                        border: step.done ? "none" : "2px solid #ccc",
                        marginTop: 4,
                      }}
                    />
                    {i < NEXT_STEPS.length - 1 && (
                      <div style={{ width: 1, height: 22, background: "#f5f5f5", marginTop: 2, marginBottom: 2 }} />
                    )}
                  </div>
                  <span
                    style={{
                      color: step.done ? "#27ae60" : "#666",
                      fontSize: "0.8125rem",
                      paddingBottom: i < NEXT_STEPS.length - 1 ? 8 : 0,
                    }}
                  >
                    {step.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Fixed bottom action bar */}
      <div
        className="flex items-center justify-between rounded-xl px-5 py-3.5 mt-5 sticky bottom-0"
        style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 -4px 16px rgba(0,0,0,0.06)" }}
      >
        <Button variant="ghost" onClick={() => navigate("missions-list")} disabled={submitting} icon={<X size={15} />}>
          Annuler
        </Button>

        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={() => handleCreateMission("Créée")} disabled={submitting} icon={<Save size={15} />}>
            Enregistrer brouillon
          </Button>

          <Button onClick={() => handleCreateMission("En préparation")} disabled={submitting} iconTrailing={<ArrowRight size={15} />}>
            Déclencher et constituer l'équipe
          </Button>
        </div>
      </div>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
    </div>
  );
}


