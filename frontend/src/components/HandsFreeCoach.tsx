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
  Sparkles,
} from "lucide-react";
import {
  WorkoutLog,
  playBase64Audio,
  postTextTurn,
  postVoiceTurn,
} from "@/lib/api";

interface Props {
  languageCode: string;
  logs: WorkoutLog[];
  onNewLog: (log: WorkoutLog) => void;
}

const QUICK_PROMPTS = [
  "Bench press 60kg 10 reps done!",
  "Squats 80kg 3 sets of 8 ho gaye",
  "150g paneer bhurji aur 2 roti khayi",
];

export default function HandsFreeCoach({
  languageCode,
  logs,
  onNewLog,
}: Props) {
  const [recording, setRecording] = useState(false);
  const [busy, setBusy] = useState(false);
  const [inputText, setInputText] = useState("");
  const [transcript, setTranscript] = useState(
    'Tap the mic & speak: "Bench press 60kg 10 reps done!"'
  );
  const [coachReply, setCoachReply] = useState(
    "Namaste champion! Aaj ka pehla set bol ke log karo — main rest timer aur agla move guide karunga."
  );
  const [audioB64, setAudioB64] = useState("");
  const [speaker, setSpeaker] = useState("ratan_hi_sports");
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
          setError("Audio clip was too short. Hold for 1–2 seconds and speak.");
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
        "Microphone access denied or unavailable. Use the quick Hinglish text box below!"
      );
    }
  }

  async function submitText(textToSend?: string) {
    const clean = (textToSend ?? inputText).trim();
    if (!clean || busy) return;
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

  return (
    <section className="rounded-2xl border border-[#8196F8]/30 bg-gradient-to-b from-[#1A1D45] to-[#12142E] p-6 shadow-2xl flex flex-col gap-5">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#FFB053] bg-[#FFB053]/10 border border-[#FFB053]/30 px-2.5 py-0.5 rounded-full">
            <Sparkles className="h-3 w-3" /> Saaras v4 + Sarvam 105B + Bulbul v4
          </span>
          <h2 className="text-xl font-bold text-white mt-1.5">
            Hands-Free Gym Voice Coach
          </h2>
        </div>

        <div className="flex items-center gap-2 rounded-xl bg-[#0B0D20] border border-white/10 px-3.5 py-2">
          <Timer className="h-4 w-4 text-[#FFB053]" />
          <span className="font-mono text-sm font-bold text-white">
            {restLeft > 0 ? `${restLeft}s Rest` : "Ready"}
          </span>
        </div>
      </div>

      {/* Central Tap & Speak Mic Button */}
      <div className="flex flex-col items-center justify-center py-3">
        <div className="relative flex items-center justify-center">
          {(recording || busy) && (
            <span className="absolute h-32 w-32 rounded-full bg-[#E96C2F]/35 pulse-ring" />
          )}
          <button
            type="button"
            disabled={busy}
            onClick={toggleMic}
            className={`relative z-10 h-28 w-28 rounded-full flex flex-col items-center justify-center gap-1.5 font-bold text-xs tracking-wide border-4 transition shadow-2xl cursor-pointer ${
              recording
                ? "bg-red-500 border-red-300 text-white scale-105"
                : "bg-gradient-to-br from-[#E96C2F] to-[#FFB053] border-[#FFD27A]/60 text-[#131313] hover:scale-105"
            } disabled:opacity-60`}
          >
            {recording ? (
              <>
                <Square className="h-7 w-7 fill-current" />
                <span>STOP</span>
              </>
            ) : (
              <>
                <Mic className="h-8 w-8" />
                <span>{busy ? "THINKING..." : "TAP & SPEAK"}</span>
              </>
            )}
          </button>
        </div>
        <p className="text-xs text-[#A6A9C8] mt-3">
          {recording
            ? "Listening in Hinglish / Indian languages... tap STOP when done"
            : "Tap mic & log your set, weight, reps, or ask form advice"}
        </p>
      </div>

      {/* Transcript & Coach Reply Bubbles */}
      <div className="space-y-3">
        <div className="rounded-xl bg-[#0D0F24] border border-white/10 p-3.5">
          <div className="text-[11px] uppercase tracking-wider text-[#8196F8] font-semibold mb-1">
            Live Hinglish Transcript (Saaras v4)
          </div>
          <p className="text-sm text-white">&ldquo;{transcript}&rdquo;</p>
        </div>

        <div className="rounded-xl bg-[#1F2358]/70 border border-[#FFB053]/30 p-3.5">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] uppercase tracking-wider text-[#FFB053] font-semibold">
              Akhada Coach ({speaker})
            </span>
            {audioB64 && (
              <button
                type="button"
                onClick={() => playBase64Audio(audioB64)}
                className="inline-flex items-center gap-1 text-xs text-[#FFB053] hover:underline cursor-pointer"
              >
                <Volume2 className="h-3.5 w-3.5" /> Play Voice
              </button>
            )}
          </div>
          <p className="text-sm text-[#FBFAFA] leading-relaxed">{coachReply}</p>
        </div>
      </div>

      {/* Quick Presets + Text Fallback */}
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">
          {QUICK_PROMPTS.map((q) => (
            <button
              key={q}
              type="button"
              disabled={busy}
              onClick={() => submitText(q)}
              className="text-xs px-2.5 py-1 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-[#D5DAFF] transition cursor-pointer"
            >
              ⚡ {q}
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
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Or type Hinglish set/meal (e.g., Deadlift 100kg 5 reps done)..."
            className="flex-1 rounded-xl bg-[#0D0F24] border border-white/12 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#FFB053]"
          />
          <button
            type="submit"
            disabled={busy || !inputText.trim()}
            className="rounded-xl bg-[#3133A3] hover:bg-[#3f42c4] px-4 py-2.5 text-white text-sm font-semibold flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
          >
            <Send className="h-4 w-4" /> Log
          </button>
        </form>
      </div>

      {error && (
        <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      {/* Auto-Logged Sets Table */}
      <div className="border-t border-white/10 pt-4">
        <div className="flex items-center justify-between mb-2.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#A6A9C8] flex items-center gap-1.5">
            <Dumbbell className="h-3.5 w-3.5 text-[#E96C2F]" /> Auto-Logged
            Today ({logs.length})
          </h3>
          <span className="text-xs text-[#6FD39C] flex items-center gap-1">
            <Flame className="h-3.5 w-3.5" />
            {logs.reduce((acc, x) => acc + (x.calories_est || 0), 0)} kcal
          </span>
        </div>

        {logs.length === 0 ? (
          <p className="text-xs text-[#A6A9C8]">
            No sets logged yet — tap a quick preset or speak into the mic!
          </p>
        ) : (
          <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
            {logs.slice(0, 6).map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-lg bg-[#0D0F24]/90 border border-white/8 px-3 py-2 text-xs"
              >
                <div>
                  <span className="font-semibold text-white">
                    {item.exercise}
                  </span>
                  <span className="text-[#A6A9C8] ml-2">
                    {item.sets}×{item.reps}
                    {item.weight_kg > 0 ? ` @ ${item.weight_kg}kg` : ""}
                  </span>
                </div>
                <span className="text-[#FFB053] font-mono">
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
