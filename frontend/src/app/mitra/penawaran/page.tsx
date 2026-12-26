"use client";

import { useEffect, useState } from "react";
import { Info, X } from "lucide-react";
import { Card, Pill } from "@/components/mitra/ui";
import { ListToolbar } from "@/components/ui/ListToolbar";

const steps = [
  {
    title: "Kamu kirim penawaran",
    sub: "Selesai",
    state: "done" as const,
  },
  {
    title: "Pembeli setuju",
    sub: "Menunggu jawaban",
    state: "active" as const,
  },
  {
    title: "Stok Mitra terkunci",
    sub: "Otomatis setelah pembeli setuju",
    state: "pending" as const,
  },
];

const detailRows: { label: string; value: string }[] = [
  { label: "No. Penawaran", value: "OFF-507" },
  { label: "Dikirim", value: "21 Des 2026, 09.40" },
  { label: "Mitra Niaga", value: "PT Sumber Niaga" },
  { label: "Pembeli", value: "PT Sumber Segar" },
  { label: "Permintaan", value: "REQ-1042" },
  { label: "Komoditas", value: "Tomat Grade A" },
  { label: "Jumlah", value: "500 kg" },
  { label: "Harga per kg", value: "Rp 13.800/kg" },
  { label: "Total", value: "Rp 6.900.000" },
  { label: "Jadwal kirim", value: "24 Des 2026" },
];

const ringkasan: { label: string; value: string; status?: boolean }[] = [
  { label: "Mitra Niaga", value: "PT Sumber Niaga" },
  { label: "Pembeli", value: "PT Sumber Segar" },
  { label: "Komoditas", value: "Tomat Grade A" },
  { label: "Jumlah", value: "500 kg" },
  { label: "Status", value: "Menunggu Pembeli", status: true },
];

type PenawaranFilter = "SEMUA" | "MENUNGGU" | "DISETUJUI" | "DITOLAK";

