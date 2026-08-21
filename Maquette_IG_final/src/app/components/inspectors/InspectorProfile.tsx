import { useState } from "react";
import { ArrowLeft, Mail, Phone, MapPin, CheckCircle2, Clock, XCircle } from "lucide-react";
import type { NavigateFn } from "../../App";

interface InspectorProfileProps { navigate: NavigateFn; }
type Tab = "informations" | "missions" | "disponibilites";

const MISSIONS_HISTORY = [
  { ref: "MI-2026-008", intitule: "Audit financier — Dir. Rég. Korhogo", type: "Audit", debut: "10 avr.", fin: "05 mai 2026", statut: "Réalisée" },
  { ref: "MI-2026-005", intitule: "Inspection Lycée Tech. Bouaké", type: "Inspection", debut: "15 fév.", fin: "28 fév. 2026", statut: "Réalisée" },
  { ref: "MI-2026-002", intitule: "Enquête spéciale — Préfecture de Man", type: "Enquête", debut: "05 jan.", fin: "20 jan. 2026", statut: "Réalisée" },
  { ref: "MI-2025-041", intitule: "Audit RH — Ministère de l'Éducation", type: "Audit", debut: "10 oct.", fin: "05 nov. 2025", statut: "Réalisée" },
  { ref: "MI-2025-033", intitule: "Inspection Centre Hospitalier d'Abidjan", type: "Inspection", debut: "01 sept.", fin: "15 sept. 2025", statut: "Réalisée" },
];

const STATUS_CFG = {
  "Réalisée": { bg: "#f0fdf4", color: "#27ae60", border: "#c7f0d8" },
  "En cours": { bg: "#fff5f0", color: "#e67e22", border: "#ffe4cc" },
  "Planifiée": { bg: "#fff5f0", color: "#e67e22", border: "#ffe4cc" },
};

const DISPO_WEEKS = [
  { week: "19–23 mai", status: "mission", label: "Mission MI-2026-010" },
  { week: "26–30 mai", status: "dispo", label: "Disponible" },
  { week: "2–6 juin", status: "dispo", label: "Disponible" },
  { week: "9–13 juin", status: "conge", label: "Congé" },
  { week: "16–20 juin", status: "dispo", label: "Disponible" },
  { week: "23–27 juin", status: "dispo", label: "Disponible" },
];
const DISPO_CFG = {
  dispo:   { bg: "#f0fdf4", color: "#27ae60", border: "#c7f0d8" },
  mission: { bg: "#fff5f0", color: "#e67e22", border: "#ffe4cc" },
  conge:   { bg: "#f5f5f5", color: "#666", border: "#ddd" },
};

