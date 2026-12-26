"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Info, X } from "lucide-react";
import { Card, Pill } from "@/components/mitra/ui";
import { ListToolbar } from "@/components/ui/ListToolbar";
import {
  formatKg,
  formatRupiah,
  formatTanggal,
  hitungKekurangan,
  komoditasNama,
  mitraPermintaanStatusMeta,
  proposalPending,
  proposalTerbaru,
  statusPermintaanMitra,
  useSharedStore,
  type Permintaan,
  type PermintaanMitraStatus,
} from "@/lib/shared-store";

type PermintaanFilter = "SEMUA" | PermintaanMitraStatus;

export default function MitraPermintaanPage() {
  const shared = useSharedStore();
  const { komoditas, permintaan, stokMitra } = shared;
  const [detailReq, setDetailReq] = useState<Permintaan | null>(null);
  const [statusFilter, setStatusFilter] = useState<PermintaanFilter>("SEMUA");
  const [cari, setCari] = useState("");

  const openRequests = permintaan
    .filter((p) => p.status === "OPEN")
    .sort((a, b) => b.id.localeCompare(a.id));

  const statusTabs: { key: PermintaanFilter; label: string; count: number }[] = [
    { key: "SEMUA", label: "Semua", count: openRequests.length },
    {
      key: "MENUNGGU_PASOKAN",
      label: "Menunggu Pasokan",
      count: openRequests.filter(
        (p) => statusPermintaanMitra(shared, p) === "MENUNGGU_PASOKAN",
      ).length,
    },
    {
      key: "MENUNGGU_PERSETUJUAN",
      label: "Menunggu Persetujuan",
      count: openRequests.filter(
        (p) => statusPermintaanMitra(shared, p) === "MENUNGGU_PERSETUJUAN",
      ).length,
    },
    {
      key: "DISETUJUI",
      label: "Disetujui",
      count: openRequests.filter(
        (p) => statusPermintaanMitra(shared, p) === "DISETUJUI",
      ).length,
    },
    {
      key: "DITOLAK",
      label: "Ditolak",
      count: openRequests.filter(
        (p) => statusPermintaanMitra(shared, p) === "DITOLAK",
      ).length,
    },
  ];

  const q = cari.trim().toLowerCase();
  const visibleRows = openRequests.filter((p) => {
    if (statusFilter !== "SEMUA" && statusPermintaanMitra(shared, p) !== statusFilter)
      return false;
    if (!q) return true;
    return `${p.id} ${p.pembeli} ${komoditasNama(komoditas, p.komoditas)}`.toLowerCase().includes(q);
  });

  const detailTerbuka = detailReq ? permintaan.find((p) => p.id === detailReq.id) ?? detailReq : null;
  const detailStatus = detailTerbuka ? statusPermintaanMitra(shared, detailTerbuka) : null;
  const detailPending = detailTerbuka ? proposalPending(shared, detailTerbuka.id) : undefined;
  const detailLatest = detailTerbuka ? proposalTerbaru(shared, detailTerbuka.id) : undefined;
  const detailStok = detailTerbuka
    ? (stokMitra.find((s) => s.komoditas === detailTerbuka.komoditas)?.bebas ?? 0)
    : 0;

  useEffect(() => {
    if (!detailTerbuka) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDetailReq(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [detailTerbuka]);

  return (
    <div className="flex flex-col gap-4">
      {/* Tab filter status */}
      <div
        role="tablist"
        aria-label="Filter status permintaan"
        className="no-scrollbar flex gap-5 overflow-x-auto border-b border-[#E3E3E3] sm:gap-8"
      >
        {statusTabs.map((t) => {
          const active = statusFilter === t.key;
          return (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setStatusFilter(t.key)}
              className={`relative shrink-0 cursor-pointer pt-1 pb-3 font-sans text-[13px] font-bold whitespace-nowrap transition-colors ${
                active ? "text-[#203320]" : "text-[#9A9A9A] hover:text-[#696969]"
              }`}
            >
              {t.label} ({t.count})
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-[3px] rounded-full bg-[#203320]"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Pencarian */}
      <ListToolbar
        value={cari}
        onChange={setCari}
        placeholder="Cari permintaan atau pembeli..."
        label="Cari permintaan"
      />

      <Card className="min-w-0 p-5 sm:p-6">
        {visibleRows.length === 0 ? (
          <div className="flex flex-col items-center gap-1.5 px-4 py-10 text-center">
            <p className="font-sans text-[13px] font-semibold text-[#203320]">
              Tidak ada permintaan di filter ini
            </p>
            <p className="max-w-[360px] font-sans text-[12px] leading-[17px] text-[#696969]">
              Coba ubah kata kunci pencarian atau pilih filter status yang lain.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] border-collapse text-left">
                <thead>
                  <tr>
                    {["Pembeli", "Komoditas", "Jumlah", "Anggaran", "Status", "Aksi"].map(
                      (h, i) => (
                        <th
                          key={h}
                          className={`bg-[#F7F7F4] px-3 py-2.5 font-sans text-[11px] font-bold text-[#696969] ${
                            i === 0 ? "rounded-l-lg" : ""
                          } ${i === 5 ? "rounded-r-lg text-right" : ""}`}
                        >
                          {h}
                        </th>
                      ),
                    )}
                  </tr>
                </thead>
                <tbody>
                  {visibleRows.map((p) => {
                    const st = statusPermintaanMitra(shared, p);
                    const meta = mitraPermintaanStatusMeta[st];
                    const pending = proposalPending(shared, p.id);
                    const latest = proposalTerbaru(shared, p.id);
                    const targetProp = pending ?? latest;
                    return (
                      <tr
                        key={p.id}
                        className="border-b border-[#F0F0F0] font-sans text-[12.5px] text-[#203320] last:border-b-0"
                      >
                        <td className="px-3 py-3">
                          <p className="font-semibold">{p.pembeli}</p>
                          <p className="mt-0.5 font-sans text-[11px] text-[#696969]">{p.id}</p>
                        </td>
                        <td className="px-3 py-3">
                          {komoditasNama(komoditas, p.komoditas)} Grade {p.grade}
                        </td>
                        <td className="px-3 py-3">{formatKg(p.jumlah)}</td>
                        <td className="px-3 py-3 whitespace-nowrap">{formatRupiah(p.anggaran)}</td>
                        <td className="px-3 py-3">
                          <span
                            className={`font-sans text-[12.5px] font-semibold whitespace-nowrap ${meta.textClass}`}
                          >
                            {meta.label}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-right align-top">
                          <div className="flex flex-wrap items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setDetailReq(p)}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#E3E3E3] bg-white px-2.5 py-1.5 font-sans text-[11px] font-semibold whitespace-nowrap text-[#203320] transition-colors hover:bg-[#F6F6F6]"
                            >
                              <Info aria-hidden="true" className="h-3.5 w-3.5" />
                              Detail
                            </button>
                            {pending ? (
                              <Link
                                href={`/mitra/proposal?p=${pending.id}`}
                                className="inline-flex items-center gap-1 rounded-lg bg-[#D0EE7C] px-2.5 py-1.5 font-sans text-[11px] font-semibold whitespace-nowrap text-black transition-colors hover:bg-[#C5E56A]"
                              >
                                Lanjut ke Persetujuan
                                <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                              </Link>
                            ) : targetProp ? (
                              <Link
                                href={`/mitra/proposal?p=${targetProp.id}`}
                                className="inline-flex items-center gap-1 rounded-lg border border-[#E3E3E3] bg-white px-2.5 py-1.5 font-sans text-[11px] font-semibold whitespace-nowrap text-[#203320] transition-colors hover:bg-[#F6F6F6]"
                              >
                                Lihat Rencana
                              </Link>
                            ) : (
                              <span className="font-sans text-[11px] text-[#9A9A9A]">
                                Agen memantau pasokan
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="mt-3 border-t border-[#EFEFEF] pt-3 text-center font-sans text-[11.5px] text-[#696969]">
              {visibleRows.length} permintaan
            </p>
          </>
        )}
      </Card>

      {/* Drawer kanan: Detail Permintaan */}
      {detailTerbuka && detailStatus && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="permintaan-drawer-title"
          className="fixed inset-0 z-50"
        >
          <button
            type="button"
            aria-label="Tutup panel"
            onClick={() => setDetailReq(null)}
            className="animate-overlay-in absolute inset-0 cursor-default bg-[#16211A]/45"
          />
          <div className="animate-drawer-in absolute inset-y-0 right-0 flex w-full max-w-[480px] flex-col bg-white shadow-[-24px_0_60px_rgba(22,33,26,0.28)] sm:inset-y-4 sm:right-4 sm:max-h-[calc(100dvh-32px)] sm:rounded-[24px]">
            {/* Header bar: tombol tutup + status */}
            <div className="flex items-center justify-between gap-3 border-b border-[#F0F0F0] px-5 py-3 sm:px-6">
              <button
                type="button"
                onClick={() => setDetailReq(null)}
                aria-label="Tutup"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#696969] transition-colors hover:bg-[#F1F1EF] hover:text-[#203320]"
              >
                <X aria-hidden="true" className="h-5 w-5" />
              </button>
              <Pill tone={mitraPermintaanStatusMeta[detailStatus].tone}>
                {mitraPermintaanStatusMeta[detailStatus].label}
              </Pill>
            </div>

            {/* Isi (scroll internal) */}
            <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
              <h2
                id="permintaan-drawer-title"
                className="font-sans text-[22px] leading-tight font-extrabold text-[#203320]"
              >
                Detail Permintaan
              </h2>
              <p className="mt-1.5 font-sans text-[12.5px] leading-[18px] text-[#696969]">
                Permintaan {detailTerbuka.id} dari {detailTerbuka.pembeli}.
              </p>

              {/* Status agen / rencana */}
              <p className="mt-5 font-sans text-[10.5px] font-bold tracking-[0.6px] text-[#696969] uppercase">
                Agen Mitra Niaga
              </p>
              {detailPending ? (
                <div className="mt-2 rounded-[14px] border border-[#CBE79A] bg-[#F1FADF] px-4 py-3.5">
                  <p className="font-sans text-[12.5px] font-semibold text-[#203320]">
                    Rencana {detailPending.id} siap ditinjau
                  </p>
                  <p className="mt-1 font-sans text-[11.5px] leading-[16px] text-[#203320]">
                    Agen menemukan {formatKg(detailPending.tercakupKg)} dari{" "}
                    {detailPending.items.map((i) => i.petaniNama).join(", ")} ·
                    total {formatRupiah(detailPending.totalBiaya)}. Belum ada stok
                    yang diambil sebelum kamu setujui.
                  </p>
                  <Link
                    href={`/mitra/proposal?p=${detailPending.id}`}
                    className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#D0EE7C] px-4 py-2.5 font-sans text-[12.5px] font-semibold text-black transition-colors hover:bg-[#C5E56A]"
                  >
                    Tinjau Rencana
                    <ArrowRight aria-hidden="true" className="h-4 w-4" />
                  </Link>
                </div>
              ) : detailStatus === "MENUNGGU_PASOKAN" ? (
                <div className="mt-2 rounded-[14px] border border-[#F0F0F0] bg-[#FBFBFB] px-4 py-3.5">
                  <p className="font-sans text-[12.5px] font-semibold text-[#203320]">
                    Menunggu pasokan {komoditasNama(komoditas, detailTerbuka.komoditas)}
                  </p>
                  <p className="mt-1 font-sans text-[11.5px] leading-[16px] text-[#696969]">
                    Belum ada listing petani yang cocok. Agen memantau dan otomatis
                    menyusun rencana begitu petani mencatat panen{" "}
                    {komoditasNama(komoditas, detailTerbuka.komoditas)}.
                  </p>
                </div>
              ) : detailLatest ? (
                <div
                  className={`mt-2 rounded-[14px] px-4 py-3.5 ${
                    detailLatest.status === "EXECUTED"
                      ? "border border-[#CBE79A] bg-[#F1FADF]"
                      : detailLatest.status === "REJECTED"
                        ? "border border-[#F3C6C6] bg-[#FDF0F0]"
                        : "border border-[#F3E3AE] bg-[#FEF9E7]"
                  }`}
                >
                  <p className="font-sans text-[12.5px] font-semibold text-[#203320]">
                    {detailLatest.status === "EXECUTED"
                      ? `Rencana ${detailLatest.id} disetujui`
                      : detailLatest.status === "REJECTED"
                        ? `Rencana ${detailLatest.id} ditolak`
                        : `Rencana ${detailLatest.id} gagal validasi`}
                  </p>
                  <p className="mt-1 font-sans text-[11.5px] leading-[16px] text-[#3A3A3A]">
                    {detailLatest.status === "EXECUTED"
                      ? "Penawaran beli sudah dikirim ke petani. Stok masuk setelah petani setuju dan lolos QC."
                      : detailLatest.alasanStatus ??
                        "Agen belum memiliki pasokan pengganti untuk permintaan ini."}
                  </p>
                  <Link
                    href={`/mitra/proposal?p=${detailLatest.id}`}
                    className="mt-3 inline-flex items-center gap-1 font-sans text-[12px] font-semibold text-[#203320] hover:underline"
                  >
                    Lihat detail rencana ›
                  </Link>
                </div>
              ) : null}

              <div className="my-5 h-px w-full bg-[#F0F0F0]" />

              {/* Detail Permintaan */}
              <p className="font-sans text-[10.5px] font-bold tracking-[0.6px] text-[#696969] uppercase">
                Detail permintaan
              </p>
              <div className="mt-2">
                {[
                  { label: "No. Permintaan", value: detailTerbuka.id },
                  { label: "Pembeli", value: detailTerbuka.pembeli },
                  {
                    label: "Komoditas",
                    value: `${komoditasNama(komoditas, detailTerbuka.komoditas)} Grade ${detailTerbuka.grade}`,
                  },
                  { label: "Jumlah", value: formatKg(detailTerbuka.jumlah) },
                  { label: "Anggaran", value: formatRupiah(detailTerbuka.anggaran) },
                  { label: "Lokasi kirim", value: detailTerbuka.lokasi },
                  { label: "Jadwal kirim", value: formatTanggal(detailTerbuka.jadwal) },
                ].map((r) => (
                  <div
                    key={r.label}
                    className="flex items-center justify-between gap-3 border-b border-[#F0F0F0] py-2.5"
                  >
                    <span className="font-sans text-[12px] text-[#696969]">{r.label}</span>
                    <span className="text-right font-sans text-[12.5px] font-semibold text-[#203320]">
                      {r.value}
                    </span>
                  </div>
                ))}
                <div className="flex items-center justify-between gap-3 py-2.5">
                  <span className="font-sans text-[12px] text-[#696969]">Status</span>
                  <Pill tone={mitraPermintaanStatusMeta[detailStatus].tone}>
                    {mitraPermintaanStatusMeta[detailStatus].label.toUpperCase()}
                  </Pill>
                </div>
              </div>

              <div className="my-5 h-px w-full bg-[#F0F0F0]" />

              {/* Stok Mitra */}
              <p className="font-sans text-[10.5px] font-bold tracking-[0.6px] text-[#696969] uppercase">
                Stok mitra
              </p>
              <div className="mt-2">
                <div className="flex items-center justify-between gap-3 border-b border-[#F0F0F0] py-2.5">
                  <span className="font-sans text-[12px] text-[#696969]">
                    Stok bebas {komoditasNama(komoditas, detailTerbuka.komoditas)}
                  </span>
                  <span className="font-sans text-[12.5px] font-semibold text-[#203320]">
                    {formatKg(detailStok)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 py-2.5">
                  <span className="font-sans text-[12px] text-[#696969]">Masih kurang</span>
                  <span className="font-sans text-[12.5px] font-semibold text-[#92400E]">
                    {formatKg(hitungKekurangan(shared, detailTerbuka))}
                  </span>
                </div>
              </div>
              <div className="mt-2">
                <div className="flex items-center justify-between font-sans text-[11.5px] text-[#696969]">
                  <span>Terpenuhi dari stok</span>
                  <span className="font-bold text-[#203320]">
                    {Math.min(detailStok, detailTerbuka.jumlah)} dari{" "}
                    {detailTerbuka.jumlah} kg ·{" "}
                    {detailTerbuka.jumlah > 0
                      ? Math.round(
                          (Math.min(detailStok, detailTerbuka.jumlah) /
                            detailTerbuka.jumlah) *
                            100,
                        )
                      : 0}
                    %
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#EFEFEF]">
                  <div
                    className="h-full rounded-full bg-[#203320]"
                    style={{
                      width: `${
                        detailTerbuka.jumlah > 0
                          ? Math.min(
                              100,
                              Math.round(
                                (Math.min(detailStok, detailTerbuka.jumlah) /
                                  detailTerbuka.jumlah) *
                                  100,
                              ),
                            )
                          : 0
                      }%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
