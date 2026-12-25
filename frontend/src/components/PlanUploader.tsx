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

    const lower = file.name.toLowerCase();
    const validExt = [".pdf", ".png", ".jpg", ".jpeg"].some((ext) =>
      lower.endsWith(ext)
    );
    if (!validExt) {
      setError("Unsupported file type. Upload a PDF, PNG, or JPG plan.");
      e.target.value = "";
      return;
    }
    if (file.size === 0) {
      setError("Selected file is empty.");
      e.target.value = "";
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("File exceeds 10 MB limit. Upload a smaller PDF or image.");
      e.target.value = "";
      return;
    }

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
    <section className="astro-card rounded-2xl p-5 flex flex-col gap-3.5">
      <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
        <div className="h-9 w-9 shrink-0 rounded-xl bg-[#EDE7FB] flex items-center justify-center text-[#7C3AED]">
          <FileText className="h-4 w-4" />
        </div>
        <div>
          <h2 className="font-display font-bold text-[15px] text-[#1A1A1A] leading-tight">
            Workout / Diet PDF Parser
          </h2>
          <p className="text-xs text-[#6E6E6E]">
            Sarvam Document AI (sarvam-vision-v1)
          </p>
        </div>
      </div>

      <label className="border-2 border-dashed border-[#D8BBFB] hover:border-[#7C3AED] rounded-xl p-4 flex flex-col items-center justify-center gap-1.5 cursor-pointer bg-[#F8F7FC] transition text-center">
        {busy ? (
          <>
            <Loader2 className="h-5 w-5 text-[#7C3AED] animate-spin" />
            <span className="text-xs text-[#7C3AED] font-semibold">
              Parsing with Sarvam Document AI...
            </span>
          </>
        ) : (
          <>
            <Upload className="h-5 w-5 text-[#7C3AED]" />
            <span className="text-xs font-semibold text-[#1A1A1A]">
              Drop Trainer Workout / Diet PDF or Image
            </span>
            <span className="text-[11px] text-[#6E6E6E]">
              PDF, PNG, JPG up to 10 MB (Hindi / English / Mixed)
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
        <p className="text-xs text-[#E53935] bg-[#FFE9E6] border border-[#FF6B5E]/40 rounded-xl px-3 py-2">
          {error}
        </p>
      )}

      {activePlan ? (
        <div className="rounded-xl bg-[#F8F7FC] border border-slate-200 p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#1A1A1A] truncate">
              {activePlan.parsed.title || activePlan.filename}
            </span>
            <div className="flex gap-1.5 text-[11px]">
              {activePlan.parsed.daily_protein_g ? (
                <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold">
                  {activePlan.parsed.daily_protein_g}g protein
                </span>
              ) : null}
              {activePlan.parsed.daily_calories ? (
                <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 font-semibold">
                  {activePlan.parsed.daily_calories} kcal
                </span>
              ) : null}
            </div>
          </div>

          {activePlan.parsed.exercises &&
            activePlan.parsed.exercises.length > 0 && (
              <ul className="text-xs text-[#1A1A1A] space-y-1 max-h-24 overflow-y-auto">
                {activePlan.parsed.exercises.slice(0, 5).map((ex, idx) => (
                  <li key={idx} className="flex justify-between">
                    <span>• {ex.name}</span>
                    <span className="text-[#6E6E6E] font-mono">
                      {ex.sets}×{ex.reps}
                    </span>
                  </li>
                ))}
              </ul>
            )}

          {activePlan.parsed.summary && (
            <div className="pt-1.5 border-t border-slate-200 space-y-1.5">
              <p className="text-xs text-[#6E6E6E]">
                {translatedSummary || activePlan.parsed.summary}
              </p>
              <button
                type="button"
                disabled={translating}
                onClick={handleTranslate}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#7C3AED] hover:underline cursor-pointer"
              >
                <Languages className="h-3 w-3 text-[#7C3AED]" />
                {translating
                  ? "Translating via Mayura..."
                  : `Translate via Mayura (${languageCode})`}
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-xl bg-[#F8F7FC] border border-slate-200 px-3.5 py-2.5 text-[11px] text-[#6E6E6E]">
          Extracts daily protein, calories &amp; exercises, then translates summaries via <strong>Mayura</strong>.
        </div>
      )}
    </section>
  );
}
