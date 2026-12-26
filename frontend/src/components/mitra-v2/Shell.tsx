"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Search } from "lucide-react";
import { Rail } from "./Rail";
import { markMitraNotifRead, useMitraStore } from "@/lib/shared-store";
import { useAkunStore } from "@/lib/akun";

const PAGE_META: [string, string, string][] = [
  ["/mitra/permintaan", "Pesanan", "Lihat permintaan pembeli dan rencana agen."],
  ["/mitra/proposal", "Persetujuan", "Periksa rencana sebelum kamu setujui."],
  ["/mitra/susun-ulang", "Persetujuan", "Rencana baru setelah stok berubah."],
  ["/mitra/qc-ledger", "Stok & QC", "Barang masuk dicek dulu, lalu dicatat."],
  ["/mitra/penawaran", "Pengiriman", "Tinggal menunggu jawaban pembeli."],
  ["/mitra/akun/pengaturan", "Pengaturan", "Atur notifikasi, keamanan, dan preferensi akun."],
  ["/mitra/akun/bantuan", "Bantuan", "Pertanyaan umum, kamus status, dan kontak dukungan."],
  ["/mitra/akun", "Profil", "Kelola data akun dan kontakmu."],
];

export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? "/mitra";
  const { notifikasi } = useMitraStore();
  const { profil } = useAkunStore();
  const [notifOpen, setNotifOpen] = useState(false);

  const meta = PAGE_META.find(([p]) => pathname === p || pathname.startsWith(`${p}/`));
  const isHome = pathname === "/mitra";
  const heading = isHome ? `Halo, ${profil.mitra.nama}!` : (meta?.[1] ?? "Beranda");
  const sub = isHome
    ? "Lihat informasi dan aktivitas pesananmu di sini."
    : (meta?.[2] ?? "");

  const unread = notifikasi.filter((n) => n.unread).length;

  return (
    <div className="min-h-screen w-full bg-[#F1F1EF] px-3 py-4 sm:px-6 sm:py-6">
      <div className="mx-auto flex w-full max-w-[1440px] gap-2 sm:gap-5">
        <Rail />
        <main className="min-w-0 flex-1 pb-6">
          <header className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <h1 className="font-sans text-[24px] leading-tight font-bold text-[#203320] sm:text-[28px]">
                {heading}
              </h1>
              <p className="mt-1 font-sans text-[12.5px] text-[#696969] sm:text-[13px]">{sub}</p>
            </div>

            <div className="flex items-center gap-2.5">
              <div
                className="hidden h-12 w-[300px] items-center gap-2 rounded-full bg-white pr-1.5 pl-5 shadow-[0_6px_18px_rgba(32,51,32,0.06)] md:flex lg:w-[360px]"
              >
                <input
                  type="text"
                  placeholder="Cari apa saja..."
                  aria-label="Cari"
                  className="min-w-0 flex-1 bg-transparent font-sans text-[13px] text-[#203320] placeholder:text-[#8A8A8A] focus:outline-none"
                />
                <button
                  type="button"
                  aria-label="Cari"
                  className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#203320] text-[#D0EE7C]"
                >
                  <Search aria-hidden="true" className="h-4 w-4" />
                </button>
              </div>

              <div className="relative">
                <button
                  type="button"
                  aria-label={`Notifikasi${unread ? `, ${unread} belum dibaca` : ""}`}
                  aria-expanded={notifOpen}
                  onClick={() => setNotifOpen((v) => !v)}
                  className="relative flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-2xl bg-white text-[#203320] shadow-[0_6px_18px_rgba(32,51,32,0.06)] transition-colors hover:bg-[#FAFAFA]"
                >
                  <Bell aria-hidden="true" className="h-5 w-5" />
                  {unread > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 flex h-[20px] min-w-[20px] items-center justify-center rounded-full bg-[#E2A33D] px-1 font-sans text-[10px] font-bold text-white">
                      {unread}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <>
                    <button
                      type="button"
                      aria-label="Tutup notifikasi"
                      onClick={() => setNotifOpen(false)}
                      className="fixed inset-0 z-30 cursor-default"
                    />
                    <div className="absolute top-[calc(100%+8px)] right-0 z-40 w-[min(340px,calc(100vw-24px))] rounded-[18px] border border-[#E3E3E3] bg-white p-3.5 shadow-[0_20px_50px_rgba(22,33,26,0.2)]">
                      <div className="flex items-center justify-between gap-2 px-1 pb-2">
                        <span className="font-sans text-[13px] font-extrabold text-[#203320]">
                          Notifikasi
                        </span>
                        <button
                          type="button"
                          onClick={() => markMitraNotifRead()}
                          className="cursor-pointer font-sans text-[11px] font-semibold text-[#696969] hover:text-[#203320]"
                        >
                          Tandai semua dibaca
                        </button>
                      </div>
                      {notifikasi.length === 0 ? (
                        <p className="border-t border-[#F0F0F0] px-1 py-3 font-sans text-[12px] text-[#696969]">
                          Belum ada notifikasi.
                        </p>
                      ) : (
                        <ul className="max-h-[300px] overflow-y-auto">
                          {notifikasi.slice(0, 6).map((n) => (
                            <li
                              key={n.id}
                              className="flex gap-2.5 border-t border-[#F0F0F0] px-1 py-2.5"
                            >
                              <span
                                aria-hidden="true"
                                className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                                  n.unread ? "bg-[#E2A33D]" : "bg-[#D9D9D4]"
                                }`}
                              />
                              <span className="min-w-0">
                                <span className="block font-sans text-[12px] font-semibold text-[#203320]">
                                  {n.judul}
                                </span>
                                <span className="mt-0.5 block font-sans text-[11px] leading-[15px] text-[#696969]">
                                  {n.detail}
                                </span>
                                <span className="mt-1 block font-sans text-[10px] text-[#9A9A9A]">
                                  {n.waktu}
                                </span>
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                      <div className="mt-1 border-t border-[#F0F0F0] pt-2 text-right">
                        <Link
                          href="/mitra/permintaan"
                          onClick={() => setNotifOpen(false)}
                          className="font-sans text-[11.5px] font-semibold text-[#203320] hover:underline"
                        >
                          Lihat permintaan ›
                        </Link>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </header>

          <div className="mt-5">{children}</div>
        </main>
      </div>
    </div>
  );
}
