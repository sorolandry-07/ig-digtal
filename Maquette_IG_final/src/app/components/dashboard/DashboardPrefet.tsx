import { useEffect, useState } from "react";
import type { ChangeEvent } from "react";
import {
  Landmark,
  Building2,
  MapPin,
  Calendar,
  Users,
  Bell,
  UploadCloud,
  FileCheck,
  FileText,
  Download,
  Send,
  Trash2,
  Clock,
  RefreshCw,
} from "lucide-react";
import type { NavigateFn } from "../../App";
import { useApp } from "../../context/AppContext";
import { StandaloneHeader } from "../common/StandaloneHeader";
import { AmbientBackground } from "../common/AmbientBackground";
import { Button } from "../common/Button";
import { Toast, type ToastState } from "../common/Toast";

interface DashboardPrefetProps {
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

function formatDate(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" });
}

export function DashboardPrefet({ navigate }: DashboardPrefetProps) {
  const { prefetNotifications, savePrefetAvis, sendPrefetAvis, refreshPrefetNotifications } = useApp();
  const [uploadingRef, setUploadingRef] = useState<string | null>(null);
  const [sendingRef, setSendingRef] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  // Le chargement initial (au login) ne se répète pas tout seul : si une mission est notifiée
  // pendant que ce dashboard reste ouvert, on ne le verrait jamais sans ce rechargement à l'entrée
  // sur l'écran.
  useEffect(() => {
    refreshPrefetNotifications().catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshPrefetNotifications();
    } finally {
      setRefreshing(false);
    }
  };

  const handleAvisSelected = async (missionRef: string, e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploadingRef(missionRef);
    try {
      const dataUrl = await readFileAsDataUrl(file);
      await savePrefetAvis(missionRef, file.name, dataUrl);
    } catch {
      setToast({ message: "Échec du dépôt du fichier — veuillez réessayer.", variant: "error" });
    } finally {
      setUploadingRef(null);
    }
  };

  const handleSendAvis = async (missionRef: string) => {
    setSendingRef(missionRef);
    try {
      await sendPrefetAvis(missionRef);
      setToast({ message: "Avis envoyé avec succès à l'Inspecteur Général et aux inspecteurs de la mission." });
    } catch {
      setToast({ message: "Échec de l'envoi de l'avis — veuillez réessayer.", variant: "error" });
    } finally {
      setSendingRef(null);
    }
  };

  const sorted = [...prefetNotifications].sort((a, b) => {
    if (!a.notifiedAt) return 1;
    if (!b.notifiedAt) return -1;
    return new Date(b.notifiedAt).getTime() - new Date(a.notifiedAt).getTime();
  });

  return (
    <div className="min-h-screen flex flex-col relative" style={{ background: "#faf9f7" }}>
      <AmbientBackground />
      <div className="relative" style={{ zIndex: 1 }}>
        <StandaloneHeader
          navigate={navigate}
          subtitle="Espace Préfecture"
          actions={
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors hover:bg-slate-100"
              style={{ color: "#475569", border: "none", background: "transparent", cursor: refreshing ? "not-allowed" : "pointer" }}
            >
              <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
              Rafraîchir
            </button>
          }
        />
      </div>

      <main className="flex-1 p-6 relative" style={{ maxWidth: 820, margin: "0 auto", width: "100%", zIndex: 1 }}>
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            <div
              className="flex items-center justify-center rounded-full flex-shrink-0"
              style={{ width: 44, height: 44, background: "#fff5f0" }}
            >
              <Landmark size={22} color="#e67e22" />
            </div>
            <div>
              <h1 style={{ fontSize: "1.375rem", fontWeight: 700, color: "#2c3e50" }}>
                Missions d'inspection notifiées
              </h1>
              <p style={{ color: "#64748b", fontSize: "0.875rem" }}>
                Information passive des missions conduites au sein de votre circonscription. Vous pouvez, si vous
                le souhaitez, déposer un avis.
              </p>
            </div>
          </div>
        </div>

        {sorted.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center py-16 rounded-2xl"
            style={{ background: "white", border: "1px solid #eef0f2", boxShadow: "0 1px 3px rgba(15,23,42,0.04)" }}
          >
            <Bell size={32} style={{ color: "#cbd5e1", marginBottom: 12 }} />
            <p style={{ color: "#94a3b8", fontSize: "0.9375rem" }}>Aucune mission notifiée pour le moment.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {sorted.map((n) => {
              const avisEnvoye = !!n.avisSentAt;
              return (
                <div
                  key={n.missionRef}
                  className="rounded-2xl p-5"
                  style={{ background: "white", border: "1px solid #eef0f2", boxShadow: "0 1px 3px rgba(15,23,42,0.04)" }}
                >
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="flex items-start gap-3">
                      <div
                        className="flex items-center justify-center rounded-xl flex-shrink-0"
                        style={{ width: 40, height: 40, background: "#F0F4FF" }}
                      >
                        <Building2 size={18} style={{ color: "#3b5bdb" }} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span style={{ color: "#2c3e50", fontWeight: 700, fontSize: "0.9375rem" }}>
                            {n.intitule || `Mission ${n.type || "d'inspection"}`}
                          </span>
                          {n.priorite === "Haute" && (
                            <span className="flex items-center gap-1" style={{ color: "#b8493c", fontSize: "0.6875rem", fontWeight: 700, letterSpacing: "0.02em" }}>
                              <span className="rounded-full" style={{ width: 5, height: 5, background: "#b8493c" }} />
                              PRIORITÉ HAUTE
                            </span>
                          )}
                        </div>
                        <div style={{ color: "#64748b", fontSize: "0.8125rem", marginTop: 1 }}>
                          {n.structure || "Structure non renseignée"}
                        </div>
                        <div style={{ color: "#94a3b8", fontSize: "0.75rem", marginTop: 2 }}>
                          Réf. {n.missionRef}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5" style={{ color: "#94a3b8", fontSize: "0.75rem" }}>
                      <Clock size={12} />
                      Notifié le {formatDate(n.notifiedAt)}
                    </div>
                  </div>

                  {/* Fiche synthétique — grille discrète plutôt qu'une rangée de badges */}
                  <div
                    className="grid mt-4 pt-4"
                    style={{ gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: "12px 20px", borderTop: "1px solid #f3f0ec" }}
                  >
                    {n.type && (
                      <div>
                        <div style={{ color: "#aeb2b8", fontSize: "0.6875rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.03em" }}>Type</div>
                        <div style={{ color: "#3d4148", fontSize: "0.8125rem", marginTop: 2 }}>{n.type}</div>
                      </div>
                    )}
                    {n.origine && (
                      <div>
                        <div style={{ color: "#aeb2b8", fontSize: "0.6875rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.03em" }}>Origine</div>
                        <div style={{ color: "#3d4148", fontSize: "0.8125rem", marginTop: 2 }}>{n.origine}</div>
                      </div>
                    )}
                    {n.caractere && (
                      <div>
                        <div style={{ color: "#aeb2b8", fontSize: "0.6875rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.03em" }}>Caractère</div>
                        <div style={{ color: "#3d4148", fontSize: "0.8125rem", marginTop: 2 }}>{n.caractere}</div>
                      </div>
                    )}
                    {(n.dateDebut || n.dateFin) && (
                      <div>
                        <div style={{ color: "#aeb2b8", fontSize: "0.6875rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.03em" }}>Période</div>
                        <div style={{ color: "#3d4148", fontSize: "0.8125rem", marginTop: 2 }}>
                          {n.dateDebut ? formatDate(n.dateDebut) : "—"}{n.dateFin ? ` → ${formatDate(n.dateFin)}` : ""}
                        </div>
                      </div>
                    )}
                    <div>
                      <div style={{ color: "#aeb2b8", fontSize: "0.6875rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.03em" }}>Visite</div>
                      <div style={{ color: "#3d4148", fontSize: "0.8125rem", marginTop: 2 }}>
                        {n.visitDate ? formatDate(n.visitDate) : "Date à définir"}
                      </div>
                    </div>
                    {n.visitAddress && (
                      <div>
                        <div style={{ color: "#aeb2b8", fontSize: "0.6875rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.03em" }}>Lieu</div>
                        <div className="flex items-center gap-1" style={{ color: "#3d4148", fontSize: "0.8125rem", marginTop: 2 }}>
                          <MapPin size={11} style={{ color: "#c1c6cc", flexShrink: 0 }} />
                          {n.visitAddress}
                        </div>
                      </div>
                    )}
                    {n.team && (
                      <div>
                        <div style={{ color: "#aeb2b8", fontSize: "0.6875rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.03em" }}>Équipe</div>
                        <div className="flex items-center gap-1" style={{ color: "#3d4148", fontSize: "0.8125rem", marginTop: 2 }}>
                          <Users size={11} style={{ color: "#c1c6cc", flexShrink: 0 }} />
                          {n.team}
                        </div>
                      </div>
                    )}
                  </div>

                  {n.objectifs && (
                    <p className="mt-3 pl-3" style={{ color: "#5a6169", fontSize: "0.8125rem", lineHeight: 1.6, borderLeft: "2px solid #e5e8eb" }}>
                      {n.objectifs}
                    </p>
                  )}

                  <div className="mt-4 pt-4" style={{ borderTop: "1px solid #f0f0f0" }}>
                    {avisEnvoye ? (
                      <div className="flex items-center justify-between gap-3 flex-wrap">
                        <div className="flex items-center gap-2.5">
                          <div
                            className="flex items-center justify-center rounded-full flex-shrink-0"
                            style={{ width: 24, height: 24, background: "#1f7a4d" }}
                          >
                            <FileCheck size={13} color="white" />
                          </div>
                          <div>
                            <div style={{ color: "#33443d", fontSize: "0.8125rem", fontWeight: 600 }}>
                              Avis transmis — {n.avisFileName}
                            </div>
                            <div style={{ color: "#9aa1a9", fontSize: "0.75rem" }}>
                              Envoyé à l'Inspecteur Général et aux inspecteurs de la mission le {formatDate(n.avisSentAt)}
                            </div>
                          </div>
                        </div>
                        {n.avisFileDataUrl && (
                          <a
                            href={n.avisFileDataUrl}
                            download={n.avisFileName || "avis"}
                            className="flex items-center gap-1.5 rounded-lg px-3 py-1.5"
                            style={{ background: "#f8fafc", border: "1px solid #cbd5e1", color: "#475569", fontSize: "0.75rem", fontWeight: 600, textDecoration: "none" }}
                          >
                            <Download size={13} />
                            Télécharger
                          </a>
                        )}
                      </div>
                    ) : n.avisFileName ? (
                      <div className="flex flex-col gap-3">
                        <div className="flex items-center gap-3 rounded-xl px-4 py-3" style={{ border: "1px solid #27ae60", background: "#f0fdf4" }}>
                          <FileText size={16} style={{ color: "#27ae60", flexShrink: 0 }} />
                          <span style={{ color: "#27ae60", fontSize: "0.8125rem", fontWeight: 500, flex: 1 }}>{n.avisFileName}</span>
                          <label
                            className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 cursor-pointer flex-shrink-0"
                            style={{ background: "white", border: "1px solid #cbd5e1", color: "#475569", fontSize: "0.75rem", fontWeight: 600 }}
                          >
                            <Trash2 size={12} /> Remplacer
                            <input
                              type="file"
                              className="hidden"
                              disabled={uploadingRef === n.missionRef}
                              onChange={(e) => handleAvisSelected(n.missionRef, e)}
                            />
                          </label>
                        </div>
                        <Button
                          onClick={() => handleSendAvis(n.missionRef)}
                          disabled={sendingRef === n.missionRef}
                          icon={<Send size={15} />}
                          fullWidth
                        >
                          {sendingRef === n.missionRef ? "Envoi en cours…" : "Envoyer à l'Inspecteur Général et aux inspecteurs"}
                        </Button>
                      </div>
                    ) : (
                      <label
                        className="flex items-center justify-center gap-2 rounded-xl px-4 py-3 cursor-pointer w-full"
                        style={{
                          background: "#f8fafc",
                          border: "1.5px dashed #cbd5e1",
                          color: "#475569",
                          fontSize: "0.8125rem",
                          fontWeight: 600,
                          opacity: uploadingRef === n.missionRef ? 0.6 : 1,
                        }}
                      >
                        <UploadCloud size={15} />
                        {uploadingRef === n.missionRef ? "Dépôt en cours…" : "Déposer un avis (facultatif)"}
                        <input
                          type="file"
                          className="hidden"
                          disabled={uploadingRef === n.missionRef}
                          onChange={(e) => handleAvisSelected(n.missionRef, e)}
                        />
                      </label>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
    </div>
  );
}
