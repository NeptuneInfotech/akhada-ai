"use client";

import { useState } from "react";
import { Bell, PhoneCall, Volume2, Clock, CheckCircle2 } from "lucide-react";
import { WakeupCall, playBase64Audio, postWakeupCall } from "@/lib/api";

interface Props {
  languageCode: string;
  calls: WakeupCall[];
  onCallCreated: (call: WakeupCall) => void;
}

export default function WakeupCallCard({
  languageCode,
  calls,
  onCallCreated,
}: Props) {
  const [userName, setUserName] = useState("Jayesh");
  const [phone, setPhone] = useState("+91 98765-43210");
  const [time, setTime] = useState("06:30");
  const [goal, setGoal] = useState("Push Day & 30m Cardio");
  const [enabled, setEnabled] = useState(true);
  const [loading, setLoading] = useState(false);
  const [activeAudio, setActiveAudio] = useState<string>("");
  const [error, setError] = useState("");

  const latestCall = calls[0];

  async function handleCallNow() {
    setLoading(true);
    setError("");
    try {
      const res = await postWakeupCall({
        user_name: userName,
        phone_number: phone,
        scheduled_time: time,
        goal,
        language_code: languageCode,
      });
      onCallCreated(res.call);
      if (res.audio_base64) {
        setActiveAudio(res.audio_base64);
        playBase64Audio(res.audio_base64, res.audio_content_type);
      }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to trigger wake-up call");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="rounded-2xl border border-white/12 bg-[#141633]/90 p-5 shadow-xl flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-[#E96C2F]/20 border border-[#E96C2F]/40 flex items-center justify-center text-[#FFB053]">
            <Bell className="h-4 w-4" />
          </div>
          <div>
            <h2 className="font-semibold text-base text-white leading-tight">
              Morning Wake-Up Call
            </h2>
            <p className="text-xs text-[#A6A9C8]">
              105B Script + Bulbul Sports Voice
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setEnabled(!enabled)}
          className={`px-3 py-1 rounded-full text-xs font-semibold border transition ${
            enabled
              ? "bg-[#E96C2F] text-[#131313] border-[#E96C2F]"
              : "bg-white/5 text-[#A6A9C8] border-white/15"
          }`}
        >
          {enabled ? "ON" : "PAUSED"}
        </button>
      </div>

      <div className="space-y-3 text-sm">
        <label className="block">
          <span className="text-xs text-[#A6A9C8]">Your Name</span>
          <input
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            className="mt-1 w-full rounded-xl bg-[#0D0F24] border border-white/12 px-3 py-2 text-white focus:outline-none focus:border-[#FFB053]"
            placeholder="e.g. Jayesh"
          />
        </label>

        <label className="block">
          <span className="text-xs text-[#A6A9C8]">Phone Number</span>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="mt-1 w-full rounded-xl bg-[#0D0F24] border border-white/12 px-3 py-2 text-white focus:outline-none focus:border-[#FFB053]"
            placeholder="+91 9876543210"
          />
        </label>

        <div className="grid grid-cols-2 gap-2.5">
          <label className="block">
            <span className="text-xs text-[#A6A9C8] flex items-center gap-1">
              <Clock className="h-3 w-3" /> Alarm Time
            </span>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="mt-1 w-full rounded-xl bg-[#0D0F24] border border-white/12 px-3 py-2 text-white focus:outline-none focus:border-[#FFB053]"
            />
          </label>
          <label className="block">
            <span className="text-xs text-[#A6A9C8]">Today&apos;s Focus</span>
            <input
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              className="mt-1 w-full rounded-xl bg-[#0D0F24] border border-white/12 px-3 py-2 text-white focus:outline-none focus:border-[#FFB053]"
            />
          </label>
        </div>
      </div>

      <button
        type="button"
        disabled={loading}
        onClick={handleCallNow}
        className="w-full rounded-xl bg-gradient-to-r from-[#E96C2F] to-[#FFB053] text-[#131313] font-bold py-3 px-4 flex items-center justify-center gap-2 hover:brightness-105 active:scale-[0.99] transition disabled:opacity-50 cursor-pointer"
      >
        <PhoneCall className="h-4 w-4" />
        {loading ? "Dialing Akhada Coach..." : "Call Me Now"}
      </button>

      {error && (
        <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      {latestCall && (
        <div className="rounded-xl bg-[#0D0F24] border border-white/10 p-3.5 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1 text-[#6FD39C] font-medium">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {latestCall.dispatch_mode === "spokiva_telephony"
                ? "Live PSTN Call Dispatched"
                : "Browser Accountability Call Ready"}
            </span>
            {activeAudio && (
              <button
                type="button"
                onClick={() => playBase64Audio(activeAudio)}
                className="inline-flex items-center gap-1 text-[#FFB053] hover:underline cursor-pointer"
              >
                <Volume2 className="h-3.5 w-3.5" /> Replay
              </button>
            )}
          </div>
          <p className="text-xs text-[#D5DAFF] leading-relaxed italic">
            &ldquo;{latestCall.script_text}&rdquo;
          </p>
        </div>
      )}
    </section>
  );
}
