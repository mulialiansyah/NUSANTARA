"use client";

import type { ReactNode } from "react";
import {
  statusAkunLabel,
  statusAkunText,
  type StatusAkun,
} from "@/lib/admin-store";

export {
  Banner,
  Card,
  CardHead,
  ConfirmDialog,
  EmptyState,
  InfoRow,
  PageGate,
  PriButton,
  StatTile,
} from "@/components/pembeli-v2/ui";

/** Status akun: teks berwarna tanpa pill (3 warna aturan desain). */
export function AkunStatusText({ status }: { status: StatusAkun }) {
  return (
    <span
      className={`font-sans text-[12.5px] font-semibold whitespace-nowrap ${statusAkunText[status]}`}
    >
      {statusAkunLabel[status]}
    </span>
  );
}

/** Warna teks untuk status transaksi/run (bawaan shared store). */
export const adminStatusText: Record<string, string> = {
  // Merah
  CANCELLED: "text-[#B3261E]",
  REJECTED: "text-[#B3261E]",
  WITHDRAWN: "text-[#B3261E]",
  FAILED: "text-[#B3261E]",
  // Oranye
  ACTIVE: "text-[#D9A651]",
  PENDING: "text-[#D9A651]",
  OPEN: "text-[#D9A651]",
  UNPAID: "text-[#D9A651]",
  PARTIAL: "text-[#D9A651]",
  PROCESSING: "text-[#D9A651]",
  READY_TO_SHIP: "text-[#D9A651]",
  SHIPPED: "text-[#D9A651]",
  FALLBACK: "text-[#D9A651]",
  PENDING_APPROVAL: "text-[#D9A651]",
  STALE: "text-[#D9A651]",
  // Hijau
  SOLD_OUT: "text-[#3E7A2E]",
  APPROVED: "text-[#3E7A2E]",
  COMPLETED: "text-[#3E7A2E]",
  PAID: "text-[#3E7A2E]",
  DELIVERED: "text-[#3E7A2E]",
  SUCCESS: "text-[#3E7A2E]",
  EXECUTED: "text-[#3E7A2E]",
};

export function StatusTeks({
  status,
  label,
}: {
  status: string;
  label: string;
}) {
  return (
    <span
      className={`font-sans text-[12.5px] font-semibold whitespace-nowrap ${
        adminStatusText[status] ?? "text-[#3A3A3A]"
      }`}
    >
      {label}
    </span>
  );
}

/** Header band tabel (latar #F7F7F4, ujung membulat). */
export function TableHead({ headers }: { headers: string[] }) {
  return (
    <thead>
      <tr>
        {headers.map((h, i) => (
          <th
            key={h}
            className={`bg-[#F7F7F4] px-3 py-2.5 font-sans text-[11px] font-bold text-[#696969] ${
              i === 0 ? "rounded-l-lg" : ""
            } ${i === headers.length - 1 ? "rounded-r-lg text-right" : ""}`}
          >
            {h}
          </th>
        ))}
      </tr>
    </thead>
  );
}

/** Tab underline konsisten (tanpa scrollbar). */
export function Tabs({
  items,
  active,
  onChange,
  label,
}: {
  items: { key: string; label: string; count?: number }[];
  active: string;
  onChange: (key: string) => void;
  label: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={label}
      className="no-scrollbar flex gap-5 overflow-x-auto border-b border-[#E3E3E3] sm:gap-8"
    >
      {items.map((t) => {
        const isActive = t.key === active;
        return (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(t.key)}
            className={`relative shrink-0 cursor-pointer pt-1 pb-3 font-sans text-[13px] font-bold whitespace-nowrap transition-colors ${
              isActive ? "text-[#203320]" : "text-[#9A9A9A] hover:text-[#696969]"
            }`}
          >
            {t.label}
            {t.count !== undefined && ` (${t.count})`}
            {isActive && (
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-[3px] rounded-full bg-[#203320]"
              />
            )}
          </button>
        );
      })}
    </div>
  );
}

/** Footer tabel: jumlah baris, rata tengah. */
export function TableFoot({ count, unit }: { count: number; unit: string }) {
  return (
    <div className="border-t border-[#F0F0F0] px-3 py-2.5 text-center font-sans text-[11.5px] text-[#696969]">
      {count} {unit}
    </div>
  );
}

/** Baris detail bergaya label–nilai (dipakai di drawer). */
export function Row({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-3 py-2.5">
      <span className="font-sans text-[12px] text-[#696969]">{label}</span>
      <span className="min-w-0 text-right font-sans text-[12.5px] font-semibold text-[#203320]">
        {children}
      </span>
    </div>
  );
}
