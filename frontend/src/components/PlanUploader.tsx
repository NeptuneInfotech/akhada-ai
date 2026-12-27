"use client";

import { useState } from "react";
import {
  FileText,
  Upload,
  Languages,
  Loader2,
  Camera,
  Volume2,
} from "lucide-react";
import {
  FitnessPlan,
  MealScan,
  playBase64Audio,
  postMealScan,
  translateSummary,
  uploadPlanDocument,
} from "@/lib/api";

interface Props {
  languageCode: string;
  plans: FitnessPlan[];
  mealScans: MealScan[];
  onPlanUploaded: (plan: FitnessPlan) => void;
  onMealScanned: (scan: MealScan) => void;
}

export default function PlanUploader({
  languageCode,
  plans,
  mealScans,
  onPlanUploaded,
  onMealScanned,
}: Props) {
  const [tab, setTab] = useState<"pdf" | "meal">("pdf");
  const [busy, setBusy] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [translatedSummary, setTranslatedSummary] = useState("");
  const [mealAudio, setMealAudio] = useState("");
  const [mealNote, setMealNote] = useState("");
  const [error, setError] = useState("");

  const activePlan = plans[0];
  const latestMeal = mealScans[0];

  async function handlePlanUpload(e: React.ChangeEvent<HTMLInputElement>) {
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
    if (file.size === 0 || file.size > 10 * 1024 * 1024) {
      setError("File must be non-empty and under 10 MB.");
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

  async function handleMealUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");

    const lower = file.name.toLowerCase();
    const validExt = [".png", ".jpg", ".jpeg", ".webp"].some((ext) =>
      lower.endsWith(ext)
    );
    if (!validExt) {
      setError("Upload a PNG, JPG, or WEBP food plate / label photo.");
      e.target.value = "";
      return;
    }
    if (file.size === 0 || file.size > 8 * 1024 * 1024) {
      setError("Meal image must be non-empty and under 8 MB.");
      e.target.value = "";
      return;
    }

    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("language_code", languageCode);
      fd.append("note", mealNote.trim());
      fd.append("include_audio", "true");
      const res = await postMealScan(fd);
      onMealScanned(res.scan);
      if (res.audio_base64) {
        setMealAudio(res.audio_base64);
        playBase64Audio(res.audio_base64, res.audio_content_type);
      }
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Token Factory Meal Scan failed"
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
    <section className="astro-card rounded-2xl p-4 sm:p-5 flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="h-9 w-9 shrink-0 rounded-xl bg-[#EDE7FB] flex items-center justify-center text-[#7C3AED]">
            {tab === "pdf" ? (
              <FileText className="h-4 w-4" />
            ) : (
              <Camera className="h-4 w-4" />
            )}
          </div>
          <div className="min-w-0">
            <h2 className="font-display font-bold text-[15px] text-[#1A1A1A] leading-tight">
              {tab === "pdf"
                ? "Workout / Diet PDF Parser"
                : "Meal & Label Vision Scanner"}
            </h2>
            <p className="text-[11px] text-[#6E6E6E] truncate">
              {tab === "pdf"
                ? "Sarvam Document AI (sarvam-vision-v1) + Mayura"
                : "Sarvam Token Factory (glm5.3-flash Vision)"}
            </p>
          </div>
        </div>
      </div>

      {/* Mode Switcher */}
      <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#F8F7FC] p-1 border border-slate-200/80 text-xs font-semibold">
        <button
          type="button"
          onClick={() => {
            setTab("pdf");
            setError("");
          }}
          className={`rounded-lg py-1.5 px-2 transition flex items-center justify-center gap-1.5 cursor-pointer ${
            tab === "pdf"
              ? "bg-white text-[#7C3AED] shadow-sm"
              : "text-[#6E6E6E] hover:text-[#1A1A1A]"
          }`}
        >
          <FileText className="h-3.5 w-3.5" /> PDF Plan
        </button>
        <button
          type="button"
          onClick={() => {
            setTab("meal");
            setError("");
          }}
          className={`rounded-lg py-1.5 px-2 transition flex items-center justify-center gap-1.5 cursor-pointer ${
            tab === "meal"
              ? "bg-white text-[#7C3AED] shadow-sm"
              : "text-[#6E6E6E] hover:text-[#1A1A1A]"
          }`}
        >
          <Camera className="h-3.5 w-3.5" /> Meal Vision
        </button>
      </div>

      {tab === "pdf" ? (
        <>
          <label className="border-2 border-dashed border-[#D8BBFB] hover:border-[#7C3AED] rounded-xl p-3.5 flex flex-col items-center justify-center gap-1 cursor-pointer bg-[#F8F7FC] transition text-center">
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
                  PDF, PNG, JPG up to 10 MB (Hindi / Regional / English)
                </span>
              </>
            )}
            <input
              type="file"
              accept=".pdf,.png,.jpg,.jpeg"
              onChange={handlePlanUpload}
              disabled={busy}
              className="hidden"
            />
          </label>

          {activePlan ? (
            <div className="rounded-xl bg-[#F8F7FC] border border-slate-200 p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#1A1A1A] truncate">
                  {activePlan.parsed.title || activePlan.filename}
                </span>
                <div className="flex gap-1.5 text-[11px] shrink-0">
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
                  <ul className="text-xs text-[#1A1A1A] space-y-1 max-h-20 overflow-y-auto">
                    {activePlan.parsed.exercises.slice(0, 4).map((ex, idx) => (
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
              Extracts daily protein, calories &amp; exercises, then translates
              summaries across 10 Indian languages.
            </div>
          )}
        </>
      ) : (
        <>
          <input
            value={mealNote}
            onChange={(e) => setMealNote(e.target.value)}
            placeholder="Optional note (e.g. Post-workout thali or whey snack)"
            className="w-full rounded-xl bg-[#F8F7FC] border border-slate-200 px-3 py-1.5 text-xs text-[#1A1A1A] focus:outline-none focus:border-[#7C3AED]"
          />
          <label className="border-2 border-dashed border-[#D8BBFB] hover:border-[#7C3AED] rounded-xl p-3.5 flex flex-col items-center justify-center gap-1 cursor-pointer bg-[#F8F7FC] transition text-center">
            {busy ? (
              <>
                <Loader2 className="h-5 w-5 text-[#7C3AED] animate-spin" />
                <span className="text-xs text-[#7C3AED] font-semibold">
                  Analyzing macros via Token Factory...
                </span>
              </>
            ) : (
              <>
                <Camera className="h-5 w-5 text-[#7C3AED]" />
                <span className="text-xs font-semibold text-[#1A1A1A]">
                  Snap / Upload Indian Meal Plate or Food Label
                </span>
                <span className="text-[11px] text-[#6E6E6E]">
                  Estimates protein, kcal, hidden sugar &amp; healthier gym swap
                </span>
              </>
            )}
            <input
              type="file"
              accept=".png,.jpg,.jpeg,.webp"
              onChange={handleMealUpload}
              disabled={busy}
              className="hidden"
            />
          </label>

          {latestMeal ? (
            <div className="rounded-xl bg-[#F8F7FC] border border-slate-200 p-3 space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-[#1A1A1A] truncate">
                  {latestMeal.dish_name}
                </span>
                <span
                  className={`shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    latestMeal.health_verdict === "HIGH_SUGAR_OR_OIL"
                      ? "bg-[#FFE9E6] text-[#E53935]"
                      : "bg-emerald-50 text-emerald-700"
                  }`}
                >
                  {latestMeal.health_verdict.replace(/_/g, " ")}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1.5 text-center text-[11px]">
                <div className="rounded-lg bg-white border border-slate-200 py-1">
                  <div className="font-bold text-[#1A1A1A]">
                    {latestMeal.calories_est}
                  </div>
                  <div className="text-[#6E6E6E] text-[10px]">kcal</div>
                </div>
                <div className="rounded-lg bg-white border border-slate-200 py-1">
                  <div className="font-bold text-emerald-700">
                    {latestMeal.protein_g}g
                  </div>
                  <div className="text-[#6E6E6E] text-[10px]">Protein</div>
                </div>
                <div className="rounded-lg bg-white border border-slate-200 py-1">
                  <div className="font-bold text-[#1A1A1A]">
                    {latestMeal.carbs_g}g
                  </div>
                  <div className="text-[#6E6E6E] text-[10px]">Carbs</div>
                </div>
                <div className="rounded-lg bg-white border border-slate-200 py-1">
                  <div className="font-bold text-amber-700">
                    {latestMeal.sugar_g}g
                  </div>
                  <div className="text-[#6E6E6E] text-[10px]">Sugar</div>
                </div>
              </div>
              <p className="text-[11px] text-[#6E6E6E]">
                <strong className="text-[#7C3AED]">Swap:</strong>{" "}
                {latestMeal.indian_swap}
              </p>
              <div className="flex items-start justify-between gap-2">
                <p className="text-[11px] text-[#1A1A1A]">
                  {latestMeal.coach_note}
                </p>
                {mealAudio && (
                  <button
                    type="button"
                    onClick={() => playBase64Audio(mealAudio)}
                    className="text-[#7C3AED] shrink-0 cursor-pointer"
                    title="Replay nutrition audio"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-xl bg-[#F8F7FC] border border-slate-200 px-3.5 py-2.5 text-[11px] text-[#6E6E6E]">
              Powered by <strong>Token Factory (glm5.3-flash)</strong> Vision —
              checks protein, hidden sugars &amp; gym-friendly Indian swaps.
            </div>
          )}
        </>
      )}

      {error && (
        <p className="text-xs text-[#E53935] bg-[#FFE9E6] border border-[#FF6B5E]/40 rounded-xl px-3 py-2">
          {error}
        </p>
      )}
    </section>
  );
}
