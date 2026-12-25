"use client";

import { useState } from "react";
import {
  Bell,
  PhoneCall,
  Volume2,
  Clock,
  CheckCircle2,
  RefreshCw,
  Radio,
} from "lucide-react";
import {
  WakeupCall,
  fetchSpokivaCallStatus,
  playBase64Audio,
  postWakeupCall,
} from "@/lib/api";

interface Props {
  languageCode: string;
  calls: WakeupCall[];
  spokivaReady?: boolean;
  onCallCreated: (call: WakeupCall) => void;
  onCallUpdated?: (call: WakeupCall) => void;
}

interface FieldErrors {
  userName?: string;
  phone?: string;
  time?: string;
  goal?: string;
}

export default function WakeupCallCard({
  languageCode,
  calls,
  spokivaReady = false,
  onCallCreated,
  onCallUpdated,
}: Props) {
  const [userName, setUserName] = useState("Jayesh");
  const [phone, setPhone] = useState("+91 98765-43210");
  const [time, setTime] = useState("06:30");
  const [goal, setGoal] = useState("Push Day & 30m Cardio");
  const [usePstn, setUsePstn] = useState(true);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [activeAudio, setActiveAudio] = useState<string>("");
  const [dispatchNote, setDispatchNote] = useState<string>("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [error, setError] = useState("");

  const latestCall = calls[0];

  function validateFields(): boolean {
    const next: FieldErrors = {};
    const cleanName = userName.trim();
    const digits = phone.replace(/\D/g, "");
    const cleanGoal = goal.trim();

    if (cleanName.length < 2 || cleanName.length > 60) {
      next.userName = "Enter a valid name (2–60 characters).";
    }
    if (digits.length < 10 || digits.length > 15) {
      next.phone = "Enter a valid 10-digit Indian or +91 E.164 number.";
    }
    if (!/^\d{2}:\d{2}$/.test(time)) {
      next.time = "Select a valid HH:MM alarm time.";
    }
    if (cleanGoal.length < 2 || cleanGoal.length > 120) {
      next.goal = "Enter today's workout focus (2–120 characters).";
    }

    setFieldErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleCallNow() {
    setError("");
    setDispatchNote("");
    if (!validateFields()) return;

    setLoading(true);
    try {
      const res = await postWakeupCall({
        user_name: userName.trim(),
        phone_number: phone.trim(),
        scheduled_time: time,
        goal: goal.trim(),
        language_code: languageCode,
        use_pstn: usePstn,
      });
      onCallCreated(res.call);
      if (res.dispatch_note) {
        setDispatchNote(res.dispatch_note);
      }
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

  async function handleRefreshStatus() {
    if (!latestCall?.external_call_id) return;
    setRefreshing(true);
    setError("");
    try {
      const res = await fetchSpokivaCallStatus(latestCall.external_call_id);
      const nextStatus = res?.spokiva_status?.status;
      if (nextStatus && onCallUpdated) {
        onCallUpdated({ ...latestCall, status: nextStatus });
      }
    } catch (e: unknown) {
      setError(
        e instanceof Error ? e.message : "Could not refresh Spokiva status"
      );
    } finally {
      setRefreshing(false);
    }
  }

  return (
    <section className="heritage-card rounded-2xl p-5 flex flex-col gap-4">
      <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#C9A24B]/30">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="h-9 w-9 shrink-0 rounded-xl bg-[#FBF6EC] border border-[#C9A24B]/55 flex items-center justify-center text-[#C0202E]">
            <Bell className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <h2 className="font-display font-bold text-base text-[#1A2A31] leading-snug">
              Morning Wake-Up Call
            </h2>
            <p className="text-xs text-[#5B6B72]">
              Sarvam 105B + Spokiva Voice AI
            </p>
          </div>
        </div>
        <span
          className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
            spokivaReady
              ? "bg-[#123A4B] text-[#E4C877]"
              : "bg-[#FBF6EC] text-[#5B6B72] border border-[#C9A24B]/40"
          }`}
        >
          <Radio className="h-3 w-3 shrink-0" />
          {spokivaReady ? "Spokiva Live" : "Browser Audio"}
        </span>
      </div>

      <div className="space-y-3 text-sm">
        <label className="block">
          <span className="text-xs font-medium text-[#5B6B72]">Your Name</span>
          <input
            value={userName}
            onChange={(e) => {
              setUserName(e.target.value);
              if (fieldErrors.userName) {
                setFieldErrors((f) => ({ ...f, userName: undefined }));
              }
            }}
            className={`mt-1 w-full rounded-xl bg-[#FBF6EC] border px-3 py-2 text-[#1A2A31] focus:outline-none ${
              fieldErrors.userName
                ? "border-[#C0202E]"
                : "border-[#C9A24B]/45 focus:border-[#123A4B]"
            }`}
            placeholder="e.g. Jayesh"
          />
          {fieldErrors.userName && (
            <p className="mt-1 text-[11px] text-[#C0202E] font-medium">
              {fieldErrors.userName}
            </p>
          )}
        </label>

        <label className="block">
          <span className="text-xs font-medium text-[#5B6B72]">
            Phone Number (Real +91 triggers Spokiva PSTN Call)
          </span>
          <input
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              if (fieldErrors.phone) {
                setFieldErrors((f) => ({ ...f, phone: undefined }));
              }
            }}
            className={`mt-1 w-full rounded-xl bg-[#FBF6EC] border px-3 py-2 text-[#1A2A31] focus:outline-none ${
              fieldErrors.phone
                ? "border-[#C0202E]"
                : "border-[#C9A24B]/45 focus:border-[#123A4B]"
            }`}
            placeholder="+91 98765-43210"
          />
          {fieldErrors.phone && (
            <p className="mt-1 text-[11px] text-[#C0202E] font-medium">
              {fieldErrors.phone}
            </p>
          )}
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <label className="block">
            <span className="text-xs font-medium text-[#5B6B72] flex items-center gap-1">
              <Clock className="h-3 w-3 text-[#C9A24B]" /> Alarm
            </span>
            <input
              type="time"
              value={time}
              onChange={(e) => {
                setTime(e.target.value);
                if (fieldErrors.time) {
                  setFieldErrors((f) => ({ ...f, time: undefined }));
                }
              }}
              className={`mt-1 w-full rounded-xl bg-[#FBF6EC] border px-3 py-2 text-[#1A2A31] focus:outline-none ${
                fieldErrors.time
                  ? "border-[#C0202E]"
                  : "border-[#C9A24B]/45 focus:border-[#123A4B]"
              }`}
            />
            {fieldErrors.time && (
              <p className="mt-1 text-[11px] text-[#C0202E] font-medium">
                {fieldErrors.time}
              </p>
            )}
          </label>
          <label className="block">
            <span className="text-xs font-medium text-[#5B6B72]">
              Today&apos;s Focus
            </span>
            <input
              value={goal}
              onChange={(e) => {
                setGoal(e.target.value);
                if (fieldErrors.goal) {
                  setFieldErrors((f) => ({ ...f, goal: undefined }));
                }
              }}
              className={`mt-1 w-full rounded-xl bg-[#FBF6EC] border px-3 py-2 text-[#1A2A31] focus:outline-none ${
                fieldErrors.goal
                  ? "border-[#C0202E]"
                  : "border-[#C9A24B]/45 focus:border-[#123A4B]"
              }`}
              placeholder="Push Day & Cardio"
            />
            {fieldErrors.goal && (
              <p className="mt-1 text-[11px] text-[#C0202E] font-medium">
                {fieldErrors.goal}
              </p>
            )}
          </label>
        </div>

        <label className="flex items-center justify-between gap-2 rounded-xl bg-[#FBF6EC] border border-[#C9A24B]/35 px-3 py-2 cursor-pointer">
          <span className="text-xs font-medium text-[#1A2A31]">
            Place real phone call via Spokiva
          </span>
          <input
            type="checkbox"
            checked={usePstn}
            onChange={(e) => setUsePstn(e.target.checked)}
            className="accent-[#C0202E] h-4 w-4 shrink-0 cursor-pointer"
          />
        </label>
      </div>

      <button
        type="button"
        disabled={loading}
        onClick={handleCallNow}
        className="w-full rounded-full bg-gradient-to-r from-[#C0202E] to-[#9E1622] text-white font-semibold py-2.5 px-4 flex items-center justify-center gap-2 shadow-sm hover:brightness-105 active:scale-[0.99] transition disabled:opacity-50 cursor-pointer"
      >
        <PhoneCall className="h-4 w-4 shrink-0" />
        {loading ? "Dialing via Spokiva..." : "Call Me Now"}
      </button>

      {error && (
        <p className="text-xs text-[#C0202E] bg-[#C0202E]/10 border border-[#C0202E]/25 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      {latestCall && (
        <div className="rounded-xl bg-[#FBF6EC] border border-[#C9A24B]/40 p-3.5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1 text-[#123A4B] font-semibold whitespace-nowrap">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#1E7B4C] shrink-0" />
              {latestCall.dispatch_mode === "spokiva_telephony"
                ? `Spokiva PSTN · ${latestCall.status}`
                : "Bulbul Browser Preview"}
            </span>
            <div className="flex items-center gap-2.5 shrink-0">
              {latestCall.external_call_id && (
                <button
                  type="button"
                  disabled={refreshing}
                  onClick={handleRefreshStatus}
                  className="inline-flex items-center gap-1 text-[#123A4B] font-semibold hover:underline whitespace-nowrap cursor-pointer"
                >
                  <RefreshCw
                    className={`h-3 w-3 ${refreshing ? "animate-spin" : ""}`}
                  />
                  Status
                </button>
              )}
              {activeAudio && (
                <button
                  type="button"
                  onClick={() => playBase64Audio(activeAudio)}
                  className="inline-flex items-center gap-1 text-[#C0202E] font-semibold hover:underline whitespace-nowrap cursor-pointer"
                >
                  <Volume2 className="h-3.5 w-3.5" /> Replay
                </button>
              )}
            </div>
          </div>
          {dispatchNote && (
            <p className="text-[11px] text-[#5B6B72]">{dispatchNote}</p>
          )}
          <p className="text-xs text-[#1A2A31] leading-relaxed italic">
            &ldquo;{latestCall.script_text}&rdquo;
          </p>
        </div>
      )}
    </section>
  );
}
