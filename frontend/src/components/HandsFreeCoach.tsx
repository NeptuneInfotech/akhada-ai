"use client";

import { useEffect, useRef, useState } from "react";
import {
  Mic,
  Square,
  Send,
  Timer,
  Volume2,
  Dumbbell,
  Flame,
  TrendingUp,
  NotebookPen,
  Upload,
  Utensils,
} from "lucide-react";
import {
  DictationJournal,
  MealScan,
  NextTarget,
  WorkoutLog,
  playBase64Audio,
  postDictateJournal,
  postTextTurn,
  postVoiceTurn,
} from "@/lib/api";
import { getLanguagePack } from "@/lib/languages";

interface Props {
  languageCode: string;
  logs: WorkoutLog[];
  mealScans?: MealScan[];
  journals: DictationJournal[];
  onNewLog: (log: WorkoutLog) => void;
  onNewMeal?: (meal: MealScan) => void;
  onNewJournal: (journal: DictationJournal) => void;
}

export default function HandsFreeCoach({
  languageCode,
  logs,
  mealScans = [],
  journals,
  onNewLog,
  onNewMeal,
  onNewJournal,
}: Props) {
  const langPack = getLanguagePack(languageCode);

  const [mode, setMode] = useState<"logger" | "dictate">("logger");
  const [recording, setRecording] = useState(false);
  const [busy, setBusy] = useState(false);
  const [inputText, setInputText] = useState("");
  const [transcript, setTranscript] = useState<string | null>(null);
  const [coachReply, setCoachReply] = useState<string | null>(null);
  const [nextTarget, setNextTarget] = useState<NextTarget | null>(null);
  const [audioB64, setAudioB64] = useState("");
  const [speaker, setSpeaker] = useState<string | null>(null);
  const [restLeft, setRestLeft] = useState(0);
  const [error, setError] = useState("");

  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    if (restLeft <= 0) return;
    const t = setTimeout(() => setRestLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearTimeout(t);
  }, [restLeft]);

  function handleTurnSuccess(res: {
    transcript: string;
    turn: { coach_reply: string; rest_seconds?: number };
    saved_log?: WorkoutLog | null;
    saved_meal?: MealScan | null;
    next_target?: NextTarget | null;
    audio_base64?: string;
    audio_content_type?: string;
    speaker?: string;
  }) {
    setTranscript(res.transcript);
    setCoachReply(res.turn.coach_reply);
    setNextTarget(res.next_target ?? null);
    if (res.speaker) setSpeaker(res.speaker);
    if (res.turn.rest_seconds && res.turn.rest_seconds > 0) {
      setRestLeft(res.turn.rest_seconds);
    }
    if (res.saved_log) {
      onNewLog(res.saved_log);
    }
    if (res.saved_meal) {
      onNewMeal?.(res.saved_meal);
    }
    if (res.audio_base64) {
      setAudioB64(res.audio_base64);
      playBase64Audio(res.audio_base64, res.audio_content_type);
    }
  }

  async function toggleMic(targetMode: "logger" | "dictate" = mode) {
    setError("");
    if (recording) {
      recorderRef.current?.stop();
      setRecording(false);
      return;
    }

    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setError(
        "Voice recording is unavailable in this browser. Type your set or upload an audio clip below!"
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      chunksRef.current = [];
      rec.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      rec.onstop = async () => {
        stream.getTracks().forEach((tr) => tr.stop());
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        if (blob.size < 400) {
          setError(
            "Audio clip was too short. Tap mic and speak for at least 1–2 seconds."
          );
          return;
        }
        setBusy(true);
        try {
          const fd = new FormData();
          fd.append("audio", blob, targetMode === "dictate" ? "journal.webm" : "gym_voice.webm");
          fd.append("language_code", languageCode);
          if (targetMode === "dictate") {
            const res = await postDictateJournal(fd);
            onNewJournal(res.journal);
            if (res.audio_base64) {
              setAudioB64(res.audio_base64);
              playBase64Audio(res.audio_base64, res.audio_content_type);
            }
          } else {
            fd.append("stt_mode", "codemix");
            const res = await postVoiceTurn(fd);
            handleTurnSuccess(res);
          }
        } catch (e: unknown) {
          setError(e instanceof Error ? e.message : "Audio processing failed");
        } finally {
          setBusy(false);
        }
      };
      recorderRef.current = rec;
      rec.start();
      setRecording(true);
    } catch {
      setError(
        "Microphone permission blocked or missing. Allow mic access or upload an audio file."
      );
    }
  }

  async function handleDictateFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    if (file.size < 400 || file.size > 10 * 1024 * 1024) {
      setError("Upload a valid audio file between 1 KB and 10 MB.");
      e.target.value = "";
      return;
    }
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("audio", file);
      fd.append("language_code", languageCode);
      const res = await postDictateJournal(fd);
      onNewJournal(res.journal);
      if (res.audio_base64) {
        setAudioB64(res.audio_base64);
        playBase64Audio(res.audio_base64, res.audio_content_type);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Sarvam Dictate failed");
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  }

  async function submitText(textToSend?: string) {
    const clean = (textToSend ?? inputText).trim();
    if (busy) return;
    if (clean.length < 2) {
      setError(
        "Please enter at least 2 characters (e.g. Bench press 60kg 10 reps)."
      );
      return;
    }
    if (clean.length > 500) {
      setError("Message must be 500 characters or fewer.");
      return;
    }

    setError("");
    setBusy(true);
    try {
      const res = await postTextTurn({
        text: clean,
        language_code: languageCode,
        include_audio: true,
      });
      if (!textToSend) setInputText("");
      handleTurnSuccess(res);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Coach turn failed");
    } finally {
      setBusy(false);
    }
  }

  const displayedTranscript =
    transcript ?? `Tap the mic & speak: "${langPack.quickPrompts[0]}"`;
  const displayedReply = coachReply ?? langPack.coachGreeting;
  const displayedSpeaker = speaker ?? langPack.speaker;
  const latestJournal = journals[0];

  return (
    <section className="astro-card rounded-2xl p-4 sm:p-5 w-full min-w-0 h-full flex flex-col gap-4">
      <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100">
        <div className="min-w-0">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#6D28D9] bg-[#EDE7FB] px-2.5 py-0.5 rounded-full">
            Saaras v4 · 105B · Bulbul v4 · Dictate
          </span>
          <h2 className="font-display text-base font-bold text-[#1A1A1A] mt-1.5 leading-snug">
            Hands-Free Akhada Coach
          </h2>
        </div>

        <div className="shrink-0 whitespace-nowrap flex items-center gap-1.5 rounded-full bg-[#1A1A1A] px-3 py-1 text-white">
          <Timer className="h-3.5 w-3.5 text-[#A855F7]" />
          <span className="font-mono text-xs font-bold">
            {restLeft > 0 ? `${restLeft}s REST` : "READY"}
          </span>
        </div>
      </div>

      {/* Mode Switcher */}
      <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#F8F7FC] p-1 border border-slate-200/80 text-xs font-semibold">
        <button
          type="button"
          onClick={() => setMode("logger")}
          className={`rounded-lg py-1.5 px-2 transition flex items-center justify-center gap-1.5 cursor-pointer ${
            mode === "logger"
              ? "bg-white text-[#7C3AED] shadow-sm"
              : "text-[#6E6E6E] hover:text-[#1A1A1A]"
          }`}
        >
          <Dumbbell className="h-3.5 w-3.5" /> Set Logger
        </button>
        <button
          type="button"
          onClick={() => setMode("dictate")}
          className={`rounded-lg py-1.5 px-2 transition flex items-center justify-center gap-1.5 cursor-pointer ${
            mode === "dictate"
              ? "bg-white text-[#7C3AED] shadow-sm"
              : "text-[#6E6E6E] hover:text-[#1A1A1A]"
          }`}
        >
          <NotebookPen className="h-3.5 w-3.5" /> Dictate Journal
        </button>
      </div>

      {mode === "logger" ? (
        <>
          {/* Central Tap & Speak Mic Button */}
          <div className="flex flex-col items-center justify-center py-1">
            <div className="relative flex items-center justify-center">
              {(recording || busy) && (
                <span className="absolute h-28 w-28 rounded-full bg-[#7C3AED]/20 pulse-ring" />
              )}
              <button
                type="button"
                disabled={busy}
                onClick={() => toggleMic("logger")}
                className={`relative z-10 h-24 w-24 rounded-full flex flex-col items-center justify-center gap-1 font-bold text-xs tracking-wide transition cursor-pointer ${
                  recording
                    ? "bg-[#E53935] ring-4 ring-[#FCA5A5] text-white scale-105 shadow-lg shadow-red-500/25"
                    : "astro-btn-primary ring-4 ring-[#EDE7FB] hover:scale-105"
                } disabled:opacity-60`}
              >
                {recording ? (
                  <>
                    <Square className="h-6 w-6 fill-current" />
                    <span>STOP</span>
                  </>
                ) : (
                  <>
                    <Mic className="h-7 w-7 text-white" />
                    <span>{busy ? "THINKING..." : "TAP & SPEAK"}</span>
                  </>
                )}
              </button>
            </div>
            <p className="text-xs text-[#6E6E6E] text-center mt-2">
              {recording
                ? `Listening (${langPack.label})... tap STOP when done`
                : `Tap mic to log sets or ask form advice (${langPack.label})`}
            </p>
          </div>

          {/* Transcript & Coach Reply Bubbles */}
          <div className="space-y-2.5">
            <div className="rounded-xl bg-[#F8F7FC] border border-slate-200 p-3">
              <div className="text-[11px] uppercase tracking-wider text-[#6E6E6E] font-semibold mb-0.5">
                You Said (Saaras v4 STT)
              </div>
              <p className="text-sm font-medium text-[#1A1A1A]">
                &ldquo;{displayedTranscript}&rdquo;
              </p>
            </div>

            <div className="rounded-xl bg-[#F5F1FD] border border-[#D8BBFB] p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#7C3AED] text-white">
                  Coach Voice ({displayedSpeaker})
                </span>
                {audioB64 && (
                  <button
                    type="button"
                    onClick={() => playBase64Audio(audioB64)}
                    className="inline-flex items-center gap-1 text-xs text-[#6D28D9] font-semibold hover:underline shrink-0 cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5" /> Play Voice
                  </button>
                )}
              </div>
              <p className="text-sm text-[#1A1A1A] leading-relaxed font-medium">
                {displayedReply}
              </p>
              {nextTarget && (
                <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                  <TrendingUp className="h-3.5 w-3.5" />
                  Progressive Overload Next Target: {nextTarget.next_target}
                </div>
              )}
            </div>
          </div>

          {/* Quick Presets + Text Fallback */}
          <div className="space-y-2">
            <div className="flex flex-wrap gap-1.5">
              {langPack.quickPrompts.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={busy}
                  onClick={() => submitText(q)}
                  className="text-xs px-2.5 py-1 rounded-full bg-[#F8F7FC] hover:bg-[#EDE7FB] border border-slate-200 hover:border-[#D8BBFB] text-[#1A1A1A] font-medium transition cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitText();
              }}
              className="flex gap-2"
            >
              <input
                value={inputText}
                onChange={(e) => {
                  setInputText(e.target.value);
                  if (error) setError("");
                }}
                placeholder={langPack.inputPlaceholder}
                className={`flex-1 min-w-0 rounded-xl bg-[#F8F7FC] border px-3.5 py-2 text-sm text-[#1A1A1A] focus:outline-none ${
                  error
                    ? "border-[#E53935]"
                    : "border-slate-200 focus:border-[#7C3AED]"
                }`}
              />
              <button
                type="submit"
                disabled={busy}
                className="shrink-0 rounded-xl astro-btn-primary px-4 py-2 text-sm font-semibold flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
              >
                <Send className="h-4 w-4" /> Log
              </button>
            </form>
          </div>
        </>
      ) : (
        <div className="space-y-3">
          <div className="rounded-xl bg-[#F8F7FC] border border-slate-200 p-3.5 space-y-2.5">
            <div className="text-xs font-bold text-[#1A1A1A]">
              Post-Workout Recovery Journal (Sarvam Dictate)
            </div>
            <p className="text-xs text-[#6E6E6E]">
              Record or upload a 15–60s reflection on soreness, sleep, or PRs.
              Sarvam Dictate punctuates cleanly &amp; computes readiness.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => toggleMic("dictate")}
                className={`flex-1 rounded-xl py-2 px-3 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                  recording
                    ? "bg-[#E53935] text-white"
                    : "astro-btn-primary text-white"
                }`}
              >
                {recording ? (
                  <>
                    <Square className="h-3.5 w-3.5 fill-current" /> Stop Dictate
                  </>
                ) : (
                  <>
                    <Mic className="h-3.5 w-3.5" />{" "}
                    {busy ? "Transcribing..." : "Record Reflection"}
                  </>
                )}
              </button>
              <label className="rounded-xl border border-[#D8BBFB] bg-white hover:bg-[#EDE7FB] px-3 py-2 text-xs font-semibold text-[#7C3AED] flex items-center gap-1.5 cursor-pointer">
                <Upload className="h-3.5 w-3.5" /> Audio
                <input
                  type="file"
                  accept=".wav,.mp3,.webm,.m4a,.ogg"
                  onChange={handleDictateFile}
                  disabled={busy}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {latestJournal ? (
            <div className="rounded-xl bg-[#F5F1FD] border border-[#D8BBFB] p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#6D28D9]">
                  {latestJournal.muscle_focus}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold">
                  Readiness {latestJournal.recovery_score}/10
                </span>
              </div>
              <p className="text-xs text-[#1A1A1A] italic">
                &ldquo;{latestJournal.transcript}&rdquo;
              </p>
              <p className="text-xs text-[#6E6E6E] font-medium">
                {latestJournal.coach_takeaway}
              </p>
            </div>
          ) : (
            <div className="rounded-xl bg-[#F8F7FC] border border-dashed border-slate-200 p-3 text-xs text-[#6E6E6E]">
              No recovery journals dictated yet. Record or upload an audio clip
              above!
            </div>
          )}
        </div>
      )}

      {error && (
        <p className="text-xs text-[#E53935] bg-[#FFE9E6] border border-[#FF6B5E]/40 rounded-xl px-3 py-2">
          {error}
        </p>
      )}

      {/* Auto-Logged Sets & Meals Today */}
      <div className="mt-auto border-t border-slate-100 pt-3">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#1A1A1A] flex items-center gap-1.5">
            <Dumbbell className="h-3.5 w-3.5 text-[#7C3AED]" /> Auto-Logged
            Today ({logs.length + mealScans.length})
          </h3>
          <div className="flex items-center gap-2 text-xs font-semibold">
            <span className="text-[#D97706] flex items-center gap-1">
              <Flame className="h-3.5 w-3.5 text-[#F59E0B]" />
              {logs.reduce((acc, x) => acc + (x.calories_est || 0), 0)} burned
            </span>
            {mealScans.length > 0 && (
              <span className="text-[#16A34A] flex items-center gap-1">
                <Utensils className="h-3 w-3" />
                {mealScans.reduce((acc, m) => acc + (m.calories_est || 0), 0)} kcal eaten
              </span>
            )}
          </div>
        </div>

        {logs.length === 0 && mealScans.length === 0 ? (
          <p className="text-xs text-[#6E6E6E]">
            No sets or meals logged yet — tap a quick chip or speak into the mic!
          </p>
        ) : (
          <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
            {mealScans.slice(0, 3).map((meal) => (
              <div
                key={`meal-${meal.id}`}
                className="flex items-center justify-between rounded-xl bg-emerald-50/70 border border-emerald-200 px-3.5 py-2 text-xs"
              >
                <div className="min-w-0 truncate">
                  <span className="font-semibold text-[#1A1A1A]">
                    {meal.dish_name}
                  </span>
                  <span className="text-emerald-700 ml-2 font-medium">
                    +{Math.round(meal.protein_g)}g protein
                  </span>
                </div>
                <span className="shrink-0 text-emerald-700 font-mono font-semibold ml-2">
                  +{meal.calories_est} kcal
                </span>
              </div>
            ))}
            {logs.slice(0, 5).map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-xl bg-[#F8F7FC] border border-slate-200 px-3.5 py-2 text-xs"
              >
                <div className="min-w-0 truncate">
                  <span className="font-semibold text-[#1A1A1A]">
                    {item.exercise}
                  </span>
                  <span className="text-[#6E6E6E] ml-2">
                    {item.sets}×{item.reps}
                    {item.weight_kg > 0 ? ` @ ${item.weight_kg}kg` : ""}
                  </span>
                </div>
                <span className="shrink-0 text-[#7C3AED] font-mono font-semibold ml-2">
                  {item.calories_est > 0 ? `${item.calories_est} kcal burned` : "Logged"}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
