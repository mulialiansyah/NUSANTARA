"use client";

import { ShieldCheck } from "lucide-react";
import {
  INISIAL_AKUN,
  PERAN_LABEL,
  useAkunStore,
  type RoleAkun,
} from "@/lib/akun";
import { cardCls } from "./parts";

export function AkunHeader({ role }: { role: RoleAkun }) {
  const { profil } = useAkunStore();
  const data = profil[role];

  return (
    <div className={`${cardCls} flex flex-wrap items-center justify-between gap-4`}>
      <div className="flex min-w-0 items-center gap-4">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 border-white bg-[#D0EE7C] font-sans text-[16px] font-extrabold text-[#203320] shadow-[0_6px_14px_rgba(32,51,32,0.12)]">
          {INISIAL_AKUN[role]}
        </span>
        <div className="min-w-0">
          <h2 className="truncate font-sans text-[20px] leading-tight font-extrabold text-[#203320]">
            {data.nama}
          </h2>
          <p className="mt-0.5 truncate font-sans text-[12.5px] text-[#696969]">
            {data.email}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#203320] px-3 py-1 font-sans text-[10.5px] font-bold text-[#D0EE7C]">
              {PERAN_LABEL[role]}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#F1FADF] px-2.5 py-1 font-sans text-[10.5px] font-bold text-[#3E7A2E]">
              <ShieldCheck aria-hidden="true" className="h-3 w-3" />
              Terverifikasi
            </span>
          </div>
        </div>
      </div>
      <p className="max-w-[280px] font-sans text-[11.5px] leading-[17px] text-[#9A9A9A]">
        Kelola profil, preferensi akun, dan cari bantuan NUSANTARA di satu tempat.
      </p>
    </div>
  );
}
