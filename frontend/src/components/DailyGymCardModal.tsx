"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import {
  Award,
  CalendarDays,
  Check,
  Download,
  Dumbbell,
  Edit3,
  Flame,
  RotateCcw,
  Save,
  Sparkles,
  Utensils,
  X,
} from "lucide-react";
import {
  AuthUser,
  DictationJournal,
  WeeklyDayPlan,
  WeeklyGymCard,
  WorkoutLog,
  WorkspaceMode,
  generateWeeklyCard,
  saveWeeklyCard,
} from "@/lib/api";
import { getUiStrings } from "@/lib/i18n";

interface Props {
  logs: WorkoutLog[];
  journals: DictationJournal[];
  weeklyCard?: WeeklyGymCard;
  authUser?: AuthUser | null;
  totalKcal: number;
  proteinLogged: number;
  targetProtein: number;
  languageCode: string;
  languageLabel: string;
  workspaceMode: WorkspaceMode;
  sessionId: string;
  onWeeklyCardChange?: (card: WeeklyGymCard) => void;
  onResetSession: () => Promise<void>;
}

const FALLBACK_SCHEDULE: WeeklyDayPlan[] = [
  {
    day: "Monday",
    focus: "Chest & Triceps",
    exercises:
      "Flat Barbell Bench 4x10 · Incline DB Press 3x12 · Cable Fly 3x15 · Tricep Pushdown 3x12",
    is_rest: false,
  },
  {
    day: "Tuesday",
    focus: "Back & Biceps",
    exercises:
      "Lat Pulldown 4x10 · Barbell Row 3x10 · Seated Cable Row 3x12 · Barbell Curl 3x12",
    is_rest: false,
  },
  {
    day: "Wednesday",
    focus: "Shoulders & Core",
    exercises:
      "Overhead DB Press 4x10 · Lateral Raises 3x15 · Face Pulls 3x15 · Plank 3x60s",
    is_rest: false,
  },
  {
    day: "Thursday",
    focus: "Legs & Lower Power",
    exercises:
      "Barbell Squats 4x8 · Leg Press 3x12 · Romanian Deadlift 3x10 · Calf Raises 4x15",
    is_rest: false,
  },
  {
    day: "Friday",
    focus: "Arms & Upper Pump",
    exercises:
      "Incline DB Curl 4x12 · Hammer Curl 3x12 · Skull Crushers 3x12 · Pull-ups 3xMax",
    is_rest: false,
  },
  {
    day: "Saturday",
    focus: "HIIT, Cardio & Conditioning",
    exercises:
      "Treadmill Intervals 20 min · Kettlebell Swings 3x15 · Farmer Walk · Full Stretching",
    is_rest: false,
  },
  {
    day: "Sunday",
    focus: "Rest & Active Recovery",
    exercises:
      "Full muscle recovery · 8h sleep · Light walk & hydration · High-protein meal prep",
    is_rest: true,
  },
];

const PPL_SPLIT: WeeklyDayPlan[] = [
  {
    day: "Monday",
    focus: "Push (Chest · Shoulders · Triceps)",
    exercises:
      "Bench Press 4x8 · Shoulder Press 3x10 · Lateral Raises 3x15 · Tricep Pushdown 3x12",
    is_rest: false,
  },
  {
    day: "Tuesday",
    focus: "Pull (Back · Rear Delts · Biceps)",
    exercises:
      "Pull-ups 4xMax · Barbell Row 4x10 · Face Pull 3x15 · Hammer Curl 3x12",
    is_rest: false,
  },
  {
    day: "Wednesday",
    focus: "Legs & Core",
    exercises:
      "Barbell Squats 4x8 · Leg Press 3x12 · Leg Curl 3x12 · Hanging Knee Raises 3x15",
    is_rest: false,
  },
  {
    day: "Thursday",
    focus: "Push Hypertrophy",
    exercises:
      "Incline DB Press 4x10 · Cable Fly 3x15 · Arnold Press 3x12 · Overhead Extension 3x12",
    is_rest: false,
  },
  {
    day: "Friday",
    focus: "Pull Hypertrophy",
    exercises:
      "Lat Pulldown 4x10 · Seated Cable Row 4x12 · Shrugs 3x15 · Preacher Curl 3x12",
    is_rest: false,
  },
  {
    day: "Saturday",
    focus: "Legs + Functional Conditioning",
    exercises:
      "Romanian Deadlift 4x10 · Walking Lunges 3x12 · Sled / Treadmill HIIT 15 min",
    is_rest: false,
  },
  {
    day: "Sunday",
    focus: "Rest & Mobility",
    exercises:
      "Complete rest day · Mobility flow · Sleep 8h · Hit daily protein target",
    is_rest: true,
  },
];

