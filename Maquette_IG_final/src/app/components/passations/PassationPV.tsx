import { useEffect, useState } from "react";
import type { ChangeEvent } from "react";
import { CheckCircle2, Lock, Send, ArrowLeft, UploadCloud, FileText, Trash2, Download, ImageIcon, StickyNote, Pen } from "lucide-react";
import { WizardProgress, PASSATION_STEPS } from "../common/WizardProgress";
import { Button } from "../common/Button";
import type { NavigateFn } from "../../App";
import { useApp } from "../../context/AppContext";
import { IG_SIGNATURE_URL } from "../../assets/igSignature";

interface PassationPVProps { navigate: NavigateFn; }

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function PassationPV({ navigate }: PassationPVProps) {
  const {
    currentPassation, passationRealisations, passationAttachments, passationPVs,
    savePassationPVDraft, submitPassationPVToIG, signPassationPV, transmitPassationPVToDircab, user,
  } = useApp();
  const passation = currentPassation;
  const record = passation ? passationRealisations.find(r => r.passationRef === passation.ref) : undefined;
  const attachments = passation ? passationAttachments.filter(a => a.passationRef === passation.ref) : [];
  const photos = attachments.filter(a => a.isPhoto);
  const pv = passation ? passationPVs.find(r => r.passationRef === passation.ref) : undefined;

  const [content, setContent] = useState(pv?.content ?? "");
  const [pvFile, setPvFile] = useState<{ fileName: string; dataUrl: string } | null>(null);
  const [finalFile, setFinalFile] = useState<{ fileName: string; dataUrl: string } | null>(null);
  const signatureDataUrl = IG_SIGNATURE_URL;
  const [savedFlash, setSavedFlash] = useState(false);

  useEffect(() => {
    setContent(pv?.content ?? "");
    setPvFile(null);
    setFinalFile(null);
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
  const pvStatus = pv?.status ?? "brouillon";
  const hasAccess = role === "inspector" || role === "ig";

  if (!hasAccess) {
    return (
      <div className="flex flex-col">
        <WizardProgress currentStep={4} steps={PASSATION_STEPS} />
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl p-10" style={{ background: "white", border: "1px solid #f5f5f5" }}>
          <Lock size={28} style={{ color: "#999" }} />
          <p style={{ color: "#666", fontSize: "0.9375rem", fontWeight: 600 }}>Étape réservée à l'inspecteur et à l'Inspecteur Général</p>
        </div>
      </div>
    );
  }

  if (!record?.closedAt) {
    return (
      <div className="flex flex-col">
        <WizardProgress currentStep={4} steps={PASSATION_STEPS} />
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl p-10" style={{ background: "white", border: "1px solid #f5f5f5" }}>
          <Lock size={28} style={{ color: "#999" }} />
          <p style={{ color: "#666", fontSize: "0.9375rem", fontWeight: 600 }}>La réalisation de la passation n'est pas encore clôturée</p>
        </div>
      </div>
    );
  }

  const canUploadDraft = role === "inspector" && pvStatus === "brouillon";
  const canSign = role === "ig" && pvStatus === "soumis_ig";
  const canTransmit = role === "ig" && pvStatus === "signe_ig";
  const transmitted = pvStatus === "transmis";

  const persistDraft = () => {
    savePassationPVDraft(passation.ref, {
      content,
      fileName: pvFile?.fileName ?? pv?.fileName ?? null,
      fileDataUrl: pvFile?.dataUrl ?? pv?.fileDataUrl ?? null,
    });
  };

  const handleSaveDraft = () => {
    persistDraft();
    setSavedFlash(true);
    setTimeout(() => setSavedFlash(false), 2000);
  };

  const handlePvFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const dataUrl = await readFileAsDataUrl(file);
    setPvFile({ fileName: file.name, dataUrl });
  };

  const handleFinalFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const dataUrl = await readFileAsDataUrl(file);
    setFinalFile({ fileName: file.name, dataUrl });
  };

  const canSubmitToIG = !!content.trim() || !!pvFile || !!pv?.fileName;
  const handleSubmitToIG = () => {
    if (!canSubmitToIG) return;
    persistDraft();
    submitPassationPVToIG(passation.ref);
  };

  const canConfirmSign = !!finalFile && !!signatureDataUrl;
  const handleSign = () => {
    if (!canConfirmSign || !finalFile || !signatureDataUrl) return;
    signPassationPV(passation.ref, finalFile.fileName, finalFile.dataUrl, signatureDataUrl);
  };

  const handleTransmit = () => transmitPassationPVToDircab(passation.ref);

  return (
    <div className="flex flex-col">
      <WizardProgress currentStep={4} steps={PASSATION_STEPS} />

      <div className="flex flex-col gap-4">
        {/* Header — références */}
        <div className="rounded-xl p-4" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: "Référence", value: passation.ref },
              { label: "Motif", value: passation.motif ?? "—" },
              { label: "Resp. Sortant", value: passation.sortant },
              { label: "Resp. Entrant", value: passation.entrant },
              { label: "Statut PV", value: transmitted ? "Transmis" : pvStatus === "signe_ig" ? "Signé par l'IG" : pvStatus === "soumis_ig" ? "Soumis à l'IG" : "Brouillon" },
            ].map(item => (
              <div key={item.label}>
                <div style={{ color: "#999", fontSize: "0.6875rem", fontWeight: 500, textTransform: "uppercase" }}>{item.label}</div>
                <div style={{ color: "#2c3e50", fontSize: "0.875rem", fontWeight: 500 }}>{item.value}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Notes et photos de la réalisation */}
        {(photos.length > 0 || !!record?.notes) && (
          <div className="rounded-xl overflow-hidden" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
            <div className="px-4 py-3" style={{ background: "#fcfcfc", borderBottom: "1px solid #f5f5f5" }}>
              <h4 style={{ color: "#2c3e50", fontWeight: 600 }}>Notes et photos de la réalisation</h4>
            </div>
            <div className="p-4">
              {record?.notes && (
                <div className="flex items-start gap-2 mb-3">
                  <StickyNote size={14} style={{ color: "#e67e22", marginTop: 2, flexShrink: 0 }} />
                  <p style={{ color: "#555", fontSize: "0.8125rem", lineHeight: 1.6, whiteSpace: "pre-wrap" }}>{record.notes}</p>
                </div>
              )}
              {photos.length > 0 && (
                <>
                  <div className="flex items-center gap-1.5 mb-2" style={{ color: "#888", fontSize: "0.75rem" }}>
                    <ImageIcon size={13} /> {photos.length} photo{photos.length > 1 ? "s" : ""}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {photos.map(p => (
                      <img key={p.id} src={p.dataUrl} alt={p.fileName} style={{ width: "100%", height: 90, objectFit: "cover", borderRadius: 8, border: "1px solid #e2e8f0" }} />
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* Rédaction du PV — inspecteur */}
        {canUploadDraft && (
          <div className="rounded-xl p-5" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
            <h3 style={{ color: "#2c3e50", fontWeight: 600, marginBottom: 4 }}>Rédaction du procès-verbal</h3>
            <p style={{ color: "#888", fontSize: "0.8125rem", marginBottom: 14 }}>
              Rédigez le procès-verbal de passation ou téléversez un document déjà rédigé.
            </p>
            <textarea
              value={content}
              onChange={e => setContent(e.target.value)}
              placeholder="Rédigez le procès-verbal de passation (contexte, remise des documents, clés, observations)…"
              rows={8}
              className="w-full rounded-lg outline-none resize-none mb-3"
              style={{ padding: "10px 12px", border: "1.5px solid #f5f5f5", fontSize: "0.875rem", color: "#2c3e50", background: "#fcfcfc", lineHeight: 1.6 }}
            />
            <div className="flex items-center gap-3 flex-wrap">
              <span style={{ color: "#888", fontSize: "0.8125rem" }}>Ou téléverser un PV déjà rédigé :</span>
              <label className="flex items-center gap-2 rounded-lg px-3 py-1.5 cursor-pointer" style={{ background: "white", border: "1.5px solid #cbd5e1", color: "#475569", fontSize: "0.8125rem", fontWeight: 600 }}>
                <UploadCloud size={14} /> Choisir un fichier
                <input type="file" className="hidden" onChange={handlePvFile} />
              </label>
              {(pvFile?.fileName || pv?.fileName) && (
                <span className="flex items-center gap-1.5" style={{ color: "#27ae60", fontSize: "0.8125rem", fontWeight: 500 }}>
                  <FileText size={13} /> {pvFile?.fileName || pv?.fileName}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Envoi à l'IG */}
        {canUploadDraft && (
          <div className="flex items-center gap-3">
            <Button variant="secondary" onClick={handleSaveDraft}>
              Enregistrer le brouillon
            </Button>
            <Button size="lg" onClick={handleSubmitToIG} disabled={!canSubmitToIG} icon={<Send size={16} />}>
              Envoyer à l'Inspecteur Général pour signature
            </Button>
            {savedFlash && <span style={{ color: "#27ae60", fontSize: "0.8125rem", fontWeight: 500 }}>Brouillon enregistré ✓</span>}
          </div>
        )}
        {role === "inspector" && pvStatus === "soumis_ig" && (
          <div className="flex items-center gap-2 rounded-lg px-4 py-3" style={{ background: "#fff5f0", border: "1px solid #ffe4cc" }}>
            <span style={{ color: "#d35400", fontSize: "0.8125rem", fontWeight: 500 }}>PV envoyé — en attente de signature de l'Inspecteur Général.</span>
          </div>
        )}

        {/* PV soumis + nouveau PV + signature IG */}
        {canSign && (
          <div className="rounded-xl p-5" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
            <h3 style={{ color: "#2c3e50", fontWeight: 600, marginBottom: 4 }}>Procès-verbal soumis par l'inspecteur</h3>
            {pv?.content && (
              <p style={{ color: "#555", fontSize: "0.8125rem", lineHeight: 1.6, whiteSpace: "pre-wrap", background: "#FAFAFA", border: "1px solid #f5f5f5", borderRadius: 10, padding: 14, marginBottom: 12 }}>
                {pv.content}
              </p>
            )}
            {pv?.fileDataUrl && (
              <a href={pv.fileDataUrl} download={pv.fileName ?? "pv.pdf"} className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 mb-4 w-fit"
                style={{ background: "#fafafa", color: "#e67e22", border: "1px solid #ffe4cc", fontSize: "0.8125rem", fontWeight: 600, textDecoration: "none" }}>
                <Download size={14} /> {pv.fileName}
              </a>
            )}

            <h3 style={{ color: "#2c3e50", fontWeight: 600, marginBottom: 4, marginTop: 6 }}>Téléverser le nouveau procès-verbal</h3>
            <p style={{ color: "#888", fontSize: "0.8125rem", marginBottom: 10 }}>
              Téléversez la version finale du procès-verbal, puis signez-la.
            </p>
            {finalFile ? (
              <div className="flex items-center gap-3 rounded-xl px-4 py-3 mb-4" style={{ border: "1px solid #27ae60", background: "#f0fdf4" }}>
                <FileText size={16} style={{ color: "#27ae60" }} />
                <span style={{ color: "#27ae60", fontSize: "0.8125rem", fontWeight: 500, flex: 1 }}>{finalFile.fileName}</span>
                <button onClick={() => setFinalFile(null)} style={{ background: "none", border: "none", cursor: "pointer", display: "flex" }}>
                  <Trash2 size={13} style={{ color: "#EF4444" }} />
                </button>
              </div>
            ) : (
              <label className="flex items-center justify-center gap-2 rounded-xl px-4 py-3 cursor-pointer mb-4" style={{ background: "#f8fafc", border: "1.5px dashed #cbd5e1", color: "#475569", fontSize: "0.875rem", fontWeight: 600 }}>
                <UploadCloud size={16} /> Téléverser le nouveau PV
                <input type="file" className="hidden" onChange={handleFinalFile} />
              </label>
            )}

            <h3 style={{ color: "#2c3e50", fontWeight: 600, marginBottom: 10 }}>Signature de l'Inspecteur Général</h3>
            <div
              className="flex items-center justify-center rounded-xl mb-2"
              style={{ border: "1.5px solid #f0f0f0", borderRadius: 10, background: "#fcfcfc", width: "100%", maxWidth: 420, height: 130 }}
            >
              <img src={signatureDataUrl} alt="Signature de l'Inspecteur Général" style={{ maxHeight: 114, maxWidth: 404, objectFit: "contain" }} />
            </div>

            <Button size="lg" onClick={handleSign} disabled={!canConfirmSign} icon={<Pen size={16} />} style={{ marginTop: 16 }}>
              Signer le procès-verbal
            </Button>
          </div>
        )}

        {/* Transmission à la hiérarchie */}
        {(canTransmit || transmitted) && (
          <div className="rounded-xl p-5" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
            <h3 style={{ color: "#2c3e50", fontWeight: 600, marginBottom: 12 }}>Transmission à la hiérarchie</h3>
            {pv?.finalFileName && (
              <div className="flex items-center gap-3 rounded-xl px-4 py-3 mb-3" style={{ background: "#fafafa", border: "1px solid #f0f0f0" }}>
                <FileText size={16} style={{ color: "#27ae60" }} />
                <span style={{ color: "#2c3e50", fontSize: "0.8125rem", fontWeight: 500 }}>{pv.finalFileName}</span>
              </div>
            )}
            {transmitted ? (
              <div className="flex items-center gap-3 rounded-xl px-4 py-3" style={{ background: "#f0fdf4", border: "1.5px solid #c7f0d8" }}>
                <CheckCircle2 size={20} style={{ color: "#27ae60" }} />
                <div>
                  <div style={{ color: "#27ae60", fontWeight: 700 }}>PV transmis à la hiérarchie — passation archivée</div>
                  <div style={{ color: "#888", fontSize: "0.8125rem" }}>
                    Transmis le {pv?.transmittedAt && new Date(pv.transmittedAt).toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" })}
                  </div>
                </div>
              </div>
            ) : (
              <Button variant="success" size="lg" onClick={handleTransmit} icon={<Send size={16} />}>
                Transmettre à la hiérarchie
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Action bar */}
      <div className="flex items-center justify-between rounded-xl px-5 py-3.5 mt-5 sticky bottom-0"
        style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 -4px 16px rgba(0,0,0,0.06)" }}>
        <Button variant="ghost" onClick={() => navigate(role === "inspector" ? "dashboard-inspector" : "passations")} icon={<ArrowLeft size={15} />}>
          Retour
        </Button>
      </div>
    </div>
  );
}
