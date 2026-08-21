import { useEffect, useState } from "react";
import type { ChangeEvent } from "react";
import { Save, Pen, Send, CheckCircle2, Shield, Lock, ArrowRight, UploadCloud, FileText, Trash2, ImageIcon, StickyNote, Users } from "lucide-react";
import { WizardProgress, ORG_STEPS } from "../common/WizardProgress";
import { Button } from "../common/Button";
import type { NavigateFn } from "../../App";
import { useApp } from "../../context/AppContext";
import { IG_SIGNATURE_URL } from "../../assets/igSignature";

interface OrgCompteRenduProps { navigate: NavigateFn; }
type Tab = "redaction" | "validation";

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function OrgCompteRendu({ navigate }: OrgCompteRenduProps) {
  const {
    currentDemand, orgMeetingRecords, orgMeetingPhotos, orgReports,
    saveOrgReportDraft, submitOrgReportToIG, signOrgReport, transmitOrgReport, user,
  } = useApp();
  const demand = currentDemand;
  const record = demand ? orgMeetingRecords.find(m => m.demandRef === demand.ref) : undefined;
  const report = demand ? orgReports.find(r => r.demandRef === demand.ref) : undefined;
  const photos = demand ? orgMeetingPhotos.filter(p => p.demandRef === demand.ref) : [];

  const [activeTab, setActiveTab] = useState<Tab>("redaction");
  const [reportText, setReportText] = useState(report?.content ?? "");
  const [reportFile, setReportFile] = useState<{ fileName: string; dataUrl: string } | null>(null);
  const signatureDataUrl = IG_SIGNATURE_URL;

  useEffect(() => {
    if (!demand) return;
    const r = orgReports.find(rep => rep.demandRef === demand.ref);
    setReportText(r?.content ?? "");
    setReportFile(null);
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
  const reportStatus = report?.status ?? "brouillon";
  const hasAccess = role === actor || role === "ig";

  if (!hasAccess) {
    return (
      <div className="flex flex-col">
        <WizardProgress currentStep={6} steps={ORG_STEPS} />
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl p-10" style={{ background: "white", border: "1px solid #f5f5f5" }}>
          <Lock size={28} style={{ color: "#999" }} />
          <p style={{ color: "#666", fontSize: "0.9375rem", fontWeight: 600 }}>
            Étape conduite par {actor === "ig" ? "l'Inspecteur Général" : "les inspecteurs désignés"}
          </p>
        </div>
      </div>
    );
  }

  const canEditDraft = role === actor && reportStatus === "brouillon";
  const hasContent = !!(report?.content?.trim() || report?.fileName);
  const canSign =
    role === "ig" &&
    reportStatus !== "signe_transmis" &&
    (actor === "ig" ? hasContent : reportStatus === "soumis_ig");
  const signed = !!report?.signedAt;
  const transmitted = reportStatus === "signe_transmis";

  const persistDraft = () => {
    saveOrgReportDraft(demand.ref, {
      content: reportText,
      fileName: reportFile?.fileName ?? report?.fileName ?? null,
      fileDataUrl: reportFile?.dataUrl ?? report?.fileDataUrl ?? null,
    });
  };

  const handleReportFileSelected = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const dataUrl = await readFileAsDataUrl(file);
    setReportFile({ fileName: file.name, dataUrl });
  };

  const handleContinueToValidation = () => {
    persistDraft();
    if (actor === "inspector") {
      submitOrgReportToIG(demand.ref);
    }
    setActiveTab("validation");
  };

  const handleSignAndTransmit = () => {
    if (!signatureDataUrl) return;
    signOrgReport(demand.ref, signatureDataUrl);
    transmitOrgReport(demand.ref);
  };

  return (
    <div className="flex flex-col">
      <WizardProgress currentStep={6} steps={ORG_STEPS} />

      {/* Tabs */}
      <div className="flex items-center gap-1 rounded-xl p-1 mb-5" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)", width: "fit-content" }}>
        {([
          { key: "redaction" as Tab, label: "Rédaction" },
          { key: "validation" as Tab, label: "Validation et transmission" },
        ]).map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)}
            className="flex items-center gap-2 rounded-lg px-4 py-2 transition-all"
            style={{ background: activeTab === tab.key ? "#e67e22" : "transparent", color: activeTab === tab.key ? "white" : "#888", fontSize: "0.875rem", fontWeight: activeTab === tab.key ? 600 : 400, border: "none", cursor: "pointer" }}>
            {tab.label}
            {tab.key === "validation" && signed && <span className="rounded-full w-2 h-2 bg-green-400 ml-1" />}
          </button>
        ))}
      </div>

      {/* REDACTION TAB */}
      {activeTab === "redaction" && (
        <div className="flex gap-5">
          <div className="flex-1 flex flex-col gap-3">
            {/* Header — références de la mission */}
            <div className="rounded-xl p-4" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
              <div className="grid grid-cols-3 gap-4">
                {[
                  { label: "Référence", value: demand.ref },
                  { label: "Syndicat", value: demand.org },
                  { label: actor === "ig" ? "Conduite par" : "Inspecteurs désignés", value: actor === "ig" ? "Inspecteur Général" : demand.inspectors },
                ].map(item => (
                  <div key={item.label}>
                    <div style={{ color: "#999", fontSize: "0.6875rem", fontWeight: 500, textTransform: "uppercase" }}>{item.label}</div>
                    <div style={{ color: "#2c3e50", fontSize: "0.875rem", fontWeight: 500 }}>{item.value}</div>
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-4 mt-3" style={{ color: "#64748b", fontSize: "0.8125rem" }}>
                <span className="flex items-center gap-1.5"><ImageIcon size={14} /> {photos.length} photo{photos.length > 1 ? "s" : ""}</span>
                <span className="flex items-center gap-1.5"><StickyNote size={14} /> {record?.notes ? "notes collectées" : "aucune note"}</span>
                {actor === "inspector" && (
                  <span className="flex items-center gap-1.5"><Users size={14} /> {demand.inspectors}</span>
                )}
              </div>
              {photos.length > 0 && (
                <div className="flex gap-2 flex-wrap mt-2">
                  {photos.map(p => (
                    <img key={p.id} src={p.dataUrl} alt={p.caption || p.fileName} style={{ width: 48, height: 48, objectFit: "cover", borderRadius: 8, border: "1px solid #e2e8f0" }} />
                  ))}
                </div>
              )}
            </div>

            {/* Rédiger le rapport */}
            <div className="rounded-xl overflow-hidden" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
              <div className="px-4 py-3" style={{ background: "#fcfcfc", borderBottom: "1px solid #f5f5f5" }}>
                <h4 style={{ color: "#2c3e50", fontWeight: 600 }}>Rédiger le rapport</h4>
              </div>
              <div className="p-4">
                <textarea value={reportText} disabled={!canEditDraft} onChange={e => setReportText(e.target.value)} rows={10}
                  placeholder="Rédigez le compte rendu de la rencontre (contexte, échanges, engagements, conclusion)…"
                  className="w-full rounded-lg outline-none resize-none"
                  style={{ padding: "9px 12px", border: "1.5px solid #f5f5f5", fontSize: "0.875rem", color: "#2c3e50", background: "#fcfcfc", lineHeight: 1.6 }} />
              </div>
            </div>

            {/* Uploader un rapport */}
            <div className="rounded-xl overflow-hidden" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
              <div className="px-4 py-3" style={{ background: "#fcfcfc", borderBottom: "1px solid #f5f5f5" }}>
                <h4 style={{ color: "#2c3e50", fontWeight: 600 }}>Uploader un rapport déjà rédigé</h4>
              </div>
              <div className="p-4 flex items-center gap-3">
                {canEditDraft && (
                  <label className="flex items-center gap-2 rounded-lg px-3 py-1.5" style={{ background: "white", border: "1.5px solid #cbd5e1", color: "#475569", fontSize: "0.8125rem", fontWeight: 600, cursor: "pointer" }}>
                    <UploadCloud size={14} /> Choisir un fichier
                    <input type="file" className="hidden" onChange={handleReportFileSelected} />
                  </label>
                )}
                {(reportFile?.fileName || report?.fileName) ? (
                  <span className="flex items-center gap-1.5" style={{ color: "#27ae60", fontSize: "0.8125rem", fontWeight: 500 }}>
                    <FileText size={13} /> {reportFile?.fileName || report?.fileName}
                    {canEditDraft && (
                      <button onClick={() => setReportFile(null)} style={{ background: "none", border: "none", cursor: "pointer", display: "flex" }}>
                        <Trash2 size={13} style={{ color: "#EF4444" }} />
                      </button>
                    )}
                  </span>
                ) : !canEditDraft && (
                  <span style={{ color: "#94a3b8", fontSize: "0.8125rem" }}>Aucun fichier téléversé.</span>
                )}
              </div>
            </div>
          </div>

          {/* Right sidebar */}
          <div style={{ width: 240, flexShrink: 0 }}>
            <div className="rounded-xl p-4 sticky top-0" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
              <span className="inline-block rounded-full px-2.5 py-1 mb-3" style={{ background: reportStatus === "brouillon" ? "#fff5f0" : "#f0fdf4", color: reportStatus === "brouillon" ? "#d35400" : "#27ae60", fontSize: "0.75rem", fontWeight: 600 }}>
                {reportStatus === "brouillon" ? "Brouillon" : reportStatus === "soumis_ig" ? "Soumis à l'IG" : "Transmis"}
              </span>
              {canEditDraft && (
                <>
                  <Button variant="secondary" fullWidth onClick={persistDraft} icon={<Save size={14} />} style={{ marginBottom: 8 }}>
                    Enregistrer le brouillon
                  </Button>
                  <Button
                    fullWidth
                    onClick={handleContinueToValidation}
                    disabled={!reportText.trim() && !reportFile && !report?.fileName}
                    icon={<Send size={14} />}
                  >
                    {actor === "ig" ? "Passer à la signature" : "Envoyer à l'Inspecteur Général"}
                  </Button>
                </>
              )}
              {reportStatus === "soumis_ig" && (
                <p style={{ color: "#999", fontSize: "0.75rem" }}>Envoyé à l'IG — voir l'onglet Validation.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* VALIDATION TAB */}
      {activeTab === "validation" && (
        <div className="flex gap-5">
          {/* Preview */}
          <div className="flex-1 rounded-xl overflow-hidden" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
            <div className="flex items-center justify-between px-5 py-3.5" style={{ borderBottom: "1px solid #f5f5f5" }}>
              <h3 style={{ color: "#2c3e50", fontWeight: 600 }}>Prévisualisation du compte rendu</h3>
            </div>
            <div className="p-6 overflow-y-auto" style={{ maxHeight: 480 }}>
              {report?.fileName ? (
                <div className="flex items-center gap-3 rounded-xl p-4" style={{ background: "#fafafa", border: "1px solid #f0f0f0" }}>
                  <FileText size={18} style={{ color: "#e67e22" }} />
                  <div className="flex-1 min-w-0">
                    <div style={{ color: "#2c3e50", fontSize: "0.875rem", fontWeight: 500 }}>{report.fileName}</div>
                    <div style={{ color: "#94a3b8", fontSize: "0.75rem" }}>Document téléversé</div>
                  </div>
                </div>
              ) : report?.content ? (
                <div style={{ fontFamily: "Georgia, serif", lineHeight: 1.7 }}>
                  <div className="text-center mb-5">
                    <div style={{ fontWeight: 700, fontSize: "1rem", fontFamily: "Inter, sans-serif", color: "#2c3e50" }}>COMPTE RENDU DE RÉUNION</div>
                    <div style={{ color: "#888", fontSize: "0.875rem" }}>Dialogue Social — {demand.org}</div>
                    <div style={{ height: 1, background: "#e67e22", opacity: 0.2, margin: "12px 0" }} />
                  </div>
                  <pre style={{ fontFamily: "inherit", whiteSpace: "pre-wrap", fontSize: "0.875rem", color: "#555", lineHeight: 1.7 }}>{report.content}</pre>
                </div>
              ) : (
                <p style={{ color: "#94a3b8", fontSize: "0.875rem", textAlign: "center" }}>Aucun compte rendu soumis pour le moment.</p>
              )}
            </div>
          </div>

          {/* Validation panel */}
          <div className="flex flex-col gap-4" style={{ width: 300, flexShrink: 0 }}>
            <div className="rounded-xl p-5" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
              <h3 style={{ color: "#2c3e50", fontWeight: 600, marginBottom: 14 }}>Validation IG</h3>

              {transmitted ? (
                <div className="flex flex-col items-center gap-3 rounded-xl p-4" style={{ background: "#f0fdf4", border: "1.5px solid #c7f0d8" }}>
                  <CheckCircle2 size={28} style={{ color: "#27ae60" }} />
                  <div style={{ textAlign: "center" }}>
                    <div style={{ color: "#27ae60", fontWeight: 700 }}>Signé et transmis à la hiérarchie</div>
                    <div className="flex items-center gap-1.5 justify-center mt-1" style={{ color: "#888", fontSize: "0.75rem" }}>
                      <Shield size={12} style={{ color: "#e67e22" }} /> IG — {report?.signedAt && new Date(report.signedAt).toLocaleDateString("fr-FR")}
                    </div>
                  </div>
                </div>
              ) : canSign ? (
                <div className="flex flex-col gap-2">
                  <p style={{ color: "#888", fontSize: "0.8125rem", marginBottom: 4 }}>
                    {actor === "ig" ? "À signer avant transmission à la hiérarchie." : "Compte rendu soumis par les inspecteurs — à signer avant transmission à la hiérarchie."}
                  </p>
                  <div
                    className="flex items-center justify-center rounded-xl"
                    style={{ border: "1.5px solid #f0f0f0", borderRadius: 10, background: "#fcfcfc", width: "100%", maxWidth: 280, height: 110 }}
                  >
                    <img src={signatureDataUrl} alt="Signature de l'Inspecteur Général" style={{ maxHeight: 94, maxWidth: 264, objectFit: "contain" }} />
                  </div>
                  <Button
                    size="lg"
                    fullWidth
                    onClick={handleSignAndTransmit}
                    disabled={!signatureDataUrl}
                    icon={<Pen size={15} />}
                    style={{ marginTop: 4 }}
                  >
                    Signer et transmettre à la hiérarchie
                  </Button>
                </div>
              ) : reportStatus === "soumis_ig" ? (
                <div className="flex items-center gap-2 rounded-lg px-3 py-2.5" style={{ background: "#fff5f0", border: "1px solid #ffe4cc" }}>
                  <span style={{ color: "#d35400", fontSize: "0.8125rem", fontWeight: 500 }}>En attente de signature de l'Inspecteur Général.</span>
                </div>
              ) : (
                <p style={{ color: "#94a3b8", fontSize: "0.8125rem" }}>
                  {actor === "ig"
                    ? "Rédigez d'abord le compte rendu depuis l'onglet Rédaction."
                    : "Le compte rendu doit d'abord être envoyé à l'Inspecteur Général depuis l'onglet Rédaction."}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Action bar */}
      <div className="flex items-center justify-between rounded-xl px-5 py-3.5 mt-5 sticky bottom-0"
        style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 -4px 16px rgba(0,0,0,0.06)" }}>
        <span />
        {transmitted && (
          <div className="flex items-center gap-2 rounded-xl px-4 py-2" style={{ background: "#f0fdf4", border: "1.5px solid #c7f0d8" }}>
            <CheckCircle2 size={16} style={{ color: "#27ae60" }} />
            <span style={{ color: "#27ae60", fontWeight: 600, fontSize: "0.875rem" }}>Compte rendu transmis et archivé</span>
            <Button variant="success" onClick={() => navigate("orgs-syndicales")} iconTrailing={<ArrowRight size={13} />} style={{ marginLeft: 4 }}>
              Retour liste
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
