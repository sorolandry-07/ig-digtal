import { useEffect, useState } from "react";
import type { ChangeEvent } from "react";
import { CheckSquare, Square, Plus, ArrowRight, Save, Trash2, Lock, UploadCloud } from "lucide-react";
import { WizardProgress, ORG_STEPS } from "../common/WizardProgress";
import { Button } from "../common/Button";
import type { NavigateFn } from "../../App";
import { useApp } from "../../context/AppContext";

interface OrgRencontreProps { navigate: NavigateFn; }

interface Engagement { id: number; label: string; responsable: string; echeance: string; statut: string; }

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function OrgRencontre({ navigate }: OrgRencontreProps) {
  const {
    currentDemand, orgPlannings, orgMeetingRecords, saveMeetingRecord,
    orgMeetingPhotos, addOrgMeetingPhoto, closeMeeting, user,
  } = useApp();
  const demand = currentDemand;
  const planning = demand ? orgPlannings.find(p => p.demandRef === demand.ref) : undefined;
  const record = demand ? orgMeetingRecords.find(m => m.demandRef === demand.ref) : undefined;

  const [presentIG, setPresentIG] = useState(record?.presentIG ?? true);
  const [engagements, setEngagements] = useState<Engagement[]>(record?.engagements ?? []);
  const [notes, setNotes] = useState(record?.notes ?? "");
  const [showAddEng, setShowAddEng] = useState(false);
  const [newEng, setNewEng] = useState({ label: "", responsable: "IG", echeance: "" });
  const [photoCaption, setPhotoCaption] = useState("");

  useEffect(() => {
    if (!demand) return;
    const r = orgMeetingRecords.find(m => m.demandRef === demand.ref);
    setPresentIG(r?.presentIG ?? true);
    setEngagements(r?.engagements ?? []);
    setNotes(r?.notes ?? "");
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
  const planned = !!planning?.date;
  const closed = !!record?.closedAt;
  const canAct = role === actor;

  if (!canAct) {
    return (
      <div className="flex flex-col">
        <WizardProgress currentStep={5} steps={ORG_STEPS} />
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl p-10" style={{ background: "white", border: "1px solid #f5f5f5" }}>
          <Lock size={28} style={{ color: "#999" }} />
          <p style={{ color: "#666", fontSize: "0.9375rem", fontWeight: 600 }}>
            Étape conduite par {actor === "ig" ? "l'Inspecteur Général" : "les inspecteurs désignés"}
          </p>
        </div>
      </div>
    );
  }

  if (!planned) {
    return (
      <div className="flex flex-col">
        <WizardProgress currentStep={5} steps={ORG_STEPS} />
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl p-10" style={{ background: "white", border: "1px solid #f5f5f5" }}>
          <Lock size={28} style={{ color: "#999" }} />
          <p style={{ color: "#666", fontSize: "0.9375rem", fontWeight: 600 }}>Rencontre non encore planifiée</p>
          <p style={{ color: "#999", fontSize: "0.8125rem", textAlign: "center", maxWidth: 380 }}>
            Complétez d'abord la planification (date, heure, salle) avant de conduire la rencontre.
          </p>
        </div>
      </div>
    );
  }

  const readOnly = closed;
  const photos = orgMeetingPhotos.filter(p => p.demandRef === demand.ref);

  const addEngagement = () => {
    if (newEng.label) {
      setEngagements(p => [...p, { id: Date.now(), statut: "À faire", ...newEng }]);
      setNewEng({ label: "", responsable: "IG", echeance: "" });
      setShowAddEng(false);
    }
  };

  const persist = () => saveMeetingRecord(demand.ref, { presentIG, engagements, notes });
  const handleSave = () => persist();

  const handlePhotoSelected = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const dataUrl = await readFileAsDataUrl(file);
    addOrgMeetingPhoto({ demandRef: demand.ref, fileName: file.name, dataUrl, caption: photoCaption });
    setPhotoCaption("");
  };

  const handleClose = () => {
    persist();
    closeMeeting(demand.ref);
    navigate("org-compte-rendu");
  };

  return (
    <div className="flex flex-col">
      <WizardProgress currentStep={5} steps={ORG_STEPS} />

      {/* Meeting banner */}
      <div className="flex items-center gap-3 rounded-xl px-4 py-3 mb-4" style={{ background: "#F0F7FF", border: "1.5px solid #C7D8FF" }}>
        <div className="w-2 h-2 rounded-full" style={{ background: "#e67e22" }} />
        <span style={{ color: "#e67e22", fontSize: "0.875rem", fontWeight: 600 }}>{closed ? "Rencontre clôturée" : "Rencontre en cours"}</span>
        <span style={{ color: "#888" }}>·</span>
        <span style={{ color: "#555", fontSize: "0.875rem" }}>Syndicat : <strong>{demand.org}</strong></span>
        {planning && (
          <>
            <span style={{ color: "#888" }}>·</span>
            <span style={{ color: "#555", fontSize: "0.875rem" }}>{planning.date} · {planning.room}</span>
          </>
        )}
      </div>

      <div className="flex flex-col gap-4">
        {/* Participants */}
        <div className="rounded-xl p-5" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
          <h3 style={{ color: "#2c3e50", fontWeight: 600, marginBottom: 12 }}>Participants présents</h3>
          <label className="flex items-center gap-3 rounded-lg px-3 py-2 mb-1.5 cursor-pointer" style={{ background: presentIG ? "#fff5f0" : "#FAFBFC", border: "1.5px solid", borderColor: presentIG ? "#ffe4cc" : "#f5f5f5", width: "fit-content" }}>
            <button type="button" disabled={readOnly} onClick={() => setPresentIG(!presentIG)} style={{ background: "none", border: "none", padding: 0, cursor: readOnly ? "default" : "pointer", display: "flex" }}>
              {presentIG ? <CheckSquare size={17} style={{ color: "#e67e22" }} /> : <Square size={17} style={{ color: "#ccc" }} />}
            </button>
            <span style={{ color: "#2c3e50", fontSize: "0.875rem", fontWeight: 500 }}>
              {actor === "ig" ? "IG — Inspecteur Général" : `Inspecteurs désignés — ${demand.inspectors}`}
            </span>
          </label>
        </div>

        {/* Engagements */}
        <div className="rounded-xl p-5" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
          <div className="flex items-center justify-between mb-3">
            <h3 style={{ color: "#2c3e50", fontWeight: 600 }}>Engagements pris</h3>
            {!readOnly && (
              <button onClick={() => setShowAddEng(true)} className="flex items-center gap-2 rounded-lg px-3 py-1.5"
                style={{ background: "#e67e22", color: "white", border: "none", fontSize: "0.8125rem", fontWeight: 500, cursor: "pointer" }}>
                <Plus size={14} /> Ajouter un engagement
              </button>
            )}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full" style={{ borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "#fcfcfc" }}>
                  {["Engagement", "Responsable", "Échéance", "Statut", ""].map(h => (
                    <th key={h} className="text-left px-3 py-2.5" style={{ fontSize: "0.6875rem", fontWeight: 600, color: "#888", textTransform: "uppercase" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {engagements.map((e) => (
                  <tr key={e.id} style={{ borderTop: "1px solid #f5f5f5" }}>
                    <td className="px-3 py-3" style={{ color: "#2c3e50", fontSize: "0.875rem" }}>{e.label}</td>
                    <td className="px-3 py-3" style={{ color: "#666", fontSize: "0.875rem" }}>{e.responsable}</td>
                    <td className="px-3 py-3" style={{ color: "#666", fontSize: "0.875rem" }}>{e.echeance}</td>
                    <td className="px-3 py-3">
                      <span className="rounded-full px-2.5 py-1" style={{ background: "#fff5f0", color: "#d35400", fontSize: "0.75rem", fontWeight: 500 }}>{e.statut}</span>
                    </td>
                    <td className="px-3 py-3">
                      {!readOnly && (
                        <button onClick={() => setEngagements(p => p.filter(eng => eng.id !== e.id))} style={{ background: "none", border: "none", cursor: "pointer" }}>
                          <Trash2 size={14} style={{ color: "#EF4444" }} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {showAddEng && (
            <div className="mt-4 rounded-xl p-4" style={{ background: "#fcfcfc", border: "1.5px solid #f5f5f5" }}>
              <div className="grid grid-cols-3 gap-3 mb-3">
                {[
                  { key: "label", label: "Engagement", placeholder: "Décrire l'engagement…" },
                  { key: "responsable", label: "Responsable", placeholder: "IG / Insp. / Syndicat" },
                  { key: "echeance", label: "Échéance", placeholder: "JJ/MM/AAAA", type: "date" },
                ].map(f => (
                  <div key={f.key}>
                    <label style={{ display: "block", color: "#555", fontSize: "0.75rem", fontWeight: 500, marginBottom: 4 }}>{f.label}</label>
                    <input type={f.type || "text"} value={newEng[f.key as keyof typeof newEng]}
                      onChange={e => setNewEng({ ...newEng, [f.key]: e.target.value })} placeholder={f.placeholder}
                      className="w-full rounded-lg outline-none" style={{ padding: "7px 10px", border: "1.5px solid #f5f5f5", fontSize: "0.8125rem", background: "white" }} />
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <button onClick={addEngagement} className="rounded-lg px-3 py-1.5" style={{ background: "#e67e22", color: "white", border: "none", fontSize: "0.8125rem", cursor: "pointer" }}>Ajouter</button>
                <button onClick={() => setShowAddEng(false)} className="rounded-lg px-3 py-1.5" style={{ background: "#f5f5f5", color: "#666", border: "none", fontSize: "0.8125rem", cursor: "pointer" }}>Annuler</button>
              </div>
            </div>
          )}
        </div>

        {/* Photos */}
        <div className="rounded-xl p-5" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
          <h3 style={{ color: "#2c3e50", fontWeight: 600, marginBottom: 10 }}>Photos prises pendant la rencontre</h3>
          {!readOnly && (
            <div className="flex items-center gap-2 mb-3">
              <input value={photoCaption} onChange={e => setPhotoCaption(e.target.value)} placeholder="Légende (optionnel)"
                className="flex-1 rounded-lg outline-none" style={{ padding: "8px 10px", border: "1.5px solid #f5f5f5", fontSize: "0.8125rem", background: "white" }} />
              <label className="flex items-center gap-2 rounded-lg px-4 py-2" style={{ background: "#e67e22", color: "white", fontSize: "0.8125rem", fontWeight: 600, cursor: "pointer" }}>
                <UploadCloud size={15} /> Uploader une photo
                <input type="file" accept="image/*" className="hidden" onChange={handlePhotoSelected} />
              </label>
            </div>
          )}
          {photos.length === 0 ? (
            <p style={{ color: "#94a3b8", fontSize: "0.8125rem" }}>Aucune photo enregistrée pour le moment.</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {photos.map(p => (
                <div key={p.id} className="rounded-xl overflow-hidden" style={{ border: "1px solid #e2e8f0" }}>
                  <img src={p.dataUrl} alt={p.caption || p.fileName} style={{ width: "100%", height: 100, objectFit: "cover" }} />
                  <div className="p-2">
                    <div style={{ color: "#2c3e50", fontSize: "0.75rem", fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {p.caption || p.fileName}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Notes */}
        <div className="rounded-xl p-5" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
          <h3 style={{ color: "#2c3e50", fontWeight: 600, marginBottom: 10 }}>Notes libres</h3>
          <textarea value={notes} disabled={readOnly} onChange={e => setNotes(e.target.value)} placeholder="Observations générales, ambiance, éléments de contexte non formalisés…" rows={4}
            className="w-full rounded-lg outline-none resize-none"
            style={{ padding: "9px 12px", border: "1.5px solid #f5f5f5", fontSize: "0.875rem", color: "#2c3e50", background: "#fcfcfc", lineHeight: 1.6 }} />
        </div>
      </div>

      {/* Action bar */}
      <div className="flex items-center justify-between rounded-xl px-5 py-3.5 mt-5 sticky bottom-0"
        style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 -4px 16px rgba(0,0,0,0.06)" }}>
        {!readOnly ? (
          <>
            <Button variant="secondary" onClick={handleSave} icon={<Save size={15} />}>
              Enregistrer
            </Button>
            <Button variant="success" onClick={handleClose} iconTrailing={<ArrowRight size={15} />}>
              Clôturer et rédiger le compte rendu
            </Button>
          </>
        ) : (
          <Button onClick={() => navigate("org-compte-rendu")} iconTrailing={<ArrowRight size={15} />} style={{ marginLeft: "auto" }}>
            Aller au compte rendu
          </Button>
        )}
      </div>
    </div>
  );
}
