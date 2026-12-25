"use client";

import { useEffect, useState } from "react";
import { Dumbbell, Cpu } from "lucide-react";
import { DashboardSnapshot, fetchDashboard } from "@/lib/api";
import WakeupCallCard from "@/components/WakeupCallCard";
import HandsFreeCoach from "@/components/HandsFreeCoach";
import PlanUploader from "@/components/PlanUploader";
import PrismJudgeWidget from "@/components/PrismJudgeWidget";

const LANGUAGES = [
  { code: "hi-IN", label: "Hinglish / Hindi" },
  { code: "en-IN", label: "Indian English" },
  { code: "gu-IN", label: "Gujarati" },
  { code: "mr-IN", label: "Marathi" },
  { code: "ta-IN", label: "Tamil" },
];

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
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#121433]/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-[#E96C2F] to-[#FFB053] flex items-center justify-center text-[#131313] shadow-lg">
              <Dumbbell className="h-5 w-5 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-lg tracking-tight text-white">
                  AkhadaAI
                </h1>
                <span className="hidden sm:inline-block text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#E96C2F]/20 text-[#FFB053] border border-[#E96C2F]/40">
                  Resolution 02: Hit the Gym
                </span>
              </div>
              <p className="text-xs text-[#A6A9C8] hidden sm:block">
                Voice-First Hinglish AI Gym & Accountability Coach
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-[#D5DAFF]">
              <span
                className={`h-2 w-2 rounded-full ${
                  backendUp ? "bg-[#6FD39C]" : "bg-red-400"
                }`}
              />
              <Cpu className="h-3.5 w-3.5 text-[#8196F8]" />
              <span>5 Sarvam APIs Live</span>
            </div>

            <select
              value={languageCode}
              onChange={(e) => setLanguageCode(e.target.value)}
              aria-label="Select coaching language"
              className="rounded-xl bg-[#0D0F24] border border-white/15 px-3 py-1.5 text-xs font-medium text-white focus:outline-none focus:border-[#FFB053]"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </header>

      {/* Main 3-Column Dashboard Grid */}
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 flex-1">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Morning Wake-Up Call */}
          <div className="lg:col-span-3">
            <WakeupCallCard
              languageCode={languageCode}
              calls={snapshot.wakeup_calls}
              onCallCreated={(call) =>
                setSnapshot((s) => ({
                  ...s,
                  wakeup_calls: [call, ...s.wakeup_calls],
                }))
              }
            />
          </div>

          {/* Center: Hands-Free Gym Voice Coach */}
          <div className="lg:col-span-5">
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

      <footer className="border-t border-white/10 py-4 text-center text-xs text-[#A6A9C8]">
        Built by NeptuneInfotech for Sarvam Year-End Hackathon 2026 · Powered by
        Saaras v4, Sarvam 105B, Bulbul v4 Flash, Sarvam Prism, Document AI &amp;
        Mayura
      </footer>
    </div>
  );
}
