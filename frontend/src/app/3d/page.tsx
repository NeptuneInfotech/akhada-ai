"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import * as THREE from "three";
import {
  ArrowLeft,
  Bell,
  Compass,
  Dumbbell,
  FileText,
  Flame,
  Maximize2,
  Minimize2,
  RotateCcw,
  Send,
  ShieldAlert,
  Sparkles,
  Utensils,
  Volume2,
} from "lucide-react";
import {
  AuthUser,
  DashboardSnapshot,
  fetchDashboard,
  getStoredAuthUser,
  playBase64Audio,
  postPrismJudge,
  postTextTurn,
  postWakeupCall,
  setActiveWorkspaceMode,
} from "@/lib/api";
import { LANGUAGE_LIST, getLanguagePack } from "@/lib/languages";
import {
  GYM_ZONES,
  ZoneId,
  ZoneMeta,
  animateGymNpcs,
  buildGymEnvironment,
} from "@/lib/gymScene3d";
import AuthModal from "@/components/AuthModal";
import { getUiStrings } from "@/lib/i18n";

const RECEPTION_GREETINGS: Record<string, string> = {
  "hi-IN": "Hi! Namaste! AkhadaAI Gym me aapka swagat hai. Aaj kaunsi workout karenge?",
  "gu-IN": "Hi! Namaste! AkhadaAI Gym ma tamaru swagat che. Aaje kai workout chhe?",
  "mr-IN": "Hi! Namaskar! AkhadaAI Gym madhe swagat aahe. Aaj kuthli workout karaychi?",
  "ta-IN": "Hi! Vanakkam! AkhadaAI Gym-ku varaverkirom. Innikku enna workout?",
  "te-IN": "Hi! Namaskaram! AkhadaAI Gym ki swagatham. Eeroju em workout?",
  "kn-IN": "Hi! Namaskara! AkhadaAI Gym ge swagata. Ivattu yava workout?",
  "ml-IN": "Hi! Namaskaram! AkhadaAI Gym-ilekku swagatham. Innu enthu workout aanu?",
  "bn-IN": "Hi! Nomoshkar! AkhadaAI Gym-e apnake swagoto. Aaj kon workout korben?",
  "pa-IN": "Hi! Sat Sri Akal! AkhadaAI Gym vich tuhada swagat hai. Ajj ki workout hai?",
  "od-IN": "Hi! Namaskar! AkhadaAI Gym re apananku swagata. Aji kou workout karibe?",
  "en-IN": "Hi there! Welcome to AkhadaAI Gym Studio! Tap any station or log a set.",
};

