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
  Send,
  ShieldAlert,
  Utensils,
  Volume2,
} from "lucide-react";
import {
  DashboardSnapshot,
  fetchDashboard,
  playBase64Audio,
  postPrismJudge,
  postTextTurn,
  postWakeupCall,
} from "@/lib/api";
import { LANGUAGE_LIST, getLanguagePack } from "@/lib/languages";

type ZoneId = "reception" | "lifting" | "canteen" | "trainer";

interface ZoneMeta {
  id: ZoneId;
  title: string;
  subtitle: string;
  sarvamStack: string;
  pos: [number, number];
  colorHex: number;
}

const ZONES: ZoneMeta[] = [
  {
    id: "reception",
    title: "Reception & Wake-Up Desk",
    subtitle: "Trigger Spokiva PSTN wake-up calls & daily check-in",
    sarvamStack: "Spokiva Voice AI · Sarvam 105B · Bulbul v4",
    pos: [-5.5, -4.5],
    colorHex: 0x7c3aed,
  },
  {
    id: "lifting",
    title: "Lifting Floor (Bench & Squats)",
    subtitle: "Log workout sets & calculate +2.5kg progressive overload",
    sarvamStack: "Saaras v4 · Sarvam 105B · Bulbul v4 Flash",
    pos: [5.5, -4.5],
    colorHex: 0x6d28d9,
  },
  {
    id: "canteen",
    title: "Akhada Canteen & Excuse Counter",
    subtitle: "Audit cheat-meal excuses with calibrated Prism probabilities",
    sarvamStack: "Token Factory Vision · Sarvam Prism",
    pos: [-5.5, 4.5],
    colorHex: 0xd97706,
  },
  {
    id: "trainer",
    title: "Trainer & Recovery Corner",
    subtitle: "Inspect Document AI workout plans & Dictate recovery score",
    sarvamStack: "Document AI · Sarvam Dictate · Cowork MCP",
    pos: [5.5, 4.5],
    colorHex: 0x059669,
  },
];