const FAT_LOSS_SPLIT: WeeklyDayPlan[] = [
  {
    day: "Monday",
    focus: "Upper Strength + Incline Walk",
    exercises:
      "Push-ups / Bench 3x12 · Lat Pulldown 3x12 · Shoulder Press 3x12 · 20 min Incline Walk",
    is_rest: false,
  },
  {
    day: "Tuesday",
    focus: "HIIT & Core Conditioning",
    exercises:
      "20 min Treadmill Intervals · Mountain Climbers 3x30s · Russian Twists 3x20 · Plank 3x60s",
    is_rest: false,
  },
  {
    day: "Wednesday",
    focus: "Lower Body + Glutes",
    exercises:
      "Goblet Squats 4x12 · Leg Press 3x15 · Walking Lunges 3x12 · Calf Raises 4x15",
    is_rest: false,
  },
  {
    day: "Thursday",
    focus: "Active Recovery & Mobility",
    exercises:
      "10,000 steps outdoor/treadmill walk · Yoga & thoracic stretching 25 min",
    is_rest: false,
  },
  {
    day: "Friday",
    focus: "Full Body Circuit",
    exercises:
      "Kettlebell Swings 4x15 · Cable Row 3x12 · Dumbbell Clean & Press 3x10 · Cycling 15 min",
    is_rest: false,
  },
  {
    day: "Saturday",
    focus: "Cardio Endurance + Abs",
    exercises:
      "30 min Zone-2 Cycling/Jog · Leg Raises 3x15 · Dead Bugs 3x12 · Foam Rolling",
    is_rest: false,
  },
  {
    day: "Sunday",
    focus: "Rest & Meal Prep",
    exercises:
      "Zero heavy lifting · Hydration 3.5L · Plan clean protein meals for the week",
    is_rest: true,
  },
];

function getTodayName(): string {
  return [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ][new Date().getDay()];
}

