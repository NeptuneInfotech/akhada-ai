"use client";

import { useState } from "react";
import { ShieldAlert, Volume2 } from "lucide-react";
import { PrismCheck, playBase64Audio, postPrismJudge } from "@/lib/api";

interface Props {
  languageCode: string;
  checks: PrismCheck[];
  onCheckCreated: (check: PrismCheck) => void;
}

const EXCUSE_PRESETS = [
  "Bahar baarish ho rahi hai, aaj gym skip karu?",
  "2 gulab jamun aur samosa kha lu kya?",
  "102 fever aur body pain hai, rest lena chahiye?",
];

export default function PrismJudgeWidget({
  languageCode,
  checks,
  onCheckCreated,
}: Props) {
  const [dilemma, setDilemma] = useState(EXCUSE_PRESETS[0]);
  const [loading, setLoading] = useState(false);
  const [audioB64, setAudioB64] = useState("");
  const [error, setError] = useState("");

  const latest = checks[0];
  const allowPct = latest ? Math.round(latest.skip_probability * 100) : 0;
  const goPct = 100 - allowPct;

  async function evaluate(textOverride?: string) {
    const q = (textOverride ?? dilemma).trim();
    if (!q || loading) return;
    if (textOverride) setDilemma(textOverride);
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
    <section className="rounded-2xl border border-white/12 bg-[#141633]/90 p-5 shadow-xl flex flex-col gap-3.5">
      <div className="flex items-center gap-2.5">
        <div className="h-9 w-9 rounded-xl bg-[#FFB053]/15 border border-[#FFB053]/40 flex items-center justify-center text-[#FFB053]">
          <ShieldAlert className="h-4 w-4" />
        </div>
        <div>
          <h2 className="font-semibold text-base text-white leading-tight">
            Excuse & Cheat-Meal Judge
          </h2>
          <p className="text-xs text-[#A6A9C8]">
            Sarvam Prism Decisions API (/v2/systemone)
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {EXCUSE_PRESETS.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => evaluate(p)}
            disabled={loading}
            className="text-[11px] px-2.5 py-1 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-[#D5DAFF] cursor-pointer text-left"
          >
            {p}
          </button>
        ))}
      </div>

      <div className="flex gap-2">
        <input
          value={dilemma}
          onChange={(e) => setDilemma(e.target.value)}
          placeholder="Ask: Skip leg day? / Pizza cheat meal?"
          className="flex-1 rounded-xl bg-[#0D0F24] border border-white/12 px-3 py-2 text-xs text-white focus:outline-none focus:border-[#FFB053]"
        />
        <button
          type="button"
          disabled={loading}
          onClick={() => evaluate()}
          className="rounded-xl bg-[#E96C2F] hover:brightness-110 text-[#131313] font-bold text-xs px-3.5 py-2 disabled:opacity-50 cursor-pointer"
        >
          {loading ? "Judging..." : "Judge"}
        </button>
      </div>

      {error && (
        <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      {latest && (
        <div className="rounded-xl bg-[#0D0F24] border border-white/10 p-3.5 space-y-2.5">
          <div className="flex items-center justify-between">
            <span
              className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                latest.verdict === "LEGIT_RECOVERY"
                  ? "bg-[#6FD39C]/20 text-[#6FD39C]"
                  : "bg-[#E96C2F]/20 text-[#FFB053]"
              }`}
            >
              {latest.verdict === "LEGIT_RECOVERY"
                ? "LEGIT RECOVERY"
                : "NO EXCUSES — HIT THE GYM!"}
            </span>
            <span className="text-[11px] font-mono text-[#A6A9C8]">
              {latest.discipline_score}
            </span>
          </div>

          {/* Probability Bar */}
          <div className="space-y-1">
            <div className="flex justify-between text-[11px] text-[#A6A9C8]">
              <span>Go / Stay Strict ({goPct}%)</span>
              <span>Allow Skip/Cheat ({allowPct}%)</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-white/10 overflow-hidden flex">
              <div
                className="h-full bg-[#E96C2F] transition-all"
                style={{ width: `${goPct}%` }}
              />
              <div
                className="h-full bg-[#6FD39C] transition-all"
                style={{ width: `${allowPct}%` }}
              />
            </div>
          </div>

          <div className="flex items-start justify-between gap-2 pt-1">
            <p className="text-xs text-[#D5DAFF] italic">
              &ldquo;{latest.coach_roast}&rdquo;
            </p>
            {audioB64 && (
              <button
                type="button"
                onClick={() => playBase64Audio(audioB64)}
                className="shrink-0 text-[#FFB053] hover:opacity-80 cursor-pointer"
                title="Replay Coach Roast"
              >
                <Volume2 className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
