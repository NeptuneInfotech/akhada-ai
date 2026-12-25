export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL !== undefined
    ? process.env.NEXT_PUBLIC_API_URL
    : "http://localhost:8000";

export interface WorkoutLog {
  id: number;
  exercise: string;
  sets: number;
  reps: number;
  weight_kg: number;
  calories_est: number;
  transcript: string;
  coach_reply: string;
  language_code: string;
  created_at: string;
}

export interface FitnessPlan {
  id: number;
  filename: string;
  language_code: string;
  raw_markdown: string;
  parsed: {
    title?: string;
    daily_protein_g?: number;
    daily_calories?: number;
    exercises?: { name: string; sets: string; reps: string }[];
    indian_meal_highlights?: string[];
    summary?: string;
  };
  created_at: string;
}

export interface WakeupCall {
  id: number;
  user_name: string;
  phone_number: string;
  scheduled_time: string;
  goal: string;
  language_code: string;
  status: string;
  dispatch_mode: string;
  script_text: string;
  external_call_id?: string | null;
  created_at: string;
}

export interface PrismCheck {
  id: number;
  dilemma: string;
  context: string;
  verdict: "LEGIT_RECOVERY" | "NO_EXCUSES_GO";
  skip_probability: number;
  discipline_score: string;
  probabilities: {
    allow_skip_or_cheat?: number;
    action_probabilities?: Record<string, number>;
    discipline_probabilities?: Record<string, number>;
  };
  coach_roast: string;
  created_at: string;
}

export interface DashboardSnapshot {
  workout_logs: WorkoutLog[];
  plans: FitnessPlan[];
  wakeup_calls: WakeupCall[];
  prism_checks: PrismCheck[];
  integrations?: {
    sarvam_configured: boolean;
    spokiva_telephony_configured: boolean;
    spokiva_pstn_used_today: number;
    spokiva_pstn_daily_max: number;
  };
  totals: {
    total_sets: number;
    total_calories_est: number;
    workouts_count: number;
  };
}

export async function fetchDashboard(): Promise<DashboardSnapshot> {
  const res = await fetch(`${API_BASE}/api/dashboard`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to load AkhadaAI dashboard");
  return res.json();
}

export async function postTextTurn(payload: {
  text: string;
  language_code: string;
  include_audio?: boolean;
}) {
  const res = await fetch(`${API_BASE}/api/coach/text-turn`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Voice turn failed");
  }
  return res.json();
}

export async function postVoiceTurn(formData: FormData) {
  const res = await fetch(`${API_BASE}/api/coach/voice-turn`, {
    method: "POST",
    body: formData,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Audio upload failed");
  }
  return res.json();
}

export async function postWakeupCall(payload: {
  user_name: string;
  phone_number: string;
  scheduled_time: string;
  goal: string;
  language_code: string;
  use_pstn?: boolean;
}) {
  const res = await fetch(`${API_BASE}/api/wakeup/trigger`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Wake-up call failed");
  }
  return res.json();
}

export async function fetchSpokivaCallStatus(spokivaCallId: string) {
  const res = await fetch(`${API_BASE}/api/wakeup/status/${spokivaCallId}`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Could not refresh Spokiva call status");
  return res.json();
}

export async function uploadPlanDocument(formData: FormData) {
  const res = await fetch(`${API_BASE}/api/plans/upload`, {
    method: "POST",
    body: formData,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Document AI upload failed");
  }
  return res.json();
}

export async function postPrismJudge(payload: {
  dilemma: string;
  context?: string;
  language_code: string;
  include_audio?: boolean;
}) {
  const res = await fetch(`${API_BASE}/api/judge`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Sarvam Prism check failed");
  }
  return res.json();
}

export async function translateSummary(text: string, target_language_code: string) {
  const res = await fetch(`${API_BASE}/api/coach/translate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, target_language_code }),
  });
  if (!res.ok) throw new Error("Translation failed");
  return res.json();
}

export function playBase64Audio(
  base64?: string,
  contentType = "audio/mpeg"
): HTMLAudioElement | null {
  if (!base64) return null;
  try {
    const audio = new Audio(`data:${contentType};base64,${base64}`);
    audio.play().catch(() => {});
    return audio;
  } catch {
    return null;
  }
}