export default function DailyGymCardModal({
  logs,
  journals,
  weeklyCard,
  authUser,
  totalKcal,
  proteinLogged,
  targetProtein,
  languageCode,
  languageLabel,
  workspaceMode,
  sessionId,
  onWeeklyCardChange,
  onResetSession,
}: Props) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"weekly" | "today">("weekly");
  const [downloaded, setDownloaded] = useState(false);
  const [resetting, setResetting] = useState(false);

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [cardNotice, setCardNotice] = useState("");
  const [cardError, setCardError] = useState("");

  const activeSchedule =
    weeklyCard?.schedule && weeklyCard.schedule.length === 7
      ? weeklyCard.schedule
      : FALLBACK_SCHEDULE;
  const activeMemberName =
    weeklyCard?.member_name ||
    authUser?.display_name ||
    (workspaceMode === "demo" ? "Jayesh (Sample Member)" : "Akhada Member");
  const activeGoal = weeklyCard?.goal || "Strength & Clean Muscle Gain";

  const [draftName, setDraftName] = useState(activeMemberName);
  const [draftGoal, setDraftGoal] = useState(activeGoal);
  const [draftSchedule, setDraftSchedule] =
    useState<WeeklyDayPlan[]>(activeSchedule);

  const todayName = getTodayName();
  const ui = getUiStrings(languageCode);
  const ENGLISH_DAYS = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];
  const todayDisplayName = ui.dayNames[new Date().getDay()] || todayName;
  const localizeDay = (day: string) => {
    const idx = ENGLISH_DAYS.indexOf(day);
    return idx >= 0 ? ui.dayNames[idx] : day;
  };
  const todayPlan =
    activeSchedule.find((d) => d.day === todayName) || activeSchedule[0];

  const topLift = logs.reduce<WorkoutLog | null>((best, curr) => {
    if (!best) return curr;
    return curr.weight_kg > best.weight_kg ? curr : best;
  }, null);

  const latestJournal = journals[0];
  const readinessScore = latestJournal?.recovery_score
    ? `${latestJournal.recovery_score}/10`
    : "Ready";

  function openModal() {
    setDraftName(activeMemberName);
    setDraftGoal(activeGoal);
    setDraftSchedule(activeSchedule.map((d) => ({ ...d })));
    setEditing(false);
    setCardNotice("");
    setCardError("");
    setOpen(true);
  }

  async function handleSaveWeeklyCard(
    nextSchedule: WeeklyDayPlan[] = draftSchedule,
    nextName = draftName,
    nextGoal = draftGoal
  ) {
    setSaving(true);
    setCardError("");
    setCardNotice("");
    try {
      const res = await saveWeeklyCard({
        member_name: nextName.trim() || "Akhada Member",
        goal: nextGoal.trim() || "Strength & Consistency",
        schedule: nextSchedule,
      });
      onWeeklyCardChange?.(res.card);
      setDraftSchedule(res.card.schedule);
      setDraftName(res.card.member_name);
      setDraftGoal(res.card.goal);
      setEditing(false);
      setCardNotice("Saved to this member's personal Gym Card!");
    } catch (e: unknown) {
      setCardError(
        e instanceof Error ? e.message : "Could not save workout card"
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleAiGenerate() {
    if (generating) return;
    setGenerating(true);
    setCardError("");
    setCardNotice("");
    try {
      const res = await generateWeeklyCard({
        member_name: draftName.trim() || activeMemberName,
        goal: draftGoal.trim() || "Muscle Gain & Strength",
        level: "Intermediate",
        language_code: languageCode,
      });
      onWeeklyCardChange?.(res.card);
      setDraftSchedule(res.card.schedule);
      setDraftName(res.card.member_name);
      setDraftGoal(res.card.goal);
      setEditing(false);
      setCardNotice("Custom Mon–Sun Gym Card generated by Sarvam 105B!");
    } catch (e: unknown) {
      setCardError(
        e instanceof Error ? e.message : "AI plan generation failed"
      );
    } finally {
      setGenerating(false);
    }
  }

  function applyPreset(preset: WeeklyDayPlan[], goalLabel: string) {
    const cloned = preset.map((d) => ({ ...d }));
    setDraftSchedule(cloned);
    setDraftGoal(goalLabel);
    void handleSaveWeeklyCard(cloned, draftName, goalLabel);
  }

  const handleDownloadWeeklyPng = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#F8F7FC";
    ctx.fillRect(0, 0, 1080, 1350);

    const grad = ctx.createLinearGradient(0, 0, 1080, 260);
    grad.addColorStop(0, "#A855F7");
    grad.addColorStop(0.5, "#7C3AED");
    grad.addColorStop(1, "#6D28D9");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 250);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "800 56px system-ui, -apple-system, sans-serif";
    ctx.fillText("AkhadaAI · Weekly Gym Card", 64, 100);

    ctx.fillStyle = "#EDE7FB";
    ctx.font = "700 30px system-ui, -apple-system, sans-serif";
    ctx.fillText(
      `MEMBER: ${activeMemberName.toUpperCase()}  ·  GOAL: ${activeGoal.toUpperCase()}`,
      64,
      158
    );
    ctx.font = "600 24px system-ui, -apple-system, sans-serif";
    ctx.fillText(
      `Mon–Sat Workout Split + Sunday Rest  ·  ${sessionId}`,
      64,
      204
    );

    let y = 285;
    activeSchedule.forEach((item) => {
      const isSun = item.is_rest;
      ctx.fillStyle = isSun ? "#FFF7ED" : "#FFFFFF";
      ctx.beginPath();
      ctx.roundRect(64, y, 952, 130, 22);
      ctx.fill();
      ctx.strokeStyle = isSun ? "#FDBA74" : "#E2E8F0";
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.fillStyle = isSun ? "#C2410C" : "#7C3AED";
      ctx.font = "800 26px system-ui, -apple-system, sans-serif";
      ctx.fillText(item.day.toUpperCase(), 92, y + 48);

      ctx.fillStyle = "#1A1A1A";
      ctx.font = "800 30px system-ui, -apple-system, sans-serif";
      ctx.fillText(item.focus.slice(0, 42), 290, y + 48);

      ctx.fillStyle = "#52525B";
      ctx.font = "500 23px system-ui, -apple-system, sans-serif";
      ctx.fillText(item.exercises.slice(0, 68), 92, y + 96);

      y += 144;
    });

    ctx.fillStyle = "#6E6E6E";
    ctx.font = "600 24px system-ui, -apple-system, sans-serif";
    ctx.fillText(
      "akhada.neptuneinfotech.in · Personalized 11-Language Gym OS",
      64,
      1316
    );

    const link = document.createElement("a");
    link.download = `akhada-weekly-card-${activeMemberName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();

    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2500);
  };

  const handleDownloadDailyCard = () => {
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
    ctx.font = "800 62px system-ui, -apple-system, sans-serif";
    ctx.fillText(`${activeMemberName} · Daily Card`, 80, 130);

    ctx.fillStyle = "#EDE7FB";
    ctx.font = "600 28px system-ui, -apple-system, sans-serif";
    ctx.fillText(
      `TODAY (${todayName.toUpperCase()}): ${todayPlan.focus.toUpperCase()}`,
      80,
      192
    );
    ctx.fillText(`${languageLabel} · Session ${sessionId}`, 80, 240);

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
        : `Plan: ${todayPlan.exercises.slice(0, 58)}`,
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
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
            <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-200 my-auto">
              <div className="bg-gradient-to-r from-[#A855F7] via-[#7C3AED] to-[#6D28D9] p-5 text-white flex items-start justify-between gap-3 sticky top-0 z-10">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-purple-100 truncate">
                    {activeMemberName} · {activeGoal}
                  </p>
                  <h3 className="font-display font-extrabold text-lg sm:text-xl mt-0.5">
                    {ui.weeklyCardHeading}
                  </h3>
                  <p className="text-xs text-purple-100 mt-0.5">
                    {ui.todayBadge} ({todayDisplayName}):{" "}
                    <strong>{todayPlan.focus}</strong>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label={ui.weeklyCardHeading}
                  className="p-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white cursor-pointer shrink-0"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="p-4 sm:p-5 space-y-4">
                {/* Modal Tab Switcher */}
                <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#F8F7FC] p-1 border border-slate-200 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setTab("weekly")}
                    className={`rounded-lg py-2 px-3 flex items-center justify-center gap-1.5 cursor-pointer transition ${
                      tab === "weekly"
                        ? "bg-white text-[#7C3AED] shadow-sm"
                        : "text-[#6E6E6E] hover:text-[#1A1A1A]"
                    }`}
                  >
                    <CalendarDays className="h-3.5 w-3.5" />
                    {ui.weeklyTab}
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab("today")}
                    className={`rounded-lg py-2 px-3 flex items-center justify-center gap-1.5 cursor-pointer transition ${
                      tab === "today"
                        ? "bg-white text-[#7C3AED] shadow-sm"
                        : "text-[#6E6E6E] hover:text-[#1A1A1A]"
                    }`}
                  >
                    <Award className="h-3.5 w-3.5" />
                    {ui.todayPrTab} ({logs.length})
                  </button>
                </div>

                {tab === "weekly" ? (
                  <div className="space-y-3">
                    {/* Member Customization + AI Split Bar */}
                    <div className="rounded-2xl bg-[#F8F7FC] border border-slate-200 p-3 space-y-2.5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] font-bold uppercase text-[#6E6E6E] mb-0.5">
                            {ui.memberNameLabel}
                          </label>
                          <input
                            value={draftName}
                            onChange={(e) => setDraftName(e.target.value)}
                            className="w-full rounded-xl bg-white border border-slate-200 px-3 py-1.5 text-xs text-[#1A1A1A]"
                            placeholder={ui.yourNamePlaceholder}
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold uppercase text-[#6E6E6E] mb-0.5">
                            {ui.fitnessGoalLabel}
                          </label>
                          <input
                            value={draftGoal}
                            onChange={(e) => setDraftGoal(e.target.value)}
                            className="w-full rounded-xl bg-white border border-slate-200 px-3 py-1.5 text-xs text-[#1A1A1A]"
                            placeholder={ui.todayFocusPlaceholder}
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] font-semibold text-[#6E6E6E] mr-1">
                          {ui.quickSplitsLabel}
                        </span>
                        <button
                          type="button"
                          disabled={saving || generating}
                          onClick={() =>
                            applyPreset(
                              FALLBACK_SCHEDULE,
                              "Strength & Muscle Gain"
                            )
                          }
                          className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-white hover:bg-[#EDE7FB] border border-slate-200 text-[#1A1A1A] cursor-pointer"
                        >
                          {ui.splitBro}
                        </button>
                        <button
                          type="button"
                          disabled={saving || generating}
                          onClick={() =>
                            applyPreset(PPL_SPLIT, "Push Pull Legs Hypertrophy")
                          }
                          className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-white hover:bg-[#EDE7FB] border border-slate-200 text-[#1A1A1A] cursor-pointer"
                        >
                          {ui.splitPpl}
                        </button>
                        <button
                          type="button"
                          disabled={saving || generating}
                          onClick={() =>
                            applyPreset(FAT_LOSS_SPLIT, "Fat Loss & Stamina")
                          }
                          className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-white hover:bg-[#EDE7FB] border border-slate-200 text-[#1A1A1A] cursor-pointer"
                        >
                          {ui.splitFatLoss}
                        </button>
                        <button
                          type="button"
                          disabled={saving || generating}
                          onClick={handleAiGenerate}
                          className="ml-auto text-[11px] font-bold px-3 py-1 rounded-full bg-[#EDE7FB] hover:bg-[#E2D4FA] text-[#6D28D9] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Sparkles className="h-3 w-3" />
                          {generating ? ui.generatingSplit : ui.aiCustomSplit}
                        </button>
                      </div>
                    </div>

                    {cardNotice && (
                      <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-medium text-emerald-700">
                        {cardNotice}
                      </div>
                    )}
                    {cardError && (
                      <div className="rounded-xl bg-[#FFE9E6] border border-[#FF6B5E]/40 px-3 py-2 text-xs font-medium text-[#E53935]">
                        {cardError}
                      </div>
                    )}

                    {/* Monday to Saturday + Sunday Rest Schedule */}
                    <div className="space-y-2">
                      {draftSchedule.map((item, idx) => {
                        const isToday = item.day === todayName;
                        return (
                          <div
                            key={item.day}
                            className={`rounded-2xl border p-3 transition ${
                              item.is_rest
                                ? "bg-amber-50/70 border-amber-200"
                                : isToday
                                ? "bg-[#EDE7FB]/70 border-[#7C3AED] shadow-xs"
                                : "bg-white border-slate-200"
                            }`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <span
                                  className={`text-xs font-extrabold uppercase tracking-wide ${
                                    item.is_rest
                                      ? "text-amber-700"
                                      : "text-[#7C3AED]"
                                  }`}
                                >
                                  {localizeDay(item.day)}
                                </span>
                                {isToday && (
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#7C3AED] text-white">
                                    {ui.todayBadge}
                                  </span>
                                )}
                                {item.is_rest && (
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-200/80 text-amber-900">
                                    {ui.restDayBadge}
                                  </span>
                                )}
                              </div>

                              {editing && (
                                <label className="text-[11px] font-medium text-[#6E6E6E] flex items-center gap-1 cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={item.is_rest}
                                    onChange={(e) => {
                                      const next = [...draftSchedule];
                                      next[idx] = {
                                        ...next[idx],
                                        is_rest: e.target.checked,
                                      };
                                      setDraftSchedule(next);
                                    }}
                                    className="accent-[#7C3AED]"
                                  />
                                  {ui.restDayBadge}
                                </label>
                              )}
                            </div>

                            {editing ? (
                              <div className="mt-2 space-y-1.5">
                                <input
                                  value={item.focus}
                                  onChange={(e) => {
                                    const next = [...draftSchedule];
                                    next[idx] = {
                                      ...next[idx],
                                      focus: e.target.value,
                                    };
                                    setDraftSchedule(next);
                                  }}
                                  className="w-full rounded-lg bg-white border border-slate-200 px-2.5 py-1 text-xs font-bold text-[#1A1A1A]"
                                  placeholder={ui.fitnessGoalLabel}
                                />
                                <input
                                  value={item.exercises}
                                  onChange={(e) => {
                                    const next = [...draftSchedule];
                                    next[idx] = {
                                      ...next[idx],
                                      exercises: e.target.value,
                                    };
                                    setDraftSchedule(next);
                                  }}
                                  className="w-full rounded-lg bg-white border border-slate-200 px-2.5 py-1 text-xs text-[#52525B]"
                                  placeholder={ui.todayFocusPlaceholder}
                                />
                              </div>
                            ) : (
                              <>
                                <div className="font-display font-bold text-sm text-[#1A1A1A] mt-1">
                                  {item.focus}
                                </div>
                                <div className="text-xs text-[#6E6E6E] mt-0.5 leading-relaxed">
                                  {item.exercises}
                                </div>
                              </>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {editing ? (
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => handleSaveWeeklyCard()}
                          className="flex-1 rounded-xl astro-btn-primary py-2.5 px-4 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Save className="h-3.5 w-3.5" />
                          {saving ? ui.savingCard : ui.saveMemberCard}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setEditing(true)}
                          className="rounded-xl bg-[#F8F7FC] hover:bg-[#EDE7FB] border border-slate-200 text-[#1A1A1A] py-2.5 px-3.5 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                        >
                          <Edit3 className="h-3.5 w-3.5 text-[#7C3AED]" />
                          {ui.customizeDays}
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={handleDownloadWeeklyPng}
                        className="flex-1 rounded-xl astro-btn-primary py-2.5 px-4 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        {downloaded ? (
                          <>
                            <Check className="h-4 w-4" /> {ui.cardSaved}
                          </>
                        ) : (
                          <>
                            <Download className="h-4 w-4" /> {ui.downloadMonSun}
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-2xl bg-[#F8F7FC] border border-slate-200 p-3.5">
                        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#6E6E6E]">
                          <Dumbbell className="h-3.5 w-3.5 text-[#7C3AED]" />
                          {ui.workoutSetsStat}
                        </div>
                        <div className="font-display font-extrabold text-2xl text-[#1A1A1A] mt-1">
                          {logs.length}
                        </div>
                      </div>
                      <div className="rounded-2xl bg-[#F8F7FC] border border-slate-200 p-3.5">
                        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#6E6E6E]">
                          <Flame className="h-3.5 w-3.5 text-amber-600" />
                          {ui.activeBurnStat}
                        </div>
                        <div className="font-display font-extrabold text-2xl text-[#1A1A1A] mt-1">
                          {totalKcal} {ui.kcalLabel}
                        </div>
                      </div>
                      <div className="rounded-2xl bg-[#F8F7FC] border border-slate-200 p-3.5">
                        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#6E6E6E]">
                          <Utensils className="h-3.5 w-3.5 text-emerald-600" />
                          {ui.proteinLabel}
                        </div>
                        <div className="font-display font-extrabold text-2xl text-[#1A1A1A] mt-1">
                          {proteinLogged}/{targetProtein}g
                        </div>
                      </div>
                      <div className="rounded-2xl bg-[#F8F7FC] border border-slate-200 p-3.5">
                        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#6E6E6E]">
                          <Award className="h-3.5 w-3.5 text-[#7C3AED]" />
                          {ui.topLiftStat}
                        </div>
                        <div className="font-display font-extrabold text-xl text-[#7C3AED] mt-1 truncate">
                          {topLift
                            ? topLift.weight_kg > 0
                              ? `${topLift.weight_kg}kg`
                              : `${topLift.reps} reps`
                            : readinessScore}
                        </div>
                      </div>
                    </div>

                    {logs.length > 0 ? (
                      <div className="rounded-2xl bg-[#F8F7FC] border border-slate-200 p-3 max-h-36 overflow-y-auto space-y-1.5">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-[#6E6E6E]">
                          {ui.workoutSetsStat} ({readinessScore})
                        </div>
                        {logs.slice(0, 4).map((l) => (
                          <div
                            key={l.id}
                            className="flex items-center justify-between text-xs text-[#1A1A1A]"
                          >
                            <span className="font-semibold truncate">
                              {l.exercise}
                            </span>
                            <span className="text-[#6E6E6E] font-mono shrink-0 ml-2">
                              {l.sets}x{l.reps}
                              {l.weight_kg > 0 ? ` @ ${l.weight_kg}kg` : ""}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="rounded-2xl bg-[#EDE7FB]/50 border border-[#D8BBFB] p-3 text-xs text-[#6D28D9]">
                        {ui.todayBadge} ({todayDisplayName}):{" "}
                        <strong>{todayPlan.focus}</strong> — {todayPlan.exercises}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                      <button
                        type="button"
                        onClick={handleDownloadDailyCard}
                        className="flex-1 rounded-xl astro-btn-primary py-2.5 px-4 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        {downloaded ? (
                          <>
                            <Check className="h-4 w-4" /> {ui.cardSaved}
                          </>
                        ) : (
                          <>
                            <Download className="h-4 w-4" /> {ui.saveTodayPng}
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
                          {resetting ? "..." : ui.clearLog}
                        </button>
                      )}
                    </div>
                  </div>
                )}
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
        onClick={openModal}
        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#6D28D9] text-white text-xs font-semibold hover:opacity-95 transition-opacity cursor-pointer whitespace-nowrap shadow-sm shadow-[#7C3AED]/20"
      >
        <CalendarDays className="h-3.5 w-3.5 shrink-0" />
        <span>
          {ui.workoutCard} · {todayDisplayName}: {todayPlan.focus}
        </span>
      </button>
      {modalNode}
    </>
  );
}
