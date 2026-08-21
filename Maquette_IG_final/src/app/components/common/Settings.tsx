import { useEffect, useState } from "react";
import type { ChangeEvent } from "react";
import { User, Users, Bell, FileText, Shield, Info, ChevronRight, CheckCircle2, Eye, EyeOff, Trash2, Plus, X, UploadCloud, Pencil, Download } from "lucide-react";
import { userApi, type AppUser } from "../../services/userApi";
import { modeleApi, type ModeleDocument } from "../../services/modeleApi";
import { apiClient, type ApiSession, type NotificationPreferences } from "../../services/apiClient";
import { Toast, type ToastState } from "./Toast";
import { Button } from "./Button";
import { ConfirmDialog } from "./ConfirmDialog";

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

type Section = "profil" | "utilisateurs" | "notifications" | "modeles" | "securite" | "a-propos";

const NAV_ITEMS: { key: Section; label: string; icon: typeof User }[] = [
  { key: "profil", label: "Profil", icon: User },
  { key: "utilisateurs", label: "Utilisateurs", icon: Users },
  { key: "notifications", label: "Notifications", icon: Bell },
  { key: "modeles", label: "Modèles de documents", icon: FileText },
  { key: "securite", label: "Sécurité", icon: Shield },
  { key: "a-propos", label: "À propos", icon: Info },
];

const ROLE_LABELS: Record<string, string> = {
  ig: "Inspecteur Général",
  inspector: "Inspecteur",
  structure: "Structure contrôlée",
  syndicat: "Organisation syndicale",
  dircab: "Directeur de Cabinet",
  prefet: "Préfet",
};

const MODELE_CATEGORIES = ["Missions", "Rapports", "Orgs. syndicales", "Passations"];

const NOTIF_ITEMS: { key: keyof NotificationPreferences; label: string; description: string }[] = [
  { key: "nouvelleMission", label: "Nouvelle mission déclenchée", description: "Recevoir une notification lors du déclenchement d'une nouvelle mission" },
  { key: "rapportValider", label: "Rapport en attente de validation", description: "Alerte quand un rapport est soumis pour validation IG" },
  { key: "passation", label: "Évènement passation de service", description: "Notification pour chaque étape des passations" },
  { key: "dialogue", label: "Demande de dialogue syndical", description: "Accusé de réception automatique et alerte à la réception" },
  { key: "rappelEcheance", label: "Rappel d'échéance (48h)", description: "Rappel automatique 48h avant les dates clés" },
  { key: "recapHebdo", label: "Récapitulatif hebdomadaire", description: "Email de synthèse tous les lundis matin" },
];

function Toggle({ checked, onChange, disabled }: { checked: boolean; onChange: () => void; disabled?: boolean }) {
  return (
    <button onClick={onChange} disabled={disabled} className="relative rounded-full transition-all"
      style={{ width: 38, height: 22, background: checked ? "#e67e22" : "#D1D5DB", border: "none", cursor: disabled ? "not-allowed" : "pointer", padding: 0, opacity: disabled ? 0.6 : 1 }}>
      <span className="absolute rounded-full" style={{
        width: 16, height: 16, background: "white", top: 3,
        left: checked ? 19 : 3, transition: "left 0.15s", boxShadow: "0 1px 3px rgba(0,0,0,0.2)"
      }} />
    </button>
  );
}

