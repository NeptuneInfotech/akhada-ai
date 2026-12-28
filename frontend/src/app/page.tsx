"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Dumbbell,
  ShieldCheck,
  Flame,
  PhoneCall,
  AlertTriangle,
  Sparkles,
  X,
  Compass,
  Utensils,
  Box,
  UserCheck,
} from "lucide-react";
import {
  AuthUser,
  DashboardSnapshot,
  WorkspaceMode,
  fetchDashboard,
  getActiveSessionId,
  getActiveWorkspaceMode,
  getStoredAuthUser,
  resetPersonalSession,
  setActiveWorkspaceMode,
} from "@/lib/api";
import { LANGUAGE_LIST, getLanguagePack } from "@/lib/languages";
import { getUiStrings } from "@/lib/i18n";
import WakeupCallCard from "@/components/WakeupCallCard";
import HandsFreeCoach from "@/components/HandsFreeCoach";
import PlanUploader from "@/components/PlanUploader";
import PrismJudgeWidget from "@/components/PrismJudgeWidget";
import DailyGymCardModal from "@/components/DailyGymCardModal";
import AuthModal from "@/components/AuthModal";

const EMPTY_SNAPSHOT: DashboardSnapshot = {
  workout_logs: [],
  plans: [],
  wakeup_calls: [],
  prism_checks: [],
  meal_scans: [],
  dictation_journals: [],
  totals: { total_sets: 0, total_calories_est: 0, workouts_count: 0 },
};

