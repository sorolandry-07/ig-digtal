import { Check } from "lucide-react";

export const WIZARD_STEPS = [
  "Déclenchement",
  "Équipe",
  "Planification",
  "Notification",
];

export const ORG_STEPS = [
  "Réception",
  "Attribution",
  "Désignation",
  "Historique",
  "Planification",
  "Rencontre",
  "Compte rendu",
];

export const PASSATION_STEPS = [
  "Saisine",
  "Préparation",
  "Programmation",
  "Réalisation",
  "Procès-verbal",
  "Transmission",
];

interface WizardProgressProps {
  currentStep: number; // 0-indexed
  steps?: string[];
}

export function WizardProgress({ currentStep, steps = WIZARD_STEPS }: WizardProgressProps) {
  const boundedCurrentStep = Math.min(Math.max(currentStep, 0), steps.length - 1);

  return (
    <div
      className="flex items-center rounded-xl px-5 py-4 mb-5"
      style={{ background: "white", border: "1px solid #f5f5f5", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}
    >
      {steps.map((step, i) => {
        const done = i < boundedCurrentStep;
        const active = i === boundedCurrentStep;

        return (
          <div key={step} className="flex items-center flex-1 min-w-0">
            {/* Step */}
            <div className="flex flex-col items-center" style={{ minWidth: 0 }}>
              <div
                className="flex items-center justify-center rounded-full flex-shrink-0"
                style={{
                  width: active ? 30 : 28,
                  height: active ? 30 : 28,
                  background: done ? "#27ae60" : active ? "#e67e22" : "#f5f5f5",
                  border: active ? "2px solid #e67e22" : done ? "none" : "2px solid #f5f5f5",
                  boxShadow: active ? "0 0 0 4px rgba(230, 126, 34,0.14)" : done ? "0 2px 6px rgba(39,174,96,0.25)" : "none",
                  transition: "all 0.2s ease",
                }}
              >
                {done ? (
                  <Check size={14} color="white" strokeWidth={3} />
                ) : (
                  <span
                    style={{
                      fontSize: "0.6875rem",
                      fontWeight: 700,
                      color: active ? "white" : "#999",
                    }}
                  >
                    {i + 1}
                  </span>
                )}
              </div>
              <span
                className="mt-1.5 text-center"
                style={{
                  fontSize: "0.6875rem",
                  fontWeight: active ? 600 : 400,
                  color: done ? "#27ae60" : active ? "#e67e22" : "#999",
                  maxWidth: 100,
                  lineHeight: 1.3,
                  transition: "color 0.2s ease",
                }}
              >
                {step}
              </span>
            </div>

            {/* Connector */}
            {i < steps.length - 1 && (
              <div
                className="flex-1 mx-2 rounded-full overflow-hidden"
                style={{ height: 2, background: "#f5f5f5", marginBottom: 18 }}
              >
                <div
                  style={{
                    height: "100%",
                    width: done ? "100%" : "0%",
                    background: "#27ae60",
                    borderRadius: 9999,
                    transition: "width 0.25s ease",
                  }}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}


