"use client";

/**
 * Batang curah hujan 7 hari untuk kartu Prakiraan Cuaca (PRD 7.6/7.9).
 * Struktur mengikuti ChartBar dashboard Mitra agar tampilan konsisten.
 */
export interface RainBar {
  hari: string;
  mm: number;
}

export function RainChart({ bars }: { bars: RainBar[] }) {
  const max = Math.max(...bars.map((b) => b.mm), 1);
  return (
    <div>
      <div className="flex h-[120px] items-end gap-1.5" aria-hidden="true">
        {bars.map((b) => (
          <div key={b.hari} className="flex min-w-0 flex-1 flex-col items-center gap-1">
            <span className="font-sans text-[9.5px] font-bold text-[#3E7A2E]">
              {b.mm > 0 ? b.mm : ""}
            </span>
            <div
              className="w-full rounded-t-[4px] bg-[#84B547]"
              style={{ height: `${Math.max((b.mm / max) * 84, b.mm > 0 ? 6 : 2)}px` }}
            />
          </div>
        ))}
      </div>
      <div className="mt-1.5 flex gap-1.5">
        {bars.map((b) => (
          <span
            key={b.hari}
            className="min-w-0 flex-1 text-center font-sans text-[10px] text-[#696969]"
          >
            {b.hari}
          </span>
        ))}
      </div>
    </div>
  );
}
