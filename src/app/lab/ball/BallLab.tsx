"use client";

import { useState } from "react";
import PixelBall, { PALETTES, PIXEL_BALL_LOOP, type PaletteName } from "@/components/PixelBall";

function Toggle<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: readonly T[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex items-center gap-2 text-[13px]">
      <span className="text-[#171717]/50">{label}</span>
      {options.map((o) => (
        <button
          key={o}
          onClick={() => onChange(o)}
          className={`rounded-full border px-3 py-1 transition-colors ${
            value === o ? "border-[#171717] bg-[#171717] text-white" : "border-[#171717]/20 text-[#171717]/70 hover:border-[#171717]/50"
          }`}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

export default function BallLab() {
  const [palette, setPalette] = useState<PaletteName>("classic");
  const [grain, setGrain] = useState<"on" | "off">("on");
  const [play, setPlay] = useState<"play" | "scrub">("play");
  const [t, setT] = useState(3);

  return (
    <div className="flex flex-col items-center gap-10">
      <PixelBall
        palette={palette}
        grain={grain === "on" ? 34 : 0}
        frame={play === "scrub" ? t : undefined}
        width="min(320px, 70vw)"
      />

      <div className="flex flex-col items-center gap-3">
        <Toggle label="Palette" value={palette} options={Object.keys(PALETTES) as PaletteName[]} onChange={setPalette} />
        <Toggle label="Grain" value={grain} options={["on", "off"] as const} onChange={setGrain} />
        <Toggle label="Motion" value={play} options={["play", "scrub"] as const} onChange={setPlay} />
        {play === "scrub" && (
          <label className="flex items-center gap-3 text-[13px] text-[#171717]/50">
            <input
              type="range"
              min={0}
              max={PIXEL_BALL_LOOP}
              step={0.02}
              value={t}
              onChange={(e) => setT(Number(e.target.value))}
              style={{ width: "min(320px, 70vw)", accentColor: "#171717" }}
            />
            <span className="w-10 tabular-nums">{t.toFixed(2)}s</span>
          </label>
        )}
      </div>

      <div className="flex items-end gap-8">
        {(["classic", "site"] as const).map((p) => (
          <div key={p} className="flex flex-col items-center gap-2">
            <PixelBall palette={p} width="96px" />
            <span className="text-[12px] text-[#171717]/40">{p} · small</span>
          </div>
        ))}
      </div>
    </div>
  );
}
