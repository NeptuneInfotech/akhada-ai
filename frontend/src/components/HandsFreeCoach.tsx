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
} from "lucide-react";
import {
  WorkoutLog,
  playBase64Audio,
  postTextTurn,
  postVoiceTurn,
} from "@/lib/api";
import { getLanguagePack } from "@/lib/languages";

interface Props {
  languageCode: string;
  logs: WorkoutLog[];
  onNewLog: (log: WorkoutLog) => void;
}

export default function HandsFreeCoach({
  languageCode,
  logs,
  onNewLog,
}: Props) {
  const langPack = getLanguagePack(languageCode);

  const [recording, setRecording] = useState(false);
  const [busy, setBusy] = useState(false);
  const [inputText, setInputText] = useState("");
  const [transcript, setTranscript] = useState<string | null>(null);
  const [coachReply, setCoachReply] = useState<string | null>(null);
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
    audio_base64?: string;
    audio_content_type?: string;
    speaker?: string;
  }) {
    setTranscript(res.transcript);
    setCoachReply(res.turn.coach_reply);
    if (res.speaker) setSpeaker(res.speaker);
    if (res.turn.rest_seconds && res.turn.rest_seconds > 0) {
      setRestLeft(res.turn.rest_seconds);
    }
    if (res.saved_log) {
      onNewLog(res.saved_log);
    }
    if (res.audio_base64) {
      setAudioB64(res.audio_base64);
      playBase64Audio(res.audio_base64, res.audio_content_type);
    }
  }

  async function toggleMic() {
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
        "Voice recording is unavailable in this browser. Type your set below instead!"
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
          fd.append("audio", blob, "gym_voice.webm");
          fd.append("language_code", languageCode);
          fd.append("stt_mode", "codemix");
          const res = await postVoiceTurn(fd);
          handleTurnSuccess(res);
        } catch (e: unknown) {
          setError(e instanceof Error ? e.message : "Voice turn failed");
        } finally {
          setBusy(false);
        }
      };
      recorderRef.current = rec;
      rec.start();
      setRecording(true);
    } catch {
      setError(
        "Microphone permission blocked or missing. Allow mic access or type your set below."
      );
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

  return (
    <section className="astro-card rounded-2xl p-5 w-full h-full flex flex-col gap-4">
      <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100">
        <div className="min-w-0">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#6D28D9] bg-[#EDE7FB] px-2.5 py-0.5 rounded-full">
            Saaras v4 · Sarvam 105B · Bulbul v4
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

      {/* Central Tap & Speak Mic Button */}
      <div className="flex flex-col items-center justify-center py-2">
        <div className="relative flex items-center justify-center">
          {(recording || busy) && (
            <span className="absolute h-32 w-32 rounded-full bg-[#7C3AED]/20 pulse-ring" />
          )}
          <button
            type="button"
            disabled={busy}
            onClick={toggleMic}
            className={`relative z-10 h-28 w-28 rounded-full flex flex-col items-center justify-center gap-1.5 font-bold text-xs tracking-wide transition cursor-pointer ${
              recording
                ? "bg-[#E53935] ring-4 ring-[#FCA5A5] text-white scale-105 shadow-lg shadow-red-500/25"
                : "astro-btn-primary ring-4 ring-[#EDE7FB] hover:scale-105"
            } disabled:opacity-60`}
          >
            {recording ? (
              <>
                <Square className="h-7 w-7 fill-current" />
                <span>STOP</span>
              </>
            ) : (
              <>
                <Mic className="h-8 w-8 text-white" />
                <span>{busy ? "THINKING..." : "TAP & SPEAK"}</span>
              </>
            )}
          </button>
        </div>
        <p className="text-xs text-[#6E6E6E] text-center mt-3">
          {recording
            ? `Listening (${langPack.label})... tap STOP when done`
            : `Tap mic to log sets or ask form advice (${langPack.label})`}
        </p>
      </div>

      {/* Transcript & Coach Reply Bubbles */}
      <div className="space-y-3">
        <div className="rounded-xl bg-[#F8F7FC] border border-slate-200 p-3.5">
          <div className="text-[11px] uppercase tracking-wider text-[#6E6E6E] font-semibold mb-1">
            You Said (Saaras v4 STT)
          </div>
          <p className="text-sm font-medium text-[#1A1A1A]">
            &ldquo;{displayedTranscript}&rdquo;
          </p>
        </div>

        <div className="rounded-xl bg-[#F5F1FD] border border-[#D8BBFB] p-4">
          <div className="flex items-center justify-between gap-2 mb-1.5">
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
        </div>
      </div>

      {/* Quick Presets + Text Fallback */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap gap-1.5">
          {langPack.quickPrompts.map((q) => (
            <button
              key={q}
              type="button"
              disabled={busy}
              onClick={() => submitText(q)}
              className="text-xs px-3 py-1 rounded-full bg-[#F8F7FC] hover:bg-[#EDE7FB] border border-slate-200 hover:border-[#D8BBFB] text-[#1A1A1A] font-medium transition cursor-pointer"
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

      {error && (
        <p className="text-xs text-[#E53935] bg-[#FFE9E6] border border-[#FF6B5E]/40 rounded-xl px-3 py-2">
          {error}
        </p>
      )}

      {/* Auto-Logged Sets Table */}
      <div className="mt-auto border-t border-slate-100 pt-3.5">
        <div className="flex items-center justify-between mb-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#1A1A1A] flex items-center gap-1.5">
            <Dumbbell className="h-3.5 w-3.5 text-[#7C3AED]" /> Auto-Logged
            Today ({logs.length})
          </h3>
          <span className="text-xs font-semibold text-[#16A34A] flex items-center gap-1">
            <Flame className="h-3.5 w-3.5 text-[#F59E0B]" />
            {logs.reduce((acc, x) => acc + (x.calories_est || 0), 0)} kcal
          </span>
        </div>

        {logs.length === 0 ? (
          <p className="text-xs text-[#6E6E6E]">
            No sets logged yet — tap a quick chip or speak into the mic!
          </p>
        ) : (
          <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
            {logs.slice(0, 6).map((item) => (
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
                  {item.calories_est > 0 ? `${item.calories_est} kcal` : "Logged"}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
