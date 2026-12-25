"use client";

import { useEffect, useState } from "react";
import {
  Dumbbell,
  ShieldCheck,
  Flame,
  PhoneCall,
  AlertTriangle,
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

  return (
    <div className="min-h-screen flex flex-col">
      {/* Deep Royal Teal Heritage Header */}
      <header className="sticky top-0 z-30 border-b border-[#C9A24B]/40 bg-gradient-to-r from-[#0C2C3A] via-[#123A4B] to-[#0C2C3A] text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-10 w-10 shrink-0 rounded-xl bg-gradient-to-br from-[#E4C877] to-[#C9A24B] flex items-center justify-center text-[#0C2C3A] shadow">
              <Dumbbell className="h-5 w-5 stroke-[2.4]" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2.5">
                <h1 className="font-display font-bold text-xl tracking-tight text-[#E4C877]">
                  AkhadaAI
                </h1>
                <span className="hidden sm:inline-block whitespace-nowrap text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-white/10 text-[#F2A83B] border border-[#C9A24B]/40">
                  Resolution 02 · Hit the Gym
                </span>
              </div>
              <p className="text-xs text-[#D3E1E7] hidden sm:block truncate">
                Voice-First Hinglish AI Gym &amp; Accountability Coach
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="hidden md:flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full bg-white/10 border border-[#C9A24B]/35 text-[#FBF6EC] whitespace-nowrap">
              <span
                className={`h-2 w-2 rounded-full ${
                  backendUp ? "bg-[#6FD39C]" : "bg-[#C0202E]"
                }`}
              />
              <ShieldCheck className="h-3.5 w-3.5 text-[#E4C877]" />
              <span>Sarvam Stack</span>
            </div>

            <div className="hidden lg:flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full bg-white/10 border border-[#C9A24B]/35 text-[#FBF6EC] whitespace-nowrap">
              <span
                className={`h-2 w-2 rounded-full ${
                  snapshot.integrations?.spokiva_telephony_configured
                    ? "bg-[#6FD39C]"
                    : "bg-[#F2A83B]"
                }`}
              />
              <PhoneCall className="h-3.5 w-3.5 text-[#E4C877]" />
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
              className="rounded-full bg-[#0C2C3A] border border-[#C9A24B]/60 px-3.5 py-1.5 text-xs font-medium text-[#FBF6EC] focus:outline-none focus:border-[#E4C877] cursor-pointer"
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
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 pt-4">
          <div className="rounded-xl bg-[#C0202E]/10 border border-[#C0202E]/30 px-4 py-2.5 text-xs text-[#C0202E] font-medium flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            Unable to connect to AkhadaAI API right now. Please refresh or try again shortly.
          </div>
        </div>
      )}

      {/* Compact Editorial Strip */}
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 pt-5">
        <div className="heritage-card rounded-2xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs sm:text-sm text-[#1A2A31]">
            <span className="font-display font-bold text-[#123A4B]">
              {langPack.sankalpTitle}
            </span>{" "}
            <span className="text-[#5B6B72]">{langPack.sankalpSubtitle}</span>
          </div>
          <div className="flex items-center gap-4 text-xs font-semibold shrink-0">
            <span className="inline-flex items-center gap-1 text-[#123A4B] whitespace-nowrap">
              <Dumbbell className="h-3.5 w-3.5 text-[#C0202E]" />
              {snapshot.workout_logs.length} Sets Logged
            </span>
            <span className="inline-flex items-center gap-1 text-[#123A4B] whitespace-nowrap">
              <Flame className="h-3.5 w-3.5 text-[#F2A83B]" />
              {snapshot.workout_logs.reduce(
                (acc, x) => acc + (x.calories_est || 0),
                0
              )}{" "}
              kcal
            </span>
            <span className="inline-flex items-center gap-1 text-[#123A4B] whitespace-nowrap">
              <PhoneCall className="h-3.5 w-3.5 text-[#1E7B4C]" />
              {snapshot.wakeup_calls.length} Calls
            </span>
          </div>
        </div>
      </div>

      {/* Balanced 3-Column Dashboard Grid (4 + 4 + 4 on desktop) */}
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-5 flex-1">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Morning Wake-Up Call */}
          <div className="lg:col-span-4">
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

          {/* Center: Hands-Free Gym Voice Coach */}
          <div className="lg:col-span-4">
            <HandsFreeCoach
              languageCode={languageCode}
              logs={snapshot.workout_logs}
              onNewLog={(log) =>
                setSnapshot((s) => ({
                  ...s,
                  workout_logs: [log, ...s.workout_logs],
                }))
              }
            />
          </div>

          {/* Right: Document AI PDF Parser + Sarvam Prism Judge */}
          <div className="lg:col-span-4 flex flex-col gap-5">
            <PlanUploader
              languageCode={languageCode}
              plans={snapshot.plans}
              onPlanUploaded={(plan) =>
                setSnapshot((s) => ({ ...s, plans: [plan, ...s.plans] }))
              }
            />
            <PrismJudgeWidget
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

      <footer className="border-t border-[#C9A24B]/30 bg-white/75 py-4 text-center text-xs text-[#5B6B72]">
        Built by <strong className="text-[#123A4B]">NeptuneInfotech</strong> for
        Sarvam Year-End Hackathon 2026 · Powered by Sarvam AI (Saaras v4,
        105B, Bulbul v4, Prism, Document AI, Mayura) +{" "}
        <strong className="text-[#123A4B]">Spokiva Voice AI</strong>
      </footer>
    </div>
  );
}
