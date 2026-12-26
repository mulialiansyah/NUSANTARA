"use client";

import { Plus, Minus, Calendar } from "lucide-react";

type WeekBar = {
  day: string;
  v: number;
  highlight?: boolean;
};

type ChartBarProps = {
  bars: WeekBar[];
};

export function ChartBar({ bars }: ChartBarProps) {
  return (
    <div className="relative flex h-[168px] items-end justify-between gap-2 px-1 sm:gap-3">
      {bars.map((b) => (
        <div
          key={b.day}
          className={`relative flex h-full max-w-[54px] flex-1 flex-col justify-end ${b.highlight ? "highlight-bar" : ""}`}
        >
          {b.highlight && (
            <div className="absolute -top-1 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center rounded-[10px] bg-[#203320] px-3 py-2 font-sans whitespace-nowrap text-white shadow-[0_8px_18px_rgba(32,51,32,0.25)]">
              <span className="text-[11.5px] font-bold">• {b.v} kg</span>
              <span className="mt-0.5 text-[9.5px] text-[#CFDFC0]">Sabtu minggu ini</span>
            </div>
          )}
          <div
            className={`w-full rounded-t-[8px] ${b.highlight ? "bg-[#203320]" : "bg-[#EDEDED]"}`}
            style={{ height: `${Math.round((b.v / 180) * 100)}%` }}
          />
        </div>
      ))}
    </div>
  );
}