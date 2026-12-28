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

export interface MealScan {
  id: number;
  dish_name: string;
  calories_est: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  sugar_g: number;
  health_verdict: "CLEAN_FUEL" | "BALANCED" | "HIGH_SUGAR_OR_OIL" | string;
  hidden_flags: string[];
  indian_swap: string;
  coach_note: string;
  language_code: string;
  created_at: string;
}

export interface DictationJournal {
  id: number;
  transcript: string;
  recovery_score: number;
  muscle_focus: string;
  coach_takeaway: string;
  language_code: string;
  created_at: string;
}

export interface ClonedVoice {
  voice_id: string;
  name: string;
  language: string;
  gender: string;
}

export interface NextTarget {
  exercise: string;
  current: string;
  next_target: string;
}

export interface DashboardSnapshot {
  session_id?: string;
  workout_logs: WorkoutLog[];
  plans: FitnessPlan[];
  wakeup_calls: WakeupCall[];
  prism_checks: PrismCheck[];
  meal_scans?: MealScan[];
  dictation_journals?: DictationJournal[];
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

export type WorkspaceMode = "personal" | "demo";

const PERSONAL_ID_KEY = "akhada_personal_session_id";
const MODE_KEY = "akhada_workspace_mode";

export function getOrCreatePersonalSessionId(): string {
  if (typeof window === "undefined") return "demo";
  let id = window.localStorage.getItem(PERSONAL_ID_KEY);
  if (!id || !/^[a-zA-Z0-9_-]{6,48}$/.test(id)) {
    const rand = Math.random().toString(36).slice(2, 10);
    id = `athlete_${rand}`;
    window.localStorage.setItem(PERSONAL_ID_KEY, id);
  }
  return id;
}

export function getActiveWorkspaceMode(): WorkspaceMode {
  if (typeof window === "undefined") return "personal";
  const m = window.localStorage.getItem(MODE_KEY);
  return m === "demo" ? "demo" : "personal";
}

export function setActiveWorkspaceMode(mode: WorkspaceMode): string {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(MODE_KEY, mode);
  }
  return getActiveSessionId();
}

export function getActiveSessionId(): string {
  if (typeof window === "undefined") return "demo";
  return getActiveWorkspaceMode() === "demo"
    ? "demo"
    : getOrCreatePersonalSessionId();
}

function sessionHeaders(extra: Record<string, string> = {}): Record<string, string> {
  return {
    "X-Akhada-Session": getActiveSessionId(),
    ...extra,
  };
}

export async function fetchDashboard(): Promise<DashboardSnapshot> {
  const res = await fetch(`${API_BASE}/api/dashboard`, {
    headers: sessionHeaders(),
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Failed to load AkhadaAI dashboard");
  return res.json();
}

export async function resetPersonalSession() {
  const res = await fetch(`${API_BASE}/api/session/reset`, {
    method: "POST",
    headers: sessionHeaders(),
  });
  if (!res.ok) throw new Error("Failed to reset personal workout log");
  return res.json();
}

export async function postTextTurn(payload: {
  text: string;
  language_code: string;
  include_audio?: boolean;
}) {
  const res = await fetch(`${API_BASE}/api/coach/text-turn`, {
    method: "POST",
    headers: sessionHeaders({ "Content-Type": "application/json" }),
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
    headers: sessionHeaders(),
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
  cloned_voice_id?: string | null;
}) {
  const res = await fetch(`${API_BASE}/api/wakeup/trigger`, {
    method: "POST",
    headers: sessionHeaders({ "Content-Type": "application/json" }),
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
    headers: sessionHeaders(),
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Could not refresh Spokiva call status");
  return res.json();
}

export async function uploadPlanDocument(formData: FormData) {
  const res = await fetch(`${API_BASE}/api/plans/upload`, {
    method: "POST",
    headers: sessionHeaders(),
    body: formData,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Document AI upload failed");
  }
  return res.json();
}

export async function postMealScan(formData: FormData) {
  const res = await fetch(`${API_BASE}/api/nutrition/scan`, {
    method: "POST",
    headers: sessionHeaders(),
    body: formData,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Token Factory Meal Scan failed");
  }
  return res.json();
}

export async function postDictateJournal(formData: FormData) {
  const res = await fetch(`${API_BASE}/api/coach/dictate-journal`, {
    method: "POST",
    headers: sessionHeaders(),
    body: formData,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Sarvam Dictate journal failed");
  }
  return res.json();
}

export async function fetchClonedVoices(): Promise<{ voices: ClonedVoice[] }> {
  const res = await fetch(`${API_BASE}/api/voices`, { cache: "no-store" });
  if (!res.ok) return { voices: [] };
  return res.json();
}

export async function postCloneVoice(formData: FormData) {
  const res = await fetch(`${API_BASE}/api/voices/clone`, {
    method: "POST",
    body: formData,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Voice cloning failed");
  }
  return res.json();
}

export async function deleteClonedVoice(voiceId: string) {
  const res = await fetch(`${API_BASE}/api/voices/${voiceId}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Failed to remove voice profile");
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
    headers: sessionHeaders({ "Content-Type": "application/json" }),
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
    headers: sessionHeaders({ "Content-Type": "application/json" }),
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
