"use client";

import { useState } from "react";
import { Mail, Send, Smartphone } from "lucide-react";
import type { RoleAkun } from "@/lib/akun";
import { cardCls, fieldCls, SectionTitle } from "./parts";

export function AkunBantuan(_props: { role: RoleAkun }) {
  const [kategori, setKategori] = useState("Tampilan / bug");
  const [deskripsi, setDeskripsi] = useState("");
  const [laporError, setLaporError] = useState<string | null>(null);
  const [banner, setBanner] = useState<string | null>(null);

  function kirimLaporan() {
    if (deskripsi.trim().length < 10) {
      setLaporError("Ceritakan masalahnya minimal 10 karakter.");
      setBanner(null);
      return;
    }
    setLaporError(null);
    setDeskripsi("");
    setBanner("Laporan terkirim. Tim dukungan akan meninjau laporanmu (simulasi).");
  }

  return (
    <div className="flex max-w-[680px] flex-col gap-4">
      {banner && (
        <div
          role="status"
          className="rounded-[14px] border border-[#CBE79A] bg-[#F1FADF] px-4 py-3 font-sans text-[12.5px] leading-[18px] text-[#203320]"
        >
          {banner}
        </div>
      )}

      <section className={cardCls}>
        <SectionTitle icon={Send} title="Laporkan Masalah" />
        <p className="mt-2 font-sans text-[12px] leading-[18px] text-[#696969]">
          Kendala tampilan, data yang tidak sesuai, atau hasil agen AI bisa kamu
          laporkan di sini.
        </p>
        <div className="mt-3 flex flex-col gap-2.5 rounded-[14px] border border-[#EFEFEF] bg-[#FBFBFB] p-3.5">
          <select
            aria-label="Kategori masalah"
            value={kategori}
            onChange={(e) => setKategori(e.target.value)}
            className={`${fieldCls} cursor-pointer appearance-none`}
          >
            <option>Tampilan / bug</option>
            <option>Data tidak sesuai</option>
            <option>Hasil agen AI</option>
            <option>Akun & akses</option>
            <option>Lainnya</option>
          </select>
          <textarea
            aria-label="Deskripsi masalah"
            rows={4}
            value={deskripsi}
            onChange={(e) => setDeskripsi(e.target.value)}
            placeholder="Ceritakan apa yang terjadi..."
            className={`${fieldCls} resize-none`}
          />
          {laporError && (
            <p role="alert" className="font-sans text-[11.5px] text-[#B3261E]">
              {laporError}
            </p>
          )}
          <button
            type="button"
            onClick={kirimLaporan}
            className="cursor-pointer self-start rounded-xl bg-[#D0EE7C] px-4 py-2.5 font-sans text-[12.5px] font-semibold text-black transition-colors hover:bg-[#C5E56A]"
          >
            Kirim Laporan
          </button>
        </div>
        <div className="mt-3 rounded-[14px] border border-[#EFEFEF] bg-[#FBFBFB] px-3.5 py-3 font-sans text-[11.5px] leading-[18px] text-[#696969]">
          <p className="flex items-center gap-2">
            <Mail aria-hidden="true" className="h-3.5 w-3.5" />
            bantuan@nusantara.id
          </p>
          <p className="mt-1 flex items-center gap-2">
            <Smartphone aria-hidden="true" className="h-3.5 w-3.5" />
            WhatsApp 0812-0000-1234 · Senin–Jumat 08.00–17.00 WIB
          </p>
        </div>
      </section>

      <p className="font-sans text-[10.5px] text-[#9A9A9A]">NUSANTARA v1.7 · Data simulasi</p>
    </div>
  );
}
