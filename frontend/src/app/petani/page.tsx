"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Bell,
  Boxes,
  ChevronRight,
  PackageCheck,
  Percent,
  Sprout,
  Tag,
  TrendingUp,
  Truck,
} from "lucide-react";
import { usePageState } from "@/lib/page-state";
import {
  formatKg,
  formatRupiah,
  formatTanggal,
  usePetaniStore,
} from "@/lib/petani-store";
import { Card, PageGate, StatTile, StatusText } from "@/components/petani-v2/ui";

export default function PetaniBeranda() {
  const pageState = usePageState();
  const { listings, penawaranMasuk, riwayat, notifikasi } = usePetaniStore();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const listingAktif = listings.filter((l) => l.status === "ACTIVE");
  const volumeTersedia = listingAktif.reduce((sum, l) => sum + l.sisa, 0);
  const menunggu = penawaranMasuk.filter((p) => p.status === "PENDING");
  const volumeTerjual = riwayat.reduce((sum, t) => sum + t.jumlah, 0);

  const totalPanen = volumeTersedia + volumeTerjual;
  const pct = totalPanen > 0 ? Math.round((volumeTerjual / totalPanen) * 100) : 0;
  const segmenAktif =
    totalPanen > 0 ? Math.round((volumeTerjual / totalPanen) * 10) : 0;

  const penawaranTerbaru = penawaranMasuk.slice(0, 3);
  const notifTerbaru = notifikasi.slice(0, 4);

  const quickLinks = [
    {
      href: "/petani/panen",
      icon: PackageCheck,
      title: "Kelola Ketersediaan Panen",
      desc: "Tambah, edit, atau tarik listing panenmu.",
    },
    {
      href: "/petani/prediksi-ai",
      icon: Percent,
      title: "Prediksi Panen & Harga",
      desc: "Estimasi waktu panen, harga, dan cuaca 7 hari.",
    },
    {
      href: "/petani/riwayat",
      icon: Truck,
      title: "Riwayat Penjualan",
      desc: "Volume dan nilai panen yang sudah terjual.",
    },
  ];

  return (
    <PageGate state={pageState}>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_400px]">
        {/* Kolom kiri */}
        <div className="flex min-w-0 flex-col gap-4">
          {/* Hero ringkasan */}
          <section
            className="relative overflow-hidden rounded-[26px] p-5 shadow-[0_12px_30px_rgba(32,51,32,0.22)] sm:p-6 lg:p-7"
            style={{
              backgroundImage:
                "linear-gradient(135deg, rgba(255,255,255,0.50) 0%, rgba(255,255,255,0.16) 20%, rgba(255,255,255,0) 44%), linear-gradient(315deg, rgba(255,255,255,0.50) 0%, rgba(255,255,255,0.15) 22%, rgba(255,255,255,0) 48%), linear-gradient(135deg, #2A3F2D 0%, #203320 50%, #16211A 100%)",
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[16px] border border-[#ECECE7] bg-[#F7F7F4] text-[#4B5563] shadow-[0_6px_14px_rgba(0,0,0,0.18)]"
                >
                  <Sprout className="h-5 w-5" />
                </span>
                <span className="font-sans text-[14px] font-semibold text-white sm:text-[15px]">
                  Kesediaan panen
                </span>
              </div>
              <span className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 font-sans text-[11.5px] font-semibold text-[#203320]">
                <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-[#E2A33D]" />
                {menunggu.length
                  ? `${menunggu.length} penawaran menunggu`
                  : "Tidak ada yang tertunda"}
              </span>
            </div>

            <div className="mt-6">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="font-sans text-[46px] leading-none font-semibold tracking-[-0.02em] text-white sm:text-[54px]">
                  {mounted ? formatKg(volumeTersedia) : "—"}
                </span>
                <span className="font-sans text-[16px] font-medium text-white/85 sm:text-[18px]">
                  siap ditawarkan ke Mitra Niaga
                </span>
              </div>
              <p className="mt-3 max-w-[440px] font-sans text-[13px] leading-[20px] text-white/70">
                Listing aktifmu tampil untuk Mitra Niaga. Catat panen, jawab penawaran, dan
                pantau estimasi AI sebelum menentukan harga jual.
              </p>
            </div>

            <div className="mt-6">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                {Array.from({ length: 10 }).map((_, i) => (
                  <span
                    key={i}
                    className={`h-2 flex-1 rounded-full ${
                      i < segmenAktif ? "bg-[#D0EE7C]" : "bg-white/20"
                    }`}
                  />
                ))}
              </div>
              <div className="mt-2.5 flex items-center justify-between font-sans text-[12px]">
                <span className="text-white/80">
                  {mounted
                    ? `${formatKg(volumeTerjual)} dari ${formatKg(totalPanen)} terjual`
                    : "—"}
                </span>
                <span className="font-semibold text-[#D0EE7C]">{mounted ? `${pct}%` : "—"}</span>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-2.5">
              <Link
                href="/petani/panen"
                className="inline-flex items-center gap-2 rounded-xl bg-[#D0EE7C] px-5 py-3 text-[14px] font-semibold text-black transition-colors hover:bg-[#C5E56A]"
              >
                <Sprout aria-hidden="true" className="h-4 w-4" />
                Catat Panen Baru
              </Link>
              <Link
                href="/petani/prediksi-ai"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/5 px-5 py-3 text-[14px] font-semibold text-white transition-colors hover:bg-white/10"
              >
                <TrendingUp aria-hidden="true" className="h-4 w-4" />
                Jalankan Prediksi AI
              </Link>
            </div>
          </section>

          {/* Stat ringkasan */}
          <section aria-label="Ringkasan" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatTile
              icon={Sprout}
              label="Listing Aktif"
              value={mounted ? String(listingAktif.length) : "—"}
              helper={`${listings.length} listing tercatat`}
            />
            <StatTile
              icon={Boxes}
              label="Volume Tersedia"
              value={mounted ? formatKg(volumeTersedia) : "—"}
              helper="Siap ditawarkan ke Mitra Niaga"
            />
            <StatTile
              icon={Tag}
              label="Menunggu Jawaban"
              value={mounted ? String(menunggu.length) : "—"}
              helper="Perlu jawabanmu"
            />
            <StatTile
              icon={Truck}
              label="Volume Terjual"
              value={mounted ? formatKg(volumeTerjual) : "—"}
              helper={`${riwayat.length} transaksi tercatat`}
            />
          </section>

          {/* Penawaran masuk terbaru */}
          <Card className="min-w-0">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-sans text-[16px] font-extrabold text-[#203320]">
                Penawaran Masuk Terbaru
              </h2>
              <Link
                href="/petani/penawaran"
                className="font-sans text-[11.5px] font-semibold text-[#696969] transition-colors hover:text-[#203320]"
              >
                Lihat semua ›
              </Link>
            </div>
            <div className="mt-2">
              {penawaranTerbaru.map((p, i) => {
                const initials = p.mitra
                  .split(" ")
                  .map((w) => w[0])
                  .slice(0, 2)
                  .join("");
                return (
                  <div
                    key={p.id}
                    className={`flex flex-wrap items-center gap-3 py-3 ${
                      i < penawaranTerbaru.length - 1 ? "border-b border-[#EFEFEF]" : ""
                    }`}
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] border border-[#ECECE7] bg-[#F7F7F4] font-sans text-[11px] font-extrabold text-[#4B5563] shadow-[0_2px_6px_rgba(32,51,32,0.07)]">
                      {initials}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-sans text-[12.5px] font-semibold text-[#203320]">
                        {p.mitra}
                      </p>
                      <p className="mt-0.5 font-sans text-[11px] text-[#696969]">
                        {p.komoditas} · {formatKg(p.jumlah)} · {formatRupiah(p.hargaPerKg)}/kg
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-sans text-[12.5px] font-semibold text-[#203320]">
                        {formatRupiah(p.total)}
                      </p>
                      <p className="mt-0.5 font-sans text-[11px] text-[#696969]">
                        {formatTanggal(p.tanggalPengajuan)}
                      </p>
                    </div>
                    <StatusText status={p.status} />
                  </div>
                );
              })}
              {penawaranTerbaru.length === 0 && (
                <p className="py-3 font-sans text-[12.5px] text-[#696969]">
                  Belum ada penawaran masuk.
                </p>
              )}
            </div>
          </Card>
        </div>

        {/* Kolom kanan */}
        <div className="flex min-w-0 flex-col gap-4">
          {/* Notifikasi */}
          <Card>
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-sans text-[16px] font-extrabold text-[#203320]">Notifikasi</h2>
              <span className="flex items-center gap-1.5 font-sans text-[11px] font-semibold text-[#92400E]">
                <Bell aria-hidden="true" className="h-3.5 w-3.5" />
                {notifikasi.filter((n) => n.unread).length} baru
              </span>
            </div>
            <div className="mt-2">
              {notifTerbaru.map((n, i, arr) => (
                <div
                  key={n.id}
                  className={`flex gap-2.5 py-3 ${i < arr.length - 1 ? "border-b border-[#EFEFEF]" : ""}`}
                >
                  <span
                    aria-hidden="true"
                    className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                      n.unread ? "bg-[#E2A33D]" : "bg-[#D9D9D4]"
                    }`}
                  />
                  <div className="min-w-0">
                    <p className="font-sans text-[12px] font-semibold text-[#203320]">
                      {n.judul}
                    </p>
                    <p className="mt-0.5 font-sans text-[11px] leading-[15px] text-[#696969]">
                      {n.detail}
                    </p>
                    <p className="mt-1 font-sans text-[10px] text-[#9A9A9A]">{n.waktu}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Akses cepat */}
          <Card>
            <h2 className="font-sans text-[16px] font-extrabold text-[#203320]">Akses cepat</h2>
            <div className="mt-2">
              {quickLinks.map((a, i) => (
                <Link
                  key={a.href}
                  href={a.href}
                  className={`group flex items-center gap-3 py-3 ${
                    i < quickLinks.length - 1 ? "border-b border-[#EFEFEF]" : ""
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] border border-[#ECECE7] bg-[#F7F7F4] text-[#4B5563] shadow-[0_2px_6px_rgba(32,51,32,0.07)] transition-colors group-hover:bg-[#F1FADF] group-hover:text-[#3E7A2E]"
                  >
                    <a.icon className="h-[16px] w-[16px]" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-sans text-[12.5px] font-semibold text-[#203320]">
                      {a.title}
                    </span>
                    <span className="mt-0.5 block font-sans text-[11px] leading-[15px] text-[#696969]">
                      {a.desc}
                    </span>
                  </span>
                  <ChevronRight
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-[#9A9A9A] transition-colors group-hover:text-[#203320]"
                  />
                </Link>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </PageGate>
  );
}
