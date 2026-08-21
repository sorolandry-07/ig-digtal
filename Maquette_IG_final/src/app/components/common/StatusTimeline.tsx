import type { ReactNode } from "react";
import { Check, Clock, X } from "lucide-react";

export type TimelineStepState = "done" | "current" | "upcoming" | "blocked";

export interface TimelineStep {
  key: string;
  label: string;
  meta?: string;
  state: TimelineStepState;
  detail?: ReactNode;
}

const MARKER_SIZE = 26;

function Marker({ state }: { state: TimelineStepState }) {
  if (state === "done") {
    return (
      <div
        className="flex items-center justify-center rounded-full flex-shrink-0"
        style={{ width: MARKER_SIZE, height: MARKER_SIZE, background: "#1f7a4d" }}
      >
        <Check size={13} color="white" strokeWidth={3} />
      </div>
    );
  }
  if (state === "blocked") {
    return (
      <div
        className="flex items-center justify-center rounded-full flex-shrink-0"
        style={{ width: MARKER_SIZE, height: MARKER_SIZE, background: "white", border: "2px solid #c4463a" }}
      >
        <X size={12} color="#c4463a" strokeWidth={3} />
      </div>
    );
  }
  if (state === "current") {
    return (
      <div
        className="flex items-center justify-center rounded-full flex-shrink-0"
        style={{ width: MARKER_SIZE, height: MARKER_SIZE, background: "white", border: "2px solid #c8791f" }}
      >
        <Clock size={12} color="#c8791f" strokeWidth={2.5} />
      </div>
    );
  }
  return (
    <div
      className="flex items-center justify-center rounded-full flex-shrink-0"
      style={{ width: MARKER_SIZE, height: MARKER_SIZE, background: "#eef1f4" }}
    >
      <div className="rounded-full" style={{ width: 6, height: 6, background: "#c3cad3" }} />
    </div>
  );
}

const LABEL_COLOR: Record<TimelineStepState, string> = {
  done: "#33443d",
  current: "#3d2f1a",
  blocked: "#4a2620",
  upcoming: "#a6adb5",
};

const STAGE_DOT_COLOR = { done: "#1f7a4d", current: "#c8791f", upcoming: "#dde1e5" } as const;

/** Piste de progression compacte et horizontale, pour une ligne de liste (ex: statut d'une demande). */
export function StageTracker({ stages, currentIndex }: { stages: string[]; currentIndex: number }) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center">
        {stages.map((s, i) => {
          const state = i < currentIndex ? "done" : i === currentIndex ? "current" : "upcoming";
          return (
            <div key={s} className="flex items-center" style={{ flex: i < stages.length - 1 ? 1 : undefined }}>
              <div
                className="rounded-full flex-shrink-0"
                style={{ width: i === currentIndex ? 7 : 5, height: i === currentIndex ? 7 : 5, background: STAGE_DOT_COLOR[state] }}
              />
              {i < stages.length - 1 && (
                <div style={{ height: 2, flex: 1, background: i < currentIndex ? "#1f7a4d" : "#e5e8eb", marginLeft: 3, marginRight: 3 }} />
              )}
            </div>
          );
        })}
      </div>
      <span style={{ fontSize: "0.6875rem", color: "#9aa1a9" }}>{stages[currentIndex]}</span>
    </div>
  );
}

export function StatusTimeline({ steps }: { steps: TimelineStep[] }) {
  return (
    <div className="flex flex-col">
      {steps.map((step, i) => {
        const isLast = i === steps.length - 1;
        const lineDone = step.state === "done";
        return (
          <div key={step.key} className="flex gap-3.5">
            {/* Marker + connector */}
            <div className="flex flex-col items-center flex-shrink-0">
              <Marker state={step.state} />
              {!isLast && (
                <div
                  style={{
                    width: 2,
                    flex: 1,
                    minHeight: 20,
                    background: lineDone ? "#1f7a4d" : "#e5e8eb",
                    marginTop: 2,
                    marginBottom: 2,
                  }}
                />
              )}
            </div>

            {/* Content */}
            <div style={{ paddingBottom: isLast ? 0 : 20, flex: 1, minWidth: 0 }}>
              <div className="flex items-baseline gap-2 flex-wrap" style={{ paddingTop: 3 }}>
                <span
                  style={{
                    fontSize: "0.875rem",
                    fontWeight: step.state === "upcoming" ? 500 : 650,
                    color: LABEL_COLOR[step.state],
                  }}
                >
                  {step.label}
                </span>
                {step.meta && (
                  <span style={{ fontSize: "0.75rem", color: "#9aa1a9" }}>{step.meta}</span>
                )}
              </div>
              {step.detail && <div className="mt-2">{step.detail}</div>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
