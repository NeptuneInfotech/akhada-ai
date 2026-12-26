"use client";

import { useEffect, useState } from "react";
import {
  Dumbbell,
  ShieldCheck,
  Flame,
  PhoneCall,
  AlertTriangle,
  Sparkles,
} from "lucide-react";
import { DashboardSnapshot, fetchDashboard } from "@/lib/api";
import { LANGUAGE_LIST, getLanguagePack } from "@/lib/languages";
import WakeupCallCard from "@/components/WakeupCallCard";
import HandsFreeCoach from "@/components/HandsFreeCoach";
import PlanUploader from "@/components/PlanUploader";
import PrismJudgeWidget from "@/components/PrismJudgeWidget";

export default function HomePage() {
  const [languageCode, setLanguageCode] = useState("hi-IN");
  const [snapshot, setSnapshot] = useState<DashboardSnapshot>({
    workout_logs: [],
    plans: [],
    wakeup_calls: [],
    prism_checks: [],
    totals: { total_sets: 0, total_calories_est: 0, workouts_count: 0 },
  });
  const [backendUp, setBackendUp] = useState(true);

  const langPack = getLanguagePack(languageCode);

  useEffect(() => {
    fetchDashboard()
      .then((data) => {
        setSnapshot(data);
        setBackendUp(true);
      })
      .catch(() => setBackendUp(false));
  }, []);

  const totalKcal = snapshot.workout_logs.reduce(
    (acc, x) => acc + (x.calories_est || 0),
    0
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7FC]">
      {/* Clean White AstroDisha Light Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-10 w-10 shrink-0 rounded-xl bg-gradient-to-br from-[#A855F7] via-[#7C3AED] to-[#6D28D9] flex items-center justify-center text-white shadow-sm shadow-[#7C3AED]/30">
              <Dumbbell className="h-5 w-5 stroke-[2.2]" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2.5">
                <h1 className="font-display font-extrabold text-xl tracking-tight text-[#1A1A1A]">
                  Akhada<span className="text-[#7C3AED]">AI</span>
                </h1>
                <span className="hidden sm:inline-block whitespace-nowrap text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#EDE7FB] text-[#6D28D9]">
                  Resolution 02 · Hit the Gym
                </span>
              </div>
              <p className="text-xs text-[#6E6E6E] hidden sm:block truncate">
                Voice-First Hinglish AI Gym &amp; Accountability Coach
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="hidden md:flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full bg-[#F8F7FC] border border-slate-200 text-[#1A1A1A] font-medium whitespace-nowrap">
              <span
                className={`h-2 w-2 rounded-full ${
                  backendUp ? "bg-[#38C306]" : "bg-[#E53935]"
                }`}
              />
              <ShieldCheck className="h-3.5 w-3.5 text-[#7C3AED]" />
              <span>Sarvam Stack</span>
            </div>

            <div className="hidden lg:flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full bg-[#F8F7FC] border border-slate-200 text-[#1A1A1A] font-medium whitespace-nowrap">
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
                  ? "Spokiva Voice AI Live"
                  : "Spokiva Ready"}
              </span>
            </div>

            <select
              value={languageCode}
              onChange={(e) => setLanguageCode(e.target.value)}
              aria-label="Select coaching language"
              className="rounded-xl bg-[#F8F7FC] border border-slate-200 hover:border-[#7C3AED] px-3.5 py-1.5 text-xs font-semibold text-[#1A1A1A] focus:outline-none focus:border-[#7C3AED] cursor-pointer"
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

      {/* Compact Single-Row Sankalp & Live Metrics Bar */}
      <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 pt-4">
        <div className="astro-card rounded-2xl px-5 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs sm:text-sm min-w-0">
            <span className="font-bold text-[#7C3AED]">
              {langPack.sankalpTitle}
            </span>{" "}
            <span className="text-[#6E6E6E]">{langPack.sankalpSubtitle}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EDE7FB] text-[#6D28D9] text-xs font-semibold whitespace-nowrap">
              <Dumbbell className="h-3.5 w-3.5" />
              {snapshot.workout_logs.length} Sets
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200/60 text-xs font-semibold whitespace-nowrap">
              <Flame className="h-3.5 w-3.5" />
              {totalKcal} kcal
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/60 text-xs font-semibold whitespace-nowrap">
              <PhoneCall className="h-3.5 w-3.5" />
              {snapshot.wakeup_calls.length} Calls
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F8F7FC] border border-slate-200 text-[#1A1A1A] text-xs font-semibold whitespace-nowrap">
              <Sparkles className="h-3.5 w-3.5 text-[#7C3AED]" />
              {langPack.label}
            </span>
          </div>
        </div>
      </div>

      {/* Equal-Height 3-Column SaaS Dashboard Grid */}
      <main className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-4 flex-1">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-4 flex">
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

          <div className="lg:col-span-4 flex">
            <HandsFreeCoach
              languageCode={languageCode}
              logs={snapshot.workout_logs}
              journals={snapshot.dictation_journals || []}
              onNewLog={(log) =>
                setSnapshot((s) => ({
                  ...s,
                  workout_logs: [log, ...s.workout_logs],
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

          <div className="lg:col-span-4 flex flex-col gap-5">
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
      </main>

      <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-[#6E6E6E]">
        Built by <strong className="text-[#1A1A1A]">NeptuneInfotech</strong> for
        Sarvam Year-End Hackathon 2026 · Powered by Sarvam AI (Saaras v4,
        105B, Token Factory, Bulbul v4, Dictate, Prism, Document AI, Mayura,
        Content Studio) +{" "}
        <strong className="text-[#7C3AED]">Spokiva Voice AI</strong>
      </footer>
    </div>
  );
}
