import { useEffect, useState } from "react";
import type { ChangeEvent } from "react";
import { CheckCircle2, Circle, AlertTriangle, Users, ArrowRight, Save, Upload, Lock, FileText, Trash2 } from "lucide-react";
import { WizardProgress, PASSATION_STEPS } from "../common/WizardProgress";
import { Button } from "../common/Button";
import type { NavigateFn } from "../../App";
import { useApp, type PassationParticipant } from "../../context/AppContext";

interface PassationRealisationProps { navigate: NavigateFn; }

const DEFAULT_STEPS = [
  { id: 1, label: "Ouverture de la séance et vérification de la présence des parties", done: false },
  { id: 2, label: "Présentation des documents et inventaires par le Responsable Sortant", done: false },
  { id: 3, label: "Vérification et validation des documents par l'Inspecteur IG", done: false },
  { id: 4, label: "Remise officielle des clés, codes d'accès et équipements", done: false },
  { id: 5, label: "Signature du procès-verbal de passation par les parties", done: false },
];

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function PassationRealisation({ navigate }: PassationRealisationProps) {
  const {
    currentPassation, passationProgrammations, passationRealisations, saveRealisation,
    closeRealisation, passationAttachments, addPassationAttachment, user,
  } = useApp();
  const passation = currentPassation;
  const programmation = passation ? passationProgrammations.find(r => r.passationRef === passation.ref) : undefined;
  const record = passation ? passationRealisations.find(r => r.passationRef === passation.ref) : undefined;

  const defaultParticipants: PassationParticipant[] = passation ? [
    { id: 1, role: "Responsable Sortant", nom: passation.sortant, status: "present" },
    { id: 2, role: "Responsable Entrant", nom: passation.entrant, status: "present" },
    { id: 3, role: "Inspecteur IG", nom: "Insp. en charge", status: "present" },
  ] : [];

  const [participants, setParticipants] = useState<PassationParticipant[]>(record?.participants?.length ? record.participants : defaultParticipants);
  const [steps, setSteps] = useState(record?.steps?.length ? record.steps : DEFAULT_STEPS);
  const [notes, setNotes] = useState(record?.notes ?? "");

  useEffect(() => {
    if (!passation) return;
    const r = passationRealisations.find(rec => rec.passationRef === passation.ref);
    setParticipants(r?.participants?.length ? r.participants : defaultParticipants);
    setSteps(r?.steps?.length ? r.steps : DEFAULT_STEPS);
    setNotes(r?.notes ?? "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [passation?.ref]);

  if (!passation) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl p-10" style={{ background: "white", border: "1px solid #f5f5f5" }}>
        <p style={{ color: "#999", fontSize: "0.875rem" }}>Aucune passation sélectionnée.</p>
      </div>
    );
  }

  const role = user?.role ?? "ig";
  if (role !== "inspector") {
    return (
      <div className="flex flex-col">
        <WizardProgress currentStep={3} steps={PASSATION_STEPS} />
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl p-10" style={{ background: "white", border: "1px solid #f5f5f5" }}>
          <Lock size={28} style={{ color: "#999" }} />
          <p style={{ color: "#666", fontSize: "0.9375rem", fontWeight: 600 }}>Étape conduite par l'inspecteur chargé de la mission</p>
        </div>
      </div>
    );
  }

  if (!programmation?.noteSentAt) {
    return (
      <div className="flex flex-col">
        <WizardProgress currentStep={3} steps={PASSATION_STEPS} />
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl p-10" style={{ background: "white", border: "1px solid #f5f5f5" }}>
          <Lock size={28} style={{ color: "#999" }} />
          <p style={{ color: "#666", fontSize: "0.9375rem", fontWeight: 600 }}>Passation non encore programmée</p>
        </div>
      </div>
    );
  }

  const readOnly = !!record?.closedAt;
  const attachments = passationAttachments.filter(a => a.passationRef === passation.ref);
  const hasAbsent = participants.some(p => p.status === "absent");
  const doneCount = steps.filter(s => s.done).length;
  const progress = Math.round((doneCount / steps.length) * 100);

  const persist = () => saveRealisation(passation.ref, { participants, steps, notes });

  const handleImport = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const dataUrl = await readFileAsDataUrl(file);
    addPassationAttachment({ passationRef: passation.ref, fileName: file.name, dataUrl, caption: "", isPhoto: file.type.startsWith("image/") });
  };

  const handleClose = () => {
    if (hasAbsent) return;
    persist();
    closeRealisation(passation.ref);
    navigate("passation-pv");
  };

  return (
    <div className="flex flex-col">
      <WizardProgress currentStep={3} steps={PASSATION_STEPS} />

      {/* Active banner */}
      <div className="flex items-center gap-3 rounded-xl px-4 py-3 mb-4" style={{ background: "#F0F7FF", border: "1.5px solid #ffe4cc" }}>
        <div className="w-2 h-2 rounded-full" style={{ background: "#e67e22" }} />
        <span style={{ color: "#e67e22", fontSize: "0.875rem", fontWeight: 600 }}>{readOnly ? "Passation clôturée" : "Passation en cours"}</span>
        <span style={{ color: "#888" }}>·</span>
        <span style={{ color: "#555", fontSize: "0.875rem" }}>{passation.ref} — {programmation.date} · {programmation.heure} · {programmation.lieu}</span>
      </div>

      <div className="flex gap-5">
        <div className="flex-1 flex flex-col gap-4">
          {/* Présences */}
          <div className="rounded-xl p-5" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
            <div className="flex items-center gap-3 mb-4">
              <Users size={16} style={{ color: "#e67e22" }} />
              <h3 style={{ color: "#2c3e50", fontWeight: 600 }}>Présences et signatures</h3>
            </div>
            <div className="flex flex-col gap-2">
              {participants.map(p => (
                <div key={p.id} className="flex items-center justify-between rounded-lg px-4 py-3"
                  style={{ border: "1.5px solid #f5f5f5", background: "#FAFBFC" }}>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center justify-center rounded-full" style={{ width: 34, height: 34, background: "#f5f5f5" }}>
                      <span style={{ color: "#666", fontSize: "0.6875rem", fontWeight: 700 }}>{p.nom.split(" ").map(w => w[0]).slice(0, 2).join("")}</span>
                    </div>
                    <div>
                      <div style={{ color: "#2c3e50", fontSize: "0.875rem", fontWeight: 500 }}>{p.nom}</div>
                      <div style={{ color: "#888", fontSize: "0.75rem" }}>{p.role}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {(["present", "absent", "represente"] as const).map(s => {
                      const cfg = { present: { l: "Présent", bg: "#f0fdf4", c: "#27ae60", b: "#c7f0d8" }, absent: { l: "Absent", bg: "#FEF2F2", c: "#B91C1C", b: "#FECACA" }, represente: { l: "Représenté", bg: "#fff5f0", c: "#d35400", b: "#FDE68A" } }[s];
                      return (
                        <button key={s} disabled={readOnly} onClick={() => setParticipants(ps => ps.map(pt => pt.id === p.id ? { ...pt, status: s } : pt))}
                          className="rounded-full px-2.5 py-1"
                          style={{ background: p.status === s ? cfg.bg : "white", color: p.status === s ? cfg.c : "#999", border: `1.5px solid ${p.status === s ? cfg.b : "#f5f5f5"}`, fontSize: "0.6875rem", fontWeight: 500, cursor: readOnly ? "default" : "pointer" }}>
                          {cfg.l}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
            {hasAbsent && (
              <div className="flex items-start gap-3 rounded-xl px-4 py-3 mt-3" style={{ background: "#FEF2F2", border: "1.5px solid #FECACA" }}>
                <AlertTriangle size={15} style={{ color: "#EF4444", flexShrink: 0, marginTop: 1 }} />
                <span style={{ color: "#7F1D1D", fontSize: "0.8125rem" }}>
                  Une ou plusieurs parties sont absentes — impossible de clôturer la passation tant que tous les participants ne sont pas présents ou représentés.
                </span>
              </div>
            )}
          </div>

          {/* Étapes de réalisation */}
          <div className="rounded-xl p-5" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
            <div className="flex items-center justify-between mb-4">
              <h3 style={{ color: "#2c3e50", fontWeight: 600 }}>Déroulement de la passation</h3>
              <div className="flex items-center gap-2">
                <div className="rounded-full overflow-hidden" style={{ width: 100, height: 6, background: "#f5f5f5" }}>
                  <div className="h-full rounded-full" style={{ width: `${progress}%`, background: progress === 100 ? "#27ae60" : "#e67e22" }} />
                </div>
                <span style={{ color: "#888", fontSize: "0.8125rem", fontWeight: 500 }}>{progress}%</span>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              {steps.map((s, i) => (
                <label key={s.id} className="flex items-start gap-3 rounded-lg px-4 py-3 cursor-pointer"
                  style={{ background: s.done ? "#f0fdf4" : "#FAFBFC", border: `1.5px solid ${s.done ? "#c7f0d8" : "#f5f5f5"}` }}>
                  <button disabled={readOnly} onClick={() => setSteps(p => p.map(st => st.id === s.id ? { ...st, done: !st.done } : st))}
                    style={{ background: "none", border: "none", padding: 0, cursor: readOnly ? "default" : "pointer", display: "flex", marginTop: 1 }}>
                    {s.done ? <CheckCircle2 size={17} style={{ color: "#27ae60" }} /> : <Circle size={17} style={{ color: "#ccc" }} />}
                  </button>
                  <span style={{ color: "#2c3e50", fontSize: "0.875rem", fontWeight: 500, textDecoration: s.done ? "line-through" : "none", opacity: s.done ? 0.7 : 1 }}>
                    {i + 1}. {s.label}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Import documents / photos */}
          <div className="rounded-xl p-5" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
            <div className="flex items-center justify-between mb-4">
              <h3 style={{ color: "#2c3e50", fontWeight: 600 }}>Importer document ou photo de passation</h3>
              {!readOnly && (
                <label className="flex items-center gap-2 rounded-lg px-3 py-1.5 cursor-pointer"
                  style={{ background: "#e67e22", color: "white", border: "none", fontSize: "0.8125rem", fontWeight: 500 }}>
                  <Upload size={14} /> Importer
                  <input type="file" className="hidden" onChange={handleImport} />
                </label>
              )}
            </div>
            {attachments.length === 0 ? (
              <div className="rounded-lg p-4 text-center" style={{ background: "#fcfcfc", border: "2px dashed #f5f5f5" }}>
                <Upload size={24} style={{ color: "#999", margin: "0 auto 8px", display: "block" }} />
                <p style={{ color: "#666", fontSize: "0.875rem", fontWeight: 500 }}>Aucun document importé pour le moment.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {attachments.map(a => (
                  <div key={a.id} className="rounded-xl overflow-hidden" style={{ border: "1px solid #e2e8f0" }}>
                    {a.isPhoto ? (
                      <img src={a.dataUrl} alt={a.fileName} style={{ width: "100%", height: 90, objectFit: "cover" }} />
                    ) : (
                      <div className="flex items-center justify-center" style={{ width: "100%", height: 90, background: "#fff5f0" }}>
                        <FileText size={26} style={{ color: "#e67e22" }} />
                      </div>
                    )}
                    <div style={{ color: "#2c3e50", fontSize: "0.6875rem", fontWeight: 500, padding: "6px 8px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {a.fileName}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Notes */}
          <div className="rounded-xl p-5" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
            <h3 style={{ color: "#2c3e50", fontWeight: 600, marginBottom: 10 }}>Notes libres</h3>
            <textarea value={notes} disabled={readOnly} onChange={e => setNotes(e.target.value)} placeholder="Observations recueillies pendant la réalisation de la passation…" rows={4}
              className="w-full rounded-lg outline-none resize-none"
              style={{ padding: "9px 12px", border: "1.5px solid #f5f5f5", fontSize: "0.875rem", color: "#2c3e50", background: "#fcfcfc", lineHeight: 1.6 }} />
          </div>
        </div>

        {/* Right summary */}
        <div style={{ width: 220, flexShrink: 0 }}>
          <div className="rounded-xl p-4 sticky top-0" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
            <h4 style={{ color: "#2c3e50", fontWeight: 600, marginBottom: 10 }}>Synthèse</h4>
            <div className="flex flex-col gap-3">
              {[
                { label: "Présents", value: `${participants.filter(p => p.status === "present").length}/${participants.length}` },
                { label: "Étapes validées", value: `${doneCount}/${steps.length}` },
                { label: "Documents importés", value: String(attachments.length) },
              ].map(item => (
                <div key={item.label} className="flex items-center justify-between">
                  <span style={{ color: "#888", fontSize: "0.8125rem" }}>{item.label}</span>
                  <span style={{ color: "#2c3e50", fontSize: "0.875rem", fontWeight: 600 }}>{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Action bar */}
      <div className="flex items-center justify-between rounded-xl px-5 py-3.5 mt-5 sticky bottom-0"
        style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 -4px 16px rgba(0,0,0,0.06)" }}>
        {!readOnly ? (
          <>
            <Button variant="secondary" onClick={persist} icon={<Save size={15} />}>
              Enregistrer
            </Button>
            <div className="flex flex-col items-end gap-1">
              {hasAbsent && <span style={{ color: "#B91C1C", fontSize: "0.75rem" }}>Toutes les parties doivent être présentes ou représentées.</span>}
              <Button variant="success" onClick={handleClose} disabled={hasAbsent} iconTrailing={<ArrowRight size={15} />}>
                Clôturer et rédiger le PV
              </Button>
            </div>
          </>
        ) : (
          <Button onClick={() => navigate("passation-pv")} iconTrailing={<ArrowRight size={15} />} style={{ marginLeft: "auto" }}>
            Aller au procès-verbal
          </Button>
        )}
      </div>
    </div>
  );
}