export default function Akhada3DCampusPage() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const walkTargetRef = useRef<{ x: number; z: number } | null>(null);
  const keysRef = useRef<Record<string, boolean>>({});
  const activeZoneRef = useRef<ZoneId | null>(null);
  const cameraYawRef = useRef<number>(0);

  const [activeZone, setActiveZone] = useState<ZoneId | null>("lifting");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [languageCode, setLanguageCode] = useState("hi-IN");
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [snapshot, setSnapshot] = useState<DashboardSnapshot | null>(null);

  const [setInput, setSetInput] = useState("");
  const [coachFeedback, setCoachFeedback] = useState("");
  const [excuseInput, setExcuseInput] = useState("");
  const [excuseVerdict, setExcuseVerdict] = useState("");
  const [callName, setCallName] = useState("");
  const [callStatus, setCallStatus] = useState("");
  const [lastAudio, setLastAudio] = useState("");
  const [busy, setBusy] = useState(false);

  const langPack = getLanguagePack(languageCode);
  const ui = getUiStrings(languageCode);

  useEffect(() => {
    const stored = getStoredAuthUser();
    fetchDashboard()
      .then((d) => {
        setAuthUser(stored);
        setSnapshot(d);
      })
      .catch(() => {});
  }, []);

  async function handleAuthChange(nextUser: AuthUser | null) {
    setAuthUser(nextUser);
    setActiveWorkspaceMode("personal");
    try {
      const dash = await fetchDashboard();
      setSnapshot(dash);
    } catch {
      // ignore offline
    }
  }

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const { beacons, athlete, npcs } = buildGymEnvironment(scene);

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 520;
    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 100);
    camera.position.set(0, 7.5, 11.5);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height, false);
    renderer.domElement.style.display = "block";
    renderer.domElement.style.position = "absolute";
    renderer.domElement.style.inset = "0";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // Mouse / touch drag to orbit horizontal camera angle
    let dragging = false;
    let lastX = 0;
    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      cameraYawRef.current = THREE.MathUtils.clamp(
        cameraYawRef.current - dx * 0.006,
        -0.85,
        0.85
      );
    };
    const onPointerUp = () => {
      dragging = false;
    };
    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);

    const onKeyDown = (e: KeyboardEvent) => {
      if (
        document.activeElement &&
        ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)
      ) {
        return;
      }
      keysRef.current[e.key.toLowerCase()] = true;
      walkTargetRef.current = null;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.key.toLowerCase()] = false;
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);

    const syncSize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w < 10 || h < 10) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    const resizeObs = new ResizeObserver(syncSize);
    resizeObs.observe(container);
    window.addEventListener("resize", syncSize);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, clock.getDelta());
      const speed = 5.4;

      let vx = 0;
      let vz = 0;
      const keys = keysRef.current;
      if (keys["w"] || keys["arrowup"]) vz -= 1;
      if (keys["s"] || keys["arrowdown"]) vz += 1;
      if (keys["a"] || keys["arrowleft"]) vx -= 1;
      if (keys["d"] || keys["arrowright"]) vx += 1;

      let isMoving = false;
      if (vx !== 0 || vz !== 0) {
        isMoving = true;
        const yaw = cameraYawRef.current;
        const rx = vx * Math.cos(yaw) + vz * Math.sin(yaw);
        const rz = -vx * Math.sin(yaw) + vz * Math.cos(yaw);
        const len = Math.hypot(rx, rz);
        const nx = rx / len;
        const nz = rz / len;
        athlete.root.position.x = THREE.MathUtils.clamp(
          athlete.root.position.x + nx * speed * dt,
          -12,
          12
        );
        athlete.root.position.z = THREE.MathUtils.clamp(
          athlete.root.position.z + nz * speed * dt,
          -8.5,
          8.8
        );
        athlete.root.rotation.y = Math.atan2(nx, nz);
      } else if (walkTargetRef.current) {
        const dx = walkTargetRef.current.x - athlete.root.position.x;
        const dz = walkTargetRef.current.z - athlete.root.position.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.2) {
          isMoving = true;
          const nx = dx / dist;
          const nz = dz / dist;
          athlete.root.position.x += nx * speed * dt;
          athlete.root.position.z += nz * speed * dt;
          athlete.root.rotation.y = Math.atan2(nx, nz);
        } else {
          walkTargetRef.current = null;
        }
      }

      const t = clock.elapsedTime;
      if (isMoving) {
        const phase = t * 9.5;
        const swing = Math.sin(phase) * 0.55;
        athlete.leftLeg.upper.rotation.x = swing;
        athlete.rightLeg.upper.rotation.x = -swing;
        athlete.leftLeg.lower.rotation.x =
          Math.max(0, -Math.sin(phase)) * 0.72 + 0.08;
        athlete.rightLeg.lower.rotation.x =
          Math.max(0, Math.sin(phase)) * 0.72 + 0.08;

        athlete.leftArm.upper.rotation.x = -swing * 0.75;
        athlete.rightArm.upper.rotation.x = swing * 0.75;
        athlete.leftArm.lower.rotation.x = -0.35 - Math.max(0, swing) * 0.45;
        athlete.rightArm.lower.rotation.x = -0.35 - Math.max(0, -swing) * 0.45;
        athlete.torso.position.y = 0.82 + Math.abs(Math.sin(phase)) * 0.025;
      } else {
        athlete.leftLeg.upper.rotation.x *= 0.85;
        athlete.rightLeg.upper.rotation.x *= 0.85;
        athlete.leftLeg.lower.rotation.x *= 0.85;
        athlete.rightLeg.lower.rotation.x *= 0.85;
        athlete.leftArm.upper.rotation.x *= 0.85;
        athlete.rightArm.upper.rotation.x *= 0.85;
        athlete.leftArm.lower.rotation.x =
          athlete.leftArm.lower.rotation.x * 0.85 - 0.12 * 0.15;
        athlete.rightArm.lower.rotation.x =
          athlete.rightArm.lower.rotation.x * 0.85 - 0.12 * 0.15;
        athlete.torso.position.y = 0.82 + Math.sin(t * 2.2) * 0.008;
      }

      beacons.forEach((b, idx) => {
        b.rotation.y = t * 1.4 + idx;
        b.position.y = 3.35 + Math.sin(t * 2 + idx) * 0.14;
      });

      let found: ZoneId | null = null;
      for (const z of GYM_ZONES) {
        const d = Math.hypot(
          athlete.root.position.x - z.pos[0],
          athlete.root.position.z - z.pos[1]
        );
        if (d < 2.85) {
          found = z.id;
          break;
        }
      }
      if (found && found !== activeZoneRef.current) {
        activeZoneRef.current = found;
        setActiveZone(found);
      }

      // Animate all gym members, bench lifter, cardio runner, trainer & waving receptionist!
      animateGymNpcs(
        npcs,
        t,
        activeZoneRef.current === "reception",
        activeZoneRef.current === "trainer"
      );

      const yaw = cameraYawRef.current;
      const distCam = 10.4;
      const targetCamX = THREE.MathUtils.clamp(
        athlete.root.position.x + Math.sin(yaw) * distCam,
        -11.8,
        11.8
      );
      const targetCamZ = THREE.MathUtils.clamp(
        athlete.root.position.z + Math.cos(yaw) * distCam,
        -8.0,
        12.2
      );
      camera.position.x += (targetCamX - camera.position.x) * 0.08;
      camera.position.y += (7.4 - camera.position.y) * 0.08;
      camera.position.z += (targetCamZ - camera.position.z) * 0.08;
      camera.lookAt(
        athlete.root.position.x * 0.9,
        1.35,
        athlete.root.position.z - 0.8
      );

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObs.disconnect();
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("resize", syncSize);
      renderer.dispose();
    };
  }, []);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      window.dispatchEvent(new Event("resize"));
    });
    return () => cancelAnimationFrame(id);
  }, [isFullscreen]);

  function walkToZone(zone: ZoneMeta) {
    walkTargetRef.current = { x: zone.pos[0], z: zone.pos[1] + 0.9 };
    activeZoneRef.current = zone.id;
    setActiveZone(zone.id);
  }

  async function handleLogSet(text?: string) {
    const prompt = (text ?? setInput).trim();
    if (prompt.length < 2 || busy) return;
    setBusy(true);
    try {
      const res = await postTextTurn({
        text: prompt,
        language_code: languageCode,
        include_audio: true,
      });
      setCoachFeedback(res.turn?.coach_reply || "Logged!");
      setSetInput("");
      if (res.audio_base64) {
        setLastAudio(res.audio_base64);
        playBase64Audio(res.audio_base64, res.audio_content_type);
      }
      const dash = await fetchDashboard();
      setSnapshot(dash);
    } catch (e) {
      setCoachFeedback(e instanceof Error ? e.message : "Failed to log set");
    } finally {
      setBusy(false);
    }
  }

  async function handleJudgeExcuse(text?: string) {
    const q = (text ?? excuseInput).trim();
    if (q.length < 4 || busy) return;
    setBusy(true);
    try {
      const res = await postPrismJudge({
        dilemma: q,
        language_code: languageCode,
        include_audio: true,
      });
      setExcuseVerdict(
        `${res.check?.verdict} (${res.check?.discipline_score}) — ${res.check?.coach_roast}`
      );
      if (res.audio_base64) {
        setLastAudio(res.audio_base64);
        playBase64Audio(res.audio_base64, res.audio_content_type);
      }
    } catch (e) {
      setExcuseVerdict(e instanceof Error ? e.message : "Judge check failed");
    } finally {
      setBusy(false);
    }
  }

  async function handleQuickPreviewCall() {
    const name = callName.trim() || authUser?.display_name || "Champion";
    if (busy) return;
    setBusy(true);
    try {
      const res = await postWakeupCall({
        user_name: name,
        phone_number: "+919876543210",
        scheduled_time: "06:30",
        goal: "Push Day & Cardio",
        language_code: languageCode,
        use_pstn: false,
      });
      setCallStatus(res.call?.script_text || "Wake-up call preview generated!");
      if (res.audio_base64) {
        setLastAudio(res.audio_base64);
        playBase64Audio(res.audio_base64, res.audio_content_type);
      }
    } catch (e) {
      setCallStatus(e instanceof Error ? e.message : "Preview failed");
    } finally {
      setBusy(false);
    }
  }

  const currentZone = GYM_ZONES.find((z) => z.id === activeZone) || GYM_ZONES[1];
  const greetingText =
    RECEPTION_GREETINGS[languageCode] || RECEPTION_GREETINGS["en-IN"];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7FC] overflow-x-clip">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="max-w-[1440px] w-full mx-auto px-2.5 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-xs font-semibold px-2 sm:px-3 py-1.5 rounded-xl bg-[#F8F7FC] hover:bg-[#EDE7FB] border border-slate-200 text-[#1A1A1A] shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{ui.dashboardBtn}</span>
              <span className="sm:hidden">{ui.backBtn}</span>
            </Link>
            <div className="min-w-0">
              <h1 className="font-display font-extrabold text-sm sm:text-lg text-[#1A1A1A] truncate">
                <span className="hidden sm:inline text-[#7C3AED]">AkhadaAI </span>
                {ui.studioTitle}
              </h1>
              <p className="text-[11px] text-[#6E6E6E] hidden md:block">
                WASD / Arrows · {ui.walkToEquipment} · {ui.fullScreenBtn}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <AuthModal
              user={authUser}
              onAuthChange={handleAuthChange}
              languageCode={languageCode}
            />
            <select
              value={languageCode}
              onChange={(e) => setLanguageCode(e.target.value)}
              aria-label="Select 3D campus language"
              className="rounded-xl bg-[#F8F7FC] border border-slate-200 px-1.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-semibold text-[#1A1A1A] w-[82px] sm:w-auto"
            >
              {LANGUAGE_LIST.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </header>

      <main className="max-w-[1440px] w-full mx-auto px-3 sm:px-6 py-4 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-8 min-w-0 flex flex-col gap-3">
          {/* 3D Viewport — Supports Clean Edge-to-Edge Fullscreen on Desktop & iOS/Android Mobile */}
          <div
            className={
              isFullscreen
                ? "fixed inset-0 z-50 bg-[#161824] flex flex-col cursor-grab active:cursor-grabbing"
                : "rounded-2xl border border-slate-200 shadow-sm overflow-hidden relative h-[360px] sm:h-[540px] flex flex-col bg-[#161824] cursor-grab active:cursor-grabbing"
            }
          >
            <div
              ref={mountRef}
              className="relative w-full flex-1 min-h-[300px] overflow-hidden"
            />

            {/* Top-Left Active Station Pill */}
            <div className="absolute top-3 left-3 bg-[#161824]/85 backdrop-blur px-3 py-1.5 rounded-full border border-purple-400/30 text-xs font-semibold text-white flex items-center gap-1.5 shadow-sm pointer-events-none max-w-[54%] sm:max-w-[65%]">
              <Compass className="h-3.5 w-3.5 text-[#A855F7] shrink-0" />
              <span className="truncate">{ui.stationTitle[currentZone.id]}</span>
            </div>

            {/* Top-Right Reset Camera & Fullscreen Controls */}
            <div className="absolute top-3 right-3 flex items-center gap-1.5">
              <button
                type="button"
                title={ui.resetBtn}
                onClick={() => {
                  cameraYawRef.current = 0;
                }}
                className="bg-[#161824]/85 hover:bg-slate-700 backdrop-blur px-2.5 py-1.5 rounded-full border border-slate-500/40 text-xs font-semibold text-white flex items-center gap-1 shadow-md cursor-pointer transition"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{ui.resetBtn}</span>
              </button>
              <button
                type="button"
                onClick={() => setIsFullscreen((f) => !f)}
                className="bg-[#161824]/85 hover:bg-[#7C3AED] backdrop-blur px-3 py-1.5 rounded-full border border-purple-400/40 text-xs font-semibold text-white flex items-center gap-1.5 shadow-md cursor-pointer transition"
              >
                {isFullscreen ? (
                  <>
                    <Minimize2 className="h-3.5 w-3.5" />
                    <span>{ui.exitFullscreenBtn}</span>
                  </>
                ) : (
                  <>
                    <Maximize2 className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">{ui.fullScreenBtn}</span>
                  </>
                )}
              </button>
            </div>

            {/* Receptionist Diya Live Wave & Speech Bubble */}
            {activeZone === "reception" && (
              <div className="absolute bottom-14 sm:bottom-12 left-3 right-3 sm:right-auto sm:max-w-sm bg-white/95 backdrop-blur rounded-2xl p-3 border border-purple-300 shadow-lg flex items-start gap-2.5">
                <div className="h-8 w-8 rounded-full bg-pink-500 text-white flex items-center justify-center font-bold text-xs shrink-0">
                  D
                </div>
                <div className="text-xs text-[#1A1A1A] min-w-0">
                  <div className="font-bold text-[#7C3AED] flex items-center gap-1">
                    <Sparkles className="h-3 w-3" /> {ui.receptionistTitle}
                  </div>
                  <p className="mt-0.5 leading-snug">{greetingText}</p>
                </div>
              </div>
            )}

            {/* Trainer Vikram Speech Bubble */}
            {activeZone === "trainer" && (
              <div className="absolute bottom-14 sm:bottom-12 left-3 right-3 sm:right-auto sm:max-w-sm bg-white/95 backdrop-blur rounded-2xl p-3 border border-emerald-300 shadow-lg flex items-start gap-2.5">
                <div className="h-8 w-8 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                  V
                </div>
                <div className="text-xs text-[#1A1A1A] min-w-0">
                  <div className="font-bold text-emerald-700">
                    {ui.trainerTitle}
                  </div>
                  <p className="mt-0.5 leading-snug">
                    {authUser?.display_name ? `${authUser.display_name} — ` : ""}
                    {ui.stationSub.trainer}
                  </p>
                </div>
              </div>
            )}

            {/* Fullscreen Quick Walk Bar or Desktop Hint */}
            {isFullscreen ? (
              <div className="bg-[#11131d]/95 border-t border-slate-800 px-3 py-2 flex items-center gap-2 overflow-x-auto">
                {GYM_ZONES.map((z) => (
                  <button
                    key={z.id}
                    type="button"
                    onClick={() => walkToZone(z)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer transition ${
                      activeZone === z.id
                        ? "bg-[#7C3AED] text-white"
                        : "bg-slate-800 text-slate-200 hover:bg-slate-700"
                    }`}
                  >
                    {ui.stationShort[z.id]}
                  </button>
                ))}
              </div>
            ) : (
              <div className="hidden sm:flex absolute bottom-3 left-3 bg-[#161824]/85 backdrop-blur px-3 py-1.5 rounded-full border border-slate-600/40 text-[11px] font-medium text-slate-200 pointer-events-none">
                WASD / Arrows · {ui.walkToEquipment}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {GYM_ZONES.map((z) => (
              <button
                key={z.id}
                type="button"
                onClick={() => walkToZone(z)}
                className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                  activeZone === z.id
                    ? "bg-[#EDE7FB] border-[#7C3AED] text-[#6D28D9] shadow-sm"
                    : "bg-white border-slate-200 text-[#1A1A1A] hover:border-[#D8BBFB]"
                }`}
              >
                <div className="text-xs font-bold truncate">
                  {ui.stationShort[z.id]}
                </div>
                <div className="text-[11px] opacity-75 truncate mt-0.5">
                  {ui.walkToEquipment}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 min-w-0 astro-card rounded-2xl p-4 sm:p-5 flex flex-col gap-4">
          <div className="pb-3 border-b border-slate-100">
            <span className="inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#EDE7FB] text-[#6D28D9]">
              {currentZone.sarvamStack}
            </span>
            <h2 className="font-display font-bold text-lg text-[#1A1A1A] mt-2">
              {ui.stationTitle[currentZone.id]}
            </h2>
            <p className="text-xs text-[#6E6E6E] mt-0.5">
              {ui.stationSub[currentZone.id]}
            </p>
          </div>

          {currentZone.id === "lifting" && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {langPack.quickPrompts.slice(0, 2).map((q) => (
                  <button
                    key={q}
                    type="button"
                    disabled={busy}
                    onClick={() => handleLogSet(q)}
                    className="text-xs px-3 py-1.5 rounded-full bg-[#F8F7FC] hover:bg-[#EDE7FB] border border-slate-200 text-[#1A1A1A] font-medium cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  value={setInput}
                  onChange={(e) => setSetInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleLogSet()}
                  placeholder={langPack.quickPrompts[0]}
                  className="flex-1 min-w-0 rounded-xl bg-[#F8F7FC] border border-slate-200 px-3 py-2 text-xs text-[#1A1A1A]"
                />
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleLogSet()}
                  className="astro-btn-primary rounded-xl px-3.5 py-2 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" /> {ui.logBtn}
                </button>
              </div>
              {coachFeedback && (
                <div className="rounded-xl bg-[#EDE7FB]/70 border border-[#D8BBFB] p-3 text-xs text-[#1A1A1A]">
                  {coachFeedback}
                </div>
              )}
              <div className="rounded-xl bg-[#F8F7FC] border border-slate-200 p-3 flex items-center justify-between text-xs">
                <span className="font-semibold text-[#6E6E6E] flex items-center gap-1.5">
                  <Dumbbell className="h-3.5 w-3.5 text-[#7C3AED]" />{" "}
                  {authUser
                    ? `${authUser.display_name} · ${ui.setsPlural}`
                    : ui.mySessionSets}
                </span>
                <span className="font-bold text-[#1A1A1A]">
                  {snapshot?.workout_logs.length ?? 0} {ui.setsPlural} ·{" "}
                  {snapshot?.totals.total_calories_est ?? 0} {ui.kcalLabel}
                </span>
              </div>
            </div>
          )}

          {currentZone.id === "reception" && (
            <div className="space-y-3">
              <div className="rounded-xl bg-pink-50 border border-pink-200 p-3 text-xs text-[#1A1A1A]">
                <span className="font-bold text-pink-700">
                  {ui.receptionistTitle}:
                </span>{" "}
                {greetingText}
              </div>
              <input
                value={callName}
                onChange={(e) => setCallName(e.target.value)}
                placeholder={
                  authUser
                    ? authUser.display_name
                    : ui.yourNamePlaceholder
                }
                className="w-full rounded-xl bg-[#F8F7FC] border border-slate-200 px-3 py-2 text-xs text-[#1A1A1A]"
              />
              <button
                type="button"
                disabled={busy}
                onClick={handleQuickPreviewCall}
                className="w-full astro-btn-primary rounded-xl py-2.5 px-4 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Bell className="h-4 w-4" /> {ui.hearMorningScript} ({langPack.label})
              </button>
              {callStatus && (
                <div className="rounded-xl bg-[#F8F7FC] border border-slate-200 p-3 text-xs text-[#1A1A1A]">
                  {callStatus}
                </div>
              )}
              <Link
                href="/#wakeup"
                className="block text-center text-xs font-semibold text-[#7C3AED] hover:underline"
              >
                {ui.openFullSpokiva}
              </Link>
            </div>
          )}

          {currentZone.id === "canteen" && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {langPack.excusePresets.slice(0, 2).map((p) => (
                  <button
                    key={p}
                    type="button"
                    disabled={busy}
                    onClick={() => handleJudgeExcuse(p)}
                    className="text-xs px-3 py-1.5 rounded-full bg-[#F8F7FC] hover:bg-[#EDE7FB] border border-slate-200 text-[#1A1A1A] font-medium cursor-pointer"
                  >
                    {p}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  value={excuseInput}
                  onChange={(e) => setExcuseInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleJudgeExcuse()}
                  placeholder={`${ui.judgeInputPrefix} ${langPack.excusePresets[0] || ""}`}
                  className="flex-1 min-w-0 rounded-xl bg-[#F8F7FC] border border-slate-200 px-3 py-2 text-xs text-[#1A1A1A]"
                />
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleJudgeExcuse()}
                  className="astro-btn-primary rounded-xl px-3.5 py-2 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <ShieldAlert className="h-3.5 w-3.5" /> {ui.judgeBtn}
                </button>
              </div>
              {excuseVerdict && (
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-[#1A1A1A]">
                  {excuseVerdict}
                </div>
              )}
              <div className="rounded-xl bg-[#F8F7FC] border border-slate-200 p-3 flex items-center justify-between text-xs">
                <span className="font-semibold text-[#6E6E6E] flex items-center gap-1.5">
                  <Utensils className="h-3.5 w-3.5 text-emerald-600" />{" "}
                  {ui.scannedMealsLabel}
                </span>
                <span className="font-bold text-[#1A1A1A]">
                  {snapshot?.meal_scans?.length ?? 0}
                </span>
              </div>
            </div>
          )}

          {currentZone.id === "trainer" && (
            <div className="space-y-3 text-xs">
              <div className="rounded-xl bg-[#F8F7FC] border border-slate-200 p-3 space-y-1">
                <div className="font-semibold text-[#6E6E6E] flex items-center gap-1.5">
                  <FileText className="h-3.5 w-3.5 text-[#7C3AED]" />{" "}
                  {ui.pdfTitle}
                </div>
                <div className="font-bold text-[#1A1A1A]">
                  {snapshot?.plans[0]?.parsed?.title || ui.pdfEmptyHint}
                </div>
              </div>
              <div className="rounded-xl bg-[#F8F7FC] border border-slate-200 p-3 space-y-1">
                <div className="font-semibold text-[#6E6E6E] flex items-center gap-1.5">
                  <Flame className="h-3.5 w-3.5 text-amber-600" />{" "}
                  {ui.readinessLabel}
                </div>
                <div className="font-bold text-[#1A1A1A]">
                  {snapshot?.dictation_journals?.[0]
                    ? `${snapshot.dictation_journals[0].recovery_score}/10 — ${snapshot.dictation_journals[0].muscle_focus}`
                    : ui.noJournalsYet}
                </div>
              </div>
              <Link
                href="/#plans"
                className="block text-center font-semibold text-[#7C3AED] hover:underline"
              >
                {ui.uploadMealOrPdfLink}
              </Link>
            </div>
          )}

          {lastAudio && (
            <button
              type="button"
              onClick={() => playBase64Audio(lastAudio)}
              className="mt-auto rounded-xl bg-[#EDE7FB] hover:bg-[#E2D4FA] text-[#6D28D9] py-2 px-3 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Volume2 className="h-3.5 w-3.5" /> {ui.replayBtn}
            </button>
          )}
        </div>
      </main>
    </div>
  );
}