export function Settings() {
  const [activeSection, setActiveSection] = useState<Section>("profil");
  const [showPassword, setShowPassword] = useState(false);
  const [users, setUsers] = useState<AppUser[]>([]);
  const [showAddUser, setShowAddUser] = useState(false);
  const [newUser, setNewUser] = useState({ nom: "", email: "", role: "inspector", password: "" });
  const [savingUser, setSavingUser] = useState(false);
  const [savingRoleId, setSavingRoleId] = useState<number | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  // Profil de l'utilisateur connecté — chargé depuis /me, pas de données fictives.
  const [profile, setProfile] = useState<{ nom: string; email: string; telephone: string | null; role: string } | null>(null);
  const [profileForm, setProfileForm] = useState({ nom: "", telephone: "" });
  const [savingProfile, setSavingProfile] = useState(false);

  // Changement de mot de passe
  const [pwdForm, setPwdForm] = useState({ current: "", next: "", confirm: "" });
  const [savingPwd, setSavingPwd] = useState(false);

  // Sessions actives (jetons Sanctum réels)
  const [sessions, setSessions] = useState<ApiSession[]>([]);
  const [revokingSessionId, setRevokingSessionId] = useState<string | null>(null);

  // Préférences de notification (persistées par utilisateur)
  const [notifPrefs, setNotifPrefs] = useState<NotificationPreferences | null>(null);
  const [savingNotifKey, setSavingNotifKey] = useState<string | null>(null);

  // Modèles de documents
  const [modeles, setModeles] = useState<ModeleDocument[]>([]);
  const [showAddModele, setShowAddModele] = useState(false);
  const [newModele, setNewModele] = useState<{ nom: string; categorie: string; file: { fileName: string; dataUrl: string } | null }>({ nom: "", categorie: MODELE_CATEGORIES[0], file: null });
  const [savingModele, setSavingModele] = useState(false);
  const [previewModele, setPreviewModele] = useState<ModeleDocument | null>(null);
  const [editModele, setEditModele] = useState<ModeleDocument | null>(null);
  const [editModeleForm, setEditModeleForm] = useState<{ nom: string; categorie: string; file: { fileName: string; dataUrl: string } | null }>({ nom: "", categorie: "", file: null });
  const [savingEditModele, setSavingEditModele] = useState(false);
  const [deleteModeleTarget, setDeleteModeleTarget] = useState<ModeleDocument | null>(null);
  const [deletingModele, setDeletingModele] = useState(false);

  useEffect(() => {
    userApi.listUsers().then(setUsers).catch(() => {});
    apiClient.me().then((me) => {
      setProfile({ nom: me.nom, email: me.email, telephone: me.telephone ?? null, role: me.role });
      setProfileForm({ nom: me.nom, telephone: me.telephone ?? "" });
    }).catch(() => {});
    apiClient.listSessions().then(setSessions).catch(() => {});
    apiClient.getNotificationPreferences().then(setNotifPrefs).catch(() => {});
    modeleApi.listModeles().then(setModeles).catch(() => {});
  }, []);

  const handleToggleActif = async (id: number) => {
    const updated = await userApi.toggleActif(id);
    setUsers((prev) => prev.map((u) => (u.id === id ? updated : u)));
  };

  const handleRoleChange = async (id: number, role: string) => {
    setSavingRoleId(id);
    try {
      const updated = await userApi.updateUser(id, { role });
      setUsers((prev) => prev.map((u) => (u.id === id ? updated : u)));
      setToast({ message: `Rôle de ${updated.nom} mis à jour : ${ROLE_LABELS[role] ?? role}.` });
    } catch {
      setToast({ message: "Échec de la mise à jour du rôle — veuillez réessayer.", variant: "error" });
    } finally {
      setSavingRoleId(null);
    }
  };

  const handleAddUser = async () => {
    if (!newUser.nom.trim() || !newUser.email.trim() || newUser.password.length < 8) {
      setToast({ message: "Nom, email et mot de passe (8 caractères min.) sont requis.", variant: "error" });
      return;
    }
    setSavingUser(true);
    try {
      const created = await userApi.createUser(newUser);
      setUsers((prev) => [...prev, created]);
      setNewUser({ nom: "", email: "", role: "inspector", password: "" });
      setShowAddUser(false);
      setToast({ message: `Utilisateur ${created.nom} créé avec succès.` });
    } catch {
      setToast({ message: "Échec de la création de l'utilisateur — veuillez réessayer.", variant: "error" });
    } finally {
      setSavingUser(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!profileForm.nom.trim()) return;
    setSavingProfile(true);
    try {
      const updated = await apiClient.updateProfile({ nom: profileForm.nom.trim(), telephone: profileForm.telephone.trim() || null });
      setProfile({ nom: updated.nom, email: updated.email, telephone: updated.telephone ?? null, role: updated.role });
      setToast({ message: "Profil mis à jour avec succès." });
    } catch {
      setToast({ message: "Échec de la mise à jour du profil — veuillez réessayer.", variant: "error" });
    } finally {
      setSavingProfile(false);
    }
  };

  const canSavePassword = pwdForm.current.length > 0 && pwdForm.next.length >= 8 && pwdForm.next === pwdForm.confirm;

  const handleUpdatePassword = async () => {
    if (!canSavePassword) {
      if (pwdForm.next.length > 0 && pwdForm.next.length < 8) {
        setToast({ message: "Le nouveau mot de passe doit contenir au moins 8 caractères.", variant: "error" });
      } else if (pwdForm.next !== pwdForm.confirm) {
        setToast({ message: "La confirmation ne correspond pas au nouveau mot de passe.", variant: "error" });
      }
      return;
    }
    setSavingPwd(true);
    try {
      await apiClient.updatePassword(pwdForm.current, pwdForm.next);
      setPwdForm({ current: "", next: "", confirm: "" });
      setToast({ message: "Mot de passe mis à jour avec succès." });
    } catch (e) {
      setToast({ message: e instanceof Error ? e.message : "Échec de la mise à jour du mot de passe.", variant: "error" });
    } finally {
      setSavingPwd(false);
    }
  };

  // ── Sessions actives ──────────────────────────────────────
  const handleRevokeSession = async (id: string) => {
    setRevokingSessionId(id);
    try {
      await apiClient.revokeSession(id);
      setSessions((prev) => prev.filter((s) => s.id !== id));
      setToast({ message: "Session révoquée avec succès." });
    } catch (e) {
      setToast({ message: e instanceof Error ? e.message : "Échec de la révocation de la session.", variant: "error" });
    } finally {
      setRevokingSessionId(null);
    }
  };

  // ── Préférences de notification ───────────────────────────
  const handleToggleNotifPref = async (key: keyof NotificationPreferences) => {
    if (!notifPrefs) return;
    const nextValue = !notifPrefs[key];
    setSavingNotifKey(key);
    setNotifPrefs((p) => (p ? { ...p, [key]: nextValue } : p));
    try {
      const updated = await apiClient.updateNotificationPreferences({ [key]: nextValue });
      setNotifPrefs(updated);
    } catch {
      setNotifPrefs((p) => (p ? { ...p, [key]: !nextValue } : p));
      setToast({ message: "Échec de l'enregistrement de la préférence — veuillez réessayer.", variant: "error" });
    } finally {
      setSavingNotifKey(null);
    }
  };

  // ── Modèles de documents ───────────────────────────────────
  const handleNewModeleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const dataUrl = await readFileAsDataUrl(file);
    setNewModele((p) => ({ ...p, file: { fileName: file.name, dataUrl } }));
  };

  const handleAddModele = async () => {
    if (!newModele.nom.trim() || !newModele.file) {
      setToast({ message: "Le nom et le fichier du modèle sont requis.", variant: "error" });
      return;
    }
    setSavingModele(true);
    try {
      const created = await modeleApi.createModele({
        nom: newModele.nom.trim(),
        categorie: newModele.categorie,
        fileName: newModele.file.fileName,
        fileDataUrl: newModele.file.dataUrl,
      });
      setModeles((prev) => [created, ...prev]);
      setNewModele({ nom: "", categorie: MODELE_CATEGORIES[0], file: null });
      setShowAddModele(false);
      setToast({ message: `Modèle "${created.nom}" ajouté avec succès.` });
    } catch {
      setToast({ message: "Échec de l'ajout du modèle — veuillez réessayer.", variant: "error" });
    } finally {
      setSavingModele(false);
    }
  };

  const openEditModele = (m: ModeleDocument) => {
    setEditModele(m);
    setEditModeleForm({ nom: m.nom, categorie: m.categorie, file: null });
  };

  const handleEditModeleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const dataUrl = await readFileAsDataUrl(file);
    setEditModeleForm((p) => ({ ...p, file: { fileName: file.name, dataUrl } }));
  };

  const handleSaveEditModele = async () => {
    if (!editModele || !editModeleForm.nom.trim()) return;
    setSavingEditModele(true);
    try {
      const updated = await modeleApi.updateModele(editModele.id, {
        nom: editModeleForm.nom.trim(),
        categorie: editModeleForm.categorie,
        fileName: editModeleForm.file?.fileName,
        fileDataUrl: editModeleForm.file?.dataUrl,
      });
      setModeles((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
      setEditModele(null);
      setToast({ message: `Modèle "${updated.nom}" mis à jour avec succès.` });
    } catch {
      setToast({ message: "Échec de la mise à jour du modèle — veuillez réessayer.", variant: "error" });
    } finally {
      setSavingEditModele(false);
    }
  };

  const handleDeleteModele = async () => {
    if (!deleteModeleTarget) return;
    setDeletingModele(true);
    try {
      await modeleApi.deleteModele(deleteModeleTarget.id);
      setModeles((prev) => prev.filter((m) => m.id !== deleteModeleTarget.id));
      setToast({ message: `Modèle "${deleteModeleTarget.nom}" supprimé avec succès.` });
      setDeleteModeleTarget(null);
    } catch {
      setToast({ message: "Échec de la suppression — veuillez réessayer.", variant: "error" });
    } finally {
      setDeletingModele(false);
    }
  };

  return (
    <div className="flex gap-5">
      {/* Left nav */}
      <div style={{ width: 220, flexShrink: 0 }}>
        <div className="rounded-xl overflow-hidden" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
          {NAV_ITEMS.map((item, idx) => {
            const Icon = item.icon;
            const isActive = activeSection === item.key;
            return (
              <button key={item.key} onClick={() => setActiveSection(item.key)}
                className="w-full flex items-center justify-between px-4 py-3"
                style={{ background: isActive ? "#fff5f0" : "transparent",
                  borderBottom: idx < NAV_ITEMS.length - 1 ? "1px solid #f5f5f5" : "none",
                  borderLeft: `3px solid ${isActive ? "#e67e22" : "transparent"}`,
                  cursor: "pointer" }}>
                <div className="flex items-center gap-3">
                  <Icon size={16} style={{ color: isActive ? "#e67e22" : "#888" }} />
                  <span style={{ color: isActive ? "#e67e22" : "#555", fontSize: "0.875rem", fontWeight: isActive ? 600 : 400 }}>{item.label}</span>
                </div>
                <ChevronRight size={14} style={{ color: isActive ? "#e67e22" : "#ccc" }} />
              </button>
            );
          })}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1">

        {/* PROFIL */}
        {activeSection === "profil" && (
          <div className="flex flex-col gap-4">
            <div className="rounded-xl p-5" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
              <h3 style={{ color: "#2c3e50", fontWeight: 600, marginBottom: 16 }}>Profil utilisateur</h3>
              {!profile ? (
                <p style={{ color: "#999", fontSize: "0.8125rem" }}>Chargement…</p>
              ) : (
                <>
                  <div className="flex items-center gap-4 mb-5">
                    <div className="flex items-center justify-center rounded-full" style={{ width: 64, height: 64, background: "#e67e22" }}>
                      <span style={{ color: "white", fontSize: "1.25rem", fontWeight: 700 }}>
                        {profile.nom.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <div style={{ color: "#2c3e50", fontWeight: 700, fontSize: "1rem" }}>{profile.nom}</div>
                      <div style={{ color: "#888", fontSize: "0.8125rem" }}>{profile.email} · {ROLE_LABELS[profile.role] ?? profile.role}</div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label style={{ display: "block", color: "#555", fontSize: "0.8125rem", fontWeight: 500, marginBottom: 5 }}>Nom complet</label>
                      <input value={profileForm.nom} onChange={e => setProfileForm(p => ({ ...p, nom: e.target.value }))} className="w-full rounded-lg outline-none"
                        style={{ padding: "8px 12px", border: "1.5px solid #f5f5f5", fontSize: "0.875rem", color: "#2c3e50", background: "#fcfcfc" }}
                        onFocus={e => (e.target.style.borderColor = "#e67e22")} onBlur={e => (e.target.style.borderColor = "#f5f5f5")} />
                    </div>
                    <div>
                      <label style={{ display: "block", color: "#555", fontSize: "0.8125rem", fontWeight: 500, marginBottom: 5 }}>Email institutionnel</label>
                      <input value={profile.email} disabled className="w-full rounded-lg outline-none"
                        style={{ padding: "8px 12px", border: "1.5px solid #f5f5f5", fontSize: "0.875rem", color: "#999", background: "#f5f5f5", cursor: "not-allowed" }} />
                    </div>
                    <div>
                      <label style={{ display: "block", color: "#555", fontSize: "0.8125rem", fontWeight: 500, marginBottom: 5 }}>Téléphone</label>
                      <input value={profileForm.telephone} onChange={e => setProfileForm(p => ({ ...p, telephone: e.target.value }))} placeholder="Ex : +225 01 02 03 04" className="w-full rounded-lg outline-none"
                        style={{ padding: "8px 12px", border: "1.5px solid #f5f5f5", fontSize: "0.875rem", color: "#2c3e50", background: "#fcfcfc" }}
                        onFocus={e => (e.target.style.borderColor = "#e67e22")} onBlur={e => (e.target.style.borderColor = "#f5f5f5")} />
                    </div>
                    <div>
                      <label style={{ display: "block", color: "#555", fontSize: "0.8125rem", fontWeight: 500, marginBottom: 5 }}>Rôle</label>
                      <input value={ROLE_LABELS[profile.role] ?? profile.role} disabled className="w-full rounded-lg outline-none"
                        style={{ padding: "8px 12px", border: "1.5px solid #f5f5f5", fontSize: "0.875rem", color: "#999", background: "#f5f5f5", cursor: "not-allowed" }} />
                    </div>
                  </div>
                  <Button onClick={handleSaveProfile} disabled={savingProfile || !profileForm.nom.trim()} style={{ marginTop: 16 }}>
                    {savingProfile ? "Enregistrement…" : "Enregistrer les modifications"}
                  </Button>
                </>
              )}
            </div>
          </div>
        )}

        {/* UTILISATEURS */}
        {activeSection === "utilisateurs" && (
          <div className="flex flex-col gap-4">
            <div className="rounded-xl overflow-hidden" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
              <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: "1px solid #f5f5f5" }}>
                <h3 style={{ color: "#2c3e50", fontWeight: 600 }}>Gestion des utilisateurs</h3>
                <button onClick={() => setShowAddUser((p) => !p)} className="flex items-center gap-2 rounded-lg px-3 py-2"
                  style={{ background: "#e67e22", color: "white", border: "none", fontSize: "0.8125rem", fontWeight: 500, cursor: "pointer" }}>
                  {showAddUser ? <X size={14} /> : <Plus size={14} />} {showAddUser ? "Annuler" : "Ajouter un utilisateur"}
                </button>
              </div>

              {showAddUser && (
                <div className="grid grid-cols-2 gap-3 px-5 py-4" style={{ background: "#fcfcfc", borderBottom: "1px solid #f5f5f5" }}>
                  <input value={newUser.nom} onChange={e => setNewUser(p => ({ ...p, nom: e.target.value }))} placeholder="Nom complet"
                    className="rounded-lg outline-none" style={{ padding: "8px 12px", border: "1.5px solid #f5f5f5", fontSize: "0.875rem", background: "white" }} />
                  <input value={newUser.email} onChange={e => setNewUser(p => ({ ...p, email: e.target.value }))} placeholder="Email institutionnel" type="email"
                    className="rounded-lg outline-none" style={{ padding: "8px 12px", border: "1.5px solid #f5f5f5", fontSize: "0.875rem", background: "white" }} />
                  <select value={newUser.role} onChange={e => setNewUser(p => ({ ...p, role: e.target.value }))}
                    className="rounded-lg outline-none" style={{ padding: "8px 12px", border: "1.5px solid #f5f5f5", fontSize: "0.875rem", background: "white" }}>
                    {Object.entries(ROLE_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                  </select>
                  <input value={newUser.password} onChange={e => setNewUser(p => ({ ...p, password: e.target.value }))} placeholder="Mot de passe (8 caractères min.)" type="password"
                    className="rounded-lg outline-none" style={{ padding: "8px 12px", border: "1.5px solid #f5f5f5", fontSize: "0.875rem", background: "white" }} />
                  <button onClick={handleAddUser} disabled={savingUser} className="col-span-2 rounded-lg px-4 py-2"
                    style={{ background: "#e67e22", color: "white", border: "none", fontSize: "0.8125rem", fontWeight: 600, cursor: savingUser ? "not-allowed" : "pointer", width: "fit-content" }}>
                    {savingUser ? "Création…" : "Créer l'utilisateur"}
                  </button>
                </div>
              )}

              <table className="w-full" style={{ borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "#fcfcfc" }}>
                    {["Utilisateur", "Email", "Rôle", "Statut", "Actions"].map(h => (
                      <th key={h} className="text-left px-4 py-3" style={{ fontSize: "0.6875rem", fontWeight: 600, color: "#888", textTransform: "uppercase" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id} style={{ borderTop: "1px solid #f5f5f5" }}>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="flex items-center justify-center rounded-full" style={{ width: 30, height: 30, background: "#e67e22" }}>
                            <span style={{ color: "white", fontSize: "0.625rem", fontWeight: 700 }}>{u.nom.split(" ").map(w => w[0]).slice(0,2).join("")}</span>
                          </div>
                          <span style={{ color: "#2c3e50", fontSize: "0.875rem", fontWeight: 500 }}>{u.nom}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5"><span style={{ color: "#888", fontSize: "0.8125rem" }}>{u.email}</span></td>
                      <td className="px-4 py-3.5">
                        <select
                          value={u.role}
                          disabled={savingRoleId === u.id}
                          onChange={e => handleRoleChange(u.id, e.target.value)}
                          className="rounded-full outline-none"
                          style={{
                            padding: "5px 10px",
                            border: "1px solid #ffe4cc",
                            background: "#fff5f0",
                            color: "#e67e22",
                            fontSize: "0.75rem",
                            fontWeight: 500,
                            cursor: savingRoleId === u.id ? "not-allowed" : "pointer",
                            appearance: "none",
                          }}
                        >
                          {Object.entries(ROLE_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                        </select>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1" style={{ background: u.actif ? "#f0fdf4" : "#f5f5f5", color: u.actif ? "#27ae60" : "#666", fontSize: "0.75rem", fontWeight: 500 }}>
                          <span className="rounded-full" style={{ width: 5, height: 5, background: u.actif ? "#27ae60" : "#999", display: "inline-block" }} />
                          {u.actif ? "Actif" : "Inactif"}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <button onClick={() => handleToggleActif(u.id)} style={{ background: "none", border: "none", color: u.actif ? "#EF4444" : "#27ae60", fontSize: "0.8125rem", cursor: "pointer" }}>
                          {u.actif ? "Désactiver" : "Activer"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* NOTIFICATIONS */}
        {activeSection === "notifications" && (
          <div className="rounded-xl p-5" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
            <h3 style={{ color: "#2c3e50", fontWeight: 600, marginBottom: 16 }}>Préférences de notification</h3>
            {!notifPrefs ? (
              <p style={{ color: "#999", fontSize: "0.8125rem" }}>Chargement…</p>
            ) : (
              <div className="flex flex-col gap-2">
                {NOTIF_ITEMS.map(n => (
                  <div key={n.key} className="flex items-center justify-between rounded-xl px-4 py-3.5" style={{ border: "1px solid #f5f5f5", background: "#FAFBFC" }}>
                    <div>
                      <div style={{ color: "#2c3e50", fontSize: "0.875rem", fontWeight: 500 }}>{n.label}</div>
                      <div style={{ color: "#999", fontSize: "0.8125rem", marginTop: 2 }}>{n.description}</div>
                    </div>
                    <Toggle
                      checked={notifPrefs[n.key]}
                      onChange={() => handleToggleNotifPref(n.key)}
                      disabled={savingNotifKey === n.key}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* MODÈLES */}
        {activeSection === "modeles" && (
          <div className="rounded-xl overflow-hidden" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
            <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: "1px solid #f5f5f5" }}>
              <h3 style={{ color: "#2c3e50", fontWeight: 600 }}>Modèles de documents</h3>
              <button onClick={() => setShowAddModele((p) => !p)} className="flex items-center gap-2 rounded-lg px-3 py-2"
                style={{ background: "#e67e22", color: "white", border: "none", fontSize: "0.8125rem", fontWeight: 500, cursor: "pointer" }}>
                {showAddModele ? <X size={14} /> : <Plus size={14} />} {showAddModele ? "Annuler" : "Ajouter un modèle"}
              </button>
            </div>

            {showAddModele && (
              <div className="grid grid-cols-2 gap-3 px-5 py-4" style={{ background: "#fcfcfc", borderBottom: "1px solid #f5f5f5" }}>
                <input value={newModele.nom} onChange={e => setNewModele(p => ({ ...p, nom: e.target.value }))} placeholder="Nom du modèle"
                  className="rounded-lg outline-none" style={{ padding: "8px 12px", border: "1.5px solid #f5f5f5", fontSize: "0.875rem", background: "white" }} />
                <select value={newModele.categorie} onChange={e => setNewModele(p => ({ ...p, categorie: e.target.value }))}
                  className="rounded-lg outline-none" style={{ padding: "8px 12px", border: "1.5px solid #f5f5f5", fontSize: "0.875rem", background: "white" }}>
                  {MODELE_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <div className="col-span-2">
                  {newModele.file ? (
                    <div className="flex items-center gap-3 rounded-lg px-4 py-2.5" style={{ border: "1px solid #27ae60", background: "#f0fdf4" }}>
                      <FileText size={14} style={{ color: "#27ae60" }} />
                      <span style={{ color: "#27ae60", fontSize: "0.8125rem", fontWeight: 500, flex: 1 }}>{newModele.file.fileName}</span>
                      <button onClick={() => setNewModele(p => ({ ...p, file: null }))} style={{ background: "none", border: "none", cursor: "pointer", display: "flex" }}>
                        <Trash2 size={13} style={{ color: "#EF4444" }} />
                      </button>
                    </div>
                  ) : (
                    <label className="flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 cursor-pointer" style={{ background: "white", border: "1.5px dashed #cbd5e1", color: "#475569", fontSize: "0.8125rem", fontWeight: 600 }}>
                      <UploadCloud size={14} /> Choisir un fichier
                      <input type="file" className="hidden" onChange={handleNewModeleFile} />
                    </label>
                  )}
                </div>
                <Button onClick={handleAddModele} disabled={savingModele} style={{ width: "fit-content" }}>
                  {savingModele ? "Ajout…" : "Ajouter le modèle"}
                </Button>
              </div>
            )}

            {modeles.length === 0 ? (
              <p style={{ color: "#999", fontSize: "0.8125rem", padding: "24px 20px", textAlign: "center" }}>Aucun modèle de document pour le moment.</p>
            ) : (
              <table className="w-full" style={{ borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "#fcfcfc" }}>
                    {["Modèle", "Catégorie", "Dernière modification", "Actions"].map(h => (
                      <th key={h} className="text-left px-4 py-3" style={{ fontSize: "0.6875rem", fontWeight: 600, color: "#888", textTransform: "uppercase" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {modeles.map(m => (
                    <tr key={m.id} style={{ borderTop: "1px solid #f5f5f5" }}>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <FileText size={14} style={{ color: "#e67e22", flexShrink: 0 }} />
                          <span style={{ color: "#2c3e50", fontSize: "0.875rem", fontWeight: 500 }}>{m.nom}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5"><span className="rounded-full px-2.5 py-1" style={{ background: "#fff5f0", color: "#e67e22", fontSize: "0.75rem", fontWeight: 500 }}>{m.categorie}</span></td>
                      <td className="px-4 py-3.5"><span style={{ color: "#888", fontSize: "0.8125rem" }}>{new Date(m.updatedAt).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" })}</span></td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <button onClick={() => setPreviewModele(m)} className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5" style={{ background: "#fcfcfc", border: "1px solid #f5f5f5", color: "#666", fontSize: "0.75rem", cursor: "pointer" }}>
                            <Eye size={12} /> Prévisualiser
                          </button>
                          <button onClick={() => openEditModele(m)} className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5" style={{ background: "#fff5f0", border: "none", color: "#e67e22", fontSize: "0.75rem", fontWeight: 500, cursor: "pointer" }}>
                            <Pencil size={12} /> Modifier
                          </button>
                          <button onClick={() => setDeleteModeleTarget(m)} className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5" style={{ background: "#fef2f2", border: "none", color: "#dc2626", fontSize: "0.75rem", fontWeight: 500, cursor: "pointer" }}>
                            <Trash2 size={12} /> Supprimer
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* SÉCURITÉ */}
        {activeSection === "securite" && (
          <div className="flex flex-col gap-4">
            <div className="rounded-xl p-5" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
              <h3 style={{ color: "#2c3e50", fontWeight: 600, marginBottom: 16 }}>Changement de mot de passe</h3>
              <div className="flex flex-col gap-3" style={{ maxWidth: 400 }}>
                {([
                  { label: "Mot de passe actuel", key: "current" as const },
                  { label: "Nouveau mot de passe", key: "next" as const },
                  { label: "Confirmer le nouveau mot de passe", key: "confirm" as const },
                ]).map(({ label, key }, i) => (
                  <div key={key}>
                    <label style={{ display: "block", color: "#555", fontSize: "0.8125rem", fontWeight: 500, marginBottom: 5 }}>{label}</label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        value={pwdForm[key]}
                        onChange={e => setPwdForm(p => ({ ...p, [key]: e.target.value }))}
                        placeholder="••••••••••"
                        className="w-full rounded-lg outline-none"
                        style={{ padding: "8px 36px 8px 12px", border: "1.5px solid #f5f5f5", fontSize: "0.875rem", background: "#fcfcfc" }}
                        onFocus={e => (e.target.style.borderColor = "#e67e22")} onBlur={e => (e.target.style.borderColor = "#f5f5f5")} />
                      {i === 0 && (
                        <button onClick={() => setShowPassword(!showPassword)} style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#999" }}>
                          {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                <Button onClick={handleUpdatePassword} disabled={savingPwd} style={{ marginTop: 8, width: "fit-content" }}>
                  {savingPwd ? "Mise à jour…" : "Mettre à jour le mot de passe"}
                </Button>
              </div>
            </div>
            <div className="rounded-xl p-5" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
              <h3 style={{ color: "#2c3e50", fontWeight: 600, marginBottom: 14 }}>Sessions actives</h3>
              {sessions.length === 0 ? (
                <p style={{ color: "#999", fontSize: "0.8125rem" }}>Chargement…</p>
              ) : (
                <div className="flex flex-col gap-2">
                  {sessions.map(s => {
                    const lastActivity = s.lastUsedAt ?? s.createdAt;
                    return (
                      <div key={s.id} className="flex items-center justify-between rounded-xl px-4 py-3" style={{ background: s.current ? "#F0F7FF" : "#fcfcfc", border: `1px solid ${s.current ? "#ffe4cc" : "#f5f5f5"}` }}>
                        <div className="flex items-center gap-3">
                          <div className="rounded-full" style={{ width: 8, height: 8, background: s.current ? "#27ae60" : "#999" }} />
                          <div>
                            <div style={{ color: "#2c3e50", fontSize: "0.875rem", fontWeight: 500 }}>{s.device}</div>
                            <div style={{ color: "#999", fontSize: "0.75rem" }}>
                              {s.current ? "Actif maintenant" : `Dernière activité le ${new Date(lastActivity).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" })} à ${new Date(lastActivity).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}`}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {s.current ? (
                            <span className="rounded-full px-2 py-0.5" style={{ background: "#f0fdf4", color: "#27ae60", fontSize: "0.6875rem", fontWeight: 500 }}>Session actuelle</span>
                          ) : (
                            <button
                              onClick={() => handleRevokeSession(s.id)}
                              disabled={revokingSessionId === s.id}
                              title="Révoquer cette session"
                              style={{ background: "none", border: "none", cursor: revokingSessionId === s.id ? "not-allowed" : "pointer", color: "#EF4444", opacity: revokingSessionId === s.id ? 0.5 : 1 }}
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* À PROPOS */}
        {activeSection === "a-propos" && (
          <div className="rounded-xl p-6" style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
            <div className="flex items-center gap-4 mb-6">
              <div className="flex items-center justify-center rounded-xl" style={{ width: 56, height: 56, background: "#2c3e50" }}>
                <Shield size={24} color="white" />
              </div>
              <div>
                <div style={{ color: "#2c3e50", fontSize: "1.25rem", fontWeight: 700 }}>IG Digital</div>
                <div style={{ color: "#888", fontSize: "0.875rem" }}>Plateforme institutionnelle — Inspection Générale</div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 mb-6">
              {[
                { label: "Version", value: "2.1.0" },
                { label: "Environnement", value: "Production" },
                { label: "Dernière mise à jour", value: "17 mai 2026" },
                { label: "Licence", value: "Institutionnel — Usage interne" },
              ].map(item => (
                <div key={item.label} className="rounded-xl px-4 py-3" style={{ background: "#fcfcfc", border: "1px solid #f5f5f5" }}>
                  <div style={{ color: "#999", fontSize: "0.6875rem", fontWeight: 500, textTransform: "uppercase" }}>{item.label}</div>
                  <div style={{ color: "#2c3e50", fontSize: "0.875rem", fontWeight: 600 }}>{item.value}</div>
                </div>
              ))}
            </div>
            <div className="flex flex-col gap-2">
              {[
                "Gestion des missions d'inspection",
                "Dialogue avec les organisations syndicales",
                "Procédures de passation de service",
                "Module inspecteurs et structures",
                "Archivage institutionnel sécurisé",
              ].map(feature => (
                <div key={feature} className="flex items-center gap-2">
                  <CheckCircle2 size={14} style={{ color: "#27ae60" }} />
                  <span style={{ color: "#555", fontSize: "0.875rem" }}>{feature}</span>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* Prévisualisation d'un modèle de document */}
      {previewModele && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)" }}
          onClick={(e) => { if (e.target === e.currentTarget) setPreviewModele(null); }}
        >
          <div className="relative w-full rounded-2xl overflow-hidden flex flex-col" style={{ maxWidth: 720, maxHeight: "88vh", background: "white", boxShadow: "0 24px 64px rgba(0,0,0,0.25)" }}>
            <div className="flex items-center justify-between px-6 py-4 flex-shrink-0" style={{ background: "#e67e22", color: "white" }}>
              <div className="flex items-center gap-3 min-w-0">
                <FileText size={18} style={{ flexShrink: 0 }} />
                <div className="min-w-0">
                  <div style={{ fontWeight: 700, fontSize: "0.9375rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{previewModele.nom}</div>
                  <div style={{ fontSize: "0.75rem", opacity: 0.85 }}>{previewModele.categorie} · {previewModele.fileName}</div>
                </div>
              </div>
              <button onClick={() => setPreviewModele(null)} style={{ background: "rgba(255,255,255,0.2)", border: "none", borderRadius: 8, padding: 6, cursor: "pointer", color: "white", display: "flex", flexShrink: 0 }}>
                <X size={18} />
              </button>
            </div>
            <div className="overflow-auto flex-1 p-4" style={{ background: "#fafafa" }}>
              {!previewModele.dataUrl ? (
                <p style={{ color: "#94a3b8", fontSize: "0.875rem", textAlign: "center", padding: "40px 0" }}>Aucun fichier associé à ce modèle.</p>
              ) : previewModele.mimeType?.startsWith("image/") ? (
                <img src={previewModele.dataUrl} alt={previewModele.nom} style={{ maxWidth: "100%", display: "block", margin: "0 auto" }} />
              ) : previewModele.mimeType === "application/pdf" ? (
                <iframe src={previewModele.dataUrl} title={previewModele.nom} style={{ width: "100%", height: "60vh", border: "none", background: "white" }} />
              ) : (
                <div className="flex flex-col items-center gap-3 py-10">
                  <FileText size={32} style={{ color: "#cbd5e1" }} />
                  <p style={{ color: "#94a3b8", fontSize: "0.875rem" }}>Aperçu non disponible pour ce type de fichier.</p>
                  <a href={previewModele.dataUrl} download={previewModele.fileName ?? undefined}
                    className="flex items-center gap-2 rounded-lg px-4 py-2" style={{ background: "#fff5f0", color: "#e67e22", fontSize: "0.8125rem", fontWeight: 600, textDecoration: "none" }}>
                    <Download size={14} /> Télécharger le fichier
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modification d'un modèle de document */}
      {editModele && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)" }}
          onClick={(e) => { if (e.target === e.currentTarget) setEditModele(null); }}
        >
          <div className="relative w-full rounded-2xl overflow-hidden flex flex-col" style={{ maxWidth: 480, background: "white", boxShadow: "0 24px 64px rgba(0,0,0,0.25)" }}>
            <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom: "1px solid #f0f0f0" }}>
              <h3 style={{ color: "#2c3e50", fontWeight: 700, fontSize: "1rem" }}>Modifier le modèle</h3>
              <button onClick={() => setEditModele(null)} style={{ background: "none", border: "none", cursor: "pointer", display: "flex", color: "#888" }}>
                <X size={18} />
              </button>
            </div>
            <div className="flex flex-col gap-3 p-6">
              <div>
                <label style={{ display: "block", color: "#555", fontSize: "0.8125rem", fontWeight: 500, marginBottom: 5 }}>Nom du modèle</label>
                <input value={editModeleForm.nom} onChange={e => setEditModeleForm(p => ({ ...p, nom: e.target.value }))} className="w-full rounded-lg outline-none"
                  style={{ padding: "8px 12px", border: "1.5px solid #f5f5f5", fontSize: "0.875rem", background: "#fcfcfc" }} />
              </div>
              <div>
                <label style={{ display: "block", color: "#555", fontSize: "0.8125rem", fontWeight: 500, marginBottom: 5 }}>Catégorie</label>
                <select value={editModeleForm.categorie} onChange={e => setEditModeleForm(p => ({ ...p, categorie: e.target.value }))}
                  className="w-full rounded-lg outline-none" style={{ padding: "8px 12px", border: "1.5px solid #f5f5f5", fontSize: "0.875rem", background: "#fcfcfc" }}>
                  {MODELE_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label style={{ display: "block", color: "#555", fontSize: "0.8125rem", fontWeight: 500, marginBottom: 5 }}>Fichier</label>
                {editModeleForm.file ? (
                  <div className="flex items-center gap-3 rounded-lg px-4 py-2.5" style={{ border: "1px solid #27ae60", background: "#f0fdf4" }}>
                    <FileText size={14} style={{ color: "#27ae60" }} />
                    <span style={{ color: "#27ae60", fontSize: "0.8125rem", fontWeight: 500, flex: 1 }}>{editModeleForm.file.fileName}</span>
                    <button onClick={() => setEditModeleForm(p => ({ ...p, file: null }))} style={{ background: "none", border: "none", cursor: "pointer", display: "flex" }}>
                      <Trash2 size={13} style={{ color: "#EF4444" }} />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <span style={{ color: "#64748b", fontSize: "0.8125rem", flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{editModele.fileName ?? "Aucun fichier"}</span>
                    <label className="flex items-center gap-2 rounded-lg px-3 py-1.5 cursor-pointer flex-shrink-0" style={{ background: "white", border: "1.5px solid #cbd5e1", color: "#475569", fontSize: "0.8125rem", fontWeight: 600 }}>
                      <UploadCloud size={14} /> Remplacer
                      <input type="file" className="hidden" onChange={handleEditModeleFile} />
                    </label>
                  </div>
                )}
              </div>
              <div className="flex items-center justify-end gap-2 mt-2">
                <Button variant="ghost" onClick={() => setEditModele(null)}>Annuler</Button>
                <Button onClick={handleSaveEditModele} disabled={savingEditModele || !editModeleForm.nom.trim()}>
                  {savingEditModele ? "Enregistrement…" : "Enregistrer"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!deleteModeleTarget}
        title="Supprimer ce modèle ?"
        message={deleteModeleTarget ? `Le modèle "${deleteModeleTarget.nom}" sera définitivement supprimé. Cette action est irréversible.` : ""}
        confirmLabel={deletingModele ? "Suppression…" : "Supprimer"}
        cancelLabel="Annuler"
        onConfirm={handleDeleteModele}
        onCancel={() => setDeleteModeleTarget(null)}
      />

      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
    </div>
  );
}