export default function HomePage() {
  const [languageCode, setLanguageCode] = useState("hi-IN");
  const [workspaceMode, setWorkspaceMode] = useState<WorkspaceMode>("personal");
  const [activeSessionId, setActiveSessionId] = useState("personal");
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [snapshot, setSnapshot] = useState<DashboardSnapshot>(EMPTY_SNAPSHOT);
  const [backendUp, setBackendUp] = useState(true);
  const [showGuide, setShowGuide] = useState(true);

  const langPack = getLanguagePack(languageCode);
  const ui = getUiStrings(languageCode);

  useEffect(() => {
    let cancelled = false;
    const mode = getActiveWorkspaceMode();
    const sid = getActiveSessionId();
    const storedUser = getStoredAuthUser();
    fetchDashboard()
      .then((data) => {
        if (cancelled) return;
        setAuthUser(storedUser);
        setWorkspaceMode(mode);
        setActiveSessionId(data.session_id || sid);
        setSnapshot(data);
        setBackendUp(true);
      })
      .catch(() => {
        if (!cancelled) setBackendUp(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleAuthChange(nextUser: AuthUser | null) {
    setAuthUser(nextUser);
    const mode: WorkspaceMode = "personal";
    const sid = setActiveWorkspaceMode(mode);
    setWorkspaceMode(mode);
    setActiveSessionId(sid);
    try {
      const data = await fetchDashboard();
      setSnapshot(data);
      setActiveSessionId(data.session_id || sid);
      setBackendUp(true);
    } catch {
      setBackendUp(false);
    }
  }

  async function handleWorkspaceSwitch(nextMode: WorkspaceMode) {
    const sid = setActiveWorkspaceMode(nextMode);
    setWorkspaceMode(nextMode);
    setActiveSessionId(sid);
    try {
      const data = await fetchDashboard();
      setSnapshot(data);
      setActiveSessionId(data.session_id || sid);
      setBackendUp(true);
    } catch {
      setBackendUp(false);
    }
  }

  async function handleResetPersonal() {
    await resetPersonalSession();
    const data = await fetchDashboard();
    setSnapshot(data);
  }

  const totalKcal = snapshot.workout_logs.reduce(
    (acc, x) => acc + (x.calories_est || 0),
    0
  );
  const mealScans = snapshot.meal_scans || [];
  const totalProtein = Math.round(
    mealScans.reduce((acc, m) => acc + (m.protein_g || 0), 0)
  );
  const mealCalories = Math.round(
    mealScans.reduce((acc, m) => acc + (m.calories_est || 0), 0)
  );
  const targetProtein = snapshot.plans[0]?.parsed?.daily_protein_g || 120;
  const proteinPct = Math.min(
    100,
    Math.round((totalProtein / Math.max(1, targetProtein)) * 100)
  );
  const isPersonalEmpty =
    workspaceMode === "personal" &&
    snapshot.workout_logs.length === 0 &&
    snapshot.plans.length === 0 &&
    mealScans.length === 0;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7FC] overflow-x-clip">
      {/* Clean White AstroDisha Light Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="h-9 w-9 sm:h-10 sm:w-10 shrink-0 rounded-xl bg-gradient-to-br from-[#A855F7] via-[#7C3AED] to-[#6D28D9] flex items-center justify-center text-white shadow-sm shadow-[#7C3AED]/30">
              <Dumbbell className="h-4 w-4 sm:h-5 sm:w-5 stroke-[2.2]" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="font-display font-extrabold text-lg sm:text-xl tracking-tight text-[#1A1A1A] whitespace-nowrap">
                  Akhada<span className="text-[#7C3AED]">AI</span>
                </h1>
                <span className="hidden sm:inline-block whitespace-nowrap text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#EDE7FB] text-[#6D28D9]">
                  Resolution 02 · Hit the Gym
                </span>
              </div>
              <p className="text-xs text-[#6E6E6E] hidden sm:block truncate">
                {ui.headerSubtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 shrink-0">
            <Link
              href="/3d"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-xl bg-[#EDE7FB] hover:bg-[#E2D4FA] text-[#6D28D9] font-semibold whitespace-nowrap transition"
            >
              <Box className="h-3.5 w-3.5" />
              <span>{ui.nav3dGym}</span>
            </Link>

            <AuthModal
              user={authUser}
              languageCode={languageCode}
              onAuthChange={handleAuthChange}
            />

            <div className="hidden xl:flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full bg-[#F8F7FC] border border-slate-200 text-[#1A1A1A] font-medium whitespace-nowrap">
              <span
                className={`h-2 w-2 rounded-full ${
                  backendUp ? "bg-[#38C306]" : "bg-[#E53935]"
                }`}
              />
              <ShieldCheck className="h-3.5 w-3.5 text-[#7C3AED]" />
              <span>11 Sarvam APIs</span>
            </div>

            <div className="hidden 2xl:flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full bg-[#F8F7FC] border border-slate-200 text-[#1A1A1A] font-medium whitespace-nowrap">
              <span
                className={`h-2 w-2 rounded-full ${
                  snapshot.integrations?.spokiva_telephony_configured
                    ? "bg-[#38C306]"
                    : "bg-[#F59E0B]"
                }`}
              />
              <PhoneCall className="h-3.5 w-3.5 text-[#7C3AED]" />
              <span>
                {snapshot.integrations?.spokiva_telephony_configured
                  ? ui.spokivaLive
                  : "Spokiva Ready"}
              </span>
            </div>

            <select
              value={languageCode}
              onChange={(e) => setLanguageCode(e.target.value)}
              aria-label="Select coaching language"
              className="rounded-xl bg-[#F8F7FC] border border-slate-200 hover:border-[#7C3AED] px-2 sm:px-3 py-1.5 text-[11px] sm:text-xs font-semibold text-[#1A1A1A] focus:outline-none focus:border-[#7C3AED] cursor-pointer w-[92px] sm:w-auto"
            >
              {LANGUAGE_LIST.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </header>

      {/* Offline Banner if backend unreachable */}
      {!backendUp && (
        <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 pt-4">
          <div className="rounded-xl bg-[#FFE9E6] border border-[#FF6B5E]/40 px-4 py-2.5 text-xs text-[#E53935] font-medium flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            Unable to connect to AkhadaAI API right now. Please refresh or try again shortly.
          </div>
        </div>
      )}

      {/* Compact Single-Row Sankalp, Personal Workspace Toggle & Live Metrics Bar */}
      <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 pt-4 space-y-2.5">
        <div className="astro-card rounded-2xl px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs sm:text-sm min-w-0">
            <span className="font-bold text-[#7C3AED]">
              {langPack.sankalpTitle}
            </span>{" "}
            <span className="text-[#6E6E6E]">{langPack.sankalpSubtitle}</span>
          </div>

          <div className="w-full lg:w-auto flex flex-wrap items-center gap-2">
            {/* Isolated Personal Log vs Sample Demo Toggle */}
            <div className="inline-flex rounded-full bg-[#F8F7FC] p-0.5 border border-slate-200 text-xs font-semibold">
              <button
                type="button"
                onClick={() => handleWorkspaceSwitch("personal")}
                className={`px-2.5 py-1 rounded-full transition cursor-pointer inline-flex items-center gap-1 ${
                  workspaceMode === "personal"
                    ? "bg-[#7C3AED] text-white"
                    : "text-[#6E6E6E] hover:text-[#1A1A1A]"
                }`}
              >
                <UserCheck className="h-3 w-3" />
                {ui.myLog}
              </button>
              <button
                type="button"
                onClick={() => handleWorkspaceSwitch("demo")}
                className={`px-2.5 py-1 rounded-full transition cursor-pointer ${
                  workspaceMode === "demo"
                    ? "bg-[#1A1A1A] text-white"
                    : "text-[#6E6E6E] hover:text-[#1A1A1A]"
                }`}
              >
                {ui.sampleDemo}
              </button>
            </div>

            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EDE7FB] text-[#6D28D9] text-xs font-semibold">
              <Dumbbell className="h-3.5 w-3.5 shrink-0" />
              {snapshot.workout_logs.length === 1
                ? `1 ${ui.setSingular}`
                : `${snapshot.workout_logs.length} ${ui.setsPlural}`}
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200/60 text-xs font-semibold">
              <Flame className="h-3.5 w-3.5 shrink-0" />
              {totalKcal} {ui.kcalBurned}
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/60 text-xs font-semibold">
              <Utensils className="h-3.5 w-3.5 shrink-0" />
              {totalProtein}/{targetProtein}g {ui.proteinLabel} · {mealCalories} {ui.kcalLabel}
            </span>
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F8F7FC] border border-slate-200 text-[#1A1A1A] text-xs font-semibold">
              <Sparkles className="h-3.5 w-3.5 text-[#7C3AED]" />
              {langPack.label}
            </span>
            <DailyGymCardModal
              logs={snapshot.workout_logs}
              journals={snapshot.dictation_journals || []}
              weeklyCard={snapshot.weekly_card}
              authUser={authUser}
              totalKcal={totalKcal}
              proteinLogged={totalProtein}
              targetProtein={targetProtein}
              languageCode={languageCode}
              languageLabel={langPack.label}
              workspaceMode={workspaceMode}
              sessionId={activeSessionId}
              onWeeklyCardChange={(card) =>
                setSnapshot((s) => ({ ...s, weekly_card: card }))
              }
              onResetSession={handleResetPersonal}
            />
          </div>
        </div>

        {/* Clean Empty State Banner for First-Time Visitors (Checkpoint 3 Follow-Through) */}
        {isPersonalEmpty && (
          <div className="rounded-xl bg-[#EDE7FB]/70 border border-[#D8BBFB] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#6D28D9]">
            <span>
              <strong>{ui.freshLogTitle}</strong> ({activeSessionId}) — {ui.freshLogDesc}
            </span>
            <button
              type="button"
              onClick={() => handleWorkspaceSwitch("demo")}
              className="font-bold underline hover:opacity-80 cursor-pointer shrink-0"
            >
              {ui.previewSampleDemo}
            </button>
          </div>
        )}

        {/* Stranger-Test 3-Step Quick-Start Pill + Macro Progress */}
        {showGuide && (
          <div className="relative rounded-xl bg-white border border-slate-200/90 px-4 py-2.5 pr-9 sm:pr-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#6E6E6E]">
            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-1 sm:gap-2 min-w-0">
              <span className="inline-flex items-center gap-1 font-bold text-[#7C3AED]">
                <Compass className="h-3.5 w-3.5" />
                {ui.quickStart}
              </span>
              <span>
                <strong className="text-[#1A1A1A]">1.</strong> {ui.qsStep1}
              </span>
              <span className="hidden sm:inline text-slate-300">→</span>
              <span>
                <strong className="text-[#1A1A1A]">2.</strong> {ui.qsStep2}
              </span>
              <span className="hidden sm:inline text-slate-300">→</span>
              <span>
                <strong className="text-[#1A1A1A]">3.</strong> {ui.qsStep3}
              </span>
              <span className="hidden xl:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#EDE7FB] text-[#6D28D9] font-semibold">
                Cowork MCP: /mcp
              </span>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <div className="hidden sm:flex items-center gap-1.5">
                <span className="text-[11px] font-medium text-[#6E6E6E]">
                  {ui.proteinGoal} {proteinPct}%
                </span>
                <div className="w-20 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#7C3AED] transition-all"
                    style={{ width: `${proteinPct}%` }}
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Dismiss quick start guide"
                className="absolute top-2.5 right-2.5 sm:static p-1 rounded-lg hover:bg-slate-100 text-[#6E6E6E] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Mobile Quick-Jump 2x2 Grid + 3D Studio Link (No Horizontal Overflow/Scrollbar) */}
        <div className="grid grid-cols-2 gap-2 lg:hidden text-xs font-semibold text-center">
          <a
            href="#coach"
            className="px-3 py-2 rounded-xl bg-[#EDE7FB] text-[#6D28D9] truncate"
          >
            {ui.navVoiceCoach}
          </a>
          <a
            href="#wakeup"
            className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-[#1A1A1A] truncate"
          >
            {ui.navWakeup}
          </a>
          <a
            href="#plans"
            className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-[#1A1A1A] truncate"
          >
            {ui.navMealPlan}
          </a>
          <a
            href="#judge"
            className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-[#1A1A1A] truncate"
          >
            {ui.navExcuseJudge}
          </a>
          <Link
            href="/3d"
            className="col-span-2 px-3 py-2 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#6D28D9] text-white inline-flex items-center justify-center gap-1.5 shadow-sm"
          >
            <Box className="h-3.5 w-3.5" />
            {ui.enter3dStudio}
          </Link>
        </div>
      </div>

      {/* Equal-Height 3-Column SaaS Dashboard Grid (Voice Coach First on Mobile) */}
      <main className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-4 flex-1">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div id="wakeup" className="lg:col-span-4 min-w-0 flex scroll-mt-20">
            <WakeupCallCard
              languageCode={languageCode}
              calls={snapshot.wakeup_calls}
              spokivaReady={Boolean(
                snapshot.integrations?.spokiva_telephony_configured
              )}
              onCallCreated={(call) =>
                setSnapshot((s) => ({
                  ...s,
                  wakeup_calls: [call, ...s.wakeup_calls],
                }))
              }
              onCallUpdated={(updated) =>
                setSnapshot((s) => ({
                  ...s,
                  wakeup_calls: s.wakeup_calls.map((c) =>
                    c.id === updated.id ? updated : c
                  ),
                }))
              }
            />
          </div>

          <div id="coach" className="order-first lg:order-none lg:col-span-4 min-w-0 flex scroll-mt-20">
            <HandsFreeCoach
              languageCode={languageCode}
              logs={snapshot.workout_logs}
              mealScans={snapshot.meal_scans || []}
              journals={snapshot.dictation_journals || []}
              onNewLog={(log) =>
                setSnapshot((s) => ({
                  ...s,
                  workout_logs: [log, ...s.workout_logs],
                }))
              }
              onNewMeal={(meal) =>
                setSnapshot((s) => ({
                  ...s,
                  meal_scans: [meal, ...(s.meal_scans || [])],
                }))
              }
              onNewJournal={(journal) =>
                setSnapshot((s) => ({
                  ...s,
                  dictation_journals: [journal, ...(s.dictation_journals || [])],
                }))
              }
            />
          </div>

          <div className="lg:col-span-4 min-w-0 flex flex-col gap-5">
            <div id="plans" className="scroll-mt-20">
              <PlanUploader
                languageCode={languageCode}
                plans={snapshot.plans}
                mealScans={snapshot.meal_scans || []}
                onPlanUploaded={(plan) =>
                  setSnapshot((s) => ({ ...s, plans: [plan, ...s.plans] }))
                }
                onMealScanned={(scan) =>
                  setSnapshot((s) => ({
                    ...s,
                    meal_scans: [scan, ...(s.meal_scans || [])],
                  }))
                }
              />
            </div>
            <div id="judge" className="scroll-mt-20">
              <PrismJudgeWidget
                key={languageCode}
                languageCode={languageCode}
                checks={snapshot.prism_checks}
                onCheckCreated={(check) =>
                  setSnapshot((s) => ({
                    ...s,
                    prism_checks: [check, ...s.prism_checks],
                  }))
                }
              />
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white py-4 px-4 text-center text-xs text-[#6E6E6E]">
        Built by <strong className="text-[#1A1A1A]">NeptuneInfotech</strong> for
        Sarvam Year-End Hackathon 2026 · Powered by all 11 Sarvam AI products (Saaras v4,
        105B, Token Factory Vision, Bulbul v4, Dictate, Prism, Document AI, Mayura &amp; Translate,
        Content Studio, Voice Agents, Cowork MCP) +{" "}
        <strong className="text-[#7C3AED]">Spokiva Voice AI</strong>
      </footer>
    </div>
  );
}