export default function Akhada3DCampusPage() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const walkTargetRef = useRef<{ x: number; z: number } | null>(null);
  const keysRef = useRef<Record<string, boolean>>({});
  const activeZoneRef = useRef<ZoneId | null>(null);

  const [activeZone, setActiveZone] = useState<ZoneId | null>("lifting");
  const [languageCode, setLanguageCode] = useState("hi-IN");
  const [snapshot, setSnapshot] = useState<DashboardSnapshot | null>(null);

  // Live station inputs
  const [setInput, setSetInput] = useState("");
  const [coachFeedback, setCoachFeedback] = useState("");
  const [excuseInput, setExcuseInput] = useState("");
  const [excuseVerdict, setExcuseVerdict] = useState("");
  const [callName, setCallName] = useState("");
  const [callStatus, setCallStatus] = useState("");
  const [lastAudio, setLastAudio] = useState("");
  const [busy, setBusy] = useState(false);

  const langPack = getLanguagePack(languageCode);

  useEffect(() => {
    fetchDashboard()
      .then((d) => setSnapshot(d))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf4f2fb);
    scene.fog = new THREE.Fog(0xf4f2fb, 18, 42);

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 520;
    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 100);
    camera.position.set(0, 11.5, 13.5);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // Lighting
    const hemi = new THREE.HemisphereLight(0xffffff, 0xd8bbfb, 1.15);
    scene.add(hemi);
    const dir = new THREE.DirectionalLight(0xffffff, 1.0);
    dir.position.set(8, 15, 10);
    dir.castShadow = true;
    scene.add(dir);

    // Gym Floor & Center Akhada Mat
    const floorGeo = new THREE.PlaneGeometry(30, 24);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.9,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const grid = new THREE.GridHelper(28, 28, 0xd8bbfb, 0xede7fb);
    grid.position.y = 0.01;
    scene.add(grid);

    const centerMat = new THREE.MeshStandardMaterial({
      color: 0xede7fb,
      roughness: 0.8,
    });
    const centerPad = new THREE.Mesh(
      new THREE.CylinderGeometry(2.8, 2.8, 0.05, 32),
      centerMat
    );
    centerPad.position.y = 0.03;
    scene.add(centerPad);

    // 4 Stations Props + Glowing Pads
    const beacons: THREE.Mesh[] = [];
    ZONES.forEach((zone) => {
      const [zx, zz] = zone.pos;
      const pad = new THREE.Mesh(
        new THREE.CylinderGeometry(2.1, 2.2, 0.1, 28),
        new THREE.MeshStandardMaterial({
          color: zone.colorHex,
          transparent: true,
          opacity: 0.18,
        })
      );
      pad.position.set(zx, 0.05, zz);
      scene.add(pad);

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(2.1, 0.07, 12, 48),
        new THREE.MeshStandardMaterial({ color: zone.colorHex })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.set(zx, 0.11, zz);
      scene.add(ring);

      // Station Pillar / Equipment
      const propMat = new THREE.MeshStandardMaterial({
        color: zone.colorHex,
        roughness: 0.4,
      });

      if (zone.id === "lifting") {
        // Squat Rack / Barbell silhouette
        const rackL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.1, 0.2), propMat);
        rackL.position.set(zx - 0.9, 1.05, zz - 0.6);
        const rackR = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.1, 0.2), propMat);
        rackR.position.set(zx + 0.9, 1.05, zz - 0.6);
        const bar = new THREE.Mesh(
          new THREE.CylinderGeometry(0.06, 0.06, 2.6, 12),
          new THREE.MeshStandardMaterial({ color: 0x1a1a1a })
        );
        bar.rotation.z = Math.PI / 2;
        bar.position.set(zx, 1.5, zz - 0.6);
        scene.add(rackL, rackR, bar);
      } else {
        const desk = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.9, 0.9), propMat);
        desk.position.set(zx, 0.45, zz - 0.6);
        desk.castShadow = true;
        scene.add(desk);
      }

      const beacon = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.32),
        new THREE.MeshStandardMaterial({
          color: zone.colorHex,
          emissive: zone.colorHex,
          emissiveIntensity: 0.35,
        })
      );
      beacon.position.set(zx, 2.3, zz - 0.6);
      beacons.push(beacon);
      scene.add(beacon);
    });

    // Player Avatar
    const player = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.35, 0.75, 8, 16),
      new THREE.MeshStandardMaterial({ color: 0x7c3aed, roughness: 0.35 })
    );
    body.position.y = 0.85;
    body.castShadow = true;
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 16, 16),
      new THREE.MeshStandardMaterial({ color: 0x1a1a1a })
    );
    head.position.y = 1.65;
    const shadowHalo = new THREE.Mesh(
      new THREE.RingGeometry(0.45, 0.58, 32),
      new THREE.MeshBasicMaterial({ color: 0x7c3aed, side: THREE.DoubleSide })
    );
    shadowHalo.rotation.x = -Math.PI / 2;
    shadowHalo.position.y = 0.04;
    player.add(body, head, shadowHalo);
    player.position.set(0, 0, 0.8);
    scene.add(player);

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

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 520;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, clock.getDelta());
      const speed = 5.5;

      let vx = 0;
      let vz = 0;
      const keys = keysRef.current;
      if (keys["w"] || keys["arrowup"]) vz -= 1;
      if (keys["s"] || keys["arrowdown"]) vz += 1;
      if (keys["a"] || keys["arrowleft"]) vx -= 1;
      if (keys["d"] || keys["arrowright"]) vx += 1;

      if (vx !== 0 || vz !== 0) {
        const len = Math.hypot(vx, vz);
        player.position.x = THREE.MathUtils.clamp(
          player.position.x + (vx / len) * speed * dt,
          -11,
          11
        );
        player.position.z = THREE.MathUtils.clamp(
          player.position.z + (vz / len) * speed * dt,
          -8.5,
          8.5
        );
      } else if (walkTargetRef.current) {
        const tx = walkTargetRef.current.x;
        const tz = walkTargetRef.current.z;
        const dx = tx - player.position.x;
        const dz = tz - player.position.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.18) {
          player.position.x += (dx / dist) * speed * dt;
          player.position.z += (dz / dist) * speed * dt;
        } else {
          walkTargetRef.current = null;
        }
      }

      // Spin floating zone beacons
      const t = clock.elapsedTime;
      beacons.forEach((b, idx) => {
        b.rotation.y = t * 1.4 + idx;
        b.position.y = 2.3 + Math.sin(t * 2 + idx) * 0.14;
      });

      // Detect nearest active zone
      let found: ZoneId | null = null;
      for (const z of ZONES) {
        const d = Math.hypot(player.position.x - z.pos[0], player.position.z - z.pos[1]);
        if (d < 2.65) {
          found = z.id;
          break;
        }
      }
      if (found && found !== activeZoneRef.current) {
        activeZoneRef.current = found;
        setActiveZone(found);
      }

      // Smooth follow camera
      camera.position.x += (player.position.x * 0.45 - camera.position.x) * 0.08;
      camera.position.z += (player.position.z * 0.45 + 12.5 - camera.position.z) * 0.08;
      camera.lookAt(player.position.x * 0.5, 0.8, player.position.z * 0.5);

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("resize", handleResize);
      renderer.dispose();
    };
  }, []);

  function walkToZone(zone: ZoneMeta) {
    walkTargetRef.current = { x: zone.pos[0], z: zone.pos[1] + 0.6 };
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
    const name = callName.trim() || "Champion";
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

  const currentZone = ZONES.find((z) => z.id === activeZone) || ZONES[1];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7FC]">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl bg-[#F8F7FC] hover:bg-[#EDE7FB] border border-slate-200 text-[#1A1A1A]"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Dashboard
            </Link>
            <div className="min-w-0">
              <h1 className="font-display font-extrabold text-base sm:text-lg text-[#1A1A1A] truncate">
                Walkable <span className="text-[#7C3AED]">3D Akhada Campus</span>
              </h1>
              <p className="text-[11px] text-[#6E6E6E] hidden sm:block">
                Walk with WASD / Arrow Keys or tap any gym station below
              </p>
            </div>
          </div>

          <select
            value={languageCode}
            onChange={(e) => setLanguageCode(e.target.value)}
            aria-label="Select 3D campus language"
            className="rounded-xl bg-[#F8F7FC] border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#1A1A1A]"
          >
            {LANGUAGE_LIST.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>
        </div>
      </header>

      <main className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-4 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* 3D Viewport + Tap-to-Walk Zone Bar */}
        <div className="lg:col-span-8 flex flex-col gap-3">
          <div className="astro-card rounded-2xl overflow-hidden relative min-h-[380px] sm:min-h-[500px] flex-1">
            <div ref={mountRef} className="w-full h-full min-h-[380px] sm:min-h-[500px]" />
            <div className="absolute top-3 left-3 bg-white/90 backdrop-blur px-3 py-1.5 rounded-full border border-slate-200 text-xs font-semibold text-[#1A1A1A] flex items-center gap-1.5 shadow-sm">
              <Compass className="h-3.5 w-3.5 text-[#7C3AED]" />
              <span>{currentZone.title}</span>
            </div>
            <div className="hidden sm:flex absolute bottom-3 left-3 bg-white/90 backdrop-blur px-3 py-1.5 rounded-full border border-slate-200 text-[11px] font-medium text-[#6E6E6E] shadow-sm">
              Use W A S D or Arrow Keys to walk around the gym
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {ZONES.map((z) => (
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
                <div className="text-xs font-bold truncate">{z.title}</div>
                <div className="text-[11px] opacity-75 truncate mt-0.5">
                  Tap to walk here
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Interactive Station Control Card */}
        <div className="lg:col-span-4 astro-card rounded-2xl p-5 flex flex-col gap-4">
          <div className="pb-3 border-b border-slate-100">
            <span className="inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#EDE7FB] text-[#6D28D9]">
              {currentZone.sarvamStack}
            </span>
            <h2 className="font-display font-bold text-lg text-[#1A1A1A] mt-2">
              {currentZone.title}
            </h2>
            <p className="text-xs text-[#6E6E6E] mt-0.5">
              {currentZone.subtitle}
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
                  placeholder="e.g. Bench press 60kg 10 reps done"
                  className="flex-1 min-w-0 rounded-xl bg-[#F8F7FC] border border-slate-200 px-3 py-2 text-xs text-[#1A1A1A]"
                />
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleLogSet()}
                  className="astro-btn-primary rounded-xl px-3.5 py-2 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" /> Log
                </button>
              </div>
              {coachFeedback && (
                <div className="rounded-xl bg-[#EDE7FB]/70 border border-[#D8BBFB] p-3 text-xs text-[#1A1A1A]">
                  {coachFeedback}
                </div>
              )}
              <div className="rounded-xl bg-[#F8F7FC] border border-slate-200 p-3 flex items-center justify-between text-xs">
                <span className="font-semibold text-[#6E6E6E] flex items-center gap-1.5">
                  <Dumbbell className="h-3.5 w-3.5 text-[#7C3AED]" /> Session Sets
                </span>
                <span className="font-bold text-[#1A1A1A]">
                  {snapshot?.workout_logs.length ?? 0} sets ·{" "}
                  {snapshot?.totals.total_calories_est ?? 0} kcal
                </span>
              </div>
            </div>
          )}

          {currentZone.id === "reception" && (
            <div className="space-y-3">
              <input
                value={callName}
                onChange={(e) => setCallName(e.target.value)}
                placeholder="Your name (e.g. Aarav)"
                className="w-full rounded-xl bg-[#F8F7FC] border border-slate-200 px-3 py-2 text-xs text-[#1A1A1A]"
              />
              <button
                type="button"
                disabled={busy}
                onClick={handleQuickPreviewCall}
                className="w-full astro-btn-primary rounded-xl py-2.5 px-4 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Bell className="h-4 w-4" /> Hear Morning Coach Script ({langPack.label})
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
                Open Full Spokiva PSTN Dialer &amp; Voice Clone →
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
                  placeholder="Ask e.g. 2 gulab jamun & samosa today?"
                  className="flex-1 min-w-0 rounded-xl bg-[#F8F7FC] border border-slate-200 px-3 py-2 text-xs text-[#1A1A1A]"
                />
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleJudgeExcuse()}
                  className="astro-btn-primary rounded-xl px-3.5 py-2 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <ShieldAlert className="h-3.5 w-3.5" /> Judge
                </button>
              </div>
              {excuseVerdict && (
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-[#1A1A1A]">
                  {excuseVerdict}
                </div>
              )}
              <div className="rounded-xl bg-[#F8F7FC] border border-slate-200 p-3 flex items-center justify-between text-xs">
                <span className="font-semibold text-[#6E6E6E] flex items-center gap-1.5">
                  <Utensils className="h-3.5 w-3.5 text-emerald-600" /> Scanned Meals
                </span>
                <span className="font-bold text-[#1A1A1A]">
                  {snapshot?.meal_scans?.length ?? 0} scans
                </span>
              </div>
            </div>
          )}

          {currentZone.id === "trainer" && (
            <div className="space-y-3 text-xs">
              <div className="rounded-xl bg-[#F8F7FC] border border-slate-200 p-3 space-y-1">
                <div className="font-semibold text-[#6E6E6E] flex items-center gap-1.5">
                  <FileText className="h-3.5 w-3.5 text-[#7C3AED]" /> Active Document AI Plan
                </div>
                <div className="font-bold text-[#1A1A1A]">
                  {snapshot?.plans[0]?.parsed?.title ||
                    "Upload a Trainer PDF on main dashboard"}
                </div>
              </div>
              <div className="rounded-xl bg-[#F8F7FC] border border-slate-200 p-3 space-y-1">
                <div className="font-semibold text-[#6E6E6E] flex items-center gap-1.5">
                  <Flame className="h-3.5 w-3.5 text-amber-600" /> Latest Dictate Readiness
                </div>
                <div className="font-bold text-[#1A1A1A]">
                  {snapshot?.dictation_journals?.[0]
                    ? `${snapshot.dictation_journals[0].recovery_score}/10 — ${snapshot.dictation_journals[0].muscle_focus}`
                    : "Record a post-workout note in Dictate tab"}
                </div>
              </div>
              <Link
                href="/#plans"
                className="block text-center font-semibold text-[#7C3AED] hover:underline"
              >
                Upload Meal Photo or Workout PDF →
              </Link>
            </div>
          )}

          {lastAudio && (
            <button
              type="button"
              onClick={() => playBase64Audio(lastAudio)}
              className="mt-auto rounded-xl bg-[#EDE7FB] hover:bg-[#E2D4FA] text-[#6D28D9] py-2 px-3 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Volume2 className="h-3.5 w-3.5" /> Replay Coach Audio
            </button>
          )}
        </div>
      </main>
    </div>
  );
}
