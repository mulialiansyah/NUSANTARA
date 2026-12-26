"use client";

import Link from "next/link";
import { Bell, ClipboardList, PackageCheck, Tag } from "lucide-react";
import {
  Card,
  PageGate,
  StatTile,
  StatusText,
} from "@/components/pembeli-v2/ui";
import { usePageState } from "@/lib/page-state";
import {
  bisaVerifikasi,
  formatKg,
  formatRupiah,
  formatTanggal,
  usePembeliStore,
} from "@/lib/pembeli-store";

const tableHeaders = [
  "Pesanan",
  "Komoditas",
  "Jadwal kirim",
  "Total",
  "Pembayaran",
  "Pengiriman",
];

export default function PembeliBerandaPage() {
  const pageState = usePageState();
  const { permintaan, penawaran, pesanan, notifikasi } = usePembeliStore();

  const permintaanAktif = permintaan.filter((p) => p.status === "OPEN");
  const penawaranMenunggu = penawaran.filter((o) => o.status === "PENDING");
  const pesananBerjalan = pesanan.filter((o) => o.status === "ACTIVE");
  const perluVerifikasi = pesanan.filter(bisaVerifikasi);

  const todos: { title: string; sub: string; href: string; cta: string }[] = [
    ...penawaranMenunggu.map((o) => ({
      title: `Putuskan penawaran ${o.mitra}`,
      sub: `${o.id} · ${o.komoditas} ${formatKg(o.jumlah)} · ${formatRupiah(o.hargaPerKg)}/kg`,
      href: "/pembeli/penawaran",
      cta: "Periksa",
    })),
    ...perluVerifikasi.map((o) => ({
      title: `Verifikasi terima ${o.id}`,
      sub: `${o.komoditas} ${formatKg(o.jumlah)} sudah sampai — lampirkan foto dan catatan`,
      href: "/pembeli/pesanan",
      cta: "Verifikasi",
    })),
    ...pesananBerjalan
      .filter((o) => o.pembayaran !== "PAID")
      .map((o) => ({
        title: `Lunasi pembayaran ${o.id}`,
        sub: `Status: ${o.pembayaran === "PARTIAL" ? "bayar sebagian" : "belum dibayar"} · Total ${formatRupiah(o.total + o.ongkir)}`,
        href: "/pembeli/pesanan",
        cta: "Lihat",
      })),
  ].slice(0, 4);

  const stats = [
    {
      icon: ClipboardList,
      label: "Permintaan aktif",
      value: String(permintaanAktif.length),
      helper: `${permintaan.length} total · menunggu penawaran Mitra`,
    },
    {
      icon: Tag,
      label: "Menunggu keputusanmu",
      value: String(penawaranMenunggu.length),
      helper: penawaranMenunggu.length ? "Bandingkan sebelum stok habis" : "Semua sudah diputuskan",
    },
    {
      icon: PackageCheck,
      label: "Pesanan berjalan",
      value: String(pesananBerjalan.length),
      helper: perluVerifikasi.length
        ? `${perluVerifikasi.length} perlu verifikasi terima`
        : "Pantau pembayaran & pengiriman",
    },
  ];

  return (
    <PageGate state={pageState}>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_400px]">
        <div className="flex min-w-0 flex-col gap-4 lg:col-start-1 lg:row-start-1">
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
                  <Tag className="h-5 w-5" />
                </span>
                <span className="font-sans text-[14px] font-semibold text-white sm:text-[15px]">
                  Penawaran menunggu jawabanmu
                </span>
              </div>
              <span className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 font-sans text-[11.5px] font-semibold text-[#203320]">
                <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-[#E2A33D]" />
                {penawaranMenunggu.length
                  ? `${penawaranMenunggu.length} penawaran baru`
                  : "Tidak ada yang tertunda"}
              </span>
            </div>

            <div className="mt-6">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="font-sans text-[46px] leading-none font-semibold tracking-[-0.02em] text-white sm:text-[54px]">
                  {formatKg(permintaanAktif.reduce((sum, p) => sum + p.jumlah, 0))}
                </span>
                <span className="font-sans text-[16px] font-medium text-white/85 sm:text-[18px]">
                  permintaan sedang dibuka
                </span>
              </div>
              <p className="mt-3 max-w-[440px] font-sans text-[13px] leading-[20px] text-white/70">
                {penawaranMenunggu.length
                  ? "Bandingkan harga dan jadwal tiap penawaran — stok Mitra terkunci setelah kamu menyetujui."
                  : "Belum ada penawaran baru. Kamu akan diberi tahu lewat lonceng."}
              </p>
            </div>

            <div className="mt-6">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                {Array.from({ length: 10 }).map((_, i) => (
                  <span
                    key={i}
                    className={`h-2 flex-1 rounded-full ${
                      i < Math.round((pesanan.filter((o) => o.status === "COMPLETED").length / Math.max(pesanan.length, 1)) * 10)
                        ? "bg-[#D0EE7C]"
                        : "bg-white/20"
                    }`}
                  />
                ))}
              </div>
              <div className="mt-2.5 flex items-center justify-between font-sans text-[12px]">
                <span className="text-white/80">
                  {pesanan.filter((o) => o.status === "COMPLETED").length} dari {pesanan.length}{" "}
                  pesanan selesai
                </span>
                <span className="font-semibold text-[#D0EE7C]">
                  {Math.round(
                    (pesanan.filter((o) => o.status === "COMPLETED").length /
                      Math.max(pesanan.length, 1)) *
                      100,
                  )}
                  %
                </span>
              </div>
            </div>
          </section>

          {/* Stat ringkasan — tinggi pas isi, menempel di bawah hero */}
          <section aria-label="Ringkasan" className="grid gap-3 sm:grid-cols-3">
            {stats.map((s) => (
              <StatTile key={s.label} icon={s.icon} label={s.label} value={s.value} helper={s.helper} />
            ))}
          </section>

          {/* Yang harus dilakukan */}
          <Card className="flex flex-col">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-sans text-[16px] font-extrabold text-[#203320]">
                Yang harus kamu lakukan
              </h2>
              <span className="font-sans text-[11.5px] text-[#696969]">
                {todos.length} tugas
              </span>
            </div>
            {todos.length === 0 ? (
              <p className="mt-3 font-sans text-[12.5px] text-[#696969]">
                Tidak ada yang tertunda. Semua penawaran sudah diputuskan dan pesanan berjalan
                lancar.
              </p>
            ) : (
              <div className="mt-2">
                {todos.map((t, i) => (
                  <div
                    key={t.title}
                    className={`flex items-center gap-3 py-3 ${i < todos.length - 1 ? "border-b border-[#EFEFEF]" : ""}`}
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] border border-[#ECECE7] bg-[#F7F7F4] font-sans text-[13px] font-extrabold text-[#4B5563] shadow-[0_2px_6px_rgba(32,51,32,0.07)]">
                      {i + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-sans text-[12.5px] font-semibold text-[#203320]">
                        {t.title}
                      </p>
                      <p className="mt-0.5 truncate font-sans text-[11px] text-[#696969]">
                        {t.sub}
                      </p>
                    </div>
                    <Link
                      href={t.href}
                      className="shrink-0 rounded-xl bg-[#D0EE7C] px-4 py-2 font-sans text-[12px] font-semibold text-black transition-colors hover:bg-[#C5E56A]"
                    >
                      {t.cta}
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Pesanan berjalan — tabel, lebar penuh sejajar batas kanan */}
        <Card className="min-w-0 lg:col-span-2 lg:col-start-1 lg:row-start-2">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-sans text-[16px] font-extrabold text-[#203320]">
                Pesanan berjalan
              </h2>
              <Link
                href="/pembeli/pesanan"
                className="font-sans text-[11.5px] font-semibold text-[#696969] transition-colors hover:text-[#203320]"
              >
                Lihat semua ›
              </Link>
            </div>

            {pesananBerjalan.length === 0 ? (
              <p className="mt-3 font-sans text-[12.5px] text-[#696969]">
                Belum ada pesanan berjalan.
              </p>
            ) : (
              <>
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full min-w-[720px] border-collapse text-left">
                    <thead>
                      <tr>
                        {tableHeaders.map((h, i) => (
                          <th
                            key={h}
                            className={`bg-[#F7F7F4] px-3 py-2.5 font-sans text-[11px] font-bold text-[#696969] ${
                              i === 0 ? "rounded-l-lg" : ""
                            } ${i === tableHeaders.length - 1 ? "rounded-r-lg" : ""}`}
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {pesananBerjalan.map((o) => (
                        <tr key={o.id} className="border-b border-[#F0F0F0] last:border-b-0">
                          <td className="px-3 py-3">
                            <p className="font-sans text-[12.5px] font-semibold text-[#203320]">
                              {o.id}
                            </p>
                            <p className="mt-0.5 font-sans text-[11px] text-[#696969]">
                              Dibuat {formatTanggal(o.dibuat)}
                            </p>
                          </td>
                          <td className="px-3 py-3">
                            <p className="font-sans text-[12.5px] font-semibold text-[#203320]">
                              {o.komoditas} Grade {o.grade}
                            </p>
                            <p className="mt-0.5 font-sans text-[11px] text-[#696969]">
                              {formatKg(o.jumlah)}
                            </p>
                          </td>
                          <td className="px-3 py-3 font-sans text-[12.5px] font-semibold text-[#203320]">
                            {formatTanggal(o.jadwal)}
                          </td>
                          <td className="px-3 py-3">
                            <p className="font-sans text-[12.5px] font-semibold text-[#203320]">
                              {formatRupiah(o.total + o.ongkir)}
                            </p>
                            <p className="mt-0.5 font-sans text-[11px] text-[#696969]">
                              termasuk ongkir
                            </p>
                          </td>
                          <td className="px-3 py-3">
                            <StatusText status={o.pembayaran} />
                          </td>
                          <td className="px-3 py-3">
                            <StatusText status={o.pengiriman} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="mt-3 border-t border-[#EFEFEF] pt-3 text-center font-sans text-[11.5px] text-[#696969]">
                  {pesananBerjalan.length} pesanan berjalan
                </p>
              </>
            )}
          </Card>

        {/* Kolom kanan */}
        <div className="flex min-w-0 flex-col gap-4 lg:col-start-2 lg:row-start-1">
          <Card>
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-sans text-[16px] font-extrabold text-[#203320]">Notifikasi</h2>
              <span className="flex items-center gap-1.5 font-sans text-[11px] font-semibold text-[#92400E]">
                <Bell aria-hidden="true" className="h-3.5 w-3.5" />
                {notifikasi.filter((n) => n.unread).length} baru
              </span>
            </div>
            <div className="mt-2">
              {notifikasi.slice(0, 5).map((n, i, arr) => (
                <div
                  key={n.id}
                  className={`flex gap-2.5 py-3 ${i < arr.length - 1 ? "border-b border-[#EFEFEF]" : ""}`}
                >
                  <span
                    aria-hidden="true"
                    className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.unread ? "bg-[#E2A33D]" : "bg-[#D9D9D4]"}`}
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

          {/* Permintaan aktif — menempel di bawah Notifikasi */}
          <Card className="flex flex-col">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-sans text-[16px] font-extrabold text-[#203320]">
              Permintaan aktif
            </h2>
            <Link
              href="/pembeli/permintaan"
              className="font-sans text-[11.5px] font-semibold text-[#696969] transition-colors hover:text-[#203320]"
            >
              Kelola ›
            </Link>
          </div>
          <div className="mt-2 flex-1">
            {permintaanAktif.length === 0 ? (
              <p className="py-3 font-sans text-[12.5px] text-[#696969]">
                Belum ada permintaan terbuka. Buat permintaan agar Mitra Niaga mengirim
                penawaran.
              </p>
            ) : (
              permintaanAktif.map((p, i) => (
                <div
                  key={p.id}
                  className={`flex items-center gap-3 py-3 ${i < permintaanAktif.length - 1 ? "border-b border-[#EFEFEF]" : ""}`}
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-sans text-[12.5px] font-semibold text-[#203320]">
                      {p.id} · {p.komoditas} {formatKg(p.jumlah)}
                    </p>
                    <p className="mt-0.5 font-sans text-[11px] text-[#696969]">
                      Grade {p.grade} · Anggaran {formatRupiah(p.anggaran)} ·{" "}
                      {formatTanggal(p.jadwal)}
                    </p>
                  </div>
                  <StatusText status={p.status} />
                </div>
              ))
            )}
          </div>
          <p className="mt-auto border-t border-[#EFEFEF] pt-3 font-sans text-[11px] leading-[15px] text-[#9A9A9A]">
            Permintaan baru dibuat dari tab Permintaan Saya.
          </p>
          </Card>
        </div>
      </div>
    </PageGate>
  );
}
