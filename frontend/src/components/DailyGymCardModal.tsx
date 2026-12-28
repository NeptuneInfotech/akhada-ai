"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import {
  Award,
  Check,
  Download,
  Dumbbell,
  Flame,
  RotateCcw,
  Utensils,
  X,
} from "lucide-react";
import { DictationJournal, WorkoutLog, WorkspaceMode } from "@/lib/api";

interface Props {
  logs: WorkoutLog[];
  journals: DictationJournal[];
  totalKcal: number;
  proteinLogged: number;
  targetProtein: number;
  languageLabel: string;
  workspaceMode: WorkspaceMode;
  sessionId: string;
  onResetSession: () => Promise<void>;
}

export default function DailyGymCardModal({
  logs,
  journals,
  totalKcal,
  proteinLogged,
  targetProtein,
  languageLabel,
  workspaceMode,
  sessionId,
  onResetSession,
}: Props) {
  const [open, setOpen] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [resetting, setResetting] = useState(false);

  const topLift = logs.reduce<WorkoutLog | null>((best, curr) => {
    if (!best) return curr;
    return curr.weight_kg > best.weight_kg ? curr : best;
  }, null);

  const latestJournal = journals[0];
  const readinessScore = latestJournal?.recovery_score
    ? `${latestJournal.recovery_score}/10`
    : "Ready";

  const handleDownloadCard = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1080;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#F8F7FC";
    ctx.fillRect(0, 0, 1080, 1080);

    const grad = ctx.createLinearGradient(0, 0, 1080, 340);
    grad.addColorStop(0, "#A855F7");
    grad.addColorStop(0.5, "#7C3AED");
    grad.addColorStop(1, "#6D28D9");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 320);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "800 66px system-ui, -apple-system, sans-serif";
    ctx.fillText("AkhadaAI · Daily Gym Card", 80, 130);

    ctx.fillStyle = "#EDE7FB";
    ctx.font = "600 28px system-ui, -apple-system, sans-serif";
    ctx.fillText(
      `SESSION: ${workspaceMode === "demo" ? "SAMPLE DEMO" : sessionId.toUpperCase()} · ${languageLabel.toUpperCase()}`,
      80,
      192
    );
    ctx.fillText("Resolution 02: Hit the Gym", 80, 240);

    const drawStatBox = (
      x: number,
      y: number,
      w: number,
      h: number,
      label: string,
      value: string,
      accent: string
    ) => {
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 28);
      ctx.fill();
      ctx.strokeStyle = "#E2E8F0";
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = "#6E6E6E";
      ctx.font = "700 26px system-ui, -apple-system, sans-serif";
      ctx.fillText(label, x + 36, y + 64);

      ctx.fillStyle = accent;
      ctx.font = "800 62px system-ui, -apple-system, sans-serif";
      ctx.fillText(value, x + 36, y + 148);
    };

    drawStatBox(80, 370, 440, 200, "WORKOUT SETS", `${logs.length}`, "#7C3AED");
    drawStatBox(560, 370, 440, 200, "ACTIVE BURN", `${totalKcal} kcal`, "#D97706");
    drawStatBox(
      80,
      600,
      440,
      200,
      "PROTEIN LOGGED",
      `${proteinLogged}/${targetProtein} g`,
      "#059669"
    );
    drawStatBox(
      560,
      600,
      440,
      200,
      "TOP LIFT PR",
      topLift
        ? topLift.weight_kg > 0
          ? `${topLift.weight_kg}kg`
          : `${topLift.reps} reps`
        : readinessScore,
      "#1A1A1A"
    );

    ctx.fillStyle = "#EDE7FB";
    ctx.beginPath();
    ctx.roundRect(80, 835, 920, 96, 22);
    ctx.fill();
    ctx.fillStyle = "#6D28D9";
    ctx.font = "700 30px system-ui, -apple-system, sans-serif";
    ctx.fillText(
      topLift
        ? `Featured Lift: ${topLift.exercise} (${topLift.sets}x${topLift.reps}) · Readiness ${readinessScore}`
        : `Ready to train · Personal Gym Workspace (${sessionId})`,
      112,
      894
    );

    ctx.fillStyle = "#6E6E6E";
    ctx.font = "600 26px system-ui, -apple-system, sans-serif";
    ctx.fillText(
      "akhada.neptuneinfotech.in · 11 Sarvam AI Products + Spokiva Voice AI",
      80,
      1005
    );

    const link = document.createElement("a");
    link.download = `akhada-daily-card-${new Date().toISOString().slice(0, 10)}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();

    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2500);
  };

  async function handleReset() {
    setResetting(true);
    try {
      await onResetSession();
    } finally {
      setResetting(false);
    }
  }

  const modalNode =
    open && typeof document !== "undefined"
      ? createPortal(
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 my-auto">
              <div className="bg-gradient-to-r from-[#A855F7] via-[#7C3AED] to-[#6D28D9] p-5 text-white flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-purple-100">
                    {workspaceMode === "demo"
                      ? "Sample Demo Profile"
                      : `Personal Log · ${sessionId}`}
                  </p>
                  <h3 className="font-display font-extrabold text-xl mt-0.5">
                    Daily Workout Gym Card
                  </h3>
                  <p className="text-xs text-purple-100 mt-0.5">
                    {languageLabel} · Readiness: {readinessScore}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close Daily Gym Card"
                  className="p-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white cursor-pointer shrink-0"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="p-5 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-[#F8F7FC] border border-slate-200 p-3.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#6E6E6E]">
                      <Dumbbell className="h-3.5 w-3.5 text-[#7C3AED]" />
                      WORKOUT SETS
                    </div>
                    <div className="font-display font-extrabold text-2xl text-[#1A1A1A] mt-1">
                      {logs.length}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-[#F8F7FC] border border-slate-200 p-3.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#6E6E6E]">
                      <Flame className="h-3.5 w-3.5 text-amber-600" />
                      ACTIVE BURN
                    </div>
                    <div className="font-display font-extrabold text-2xl text-[#1A1A1A] mt-1">
                      {totalKcal} kcal
                    </div>
                  </div>
                  <div className="rounded-2xl bg-[#F8F7FC] border border-slate-200 p-3.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#6E6E6E]">
                      <Utensils className="h-3.5 w-3.5 text-emerald-600" />
                      PROTEIN
                    </div>
                    <div className="font-display font-extrabold text-2xl text-[#1A1A1A] mt-1">
                      {proteinLogged}/{targetProtein}g
                    </div>
                  </div>
                  <div className="rounded-2xl bg-[#F8F7FC] border border-slate-200 p-3.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#6E6E6E]">
                      <Award className="h-3.5 w-3.5 text-[#7C3AED]" />
                      TOP LIFT PR
                    </div>
                    <div className="font-display font-extrabold text-xl text-[#7C3AED] mt-1 truncate">
                      {topLift
                        ? topLift.weight_kg > 0
                          ? `${topLift.weight_kg}kg`
                          : `${topLift.reps} reps`
                        : "Fresh Start"}
                    </div>
                  </div>
                </div>

                {logs.length > 0 ? (
                  <div className="rounded-2xl bg-[#F8F7FC] border border-slate-200 p-3 max-h-36 overflow-y-auto space-y-1.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#6E6E6E]">
                      Your Logged Sets
                    </div>
                    {logs.slice(0, 4).map((l) => (
                      <div
                        key={l.id}
                        className="flex items-center justify-between text-xs text-[#1A1A1A]"
                      >
                        <span className="font-semibold truncate">{l.exercise}</span>
                        <span className="text-[#6E6E6E] font-mono shrink-0 ml-2">
                          {l.sets}x{l.reps}
                          {l.weight_kg > 0 ? ` @ ${l.weight_kg}kg` : ""}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-2xl bg-[#EDE7FB]/50 border border-[#D8BBFB] p-3 text-xs text-[#6D28D9]">
                    Your personal gym card is clean and isolated! Log any set by voice or tap a preset workout chip to fill your card.
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={handleDownloadCard}
                    className="flex-1 rounded-xl astro-btn-primary py-2.5 px-4 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    {downloaded ? (
                      <>
                        <Check className="h-4 w-4" /> PR Card Saved
                      </>
                    ) : (
                      <>
                        <Download className="h-4 w-4" /> Save PR PNG
                      </>
                    )}
                  </button>
                  {workspaceMode === "personal" && (
                    <button
                      type="button"
                      disabled={resetting}
                      onClick={handleReset}
                      className="rounded-xl bg-[#F8F7FC] hover:bg-red-50 border border-slate-200 hover:border-red-200 text-[#6E6E6E] hover:text-red-600 py-2.5 px-3.5 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      {resetting ? "Clearing..." : "Clear Log"}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#6D28D9] text-white text-xs font-semibold hover:opacity-95 transition-opacity cursor-pointer whitespace-nowrap shadow-sm shadow-[#7C3AED]/20"
      >
        <Award className="h-3.5 w-3.5" />
        Daily Gym Card
      </button>
      {modalNode}
    </>
  );
}
