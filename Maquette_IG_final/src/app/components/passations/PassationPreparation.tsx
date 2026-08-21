import { useEffect, useState } from "react";
import type { ChangeEvent } from "react";
import { FileText, ArrowRight, ArrowLeft, Lock, UploadCloud, Trash2, Save } from "lucide-react";
import { WizardProgress, PASSATION_STEPS } from "../common/WizardProgress";
import { Button } from "../common/Button";
import type { NavigateFn } from "../../App";
import { useApp, type PassationPreparationDoc } from "../../context/AppContext";

interface PassationPreparationProps { navigate: NavigateFn; }

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function PassationPreparation({ navigate }: PassationPreparationProps) {
  const { currentPassation, passationPreparations, submitPassationPreparation, user } = useApp();
  const passation = currentPassation;
  const isIG = (user?.role ?? "ig") === "ig";
  const preparation = passation ? passationPreparations.find(r => r.passationRef === passation.ref) : undefined;

  const [files, setFiles] = useState<PassationPreparationDoc[]>(preparation?.files ?? []);

  useEffect(() => {
    if (!passation) return;
    const p = passationPreparations.find(r => r.passationRef === passation.ref);
    setFiles(p?.files ?? []);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [passation?.ref]);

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
        <WizardProgress currentStep={1} steps={PASSATION_STEPS} />
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl p-10" style={{ background: "white", border: "1px solid #f5f5f5" }}>
          <Lock size={28} style={{ color: "#999" }} />
          <p style={{ color: "#666", fontSize: "0.9375rem", fontWeight: 600 }}>Étape réservée à l'Inspecteur Général</p>
        </div>
      </div>
    );
  }

  const handleAddFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const dataUrl = await readFileAsDataUrl(file);
    setFiles(prev => [...prev, { id: `${Date.now()}`, fileName: file.name, dataUrl }]);
  };

  const removeFile = (id: string) => setFiles(prev => prev.filter(f => f.id !== id));

  const persist = () => submitPassationPreparation(passation.ref, files);

  const handleContinue = () => {
    if (files.length === 0) return;
    persist();
    navigate("passation-programmation");
  };

  return (
    <div className="flex flex-col">
      <WizardProgress currentStep={1} steps={PASSATION_STEPS} />

      <div className="rounded-xl p-5" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
        <h3 style={{ color: "#2c3e50", fontWeight: 600, marginBottom: 4 }}>Préparation des documents de passation</h3>
        <p style={{ color: "#888", fontSize: "0.8125rem", marginBottom: 16 }}>
          Téléversez les documents nécessaires à la passation (Réf. {passation.ref}).
        </p>

        <div className="flex flex-col gap-2 mb-4">
          {files.length === 0 ? (
            <div className="rounded-lg p-6 text-center" style={{ background: "#fcfcfc", border: "2px dashed #f5f5f5" }}>
              <UploadCloud size={24} style={{ color: "#999", margin: "0 auto 8px", display: "block" }} />
              <p style={{ color: "#666", fontSize: "0.875rem" }}>Aucun document téléversé pour le moment.</p>
            </div>
          ) : (
            files.map(f => (
              <div key={f.id} className="flex items-center gap-3 rounded-lg px-4 py-3" style={{ background: "#FAFBFC", border: "1px solid #f5f5f5" }}>
                <FileText size={16} style={{ color: "#e67e22", flexShrink: 0 }} />
                <span style={{ color: "#2c3e50", fontSize: "0.875rem", fontWeight: 500, flex: 1 }}>{f.fileName}</span>
                <button onClick={() => removeFile(f.id)} style={{ background: "none", border: "none", cursor: "pointer", display: "flex" }}>
                  <Trash2 size={14} style={{ color: "#EF4444" }} />
                </button>
              </div>
            ))
          )}
        </div>

        <label className="flex items-center gap-2 rounded-lg px-4 py-2 cursor-pointer w-fit"
          style={{ background: "#e67e22", color: "white", border: "none", fontSize: "0.875rem", fontWeight: 600 }}>
          <UploadCloud size={15} /> Ajouter un document
          <input type="file" className="hidden" onChange={handleAddFile} />
        </label>
      </div>

      {/* Action bar */}
      <div className="flex items-center justify-between rounded-xl px-5 py-3.5 mt-5 sticky bottom-0"
        style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 -4px 16px rgba(0,0,0,0.06)" }}>
        <Button variant="ghost" onClick={() => navigate("passation-saisine")} icon={<ArrowLeft size={15} />}>
          Retour
        </Button>
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={persist} icon={<Save size={15} />}>
            Enregistrer
          </Button>
          <Button onClick={handleContinue} disabled={files.length === 0} iconTrailing={<ArrowRight size={15} />}>
            Programmer la passation
          </Button>
        </div>
      </div>
    </div>
  );
}
