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
      setError(
        e instanceof Error ? e.message : "Failed to trigger wake-up call"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="heritage-card rounded-2xl p-5 flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#C9A24B]/25">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-[#123A4B] border border-[#C9A24B]/50 flex items-center justify-center text-[#E4C877]">
            <Bell className="h-4 w-4" />
          </div>
          <div>
            <h2 className="font-display font-bold text-base text-[#1A2A31] leading-tight">
              Morning Wake-Up Call
            </h2>
            <p className="text-xs text-[#5B6B72]">
              105B Script + Bulbul Sports Voice
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setEnabled(!enabled)}
          className={`px-3 py-1 rounded-full text-xs font-semibold border transition cursor-pointer ${
            enabled
              ? "bg-[#123A4B] text-[#E4C877] border-[#C9A24B]"
              : "bg-[#FBF6EC] text-[#5B6B72] border-[#C9A24B]/30"
          }`}
        >
          {enabled ? "ON" : "PAUSED"}
        </button>
      </div>

      <div className="space-y-3 text-sm">
        <label className="block">
          <span className="text-xs font-medium text-[#5B6B72]">Your Name</span>
          <input
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            className="mt-1 w-full rounded-xl bg-[#FBF6EC] border border-[#C9A24B]/40 px-3 py-2 text-[#1A2A31] focus:outline-none focus:border-[#123A4B]"
            placeholder="e.g. Jayesh"
          />
        </label>

        <label className="block">
          <span className="text-xs font-medium text-[#5B6B72]">
            Phone Number
          </span>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="mt-1 w-full rounded-xl bg-[#FBF6EC] border border-[#C9A24B]/40 px-3 py-2 text-[#1A2A31] focus:outline-none focus:border-[#123A4B]"
            placeholder="+91 98765-43210"
          />
        </label>

        <div className="grid grid-cols-2 gap-2.5">
          <label className="block">
            <span className="text-xs font-medium text-[#5B6B72] flex items-center gap-1">
              <Clock className="h-3 w-3 text-[#C9A24B]" /> Alarm
            </span>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="mt-1 w-full rounded-xl bg-[#FBF6EC] border border-[#C9A24B]/40 px-3 py-2 text-[#1A2A31] focus:outline-none focus:border-[#123A4B]"
            />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-[#5B6B72]">
              Today&apos;s Focus
            </span>
            <input
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              className="mt-1 w-full rounded-xl bg-[#FBF6EC] border border-[#C9A24B]/40 px-3 py-2 text-[#1A2A31] focus:outline-none focus:border-[#123A4B]"
            />
          </label>
        </div>
      </div>

      <button
        type="button"
        disabled={loading}
        onClick={handleCallNow}
        className="w-full rounded-full bg-gradient-to-r from-[#C0202E] to-[#9E1622] text-white font-semibold py-3 px-4 flex items-center justify-center gap-2 shadow-md shadow-[#C0202E]/20 hover:brightness-105 active:scale-[0.99] transition disabled:opacity-50 cursor-pointer"
      >
        <PhoneCall className="h-4 w-4" />
        {loading ? "Dialing Akhada Coach..." : "Call Me Now"}
      </button>

      {error && (
        <p className="text-xs text-[#C0202E] bg-[#C0202E]/10 border border-[#C0202E]/25 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      {latestCall && (
        <div className="rounded-xl bg-[#FBF6EC] border border-[#C9A24B]/35 p-3.5 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1 text-[#123A4B] font-semibold">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#1E7B4C]" />
              {latestCall.dispatch_mode === "spokiva_telephony"
                ? "Live PSTN Call Dispatched"
                : "Browser Accountability Call Ready"}
            </span>
            {activeAudio && (
              <button
                type="button"
                onClick={() => playBase64Audio(activeAudio)}
                className="inline-flex items-center gap-1 text-[#C0202E] font-semibold hover:underline cursor-pointer"
              >
                <Volume2 className="h-3.5 w-3.5" /> Replay
              </button>
            )}
          </div>
          <p className="text-xs text-[#1A2A31] leading-relaxed italic">
            &ldquo;{latestCall.script_text}&rdquo;
          </p>
        </div>
      )}
    </section>
  );
}
