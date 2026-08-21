import { useState } from "react";
import type { ChangeEvent } from "react";
import {
  Send,
  UploadCloud,
  FileText,
  Building2,
  Trash2,
  Download,
  Clock,
} from "lucide-react";
import type { NavigateFn } from "../../App";
import { useApp } from "../../context/AppContext";
import { StandaloneHeader } from "../common/StandaloneHeader";
import { AmbientBackground } from "../common/AmbientBackground";
import { StageTracker } from "../common/StatusTimeline";
import { Button } from "../common/Button";
import { Toast, type ToastState } from "../common/Toast";

const PASSATION_STAGES = ["En cours", "Traitée", "Programmée", "Réalisée", "Archivée"];

interface DashboardDirCabProps {
  navigate: NavigateFn;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function DashboardDirCab({ navigate }: DashboardDirCabProps) {
  const { passations, addPassation, addNotification, passationPVs } = useApp();

  const [sortant, setSortant] = useState("");
  const [entrant, setEntrant] = useState("");
  const [saisineFile, setSaisineFile] = useState<{ fileName: string; dataUrl: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const handleSaisineFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const dataUrl = await readFileAsDataUrl(file);
    setSaisineFile({ fileName: file.name, dataUrl });
  };

  const canSubmit = sortant.trim() && entrant.trim() && !submitting;

  const handleSubmitSaisine = async () => {
    if (!canSubmit) return;
    setSubmitting(true);
    try {
      const created = await addPassation({
        sortant,
        entrant,
        saisineFileName: saisineFile?.fileName ?? null,
        saisineFileDataUrl: saisineFile?.dataUrl ?? null,
      });
      addNotification({
        role: "ig",
        message: `Nouvelle saisine de passation de service — ${created.sortant} → ${created.entrant}`,
        passationRef: created.ref,
      });
      setSortant("");
      setEntrant("");
      setSaisineFile(null);
      setToast({ message: `Saisine ${created.ref} envoyée avec succès à l'Inspecteur Général.` });
    } catch {
      setToast({ message: "Échec de l'envoi de la saisine — veuillez réessayer.", variant: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col relative" style={{ background: "#faf9f7" }}>
      <AmbientBackground />
      <div className="relative" style={{ zIndex: 1 }}>
        <StandaloneHeader navigate={navigate} subtitle="Espace Directeur de Cabinet" />
      </div>

      <main className="flex-1 p-6 relative" style={{ maxWidth: 860, margin: "0 auto", width: "100%", zIndex: 1 }}>
        {/* Compact page header */}
        <div className="flex items-center gap-3.5 mb-5 px-1">
          <div
            className="flex items-center justify-center rounded-2xl flex-shrink-0"
            style={{ width: 50, height: 50, background: "linear-gradient(135deg, #e67e22 0%, #d35400 100%)", boxShadow: "0 6px 16px rgba(230, 126, 34,0.3)" }}
          >
            <Building2 size={24} color="white" />
          </div>
          <div>
            <div style={{ color: "#b3aca2", fontSize: "0.6875rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.07em" }}>
              Passation de service
            </div>
            <h1 style={{ fontSize: "1.375rem", fontWeight: 700, color: "#2c3e50", lineHeight: 1.2 }}>
              Saisir l'Inspecteur Général
            </h1>
          </div>
        </div>

        {/* Nouvelle saisine */}
        <div className="bg-white rounded-2xl p-8 mb-6" style={{ border: "1px solid #eef0f2", boxShadow: "0 1px 3px rgba(15,23,42,0.04)" }}>
          <p style={{ color: "#7c8591", fontSize: "0.875rem", marginBottom: 20 }}>
            Déposez la saisine du Cabinet pour déclencher une passation de service.
          </p>

          <div className="flex flex-col gap-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label style={{ display: "block", color: "#555", fontSize: "0.8125rem", fontWeight: 500, marginBottom: 6 }}>
                  Responsable sortant
                </label>
                <input
                  value={sortant}
                  onChange={(e) => setSortant(e.target.value)}
                  placeholder="Ex : Dir. Konaté A."
                  className="w-full rounded-lg outline-none"
                  style={{ padding: "10px 12px", border: "1.5px solid #e2e8f0", fontSize: "0.875rem", color: "#2c3e50", background: "white" }}
                />
              </div>
              <div>
                <label style={{ display: "block", color: "#555", fontSize: "0.8125rem", fontWeight: 500, marginBottom: 6 }}>
                  Responsable entrant
                </label>
                <input
                  value={entrant}
                  onChange={(e) => setEntrant(e.target.value)}
                  placeholder="Ex : Dir. Koffi B."
                  className="w-full rounded-lg outline-none"
                  style={{ padding: "10px 12px", border: "1.5px solid #e2e8f0", fontSize: "0.875rem", color: "#2c3e50", background: "white" }}
                />
              </div>
            </div>

            <div>
              <label style={{ display: "block", color: "#555", fontSize: "0.8125rem", fontWeight: 500, marginBottom: 6 }}>
                Document de saisine
              </label>
              {saisineFile ? (
                <div className="flex items-center gap-3 rounded-xl px-4 py-3" style={{ border: "1px solid #27ae60", background: "#f0fdf4" }}>
                  <FileText size={16} style={{ color: "#27ae60" }} />
                  <span style={{ color: "#27ae60", fontSize: "0.8125rem", fontWeight: 500, flex: 1 }}>{saisineFile.fileName}</span>
                  <button onClick={() => setSaisineFile(null)} style={{ background: "none", border: "none", cursor: "pointer", display: "flex" }}>
                    <Trash2 size={14} style={{ color: "#EF4444" }} />
                  </button>
                </div>
              ) : (
                <label className="flex items-center justify-center gap-2 rounded-xl px-4 py-3 cursor-pointer" style={{ background: "#f8fafc", border: "1.5px dashed #cbd5e1", color: "#475569", fontSize: "0.875rem", fontWeight: 600 }}>
                  <UploadCloud size={16} />
                  Joindre la saisine
                  <input type="file" className="hidden" onChange={handleSaisineFile} />
                </label>
              )}
            </div>

            <Button size="lg" fullWidth onClick={handleSubmitSaisine} disabled={!canSubmit} icon={<Send size={20} />}>
              {submitting ? "Envoi en cours…" : "Envoyer à l'Inspecteur Général"}
            </Button>
          </div>
        </div>

        {/* Mes saisines */}
        {passations.length > 0 && (
          <div className="flex flex-col gap-4">
            <h2 style={{ fontSize: "1.0625rem", fontWeight: 700, color: "#2c3e50" }}>Mes saisines</h2>
            {passations.map((p) => (
              <PassationCard
                key={p.ref}
                passation={p}
                pv={passationPVs.find((r) => r.passationRef === p.ref)}
              />
            ))}
          </div>
        )}
      </main>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
    </div>
  );
}

function PassationCard({
  passation,
  pv,
}: {
  passation: { ref: string; sortant: string; entrant: string; status: string };
  pv?: { status: string; finalFileName: string | null; finalFileDataUrl: string | null; transmittedAt: string | null };
}) {
  const stageIndex = Math.max(0, PASSATION_STAGES.indexOf(passation.status));

  return (
    <div className="rounded-2xl p-5" style={{ background: "white", border: "1px solid #eef0f2", boxShadow: "0 1px 3px rgba(15,23,42,0.04)" }}>
      <div className="flex items-center justify-between gap-6 mb-1">
        <div>
          <div style={{ color: "#2c3e50", fontSize: "0.9375rem", fontWeight: 700 }}>{passation.ref}</div>
          <div style={{ color: "#94a3b8", fontSize: "0.8125rem", marginTop: 1 }}>
            Sortant {passation.sortant} · Entrant {passation.entrant}
          </div>
        </div>
        <div style={{ width: 150, flexShrink: 0 }}>
          <StageTracker stages={PASSATION_STAGES} currentIndex={stageIndex} />
        </div>
      </div>

      {passation.status === "Archivée" && pv?.finalFileName && (
        <div className="flex items-center gap-3 pt-3 mt-3" style={{ borderTop: "1px solid #f3f0ec" }}>
          <div
            className="flex items-center justify-center rounded-full flex-shrink-0"
            style={{ width: 24, height: 24, background: "#1f7a4d" }}
          >
            <FileText size={13} color="white" />
          </div>
          <div className="flex-1 min-w-0">
            <div style={{ color: "#33443d", fontSize: "0.8125rem", fontWeight: 500 }}>{pv.finalFileName}</div>
            <div className="flex items-center gap-1.5" style={{ color: "#9aa1a9", fontSize: "0.75rem" }}>
              <Clock size={11} />
              Procès-verbal final reçu
            </div>
          </div>
          {pv.finalFileDataUrl && (
            <a
              href={pv.finalFileDataUrl}
              download={pv.finalFileName}
              className="flex items-center gap-1.5 rounded-lg px-3 py-1.5"
              style={{ background: "#f8fafc", color: "#475569", border: "1px solid #eef0f2", fontSize: "0.75rem", fontWeight: 600, textDecoration: "none" }}
            >
              <Download size={13} /> Télécharger
            </a>
          )}
        </div>
      )}
    </div>
  );
}
