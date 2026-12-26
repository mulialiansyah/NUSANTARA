"use client";

import type { ReactNode } from "react";
import { Search } from "lucide-react";

/**
 * Baris kontrol di atas kartu tabel (pola halaman Pengguna).
 * Berisi pencarian (kiri), filter opsional, dan tombol aksi utama (kanan).
 */
export function ListToolbar({
  value,
  onChange,
  placeholder,
  label = "Cari",
  action,
  children,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  label?: string;
  action?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <div className="flex h-11 min-w-[200px] flex-1 items-center gap-2 rounded-xl border border-[#E3E3E3] bg-white px-3.5 sm:max-w-[320px]">
        <Search aria-hidden="true" className="h-4 w-4 shrink-0 text-[#9A9A9A]" />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-label={label}
          className="min-w-0 flex-1 bg-transparent font-sans text-[13px] text-[#203320] placeholder:text-[#9A9A9A] focus:outline-none"
        />
      </div>
      {children}
      {action && <div className="ml-auto">{action}</div>}
    </div>
  );
}