export default function MitraPenawaranPage() {
  const [detailOpen, setDetailOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<PenawaranFilter>("SEMUA");
  const [cari, setCari] = useState("");

  const statusTabs: { key: PenawaranFilter; label: string; count: number }[] = [
    { key: "SEMUA", label: "Semua", count: 1 },
    { key: "MENUNGGU", label: "Menunggu Pembeli", count: 1 },
    { key: "DISETUJUI", label: "Disetujui", count: 0 },
    { key: "DITOLAK", label: "Ditolak", count: 0 },
  ];
  const q = cari.trim().toLowerCase();
  const rowCocok =
    !q || "OFF-507 REQ-1042 PT Sumber Segar Tomat Grade A".toLowerCase().includes(q);
  const visible =
    (statusFilter === "SEMUA" || statusFilter === "MENUNGGU") && rowCocok;

  useEffect(() => {
    if (!detailOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDetailOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [detailOpen]);

  return (
    <div className="flex flex-col gap-4">
      {/* Tab filter status */}
      <div
        role="tablist"
        aria-label="Filter status penawaran"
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
        placeholder="Cari pembeli atau komoditas..."
        label="Cari penawaran"
      />

      <Card className="min-w-0 p-5 sm:p-6">
        {!visible ? (
          <div className="flex flex-col items-center gap-1.5 px-4 py-10 text-center">
            <p className="font-sans text-[13px] font-semibold text-[#203320]">
              Tidak ada penawaran di filter ini
            </p>
            <p className="max-w-[360px] font-sans text-[12px] leading-[17px] text-[#696969]">
              Coba ubah kata kunci pencarian atau pilih filter status yang lain.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] border-collapse text-left">
            <thead>
              <tr>
                {ringkasan.map((f, i) => (
                  <th
                    key={f.label}
                    className={`bg-[#F7F7F4] px-3 py-2.5 font-sans text-[11px] font-bold text-[#696969] ${
                      i === 0 ? "rounded-l-lg" : ""
                    }`}
                  >
                    {f.label}
                  </th>
                ))}
                <th className="rounded-r-lg bg-[#F7F7F4] px-3 py-2.5 text-right font-sans text-[11px] font-bold text-[#696969]">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody>
              <tr className="font-sans text-[12.5px] text-[#203320]">
                {ringkasan.map((f) => (
                  <td key={f.label} className="px-3 py-3 align-top">
                    {f.status ? (
                      <span className="font-sans text-[12.5px] font-semibold whitespace-nowrap text-[#D9A651]">
                        {f.value}
                      </span>
                    ) : (
                      <p className="font-semibold">{f.value}</p>
                    )}
                  </td>
                ))}
                <td className="px-3 py-3 text-right align-top">
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setDetailOpen(true)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#E3E3E3] bg-white px-2.5 py-1.5 font-sans text-[11px] font-semibold whitespace-nowrap text-[#203320] transition-colors hover:bg-[#F6F6F6]"
                    >
                      <Info aria-hidden="true" className="h-3.5 w-3.5" />
                      Detail
                    </button>
                    <button
                      type="button"
                      className="inline-flex cursor-pointer items-center rounded-lg border border-[#E3E3E3] bg-white px-2.5 py-1.5 font-sans text-[11px] font-semibold whitespace-nowrap text-[#B3261E] transition-colors hover:bg-[#FDF0F0]"
                    >
                      Tarik Penawaran
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-3 border-t border-[#EFEFEF] pt-3 text-center font-sans text-[11.5px] text-[#696969]">
          1 penawaran
        </p>
          </>
        )}
      </Card>

      {/* Drawer kanan: Detail Penawaran */}
      {detailOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="detail-drawer-title"
          className="fixed inset-0 z-50"
        >
          <button
            type="button"
            aria-label="Tutup panel"
            onClick={() => setDetailOpen(false)}
            className="animate-overlay-in absolute inset-0 cursor-default bg-[#16211A]/45"
          />
          <div className="animate-drawer-in absolute inset-y-0 right-0 flex w-full max-w-[480px] flex-col bg-white shadow-[-24px_0_60px_rgba(22,33,26,0.28)] sm:inset-y-4 sm:right-4 sm:max-h-[calc(100dvh-32px)] sm:rounded-[24px]">
            {/* Header bar: tombol tutup + status, dipisah garis dari judul & isi */}
            <div className="flex items-center justify-between gap-3 border-b border-[#F0F0F0] px-5 py-3 sm:px-6">
              <button
                type="button"
                onClick={() => setDetailOpen(false)}
                aria-label="Tutup"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#696969] transition-colors hover:bg-[#F1F1EF] hover:text-[#203320]"
              >
                <X aria-hidden="true" className="h-5 w-5" />
              </button>
              <Pill tone="amber">Menunggu Pembeli</Pill>
            </div>

            {/* Isi (scroll internal) */}
            <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
              <h2
                id="detail-drawer-title"
                className="font-sans text-[22px] leading-tight font-extrabold text-[#203320]"
              >
                Detail Penawaran
              </h2>
              <p className="mt-1.5 font-sans text-[12.5px] leading-[18px] text-[#696969]">
                Penawaran OFF-507 untuk permintaan REQ-1042.
              </p>

              {/* Jejak Keputusan */}
              <p className="mt-5 font-sans text-[10.5px] font-bold tracking-[0.6px] text-[#696969] uppercase">
                Jejak keputusan
              </p>
              <ol className="relative mt-4 flex w-full items-start">
                <span
                  aria-hidden="true"
                  className="absolute top-4 right-[16.66%] left-[16.66%] h-[2px] -translate-y-1/2 bg-[#E7E7E7]"
                />
                {steps.map((step, i) => {
                  const bubble =
                    step.state === "done"
                      ? "bg-[#203320] text-[#D0EE7C]"
                      : step.state === "active"
                        ? "bg-[#D0EE7C] text-[#203320] ring-4 ring-[#D0EE7C]/30"
                        : "bg-[#EFEFEF] text-[#8A8A8A]";
                  return (
                    <li
                      key={step.title}
                      className="relative z-10 flex flex-1 flex-col items-center px-1 text-center"
                    >
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-sans text-[11px] font-extrabold ${bubble}`}
                      >
                        {i + 1}
                      </span>
                      <p
                        className={`mt-2 font-sans text-[11.5px] leading-tight font-semibold ${
                          step.state === "pending" ? "text-[#8A8A8A]" : "text-[#203320]"
                        }`}
                      >
                        {step.title}
                      </p>
                      <p
                        className={`mt-0.5 font-sans text-[10.5px] leading-[14px] ${
                          step.state === "pending" ? "text-[#9A9A9A]" : "text-[#696969]"
                        }`}
                      >
                        {step.sub}
                      </p>
                    </li>
                  );
                })}
              </ol>

              <div className="my-5 h-px w-full bg-[#F0F0F0]" />

              {/* Detail Penawaran */}
              <p className="font-sans text-[10.5px] font-bold tracking-[0.6px] text-[#696969] uppercase">
                Detail penawaran
              </p>
              <div className="mt-2">
                {detailRows.map((r, i) => (
                  <div
                    key={r.label}
                    className={`flex items-center justify-between gap-3 py-2.5 ${
                      i < detailRows.length - 1 ? "border-b border-[#F0F0F0]" : ""
                    }`}
                  >
                    <span className="font-sans text-[12px] text-[#696969]">{r.label}</span>
                    <span className="text-right font-sans text-[12.5px] font-semibold text-[#203320]">
                      {r.value}
                    </span>
                  </div>
                ))}
                <div className="flex items-center justify-between gap-3 py-2.5">
                  <span className="font-sans text-[12px] text-[#696969]">Status</span>
                  <Pill tone="amber">MENUNGGU PEMBELI</Pill>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
