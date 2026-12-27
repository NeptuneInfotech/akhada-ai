"use client";

import { useState } from "react";
import { Share2, Check } from "lucide-react";
import { WorkoutLog } from "@/lib/api";

interface Props {
  logs: WorkoutLog[];
  totalKcal: number;
  proteinLogged: number;
  languageLabel: string;
}

export default function SharePrButton({
  logs,
  totalKcal,
  proteinLogged,
  languageLabel,
}: Props) {
  const [downloaded, setDownloaded] = useState(false);

  const handleDownloadCard = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1080;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Soft off-white AstroDisha background
    ctx.fillStyle = "#F8F7FC";
    ctx.fillRect(0, 0, 1080, 1080);

    // Top purple gradient banner
    const grad = ctx.createLinearGradient(0, 0, 1080, 340);
    grad.addColorStop(0, "#A855F7");
    grad.addColorStop(0.5, "#7C3AED");
    grad.addColorStop(1, "#6D28D9");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 320);

    // Brand Title
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "800 68px system-ui, -apple-system, sans-serif";
    ctx.fillText("AkhadaAI", 80, 130);

    ctx.fillStyle = "#EDE7FB";
    ctx.font = "600 30px system-ui, -apple-system, sans-serif";
    ctx.fillText(
      `DAILY AKHADA PR REPORT · ${languageLabel.toUpperCase()}`,
      80,
      190
    );
    ctx.fillText("Resolution 02: Hit the Gym", 80, 240);

    // Find top lift PR
    const topLift = logs.reduce<WorkoutLog | null>((best, curr) => {
      if (!best) return curr;
      return curr.weight_kg > best.weight_kg ? curr : best;
    }, null);

    // Stat Card Helper
    const drawStatBox = (
      x: number,
      y: number,
      w: number,
      h: number,
      label: string,
      value: string,
      accent: string
    ) => {
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 28);
      ctx.fill();
      ctx.strokeStyle = "#E2E8F0";
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = "#6E6E6E";
      ctx.font = "700 26px system-ui, -apple-system, sans-serif";
      ctx.fillText(label, x + 36, y + 64);

      ctx.fillStyle = accent;
      ctx.font = "800 64px system-ui, -apple-system, sans-serif";
      ctx.fillText(value, x + 36, y + 150);
    };

    drawStatBox(80, 370, 440, 200, "WORKOUT SETS", `${logs.length}`, "#7C3AED");
    drawStatBox(560, 370, 440, 200, "ACTIVE BURN", `${totalKcal} kcal`, "#D97706");
    drawStatBox(80, 600, 440, 200, "PROTEIN LOGGED", `${proteinLogged} g`, "#059669");
    drawStatBox(
      560,
      600,
      440,
      200,
      "TOP LIFT PR",
      topLift
        ? `${topLift.weight_kg > 0 ? `${topLift.weight_kg}kg` : `${topLift.reps} reps`}`
        : "Ready",
      "#1A1A1A"
    );

    if (topLift) {
      ctx.fillStyle = "#EDE7FB";
      ctx.beginPath();
      ctx.roundRect(80, 835, 920, 96, 22);
      ctx.fill();
      ctx.fillStyle = "#6D28D9";
      ctx.font = "700 30px system-ui, -apple-system, sans-serif";
      ctx.fillText(
        `Featured Set: ${topLift.exercise} (${topLift.sets}x${topLift.reps})`,
        112,
        894
      );
    }

    // Footer
    ctx.fillStyle = "#6E6E6E";
    ctx.font = "600 26px system-ui, -apple-system, sans-serif";
    ctx.fillText(
      "akhada.neptuneinfotech.in · 11 Sarvam AI Products + Spokiva Voice AI",
      80,
      1005
    );

    const link = document.createElement("a");
    link.download = `akhada-pr-card-${new Date().toISOString().slice(0, 10)}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();

    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2500);
  };

  return (
    <button
      type="button"
      onClick={handleDownloadCard}
      title="Download shareable PNG workout summary card"
      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#6D28D9] text-white text-xs font-semibold hover:opacity-95 transition-opacity cursor-pointer whitespace-nowrap shadow-sm shadow-[#7C3AED]/20"
    >
      {downloaded ? (
        <>
          <Check className="h-3.5 w-3.5" />
          PR Card Saved
        </>
      ) : (
        <>
          <Share2 className="h-3.5 w-3.5" />
          Share PR Card
        </>
      )}
    </button>
  );
}
