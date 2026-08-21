import { useState } from "react";
import type { ChangeEvent } from "react";
import {
  Send,
  UploadCloud,
  FileText,
  CheckCircle2,
  Users,
  Clock,
} from "lucide-react";
import type { NavigateFn } from "../../App";
import { useApp } from "../../context/AppContext";
import { StandaloneHeader } from "../common/StandaloneHeader";
import { StageTracker } from "../common/StatusTimeline";
import { AmbientBackground } from "../common/AmbientBackground";
import { Button } from "../common/Button";
import { Toast, type ToastState } from "../common/Toast";

interface DashboardSyndicatProps {
  navigate: NavigateFn;
}

const DEMAND_STAGES = ["Reçue", "Attribuée", "Planifiée", "En cours", "Traitée"];

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function DashboardSyndicat({ navigate }: DashboardSyndicatProps) {
  const { demands, addDemand, addNotification } = useApp();
  const [org, setOrg] = useState("");
  const [objet, setObjet] = useState("");
  const [file, setFile] = useState<{ fileName: string; dataUrl: string } | null>(null);
  const [submittedOrg, setSubmittedOrg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const handleFileSelected = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    const dataUrl = await readFileAsDataUrl(f);
    setFile({ fileName: f.name, dataUrl });
  };

  const canSubmit = org.trim().length > 0 && objet.trim().length > 0 && !submitting;

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setSubmitting(true);
    const today = new Date().toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" });
    try {
      const created = await addDemand({
        org: org.trim(),
        date: today,
        objet: objet.trim(),
        requestFileName: file?.fileName ?? null,
        requestFileDataUrl: file?.dataUrl ?? null,
      });
      addNotification({
        role: "ig",
        message: `Nouvelle demande de ${created.org} — ${created.objet}`,
        demandRef: created.ref,
      });
      setSubmittedOrg(org.trim());
      setToast({ message: `Demande ${created.ref} envoyée avec succès à l'Inspecteur Général.` });
    } catch {
      setToast({ message: "Échec de l'envoi de la demande — veuillez réessayer.", variant: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setSubmittedOrg(null);
    setOrg("");
    setObjet("");
    setFile(null);
  };

  const myDemands = submittedOrg ? demands.filter((d) => d.org === submittedOrg) : [];

  return (
    <div className="min-h-screen flex flex-col relative" style={{ background: "#faf9f7" }}>
      <AmbientBackground />
      <div className="relative" style={{ zIndex: 1 }}>
        <StandaloneHeader navigate={navigate} subtitle="Espace Organisation Syndicale" />
      </div>

      <main className="flex-1 p-6 relative" style={{ maxWidth: 720, margin: "0 auto", width: "100%", zIndex: 1 }}>
        {/* Compact page header */}
        <div className="flex items-center gap-3.5 mb-5 px-1">
          <div
            className="flex items-center justify-center rounded-2xl flex-shrink-0"
            style={{ width: 50, height: 50, background: "linear-gradient(135deg, #e67e22 0%, #d35400 100%)", boxShadow: "0 6px 16px rgba(230, 126, 34,0.3)" }}
          >
            <Users size={24} color="white" />
          </div>
          <div>
            <div style={{ color: "#b3aca2", fontSize: "0.6875rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.07em" }}>
              Dialogue social
            </div>
            <h1 style={{ fontSize: "1.375rem", fontWeight: 700, color: "#2c3e50", lineHeight: 1.2 }}>
              Adresser une demande à l'Inspecteur Général
            </h1>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-8" style={{ border: "1px solid #eef0f2", boxShadow: "0 1px 3px rgba(15,23,42,0.04)" }}>
          {submittedOrg ? (
            <div className="flex flex-col items-center justify-center py-2">
              <div className="w-20 h-20 rounded-full flex items-center justify-center mb-6" style={{ background: "#f0fdf4" }}>
                <CheckCircle2 size={40} color="#27ae60" />
              </div>
              <h2 style={{ fontSize: "1.25rem", fontWeight: 600, color: "#2c3e50", marginBottom: "8px" }}>
                Demande transmise avec succès
              </h2>
              <p style={{ color: "#64748b", textAlign: "center", maxWidth: 420, marginBottom: 24 }}>
                Votre demande a été envoyée à l'Inspecteur Général, qui en a été notifié. Vous pouvez suivre son avancement ci-dessous.
              </p>
              <Button variant="secondary" onClick={resetForm} style={{ marginBottom: 32 }}>
                Déposer une nouvelle demande
              </Button>

              <div className="w-full">
                <h3 style={{ color: "#2c3e50", fontWeight: 600, fontSize: "0.9375rem", marginBottom: 10 }}>
                  Mes demandes — {submittedOrg}
                </h3>
                <div className="flex flex-col gap-2">
                  {myDemands.map((d) => {
                    const stageIndex = Math.max(0, DEMAND_STAGES.indexOf(d.status));
                    return (
                      <div
                        key={d.ref}
                        className="flex items-center justify-between gap-6 px-4 py-3.5 rounded-xl"
                        style={{ border: "1px solid #eef0f2", background: "#fdfcfb" }}
                      >
                        <div className="min-w-0">
                          <div style={{ color: "#2c3e50", fontSize: "0.8125rem", fontWeight: 650 }}>{d.ref}</div>
                          <div style={{ color: "#64748b", fontSize: "0.8125rem", marginTop: 1 }}>{d.objet}</div>
                          <div className="flex items-center gap-1.5 mt-1.5" style={{ color: "#b0b6bd", fontSize: "0.75rem" }}>
                            <Clock size={11} />
                            {d.date}
                          </div>
                        </div>
                        <div style={{ width: 150, flexShrink: 0 }}>
                          <StageTracker stages={DEMAND_STAGES} currentIndex={stageIndex} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-5">
              <p style={{ color: "#7c8591", fontSize: "0.875rem", marginTop: -8 }}>
                Déposez votre demande d'audience ou de dialogue social. Elle sera transmise et notifiée immédiatement à l'Inspecteur Général.
              </p>
              <div>
                <label style={{ display: "block", color: "#555", fontSize: "0.8125rem", fontWeight: 500, marginBottom: 6 }}>
                  Nom de l'organisation syndicale
                </label>
                <input
                  value={org}
                  onChange={(e) => setOrg(e.target.value)}
                  placeholder="Ex : SYNTHER-CI"
                  className="w-full rounded-lg outline-none"
                  style={{ padding: "10px 12px", border: "1.5px solid #e2e8f0", fontSize: "0.875rem", color: "#2c3e50", background: "white" }}
                />
              </div>

              <div>
                <label style={{ display: "block", color: "#555", fontSize: "0.8125rem", fontWeight: 500, marginBottom: 6 }}>
                  Objet de la demande
                </label>
                <textarea
                  value={objet}
                  onChange={(e) => setObjet(e.target.value)}
                  placeholder="Décrivez l'objet de votre demande d'audience…"
                  rows={4}
                  className="w-full rounded-lg outline-none resize-none"
                  style={{ padding: "10px 12px", border: "1.5px solid #e2e8f0", fontSize: "0.875rem", color: "#2c3e50", background: "white", lineHeight: 1.6 }}
                />
              </div>

              <div>
                <label style={{ display: "block", color: "#555", fontSize: "0.8125rem", fontWeight: 500, marginBottom: 6 }}>
                  Pièce jointe (optionnel)
                </label>
                {file ? (
                  <div className="flex items-center gap-3 rounded-xl px-4 py-3" style={{ border: "1px solid #27ae60", background: "#f0fdf4" }}>
                    <FileText size={16} style={{ color: "#27ae60" }} />
                    <span style={{ color: "#27ae60", fontSize: "0.8125rem", fontWeight: 500, flex: 1 }}>{file.fileName}</span>
                    <label
                      className="rounded-lg px-3 py-1.5"
                      style={{ background: "white", border: "1px solid #cbd5e1", color: "#475569", fontSize: "0.75rem", fontWeight: 600, cursor: "pointer" }}
                    >
                      Remplacer
                      <input type="file" className="hidden" onChange={handleFileSelected} />
                    </label>
                  </div>
                ) : (
                  <label
                    className="flex items-center justify-center gap-2 rounded-xl px-4 py-3 cursor-pointer"
                    style={{ background: "#f8fafc", border: "1.5px dashed #cbd5e1", color: "#475569", fontSize: "0.875rem", fontWeight: 600 }}
                  >
                    <UploadCloud size={16} />
                    Joindre le document de la demande
                    <input type="file" className="hidden" onChange={handleFileSelected} />
                  </label>
                )}
              </div>

              <Button size="lg" fullWidth onClick={handleSubmit} disabled={!canSubmit} icon={<Send size={20} />}>
                {submitting ? "Envoi en cours…" : "Soumettre à l'Inspecteur Général"}
              </Button>
            </div>
          )}
        </div>
      </main>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
    </div>
  );
}
