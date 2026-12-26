"use client";

import { useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { usePageState } from "@/lib/page-state";
import {
  alasanTidakBisaPutuskan,
  bisaPutuskanPenawaran,
  formatKg,
  formatRupiah,
  formatTanggal,
  putuskanPenawaranMasuk,
  usePetaniStore,
} from "@/lib/petani-store";
import {
  Card,
  ConfirmDialog,
  PageGate,
  StatusText,
} from "@/components/petani-v2/ui";
import { ListToolbar } from "@/components/ui/ListToolbar";
import { Toast } from "@/components/ui/Toast";

type FilterStatus = "SEMUA" | "PENDING" | "APPROVED" | "REJECTED";

const tableHeaders = [
  "ID",
  "Mitra Pengaju",
  "Komoditas",
  "Jumlah",
  "Harga/kg",
  "Total",
  "Tanggal",
  "Status",
  "Aksi",
];

export default function PenawaranMasuk() {
  const pageState = usePageState();
  const { penawaranMasuk, listings } = usePetaniStore();

  const [filter, setFilter] = useState<FilterStatus>("SEMUA");
  const [cari, setCari] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [messageTone, setMessageTone] = useState<"success" | "danger">("success");
  const [actionError, setActionError] = useState<string | null>(null);

  const [setujuTarget, setSetujuTarget] = useState<string | null>(null);
  const [tolakTarget, setTolakTarget] = useState<string | null>(null);

  const q = cari.trim().toLowerCase();
  const filtered = penawaranMasuk.filter((p) => {
    if (filter !== "SEMUA" && p.status !== filter) return false;
    if (!q) return true;
    return `${p.id} ${p.mitra} ${p.komoditas}`.toLowerCase().includes(q);
  });

  const statusTabs: { key: FilterStatus; label: string; count: number }[] = [
    { key: "SEMUA", label: "Semua", count: penawaranMasuk.length },
    {
      key: "PENDING",
      label: "Menunggu",
      count: penawaranMasuk.filter((p) => p.status === "PENDING").length,
    },
    {
      key: "APPROVED",
      label: "Disetujui",
      count: penawaranMasuk.filter((p) => p.status === "APPROVED").length,
    },
    {
      key: "REJECTED",
      label: "Ditolak",
      count: penawaranMasuk.filter((p) => p.status === "REJECTED").length,
    },
  ];

  function putuskan(id: string, putusan: "APPROVED" | "REJECTED") {
    const hasil = putuskanPenawaranMasuk(id, putusan);
    if (hasil.ok) {
      setActionError(null);
      setMessageTone(putusan === "APPROVED" ? "success" : "danger");
      setMessage(
        putusan === "APPROVED"
          ? `Penawaran ${id} disetujui — sisa listing berkurang otomatis dan transaksi masuk ke Riwayat Penjualan.`
          : `Penawaran ${id} ditolak. Mitra pengaju akan menerima penolakanmu.`,
      );
    } else {
      setActionError(hasil.error);
    }
    setSetujuTarget(null);
    setTolakTarget(null);
  }

  return (
    <PageGate state={pageState}>
      <div className="flex flex-col gap-4">
        {message && (
          <Toast
            tone={messageTone}
            title={messageTone === "danger" ? "Ditolak" : undefined}
            onClose={() => setMessage(null)}
          >
            {message}
          </Toast>
        )}
        {actionError && (
          <Toast tone="danger" onClose={() => setActionError(null)}>
            {actionError}
          </Toast>
        )}

        {/* Tab filter status */}
        <div
          role="tablist"
          aria-label="Filter status penawaran"
          className="no-scrollbar flex gap-5 overflow-x-auto border-b border-[#E3E3E3] sm:gap-8"
        >
          {statusTabs.map((t) => {
            const active = filter === t.key;
            return (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(t.key)}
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
          placeholder="Cari mitra atau komoditas..."
          label="Cari penawaran masuk"
        />

        {/* Tabel penawaran masuk */}
        <Card className="min-w-0">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center gap-1.5 px-4 py-10 text-center">
              <p className="font-sans text-[13px] font-semibold text-[#203320]">
                {penawaranMasuk.length === 0
                  ? "Belum ada penawaran masuk"
                  : "Tidak ada penawaran di filter ini"}
              </p>
              <p className="max-w-[360px] font-sans text-[12px] leading-[17px] text-[#696969]">
                {penawaranMasuk.length === 0
                  ? "Penawaran beli dari Mitra Niaga akan muncul di sini."
                  : "Coba ubah kata kunci pencarian atau pilih filter status yang lain."}
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] border-collapse text-left">
                  <thead>
                    <tr>
                      {tableHeaders.map((h, i) => (
                        <th
                          key={h}
                          className={`bg-[#F7F7F4] px-3 py-2.5 font-sans text-[11px] font-bold text-[#696969] ${
                            i === 0 ? "rounded-l-lg" : ""
                          } ${i === tableHeaders.length - 1 ? "rounded-r-lg text-right" : ""}`}
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((p) => {
                      const boleh = bisaPutuskanPenawaran(p, listings);
                      const alasan = alasanTidakBisaPutuskan(p, listings);
                      return (
                        <tr
                          key={p.id}
                          className="border-b border-[#F0F0F0] font-sans text-[12.5px] text-[#203320] last:border-b-0"
                        >
                          <td className="px-3 py-3 font-mono text-[11.5px] text-[#3A3A3A]">
                            {p.id}
                          </td>
                          <td className="px-3 py-3 font-semibold">{p.mitra}</td>
                          <td className="px-3 py-3">{p.komoditas}</td>
                          <td className="px-3 py-3 whitespace-nowrap">
                            {formatKg(p.jumlah)}
                          </td>
                          <td className="px-3 py-3 whitespace-nowrap">
                            {formatRupiah(p.hargaPerKg)}
                          </td>
                          <td className="px-3 py-3 font-semibold whitespace-nowrap">
                            {formatRupiah(p.total)}
                          </td>
                          <td className="px-3 py-3 whitespace-nowrap text-[#696969]">
                            {formatTanggal(p.tanggalPengajuan)}
                          </td>
                          <td className="px-3 py-3">
                            <StatusText status={p.status} />
                          </td>
                          <td className="px-3 py-3 text-right">
                            {p.status === "PENDING" ? (
                              <>
                                <div className="flex justify-end gap-2">
                                  <button
                                    type="button"
                                    disabled={!boleh}
                                    title={boleh ? "Setujui penawaran" : (alasan ?? "Sudah diputuskan")}
                                    onClick={() => setSetujuTarget(p.id)}
                                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-sans text-[11px] font-semibold whitespace-nowrap transition-colors ${
                                      boleh
                                        ? "cursor-pointer bg-[#D0EE7C] text-black hover:bg-[#C5E56A]"
                                        : "cursor-not-allowed border border-[#EFEFEF] bg-[#FBFBFB] text-[#B5B5B5]"
                                    }`}
                                  >
                                    <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5" />
                                    Setujui
                                  </button>
                                  <button
                                    type="button"
                                    title="Tolak penawaran"
                                    onClick={() => setTolakTarget(p.id)}
                                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E3E3E3] bg-white px-2.5 py-1.5 font-sans text-[11px] font-semibold whitespace-nowrap text-[#B3261E] transition-colors hover:bg-[#FDF0F0]"
                                  >
                                    <XCircle aria-hidden="true" className="h-3.5 w-3.5" />
                                    Tolak
                                  </button>
                                </div>
                              </>
                            ) : (
                              <span className="font-sans text-[11px] text-[#9A9A9A]">—</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <p className="mt-3 border-t border-[#EFEFEF] pt-3 text-center font-sans text-[11.5px] text-[#696969]">
                {filtered.length} penawaran
              </p>
            </>
          )}
        </Card>

        {/* Dialog setujui */}
        <ConfirmDialog
          open={Boolean(setujuTarget)}
          tone="lime"
          title="Setujui penawaran ini?"
          message="Sisa listing akan berkurang otomatis dan transaksi masuk ke Riwayat Penjualan."
          detail={
            setujuTarget &&
            (() => {
              const p = penawaranMasuk.find((x) => x.id === setujuTarget);
              if (!p) return null;
              return (
                <div className="flex flex-col gap-1">
                  <span>
                    <strong>{p.mitra}</strong> · {p.komoditas} · {formatKg(p.jumlah)}
                  </span>
                  <span>
                    {formatRupiah(p.hargaPerKg)}/kg · total {formatRupiah(p.total)}
                  </span>
                </div>
              );
            })()
          }
          confirmLabel="Ya, setujui"
          onConfirm={() => setujuTarget && putuskan(setujuTarget, "APPROVED")}
          onClose={() => setSetujuTarget(null)}
        />

        {/* Dialog tolak */}
        <ConfirmDialog
          open={Boolean(tolakTarget)}
          title="Tolak penawaran ini?"
          message="Mitra pengaju akan menerima penolakanmu. Tindakan ini tidak bisa dibatalkan."
          detail={
            tolakTarget &&
            (() => {
              const p = penawaranMasuk.find((x) => x.id === tolakTarget);
              if (!p) return null;
              return (
                <div className="flex flex-col gap-1">
                  <span>
                    <strong>{p.mitra}</strong> · {p.komoditas} · {formatKg(p.jumlah)}
                  </span>
                  <span>{formatRupiah(p.total)}</span>
                </div>
              );
            })()
          }
          confirmLabel="Ya, tolak"
          onConfirm={() => tolakTarget && putuskan(tolakTarget, "REJECTED")}
          onClose={() => setTolakTarget(null)}
        />
      </div>
    </PageGate>
  );
}
