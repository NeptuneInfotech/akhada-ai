"use client";

import { useState } from "react";
import { FileText, Upload, Languages, Loader2 } from "lucide-react";
import {
  FitnessPlan,
  translateSummary,
  uploadPlanDocument,
} from "@/lib/api";

interface Props {
  languageCode: string;
  plans: FitnessPlan[];
  onPlanUploaded: (plan: FitnessPlan) => void;
}

export default function PlanUploader({
  languageCode,
  plans,
  onPlanUploaded,
}: Props) {
  const [busy, setBusy] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [translatedSummary, setTranslatedSummary] = useState("");
  const [error, setError] = useState("");

  const activePlan = plans[0];

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setBusy(true);
    setTranslatedSummary("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("language_code", languageCode);
      const res = await uploadPlanDocument(fd);
      onPlanUploaded(res.plan);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Document AI parsing failed"
      );
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  }

  async function handleTranslate() {
    if (!activePlan?.parsed?.summary) return;
    setTranslating(true);
    try {
      const target = languageCode === "en-IN" ? "hi-IN" : languageCode;
      const res = await translateSummary(activePlan.parsed.summary, target);
      setTranslatedSummary(res.translated_text);
    } catch {
      setError("Could not translate summary right now.");
    } finally {
      setTranslating(false);
    }
  }

  return (
    <section className="rounded-2xl border border-white/12 bg-[#141633]/90 p-5 shadow-xl flex flex-col gap-3.5">
      <div className="flex items-center gap-2.5">
        <div className="h-9 w-9 rounded-xl bg-[#3133A3]/30 border border-[#8196F8]/40 flex items-center justify-center text-[#8196F8]">
          <FileText className="h-4 w-4" />
        </div>
        <div>
          <h2 className="font-semibold text-base text-white leading-tight">
            Workout / Diet PDF Parser
          </h2>
          <p className="text-xs text-[#A6A9C8]">
            Sarvam Document AI (sarvam-vision-v1)
          </p>
        </div>
      </div>

      <label className="border-2 border-dashed border-white/15 hover:border-[#FFB053]/60 rounded-xl p-4 flex flex-col items-center justify-center gap-1.5 cursor-pointer bg-[#0D0F24]/70 transition text-center">
        {busy ? (
          <>
            <Loader2 className="h-5 w-5 text-[#FFB053] animate-spin" />
            <span className="text-xs text-[#FFB053] font-medium">
              Parsing with Sarvam Document AI...
            </span>
          </>
        ) : (
          <>
            <Upload className="h-5 w-5 text-[#8196F8]" />
            <span className="text-xs font-medium text-white">
              Drop Trainer Workout / Diet PDF or Image
            </span>
            <span className="text-[11px] text-[#A6A9C8]">
              PDF, PNG, JPG (Hindi / English / Mixed)
            </span>
          </>
        )}
        <input
          type="file"
          accept=".pdf,.png,.jpg,.jpeg"
          onChange={handleFileChange}
          disabled={busy}
          className="hidden"
        />
      </label>

      {error && (
        <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      {activePlan && (
        <div className="rounded-xl bg-[#0D0F24] border border-white/10 p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-white truncate">
              {activePlan.parsed.title || activePlan.filename}
            </span>
            <div className="flex gap-1.5 text-[11px]">
              {activePlan.parsed.daily_protein_g ? (
                <span className="px-2 py-0.5 rounded-full bg-[#6FD39C]/15 text-[#6FD39C]">
                  {activePlan.parsed.daily_protein_g}g protein
                </span>
              ) : null}
              {activePlan.parsed.daily_calories ? (
                <span className="px-2 py-0.5 rounded-full bg-[#FFB053]/15 text-[#FFB053]">
                  {activePlan.parsed.daily_calories} kcal
                </span>
              ) : null}
            </div>
          </div>

          {activePlan.parsed.exercises &&
            activePlan.parsed.exercises.length > 0 && (
              <ul className="text-xs text-[#D5DAFF] space-y-1 max-h-24 overflow-y-auto">
                {activePlan.parsed.exercises.slice(0, 5).map((ex, idx) => (
                  <li key={idx} className="flex justify-between">
                    <span>• {ex.name}</span>
                    <span className="text-[#A6A9C8]">
                      {ex.sets}×{ex.reps}
                    </span>
                  </li>
                ))}
              </ul>
            )}

          {activePlan.parsed.summary && (
            <div className="pt-1 border-t border-white/10 space-y-1.5">
              <p className="text-xs text-[#A6A9C8]">
                {translatedSummary || activePlan.parsed.summary}
              </p>
              <button
                type="button"
                disabled={translating}
                onClick={handleTranslate}
                className="inline-flex items-center gap-1 text-[11px] text-[#8196F8] hover:underline cursor-pointer"
              >
                <Languages className="h-3 w-3" />
                {translating
                  ? "Translating via Mayura..."
                  : `Translate via Mayura (${languageCode})`}
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
