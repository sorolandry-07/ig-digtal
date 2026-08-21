import { useState } from "react";
import { Mail, Paperclip, CheckCircle2, ChevronRight, ArrowRight, X, Phone, Users, Lock } from "lucide-react";
import { WizardProgress, ORG_STEPS } from "../common/WizardProgress";
import type { NavigateFn } from "../../App";
import { useApp } from "../../context/AppContext";

interface OrgReceptionProps { navigate: NavigateFn; }

const SERVICE_NAME = "Service du Dialogue Social";

export function OrgReception({ navigate }: OrgReceptionProps) {
  const { currentDemand, demands, attributeDemand, user } = useApp();
  const [comment, setComment] = useState("");

  const demand = currentDemand;
  const isIG = (user?.role ?? "ig") === "ig";

  if (!demand) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl p-10" style={{ background: "white", border: "1px solid #f5f5f5" }}>
        <p style={{ color: "#999", fontSize: "0.875rem" }}>Aucune demande syndicale pour le moment.</p>
      </div>
    );
  }

  if (!isIG) {
    return (
      <div className="flex flex-col">
        <WizardProgress currentStep={0} steps={ORG_STEPS} />
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl p-10" style={{ background: "white", border: "1px solid #f5f5f5" }}>
          <Lock size={28} style={{ color: "#999" }} />
          <p style={{ color: "#666", fontSize: "0.9375rem", fontWeight: 600 }}>Étape réservée à l'Inspecteur Général</p>
          <p style={{ color: "#999", fontSize: "0.8125rem", textAlign: "center", maxWidth: 380 }}>
            La réception et l'attribution des demandes syndicales sont conduites exclusivement par l'IG.
          </p>
        </div>
      </div>
    );
  }

  const isAttributed = demand.status !== "Reçue";

  const handleAttribute = () => {
    attributeDemand(demand.ref, { service: SERVICE_NAME, comment });
  };

  return (
    <div className="flex flex-col">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 mb-4">
        <button onClick={() => navigate("orgs-syndicales")} style={{ background: "none", border: "none", color: "#e67e22", fontSize: "0.8125rem", cursor: "pointer", padding: 0 }}>Organisations Syndicales</button>
        <ChevronRight size={14} style={{ color: "#999" }} />
        <span style={{ color: "#888", fontSize: "0.8125rem" }}>Demande {demand.ref}</span>
        <ChevronRight size={14} style={{ color: "#999" }} />
        <span style={{ color: "#2c3e50", fontSize: "0.8125rem", fontWeight: 500 }}>Réception</span>
      </div>

      <WizardProgress currentStep={0} steps={ORG_STEPS} />

      <div className="flex gap-5">
        {/* Main content */}
        <div className="flex-1 flex flex-col gap-4">
          {/* Demand card */}
          <div className="rounded-xl p-5" style={{ background: "#F0F7FF", border: "1.5px solid #ffe4cc", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
            <div className="flex items-start gap-4">
              <div className="flex items-center justify-center rounded-xl flex-shrink-0" style={{ width: 44, height: 44, background: "#e67e22" }}>
                <Mail size={20} color="white" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span style={{ color: "#e67e22", fontSize: "0.9375rem", fontWeight: 700 }}>{demand.org}</span>
                </div>
                <div style={{ color: "#555", fontSize: "0.875rem", marginBottom: 8 }}>
                  <strong>Objet :</strong> {demand.objet}
                </div>
                <div className="flex items-center gap-4" style={{ fontSize: "0.8125rem", color: "#888" }}>
                  <span>Réf. <strong>{demand.ref}</strong></span>
                  <span>Reçue le <strong>{demand.date}</strong></span>
                </div>
                {demand.requestFileName && (
                  <div className="flex items-center gap-2 mt-3 rounded-lg px-3 py-2" style={{ background: "#fff5f0", width: "fit-content", border: "1px solid #ffe4cc" }}>
                    <Paperclip size={13} style={{ color: "#e67e22" }} />
                    <span style={{ color: "#e67e22", fontSize: "0.8125rem" }}>{demand.requestFileName}</span>
                    {demand.requestFileDataUrl && (
                      <a
                        href={demand.requestFileDataUrl}
                        download={demand.requestFileName}
                        style={{ background: "none", border: "none", color: "#e67e22", fontSize: "0.8125rem", cursor: "pointer", fontWeight: 500, textDecoration: "none" }}
                      >
                        Consulter
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Auto acknowledgment */}
          {demand.autoAck && (
            <div className="flex items-center gap-3 rounded-xl px-4 py-3" style={{ background: "#f0fdf4", border: "1.5px solid #c7f0d8" }}>
              <CheckCircle2 size={18} style={{ color: "#27ae60", flexShrink: 0 }} />
              <div>
                <span style={{ color: "#27ae60", fontSize: "0.875rem", fontWeight: 600 }}>Accusé de réception envoyé automatiquement</span>
                <div style={{ color: "#16A34A", fontSize: "0.75rem", marginTop: 2 }}>Objet : Accusé de réception demande {demand.ref}</div>
              </div>
            </div>
          )}

          {/* Attribution section */}
          <div className="rounded-xl p-5" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
            <h3 style={{ color: "#2c3e50", fontWeight: 600, marginBottom: 4 }}>Attribution au service Dialogue Social</h3>
            <p style={{ color: "#888", fontSize: "0.8125rem", marginBottom: 16 }}>Cette demande sera attribuée au service compétent pour traitement.</p>

            <div className="mb-4">
              <label style={{ display: "block", color: "#555", fontSize: "0.8125rem", fontWeight: 500, marginBottom: 5 }}>Service de traitement</label>
              <div className="flex items-center gap-2 rounded-lg px-3 py-2.5" style={{ border: "1.5px solid #f5f5f5", background: "#fcfcfc", width: "fit-content" }}>
                <span style={{ color: "#2c3e50", fontSize: "0.875rem", fontWeight: 500 }}>{SERVICE_NAME}</span>
              </div>
            </div>

            <div>
              <label style={{ display: "block", color: "#555", fontSize: "0.8125rem", fontWeight: 500, marginBottom: 5 }}>Commentaire interne</label>
              <textarea value={comment} onChange={e => setComment(e.target.value)} disabled={isAttributed} placeholder="Instructions ou observations pour le traitement de cette demande…" rows={3}
                className="w-full rounded-lg outline-none resize-none"
                style={{ padding: "9px 12px", border: "1.5px solid #f5f5f5", fontSize: "0.875rem", color: "#2c3e50", background: "#fcfcfc" }}
                onFocus={e => (e.target.style.borderColor = "#e67e22")} onBlur={e => (e.target.style.borderColor = "#f5f5f5")} />
            </div>

            {isAttributed ? (
              <div className="flex items-center gap-2 rounded-lg px-4 py-2.5 mt-3" style={{ background: "#f0fdf4", border: "1px solid #c7f0d8" }}>
                <CheckCircle2 size={15} style={{ color: "#27ae60" }} />
                <span style={{ color: "#27ae60", fontSize: "0.875rem", fontWeight: 500 }}>
                  Attribuée à {demand.service}
                </span>
              </div>
            ) : (
              <button onClick={handleAttribute} className="flex items-center gap-2 rounded-lg px-4 py-2 mt-3"
                style={{ background: "#e67e22", color: "white", border: "none", fontSize: "0.875rem", fontWeight: 600, cursor: "pointer" }}>
                <CheckCircle2 size={15} />
                Attribuer au service
              </button>
            )}
          </div>
        </div>

        {/* Right: syndicat card */}
        <div style={{ width: 260, flexShrink: 0 }}>
          <div className="rounded-xl p-4" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
            <h4 style={{ color: "#2c3e50", fontWeight: 600, marginBottom: 14 }}>Fiche syndicat</h4>
            <div className="flex items-center gap-3 mb-4">
              <div className="flex items-center justify-center rounded-full" style={{ width: 40, height: 40, background: "#2c3e50", color: "white", fontSize: "0.75rem", fontWeight: 700 }}>
                {demand.org.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <div style={{ color: "#2c3e50", fontSize: "0.875rem", fontWeight: 700 }}>{demand.org}</div>
              </div>
            </div>
            <div className="flex flex-col gap-3">
              {[
                { icon: Users, label: "Représentant", value: "À compléter" },
                { icon: Phone, label: "Contact", value: "À compléter" },
                { icon: Mail, label: "Email", value: "À compléter" },
              ].map(item => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="flex items-start gap-2">
                    <Icon size={13} style={{ color: "#999", marginTop: 2, flexShrink: 0 }} />
                    <div>
                      <div style={{ color: "#999", fontSize: "0.6875rem", fontWeight: 500, textTransform: "uppercase" }}>{item.label}</div>
                      <div style={{ color: "#2c3e50", fontSize: "0.8125rem", fontWeight: 500 }}>{item.value}</div>
                    </div>
                  </div>
                );
              })}
              <div className="rounded-xl p-3 text-center mt-1" style={{ background: "#F0F7FF", border: "1px solid #C7D8FF" }}>
                <div style={{ color: "#e67e22", fontSize: "1.5rem", fontWeight: 700, lineHeight: 1 }}>
                  {demands.filter(d => d.org === demand.org).length}
                </div>
                <div style={{ color: "#3B5A9A", fontSize: "0.75rem", marginTop: 2 }}>demande(s) au total</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Action bar */}
      <div className="flex items-center justify-between rounded-xl px-5 py-3.5 mt-5 sticky bottom-0"
        style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 -4px 16px rgba(0,0,0,0.06)" }}>
        <button onClick={() => navigate("orgs-syndicales")} className="flex items-center gap-2 rounded-lg px-4 py-2"
          style={{ background: "none", border: "1.5px solid #f5f5f5", color: "#888", fontSize: "0.875rem", cursor: "pointer" }}>
          <X size={15} /> Annuler
        </button>
        <div className="flex items-center gap-2">
          <button onClick={() => isAttributed && navigate("org-designation")} disabled={!isAttributed} className="flex items-center gap-2 rounded-lg px-5 py-2"
            style={{ background: isAttributed ? "#e67e22" : "#e2e8f0", border: "none", color: isAttributed ? "white" : "#94a3b8", fontSize: "0.875rem", fontWeight: 600, cursor: isAttributed ? "pointer" : "not-allowed", boxShadow: isAttributed ? "0 4px 12px rgba(26,86,219,0.25)" : "none" }}>
            Passer à la désignation <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
