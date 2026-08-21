import { useEffect, useState } from "react";
import {
  X,
  ArrowRight,
  ArrowLeft,
  Save,
  Building2,
  MapPin,
  Calendar,
  User,
  Search,
  CheckCircle2,
  Crown,
} from "lucide-react";
import { WizardProgress } from "../common/WizardProgress";
import { Button } from "../common/Button";
import { Toast, type ToastState } from "../common/Toast";
import type { NavigateFn } from "../../App";
import { useApp } from "../../context/AppContext";

interface MissionPlanProps {
  navigate: NavigateFn;
}

export function MissionPlan({ navigate }: MissionPlanProps) {
  const { currentMission, updateMission, setCurrentMissionRef, structures: allStructures, notifyPrefet, inspectors } = useApp();
  const [selectedInspectorIds, setSelectedInspectorIds] = useState<number[]>([]);
  const [chefId, setChefId] = useState<number | null>(null);
  const [selectedStructureId, setSelectedStructureId] = useState<number | null>(null);
  const [visitDate, setVisitDate] = useState("");
  const [visitAddress, setVisitAddress] = useState("");
  const [structureSearch, setStructureSearch] = useState("");
  const [saving, setSaving] = useState(false);
  const [structureError, setStructureError] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const missionRef = currentMission?.ref || "MSN-2026-000";

  // Pré-sélectionne l'équipe, la structure, la date et le lieu déjà enregistrés sur la mission
  // (si on revient sur cette étape).
  useEffect(() => {
    if (!currentMission) return;
    if (currentMission.structure) {
      const match = allStructures.find((s) => s.nom === currentMission.structure);
      if (match) setSelectedStructureId(match.id);
    }
    if (currentMission.structureVisitDate) {
      setVisitDate(currentMission.structureVisitDate);
    }
    if (currentMission.structureAddress) {
      setVisitAddress(currentMission.structureAddress);
    }
    if (currentMission.inspectorIds?.length) {
      setSelectedInspectorIds(currentMission.inspectorIds);
    }
    if (currentMission.chefId) {
      setChefId(currentMission.chefId);
    }
  }, [currentMission?.ref]);

  const selectedStructure = allStructures.find((s) => s.id === selectedStructureId) || null;

  // Le répertoire ne porte pas de région géographique fiable pour chaque structure : la
  // recherche ne porte donc que sur le nom (le lieu de la visite se saisit séparément).
  const filteredStructures = allStructures.filter(
    (s) => !structureSearch || s.nom.toLowerCase().includes(structureSearch.toLowerCase())
  );

  // Le premier inspecteur choisi devient automatiquement chef de mission ; les suivants
  // sont ses adjoints. Si le chef est retiré, le suivant dans l'ordre de sélection prend
  // sa place — jamais de désignation manuelle qui pourrait désynchroniser l'équipe.
  const addInspector = (id: number) => {
    if (!selectedInspectorIds.includes(id) && selectedInspectorIds.length < 4) {
      const next = [...selectedInspectorIds, id];
      setSelectedInspectorIds(next);
      if (chefId === null) setChefId(id);
    }
  };

  const removeInspector = (id: number) => {
    const next = selectedInspectorIds.filter((i) => i !== id);
    setSelectedInspectorIds(next);
    if (chefId === id) setChefId(next.length > 0 ? next[0] : null);
  };

  // Retourne true si l'enregistrement a réellement abouti — les deux boutons (Enregistrer,
  // Passer à la notification) doivent tous les deux attendre ce résultat avant d'agir :
  // sans ça, "Passer à la notification" naviguait même quand rien n'avait été sauvegardé.
  const applyMissionStructure = async (): Promise<boolean> => {
    if (!currentMission) return false;
    if (!selectedStructure) {
      setStructureError(true);
      setToast({ message: "Veuillez sélectionner la structure à contrôler avant d'enregistrer.", variant: "error" });
      return false;
    }
    setStructureError(false);
    setSaving(true);
    try {
      await updateMission(currentMission.ref, {
        structure: selectedStructure.nom,
        structureAddress: visitAddress.trim() || "Adresse à compléter",
        structureResponsable: selectedStructure.responsable,
        structureVisitDate: visitDate,
        inspectorIds: selectedInspectorIds,
        chefId,
        status: "En préparation",
      });
      setCurrentMissionRef(currentMission.ref);
      // Information passive uniquement : le préfet de la structure est notifié dès que la
      // mission est planifiée, sans impact sur le déroulement de la mission si ça échoue.
      notifyPrefet(currentMission.ref).catch(() => {});
      return true;
    } catch {
      setToast({ message: "Échec de l'enregistrement — veuillez réessayer.", variant: "error" });
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleSaveClick = async () => {
    const ok = await applyMissionStructure();
    if (ok) setToast({ message: "Modifications enregistrées avec succès." });
  };

  const handleContinueToNotify = async () => {
    const ok = await applyMissionStructure();
    if (ok) navigate("mission-notify");
  };

  return (
    <div className="flex flex-col">
      <WizardProgress currentStep={1} />

      <div className="flex gap-5">
        {/* Main content */}
        <div className="flex-1 flex flex-col gap-4">
          {/* Team section */}
          <div
            className="rounded-xl p-5"
            style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}
          >
            <h3 style={{ color: "#2c3e50", fontWeight: 600, marginBottom: 4 }}>Constituer l'équipe d'inspection</h3>
            <p style={{ color: "#888", fontSize: "0.8125rem", marginBottom: 16 }}>
              Mission {missionRef} — le premier inspecteur sélectionné devient chef de mission, les suivants sont ses adjoints.
            </p>

            {/* Selected inspectors */}
            <div className="flex flex-wrap gap-2 mb-4 min-h-[36px]">
              {selectedInspectorIds.length === 0 ? (
                <span style={{ color: "#999", fontSize: "0.8125rem" }}>
                  Aucun inspecteur sélectionné
                </span>
              ) : (
                selectedInspectorIds.map((id) => {
                  const insp = inspectors.find((i) => i.id === id);
                  const isChef = chefId === id;
                  return (
                    <span
                      key={id}
                      className="inline-flex items-center gap-2 rounded-full px-3 py-1"
                      style={{
                        background: isChef ? "#fff8e1" : "#fff5f0",
                        border: isChef ? "1.5px solid #f5c542" : "1.5px solid #ffe4cc",
                        color: isChef ? "#b8860b" : "#e67e22",
                        fontSize: "0.8125rem",
                        fontWeight: 500,
                      }}
                    >
                      {isChef && (
                        <Crown size={14} style={{ color: "#d4a017", flexShrink: 0 }} fill="#f5c542" />
                      )}
                      <span
                        className="flex items-center justify-center rounded-full text-white"
                        style={{ width: 20, height: 20, background: isChef ? "#d4a017" : "#e67e22", fontSize: "0.625rem", fontWeight: 700 }}
                      >
                        {insp?.initials.split(".")[0]}
                      </span>
                      {insp?.nom}
                      <span style={{ fontSize: "0.6875rem", fontWeight: 600 }}>{isChef ? "(Chef)" : "(Adjoint)"}</span>
                      <button
                        onClick={() => removeInspector(id)}
                        style={{ background: "none", border: "none", cursor: "pointer", padding: 0, display: "flex" }}
                      >
                        <X size={13} style={{ color: isChef ? "#b8860b" : "#e67e22" }} />
                      </button>
                    </span>
                  );
                })
              )}
            </div>

            {/* Available inspectors grid */}
            <div className="grid grid-cols-3 gap-3">
              {inspectors.map((insp) => {
                const isSelected = selectedInspectorIds.includes(insp.id);
                const available = insp.status === "Disponible";
                return (
                  <div
                    key={insp.id}
                    className="flex items-center gap-3 rounded-xl p-3 transition-all cursor-pointer"
                    style={{
                      border: "1.5px solid",
                      borderColor: isSelected ? "#e67e22" : "#f5f5f5",
                      background: isSelected ? "#fff5f0" : "#FAFBFC",
                      opacity: !available && !isSelected ? 0.55 : 1,
                    }}
                    onClick={() => {
                      if (available && !isSelected) addInspector(insp.id);
                    }}
                  >
                    <div
                      className="flex items-center justify-center rounded-full flex-shrink-0"
                      style={{
                        width: 36,
                        height: 36,
                        background: available ? "#e67e22" : "#999",
                        color: "white",
                        fontSize: "0.75rem",
                        fontWeight: 700,
                      }}
                    >
                      {insp.initials}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div style={{ color: "#2c3e50", fontSize: "0.8125rem", fontWeight: 500 }}>{insp.nom}</div>
                      <div style={{ color: "#888", fontSize: "0.75rem" }}>{insp.specialite}</div>
                    </div>
                    <span
                      className="rounded-full px-2 py-0.5 flex-shrink-0"
                      style={{
                        background: insp.status === "Disponible" ? "#f0fdf4" : insp.status === "En congé" ? "#f5f5f5" : "#FEF2F2",
                        color: insp.status === "Disponible" ? "#27ae60" : insp.status === "En congé" ? "#666" : "#B91C1C",
                        fontSize: "0.6875rem",
                        fontWeight: 500,
                      }}
                    >
                      {insp.status === "Disponible" ? "Disponible" : insp.status === "En congé" ? "En congé" : "Occupé"}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Structure section — sélection unique dans le répertoire des structures */}
          <div
            className="rounded-xl p-5"
            style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}
          >
            <div className="mb-4">
              <h3 style={{ color: structureError ? "#dc2626" : "#2c3e50", fontWeight: 600 }}>Structure à contrôler</h3>
              <p style={{ color: structureError ? "#dc2626" : "#888", fontSize: "0.8125rem", marginTop: 2 }}>
                {structureError
                  ? "Sélectionnez une structure ci-dessous avant d'enregistrer."
                  : "Sélectionnez la structure visée par cette mission (une seule structure)."}
              </p>
            </div>

            {/* Search */}
            <div className="relative mb-3">
              <Search size={15} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#999" }} />
              <input
                value={structureSearch}
                onChange={(e) => setStructureSearch(e.target.value)}
                placeholder="Rechercher une structure…"
                className="w-full rounded-lg outline-none"
                style={{
                  paddingLeft: 32,
                  paddingRight: 12,
                  paddingTop: 8,
                  paddingBottom: 8,
                  border: "1.5px solid #f5f5f5",
                  fontSize: "0.8125rem",
                  color: "#2c3e50",
                  background: "#fcfcfc",
                }}
                onFocus={(e) => (e.target.style.borderColor = "#e67e22")}
                onBlur={(e) => (e.target.style.borderColor = "#f5f5f5")}
              />
            </div>

            {/* Single-select list */}
            <div className="flex flex-col gap-2" style={{ maxHeight: 320, overflowY: "auto" }}>
              {filteredStructures.length === 0 && (
                <p style={{ color: "#999", fontSize: "0.8125rem", textAlign: "center", padding: "12px 0" }}>
                  Aucune structure ne correspond à votre recherche.
                </p>
              )}
              {filteredStructures.map((s) => {
                const isSelected = selectedStructureId === s.id;
                return (
                  <label
                    key={s.id}
                    className="flex items-center gap-3 rounded-xl px-4 py-3 cursor-pointer transition-all"
                    style={{
                      border: "1.5px solid",
                      borderColor: isSelected ? "#e67e22" : "#f5f5f5",
                      background: isSelected ? "#fff5f0" : "#FAFBFC",
                    }}
                  >
                    <input
                      type="radio"
                      name="target-structure"
                      checked={isSelected}
                      onChange={() => { setSelectedStructureId(s.id); setStructureError(false); }}
                      style={{ accentColor: "#e67e22", width: 16, height: 16, flexShrink: 0 }}
                    />
                    <Building2 size={16} style={{ color: isSelected ? "#e67e22" : "#999", flexShrink: 0 }} />
                    <div className="flex-1 min-w-0">
                      <div style={{ color: "#2c3e50", fontSize: "0.8125rem", fontWeight: 600 }}>{s.nom}</div>
                      <div className="flex items-center gap-1.5 mt-0.5" style={{ color: "#888", fontSize: "0.75rem" }}>
                        <User size={11} />
                        <span>{s.responsable}</span>
                      </div>
                    </div>
                    {isSelected && <CheckCircle2 size={16} style={{ color: "#e67e22", flexShrink: 0 }} />}
                  </label>
                );
              })}
            </div>

            {/* Visit date & location */}
            <div className="grid grid-cols-2 gap-4 mt-4">
              <div>
                <label style={{ display: "block", color: "#555", fontSize: "0.8125rem", fontWeight: 500, marginBottom: 6 }}>
                  Date de visite prévue
                </label>
                <div className="relative">
                  <Calendar size={15} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#999" }} />
                  <input
                    type="date"
                    value={visitDate}
                    onChange={(e) => setVisitDate(e.target.value)}
                    title="Date de visite prévue"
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
                <label style={{ display: "block", color: "#555", fontSize: "0.8125rem", fontWeight: 500, marginBottom: 6 }}>
                  Lieu de la visite
                </label>
                <div className="relative">
                  <MapPin size={15} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#999" }} />
                  <input
                    type="text"
                    value={visitAddress}
                    onChange={(e) => setVisitAddress(e.target.value)}
                    placeholder="Ville, adresse…"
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
            </div>
          </div>
        </div>

        {/* Right summary */}
        <div className="flex flex-col gap-4" style={{ width: 260, flexShrink: 0 }}>
          <div
            className="rounded-xl p-4"
            style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}
          >
            <h4 style={{ color: "#2c3e50", fontWeight: 600, marginBottom: 12 }}>Équipe constituée</h4>
            {selectedInspectorIds.length === 0 ? (
              <p style={{ color: "#999", fontSize: "0.8125rem" }}>Aucun inspecteur sélectionné</p>
            ) : (
              <div className="flex flex-col gap-2">
                {selectedInspectorIds.map((id) => {
                  const insp = inspectors.find((i) => i.id === id);
                  const isChef = chefId === id;
                  return (
                    <div key={id} className="flex items-center gap-2.5">
                      <div
                        className="flex items-center justify-center rounded-full flex-shrink-0"
                        style={{ width: 30, height: 30, background: isChef ? "#d4a017" : "#e67e22", color: "white", fontSize: "0.6875rem", fontWeight: 700 }}
                      >
                        {insp?.initials}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5" style={{ color: "#2c3e50", fontSize: "0.8125rem", fontWeight: 500 }}>
                          {insp?.nom}
                          {isChef && <Crown size={12} style={{ color: "#d4a017" }} fill="#f5c542" />}
                        </div>
                        <div style={{ color: "#999", fontSize: "0.75rem" }}>{isChef ? "Chef de mission" : `Adjoint · ${insp?.specialite}`}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Selected structure summary */}
          <div
            className="rounded-xl p-4"
            style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}
          >
            <h4 style={{ color: "#2c3e50", fontWeight: 600, marginBottom: 12 }}>Structure sélectionnée</h4>
            {!selectedStructure ? (
              <p style={{ color: "#999", fontSize: "0.8125rem" }}>Aucune structure sélectionnée</p>
            ) : (
              <div className="flex items-center gap-2.5 rounded-lg p-2.5" style={{ background: "#F0F4FF", border: "1px solid #C7D8FF" }}>
                <div
                  className="flex flex-col items-center justify-center rounded-lg flex-shrink-0"
                  style={{ width: 36, height: 36, background: "#e67e22" }}
                >
                  <span style={{ color: "white", fontSize: "0.625rem", fontWeight: 700 }}>
                    {visitDate ? new Date(visitDate).toLocaleDateString("fr-FR", { day: "2-digit" }) : "--"}
                  </span>
                  <span style={{ color: "rgba(255,255,255,0.75)", fontSize: "0.5625rem" }}>
                    {visitDate ? new Date(visitDate).toLocaleDateString("fr-FR", { month: "short" }) : ""}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <div style={{ color: "#2c3e50", fontSize: "0.75rem", fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {selectedStructure.nom}
                  </div>
                  <div style={{ color: "#888", fontSize: "0.6875rem" }}>{selectedStructure.responsable}</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Action bar */}
      <div
        className="flex items-center justify-between rounded-xl px-5 py-3.5 mt-5 sticky bottom-0"
        style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 -4px 16px rgba(0,0,0,0.06)" }}
      >
        <Button variant="ghost" onClick={() => navigate("mission-create")} icon={<ArrowLeft size={15} />}>
          Retour
        </Button>
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={handleSaveClick} disabled={saving} icon={<Save size={15} />}>
            {saving ? "Enregistrement…" : "Enregistrer"}
          </Button>
          <Button onClick={handleContinueToNotify} disabled={saving} iconTrailing={<ArrowRight size={15} />}>
            Passer à la notification
          </Button>
        </div>
      </div>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
    </div>
  );
}
