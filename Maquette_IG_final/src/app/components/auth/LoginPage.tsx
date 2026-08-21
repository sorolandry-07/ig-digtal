import { useState } from "react";
import { Eye, EyeOff, Shield, Lock, Mail, ArrowRight } from "lucide-react";
import type { NavigateFn } from "../../App";
import { useApp } from "../../context/AppContext";
import { apiClient, ApiError } from "../../services/apiClient";

interface LoginPageProps {
  navigate: NavigateFn;
}

export function LoginPage({ navigate }: LoginPageProps) {
  const { login } = useApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [emailFocused, setEmailFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailError("");
    setLoading(true);

    try {
      const apiUser = await apiClient.login(email.trim().toLowerCase(), password);
      login(apiUser);
      if (apiUser.role === "inspector") navigate("dashboard-inspector");
      else if (apiUser.role === "structure") navigate("dashboard-structure");
      else if (apiUser.role === "syndicat") navigate("dashboard-syndicat");
      else if (apiUser.role === "dircab") navigate("dashboard-dircab");
      else if (apiUser.role === "prefet") navigate("dashboard-prefet");
      else navigate("dashboard");
    } catch (err) {
      setEmailError(err instanceof ApiError ? err.message : "Impossible de contacter le serveur. Réessayez.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col relative overflow-hidden"
      style={{
        background: "linear-gradient(160deg, #24313d 0%, #2c3e50 45%, #26333f 100%)",
      }}
    >
      {/* Ambient background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute rounded-full"
          style={{
            width: 620,
            height: 620,
            top: -260,
            right: -180,
            background: "radial-gradient(circle, rgba(230, 126, 34,0.16) 0%, rgba(230, 126, 34,0) 70%)",
            filter: "blur(4px)",
          }}
        />
        <div
          className="absolute rounded-full"
          style={{
            width: 520,
            height: 520,
            bottom: -220,
            left: -180,
            background: "radial-gradient(circle, rgba(39,174,96,0.12) 0%, rgba(39,174,96,0) 70%)",
            filter: "blur(4px)",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: "radial-gradient(rgba(255,255,255,0.05) 1px, transparent 1px)",
            backgroundSize: "34px 34px",
            maskImage: "radial-gradient(circle at 50% 35%, black 0%, transparent 75%)",
            WebkitMaskImage: "radial-gradient(circle at 50% 35%, black 0%, transparent 75%)",
          }}
        />
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col items-center justify-center relative z-10 px-4 py-10">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8" style={{ animation: "loginFadeUp 500ms ease-out" }}>
          <div
            className="flex items-center justify-center rounded-2xl mb-4"
            style={{
              width: 60,
              height: 60,
              background: "linear-gradient(135deg, #e67e22 0%, #d35400 100%)",
              boxShadow: "0 10px 30px rgba(230, 126, 34,0.4)",
            }}
          >
            <Shield size={26} color="white" />
          </div>
          <h1
            className="text-center"
            style={{ color: "white", fontSize: "1.875rem", fontWeight: 700, lineHeight: 1.2, letterSpacing: "-0.02em" }}
          >
            IG Digital
          </h1>
          <p style={{ color: "#94a3b8", fontSize: "0.8125rem", marginTop: 6, letterSpacing: "0.12em", fontWeight: 500 }}>
            INSPECTION GÉNÉRALE
          </p>
          <div
            className="mt-3"
            style={{ width: 36, height: 3, borderRadius: 2, background: "linear-gradient(90deg, #e67e22, #27ae60)" }}
          />
        </div>

        {/* Login card */}
        <div
          className="w-full rounded-2xl p-6 sm:p-8"
          style={{
            maxWidth: 420,
            background: "rgba(255,255,255,0.98)",
            boxShadow: "0 30px 70px rgba(0,0,0,0.35)",
            animation: "loginFadeUp 550ms ease-out 60ms both",
          }}
        >
          <h2 style={{ color: "#1f2937", fontSize: "1.1875rem", fontWeight: 700, marginBottom: 4, letterSpacing: "-0.01em" }}>
            Connexion à votre espace
          </h2>
          <p style={{ color: "#94a3b8", fontSize: "0.8125rem", marginBottom: 26 }}>
            Renseignez vos identifiants institutionnels pour continuer
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {/* Email field */}
            <div>
              <label style={{ display: "block", color: "#475569", fontSize: "0.8125rem", fontWeight: 600, marginBottom: 6 }}>
                Adresse email institutionnelle
              </label>
              <div className="relative">
                <div className="absolute flex items-center justify-center" style={{ left: 13, top: "50%", transform: "translateY(-50%)" }}>
                  <Mail size={16} style={{ color: emailFocused ? "#e67e22" : "#94a3b8", transition: "color 150ms ease" }} />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (emailError) setEmailError("");
                  }}
                  onFocus={() => setEmailFocused(true)}
                  onBlur={() => setEmailFocused(false)}
                  placeholder="Entrez votre adresse email"
                  required
                  className="w-full rounded-xl outline-none"
                  style={{
                    paddingLeft: 42,
                    paddingRight: 14,
                    paddingTop: 11,
                    paddingBottom: 11,
                    border: emailError ? "1.5px solid #ef4444" : emailFocused ? "1.5px solid #e67e22" : "1.5px solid #e5e7eb",
                    boxShadow: emailFocused && !emailError ? "0 0 0 4px rgba(230, 126, 34,0.12)" : "none",
                    fontSize: "0.875rem",
                    color: "#1f2937",
                    background: "#fafafa",
                    transition: "border-color 150ms ease, box-shadow 150ms ease",
                  }}
                />
              </div>
              {emailError && (
                <p className="mt-2" style={{ color: "#ef4444", fontSize: "0.75rem", fontWeight: 500, lineHeight: 1.5 }}>
                  {emailError}
                </p>
              )}
            </div>

            {/* Password field */}
            <div>
              <label style={{ display: "block", color: "#475569", fontSize: "0.8125rem", fontWeight: 600, marginBottom: 6 }}>
                Mot de passe
              </label>
              <div className="relative">
                <div className="absolute flex items-center justify-center" style={{ left: 13, top: "50%", transform: "translateY(-50%)" }}>
                  <Lock size={16} style={{ color: passwordFocused ? "#e67e22" : "#94a3b8", transition: "color 150ms ease" }} />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onFocus={() => setPasswordFocused(true)}
                  onBlur={() => setPasswordFocused(false)}
                  placeholder="••••••••"
                  required
                  className="w-full rounded-xl outline-none"
                  style={{
                    paddingLeft: 42,
                    paddingRight: 44,
                    paddingTop: 11,
                    paddingBottom: 11,
                    border: passwordFocused ? "1.5px solid #e67e22" : "1.5px solid #e5e7eb",
                    boxShadow: passwordFocused ? "0 0 0 4px rgba(230, 126, 34,0.12)" : "none",
                    fontSize: "0.875rem",
                    color: "#1f2937",
                    background: "#fafafa",
                    transition: "border-color 150ms ease, box-shadow 150ms ease",
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                  className="absolute flex items-center justify-center rounded-lg"
                  style={{ right: 8, top: "50%", transform: "translateY(-50%)", width: 28, height: 28, background: "none", border: "none", cursor: "pointer" }}
                >
                  {showPassword ? <EyeOff size={16} style={{ color: "#94a3b8" }} /> : <Eye size={16} style={{ color: "#94a3b8" }} />}
                </button>
              </div>
            </div>

            {/* Forgot password */}
            <div className="flex justify-end -mt-1">
              <button
                type="button"
                style={{ background: "none", border: "none", color: "#e67e22", fontSize: "0.8125rem", cursor: "pointer", fontWeight: 600 }}
              >
                Mot de passe oublié ?
              </button>
            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl flex items-center justify-center gap-2 mt-1"
              style={{
                padding: "12px 20px",
                background: loading ? "#cbd5e1" : "linear-gradient(135deg, #e67e22 0%, #d35400 100%)",
                color: "white",
                fontSize: "0.9375rem",
                fontWeight: 700,
                cursor: loading ? "not-allowed" : "pointer",
                border: "none",
                boxShadow: loading ? "none" : "0 8px 20px rgba(230, 126, 34,0.32)",
              }}
            >
              {loading ? (
                <>
                  <div className="rounded-full border-2 border-white border-t-transparent animate-spin" style={{ width: 16, height: 16 }} />
                  Connexion en cours…
                </>
              ) : (
                <>
                  Se connecter
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      {/* Footer */}
      <footer className="relative z-10 px-4 py-5 text-center">
        <p style={{ color: "rgba(148,163,184,0.6)", fontSize: "0.75rem" }}>
          Inspection Générale © 2026 — Accès réservé aux agents autorisés
        </p>
      </footer>

      <style>{`
        @keyframes loginFadeUp {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