export function InspectorProfile({ navigate }: InspectorProfileProps) {
  const [activeTab, setActiveTab] = useState<Tab>("informations");

  const TABS: { key: Tab; label: string }[] = [
    { key: "informations", label: "Informations" },
    { key: "missions", label: "Historique missions" },
    { key: "disponibilites", label: "Disponibilités" },
  ];

  return (
    <div className="flex flex-col">
      {/* Header */}
      <div className="rounded-xl p-6 mb-4" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
        <button onClick={() => navigate("inspectors")} className="flex items-center gap-2 mb-4"
          style={{ background: "none", border: "none", color: "#e67e22", fontSize: "0.8125rem", cursor: "pointer", padding: 0 }}>
          <ArrowLeft size={14} /> Retour à la liste
        </button>
        <div className="flex items-center gap-5">
          <div className="flex items-center justify-center rounded-full" style={{ width: 72, height: 72, background: "#e67e22" }}>
            <span style={{ color: "white", fontSize: "1.5rem", fontWeight: 700 }}>KB</span>
          </div>
          <div className="flex-1">
            <div style={{ color: "#2c3e50", fontSize: "1.25rem", fontWeight: 700 }}>Insp. K. Bassirou</div>
            <div style={{ color: "#888", fontSize: "0.875rem", marginTop: 2 }}>Inspecteur Principal · Finances publiques</div>
            <div className="flex items-center gap-3 mt-2">
              <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1" style={{ background: "#f0fdf4", color: "#27ae60", fontSize: "0.75rem", fontWeight: 500 }}>
                <span className="rounded-full" style={{ width: 6, height: 6, background: "#27ae60", display: "inline-block" }} /> Disponible
              </span>
              <span style={{ color: "#999", fontSize: "0.8125rem" }}>Matricule : IG-2018-045</span>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4 text-center">
            {[
              { label: "Missions", value: "14" },
              { label: "Rapports", value: "12" },
              { label: "Années IG", value: "8" },
            ].map(s => (
              <div key={s.label} className="rounded-xl px-4 py-3" style={{ background: "#fcfcfc", border: "1px solid #f5f5f5" }}>
                <div style={{ color: "#2c3e50", fontSize: "1.125rem", fontWeight: 700 }}>{s.value}</div>
                <div style={{ color: "#888", fontSize: "0.75rem" }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 rounded-xl p-1 mb-4" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)", width: "fit-content" }}>
        {TABS.map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)} className="rounded-lg px-4 py-2"
            style={{ background: activeTab === tab.key ? "#e67e22" : "transparent", color: activeTab === tab.key ? "white" : "#888",
              fontSize: "0.875rem", fontWeight: activeTab === tab.key ? 600 : 400, border: "none", cursor: "pointer" }}>
            {tab.label}
          </button>
        ))}
      </div>

      {/* INFORMATIONS TAB */}
      {activeTab === "informations" && (
        <div className="flex gap-5">
          <div className="flex-1 flex flex-col gap-4">
            <div className="rounded-xl p-5" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
              <h3 style={{ color: "#2c3e50", fontWeight: 600, marginBottom: 16 }}>Informations personnelles</h3>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: "Nom complet", value: "Koné Bassirou" },
                  { label: "Titre institutionnel", value: "Insp. K. Bassirou" },
                  { label: "Grade", value: "Inspecteur Principal" },
                  { label: "Matricule", value: "IG-2018-045" },
                  { label: "Date de prise de poste", value: "03 septembre 2018" },
                  { label: "Spécialité principale", value: "Finances publiques" },
                  { label: "Région d'affectation", value: "Abidjan (siège)" },
                  { label: "Supérieur hiérarchique", value: "IG — Inspecteur Général" },
                ].map(item => (
                  <div key={item.label}>
                    <div style={{ color: "#999", fontSize: "0.6875rem", fontWeight: 500, textTransform: "uppercase", marginBottom: 3 }}>{item.label}</div>
                    <div style={{ color: "#2c3e50", fontSize: "0.875rem", fontWeight: 500 }}>{item.value}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-xl p-5" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
              <h3 style={{ color: "#2c3e50", fontWeight: 600, marginBottom: 14 }}>Coordonnées</h3>
              <div className="flex flex-col gap-3">
                {[
                  { icon: Mail, label: "k.bassirou@inspection.gov.ci" },
                  { icon: Phone, label: "+225 07 08 09 10" },
                  { icon: MapPin, label: "Inspection Générale, Plateau, Abidjan" },
                ].map(({ icon: Icon, label }) => (
                  <div key={label} className="flex items-center gap-3">
                    <Icon size={15} style={{ color: "#e67e22", flexShrink: 0 }} />
                    <span style={{ color: "#555", fontSize: "0.875rem" }}>{label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div style={{ width: 240, flexShrink: 0 }}>
            <div className="rounded-xl p-4" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
              <h4 style={{ color: "#2c3e50", fontWeight: 600, marginBottom: 12 }}>Domaines d'expertise</h4>
              {["Finances publiques", "Audit interne", "Marchés publics", "Contrôle de gestion"].map(d => (
                <div key={d} className="flex items-center gap-2 rounded-lg px-3 py-2 mb-1.5" style={{ background: "#fff5f0", border: "1px solid #ffe4cc" }}>
                  <CheckCircle2 size={13} style={{ color: "#e67e22" }} />
                  <span style={{ color: "#e67e22", fontSize: "0.8125rem" }}>{d}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MISSIONS TAB */}
      {activeTab === "missions" && (
        <div className="rounded-xl overflow-hidden" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
          <div className="px-5 py-4" style={{ borderBottom: "1px solid #f5f5f5" }}>
            <h3 style={{ color: "#2c3e50", fontWeight: 600 }}>Historique des missions — {MISSIONS_HISTORY.length} missions</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full" style={{ borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "#fcfcfc" }}>
                  {["Référence", "Intitulé", "Type", "Période", "Statut"].map(h => (
                    <th key={h} className="text-left px-4 py-3" style={{ fontSize: "0.6875rem", fontWeight: 600, color: "#888", textTransform: "uppercase" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {MISSIONS_HISTORY.map(m => {
                  const cfg = STATUS_CFG[m.statut as keyof typeof STATUS_CFG] || STATUS_CFG["Réalisée"];
                  return (
                    <tr key={m.ref} style={{ borderTop: "1px solid #f5f5f5" }}
                      onMouseEnter={e => (e.currentTarget.style.background = "#fcfcfc")} onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                      <td className="px-4 py-3.5"><span style={{ color: "#e67e22", fontSize: "0.8125rem", fontWeight: 600 }}>{m.ref}</span></td>
                      <td className="px-4 py-3.5"><span style={{ color: "#2c3e50", fontSize: "0.875rem", fontWeight: 500 }}>{m.intitule}</span></td>
                      <td className="px-4 py-3.5"><span className="rounded-full px-2.5 py-1" style={{ background: "#fcfcfc", color: "#666", fontSize: "0.75rem", fontWeight: 500 }}>{m.type}</span></td>
                      <td className="px-4 py-3.5"><span style={{ color: "#888", fontSize: "0.8125rem" }}>{m.debut} → {m.fin}</span></td>
                      <td className="px-4 py-3.5">
                        <span className="rounded-full px-2.5 py-1" style={{ background: cfg.bg, color: cfg.color, fontSize: "0.75rem", fontWeight: 500, border: `1px solid ${cfg.border}` }}>{m.statut}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* DISPONIBILITES TAB */}
      {activeTab === "disponibilites" && (
        <div className="rounded-xl p-5" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
          <h3 style={{ color: "#2c3e50", fontWeight: 600, marginBottom: 14 }}>Planning de disponibilité — Mai–Juin 2026</h3>
          <div className="flex flex-col gap-2">
            {DISPO_WEEKS.map(w => {
              const cfg = DISPO_CFG[w.status as keyof typeof DISPO_CFG];
              return (
                <div key={w.week} className="flex items-center justify-between rounded-lg px-4 py-3"
                  style={{ border: `1.5px solid ${cfg.border}`, background: cfg.bg }}>
                  <div className="flex items-center gap-3">
                    <span style={{ color: "#888", fontSize: "0.8125rem", fontWeight: 500, width: 100 }}>{w.week}</span>
                    <span style={{ color: cfg.color, fontSize: "0.875rem", fontWeight: 500 }}>{w.label}</span>
                  </div>
                  {w.status === "dispo"
                    ? <CheckCircle2 size={15} style={{ color: "#27ae60" }} />
                    : w.status === "mission" ? <Clock size={15} style={{ color: "#e67e22" }} /> : <XCircle size={15} style={{ color: "#999" }} />}
                </div>
              );
            })}
          </div>
          <div className="flex items-center gap-4 mt-4">
            {[
              { label: "Disponible", bg: "#f0fdf4", color: "#27ae60" },
              { label: "En mission", bg: "#fff5f0", color: "#e67e22" },
              { label: "Congé", bg: "#f5f5f5", color: "#666" },
            ].map(l => (
              <div key={l.label} className="flex items-center gap-1.5">
                <div className="rounded" style={{ width: 12, height: 12, background: l.bg, border: `1px solid ${l.color}` }} />
                <span style={{ color: "#888", fontSize: "0.75rem" }}>{l.label}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}


