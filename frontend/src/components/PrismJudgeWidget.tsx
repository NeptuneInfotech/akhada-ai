"use client";

import { useState } from "react";
import { ShieldAlert, Volume2 } from "lucide-react";
import { PrismCheck, playBase64Audio, postPrismJudge } from "@/lib/api";
import { getLanguagePack } from "@/lib/languages";

interface Props {
  languageCode: string;
  checks: PrismCheck[];
  onCheckCreated: (check: PrismCheck) => void;
}

const TIER_LABELS = [
  "Pure Procrastination",
  "Weak Excuse",
  "Borderline",
  "Smart Recovery",
  "Iron Discipline",
];

function formatDisciplineScore(raw?: string | null): string {
  if (!raw) return "";
  const trimmed = String(raw).trim();
  const num = Number(trimmed);
  if (!Number.isNaN(num) && trimmed !== "") {
    const clamped = Math.max(0, Math.min(4, num));
    const bucket = Math.round(clamped);
    return `${TIER_LABELS[bucket]} (${clamped.toFixed(1)}/4)`;
  }
  return trimmed.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function PrismJudgeWidget({
  languageCode,
  checks,
  onCheckCreated,
}: Props) {
  const langPack = getLanguagePack(languageCode);
  const [customDilemma, setCustomDilemma] = useState("");
  const [loading, setLoading] = useState(false);
  const [audioB64, setAudioB64] = useState("");
  const [error, setError] = useState("");

  const dilemma = customDilemma;
  const latest = checks[0];
  const allowPct = latest ? Math.round(latest.skip_probability * 100) : 0;
  const goPct = 100 - allowPct;

  async function evaluate(textOverride?: string) {
    const q = (textOverride ?? dilemma).trim();
    if (loading) return;
    if (q.length < 4) {
      setError("Please type an excuse or tap a preset chip above.");
      return;
    }
    if (q.length > 300) {
      setError("Dilemma must be 300 characters or fewer.");
      return;
    }
    if (textOverride) setCustomDilemma(textOverride);
    setLoading(true);
    setError("");
    try {
      const res = await postPrismJudge({
        dilemma: q,
        language_code: languageCode,
        include_audio: true,
      });
      onCheckCreated(res.check);
      if (res.audio_base64) {
        setAudioB64(res.audio_base64);
        playBase64Audio(res.audio_base64, res.audio_content_type);
      }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Prism judge failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="astro-card rounded-2xl p-4 sm:p-5 flex-1 flex flex-col gap-4">
      <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
        <div className="h-9 w-9 shrink-0 rounded-xl bg-[#EDE7FB] flex items-center justify-center text-[#7C3AED]">
          <ShieldAlert className="h-4 w-4" />
        </div>
        <div>
          <h2 className="font-display font-bold text-[15px] text-[#1A1A1A] leading-tight">
            Excuse &amp; Cheat-Meal Judge
          </h2>
          <p className="text-xs text-[#6E6E6E]">
            Sarvam Prism Decisions API (/v2/systemone)
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {langPack.excusePresets.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => evaluate(p)}
            disabled={loading}
            className="text-xs px-3 py-1.5 rounded-full bg-[#F8F7FC] hover:bg-[#EDE7FB] border border-slate-200 hover:border-[#D8BBFB] text-[#1A1A1A] font-medium cursor-pointer text-left transition"
          >
            {p}
          </button>
        ))}
      </div>

      <div className="flex gap-2">
        <input
          value={dilemma}
          onChange={(e) => {
            setCustomDilemma(e.target.value);
            if (error) setError("");
          }}
          placeholder={`Ask e.g. "${langPack.excusePresets[0]}"`}
          className={`flex-1 min-w-0 rounded-xl bg-[#F8F7FC] border px-3.5 py-2.5 text-sm sm:text-xs text-[#1A1A1A] placeholder:text-slate-400 focus:outline-none ${
            error
              ? "border-[#E53935]"
              : "border-slate-200 focus:border-[#7C3AED]"
          }`}
        />
        <button
          type="button"
          disabled={loading}
          onClick={() => evaluate()}
          className="shrink-0 rounded-xl astro-btn-primary font-semibold text-xs px-4 py-2 disabled:opacity-50 cursor-pointer"
        >
          {loading ? "Judging..." : "Judge"}
        </button>
      </div>

      {error && (
        <p className="text-xs text-[#E53935] bg-[#FFE9E6] border border-[#FF6B5E]/40 rounded-xl px-3 py-2">
          {error}
        </p>
      )}

      {latest ? (
        <div className="mt-auto rounded-xl bg-[#F8F7FC] border border-slate-200 p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span
              className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                latest.verdict === "LEGIT_RECOVERY"
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-[#FFE9E6] text-[#E53935]"
              }`}
            >
              {latest.verdict === "LEGIT_RECOVERY"
                ? "LEGIT RECOVERY"
                : "NO EXCUSES — HIT THE GYM!"}
            </span>
            <span className="text-[11px] font-semibold text-[#6E6E6E] text-right">
              {formatDisciplineScore(latest.discipline_score)}
            </span>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[11px] text-[#6E6E6E] font-medium">
              <span>Stay Strict ({goPct}%)</span>
              <span>Allow Skip/Cheat ({allowPct}%)</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-200 overflow-hidden flex">
              <div
                className="h-full bg-[#7C3AED] transition-all"
                style={{ width: `${goPct}%` }}
              />
              <div
                className="h-full bg-[#16A34A] transition-all"
                style={{ width: `${allowPct}%` }}
              />
            </div>
          </div>

          <div className="flex items-start justify-between gap-2 pt-1">
            <p className="text-xs text-[#1A1A1A] leading-relaxed">
              &ldquo;{latest.coach_roast}&rdquo;
            </p>
            {audioB64 && (
              <button
                type="button"
                onClick={() => playBase64Audio(audioB64)}
                className="shrink-0 text-[#7C3AED] hover:opacity-80 cursor-pointer"
                title="Replay Coach Roast"
              >
                <Volume2 className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-auto rounded-xl bg-[#F8F7FC] border border-dashed border-slate-200 px-3.5 py-2.5 text-[11px] text-[#6E6E6E]">
          Tap an excuse above or type your own to get calibrated <strong>Sarvam Prism</strong> odds + coach feedback.
        </div>
      )}
    </section>
  );
}
